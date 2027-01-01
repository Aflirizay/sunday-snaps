// The football. Offence always attacks +x here (0-120 yards, end zones included); the screen flips it when needed.
const PASSRUSH=.42;
const SPD={QB:[6.1,1.1],RB:[7.3,1.5],X:[7.5,1.6],Z:[7.5,1.6],H:[7.5,1.6],Y:[6.9,1.3],OL:[4.9,.5],DL:[5.3,1],LB:[6.6,1.2],CB:[7.5,1.6],S:[7.3,1.5],K:[6,.5]};
const hyp=Math.hypot,D2=(a,b)=>hyp(a.x-b.x,a.y-b.y);
function man(side,key,grp,x,y,r){const q=clamp((r-50)/49,0,1.1);return{side,key,grp,x,y,x0:x,y0:y,vx:0,vy:0,q,spd:SPD[grp][0]+SPD[grp][1]*q,stun:0,eng:null,free:0,tcd:0,juke:0,jcd:0,slow:0,wp:0,done:false,tv:[0,0],dive:0}}
// Where a defender lines up: linebackers creep up in some fronts, blitzing safeties come down
const front=(dp,k)=>{const[x,y]=FRONT[k];return dp.l?.[k]?dp.l[k]:dp.up&&GROUP[k]==='LB'?[3,y]:GROUP[k]==='S'&&(dp.a[k][0]==='r'||dp.a[k][0]==='z'&&dp.a[k][1]<4)?[4,Math.sign(dp.a[k][2]||y)*7]:[x,y]};
function lineup(off,def,play,dp,los,by,flip){const f=flip?-1:1,P=[],F=FORMS[play.f],Y=v=>clamp(by+v*f,1.6,51.7),W=(v,a)=>clamp(by+(a[0]==='m'?v*f:v),1.6,51.7); // when a play is flipped, defenders stay as drawn, like their zones. Man coverage goes with the receivers
 const g={QB:'QB',R:'RB',X:'X',H:'H',Y:'Y',Z:'Z'};for(const k in g){const p=man('o',k,g[k],Math.max(1,los+F[k][0]),Y(F[k][1]),off[g[k]].r);if(k!=='QB'){const r=play.k==='pass'?play.r[k]:null;p.route=r&&r.p.length?{s:r.s,p:r.p.map(([a,b])=>[p.x0+a,clamp(p.y0+b*f,1.4,51.9)])}:null}P.push(p)}
 [-3.1,-1.55,0,1.55,3.1].forEach((d,i)=>P.push(man('o','L'+i,'OL',los-.7,Y(d),off[OLINE[i]].r)));
 for(const k of DKEYS){const a=dp.a[k];let[dx,dy]=front(dp,k);const grp=GROUP[k];if(dp.l?.[k]){P.push(Object.assign(man('d',k,grp,Math.min(los+dx,118),W(dy,a),def[k].r),{a}));continue}if(a[0]==='m'){const t=P.find(p=>p.key===a[1]);if(a[1]==='R'?Math.abs(t.y-by)>8:grp!=='LB'){dy=null;dx=grp==='CB'?5:6.5;P.push(Object.assign(man('d',k,grp,los+dx,clamp(t.y+(t.y<by?.8:-.8),1.6,51.7),def[k].r),{a}));continue}}if(grp==='CB'){const t=P.find(p=>p.key===((k==='C1')!==!!flip?'X':'Z'));dx=a[0]==='z'&&a[1]>12?7.5:5;P.push(Object.assign(man('d',k,grp,los+dx,t.y,def[k].r),{a}));continue}P.push(Object.assign(man('d',k,grp,Math.min(los+dx,117),W(dy,a),def[k].r),{a}))}
 if(play.b)for(const p of P)if(p.side==='o'&&play.b[p.key]){const[x,y]=play.b[p.key];p.bs={x:clamp(los+Math.min(x,spotMax(play)),1,118),y:Y(y)}}
 // Pass protection: match the line to the rushers from left to right; with six coming, the widest one is free
 const ol=P.filter(p=>p.grp==='OL').sort((a,b)=>a.y-b.y),ru=P.filter(p=>p.a?.[0]==='r').sort((a,b)=>a.y-b.y);while(ru.length>5)Math.abs(ru[0].y-by)>Math.abs(ru.at(-1).y-by)?ru.shift():ru.pop();({1:[2],2:[1,3],3:[1,2,3],4:[0,1,3,4],5:[0,1,2,3,4]}[ru.length]||[]).forEach((o,i)=>ol[o].as=ru[i]);
 return P}
// Difficulty changes ratings, but it should not change how often the ball is picked off. Interceptions use the defender's rating without the
// difficulty change (dUp), and pickK makes up for tighter or looser coverage. TURN was measured over thousands of plays: defense, offense
const TURN=[.007,.017];
function newPlay({off,def,play,dp,los,by,flip,user,fool=0}){const P=lineup(off,def,play,dp,los,by,flip),f=flip?-1:1,qb=P[0];qb.arm=armOf(off.QB);if(play.fake)qb.q=Math.max(.45,qb.q*.9);
 const dUp=def.M.up||0,oUp=off.QB.up||0;
 return{P,play,dp,los,by,f,user,fool,dUp:dUp/49,pickK:Math.exp(-TURN[0]*dUp+TURN[1]*oUp+(def.M.tilt||0)-(off.QB.tilt||0)),rushK:1,qb,rb:P.find(p=>p.key===runKey(play)),car:qb,ball:null,t:0,live:false,res:null,sel:null,thrown:false,gave:false,readAt:9,bite:play.pa&&Math.random()<.65,look:1.3+Math.random()*1.5,run:play.run&&play.run.map(([a,b])=>[los+a,clamp(by+b*f,1.5,51.8)]),ev:[],stat:{}}}
function drive(p,tx,ty,dt,k=1){const dx=tx-p.x,dy=ty-p.y,d=hyp(dx,dy),s=p.stun>0?0:p.spd*k*(p.slow>0?.55:1)*Math.min(1,d/.7),a=Math.min(1,dt*7.5);p.vx+=((d?dx/d*s:0)-p.vx)*a;p.vy+=((d?dy/d*s:0)-p.vy)*a}
const steer=(p,mx,my,dt,k=1)=>{const s=p.stun>0?0:p.spd*k*(p.slow>0?.55:1),a=Math.min(1,dt*8.5);p.vx+=(mx*s-p.vx)*a;p.vy+=(my*s-p.vy)*a};
function follow(p,dt,k=1){const r=p.route;if(!r)return;if(p.wp<r.p.length){const[x,y]=r.p[p.wp];if(hyp(x-p.x,y-p.y)<.75){p.wp++;return follow(p,dt,k)}const L=p.wp===r.p.length-1&&r.s;const dx=x-p.x,dy=y-p.y,d=hyp(dx,dy)||1;L?drive(p,x,y,dt,k):drive(p,p.x+dx/d*3,p.y+dy/d*3,dt,k);return}
 if(r.s)return drive(p,p.x,p.y,dt);const n=r.p.length,a=r.p[n-1],b=n>1?r.p[n-2]:[p.x0,p.y0],d=hyp(a[0]-b[0],a[1]-b[1])||1;const tx=clamp(p.x+(a[0]-b[0])/d*4,0,118.4),ty=clamp(p.y+(a[1]-b[1])/d*4,1.3,52);drive(p,tx,ty,dt,k)}
