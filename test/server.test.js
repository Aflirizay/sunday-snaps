const test = require('node:test'), assert = require('node:assert'), WebSocket = require('ws'), { server, wss, rooms } = require('../server.js');
const key = c => c.repeat(32); let port;
const open = (origin = `http://localhost:${port}`) => new Promise((ok, bad) => { const ws = new WebSocket(`ws://localhost:${port}`, { origin }); ws.got = []; ws.on('message', m => ws.got.push(JSON.parse(m))); ws.on('open', () => ok(ws)); ws.on('error', bad); });
const say = (ws, o) => ws.send(JSON.stringify(o)), wait = (ms = 60) => new Promise(r => setTimeout(r, ms));
test.before(() => new Promise(r => server.listen(0, () => { port = server.address().port; r(); })));
test.after(() => { for (const c of wss.clients) c.terminate(); wss.close(); server.close(); });
test('serves the game', async () => { const r = await fetch(`http://localhost:${port}/`), t = await r.text(); assert.equal(r.status, 200); assert.match(t, /window\.RELAY=1/); assert.equal((await fetch(`http://localhost:${port}/server.js`)).status, 404); });
test('passes state between two players, and only inside the room', async () => {
  const [a, b, c] = await Promise.all([open(), open(), open()]); say(a, { join: 'abcd', key: key('a') }); await wait(); say(a, { p: { h: 1 } }); await wait(); say(b, { join: 'abcd', key: key('b') }); say(c, { join: 'zzzz', key: key('c') }); await wait();
  assert.deepEqual(b.got[0].all, [[a.got[0].me, { h: 1 }]]); say(b, { p: { g: 1 } }); await wait(); assert.deepEqual(a.got.at(-1), { from: b.got[0].me, p: { g: 1 } }); assert.equal(c.got.length, 1);
  const b2 = await open(); say(b2, { join: 'abcd', key: key('b') }); await wait(); assert.equal(b2.got[0].me, b.got[0].me); assert.equal(rooms.get('abcd').size, 2);
  b2.close(); await wait(); assert.deepEqual(a.got.at(-1), { gone: b.got[0].me }); a.close(); c.close(); await wait(); assert.equal(rooms.size, 0);
});
test('refuses other sites, bad names, floods and huge messages', async () => {
  await assert.rejects(open('http://evil.test')); const shut = async f => { const ws = await open(); let closed = false; ws.on('close', () => closed = true); f(ws); await wait(150); assert.ok(closed); };
  await shut(ws => say(ws, { join: '../x', key: key('a') })); await shut(ws => { for (let i = 0; i < 90; i++) say(ws, {}); }); await shut(ws => ws.send('x'.repeat(6000)));
});
