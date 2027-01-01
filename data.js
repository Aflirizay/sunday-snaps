// Teams, plays, players and the season. No drawing here.
const rnd=(a=1,b=0)=>b+Math.random()*(a-b),ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random());
const shuffle=a=>{a=[...a];for(let i=a.length;i-->1;){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
// city, nickname, short, main colour, second colour; blocks of 4 are divisions
const TEAMS=[['Buffalo','Bills','BUF','#00338d','#c60c30'],['Miami','Dolphins','MIA','#008e97','#fc4c02'],['New England','Patriots','NE','#002244','#c60c30'],['New York','Jets','NYJ','#125740','#ffffff'],
['Baltimore','Ravens','BAL','#241773','#9e7c0c'],['Cincinnati','Bengals','CIN','#fb4f14','#000000'],['Cleveland','Browns','CLE','#4c2a13','#ff3c00'],['Pittsburgh','Steelers','PIT','#1c1c1c','#ffb612'],
['Houston','Texans','HOU','#03202f','#a71930'],['Indianapolis','Colts','IND','#002c5f','#ffffff'],['Jacksonville','Jaguars','JAX','#006778','#d7a22a'],['Tennessee','Titans','TEN','#0c2340','#4b92db'],
['Denver','Broncos','DEN','#fb4f14','#002244'],['Kansas City','Chiefs','KC','#e31837','#ffb81c'],['Las Vegas','Raiders','LV','#101010','#a5acaf'],['Los Angeles','Chargers','LAC','#0080c6','#ffc20e'],
['Dallas','Cowboys','DAL','#003594','#b0b7bc'],['New York','Giants','NYG','#0b2265','#a71930'],['Philadelphia','Eagles','PHI','#004c54','#a5acaf'],['Washington','Commanders','WAS','#5a1414','#ffb612'],
['Chicago','Bears','CHI','#0b162a','#c83803'],['Detroit','Lions','DET','#0076b6','#b0b7bc'],['Green Bay','Packers','GB','#203731','#ffb612'],['Minnesota','Vikings','MIN','#4f2683','#ffc62f'],
['Atlanta','Falcons','ATL','#a71930','#000000'],['Carolina','Panthers','CAR','#0085ca','#101820'],['New Orleans','Saints','NO','#101820','#d3bc8d'],['Tampa Bay','Buccaneers','TB','#d50a0a','#34302b'],
['Arizona','Cardinals','ARI','#97233f','#ffb612'],['Los Angeles','Rams','LAR','#003594','#ffa300'],['San Francisco','49ers','SF','#aa0000','#b3995d'],['Seattle','Seahawks','SEA','#002244','#69be28']].map(([c,n,a,p,s],i)=>({i,c,n,a,p,s}));
const DIVS=['AFC East','AFC North','AFC South','AFC West','NFC East','NFC North','NFC South','NFC West'],divOf=i=>i>>2,confOf=i=>i>>4;
// 23 starting spots: 11 on offense, 11 on defense, 1 kicker who also punts. GRP is the kind of player each spot needs
const POS={QB:'Quarterback',RB:'Running back',X:'Receiver 1',Z:'Receiver 2',H:'Slot receiver',Y:'Tight end',LT:'Left tackle',LG:'Left guard',C:'Center',RG:'Right guard',RT:'Right tackle',E1:'Left end',T1:'Nose tackle',T2:'Defensive tackle',E2:'Right end',W:'Left linebacker',M:'Middle linebacker',S:'Right linebacker',C1:'Left cornerback',C2:'Right cornerback',FS:'Free safety',SS:'Strong safety',K:'Kicker and punter'};
const GRP={QB:'QB',RB:'RB',X:'WR',Z:'WR',H:'WR',Y:'TE',LT:'OL',LG:'OL',C:'OL',RG:'OL',RT:'OL',E1:'DL',T1:'DL',T2:'DL',E2:'DL',W:'LB',M:'LB',S:'LB',C1:'CB',C2:'CB',FS:'S',SS:'S',K:'K'},GNAME={QB:'Quarterback',RB:'Running back',WR:'Receiver',TE:'Tight end',OL:'Offensive lineman',DL:'Defensive lineman',LB:'Linebacker',CB:'Cornerback',S:'Safety',K:'Kicker and punter'},SLOTS=Object.keys(POS),OLINE=['LT','LG','C','RG','RT'],spots=g=>SLOTS.filter(k=>GRP[k]===g);
const WO={QB:.3,RB:.1,X:.12,Z:.1,H:.06,Y:.07,LT:.05,LG:.05,C:.05,RG:.05,RT:.05},WD={E1:.075,T1:.075,T2:.075,E2:.075,W:.08,M:.09,S:.08,C1:.125,C2:.125,FS:.1,SS:.1};
const rate=(t,w)=>Math.round(Object.entries(w).reduce((s,[k,v])=>s+t[k].r*v,0)),offR=t=>rate(t,WO),defR=t=>rate(t,WD),ovr=t=>Math.round((offR(t)+defR(t))/2);

// ---------- playbook ----------
// Spots are [yards past the line, yards right of the ball]. Routes are points measured from the receiver's own spot; s:1 means stop there.
const REC=['X','H','Y','Z','R'],FORMS={Shotgun:{QB:[-5,0],R:[-5,3],X:[-.7,-21],H:[-1,-11],Y:[-1,10],Z:[-.7,21]},'Single back':{QB:[-1.3,0],R:[-7,0],X:[-.7,-21],H:[-1,-12],Y:[-.5,4.8],Z:[-1,19]},Trips:{QB:[-5,0],R:[-5,-3],X:[-.7,-21],H:[-1,8],Y:[-1,13.5],Z:[-.7,20]},Tight:{QB:[-1.3,0],R:[-6.5,0],X:[-.6,-9],H:[-.5,-4.8],Y:[-.5,4.8],Z:[-1,9]},Pistol:{QB:[-4,0],R:[-7.2,0],X:[-.7,-21],H:[-1,-11],Y:[-.5,4.8],Z:[-.7,20]},Empty:{QB:[-5,0],R:[-1,14.5],X:[-.7,-21],H:[-1,-11],Y:[-1,8],Z:[-.7,21]},
'I formation':{QB:[-1.3,0],R:[-6.7,0],X:[-.7,-21],H:[-1,-11],Y:[-4.3,0],Z:[-.7,20]},'Offset I':{QB:[-1.3,0],R:[-6.7,0],X:[-.7,-20],H:[-.5,-4.8],Y:[-4.3,2.6],Z:[-.7,20]},'Split backs':{QB:[-1.3,0],R:[-5.8,3],X:[-.7,-21],H:[-5.8,-3],Y:[-.5,4.8],Z:[-.7,20]},'Shotgun two backs':{QB:[-5,0],R:[-5,3],X:[-.7,-21],H:[-5,-3],Y:[-.5,4.8],Z:[-.7,20]},Wishbone:{QB:[-1.3,0],R:[-6.7,0],X:[-.7,-20],H:[-4.8,-2.8],Y:[-4.8,2.8],Z:[-.7,20]},Bunch:{QB:[-5,0],R:[-5,-3],X:[-.7,-21],H:[-1.2,9],Y:[-.7,11.5],Z:[-1.2,14]},
Punt:{QB:[-12,0],R:[-5,2.5],X:[-.7,-21],H:[-.8,-5],Y:[-.8,5],Z:[-.7,21]},Kick:{QB:[-7,0],R:[-8.5,-2.5],X:[-.6,-4.7],H:[-1.2,-6.4],Y:[-1.2,6.4],Z:[-.6,4.7]}},HIDDEN=['Punt','Kick'],BACKS={'I formation':{Y:'fullback'},'Offset I':{Y:'fullback'},'Split backs':{H:'2nd running back'},'Shotgun two backs':{H:'2nd running back'},Wishbone:{Y:'fullback',H:'2nd running back'}}; // who else lines up in the backfield
// Who runs with it: o.who when that player lines up in the backfield, otherwise the running back. Quarterback runs have o.qb instead
const runKey=o=>o.k==='run'&&!o.qb&&BACKS[o.f]?.[o.who]?o.who:'R';
// A play may also have b: spots where blockers go to block (L0 to L4 is the line, left to right), and a defense may have l: spots where defenders line up.
// Blockers on a pass can't go past the line. On a screen they can go a little further
const BLOCKERS=['L0','L1','L2','L3','L4',...REC],spotMax=o=>o.k==='run'?29:o.scr?8:1;
const go=(...p)=>({p}),to=(...p)=>({p,s:1});
const OFF=[
{n:'Inside zone',f:'Single back',k:'run',run:[[-2.5,.7],[2,1],[9,1.5]],r:{},tip:'Safe yards up the middle'},
{n:'Toss sweep',f:'Tight',k:'run',toss:1,run:[[-6,7],[-2,12],[5,14]],r:{},tip:'Beat them to the edge'},
{n:'Draw',f:'Shotgun',k:'run',late:1,run:[[-1.5,.5],[4,0],[10,-1]],r:{},tip:'Looks like a pass, then hits the middle'},
{n:'Quick slants',f:'Shotgun',k:'pass',r:{X:go([2.5,0],[8,6]),H:go([2,0],[6,5]),Y:go([2,0],[6,-5]),Z:go([2.5,0],[8,-6]),R:to([5,6])},tip:'Ball out fast against man'},
{n:'Curl flat',f:'Shotgun',k:'pass',r:{X:to([10,0],[8,1.5]),H:go([2,0],[4,-8]),Y:go([2,0],[4,8]),Z:to([10,0],[8,-1.5]),R:to([9,-2])},tip:'Finds holes in zone'},
{n:'Mesh',f:'Shotgun',k:'pass',r:{X:go([12,0],[20,7]),H:go([2.5,2],[5,11],[6,28]),Y:go([2,-2],[4,-10],[5,-28]),Z:to([11,0],[9,-1.5]),R:go([4,7],[8,12])},tip:'Crossers rub off man coverage'},
{n:'Four verticals',f:'Shotgun',k:'pass',r:{X:go([30,-.5]),H:go([12,1],[30,2.5]),Y:go([12,-1],[30,-2.5]),Z:go([30,.5]),R:to([9,-3])},tip:'Everybody deep'},
{n:'Smash',f:'Shotgun',k:'pass',r:{X:to([6,0],[5,.5]),H:go([10,0],[20,-9]),Y:go([10,0],[20,10]),Z:to([6,0],[5,-.5]),R:to([9,-3])},tip:'High-low on the corner'},
{n:'Play action post',f:'Single back',k:'pass',pa:1,r:{X:go([13,0],[28,9]),H:go([9,0],[11,8],[12,26]),Y:null,Z:go([30,1]),R:to([6,9])},tip:'Fake the run, hit the post'},
{n:'Back screen',f:'Shotgun',k:'pass',scr:1,r:{X:go([25,0]),H:go([18,-3]),Y:go([18,3]),Z:go([25,0]),R:to([3,3],[3,7])},tip:'Let the rush come, dump it off'},
{n:'Outside zone',f:'Single back',k:'run',run:[[-4,4],[0,8],[6,11]],r:{},tip:'Stretch them sideways, then cut'},
{n:'Power',f:'Tight',k:'run',run:[[-2.5,2.5],[2,4],[9,5]],r:{},tip:'Downhill behind the right side'},
{n:'Counter',f:'Pistol',k:'run',run:[[-5.4,-1.4],[-1.8,2.6],[4,4]],r:{},tip:'Step left, hit it right'},
{n:'QB sneak',f:'Tight',k:'run',qb:1,run:[[1,.6],[6,.6]],r:{},tip:'You keep it. For a yard or two'},
{n:'Hail Mary',f:'Shotgun',k:'pass',r:{X:go([42,8]),H:go([42,4]),Y:go([42,-4]),Z:go([42,-8]),R:null},tip:'Last play, throw it up'},
{n:'Stick',f:'Trips',k:'pass',r:{X:go([3,0],[9,6]),H:to([6,0],[6,1]),Y:to([6,0],[6,2.5]),Z:go([26,0]),R:to([4,-6])},tip:'Easy six yards on third down'},
{n:'Levels',f:'Shotgun',k:'pass',r:{X:go([5,0],[6,14]),H:go([11,0],[12,16]),Y:go([15,0],[26,-4]),Z:to([12,0],[10,-1.5]),R:to([3,7])},tip:'Two crossers at two depths'},
{n:'Post wheel',f:'Shotgun',k:'pass',r:{X:go([12,0],[27,10]),H:go([3,-6],[9,-8],[30,-8]),Y:to([8,0],[8,-3]),Z:to([14,0],[12,-1.5]),R:to([4,6])},tip:'The post clears room for the wheel'},
{n:'Flood',f:'Trips',k:'pass',r:{X:go([12,0],[24,10]),H:go([2,1],[4,15]),Y:go([10,0],[17,9]),Z:go([28,1]),R:null},tip:'Three levels on one sideline'},
{n:'Empty outs',f:'Empty',k:'pass',r:{X:to([6,0],[6,-4]),H:go([2,0],[7,6]),Y:to([6,0],[6,3]),Z:to([6,0],[6,4]),R:go([11,0],[23,-6])},tip:'Five receivers, no extra blocker'}];
// Other looks computer teams use for their plays: play number, formation and what changes. Each gains about as much as the original
const LOOKS=[
[0,'I formation',{b:{Y:[5,1]}}],[0,'I formation',{who:'Y'}],[0,'Split backs',{}],[0,'Shotgun two backs',{}],[0,'Wishbone',{b:{Y:[5,2]}}],
[1,'I formation',{}],[1,'Offset I',{}],[1,'Wishbone',{}],
[2,'Shotgun two backs',{}],[2,'Bunch',{}],
[10,'I formation',{}],[10,'Offset I',{}],[10,'Wishbone',{}],
[11,'I formation',{}],[11,'Offset I',{b:{Y:[4,4]}}],[11,'Split backs',{who:'H'}],[11,'Wishbone',{}],
[12,'I formation',{b:{Y:[4,4]}}],[12,'Shotgun two backs',{}],
[4,'Split backs',{}],[5,'Bunch',{}],[6,'Split backs',{}],[8,'I formation',{}],[8,'Offset I',{}],[9,'Shotgun two backs',{}],[18,'Bunch',{}]].map(([i,f,o])=>({...OFF[i],f,...o,i}));
// The play a computer team really lines up in. Close to the marker they go to the extra backs more
function cpuPlay(i,short){const l=LOOKS.filter(p=>p.i===i);return l.length&&Math.random()<(short?.7:.45)?pick(l):OFF[i]}
const FRONT={E1:[1,-4],T1:[1,-1.3],T2:[1,1.3],E2:[1,4],W:[4.8,-4.5],M:[4.8,0],S:[4.8,4.5],C1:[6,-21],C2:[6,21],FS:[14,-6],SS:[12,7]},DKEYS=Object.keys(FRONT),GROUP={E1:'DL',T1:'DL',T2:'DL',E2:'DL',W:'LB',M:'LB',S:'LB',C1:'CB',C2:'CB',FS:'S',SS:'S'};
const R=['r'],z=(a,b)=>['z',a,b],m=k=>['m',k],line={E1:R,T1:R,T2:R,E2:R};
const DEF=[
{n:'Cover 1',a:{...line,W:m('R'),M:z(7,0),S:m('Y'),C1:m('X'),C2:m('Z'),SS:m('H'),FS:z(21,0)},tip:'Man with one deep safety'},
{n:'Cover 2',a:{...line,W:z(7,-10),M:z(8,0),S:z(7,10),C1:z(6,-20),C2:z(6,20),FS:z(20,-12),SS:z(20,12)},tip:'Two deep, five under'},
{n:'Cover 3',a:{...line,W:z(7,-11),M:z(7,-3),S:z(7,5),SS:z(7,13),C1:z(18,-19),C2:z(18,19),FS:z(21,0)},tip:'Three deep, solid against the run'},
{n:'Quarters',a:{...line,W:z(7,-11),M:z(7,0),S:z(7,11),C1:z(17,-20),C2:z(17,20),FS:z(17,-7),SS:z(17,7)},tip:'Four across, stops deep shots'},
{n:'All-out blitz',a:{...line,W:R,M:R,S:m('Y'),C1:m('X'),C2:m('Z'),SS:m('H'),FS:m('R')},tip:'Six rush, nobody deep'},
{n:'Tampa 2',a:{...line,W:z(7,-9),M:z(16,0),S:z(7,9),C1:z(6,-20),C2:z(6,20),FS:z(21,-13),SS:z(21,13)},tip:'Middle linebacker runs the seam'},
{n:'Bear front',up:1,a:{...line,W:z(2,-6),M:z(3,0),S:z(2,6),C1:m('X'),C2:m('Z'),SS:m('Y'),FS:m('H')},tip:'Loads the box on short yardage'},
{n:'Fire zone',a:{E1:R,T1:R,T2:R,E2:z(6,9),W:R,M:R,S:z(8,0),C1:z(17,-19),C2:z(17,19),SS:z(7,-10),FS:z(20,0)},tip:'Blitz one side, drop the other'},
{n:'Two-man under',a:{...line,W:m('R'),M:m('H'),S:m('Y'),C1:m('X'),C2:m('Z'),FS:z(21,-13),SS:z(21,13)},tip:'Tight man with help over the top'},
{n:'Prevent',a:{E1:z(9,-6),T1:R,T2:R,E2:R,W:z(12,-14),M:z(13,2),S:z(12,15),C1:z(25,-18),C2:z(25,18),FS:z(29,-6),SS:z(29,7)},tip:'Give up short, never deep'},
{n:'Robber',a:{...line,W:m('R'),M:m('H'),S:m('Y'),C1:m('X'),C2:m('Z'),SS:z(11,0),FS:z(21,0)},tip:'Man, with a thief over the middle'},
{n:'Cover 6',a:{...line,W:z(7,-12),M:z(8,-2),S:z(7,8),C1:z(17,-20),C2:z(6,20),FS:z(17,-8),SS:z(20,12)},tip:'Quarters on one side, Cover 2 on the other'},
{n:'Nickel blitz',a:{...line,W:m('R'),M:m('H'),S:m('Y'),C1:m('X'),C2:m('Z'),SS:R,FS:z(21,0)},tip:'A safety comes off the edge'},
{n:'Double A blitz',a:{E1:z(5,-9),T1:R,T2:R,E2:R,W:R,M:R,S:z(7,3),SS:z(7,12),C1:z(17,-19),C2:z(17,19),FS:z(20,0)},tip:'Two linebackers up the gut'},
{n:'Goal line',up:1,a:{...line,W:z(1,-5),M:z(1.5,0),S:z(1,5),C1:m('X'),C2:m('Z'),SS:z(2.5,7),FS:z(6,0)},tip:'Everybody up. Stops a yard, risks a bomb'},
{n:'QB spy',a:{...line,W:m('R'),M:z(4,0),S:m('Y'),C1:m('X'),C2:m('Z'),SS:m('H'),FS:z(21,0)},tip:'One man watches the quarterback'},
{n:'Buzz',a:{...line,W:z(6,-13),M:z(7,-3),S:z(6,14),SS:z(9,5),C1:z(18,-19),C2:z(18,19),FS:z(21,0)},tip:'Three deep, safety drops into the middle'},
{n:'Rush three',a:{E1:R,T1:R,T2:z(5,0),E2:R,W:z(7,-11),M:z(10,0),S:z(7,11),C1:z(8,-20),C2:z(8,20),FS:z(20,-11),SS:z(20,11)},tip:'Eight in coverage, slow rush'},
{n:'Corner blitz',a:{...line,C1:R,FS:m('X'),W:m('R'),M:z(8,0),S:m('Y'),C2:m('Z'),SS:m('H')},tip:'Surprise rush from out wide'},
{n:'Double receiver 1',a:{...line,C1:m('X'),FS:m('X'),W:m('R'),M:z(9,0),S:m('Y'),C2:m('Z'),SS:m('H')},tip:'Two men on their top receiver'}];
// Fakes: the kick formations, and how the other side lines up expecting a kick
const FAKES={punt:{n:'Fake punt',f:'Punt',k:'pass',fake:1,r:{X:go([10,0],[22,5]),H:to([9,-3],[8,-3]),Y:go([5,0],[10,8]),Z:to([12,0],[10,-1.5]),R:to([9,3],[12,4])},tip:'Throw it or run with the punter'},kick:{n:'Fake field goal',f:'Kick',k:'pass',fake:1,r:{X:go([5,0],[8,-8]),H:to([1.5,-5],[3,-11]),Y:go([3,2],[9,9]),Z:to([7,0],[8,1]),R:to([3,-10],[9,-12])},tip:'The holder throws or runs'}};
const FAKED={punt:{n:'Punt return',a:{...line,M:R,W:z(9,-9),S:z(9,9),C1:m('X'),C2:m('Z'),SS:z(15,0),FS:z(40,0)}},kick:{n:'Kick block',a:{...line,M:R,W:z(2,-7),S:z(2,7),C1:z(5,-9),C2:z(5,9),SS:z(3,0),FS:z(8,0)}}};
const LEVELS=[['Rookie',-9,.55],['Pro',0,1],['All-Pro',6,1.2],['Legend',12,1.45]]; // name, opponent rating change, how fast the rush reaches you
const KICKLV=[.88,1,1.1,1.2]; // how fast your kick meters move at each level
// Adaptive difficulty: L.adapt runs from 1 to 20, where 1 is Rookie, 4 is Pro, 7 is All-Pro, 10 is Legend and 20 is the hardest (TOP below). It moves after every game you play
const ADAPT=4,AMAX=20,TOP=[28,2,1.45],adaptOf=L=>clamp(Math.round(L.adapt)||4,1,AMAX); // TOP: rating change, rush, kick meters
// Turnovers are even up to level 10. After that tilt grows, so you are picked off more and they are picked off less (about a third at level 20)
function level(L){if(L.diff!==ADAPT)return{r:LEVELS[L.diff][1],rush:LEVELS[L.diff][2],kick:KICKLV[L.diff]};if(adaptOf(L)>10){const k=(adaptOf(L)-10)/(AMAX-10),up=(a,b)=>a+(b-a)*k;return{tilt:.3*k,r:Math.round(up(LEVELS[3][1],TOP[0])),rush:up(LEVELS[3][2],TOP[1]),kick:up(KICKLV[3],TOP[2])}}const t=(adaptOf(L)-1)/3,i=Math.min(2,Math.floor(t)),mix=(a,b)=>a+(b-a)*(t-i);return{r:Math.round(mix(LEVELS[i][1],LEVELS[i+1][1])),rush:mix(LEVELS[i][2],LEVELS[i+1][2]),kick:mix(KICKLV[i],KICKLV[i+1])}}
// A win makes it one level harder and a loss one level easier, or two for a margin of 17 or more
// In career mode it follows your own grade, from 3 to 10, not the score
function adaptMe(L,v){const a=adaptOf(L);v=Math.round(v*10)/10;L.adapt=clamp(a+(v>=8.5?2:v>=7?1:v>=6?0:v>=5?-1:-2),1,AMAX);return[a,L.adapt]}
function adaptTo(L,margin){const a=adaptOf(L);L.adapt=clamp(a+Math.sign(margin)*(Math.abs(margin)>16?2:1),1,AMAX);return[a,L.adapt]}
const PUNTS=[{id:'deep',n:'Deep punt',tip:'Maximum distance, can be returned'},{id:'coffin',n:'Coffin corner',tip:'Shorter, aimed out of bounds'}];
const newBook=()=>JSON.parse(JSON.stringify({off:OFF,def:DEF}));

// ---------- league ----------
const FIRST='Marcus,Tyrell,Cole,Jaden,Andre,Brock,Devin,Malik,Trey,Hunter,Isaiah,Dante,Cody,Xavier,Mason,Darius,Kai,Reggie,Owen,Jamal,Luca,Terrence,Wyatt,Omar,Caleb,Deion,Nico,Ray,Silas,Theo,Aaron,Adrian,Aiden,Alec,Alex,Alijah,Amari,Amir,Antoine,Antonio,Anthony,Ashton,Austin,Avery,Barrett,Beau,Ben,Blaine,Blake,Bo,Brady,Brandon,Braxton,Brayden,Brendan,Brennan,Brett,Brian,Bryce,Bryson,Byron,Cade,Calvin,Cam,Carlos,Carson,Carter,Cash,Cedric,Chad,Chandler,Chase,Chris,Christian,Clay,Clint,Clyde,Colby,Colin,Colt,Connor,Cooper,Corey,Cortez,Curtis,Dallas,Dalton,Damien,Damon,Daniel,Darnell,Darren,Dave,David,Davion,Dawson,Deandre,Demarcus,Denzel,Derek,Derrick,Desmond,Devonte,Dillon,Dominic,Donovan,Drew,Dwayne,Dwight,Dylan,Earl,Easton,Eddie,Eli,Elijah,Emmett,Eric,Ernie,Ethan,Evan,Ezekiel,Finn,Frank,Garrett,Gavin,Gene,George,Grady,Graham,Grant,Grayson,Greg,Griffin,Hakeem,Harrison,Hassan,Hayden,Heath,Henry,Holden,Hudson,Hugo,Ian,Ike,Isaac,Ivan,Jabari,Jack,Jackson,Jacob,Jake,Jalen,James,Jared,Jarrett,Jason,Javon,Jay,Jaylen,Jeff,Jeremiah,Jerome,Jesse,Jett,Joel,Joey,Jonah,Jordan,Joseph,Josh,Josiah,Juan,Julian,Justin,Kareem,Keegan,Keenan,Keith,Kellen,Kendall,Kendrick,Kenny,Kevin,Khalil,Kobe,Kyle,Kyler,Lamar,Lance,Landon,Larry,Leon,Leroy,Levi,Liam,Logan,Lonnie,Lucas,Luke,Mack,Manny,Mario,Mark,Marlon,Marquis,Marshall,Martin,Matt,Maurice,Max,Micah,Mike,Miles,Mitch,Mohamed,Montez,Myles,Nate,Neil,Nelson,Nick,Noah,Nolan,Orlando,Oscar,Parker,Pat,Peyton,Phil,Pierce,Preston,Quentin,Quincy,Quinn,Raheem,Randall,Rashad,Reid,Rex,Rhett,Ricky,Riley,Rob,Roman,Ronnie,Rory,Ross,Roy,Russell,Ryan,Sam,Sawyer,Scott,Sean,Seth,Shane,Shaun,Shawn,Sheldon,Simon,Skyler,Spencer,Stephon,Sterling,Tanner,Tate,Tavon,Taylor,Ted,Terrell,Tevin,Thaddeus,Tim,Titus,Tobias,Todd,Tom,Travis,Trent,Trevon,Trevor,Tristan,Troy,Tucker,Ty,Tyler,Tyree,Tyson,Vance,Vernon,Vic,Victor,Vince,Wade,Walker,Warren,Wes,Will,Wilson,Xander,Zach,Zane,Zeke,Zion'.split(','),
LAST='Banks,Holloway,Reyes,Whitlock,Okafor,Daniels,Mercer,Sutton,Vaughn,Pruitt,Langley,Boone,Castillo,Fontaine,Hargrove,Jessup,Kincaid,Lomax,Maddox,Nakamura,Osei,Pickett,Quarles,Rollins,Stokes,Tatum,Underwood,Voss,Winslow,Yates,Abbott,Abernathy,Adair,Adkins,Akers,Albright,Alston,Ames,Archer,Armstrong,Ashford,Atkins,Atwood,Avant,Ayers,Bagley,Baldwin,Ballard,Banner,Barber,Barlow,Barnes,Barrett,Bartlett,Bates,Battle,Baxter,Beasley,Beck,Bell,Benson,Berry,Bishop,Blackwell,Blair,Bledsoe,Bond,Booker,Bowen,Bowman,Boyd,Bradford,Bradshaw,Branch,Braswell,Briggs,Briscoe,Britt,Brooks,Broussard,Bryant,Buckner,Burks,Burrell,Burton,Bynum,Cain,Caldwell,Calloway,Camp,Cannon,Cantrell,Carr,Carver,Chambers,Chandler,Chaney,Childress,Clayborne,Clemons,Coates,Cobb,Coley,Collier,Combs,Conley,Cooks,Copeland,Corbin,Covington,Cox,Craig,Crawford,Crockett,Cross,Crowder,Crump,Culver,Cummings,Curry,Dalton,Darby,Daugherty,Davenport,Dawkins,Deal,Dean,Delgado,Dempsey,Denson,Dickerson,Dillard,Dixon,Dobbs,Dockery,Dorsey,Dotson,Douglas,Drake,Draper,Duckett,Dudley,Duncan,Dunn,Durham,Dyer,Easley,Eaton,Eldridge,Ellington,Ellis,Ellison,Emerson,English,Epps,Ewing,Farley,Faulkner,Fields,Finley,Fitzgerald,Fleming,Fletcher,Flowers,Floyd,Fogle,Ford,Foreman,Foster,Fowler,Fraley,Franklin,Frazier,Freeman,Fuller,Fulton,Gaines,Galloway,Gamble,Garland,Garner,Garvin,Gentry,Gibbs,Gilliam,Gipson,Glover,Godwin,Golden,Goodwin,Gordon,Grady,Graves,Greer,Gresham,Grimes,Grissom,Guidry,Guthrie,Hackett,Hairston,Hale,Hampton,Hardin,Hardy,Harmon,Harper,Hatcher,Hawkins,Hayes,Haywood,Heard,Hebert,Henson,Herring,Hicks,Hightower,Hinton,Hodges,Hoffman,Hogan,Holcomb,Holland,Hollis,Holt,Hooker,Hooper,Hopkins,Horne,Horton,House,Houston,Hubbard,Huff,Huffman,Hughes,Humphrey,Hurst,Hutchins,Ingram,Irvin,Isom,Ivory,Jarvis,Jefferies,Jenkins,Jennings,Jernigan,Joiner,Jordan,Joyner,Justice,Kearse,Keating,Kemp,Kendricks,Kerr,Keys,Kirby,Kirkland,Knox,Kramer,Lacy,Lamb,Lambert,Landry,Lane,Lang,Larkin,Lattimore,Lawson,Leggett,Lester,Little,Lockett,Lofton,Logan,Love,Lowe,Lucas,Lyles,Lynch,Mack,Malone,Manning,Marsh,Mathis,Maxwell,Mayfield,Mays,McAdoo,McBride,McCall,McCoy,McCray,McDowell,McGee,McKay,McKinney,McNair,McNeil,Means,Meeks,Melton,Merritt,Metcalf,Middleton,Milburn,Moody,Moon,Moreland,Morrow,Mosley,Moss,Mullins,Myers,Nance,Nash,Neal,Nixon,Noble,Norwood,Nunley,Oakley,Odom,Oglesby,Osborne,Outlaw,Overton,Pace,Paige,Parrish,Patrick,Payne,Peoples,Perkins,Pettway,Peters,Phelps,Phipps,Pierce,Pope,Porter,Powell,Prescott,Price,Pryor,Purnell,Radford,Ragland,Randle,Rankin,Ransom,Ratliff,Redmond,Reeves,Reid,Renfro,Rhodes,Rice,Riddle,Riggs,Roark,Robbins,Rowe,Rucker,Rush,Rutledge,Sadler,Salazar,Sampson,Sanders,Sapp,Savage,Sayers,Scales,Sellers,Sharpe,Shelton,Shepard,Sherrill,Shields,Simms,Sims,Singletary,Slater,Slaton,Sloan,Snead,Sparks,Spears,Speight,Spencer,Spruill,Stafford,Staley,Stallworth,Stanton,Steele,Stephens,Stout,Strickland,Strong,Sturgis,Suggs,Summers,Swain,Sweat,Talley,Tate,Teague,Terrell,Thornton,Thrash,Tillman,Tolbert,Townsend,Trotter,Truitt,Tubbs,Tucker,Turner,Tyler,Tyson,Upshaw,Vance,Vickers,Vinson,Waddell,Wade,Walden,Walker,Waller,Walton,Ware,Warren,Watkins,Watts,Weaver,Webb,Weeks,Welch,Wells,Wesley,West,Wheeler,Whitaker,Whitfield,Wiggins,Wilcox,Wilder,Wilkerson,Wilkins,Willard,Winfield,Winston,Witten,Womack,Woodard,Woodson,Wooten,Worthy,Wynn,Yancey,York,Young,Zeigler'.split(',');
// Names are dealt out so that everyone in the league gets the ones used the least. NM counts how often each is in use
const NM=[{},{}],NL=[FIRST,LAST],name2=n=>{n=String(n);const i=n.lastIndexOf(' ');return[n.slice(0,i),n.slice(i+1)]};
const rare=(i,not=[])=>{const l=NL[i].filter(x=>!not.includes(x)),m=Math.min(...l.map(x=>NM[i][x]||0)),x=pick(l.filter(x=>(NM[i][x]||0)===m));NM[i][x]=(NM[i][x]||0)+1;return x};
function countNames(l){for(const i of[0,1])NM[i]={};for(const p of l)name2(p.n).forEach((x,i)=>NM[i][x]=(NM[i][x]||0)+1)}
// not: last names the team already has
const name=(not=[])=>rare(0)+' '+rare(1,not);
// Gives new names to people who share theirs with too many others. teams: lists of people, the ones to change last at the end
function spread(teams){const every=teams.flat();countNames(every);const cap=NL.map(l=>Math.ceil(every.length/l.length));for(const t of teams)for(const p of t){const w=name2(p.n);for(const i of[0,1]){const mates=t.filter(q=>q!==p).map(q=>name2(q.n)[i]);if(NM[i][w[i]]>cap[i]||mates.includes(w[i])){NM[i][w[i]]--;w[i]=rare(i,mates)}}p.n=w.join(' ')}}
// A quarterback's arm strength, 40 to 99, sets how far they can throw. It sits near their rating but not on it. Older saves have none, so it comes from the name
const armOf=p=>{if(!(p.arm>=40&&p.arm<=99)){let h=7;for(const c of String(p.n))h=(h*31+c.charCodeAt(0))%9973;p.arm=Math.round(clamp(p.r-15+h/9973*30,40,99))}return p.arm};
// The longest throw in yards: a lob goes furthest, a bullet about 60% of that
const BIGARM=8,armYards=(v,kind='lob')=>(38+clamp((v-40)/59,0,1)*27)*(kind==='lob'?1:.62),armText=p=>`Arm strength ${armOf(p)}, throws up to ${Math.round(armYards(armOf(p))+(p.str?.includes('arm')?BIGARM:0))} yards`;
const person=(k,r,age=ri(22,31),not)=>({n:name(not),k,r:Math.round(clamp(r,50,99)),age,pot:Math.round(clamp(r+rnd(age<25?14:age<28?7:2),50,99))});
const newTeam=()=>{const base=rnd(84,63),t={};for(const k of SLOTS)t[k]=person(GRP[k],base+gauss()*7,undefined,Object.values(t).map(p=>name2(p.n)[1]));return t};
// A new player takes the spot of your weakest player of that kind
const weakest=(t,g)=>spots(g).sort((a,b)=>t[a].r-t[b].r)[0],put=(t,p)=>{t[weakest(t,p.k)]=p};
// ---------- coaches ----------
const ROLE={HC:'Head coach',OC:'Offensive coordinator',DC:'Defensive coordinator'};
const TRAIT={mot:['HC','Motivator','Every player plays 1 point better'],tea:['HC','Teacher','Players under 27 improve faster each year'],dea:['HC','Dealmaker','Signings cost less and trades are easier'],air:['OC','Air raid','Quarterback and receivers play 2 points better'],gro:['OC','Ground game','Running back plays 4 points better, tight end 2'],lin:['OC','Line builder','Offensive line plays 3 points better'],bli:['DC','Pressure','Defensive line and linebackers play 2 points better'],loc:['DC','Lockdown','Cornerbacks and safeties play 2 points better'],fun:['DC','Fundamentals','Every defender plays 1 point better']};
const TUP={mot:()=>1,air:g=>g==='QB'||g==='WR'?2:0,gro:g=>g==='RB'?4:g==='TE'?2:0,lin:g=>g==='OL'?3:0,bli:g=>g==='DL'||g==='LB'?2:0,loc:g=>g==='CB'||g==='S'?2:0,fun:()=>1};
const coach=(role,r=rnd(88,56),not)=>({n:name(not),role,r:Math.round(r),age:ri(36,66),t:pick(Object.keys(TRAIT).filter(k=>TRAIT[k][0]===role))}),newStaff=()=>({HC:coach('HC'),OC:coach('OC'),DC:coach('DC')});
const coachCost=c=>Math.max(2,Math.round((c.r-54)/4)),coaches=()=>['OC','DC',pick(['OC','DC']),pick(['OC','DC'])].map(k=>coach(k,rnd(94,60)));
// You are your team's head coach. You take over the old one's job, and take your own rating and specialty with you when you move
const coachName=v=>String(v??'').replace(/\s+/g,' ').trim().slice(0,20)||'Coach';
function beCoach(L,n='Coach',r){const c=L.staff[L.user].HC;if(!c.you){c.you=1;c.n=coachName(n);if(r)c.r=r}if(L.cands)L.cands=L.cands.filter(c=>c.role!=='HC');return L}
function changeTeam(L,i){if(i===L.user)return;const me=L.staff[L.user].HC;L.staff[L.user].HC=coach('HC');L.staff[i].HC=me;L.user=i}
const coachUp=(st,side)=>Math.round((st.HC.r-70)/16)+(side?Math.round((st[side].r-70)/10):0);
function tune(st,k){const side=WO[k]?'OC':WD[k]?'DC':null,g=GRP[k];return coachUp(st,side)+(TUP[st.HC.t]?.(g)||0)+(side?TUP[st[side].t]?.(g)||0:0)}
// The team as it plays on Sunday: every player's rating with the coaches' effect added
const squad=(L,i)=>{const o={},t=L.teams[i];armOf(t.QB);for(const k of SLOTS)o[k]={...t[k],r:clamp(t[k].r+tune(L.staff[i],k),40,99)};return o};
// ---------- trades ----------
const DEADLINE=12,NEED={QB:2.2,WR:1.2,RB:1,TE:.9,OL:.9,DL:1.1,LB:.9,CB:1.1,S:.9,K:.5},CREDIT=5,dealer=L=>L.staff[L.user].HC.t==='dea';
const worth=p=>{const e=p.r+clamp(p.pot-p.r,0,20)*(p.age<=25?.45:p.age<=27?.22:.05),a=p.age<=24?1.15:p.age<=28?1:p.age<=30?.8:p.age<=32?.55:.35;return Math.max(1,e-52)**2/22*NEED[p.k]*a};
const canTrade=L=>!L.po&&L.week<DEADLINE,sum=(t,l)=>l.reduce((s,k)=>s+worth(t[k]),0);
// Both sides send the same kinds of players, so every team always has its 23. Returns the first kind that does not match
function uneven(a,b){const c={};a.forEach(k=>c[GRP[k]]=(c[GRP[k]]||0)+1);b.forEach(k=>c[GRP[k]]=(c[GRP[k]]||0)-1);const g=Object.keys(c).find(k=>c[k]);return g&&{g,mine:c[g]>0}}
// How they feel about it: 1 or more and they accept
const feel=(L,o,a,b,cr=0)=>(sum(L.teams[L.user],a)+cr*CREDIT)/(sum(L.teams[o],b)*(dealer(L)?1:1.1)||1);
function swapPlayers(L,o,a,b,cr=0){const A=L.teams[L.user],B=L.teams[o],rest=[...b];for(const k of a){const j=rest.findIndex(q=>GRP[q]===GRP[k]),q=rest.splice(j,1)[0];[A[k],B[q]]=[B[q],A[k]]}L.credits-=cr;L.offer=null}
// Sometimes another team calls with an offer of its own
function findOffer(L){if(!canTrade(L)||Math.random()<.4)return null;for(let i=0;i<80;i++){const o=ri(0,31);if(o===L.user)continue;const gs=shuffle(Object.keys(GNAME)).slice(0,ri(1,2)),a=gs.map(g=>pick(spots(g))),b=gs.map(g=>pick(spots(g))),A=L.teams[L.user],B=L.teams[o],x=sum(A,a),y=sum(B,b);if(y>x*.9&&y<x*1.25&&a.some((k,j)=>Math.abs(A[k].r-B[b[j]].r)>=4))return{o,a,b,n:[...a.map(k=>A[k].n),...b.map(k=>B[k].n)].join()}}return null}
const offerLive=L=>{const f=L.offer;return f&&canTrade(L)&&f.o!==L.user&&f.n===[...f.a.map(k=>L.teams[L.user][k].n),...f.b.map(k=>L.teams[f.o][k].n)].join()?f:null};
// Older saves had one rating for the whole line, all linebackers and so on: give each spot its own player around that rating
function upgrade(L){if(!L.teams[0].OL)return L.staff??=L.teams.map(newStaff),L;L.teams=L.teams.map(t=>{const o={},grp={OL:[OLINE,[0,3,-3,1,-1]],DL:[['E1','T1','T2','E2'],[0,-2,2,0]],LB:[['M','W','S'],[0,2,-2]],CB:[['C1','C2'],[1,-1]],S:[['FS','SS'],[1,-1]]};for(const k of['QB','RB','X','Z','H','Y','K'])o[k]={...t[k],k:GRP[k]};for(const g in grp){const[l,d]=grp[g];l.forEach((k,i)=>{const p=t[g],r=clamp(p.r+d[i],50,99);o[k]=i?{...person(g,r),pot:clamp(Math.max(p.pot+d[i],r),50,99)}:{...p,r,pot:Math.max(p.pot,r)}})}return Object.fromEntries(SLOTS.map(k=>[k,o[k]]))});L.staff=L.teams.map(newStaff);L.fa=null;if(L.draft)L.draft.list=prospects(L.draft.r);return L}
function schedule(){ // 17 weeks: 6 division games and 11 others, everyone plays every week
 for(;;){const weeks=[],used=new Set(),rr=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]];for(let k=0;k<6;k++)weeks.push(Array.from({length:8},(_,d)=>rr[k%3].map(([a,b])=>k<3?[d*4+a,d*4+b]:[d*4+b,d*4+a])).flat());
  let ok=true;for(let k=0;k<11&&ok;k++){let done=null;for(let tr=0;tr<300&&!done;tr++){const left=shuffle([...Array(32).keys()]),g=[];while(left.length){const a=left.pop(),j=left.findIndex(b=>divOf(a)!==divOf(b)&&!used.has(Math.min(a,b)*32+Math.max(a,b)));if(j<0)break;g.push([a,left.splice(j,1)[0]])}if(g.length===16)done=g}if(!done){ok=false;break}done.forEach(([a,b])=>used.add(Math.min(a,b)*32+Math.max(a,b)));weeks.push(done)}
  if(ok)return shuffle(weeks)}}