const ahead=(p,T)=>{if(p.off>0)return{...p,x:clamp(p.x+p.vx*T,0,118.4),y:clamp(p.y+p.vy*T,1.3,52)};const c={...p,stun:0};for(let t=0;t<T;t+=.08){follow(c,.08);c.x+=c.vx*.08;c.y+=c.vy*.08}return c};
function aim(S,r){let T=.6,c=r;for(let i=0;i<4;i++){c=ahead(r,T);const d=hyp(c.x-S.qb.x,c.y-S.qb.y);T=d/clamp(24-d*.12,18,24)+.12}return{c,T,d:hyp(c.x-S.qb.x,c.y-S.qb.y)}}
const team=(S,s)=>S.P.filter(p=>p.side===s),foes=S=>S.P.filter(p=>p.side!==S.car.side);
// Aimed throws. A bullet is quick and flat: it beats coverage but can be batted down, and it sails when thrown deep.
// A lob hangs: it clears defenders and carries further, but gives them time to get there.
const armRange=(S,kind)=>armYards(S.qb.arm,kind)+(is(S.qb,'arm')?BIGARM:0);
// Everyone close enough goes for an aimed ball
const inArea=(p,x,y,T)=>p.side==='o'&&!!p.route&&p.stun<=0&&hyp(p.x-x,p.y-y)<Math.min(15,p.spd*T+3.5);
function plan(S,x,y,kind){const q=S.qb,lob=kind==='lob';let dx=x-q.x,dy=y-q.y,d=hyp(dx,dy)||.01;const far=Math.min(1,armRange(S,kind)/d);dx*=far;dy*=far;d*=far;x=q.x+dx;y=q.y+dy;const T=lob?d/clamp(21-d*.06,17,21)+.35:d/30+.08;
 const near=Math.min(...team(S,'d').filter(p=>!p.eng&&p.stun<=0).map(p=>D2(p,q)));let sd=(.2+d*.03)*(1.45-q.q*.85)*(lob?1:d>20?1+(d-20)*.05:.85);if(near<2.6)sd*=is(q,'poise')?1.15:1.7;if(is(q,'acc'))sd*=.72;if(hyp(q.vx,q.vy)>3.5)sd*=1.3;
 let to=null,b=1e9;for(const r of S.P)if(r.side==='o'&&r.route){const c=ahead(r,T),e=hyp(c.x-x,c.y-y);if(e<b){b=e;to=r}}
 return{x,y,T,d,sd,to,go:S.P.filter(r=>r!==to&&inArea(r,x,y,T)),h:lob?d*.19+1.2:d*.028+.15,kind,ok:!!to&&hyp(x-to.x,y-to.y)<=to.spd*T+.9&&b<9}}
function passAt(S,x,y,kind){if(S.thrown||S.gave||S.car!==S.qb||S.qb.x>S.los+.3)return false;const a=plan(S,x,y,kind);if(!a.to)return false;const q=S.qb;
 S.ball={sx:q.x,sy:q.y,x:q.x,y:q.y,z:2,t:0,T:a.T,tx:clamp(a.x+gauss()*a.sd,1,121),ty:a.y+gauss()*a.sd*.8,to:a.to,d:a.d,h:a.h,kind,go:a.go,tip:false};S.car=null;S.thrown=true;S.tAt=S.t;S.stat.att=1;S.ev.push('throw');return true}
function pass(S,r){if(S.thrown||S.gave||S.car!==S.qb||S.qb.x>S.los+.3||!r?.route)return false;let{c,T,d}=aim(S,r);const q=S.qb,far=armRange(S,'lob');if(d>far){c={x:q.x+(c.x-q.x)*far/d,y:q.y+(c.y-q.y)*far/d};T*=far/d;d=far}const near=Math.min(...team(S,'d').filter(p=>!p.eng&&p.stun<=0).map(p=>D2(p,q)));let sd=(.25+d*.047)*(1.45-q.q*.85);if(near<2.6)sd*=is(q,'poise')?1.15:1.7;if(is(q,'acc'))sd*=.72;if(hyp(q.vx,q.vy)>3.5)sd*=1.25;
 S.ball={sx:q.x,sy:q.y,x:q.x,y:q.y,z:2,t:0,T,tx:clamp(c.x+gauss()*sd,1,121),ty:c.y+gauss()*sd*.8,to:r,d,tip:false};S.car=null;S.thrown=true;S.tAt=S.t;S.stat.att=1;S.ev.push('throw');return true}
function dead(S,k,x,y,o={}){if(!S.res){S.res={k,x,y,...o};S.ev.push(k)}}
function gain(S,p,how){S.car=p;S.ball=null;p.eng=null;p.route=null;S.ev.push(how)}
function land(S){const b=S.ball,near2=p=>hyp(p.x-b.tx,p.y-b.ty),all=[b.to,...(b.go||[])].filter(p=>p.stun<=0||p===b.to).sort((a,c)=>near2(a)-near2(c)),r=all[0],near=team(S,'d').filter(p=>p.stun<=0).map(p=>[hyp(p.x-b.tx,p.y-b.ty),p]).sort((a,c)=>a[0]-c[0])[0],dr=hyp(r.x-b.tx,r.y-b.ty);let[dd,dp]=near;if(dp.dive>0)dd=Math.max(0,dd-.8);if(is(dp,'arms'))dd=Math.max(0,dd-.6);
 if(b.tx>119.5||b.ty<.4||b.ty>52.9)return dead(S,'inc',b.tx,b.ty);
 const tight=dd<1.75;let pi=tight?(.012+.045*(dp.q-S.dUp))*(dd<dr-.25?2.1:1):0;if(dr>2.1)pi=dd<1.3?.15+.2*(dp.q-S.dUp):0;pi*=S.pickK*(is(dp,'ball')?1.8:1)*(is(r,'jump')?.5:1);if(Math.random()<pi){S.stat.int=1;S.pickBy=dp;gain(S,dp,'pick');S.sel=S.sel2=null;return}
 let c=dr>2.1?0:.86+.13*r.q-dr*.13+(is(r,'hands')?.12:0);if(tight){c*=clamp(.38+.24*dd+(r.q-dp.q)*.3+(is(r,'jump')?.25:0),.2,.95);S.brk=dp}if(Math.random()<c){S.stat.cmp=1;S.catcher=r.key;S.air=b.tx-S.los;gain(S,r,'catch');r.slow=.3;r.vx*=.75;r.vy*=.75}else if(all[1]&&near2(all[1])<1.9&&Math.random()<.3){S.stat.cmp=1;S.catcher=all[1].key;S.air=b.tx-S.los;gain(S,all[1],'catch');all[1].slow=.4}else dead(S,'inc',b.tx,b.ty,{broke:tight})}
// A blocker with a chosen spot on a run goes there and takes the closest defender to it. After that block they help like everyone else
function toSpot(S,p,dt){const s=p.bs;if(!p.bg){const near=S.P.filter(d=>d.side==='d'&&d.free<=0&&d.stun<=0&&D2(d,s)<4.5).sort((a,b)=>D2(a,s)-D2(b,s));p.bg=near.find(d=>!S.P.some(o=>o!==p&&o.bg===d))||near[0]}
 const t=p.bg;if(S.t>4||t&&(t.free>0||t.stun>0||D2(t,s)>8)||!t&&D2(p,s)<1){p.bs=p.bg=null;return false}if(!t){drive(p,s.x,s.y,dt);return true}p.bt=t;return D2(t,p)<1.25?false:(drive(p,t.x+t.vx*.2,t.y+t.vy*.2,dt),true)}
