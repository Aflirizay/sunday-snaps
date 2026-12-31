// Controls the player can change, and the coach that runs the tutorial
// Every action has a name, a group, and the key it starts with for each player. The same key can be used once in every group.
// The rest of the game only knows the first keys: kc() turns a pressed key into one, using the groups that kctx() says are in play, and kn() names the key that is really used.
const KCAT=[['move','Moving'],['snap','Offense, before the snap'],['pass','Passing'],['run','Running with the ball'],['def','Defense'],['kick','Kicking'],['any','Any time']],KDEF=[
 ['up','move','Move up','KeyW','ArrowUp'],['down','move','Move down','KeyS','ArrowDown'],['left','move','Move left','KeyA','ArrowLeft'],['right','move','Move right','KeyD','ArrowRight'],
 ['hike','snap','Snap the ball','Space','Enter'],['audo','snap','Change the play','KeyQ','Slash'],
 ['lob','pass','Bullet or lob','Space','Enter'],['away','pass','Throw it away','KeyT','Semicolon'],
 ['juke','run','Juke','Space','Enter'],
 ['dive','def','Dive','Space','Enter'],['switch','def','Switch player','KeyQ','Slash'],['audd','def','Change the defense','KeyE','Period'],
 ['meter','kick','Aim and power','Space','Enter'],
 ['time','any','Timeout','KeyR','Comma']],KSAVE='sunday-snaps-controls';