const rec0=()=>({w:0,l:0,pf:0,pa:0,dw:0});
// Everyone the save knows, your own team last. Runs on every load, and changes names only once
function tidyNames(L){const f=offerLive(L),own=Object.values(L.teams[L.user]),l=[...L.teams.filter((t,i)=>i!==L.user).map(t=>Object.values(t)),L.staff.flatMap(s=>Object.values(s)).filter(c=>!c.you),...[L.cands,L.fa,L.draft?.list].filter(Array.isArray),own];if(!L.nm){spread(l);L.nm=1;if(f)f.n=[...f.a.map(k=>L.teams[L.user][k].n),...f.b.map(k=>L.teams[f.o][k].n)].join()}countNames(l.flat());return L}
function newLeague(user){countNames([]);return{v:1,nm:1,user,year:1,week:0,teams:TEAMS.map(newTeam),staff:TEAMS.map(newStaff),cands:coaches(),offer:null,rec:TEAMS.map(rec0),sched:schedule(),credits:4,po:null,fa:null,hist:[],qlen:120,diff:1,book:newBook(),game:null,season:{py:0,ptd:0,int:0,ry:0,rtd:0}}}
// Positions with several starters are cheaper per player, and training them goes further
const MANY={OL:[.6,3],DL:[.6,3],LB:[.6,3],WR:[.8,2],CB:[.75,2],S:[.75,2]},boost=p=>Math.min(MANY[p.k]?.[1]||1,Math.max(p.pot,p.r)-p.r);
const agents=()=>shuffle(Object.keys(GNAME)).slice(0,6).map(k=>{const p=person(k,rnd(90,64),ri(22,30));p.cost=Math.max(2,Math.round((p.r-56)/3.2*(MANY[k]?.[0]||1)));return p}),price=(L,p)=>Math.max(1,Math.round(p.cost*(dealer(L)?.75:1)));
const trainCost=p=>p.r>=90?4:p.r>=80?3:p.r>=70?2:1;
function quick(L,a,b){const d=(ovr(squad(L,a))-ovr(squad(L,b)))*.6-1.5+gauss()*10.5,tot=rnd(56,30),f=v=>{v=Math.max(0,Math.round(v));return[1,2,4,5,8,11].includes(v)?v+(v===8||v===11?-1:v===2?1:v===1?-1:2):v};let x=f((tot+d)/2),y=f((tot-d)/2);if(x===y)d>0?x+=3:y+=3;return[x,y]} // a is away
function book(L,a,b,x,y,reg=true){if(!reg)return;const A=L.rec[a],B=L.rec[b];A.pf+=x;A.pa+=y;B.pf+=y;B.pa+=x;(x>y?A:B).w++;(x>y?B:A).l++;if(divOf(a)===divOf(b))(x>y?A:B).dw++}
const better=L=>(a,b)=>{const A=L.rec[a],B=L.rec[b];return B.w-A.w||B.dw-A.dw||(B.pf-B.pa)-(A.pf-A.pa)||a-b};
const division=(L,d)=>[0,1,2,3].map(i=>d*4+i).sort(better(L));
function seeds(L,c){const win=[0,1,2,3].map(d=>division(L,c*4+d)[0]).sort(better(L)),rest=[...Array(16).keys()].map(i=>c*16+i).filter(i=>!win.includes(i)).sort(better(L));return[...win,...rest.slice(0,3)]}
const ROUND=['Wild card','Divisional round','Conference championship','Championship game'];
function pairs(L){const P=L.po;if(P.r===3)return[[P.alive[0][0],P.alive[1][0]]];return[0,1].flatMap(c=>{let s=P.alive[c];if(P.r===0)s=s.slice(1);return s.slice(0,s.length/2).map((h,i)=>[s[s.length-1-i],h])})} // [away, home]
const userGame=L=>(L.po?L.po.games:L.sched[L.week]||[]).find(g=>g.includes(L.user));
// Finishes the current week. mine: [away points, home points] for the user's game, if there was one
function endWeek(L,mine){const games=L.po?L.po.games:L.sched[L.week],res=games.map(g=>[...g,...(g.includes(L.user)&&mine?mine:quick(L,...g))]);L.last=res;
 if(!L.po){res.forEach(q=>book(L,...q));L.week++;if(L.week===17){L.po={r:0,alive:[seeds(L,0),seeds(L,1)],games:[]};L.po.games=pairs(L)}}
 else{const P=L.po,lost=new Set(res.map(([a,b,x,y])=>x>y?b:a));P.alive=P.alive.map(s=>s.filter(i=>!lost.has(i)));P.r++;if(P.r>3){P.champ=res[0][2]>res[0][3]?res[0][0]:res[0][1];P.games=[]}else P.games=pairs(L)}
 fresh(L);L.game=null}