// Blockers for the ball's side; the other side tries to shed
function block(S,p,dt,run){if(p.stun>0)return drive(p,p.x,p.y,dt);if(p.bs&&run&&S.play.k==='run'&&toSpot(S,p,dt))return;const own=!run&&p.bs;const c=S.car||(S.kicked?S.ret:S.qb),dir=p.side==='o'?1:-1,E=S.P.filter(d=>d.side!==p.side);let t=p.bt;if(!run&&!own&&p.as&&p.as.free<=0&&p.as.stun<=0)t=p.bt=p.as;
 if(!t||t.free>0||t.stun>0||D2(t,p)>9||(!run&&t.a?.[0]!=='r'))t=p.bt=E.filter(d=>d.free<=0&&(run?(d.x-c.x)*dir>-2:(d.a?.[0]==='r'&&d.x<S.los+4))).map(d=>[D2(d,p)+(d.eng&&d.eng!==p?(run?6:3):0)+(run?D2(d,c)*.08:own?D2(d,own)*.9:D2(d,S.qb)*.35)+(S.P.some(o=>o!==p&&o.bt===d&&o.stun<=0&&D2(o,d)<D2(p,d)+.4)?(run?6:3):0),d]).sort((a,b)=>a[0]-b[0])[0]?.[1];
 if(!t||D2(t,p)>(p.grp==='OL'&&!run?6:14))return run?drive(p,p.x+dir*4,p.y,dt,.7):own?drive(p,own.x,own.y,dt,.8):drive(p,Math.min(p.x,S.los-1.6),p.y0,dt,.5);
 if(D2(t,p)<1.25&&t.free<=0){if(!t.eng)t.eng=p;const rel=(p.q-t.q);drive(p,t.x-dir*.2,t.y,dt,.8);if(run&&t.eng===p){t.x+=dir*(.9+rel*1.3)*dt}}
 else{const k=run?.12:.42;drive(p,t.x+(c.x-t.x)*k,t.y+(c.y-t.y)*k,dt)}}
// Run to where the ball carrier can first be met
function chase(p,c,dt,k=1){let T=0;const v=p.spd*k;for(let i=0;i<5;i++)T=clamp(hyp(c.x+c.vx*T-p.x,c.y+c.vy*T-p.y)/v,0,2.2);const x=c.x+c.vx*T,y=c.y+c.vy*T,d=hyp(x-p.x,y-p.y);d<.9?drive(p,c.x+c.vx*.12,c.y+c.vy*.12,dt,k):drive(p,p.x+(x-p.x)/d*3,p.y+(y-p.y)/d*3,dt,k)}
function runner(S,c,dt){const dir=c.side==='o'?1:-1;if(c===(S.play.qb?S.qb:S.rb)&&S.run&&c.side==='o'&&c.wp<S.run.length){const[x,y]=S.run[c.wp];const hole=foes(S).some(d=>!d.eng&&d.stun<=0&&D2(d,c)<2.6&&(d.x-c.x)*dir>0);if(hyp(x-c.x,y-c.y)<1)c.wp++;else if(!hole||c.x<S.los-1.5){const d=hyp(x-c.x,y-c.y);return steer(c,(x-c.x)/d,(y-c.y)/d,dt)}else c.wp=9}
 S.think=(S.think||0)-dt;if(S.think<=0||c.h===undefined){S.think=.09;const E=foes(S).filter(d=>(d.x-c.x)*dir>-1.6&&D2(d,c)<13);let best=-1e9;for(let i=-5;i<=5;i++){const a=i*.262,ux=Math.cos(a)*dir,uy=Math.sin(a);let s=Math.cos(a)*1.25-Math.abs(a-(c.h||0))*.12;for(const d of E){for(const L of[1.6,4]){const e=hyp(d.x+d.vx*L*.08-(c.x+ux*L),d.y+d.vy*L*.08-(c.y+uy*L)),R=d.eng||d.stun>0?1.2:L<2?2:3.2;if(e<R)s-=(R-e)*(d.eng||d.stun>0?.4:.5)}}const y=c.y+uy*4;if(y<2||y>51.3)s-=.9;if(s>best){best=s;c.h=a}}}
 steer(c,Math.cos(c.h)*dir,Math.sin(c.h),dt);if(c.jcd<=0&&foes(S).some(d=>!d.eng&&d.stun<=0&&D2(d,c)<1.9)&&Math.random()<dt*(1+c.q*2.5))juke(c)}
// A juke with a direction (-1 up the field, 1 down) cuts hard that way; away from the tackler works best
const juke=(c,dir=0)=>{if(c.jcd<=0){c.juke=.36;c.jcd=2.4;c.jdir=dir;if(dir)c.vy=dir*c.spd*.85}};
function cover(S,p,dt){const a=p.a,ball=S.ball;
 if(ball){p.re=(p.re??(.06+.3*(1-p.q)*Math.random()));p.re-=dt;const d=hyp(p.x-ball.tx,p.y-ball.ty);if(p.re<=0&&d<p.spd*(ball.T-ball.t)+5)return drive(p,ball.tx,ball.ty,dt)}
 if(a[0]==='m'){const r=S.P.find(q=>q.key===a[1]&&q.side==='o'),k=Math.min(1,dt*(2.1+4.2*p.q)*(is(r,'route')?.6:1));p.tv[0]+=(r.vx-p.tv[0])*k;p.tv[1]+=(r.vy-p.tv[1])*k;if(!r.route&&!ball)return drive(p,r.x+3.5,r.y,dt,.8);const gap=p.x-r.x,cush=clamp(gap,-.4,4)*.55;return drive(p,r.x+p.tv[0]*.32+cush*.6+.3,r.y+p.tv[1]*.28,dt)}
 const zx=Math.min(S.los+a[1],116.5),zy=clamp(S.by+a[2]*(S.df||1),2,51.3);let t=null,b=a[1]>14?11:7.5;for(const r of S.P)if(r.side==='o'&&r.route){const d=hyp(r.x-zx,r.y-zy)-(a[1]>14&&r.x>zx-4?3:0);if(d<b){b=d;t=r}}
 if(t){const deep=a[1]>14;return drive(p,deep?Math.max(t.x+1.6+(t.vx>4?1.2:0),zx-3):zx+(t.x-zx)*.88+t.vx*.2+.4,zy+(t.y-zy)*.92+t.vy*.25,dt)}drive(p,zx,zy,dt,.9)}
const HOT=[.35,.7,1.6]; // earliest and latest first look, and how open a receiver has to be
// About half the time a computer quarterback spots a crowd of rushers (seven, or six in spots you chose) and gets rid of the ball fast. Better ones spot it more
const crowd=S=>{const n=S.P.filter(p=>p.a?.[0]==='r').length;return n>6||n>5&&!!S.dp.l};
function qbAI(S,dt){const q=S.qb;if(S.play.k!=='pass')return;if(S.hot===undefined&&(S.hot=crowd(S)&&Math.random()<.4+.3*q.q))S.look=rnd(HOT[1],HOT[0]);const deep=S.los-(S.play.scr?8.5:6.6),press=team(S,'d').filter(d=>!d.eng&&d.stun<=0&&D2(d,q)<4.2);let ty=S.by;if(press.length)ty=q.y+(q.y-press[0].y)*.8;drive(q,press.length&&S.t>1.6?q.x+.8:deep,clamp(ty,S.by-5,S.by+5),dt,.8);
 S.look-=dt;if(S.look>0)return;S.look=.1;const reach=armRange(S,'lob');let best=null,bv=-9;for(const r of S.P)if(r.side==='o'&&r.route){const{c,T,d}=aim(S,r);if(c.x>119||d>Math.min(50,reach))continue;const sep=Math.min(...team(S,'d').filter(e=>e.a[0]!=='r').map(e=>Math.max(0,hyp(e.x+e.vx*.25-c.x,e.y+e.vy*.25-c.y)-e.spd*Math.max(0,T-.45)*.55))),v=Math.min(sep,4.2)+clamp((c.x-S.los)*.045,-.5,.8)-d*.03+(S.play.scr&&r.key==='R'?S.t>1.7?3:-3:0)+(r===S.me?S.call?1.8:.2:0);if(v>bv){bv=v;best=r}}
 const need=S.hot?HOT[2]:5.2-(S.t-1.2)*1.05+(q.q-.5)*.4;if(best&&(bv>need||press.length&&bv>1.7+rnd(1.5)))return pass(S,best);if(S.t>3.6||(press.length&&S.t>2.4&&Math.random()<.35)){S.stat.att=1;dead(S,'inc',q.x,q.y,{away:1})}}
