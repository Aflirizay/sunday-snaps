// Controls the player can change, and the coach that runs the tutorial
// Every key has a default code. The rest of the game only knows the defaults: kc() turns a pressed key into one, kn() names the key that is really used.
const KDEF=[[['KeyW','Move up'],['KeyS','Move down'],['KeyA','Move left'],['KeyD','Move right'],['Space','Snap, juke, dive, kick'],['KeyQ','Audible, or switch player'],['KeyE','Audible on defense'],['KeyR','Timeout'],['KeyT','Throw it away']],[['ArrowUp','Move up'],['ArrowDown','Move down'],['ArrowLeft','Move left'],['ArrowRight','Move right'],['Enter','Snap, juke, dive, kick'],['Slash','Audible, or switch player'],['Period','Audible on defense'],['Comma','Timeout']]],KSAVE='sunday-snaps-controls';
const KB={k:KDEF.map(l=>Object.fromEntries(l.map(q=>[q[0],q[0]]))),side:'',big:'',done:0};
const saveKB=()=>{try{localStorage.setItem(KSAVE,JSON.stringify(KB))}catch{}},touchKB=()=>{document.body.classList.toggle('lefty',!!KB.side);document.body.classList.toggle('bigb',!!KB.big)};
// Digits pick things in the game, and the browser needs the others
const okKey=c=>typeof c==='string'&&/^[A-Z][A-Za-z0-9]{1,24}$/.test(c)&&!/^(Digit|F\d|Escape$|Tab$|Control|Alt|Meta|OS|Unidentified|CapsLock|ContextMenu)/.test(c);
try{const d=JSON.parse(localStorage.getItem(KSAVE));if(d){const k=KDEF.map((l,t)=>Object.fromEntries(l.map(q=>[q[0],d.k?.[t]?.[q[0]]]))),f=k.flatMap(o=>Object.values(o));if(f.every(okKey)&&new Set(f).size===f.length)KB.k=k;KB.side=d.side?1:'';KB.big=d.big?1:'';KB.done=d.done?1:0}}catch{}
touchKB();
function kc(c,two){if(c==='NumpadEnter')c='Enter';for(const t of two?[0,1]:[0])for(const k in KB.k[t])if(KB.k[t][k]===c)return k;return !two&&/^(Arrow|Enter)/.test(c)?c:KDEF.flat().some(q=>q[0]===c)?'':c}
const KNAME={ArrowUp:'Up arrow',ArrowDown:'Down arrow',ArrowLeft:'Left arrow',ArrowRight:'Right arrow',Slash:'/',Period:'.',Comma:',',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`',ShiftLeft:'Left Shift',ShiftRight:'Right Shift'},keyName=c=>KNAME[c]||c.replace(/^Key/,'').replace(/([a-z])([A-Z0-9])/g,'$1 $2'),kn=k=>keyName((KB.k[0][k]?KB.k[0]:KB.k[1])[k]);
// The four moving keys in words
function mv(t){const k=KDEF[t].slice(0,4).map(q=>q[0]),v=[k[0],k[2],k[1],k[3]].map(kn);return k.every(q=>KB.k[t][q]===q)?t?'the arrow keys':'WASD':v.every(x=>x.length===1)?v.join(''):v.join(', ')}
// Puts the player's own keys into a sentence written with the default ones
const kt=s=>{const one=KB.k[0];if(KDEF[0].every(q=>one[q[0]]===q[0]))return s;const arrows=!Object.values(one).some(c=>c.startsWith('Arrow'));return s.replace(/\b(Arrows or WASD|WASD|[Aa]rrows|[Ss]pace|[A-Z])\b(?!')/g,w=>w==='WASD'?mv(0):w==='Arrows or WASD'?(arrows?'Arrows or ':'')+mv(0):/^arrows$/i.test(w)?arrows?w:mv(0):/^space$/i.test(w)?kn('Space'):KDEF[0].slice(4).some(q=>q[0]==='Key'+w)?kn('Key'+w):w)};
// ---------- the controls card ----------
const ctlHtml=()=>`<h3>Controls</h3><p style="margin:8px 0">Click a key, then press the one you want. If it is already taken, the two swap.</p><div class="keys"><span></span><b>You</b><b>Player 2</b>${KDEF[0].map((q,i)=>`<span>${q[1]}</span><button data-kb="0,${q[0]}" aria-label="${q[1]}, now ${kn(q[0])}">${kn(q[0])}</button>${KDEF[1][i]?`<button data-kb="1,${KDEF[1][i][0]}" aria-label="Player 2, ${q[1]}, now ${kn(KDEF[1][i][0])}">${kn(KDEF[1][i][0])}</button>`:'<span></span>'}`).join('')}</div><p class="dim" role="status" data-km style="min-height:24px;margin:8px 0"></p><button data-kr>Reset the keys</button><h3 style="margin:20px 0 8px">Touch buttons</h3><div class="cols"><label>Side of the screen<select data-ks="side"><option value="">Right</option><option value="1" ${KB.side?'selected':''}>Left</option></select></label><label>Size<select data-ks="big"><option value="">Normal</option><option value="1" ${KB.big?'selected':''}>Large</option></select></label></div>`;
let kWait=null;
function ctlWire(box){kWait=null;box.innerHTML=ctlHtml();const say2=t=>box.querySelector('[data-km]').textContent=t;box.querySelectorAll('[data-ks]').forEach(s=>s.onchange=()=>{KB[s.dataset.ks]=s.value?1:'';touchKB();saveKB()});box.querySelector('[data-kr]').onclick=()=>{KB.k=KDEF.map(l=>Object.fromEntries(l.map(q=>[q[0],q[0]])));saveKB();ctlWire(box)};
 box.querySelectorAll('[data-kb]').forEach(b=>b.onclick=()=>{if(kWait)ctlWireText(kWait.b,kWait.k);const[t,k]=b.dataset.kb.split(',');kWait={b,t:+t,k,box};b.textContent='Press a key';b.classList.add('on');say2('Escape cancels.')})}
const ctlWireText=(b,k)=>{b.textContent=kn(k);b.classList.remove('on')};
addEventListener('keydown',e=>{if(!kWait)return;if(!kWait.b.isConnected){kWait=null;return}e.preventDefault();e.stopImmediatePropagation();const{b,t,k,box}=kWait,c=e.code==='NumpadEnter'?'Enter':e.code,m=box.querySelector('[data-km]');if(c==='Escape'){ctlWireText(b,k);m.textContent='';kWait=null;return}if(!okKey(c)){m.textContent='That key is taken by the game or your browser. Try another one.';return}
 let other='';KB.k.forEach((o,j)=>{for(const q in o)if(o[q]===c&&!(j===t&&q===k)){o[q]=KB.k[t][k];other=KDEF[j].find(z=>z[0]===q)[1]+(j?' for player 2':'')}});KB.k[t][k]=c;saveKB();ctlWire(box);const n=box.querySelector(`[data-kb="${t},${k}"]`);n.focus();box.querySelector('[data-km]').textContent=other?`Swapped with: ${other}.`:'Saved.';addEventListener('keyup',z=>{z.preventDefault();z.stopImmediatePropagation()},{capture:true,once:true})},true);
addEventListener('pointerdown',e=>{if(kWait&&!e.target.closest?.('[data-kb]')){if(kWait.b.isConnected)ctlWireText(kWait.b,kWait.k);kWait=null}},true);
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
