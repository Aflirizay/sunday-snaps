'use strict';
// Serves the game and passes messages between the two devices in an online game.
// It knows nothing about football: one player's page runs the game, and both pages check what they receive.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { WebSocketServer } = require('ws');
const PAGE = Buffer.from(fs.readFileSync(path.join(__dirname, 'dist', 'index.html'), 'utf8').replace('<script>', '<script>window.RELAY=1</script><script>'));
const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src data:; connect-src 'self' ws: wss:; base-uri 'none'; form-action 'none'";
const MAX_CLIENTS = 1000, MAX_ROOMS = 400, PER_ROOM = 4, PER_SECOND = 60;
const rooms = new Map(); // name -> Map(id -> { ws, state })

const server = http.createServer((req, res) => {
  const p = req.url.split('?')[0]; if (p === '/healthz') return res.end('ok');
  if (!['GET', 'HEAD'].includes(req.method) || p !== '/' && p !== '/index.html') { res.writeHead(404); return res.end('Not found'); }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' }); res.end(PAGE);
});
const sameSite = req => { try { return new URL(req.headers.origin).host === req.headers.host; } catch { return false; } };
const wss = new WebSocketServer({ server, maxPayload: 5000, verifyClient: ({ req }) => sameSite(req) && wss.clients.size < MAX_CLIENTS });
const send = (ws, o) => { if (ws.readyState === 1 && ws.bufferedAmount < 100000) ws.send(JSON.stringify(o)); };
const others = (ws, o) => { for (const [id, q] of ws.room) if (id !== ws.id) send(q.ws, o); };

function join(ws, m) {
  if (ws.room || !/^[a-z]{4}$/.test(m.join) || !/^[0-9a-f]{32}$/.test(m.key)) return ws.close();
  const id = crypto.createHash('sha256').update(m.key).digest('hex').slice(0, 16); let r = rooms.get(m.join);
  if (!r) { if (rooms.size >= MAX_ROOMS) return send(ws, { no: 1 }), ws.close(); rooms.set(m.join, r = new Map()); }
  const old = r.get(id); if (!old && r.size >= PER_ROOM) return send(ws, { no: 1 }), ws.close();
  if (old) { old.ws.room = null; old.ws.close(); } // the same page coming back after a dropped connection
  r.set(id, { ws, state: {} }); ws.room = r; ws.id = id; ws.name = m.join;
  send(ws, { me: id, all: [...r].filter(([k]) => k !== id).map(([k, q]) => [k, q.state]) });
}
function leave(ws) { const r = ws.room; if (!r) return; others(ws, { gone: ws.id }); r.delete(ws.id); ws.room = null; if (!r.size) rooms.delete(ws.name); }

wss.on('connection', ws => {
  ws.alive = true; ws.budget = PER_SECOND; ws.on('pong', () => ws.alive = true); ws.on('error', () => {}); ws.on('close', () => leave(ws));
  ws.on('message', (raw, binary) => {
    if (binary || --ws.budget < 0) return ws.close(); let m; try { m = JSON.parse(raw); } catch { return; } if (!m || typeof m !== 'object') return;
    if (m.join !== undefined) return join(ws, m);
    if (ws.room && m.p && typeof m.p === 'object' && !Array.isArray(m.p)) { ws.room.get(ws.id).state = m.p; others(ws, { from: ws.id, p: m.p }); }
  });
});
const beat = setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, 15000);
const refill = setInterval(() => { for (const ws of wss.clients) ws.budget = PER_SECOND; }, 1000);
wss.on('close', () => { clearInterval(beat); clearInterval(refill); });

if (require.main === module) { const port = process.env.PORT || 3000; server.listen(port, '0.0.0.0', () => console.log('Sunday snaps on port ' + port)); }
module.exports = { server, wss, rooms };