function tackle(S,dt){const c=S.car;if(!c)return;for(const d of foes(S)){d.tcd-=dt;const s=D2(d,c),reach=d.dive>0?is(d,'dive')?2.1:1.5:1.05;if(d.stun>0||d.tcd>0||s>reach)continue;d.tcd=.32;let p=(S.gave?.62:.93)+(d.q-c.q)*.24+(is(d,'tack')?.18:0)-(is(c,'power')?.1:0);if(d.eng)p=.07;if(c.juke>0)p-=!c.jdir||Math.abs(d.y-c.y)<.25?.45:Math.sign(d.y-c.y)===c.jdir?.2:.6;if(c===S.qb&&!S.gave)p+=.14;if(foes(S).some(o=>o!==d&&!o.eng&&o.stun<=0&&D2(o,c)<1.6))p+=.17;if(Math.random()<p){const dir=c.side==='o'?1:-1,x=c.x+(c===S.qb&&c.x<S.los?0:dir*rnd(1.7,.2));S.tackler=d;
   if(c.side==='o'&&c.x<10)return dead(S,'safety',c.x,c.y);if(c.side==='o'&&!S.punt&&Math.random()<.009)return dead(S,'fumble',x,c.y);return dead(S,'down',x,c.y,{side:c.side,sack:c===S.qb&&!S.thrown&&!S.gave&&c.x<S.los})}
  d.stun=d.eng?0:.95;d.dive=0;c.slow=.22;S.ev.push('break')}}
// inp: {mx,my,act,to,sw,away}; act, to, sw and away are true for one step only
function step(S,dt,inp={}){if(S.res||!S.live)return;S.t+=dt;const me=ctrl(S),U=S.user,in2=inp.p2||{},me2=S.two?as(S,()=>{const p=ctrl(S);if(in2.sw)swap(S);return p}):null;if(inp.sw&&U)swap(S);
 for(const p of S.P){for(const k of['stun','free','juke','jcd','slow','dive'])if(p[k]>0)p[k]-=dt;if(p.jcd>0&&is(p,'juke'))p.jcd-=dt*.6;if(p.eng&&(p.eng.stun>0||D2(p,p.eng)>1.9))p.eng=null}
 if(S.punt)return stepPunt(S,dt,inp,me,in2,me2);
 const c=S.car,b=S.ball,runPlay=S.play.k==='run';if(c&&c===S.qb&&runPlay&&!S.gave){const at=S.play.toss?.3:S.play.late?1.05:.4;if(S.play.qb?S.t>.15:S.t>at&&(S.play.toss||D2(S.rb,S.qb)<2.1||S.t>at+.8)){S.gave=true;S.car=S.play.qb?S.qb:S.rb;S.gAt=S.t;S.ev.push('give')}}
 const car=S.car,flow=car&&(car!==S.qb||S.gave||car.x>S.los-.2);if(flow&&S.fAt===undefined)S.fAt=S.t;
 for(const p of S.P){if((p===me&&U||p===me2)&&!(p===S.me&&p===S.rb&&p!==S.qb&&runPlay&&!S.gave)){if(p===S.qb&&runPlay&&!S.gave)drive(p,S.los-(FORMS[S.play.f].QB[0]<-3?4.4:3),S.by,dt,.6);else control(S,p,p===me?inp:in2,dt);continue}if(p.stun>0){drive(p,p.x,p.y,dt);continue}
  if(p===car){if(p===S.qb&&p.x<=S.los&&!runPlay)qbAI(S,dt);else if(p===S.qb&&!S.gave)drive(p,S.los-(FORMS[S.play.f].QB[0]<-3?4.4:3),S.by,dt,.6);else runner(S,p,dt);continue}
  if(car&&p.side===car.side&&car.side==='d'){block(S,p,dt,true);continue}
  if(p.side==='o'){if(car?.side==='d'){chase(p,car,dt);continue}
   if(p===S.rb&&runPlay&&!S.gave){if(S.play.late&&S.t<.75){drive(p,p.x0,p.y0,dt,.4);continue}const[x,y]=S.play.toss?S.run[0]:[S.qb.x+.4,S.qb.y+.8*S.f];drive(p,x,y,dt,.85);continue}
   if(p===S.rb&&S.play.pa&&S.t<.75){drive(p,S.qb.x,S.qb.y+1,dt,.8);continue}
   if(b&&b.to===p){const L=b.T-b.t,d=hyp(b.tx-p.x,b.ty-p.y);if(d<.35)drive(p,p.x,p.y,dt);else drive(p,b.tx,b.ty,dt,clamp(d/L/p.spd,.35,1.06));continue}
   if(b?.go?.includes(p)){const L=b.T-b.t,s=p.y<b.to.y?-.7:.7,d=hyp(b.tx-p.x,b.ty+s-p.y);d<.35?drive(p,p.x,p.y,dt):drive(p,b.tx,b.ty+s,dt,clamp(d/Math.max(L,.05)/p.spd,.35,1.06));continue}
   if(p===S.qb){drive(p,p.x,p.y,dt);continue}
   if(p.route&&!flow){follow(p,dt,S.play.scr&&p===S.rb&&S.t<.6?.3:1);continue}
   if(S.play.scr&&p.bs&&p.grp==='OL'&&p.bs.x>S.los+1&&S.t>1.25&&!flow){drive(p,p.bs.x,p.bs.y,dt);continue}
   if(S.play.scr&&!p.bs&&p.grp==='OL'&&+p.key[1]*S.f>(S.f>0?2:-2)&&S.t>1.25&&!flow){drive(p,S.los+2.5,S.rb.y0+7*S.f+(+p.key[1]-3)*2,dt);continue}
   block(S,p,dt,runPlay||!!flow);continue}
  // defenders
  if(p.eng){const e=p.eng,run=runPlay||flow,h=(!run&&is(e,'pass')?.5:1)*(run?.14:PASSRUSH*S.rushK*Math.max(0,S.t-(S.fool>1?2.2:1.4)))*Math.exp((p.q-e.q)*1.9)*(S.P.filter(o=>o.bt===p&&D2(o,p)<1.6).length>1?.5:1);if(Math.random()<h*dt){p.eng=null;p.free=1.3;e.stun=is(e,'quick')?.2:.7;if(e===S.me)S.lost=p}else{const t=car||S.qb;drive(p,t.x,t.y,dt,.13);continue}}
  if(car&&(car.side==='o')&&flow){const lag=(S.gave?.34+.3*(1-p.q)+(S.play.late?.2:0):.1)+(p.a[0]==='z'&&p.a[1]>14?.15:0);if(S.t-S.fAt>lag||p.a[0]==='r'){chase(p,car,dt);continue}}
  if(S.t<S.fool&&p.a[0]!=='r'){drive(p,p.x0+(p.x0-S.los>9?0:.8),p.y0,dt,.35);continue}
  if(S.bite&&S.t>.25&&S.t<1.15&&p.grp==='LB'&&p.a[0]!=='r'){drive(p,S.los+1,S.by,dt,.7);continue}
  if(p.a[0]==='r'){S.play.k==='run'&&!S.gave?drive(p,S.qb.x,S.qb.y,dt):chase(p,b?S.qb:car||S.qb,dt,b?.3:1);continue}cover(S,p,dt)}
 move(S,dt);
 if(S.ball){const b=S.ball;b.t+=dt;const k=Math.min(1,b.t/b.T);b.x=b.sx+(b.tx-b.sx)*k;b.y=b.sy+(b.ty-b.sy)*k;b.z=2*(1-k)+1.4*k+4*k*(1-k)*(b.h??b.d*.115);if(!b.tip&&k>.12&&k<.85&&b.z<2.75)for(const d of team(S,'d'))if(!d.eng&&d.stun<=0&&hyp(d.x-b.x,d.y-b.y)<.85&&!(d.seen===b)){d.seen=b;if(Math.random()<(.13+.14*d.q)*(is(d,'arms')?2:1)){S.brk=d;if(Math.random()<.15*S.pickK*(.13+.14*(d.q-S.dUp))/(.13+.14*d.q)){S.stat.int=1;S.pickBy=d;gain(S,d,'pick');S.sel=S.sel2=null;return}return dead(S,'inc',b.x,b.y,{broke:1})}}if(S.ball&&k>=1)land(S)}
 tackle(S,dt);edge(S)}