// New free agents, coaches looking for work and maybe a trade offer, every week
function fresh(L){L.fa=agents();L.cands=coaches();L.offer=findOffer(L)}
const ROUNDS=5,prospects=round=>shuffle(Object.keys(GNAME)).slice(0,5).map(k=>{const r=rnd([80,76,73,70,68][round],[68,64,60,57,55][round]),p=person(k,r,ri(21,22));p.pot=Math.round(clamp(p.r+rnd(20,4),60,99));return p});
function newYear(L){const c=L.po.champ,r=L.rec[L.user];L.hist.push({y:L.year,t:L.user,w:r.w,l:r.l,champ:c,won:c===L.user});const me=L.staff[L.user].HC;L.up=[me.r];me.r=clamp(me.r+clamp(Math.round((r.w-5)/2.5),0,5)+(c===L.user?3:0),40,99);L.up.push(me.r);L.prev=L.rec;L.teams.forEach((t,i)=>{const hc=L.staff[i].HC,up=(hc.r-70)/20+(hc.t==='tea'?1.6:0);for(const k in t){const p=t[k];p.age++;if(p.me){p.age=Math.min(p.age,49);if(p.age>31)p.r=Math.max(50,p.r-(p.age>34?2:1));continue}if(p.age>=34&&Math.random()<.35||p.age>37){t[k]=person(GRP[k],rnd(76,58),ri(22,25))}else if(p.age<27)p.r=Math.round(clamp(p.r+Math.max(0,rnd(4,0)+up),50,Math.max(p.r,p.pot)));else if(p.age>30)p.r=Math.round(clamp(p.r-rnd(4,0),50,99));if((i!==L.user||L.car)&&Math.random()<.22)t[k]=person(GRP[k],rnd(90,60),ri(22,27))}
  if(i!==L.user||L.car)for(const c in ROLE)if(Math.random()<.2)L.staff[i][c]=coach(c)});
 L.year++;L.week=0;L.po=null;L.rec=TEAMS.map(rec0);L.sched=schedule();L.season={py:0,ptd:0,int:0,ry:0,rtd:0};L.credits+=3;fresh(L);L.last=null}