const kFirst=t=>Object.fromEntries(KDEF.filter(q=>q[3+t]).map(q=>[q[0],q[3+t]])),KB={k:[kFirst(0),kFirst(1)],side:'',big:'',done:0};
const saveKB=()=>{try{localStorage.setItem(KSAVE,JSON.stringify(KB))}catch{}},touchKB=()=>{document.body.classList.toggle('lefty',!!KB.side);document.body.classList.toggle('bigb',!!KB.big)};
// Digits pick things in the game, and the browser needs the others
const okKey=c=>typeof c==='string'&&/^[A-Z][A-Za-z0-9]{1,24}$/.test(c)&&!/^(Digit|F\d|Escape$|Tab$|Control|Alt|Meta|OS|Unidentified|CapsLock|ContextMenu)/.test(c);
// Can these two actions not share a key? Moving and the any time keys work in every group, and two players never share one
const always=c=>c==='move'||c==='any',kCat=id=>KDEF.find(q=>q[0]===id)[1],clash=(t,a,j,b)=>t!==j||kCat(a)===kCat(b)||always(kCat(a))||always(kCat(b));
const kOk=k=>{const l=k.flatMap((o,t)=>Object.keys(o).map(id=>[t,id,o[id]]));return l.every(q=>okKey(q[2]))&&!l.some((x,i)=>l.some((y,j)=>j>i&&x[2]===y[2]&&clash(x[0],x[1],y[0],y[1])))};
// Gives an action a new key. Whatever it clashes with gets the old key. Returns the other actions that changed
function setKey(k,t,id,c){const was=k[t][id],out=[],each=(key,f)=>k.forEach((o,j)=>{for(const q in o)if(o[q]===key&&!(j===t&&q===id)&&f(j,q))out.push([j,q])});if(was===c)return out;k[t][id]=c;each(c,(j,q)=>clash(t,id,j,q));for(const[j,q]of out)k[j][q]=was;const n=out.length;each(was,(j,q)=>!out.some(z=>z[0]===j&&z[1]===q)&&out.slice(0,n).some(z=>clash(z[0],z[1],j,q)));for(const[j,q]of out.slice(n))k[j][q]=c;return out}
// Older saves kept one key for several actions, under its first key
try{const d=JSON.parse(localStorage.getItem(KSAVE));if(d){const k=[0,1].map(t=>{const f=kFirst(t);for(const id in f)f[id]=d.k?.[t]?.[id]??d.k?.[t]?.[f[id]]??f[id];return f});if(kOk(k))KB.k=k;KB.side=d.side?1:'';KB.big=d.big?1:'';KB.done=d.done?1:0}}catch{}
touchKB();
function kc(c,two){if(c==='NumpadEnter')c='Enter';for(const t of two?[0,1]:[0])for(const g of['move','any',...kctx(t)])for(const q of KDEF)if((q[1]===g||q[0]===g)&&KB.k[t][q[0]]===c)return q[3+t];return !two&&/^(Arrow|Enter)/.test(c)?c:KDEF.some(q=>q[3]===c||q[4]===c)?'':c}
// A key that is held keeps its meaning until it is let go, even if you lose the ball in between
const kHeld={},kDown=(e,two)=>e.repeat&&e.code in kHeld?kHeld[e.code]:kHeld[e.code]=kc(e.code,two),kUp=(e,two)=>{const c=kHeld[e.code]??kc(e.code,two);delete kHeld[e.code];return c};
const KNAME={ArrowUp:'Up arrow',ArrowDown:'Down arrow',ArrowLeft:'Left arrow',ArrowRight:'Right arrow',Slash:'/',Period:'.',Comma:',',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`',ShiftLeft:'Left Shift',ShiftRight:'Right Shift'},keyName=c=>KNAME[c]||c.replace(/^Key/,'').replace(/([a-z])([A-Z0-9])/g,'$1 $2'),kn=(id,t=0)=>keyName(KB.k[t][id]);
// The four moving keys in words
function mv(t){const l=['up','left','down','right'],v=l.map(q=>kn(q,t)),f=kFirst(t);return l.every(q=>KB.k[t][q]===f[q])?t?'the arrow keys':'WASD':v.every(x=>x.length===1)?v.join(''):v.join(', ')}
// Puts the player's own keys into a sentence. {pass} is the key for that action, and the words WASD and arrows stand for moving
const kt=s=>{s=s.replace(/\{(\w+)\}/g,(w,id)=>KB.k[0][id]?kn(id):w);if(mv(0)==='WASD')return s;const arrows=!Object.values(KB.k[0]).some(c=>c.startsWith('Arrow'));return s.replace(/\b(Arrows or WASD|WASD|[Aa]rrows)\b/g,w=>w==='WASD'?mv(0):w==='Arrows or WASD'?(arrows?'Arrows or ':'')+mv(0):arrows?w:mv(0))};
// ---------- the controls card ----------
const ctlHtml=()=>`<h3>Controls</h3><p style="margin:8px 0">Click a key, then press the one you want. The same key can do a different job in each group. If the group already uses it, the two swap.</p>${KCAT.map(([c,n])=>`<h4 class="kh">${n}</h4><div class="keys" role="group" aria-label="${n}">${c==='move'?'<span></span><b>You</b><b>Player 2</b>':''}${KDEF.filter(q=>q[1]===c).map(q=>`<span>${q[2]}</span>${[0,1].map(t=>q[3+t]?`<button data-kb="${t},${q[0]}" aria-label="${t?'Player 2, ':''}${n}, ${q[2]}, now ${kn(q[0],t)}">${kn(q[0],t)}</button>`:'<span></span>').join('')}`).join('')}</div>`).join('')}<p class="dim km" role="status" data-km></p><button data-kr>Reset the keys</button><h3 style="margin:20px 0 8px">Touch buttons</h3><div class="cols"><label>Side of the screen<select data-ks="side"><option value="">Right</option><option value="1" ${KB.side?'selected':''}>Left</option></select></label><label>Size<select data-ks="big"><option value="">Normal</option><option value="1" ${KB.big?'selected':''}>Large</option></select></label></div>`;
let kWait=null;
function ctlWire(box){kWait=null;box.innerHTML=ctlHtml();const say2=t=>box.querySelector('[data-km]').textContent=t;box.querySelectorAll('[data-ks]').forEach(s=>s.onchange=()=>{KB[s.dataset.ks]=s.value?1:'';touchKB();saveKB()});box.querySelector('[data-kr]').onclick=()=>{KB.k=[kFirst(0),kFirst(1)];saveKB();ctlWire(box)};
 box.querySelectorAll('[data-kb]').forEach(b=>b.onclick=()=>{if(kWait)ctlWireText(kWait);const[t,k]=b.dataset.kb.split(',');kWait={b,t:+t,k,box};b.textContent='Press a key';b.classList.add('on');say2('Escape cancels.')})}
const ctlWireText=({b,k,t})=>{b.textContent=kn(k,t);b.classList.remove('on')};
addEventListener('keydown',e=>{if(!kWait)return;if(!kWait.b.isConnected){kWait=null;return}e.preventDefault();e.stopImmediatePropagation();const{b,t,k,box}=kWait,c=e.code==='NumpadEnter'?'Enter':e.code,m=box.querySelector('[data-km]');if(c==='Escape'){ctlWireText(kWait);m.textContent='';kWait=null;return}if(!okKey(c)){m.textContent='That key is taken by the game or your browser. Try another one.';return}
 const ch=setKey(KB.k,t,k,c),other=ch.map(([j,q])=>KDEF.find(z=>z[0]===q)[2]+(j?' for player 2':'')).join(', ');saveKB();ctlWire(box);const n=box.querySelector(`[data-kb="${t},${k}"]`);n.focus();box.querySelector('[data-km]').textContent=other?`Saved. Also changed: ${other}.`:'Saved.';addEventListener('keyup',z=>{z.preventDefault();z.stopImmediatePropagation()},{capture:true,once:true})},true);
addEventListener('pointerdown',e=>{if(kWait&&!e.target.closest?.('[data-kb]')){if(kWait.b.isConnected)ctlWireText(kWait);kWait=null}},true);
// Controls from the pause menu. back shows the menu again
function ctlPop(back){pop('<div id="kbox"></div><button class="go" id="cb" style="margin-top:14px">Back</button>');ctlWire($('kbox'));$('cb').onclick=back}
// ---------- the away jersey ----------
// One color head to toe that looks nothing like what the home side wears, or like the club's own home shirt. bad: other colors to stay away from
const rgb3=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),gapC=(a,b)=>{const x=rgb3(a),y=rgb3(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])},shine=h=>{const c=rgb3(h);return(.3*c[0]+.59*c[1]+.11*c[2])/255};
const AWAYS=['#f6f2ea','#17171a','#1a2a6c','#8fd0f5','#6b2fa3','#f7a6c6','#8c1023'];
function awayKit(home,own,bad=[]){const fit=c=>Math.min(gapC(c,home[0])/200,Math.abs(shine(c)-shine(home[0]))/.3,...home.slice(1).map(h=>gapC(c,h)/110),gapC(c,own.p)/170,...['#33803f',...bad].map(g=>gapC(c,g)/115)),l=[own.s,...AWAYS],c=l.find(c=>fit(c)>=1)||l.sort((a,b)=>fit(b)-fit(a))[0];return{c,t:gapC(own.p,home[0])>150?own.p:shine(c)>.5?'#17171a':'#f6f2ea'}}
// ---------- the coach ----------
// A step has n (title), k and t (what to do with keys or by touch), go (set it up) and done (did they do it?)
let TUT=null;
function tutStart(steps,leave){TUT={i:0,steps,leave,ok:0,f:{},again:0};$('field').classList.add('tut');$('coach').hidden=false;tutGo()}
function tutGo(){TUT.ok=0;TUT.f={};tutCard();TUT.steps[TUT.i].go()}
function tutRetry(){TUT.again=1;TUT.f={};tutCard();TUT.steps[TUT.i].go()}
function tutCard(){const s=TUT.steps[TUT.i],x=v=>typeof v==='function'?v():v,c=$('coach');c.classList.toggle('yes',TUT.ok>0);c.innerHTML=`<div><h3>${TUT.ok>0?'Nice':s.n} <small>${TUT.i+1} of ${TUT.steps.length}</small></h3><p role="status">${TUT.ok>0?s.yes||'You have got it.':(TUT.again?'Not quite, try again. ':'')+(touch?x(s.t):kt(x(s.k)))}</p></div><div class="row"><button id="tsk">Skip</button><button id="tlv">Leave</button></div>`;for(const b of c.querySelectorAll('button'))b.onclick=()=>{b.blur();wake();b.id==='tsk'?tutNext():tutEnd()}}
function tutTick(dt){if(!TUT)return;if(TUT.ok>0){if((TUT.ok-=dt)<=0)tutNext();return}if(TUT.steps[TUT.i].done()){TUT.ok=TUT.steps[TUT.i].wait||1.5;tutCard();beep(620,930,.14,'triangle',.08)}}
function tutNext(){TUT.again=0;if(TUT.i<TUT.steps.length-1){TUT.i++;return tutGo()}KB.done=1;saveKB();tutEnd(true)}
function tutOff(){TUT=null;$('field').classList.remove('tut');$('coach').hidden=true}
function tutEnd(all){KB.done=1;saveKB();const l=TUT.leave;tutOff();l(all)}
const tutCardHome=()=>KB.done?'':`<section class="card"><h3>New here?</h3><p style="margin-top:8px">Learn to play on the field, one move at a time. It takes about two minutes and does not touch your season.</p><button class="go" data-tut>Play the tutorial</button></section>`;
new ResizeObserver(()=>{if(typeof $==='function'&&!$('field').hidden)resize()}).observe(document.getElementById('view'));