function move(S,dt){for(const p of S.P){const j=p.juke>0?1.14:1;const w=p===S.car&&p!==S.qb?j*.95:j;p.x+=p.vx*dt*w;p.y+=p.vy*dt*w;if(p!==S.car)p.y=clamp(p.y,.6,52.7);p.x=clamp(p.x,.5,119.5);p.run=(p.run||0)+hyp(p.vx,p.vy)*dt}
 for(let i=0;i<S.P.length;i++)for(let j=i+1;j<S.P.length;j++){const a=S.P[i],b=S.P[j];if(a===S.car||b===S.car)continue;const dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy);if(d<.8&&d>.001){const o=(.8-d)/d*.3;a.x-=dx*o;a.y-=dy*o;b.x+=dx*o;b.y+=dy*o}}}
function edge(S){const c=S.car;if(!c||S.res)return;if(c.side==='o'&&c.x>=110)return dead(S,'td',c.x,c.y,{side:'o'});if(c.side==='d'&&c.x<=10&&S.t>.1)return dead(S,'td',c.x,c.y,{side:'d'});if(c.y<=.3||c.y>=53)return c.side==='o'&&c.x<10?dead(S,'safety',c.x,c.y):dead(S,'down',c.x,c.y,{side:c.side,oob:1,sack:c===S.qb&&!S.gave&&c.x<S.los});if(S.t>16)dead(S,'down',c.x,c.y,{side:c.side})}
// ---------- who the player controls ----------
function ctrl(S){const U=S.user;if(!U)return null;if(S.me)return S.me;if(S.car?.side===U)return S.car;if(S.ball&&!S.punt&&U==='o')return S.ball.to;if(S.ball&&S.punt&&U==='d')return S.ret;const c=S.car||S.qb;if(!S.sel||S.sel.side!==U||S.sel===S.car){const L=team(S,U);S.sel=S.live&&(U==='o'||S.thrown||S.punt)?L.filter(p=>p.stun<=0).sort((a,b)=>D2(a,c)-D2(b,c))[0]||L[0]:L.find(p=>p.key==='M')||L[0]}return S.sel}
// With two people playing, S.two is the second one's side and S.sel2 the player they picked. This runs fn from their point of view
function as(S,fn){const u=S.user,s=S.sel;S.user=S.two;S.sel=S.sel2||null;const r=fn();S.sel2=S.sel;S.user=u;S.sel=s;return r}
function swap(S){const c=S.ball?{x:S.ball.tx,y:S.ball.ty}:S.car||S.qb,L=team(S,S.user).filter(p=>p!==S.sel&&p.stun<=0&&!p.eng).sort((a,b)=>D2(a,c)-D2(b,c));if(L[0]&&S.car?.side!==S.user)S.sel=L[0]}
// Career players: the few things your own strengths change
const is=(p,k)=>!!p?.str?.includes(k);
// Your own player when a teammate has the ball: run your route, call for the pass, block and shove. Returns false when the usual controls should do it
function offBall(S,p,inp,dt){const b=S.ball,c=S.car;if((c?c.side!==p.side:p.side==='d')||b?.to===p||S.punt||p===S.qb&&!S.thrown&&!S.gave)return false;const m=hyp(inp.mx||0,inp.my||0)>.3,r=p.route&&S.fAt===undefined&&!b?p.route:null;p.off=m?.35:Math.max(0,(p.off||0)-dt);
 if(r){if(inp.act&&c===S.qb&&!S.call){S.call=S.t+.01;S.ev.push('call')}if(m){const w=r.p[p.wp];if(w&&hyp(w[0]-p.x,w[1]-p.y)<3)p.wp++;steer(p,inp.mx,inp.my,dt);return true}if(p===S.rb&&S.play.pa&&S.t<.75)drive(p,S.qb.x,S.qb.y+1,dt,.8);else follow(p,dt,S.play.scr&&p===S.rb&&S.t<.6?.3:1);return true}
 const run=S.play.k==='run'||S.fAt!==undefined,dir=p.side==='o'?1:-1,R=is(p,'reach')?1.8:1.3,t=foes2(S,p).filter(d=>d.free<=0&&d.stun<=0&&D2(d,p)<R).sort((a,c)=>D2(a,p)-D2(c,p))[0];
 if(t){t.eng??=p;p.bt=t;if(t.eng===p){S.held=(S.held||0)+dt;if(run)t.x+=dir*(.9+(p.q-t.q)*1.3+(is(p,'run')?1.1:0))*dt}
  if(inp.act&&p.jcd<=0){p.jcd=2.2;if(Math.random()<.42+(p.q-t.q)*.6+(is(p,'shove')?.25:0)){t.eng=null;t.stun=1.3;S.shove=(S.shove||0)+1;S.ev.push('break')}else{t.eng=null;t.free=.8;p.stun=is(p,'quick')?.15:.4}}}
 steer(p,inp.mx||0,inp.my||0,dt,t?.65:1);return true}
const foes2=(S,p)=>S.P.filter(d=>d.side!==p.side);
function control(S,p,inp,dt){if(p.stun>0)return drive(p,p.x,p.y,dt);if(p===S.me&&p.eng&&inp.act){if(p.jcd>0)inp={...inp,act:false};else p.jcd=1.1}if(p===S.me&&p!==S.car&&offBall(S,p,inp,dt))return;if(inp.act&&p===S.car&&!p.eng){juke(p,Math.abs(inp.my||0)>.3?Math.sign(inp.my):0);inp={...inp,act:false}}if(p===S.ball?.to){const b=S.ball,m=hyp(inp.mx||0,inp.my||0),L=b.T-b.t,d=hyp(b.tx-p.x,b.ty-p.y);return m>.3?steer(p,inp.mx,inp.my,dt):d<.35?drive(p,p.x,p.y,dt):drive(p,b.tx,b.ty,dt,clamp(d/L/p.spd,.35,1.06))}
 if(p===S.qb&&S.car===p&&p.x<=S.los&&!S.gave){if(inp.at&&passAt(S,inp.at.x,inp.at.y,inp.at.kind))return;if(inp.to&&pass(S,S.P.find(q=>q.side==='o'&&q.key===inp.to)))return;if(inp.away){S.stat.att=1;return dead(S,'inc',p.x,p.y,{away:1})}if(!inp.mx&&!inp.my){const x=S.los-(S.play.scr?8.5:6.4);return S.t<1.4&&p.x>x?drive(p,x,p.y,dt,.8):drive(p,p.x,p.y,dt)}}
 if(p.eng){if(inp.act||Math.random()<dt*(p===S.me?.22:.6)*(is(p,'shed')?1.7:1)*Math.exp((p.q-p.eng.q)*1.9)){if(Math.random()<(inp.act?(S.punt&&!S.kicked?.45:p===S.me?.2:.3)+(is(p,'shed')?.12:0):1)){p.eng.stun=.7;p.eng=null;p.free=1.3}}return steer(p,(inp.mx||0)*.2,(inp.my||0)*.2,dt)}
 if(p===S.car&&p.juke>0&&p.jdir)return steer(p,(inp.mx||0)*.6,p.jdir,dt);
 if(inp.act&&p!==S.car){if(p.dive<=0&&p.jcd<=0){p.dive=.3;p.jcd=1.5;p.after=1}}
 if(p.dive>0){const c=S.car||S.ball||S.qb,cx=c.x,cy=c.y,d=hyp(cx-p.x,cy-p.y)||1,k=d<4?1:0,l=hyp(p.vx,p.vy)||1;return steer(p,k?(cx-p.x)/d:p.vx/l,k?(cy-p.y)/d:p.vy/l,dt,1.55)}if(p.after){p.after=0;p.stun=is(p,'dive')?.15:.45;return}
 steer(p,inp.mx||0,inp.my||0,dt,is(p,'burst')&&S.t<1.6?1.22:1)}
// What the defender you control should do right now: words, a spot to go to, and maybe a man (who) or a zone to mark.
// It only knows what a defender would: a run is not given away before the handoff
function job(S,p){const c=S.car,b=S.ball;if(!p||S.res||S.me&&S.user==='o'&&!S.punt&&c?.side!=='d')return p&&!S.res&&S.me?jobO(S,p):null;if(c?.side===S.user||S.me&&S.punt&&!S.kicked)return null;
 const meet=c=>{let T=0;for(let i=0;i<5;i++)T=clamp(hyp(c.x+c.vx*T-p.x,c.y+c.vy*T-p.y)/p.spd,0,2.2);return{x:clamp(c.x+c.vx*T,1,119),y:clamp(c.y+c.vy*T,1,52)}};
 if(S.punt){if(p.eng)return{t:'Blocked: dive to break free',x:p.x,y:p.y};if(S.user==='d'&&!S.kicked)return{t:'Rush the punter',x:S.qb.x,y:S.qb.y,who:S.qb};if(S.user==='d')return b?{t:'The punt is coming to you',x:clamp(b.tx,12,109),y:clamp(b.ty,2,51)}:null;return c?{t:'Tackle the returner',...meet(c),who:c}:{t:'Get to the returner',x:S.ret.x,y:S.ret.y,who:S.ret}}
 if(S.user!=='d'){return c?.side==='d'?{t:'Tackle the ball carrier',...meet(c),who:c}:null}
 if(p.eng)return{t:'Blocked: dive to break free',x:(c||S.qb).x,y:(c||S.qb).y,who:c||S.qb};
 if(b)return{t:'Ball is up: get to this spot',x:clamp(b.tx,1,119),y:clamp(b.ty,1,52)};
 if(c&&S.fAt!==undefined)return{t:D2(p,c)<2.6?'Dive now':'Tackle the ball carrier',...meet(c),who:c};
 const a=p.a;if(a[0]==='r')return{t:S.play.fake?S.play===FAKES.punt?'Rush the punter':'Rush the kicker':'Rush the quarterback',x:S.qb.x,y:S.qb.y,who:S.qb};
 if(a[0]==='m'){const r=S.P.find(q=>q.side==='o'&&q.key===a[1]);return{t:`Cover receiver ${REC.indexOf(a[1])+1}: stay close`,x:r.x,y:r.y,who:r,num:REC.indexOf(a[1])+1}}
 const x=Math.min(S.los+a[1],116.5),y=clamp(S.by+a[2],2,51.3),deep=a[1]>14,z={x,y,rx:deep?6.5:4.5,ry:deep?8:5.5};let r=null,m=1;if(S.live)for(const q of S.P)if(q.side==='o'&&q.route){const d=hyp((q.x-x)/z.rx,(q.y-y)/z.ry);if(d<m){m=d;r=q}}
 return r?{t:'Cover the man in your zone',x:r.x,y:r.y,who:r,zone:z}:{t:deep?'Guard this deep zone':'Guard this zone',x,y,zone:z}}
// The same for your own player on offense
function jobO(S,p){const b=S.ball,c=S.car;if(p===c||p===S.qb)return null;if(b)return b.to===p?{t:'The ball is coming to you',x:clamp(b.tx,1,119),y:clamp(b.ty,1,52)}:null;
 if(p===S.rb&&S.play.k==='run'&&!S.gave)return{t:S.live?'Take the handoff':'You get the ball',x:p.x,y:p.y};
 if(p.route&&S.fAt===undefined){const r=p.route.p,w=r[p.wp];return w?{t:S.call?'Get open, the pass is coming':'Run your route',x:w[0],y:w[1]}:{t:'Get open',x:p.x,y:p.y}}
 const q=c&&c!==S.qb||S.fAt!==undefined?c:S.qb,run=S.play.k==='run'||S.fAt!==undefined,l=S.P.filter(d=>d.side==='d'&&d.stun<=0&&(run||d.a?.[0]==='r')&&(!run||d.x>(q||p).x-2)),n=!run&&p.as&&p.as.stun<=0?p.as:l.sort((a,d)=>D2(a,p)-D2(d,p))[0];
 return n?{t:c&&c!==S.qb?'Block for the runner':run?'Block him':'Protect the quarterback',x:n.x,y:n.y,who:n}:null}
// ---------- punts ----------
// Snap, two seconds of protection, the kick, then the return team turns and blocks for the returner
function newPunt({off,def,los,by,kind,power,user}){const P=[],k=clamp((off.K.r-50)/49,0,1),pw=clamp(power,0,1.15),over=pw>1?pw-1:0,far=is(off.K,'boot')?6:0,wob=is(off.K,'place')?.4:1;let dist,ty;if(kind==='coffin'){dist=(33+k*7)*Math.min(pw,1)+over*70+far+gauss()*(2.6-k*1.6)*wob;ty=by<26.6?-.5:53.8}else{dist=(43+k*11)*Math.min(pw,1)-over*45+far+gauss()*2.5*wob;ty=clamp(is(off.K,'place')?by+(by<26.6?-14:14):26.6+gauss()*8,7,46)}
 const p=man('o','P','K',Math.max(1,los-13),by,off.K.r);P.push(p);for(let i=0;i<10;i++)P.push(man('o','G'+i,i%2?'S':'LB',los-.8,i<8?by-6+i*1.7:(i===8?4:49.3),72));const tx=los+dist,r=man('d','RET','RB',Math.min(clamp(tx,30,108),108),clamp(ty,8,45),def.RB.r);P.push(r);for(let i=0;i<10;i++)P.push(Object.assign(man('d','B'+i,'LB',los+(i<8?1.2:3),i<8?by-6+i*1.7:(i===8?5:48.3),70),{a:R}));
 for(let i=0;i<8;i++)P[1+i].as=P[12+i];
 return{P,punt:kind,play:{k:'punt'},los,by,f:1,user,qb:p,rb:p,car:null,ret:r,sel:user==='o'?P[9]:null,hold:2.25,t:0,live:true,res:null,ev:[],stat:{},ball:null,kick:{sx:p.x+1,sy:by,x:p.x+1,y:by,z:1,t:0,T:kind==='coffin'?3.1:3.9+k*.4,tx,ty,d:dist}}}
function stepPunt(S,dt,inp,me,in2,me2){const r=S.ret;if(!S.kicked){if((S.hold-=dt)<=0){S.kicked=true;S.ball=S.kick;S.ev.push('punt');for(const p of S.P)p.eng=p.bt=null}else if(S.P.some(p=>p.side==='d'&&!p.eng&&p.stun<=0&&D2(p,S.qb)<1.35)){S.ev.push('break');return S.qb.x<=10?dead(S,'safety',S.qb.x,S.by):dead(S,'down',S.qb.x,S.by,{side:'d',kick:1,block:1})}}
 const b=S.ball,held=(p,rate)=>{if(Math.random()<rate*dt){p.eng.stun=.6;p.eng=null;p.free=1.3;return false}return true};
 for(const p of S.P){if(p===S.qb&&p.side==='o'&&!(p===S.me&&S.kicked)){drive(p,p.x,p.y,dt);continue}if((p===me&&S.user||p===me2)&&(p!==r||S.car===r)){control(S,p,p===me?inp:in2,dt);continue}
  if(p.stun>0){drive(p,p.x,p.y,dt);continue}if(p===r){S.car===r?runner(S,r,dt):drive(r,clamp(S.kick.tx,12,109),clamp(S.kick.ty,2,51),dt);continue}
  const wide=+p.key[1]>7;
  if(p.side==='o'){if(!S.kicked&&!wide){block(S,p,dt,false);continue}if(p.eng&&held(p,.42)){drive(p,p.x+3,p.y,dt,.3);continue}S.car?chase(p,S.car,dt):drive(p,S.kick.tx-4,S.kick.ty+(p.y0-26.6)*.35,dt,.86)}
  else if(!S.kicked&&!wide){if(p.eng&&held(p,.02)){drive(p,S.qb.x,S.qb.y,dt,.13);continue}drive(p,S.qb.x,S.qb.y,dt)}
  else block(S,p,dt,true)}
 if((S.user==='d'?inp:S.two==='d'?in2:{}).act&&b&&b.t>.6)S.fair=true;move(S,dt);
 if(b){b.t+=dt;const k=Math.min(1,b.t/b.T);b.x=b.sx+(b.tx-b.sx)*k;b.y=b.sy+(b.ty-b.sy)*k;b.z=1+4*k*(1-k)*15;if(k>=1){const oob=b.ty<0||b.ty>53.3;if(b.tx>=110)return dead(S,'touchback',110,26);if(oob)return dead(S,'down',b.tx,clamp(b.ty,0,53),{side:'d',oob:1,kick:1});const near=Math.min(...team(S,'o').map(p=>D2(p,r)));if(D2(r,{x:b.tx,y:b.ty})>4)return dead(S,'down',b.tx+rnd(6),b.ty,{side:'d',kick:1});if(S.fair||(S.user!=='d'&&S.two!=='d'&&near<4.5))return dead(S,'down',b.tx,b.ty,{side:'d',kick:1,fair:1});gain(S,r,'field')}}
 tackle(S,dt);edge(S)}
// ---------- kicks ----------
const fgDist=ball=>Math.round(100-ball+17),fgMax=t=>47+clamp((t.K.r-50)/49,0,1)*14+(is(t.K,'leg')?6:0);
const fgOdds=(t,d)=>clamp(1.12-.0000048*d**3.05-(1-clamp((t.K.r-50)/49,0,1))*.12*(d/40),0,.985)*(d>fgMax(t)+1?0:1);

// ---------- the game: score, clock, downs ----------
const st0=()=>({plays:0,py:0,ry:0,cmp:0,att:0,ptd:0,rtd:0,int:0,sack:0,fum:0,fd:0});
function newGame(a,b,qlen,playoff){return{t:[a,b],s:[0,0],q:1,clk:qlen,qlen,p:ri(0,1),first:0,ball:30,dn:1,dist:10,y:26.6,to:[3,3],pend:0,ph:'play',st:[st0(),st0()],playoff,otn:0,qn:1,stop:true,box:[[0,0,0,0,0],[0,0,0,0,0]]}}
const begin=g=>{g.first=g.p;return g};
function points(g,i,n){g.s[i]+=n;g.box[i][Math.min(g.q,5)-1]+=n}
function possess(g,i,ball){if(g.q>4)g.otn++;g.p=i;g.ball=clamp(Math.round(ball),1,99);g.dn=1;g.dist=Math.min(10,100-g.ball);g.y=26.6;g.ph='play';g.pend=0}
function clockCheck(g){if(g.q>4){if(g.ph==='play'&&g.otn>=2&&g.s[0]!==g.s[1])g.ph='over';return}if(g.clk>0||g.ph!=='play')return;g.clk=0;g.pend=0;if(g.q===4){if(g.s[0]!==g.s[1]){g.ph='over';return}g.q=5;g.otn=-1;g.to=[2,2];possess(g,ri(0,1),30);return}g.q++;g.clk=g.qlen;if(g.q===3){g.to=[3,3];possess(g,1-g.first,30)}}
const run=(g,s)=>{if(g.q<=4&&g.ph!=='two')g.clk=Math.max(0,g.clk-s)};
// The two-minute warning stops the clock once in the 2nd and 4th quarters. One-minute quarters have none
const warnDue=g=>(g.q===2||g.q===4)&&g.ph==='play'&&g.qlen>=120&&g.clk<=120&&g.clk>0&&g.tmw!==g.q;
// Runs off the time between plays. Returns false if the quarter ended first
function huddle(g){if(g.pend>0){if(g.q<5&&(g.q===2||g.q===4)&&g.qlen>120&&g.tmw!==g.q&&g.clk-g.pend<=120){g.tmw=g.q;g.pend=Math.max(0,g.clk-120)}run(g,g.pend);g.pend=0;const q=g.q;clockCheck(g);return g.q===q&&g.ph!=='over'}return true}
function finish(g,S){if(S.res.k==='inc'||S.res.oob)g.stop=true;const r=S.res,o=g.p,d=1-o,T=g.st[o],los=g.ball,two=g.ph==='two',at=clamp(r.x-10,0,100);let msg='',big=false;run(g,S.t);
 if(two){const ok=r.k==='td'&&r.side==='o';if(ok)points(g,o,2);possess(g,d,30);clockCheck(g);return{msg:ok?'Two points':'Conversion fails',big:ok}}
 const yds=Math.round(at-los);if(!S.punt){T.plays++;T.att+=S.stat.att||0;T.cmp+=S.stat.cmp||0;T.int+=S.stat.int||0;const own=!S.stat.int&&['down','td','fumble','safety'].includes(r.k)&&!(r.side==='d');if(own){if(r.sack){T.sack++;T.py+=yds}else if(S.stat.cmp){T.py+=yds;if(r.k==='td')T.ptd++}else{T.ry+=yds;if(r.k==='td')T.rtd++}}}
 if(r.k==='td'){const who=r.side==='o'?o:d;points(g,who,6);g.p=who;g.ph='pat';g.pend=0;return{msg:S.stat.int?'Pick six':S.punt?'Punt return touchdown':'Touchdown',big:true,td:who}}
 if(r.k==='safety'){points(g,d,2);possess(g,d,38);msg='Safety';big=true}
 else if(r.k==='touchback'){possess(g,d,20);msg='Touchback'}
 else if(r.k==='fumble'){T.fum++;if(at>=100)possess(g,d,20);else possess(g,d,100-at);msg='Fumble, defense has it';big=true}
 else if(r.k==='down'&&r.side==='d'){if(at>=100)possess(g,d,20);else possess(g,d,100-at);msg=S.punt?(r.block?'Punt blocked':r.fair?'Fair catch':`Punt of ${Math.round((S.ball?.tx??S.res.x)-S.los)}`):'Intercepted';if(S.punt&&!r.kick)msg=`Returned to the ${spot(g.ball)}`;big=!S.punt||!!r.block}
 else if(r.k==='inc'){g.dn++;g.pend=0;msg=r.away?'Thrown away':r.broke?'Broken up':'Incomplete';if(g.dn>4){possess(g,d,100-los);msg='Turnover on downs';big=true}}
 else{g.ball=clamp(Math.round(at),1,99);g.y=clamp(r.y,23.6,29.7);const got=g.ball-los;g.dist-=got;g.pend=r.oob||g.rt?0:Math.round(g.qlen*.05)+3;msg=r.sack?`Sacked for ${Math.abs(yds)}`:got>0?`Gain of ${got}`:got<0?`Loss of ${-got}`:'No gain';if(g.dist<=0){T.fd++;g.dn=1;g.dist=Math.min(10,100-g.ball);msg+=', first down'}else if(++g.dn>4){possess(g,d,100-g.ball);msg='Turnover on downs';big=true}}
 clockCheck(g);return{msg,big}}
function kick(g,good){const o=g.p;if(g.ph==='pat'){if(good)points(g,o,1);possess(g,1-o,30);clockCheck(g);return{msg:good?'Extra point is good':'Extra point missed'}}if(!g.rt)run(g,5);if(good){points(g,o,3);possess(g,1-o,30)}else possess(g,1-o,Math.max(20,100-g.ball+7));clockCheck(g);return{msg:good?'Field goal is good':'Field goal missed',big:true}}
const spot=b=>b===50?'50':b<50?'own '+b:'opponent '+(100-b);
// ---------- computer coaches ----------
const weigh=w=>{let s=Object.values(w).reduce((a,b)=>a+b,0)*Math.random();for(const k in w)if((s-=w[k])<0)return+k;return 0};
function callO(g,L){const o=g.p,me=L[g.t[o]],diff=g.s[o]-g.s[1-o],late=g.q>=4&&g.clk<g.qlen*.35,d=fgDist(g.ball);if(g.ph==='two')return{i:pick([0,1,3,5,7,11,15,18])};
 if(g.dn===4){const need=diff<0&&late;if(need&&!(diff>=-3&&d<=fgMax(me)))return g.dist>8?{i:pick([5,6,7,8])}:{i:pick([3,4,5])};if(d<=fgMax(me)-1&&g.dist<=6&&Math.random()<.05)return{fake:'kick'};if(d<=fgMax(me)-1&&!(g.dist<=1&&g.ball>97&&Math.random()<.5))return{fg:1};if(g.dist<=2&&g.ball>52&&Math.random()<.5)return{i:pick(g.dist<=1?[13,11,13]:[0,3,11])};if(g.ball>35&&g.dist<=6&&Math.random()<.1)return{fake:'punt'};return{punt:g.ball>52?'coffin':'deep'}}
 if(g.q===2&&g.clk<8&&d<=fgMax(me)||g.q===4&&g.clk<8&&diff<=0&&diff>=-3&&d<=fgMax(me))return{fg:1};
 if((g.q===2||late&&diff<0)&&g.clk<9&&g.ball>40&&g.ball<75&&g.q<5)return{i:14};
 const w=g.dist<=2?{0:5,1:2,3:2,4:1,8:1,11:4,13:g.dist<=1?4:0,15:1}:g.dist<=6?{0:3,1:2,2:2,3:2,4:2,5:2,7:2,8:1,9:1,10:2,11:1,12:2,15:3,18:1,19:1}:g.dn===1?{0:3,1:2,2:1,3:2,4:1,5:1,6:1,7:1,8:2,9:1,10:2,11:1,12:2,16:1,17:1,18:1}:{2:1.5,3:1,4:2,5:2,6:2,7:2,8:1,9:2,16:3,17:2,18:2,19:2};if(late&&diff<0){w[0]=0;w[1]=0;w[6]=(w[6]||0)+3}if(late&&diff>0){w[0]=(w[0]||0)+7;w[1]=(w[1]||0)+4}return{i:weigh(w),flip:Math.random()<.5}}
function callD(g){const late=(g.q===4||g.q===2)&&g.clk<g.qlen*.15;return weigh(g.dist<=2||g.ball>94?{6:5,0:2,2:2,4:2,14:3,12:1}:g.dist>=9&&g.dn>1?{1:2,3:2,5:2,7:2,8:2,9:late?6:1,0:1,10:2,11:2,12:1,13:1,16:1,17:2,18:1,19:1}:{0:2,1:2,2:3,3:2,4:1,5:1,6:1,7:1,8:1,10:1,11:1,12:1,13:.7,15:1,16:2,18:.7,19:.7})}
const wantsTimeout=g=>{const i=1-g.p;return (g.pend>0||g.rt&&!g.stop)&&g.q===4&&g.clk<g.qlen*.4&&g.s[i]<g.s[1-i]&&g.to[i]>0};
const buff=(t,d,tilt=0)=>{if(!d)return t;const o={};for(const k in t)o[k]={...t[k],r:clamp(t[k].r+d,45,99),up:clamp(t[k].r+d,45,99)-t[k].r,tilt};return o};
// Plays one snap with computers on both sides (used by Sim drive and by tests)
function autoSnap(g,L,books,call){if(g.ph==='pat'){const o=g.p,go=g.q>=4&&g.s[o]-g.s[1-o]===-2;if(go){g.ph='two';g.ball=98;g.dn=1;g.dist=2;g.y=26.6}else return kick(g,Math.random()<fgOdds(L[g.t[o]],33))}
 if(wantsTimeout(g)){g.to[1-g.p]--;g.pend=0}if(!huddle(g))return{msg:''};const off=L[g.t[g.p]],def=L[g.t[1-g.p]],c=call||callO(g,L);if(c.fg)return kick(g,Math.random()<fgOdds(off,fgDist(g.ball)));
 let S;if(c.fake){S=newPlay({off,def,play:FAKES[c.fake],dp:FAKED[c.fake],los:10+g.ball,by:g.y,fool:Math.random()<.7?1.6:.2});S.live=true}else if(c.punt)S=newPunt({off,def,los:10+g.ball,by:g.y,kind:c.punt,power:rnd(1.03,.85)});else{S=newPlay({off,def,play:g.p?cpuPlay(c.i,g.dist<3):books[0].off[c.i],dp:books[1-g.p].def[callD(g)],los:10+g.ball,by:g.y,flip:c.flip});S.live=true}
 for(let i=0;i<1400&&!S.res;i++)step(S,1/60);if(!S.res)dead(S,'down',S.los,26,{side:'o'});const r=finish(g,S);r.S=S;return r}
