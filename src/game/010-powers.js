/* ================================================================
   POWERS · what each part can really do
   A part's length sets its reach. Its share of the body's weight sets how
   hard it lands and how long it takes to swing. sh: how it hits
   (front, back, round, rush, leap, zap, beam, bolt, breath, burst, gust)
   ================================================================ */
const ACTS={
 kick:{n:'Kick',t:.5,m:1,sh:'front',st:.3,push:1},back:{n:'Kick back',t:.66,m:1.25,sh:'front',flip:1,st:.6,push:1.5},stomp:{n:'Stomp',t:.66,m:1,sh:'round',r:.7,st:.5},rear:{n:'Rear up and slam',t:.92,m:1.15,sh:'round',r:1,st:.8,push:.8},sweep:{n:'Leg sweep',t:.56,m:.85,sh:'round',r:.3,st:.75,spin:1},pounce:{n:'Pounce',t:.72,m:1.05,sh:'leap',r:.6,st:.4},
 punch:{n:'Punch',t:.42,m:.95,sh:'front',st:.15},hook:{n:'Wide swing',t:.52,m:.95,sh:'wide',st:.25,push:.8},upper:{n:'Uppercut',t:.5,m:1.05,sh:'front',st:.6},smash:{n:'Overhead smash',t:.78,m:1.15,sh:'front',r:.5,st:.7,both:1},flurry:{n:'Flurry',t:.72,m:1.05,sh:'front',st:.06,hits:5,both:1},mill:{n:'Windmill',t:.8,m:1,sh:'round',st:.1,hits:3,both:1},reach:{n:'Stretch punch',t:.62,m:.95,sh:'front',far:1.9,st:.25,push:1},
 butt:{n:'Headbutt',t:.5,m:1.05,sh:'front',st:.55},ram:{n:'Ram',t:.78,m:1.05,sh:'rush',st:.5,push:1.6},swing:{n:'Head swing',t:.58,m:1,sh:'wide',st:.35,push:1},roar:{n:'Roar',t:.8,m:.45,sh:'round',r:2.4,st:1.1,push:1.8},
 bite:{n:'Bite',t:.42,m:1.05,sh:'front',st:.12,leech:.1},chomp:{n:'Hold and shake',t:.8,m:1.1,sh:'front',st:.5,hits:4},
 gore:{n:'Gore',t:.54,m:1.1,sh:'front',st:.4,push:1.2},toss:{n:'Toss',t:.6,m:1,sh:'front',st:.9,push:2},
 whip:{n:'Whip',t:.52,m:1,sh:'wide',flip:1,st:.2},spin:{n:'Spin sweep',t:.62,m:.95,sh:'round',st:.3,push:1.2,spin:1},slam:{n:'Slam down',t:.76,m:1.15,sh:'front',flip:1,r:.4,st:.7},sting:{n:'Sting over the top',t:.56,m:.9,sh:'front',st:.15,burn:1},
 lash:{n:'Lash',t:.46,m:.95,sh:'wide',st:.15},grab:{n:'Grab and pull',t:.7,m:.8,sh:'front',far:1.4,st:.6,push:-2.4},
 gust:{n:'Gust',t:.7,m:.6,sh:'gust',st:.5,push:3},edge:{n:'Wing slash',t:.5,m:1,sh:'wide',st:.2},
 drop:{n:'Body slam',t:.86,m:1.2,sh:'leap',r:1,st:.7},roll:{n:'Roll',t:.86,m:1,sh:'rush',st:.35,push:1.2},quake:{n:'Shockwave',t:.84,m:.9,sh:'round',r:1.8,st:.7},
 zap:{n:'Chain arc',t:.52,m:1,sh:'zap',mp:9,el:1},bolt:{n:'Shoot',t:.44,m:1,sh:'bolt',mp:7,el:1},beam:{n:'Beam',t:.72,m:1.15,sh:'beam',mp:12,el:1},breath:{n:'Breathe',t:.95,m:1.25,sh:'breath',mp:13,el:1},burst:{n:'Burst',t:.72,m:1.1,sh:'burst',mp:14,el:1}
};
const shotActs=['zap','bolt','beam','burst'],partActs={leg:['kick','back','stomp','rear','sweep','pounce'],arm:['punch','hook','upper','smash','flurry','mill','reach','grab'],head:['butt','ram','swing','roar','breath'],jaw:['bite','chomp','breath','roar'],ear:['gore','toss'],tail:['whip','spin','slam','sting'],tent:['lash','grab','spin','smash'],wing:['gust','edge','pounce'],body:['drop','roll','ram','quake'],eye:[],cloth:['whip'],gear:['ram']};
const actsFor=cl=>[...(partActs[cl]||[]),...shotActs];
const slots=[['s','Strike'],['s2','Second hit'],['s3','Third hit'],['h','Heavy'],['m','Magic'],['a','Power 1'],['b','Power 2']];
const elName=['Fire','Water','Wind','Rock','Electricity','Bloom','Light','Shadow'];
paths.jump='M12 3l6 7h-4v6h-4v-6H6zM6 20h12';
function cleanAt(d){if(d.at===undefined)return;if(!Array.isArray(d.at)){delete d.at;return}d.at=d.at.filter(a=>a&&typeof a==='object'&&slots.some(s=>s[0]===a.s)&&typeof a.o==='string'&&Object.hasOwn(ACTS,a.o)).slice(0,7).map(a=>({s:a.s,o:a.o,...(Number.isInteger(a.e)&&elements[a.e]?{e:a.e}:{}),...(typeof a.c==='string'&&/^#[0-9a-f]{6}$/i.test(a.c)?{c:a.c}:{}),...(Array.isArray(a.p)&&a.p.length===3&&a.p.every(v=>Number.isFinite(v)&&abs(v)<99)?{p:a.p,...(typeof a.w==='string'&&/^[a-z0-9]{1,14}$/i.test(a.w)?{w:a.w}:{}),...(a.t===1?{t:1}:{}),...(mvClean(a.g)?{g:mvClean(a.g)}:{})}:{})})).filter(a=>a.o!=='draw'||a.g);if(!d.at.length)delete d.at}

/* ---------- weighing and measuring a part ---------- */
const thinHorn=d=>{if(d.type!=='Horn'||d.kit||d.ear)return false;let e=extent(d.p);return poly(d.p)/(e.w*e.w+e.h*e.h)<.13};
const partVol=d=>{let e=extent(d.p);return e.w*e.h*d.dep*2};
function measure(m){let M=m.mo||prepMotion(m);if(M.sized)return M;M.sized=1;let all=0;for(let n of m.list)all+=partVol(n.d);
 for(let g of M.groups){let ns=g.ids.map(i=>m.nodes[i]).filter(Boolean),n=ns[0];g.root=n;g.len=.1;g.mass=0;if(!n)continue;let own=m.list.filter(q=>{let p=q;while(p){if(p===n)return true;if(g.cl!=='body'&&g.cl!=='head'&&p.gr!==q.gr&&p.gr!==n)return false;p=p.up}return false});
  for(let q of g.cl==='body'?m.list.filter(q=>q.cl==='body'):own)g.mass+=partVol(q.d)/all;if(g.cl==='body')g.mass=1;else g.mass*=ns.length>1&&g.cl==='leg'?1.4:1;
  let ch=n.chain,e=extent(n.d.p);g.len=ch?ch.len+(ch.e?max(frameOf(ch.e.d).s[1],frameOf(ch.e.d).s[2])*.7:0):n.si!=null?M.segs.find(s=>s.n===n).N.reduce((a,q)=>a+max(frameOf(q.d).s[1],q.d.rg?0:frameOf(q.d).s[0]),0):n.ni!=null?M.necks.find(s=>s.n===n).N.reduce((a,q)=>a+frameOf(q.d).s[1]*.9,0):Math.max(e.w,e.h,n.d.dep*2);g.wl=g.len*(m.live?M.fr:m.factor)}
 return M}
function actSpec(m,g,o,el){ // the numbers behind an attack, all taken from the body
 let A=ACTS[o],w=clamp(g.mass,.01,1),l=g.wl||.4,T0=A.t*clamp(.74+.24*l+.85*Math.sqrt(w)*.62,.72,1.75),hit=2.05*T0*A.m*clamp(.9+.35*w,.9,1.3)*(A.mp?1.25:1),R=.75+l*(['front','wide'].includes(A.sh)?.95:.8)*(A.far||1)+(A.r||0);
 return {o,A,g,ids:g.ids,el:el??0,T:T0,mult:hit,R:A.mp?{zap:7.2,bolt:9,beam:9.5,breath:3.6+l*.5,burst:2.6+l*.8}[A.sh]:A.sh==='rush'?5:A.sh==='leap'?5.2:clamp(R,1.2,5.5),area:A.sh==='leap'?1.3+(A.r||0)+l*.45:R,cost:A.mp?0:round(5+T0*11+w*5),mp:round((A.mp||0)*2)}}

/* ---------- the powers this body is most likely to have ---------- */
function likely(m,aff=0){let M=measure(m),L=[],put=(g,o,v,e)=>L.push({g,o,v,e}),kit=g=>g.root?.d.kit||'',legs=M.groups.filter(g=>g.cl==='leg'),big=(L=>L.length?max(...L.map(g=>g.mass)):0)(M.groups.filter(g=>g.cl==='arm'));
 for(let g of M.groups){let k=kit(g),n=g.root;if(!n||n.d.us&&n.d.us!=='hit')continue;let long=g.len/m.dims.total,e=extent(n.d.p);
  if(g.cl==='leg'){let i=legs.indexOf(g),last=i===legs.length-1;if(legs.length>=2){if(last)put(g,'back',n.chain?.lat?3:9.2);else if(i===0)put(g,n.chain?.lat?'stomp':'rear',n.chain?.lat?5:8.8)}else put(g,n.chain?.N.length>2?'pounce':g.mass>.34?'stomp':'kick',n.chain?.N.length>2?7.6:5.5)}
  if(g.cl==='arm')put(g,M.arms.length>2?'flurry':g.mass>.2?'smash':long>.62?'hook':'punch',M.arms.length>2?8.6:6.4+g.mass*4);
  if(g.cl==='tail')put(g,k==='tailSting'?'sting':k==='tailClub'?'slam':M.snake?'spin':'whip',k==='tailSting'||k==='tailClub'?9:M.snake?7:3+long*4+g.mass*3);
  if(g.cl==='tent')put(g,'lash',7.5+g.mass);
  if(g.cl==='jaw')put(g,'bite',/Fang|beak|mandibles/.test(k)?7.4:n.d.kit?2:4.6);
  if(g.cl==='wing')put(g,'gust',5.8);
  if(g.cl==='ear')if(thinHorn(n.d)&&HY(e.w,e.h)>.12*m.dims.total)put(g,'zap',9,4)
  if(g.cl==='head')put(g,'butt',min(5.6,3.4+g.mass*6));
  if(g.cl==='body')put(g,!legs.length&&!M.tents.length&&!M.snake?'roll':'drop',!legs.length&&!M.tents.length&&!M.snake?8:3.6);
  if(g.cl==='eye')put(g,'beam',k==='eyeLens'||k==='eyeCyclops'?7:2.6+(g.ids.length<2?1.4:0),eyeEl(aff));if(g.cl==='jaw')put(g,'breath',4.2,aff);if(g.cl==='arm'&&g===M.groups.find(z=>z.cl==='arm'))put(g,'bolt',3.4,aff);if(g.cl==='body'&&g===M.groups.find(z=>z.cl==='body'))put(g,'burst',2.2,aff);if(g.cl==='tail')put(g,'bolt',2.4,aff);if(g.cl==='wing')put(g,'bolt',2.9,2)}
 let H=m.list.filter(n=>n.d.type==='Horn'&&n.d.kit&&!earKits.has(n.d.kit)&&!['spike','crystal'].includes(n.d.kit));if(H.length)put({cl:'ear',label:'Horns',ids:H.map(n=>n.d.id),root:H[0],len:extent(H[0].d.p).h,wl:extent(H[0].d.p).h*(m.live?M.fr:m.factor),mass:.06},H[0].d.kit==='hornRam'?'ram':'gore',7.2);
 for(let [k,o,e,v] of [['antenna','zap',4,8],['core','beam',aff,6.6],['flameHead','breath',0,8.2],['crystal','bolt',aff,5],['orb','zap',4,3]]){let q=m.list.filter(n=>n.d.kit===k);if(q.length)put({cl:'gear',label:kits[k].n,ids:q.map(n=>n.d.id),root:q[0],len:.3,wl:.4,mass:.05},o,v,e)}
 nmLikely(M,put,aff);L=L.filter(p=>!p.g.root||!p.g.root.d.us||p.g.root.d.us==='hit');return L.sort((a,b)=>b.v-a.v)}
function powersOf(m,aff=0,armed=false){ // -> what sits on each button, chosen or suggested
 let M=measure(m),out={},all=()=>M.groups;for(let n of m.list)for(let a of n.d.at||[]){let g=all().find(g=>g.ids.includes(n.d.id))||{cl:n.cl||'cloth',label:n.d.kit?kits[n.d.kit].n:n.d.type,ids:[n.d.id,n.d.twin].filter(i=>m.nodes[i]),root:n,len:extent(n.d.p).h,wl:extent(n.d.p).h*(m.live?M.fr:m.factor),mass:.06};out[a.s]=mvSpec(m,pinAtk(m,{...actSpec(m,g,a.o,a.e??aff),own:1,c:a.c},a,n),a,n)}
 let l=likely(m,aff),used=new Set(Object.values(out).map(p=>p.g.root?.d.id+p.o)),roots=new Set(Object.values(out).map(p=>p.g.root?.d.id)),take=ok=>{let i=l.findIndex(p=>ok(p)&&!used.has(p.g.root.d.id+p.o)&&!roots.has(p.g.root.d.id));if(i<0)i=l.findIndex(p=>ok(p)&&!used.has(p.g.root.d.id+p.o));if(i<0)return null;let p=l.splice(i,1)[0];used.add(p.g.root.d.id+p.o);roots.add(p.g.root.d.id);return actSpec(m,p.g,p.o,p.e??aff)};
 if(!out.s&&!armed)out.s=take(p=>!ACTS[p.o].mp&&['front','wide'].includes(ACTS[p.o].sh));
 if(!out.s&&!armed)out.s=take(p=>!ACTS[p.o].mp&&!['back'].includes(p.o))||take(p=>!ACTS[p.o].mp);if(!out.a)out.a=take(p=>ACTS[p.o].mp&&ACTS[p.o].sh!=='burst')||take(p=>p.v>2);if(!out.b&&!out.a?.mp)out.b=take(p=>ACTS[p.o].mp);if(!out.b)out.b=take(p=>p.v>2&&(out.a?.mp||ACTS[p.o].mp||p.v>5))||take(p=>p.v>2);for(let k in out)if(!out[k])delete out[k];return out}

/* ---------- striking the pose: read by the movement engine ---------- */
const actWind=u=>u<.4?smooth(u/.4):1-smooth((u-.4)/.13),actHit=u=>u<.4?0:u<.53?smooth((u-.4)/.13):1-smooth((u-.62)/.38);

/* ---------- in battle ---------- */
function readPowers(){let r=run;r.pw=gatePowers(magicFor(r.p.m,r.h,powersOf(r.p.m,r.h.aff,r.arms.length>0)),r.h);chainUp();for(let k of ['a','b']){let b=$('act-p'+k),q=r.pw[k];if(b){b.style.display=q?'':'none';if(q)b.childNodes[1].nodeValue=actLabel(q)}}let c=$('act-cast');if(c)c.childNodes[1].nodeValue=r.pw.m?actLabel(r.pw.m):'Magic';let s=$('act-attack');if(s&&!r.arm)s.childNodes[1].nodeValue=r.pw.s?actLabel(r.pw.s):'Strike';{let had=new Set;for(let [i,q] of [['act-pa',r.pw.a],['act-pb',r.pw.b],['act-cast',r.pw.m]]){let b=q&&$(i),t=b?.childNodes[1];if(!t)continue;if(had.has(t.nodeValue)){let w=String(powNames[q.A?.sh]?.[q.el??q.e]||q.A?.n||'').split(' ').pop();if(w&&w.length<9)t.nodeValue=w[0].toUpperCase()+w.slice(1)}had.add(t.nodeValue)}}}
const actLabel=q=>q.mv&&!q.A.mp?mvKinds[q.mv.k][2]:q.A.mp?['Fire','Water','Wind','Rock','Zap','Bloom','Light','Shadow'][q.el]:{butt:'Bonk',upper:'Upper',smash:'Smash',mill:'Mill',reach:'Reach',quake:'Quake',swing:'Swing',hook:'Swing',edge:'Slash',drop:'Slam',chomp:'Chomp',sweep:'Sweep',spin:'Spin',grab:'Grab'}[q.o]||q.A.n.split(' ')[0];
function tipsOf(m,ids){if(ids?.pin){let v=pinTips(m,ids.pin);if(v)return v}let out=[];for(let i of ids){let n=m.nodes[i];if(!n)continue;let c=n.chain?.e||n.chain?.N.at(-1)||n;if(n.si!=null)c=m.mo.segs.find(s=>s.n===n)?.N.at(-1)||n;c.a.geometry.computeBoundingBox?.();let b=c.a.geometry.boundingBox,v=b&&c.a.geometry!==noGeo&&!c.d.kit&&!c.d.rg&&['Decoration','Body','Weapon','Shield','Head'].includes(c.d.type)?tipFar(c):b&&c.a.geometry!==noGeo?V((b.min.x+b.max.x)/2,b.max.y,(b.min.z+b.max.z)/2).applyMatrix4(c.a.matrixWorld):c.a.getWorldPosition(V());if(Number.isFinite(v.x))out.push(v)}return out.slice(0,3)}
function usePower(q,power=0,free=false){let r=run,{p}=r;if(!q||r.act||r.stun||r.dash||r.dive||r.fall||r.climb||r.windup)return false;if(q.mp?p.mp<q.mp:(q.slot!=='s'||power)&&p.st<q.cost*(1+power*.7)){floatAt(p,q.mp?'Low mana':'Low stamina','#ffd899',1.74,14);return false}
 let weary=!q.mp&&p.st<q.cost;if(q.mp)p.mp-=q.mp;else p.st=max(0,p.st-q.cost*(1+power*.7));let o=target(),near=o&&dst(p,o)<(q.mp||['rush','leap'].includes(q.A.sh)?11:q.R+2.2);if(near)p.yaw=az(p,o);r.route=null;r.tap=0;r.act={q,u:0,T:q.T*(1+power*.35)*(weary?1.5:1)*(q.slot==='s'?1-min(.4,r.s.g?.haste||0):1),power,o:near?o:null,yaw:p.yaw,n:0,seen:new Set,x:p.x,z:p.z};r.cd=r.act.T+.04;r.cool??={};if(!free)r.cool[free]=0;if(q.A.flip)p.yaw+=PI;r.charge=0;sfx('swing');if(q.o==='roar'||q.g.mass>.2&&rnd()<.5)speakAs(((r.p===r.ally&&r.ally?.h)||r.body||r.h).parts,q.o==='roar'?'roar':'yell',q.o==='roar'?.4:.2,q.o==='roar'?.4:.17,p.x,q.o==='roar'?0:700);if(q.o==='roar')sfx('rev');return true}
function powerRun(dt){let r=run,a=r.act,{p}=r,m=p.m;if(!r.sgn&&!r.fsh&&!(r.pal&&r.team))m.act=null;for(let g of r.arcs||[]){g.t-=dt;if(g.t<=0)dispose(g.g);else g.m.opacity=min(1,g.t*7)}r.arcs=(r.arcs||[]).filter(g=>g.t>0);r.pcd=max(0,(r.pcd||0)-dt);if(!a)return;let {q}=a,A=q.A,was=a.u;a.u+=dt/a.T;let u=a.u;m.act={k:q.o,u,ids:q.ids,both:A.both,flip:0};if(r.stun||r.climb||r.fall){r.act=null;m.act=null;return}
 if(a.o?.hp>0&&u<.36)a.yaw=az(p,a.o);p.yaw=a.yaw+(A.flip&&u<.86?PI:0);
 if(A.spin)m.act.spin=1;
 if(['front','wide'].includes(A.sh)&&!A.flip&&a.o?.hp>0&&u>.15&&u<.5){let d=dst(p,a.o)-q.R*.72;if(d>0)stepTo(p,a.yaw,min(d,dt*(a.lunge?17:6.5)))}if(A.flip&&a.o?.hp>0&&u>.12&&u<.5){let d=dst(p,a.o)-q.R*.7;if(d>0)stepTo(p,a.yaw,min(d,dt*6))}
 if(A.sh==='rush'){if(u>.32&&u<.82){stepTo(p,a.yaw,dt*(q.slot==='s'?6:12.5));p.inv=max(p.inv,.06);powerTouch(a,.95+.25*r.s.size)}}
 else if(A.sh==='leap'){if(was<.3&&u>=.3){let d=a.o?.hp>0?min(5.2,max(0,dst(p,a.o)-.5)):q.o==='drop'?.4:2.6;a.leap=d/(a.T*.4);p.jv=2.1+q.T*3.1;p.jy=max(p.jy||0,.01);p.inv=max(p.inv,.3)}if(u>.3&&u<.7)stepTo(p,a.yaw,dt*a.leap);if(was<.7&&u>=.7){p.jy=0;p.jv=0;powerArea(a,p.x,p.z,q.area)}}
 else if(A.hits){while(a.n<A.hits&&u>=.36+.36*a.n/A.hits){a.n++;powerSwing(a,1/A.hits)}}
 else if(A.sh==='breath'){while(a.n<7&&u>=.34+.4*a.n/7){a.n++;powerShoot(a,1/7)}}
 else if(!a.n&&u>=.47){a.n=1;A.mp?powerShoot(a,1):A.sh==='round'||A.sh==='gust'?powerArea(a,p.x,p.z,A.sh==='gust'?4.6:q.R):powerSwing(a,1)}
 if(!q.mp){m.root.updateMatrixWorld(true);trailRun(m,q,u,a)}powerGlow(a,dt);if(u>=1){r.act=null;m.act=null;p.yaw=a.yaw}}
function powerDmg(a,k){let r=run,q=a.q,c=r.R()<r.s.crit;return [(q.mp?r.s.magic*1.02:r.s.power)*q.mult*rankMul(q)*k*(1+a.power*.9)*(a.lk||1)*(q.slot==='s'&&r.combo===2?1.25:1)*(r.counter>0?1.5:1)*(c?1.62:1),c]}
function powerHurt(a,e,k,yaw){let r=run,q=a.q,A=q.A,[d,c]=powerDmg(a,k),hy=vfG(e.x,e.z)+.92*(e.scale||1)+(e.jug?e.toss:0);if(q.mp){if(q.el===4)e.zp=VF.t+1.1;if(q.el===1)e.wt=VF.t+2.4;VF.quiet=A.sh==='burst';if(k>=.5)vfHit(q.el,e.x,hy,e.z,clamp(.85+.2*(e.scale||1),.8,1.7)*(k<1?.75:1)*(A.sh==='burst'?.72:1)*(1+.3*a.power),q.c);else{let E=vfE(q.el,q.c);vfSparks(5,e.x,hy,e.z,4,E)}VF.quiet=0;VF.own=1}else{vfPunch(e.x-sin(yaw)*.25,hy+vs(.2),e.z-cos(yaw)*.25,k<1?.6:clamp(.8+q.g.mass*1.2+(c?.35:0)+.4*a.power,.8,1.9));VF.own=1;if(k>=1&&(A.st>=.5||c))vfStop(.05)}if(k>=.5)rankEcho(a,e,d,yaw);if(q.mp){r.stats.casts+=k>=1?1:0;hurtEnemy(e,d,A.st||.2,c,true);if(q.el===0&&e.hp>0){e.burn=3;e.dot=.4}if(q.el===1||q.el===5)quietHeal(d*.12);if(q.el===2&&e.hp>0)stepTo(e,yaw,1.5);if(q.el===3)r.p.shield=max(r.p.shield,1.2);if(q.el===6&&e.hp>0)e.slow=2}
 else{hurtEnemy(e,d,A.st*k**.5,c);pkTouch(a,e,k>=.5);if(A.leech)quietHeal(d*A.leech);if(A.burn&&e.hp>0){e.burn=3;e.dot=.4}}
 if(A.push&&e.hp>0&&!e.limb){let s=min(abs(A.push),max(.2,A.push<0?dst(r.p,e)-1:9))*Math.sign(A.push)*(e.boss?.35:e.rival?.6:1)*k;stepTo(e,yaw,s)}}
function powerTouch(a,R){let r=run,{p}=r;for(let e of [...r.enemies])if(!a.seen.has(e)&&dst(p,e)<R+hr(e)){a.seen.add(e);powerHurt(a,e,1,a.yaw);sfx('thud');r.camShake=max(r.camShake,.18);if(e.boss||e.rival||e.limb||a.q.slot==='s')a.u=max(a.u,.82)}}
function arcLine(a,b,col,w=.05){vfBolt(a.clone(),b.clone(),{a:'#ffffff',b:vfC(col),c:vfMx(col,'#3b1fb0',.62)},{w:w*5.2,T:.2,f:1})}
function pressPower(k){let r=run,q=r.pw?.[k];if(!q||r.act||r.pcd>0)return;if(usePower(q))r.pcd=min(r.act.T,.9)}

/* ---------- jumping ---------- */
function jump(){let r=run,p=r.p;if(r.climb||r.fall||r.dive||r.stun||r.ending)return;if(r.flying)return toggleFly();if(((p.jy||0)>.02||p.air>.2)&&!coyote()){if(canFly(r.s)){p.air=max(p.air,min(1,(p.jy||0)/1.65));p.jy=0;p.jv=0;toggleFly()}return}if(p.st<6)return floatAt(p,'Low stamina','#ffd899',1.74,14);p.st-=6;let l=r.p.m.mo?.legs.length?1:.85;p.jv=6.1*l*clamp(1.12-.12*r.s.size,.85,1.1);p.jy=max(.01,p.jy||0);r.groundT=-9;burst(p.x,p.z,'#fff9d1',.8,.2);sfx('swing');if(rnd()<.55)speakAs((r.body||r.h).parts,'hey',.13,.13,p.x,900)}
function jumpRun(dt){let r=run,p=r.p;if(p.jy>0){p.jv-=dt*15.5*(p.hang>0&&p.jv<1?.10:1);p.jy+=p.jv*dt;if(p.jy<=0){p.jy=0;p.jv=0;burst(p.x,p.z,'#fff2d0',.8,.22);sfx(stepOf[r.stage?.i]||'stSoil',p.x,{v:2.4,r:.8});sfx('thud',p.x,{v:.35})}}p.m.leap=clamp((p.jy||0)/.55,0,1);p.m.leapV=clamp((p.jv||0)/6,-1,1)}

/* ---------- studio: choosing what each part does ---------- */
function attackPanel(){let e=ed,m=e.model,M=measure(m),h=draftHero(),armed=armsOf(h).length>0,P=powersOf(m,h.aff||0,armed),sl=e.slot||(armed?'a':'s');e.slot=sl;let q=P[sl],G=M.groups.filter(g=>g.root),cur=G[e.mg]||G[0];e.mg=G.indexOf(cur);let mine=q&&q.g.root===cur.root,A=q?.A;
 return `${fightCards(M)}<h4>Buttons</h4><div class="slots">${slots.map(([k,n])=>{let z=P[k];return `<button data-do="slot:${k}" class="slot ${k===sl?'on':''}"><small>${n}</small><b>${z?z.A.n:k==='s'?'Your weapon':k==='h'?'Stronger strike':'Your spell'}</b><small>${z?z.g.label+(z.own?'':' · suggested'):''}</small></button>`}).join('')}</div>
 <h4>Pick a part</h4><div class="fChips">${G.map((g,i)=>btn('mgroup:'+i,g.label,'','chip '+(g===cur?'on':''))).join('')}</div>
 <div class="fWrap moves">${actsFor(cur.cl).filter(k=>fitsBody(M,cur,k)).map(k=>btn('actSet:'+k,ACTS[k].n,ACTS[k].mp?'bolt':'','chip '+(mine&&q.o===k?'on':''))).join('')}</div>
 ${mine&&A.mp?`<h4>What it shoots</h4><div class="fWrap">${elName.map((n,i)=>btn('actEl:'+i,`<i class="elDot" style="background:${elements[i][1]}"></i>${n}`,'','chip '+(q.el===i?'on':''))).join('')}</div>`:''}
 ${q?`<div class="boneBox"><b>${A.n} · ${esc(q.g.label)}</b><div class="stat3"><span>Reach<b>${q.R.toFixed(1)}</b></span><span>Hit<b>${round((q.mp?stats(h).magic:stats(h).power)*q.mult)}</b></span><span>Time<b>${q.T.toFixed(2)}s</b></span></div><small class="muted">${A.mp?'Costs '+q.mp+' mana.':q.g.mass>.3?'Heavy part: slow, but it lands hard.':q.g.wl>1.2?'Long part: it reaches far.':q.g.mass<.06?'Light part: quick, with less weight behind it.':'Longer parts reach farther. Bigger parts hit harder and slower.'}</small>${q.own?btn('actAuto','Use the suggested one','undo','btn'):''}</div>`:''}
 ${btn('actAll','Suggest powers for this body','dice','btn wide')}`}
function setPower(slot,g,o,el){for(let d of ed.parts)if(d.at){d.at=d.at.filter(a=>a.s!==slot);if(!d.at.length)delete d.at}if(!g)return;let d=atPart(g.root.d.id);if(d)(d.at??=[]).push({s:slot,o,...(el!=null?{e:el}:{})})}
function powerAction(a,k){let e=ed;if(!e)return false;let m=e.model;switch(a){
 case 'backCopy':backCopy();return true;case 'mview':e.mview=k;studioUI();return true;case 'slot':{e.slot=k;let q=powersOf(m,e.h.aff||0,armsOf(draftHero()).length>0)[k];if(q){let i=measure(m).groups.indexOf(q.g);if(i>=0)e.mg=i;playAct(q)}studioUI();return true}
 case 'actSet':{let g=measure(m).groups.filter(g=>g.root)[e.mg];if(!g)return true;let P=powersOf(m,e.h.aff||0,true)[e.slot],el=ACTS[k].mp?(P?.mp?P.el:g.cl==='ear'||g.cl==='gear'?4:e.h.aff||0):null;checkpoint();setPower(e.slot,g,k,el);playAct(actSpec(m,g,k,el??0));studioUI();return true}
 case 'actEl':{let q=powersOf(m,0,true)[e.slot];if(q){checkpoint();setPower(e.slot,q.g,q.o,+k);playAct({...q,el:+k});studioUI()}return true}
 case 'actAuto':checkpoint();setPower(e.slot,null);studioUI();return true;case 'actAll':checkpoint();for(let d of e.parts)delete d.at;studioUI();{let P=powersOf(m,e.h.aff||0,armsOf(draftHero()).length>0),l=slots.map(s=>P[s[0]]).filter(Boolean);toast(l.map(q=>q.A.n).join(' · ')||'No powers fit yet',2200);if(l[0])playAct(l[0])}return true}return false}

/* ---------- drawn bodies: one tap from two legs to four ---------- */
function backCopy(){let e=ed,d=selected();if(!d||d.rg||!atPart(d.parent))return;while(atPart(d.parent)?.type===d.type)d=atPart(d.parent);let par=atPart(d.parent),b=dimensions([par]).bb,cz=(b.min.z+b.max.z)/2,dep=(b.max.z-b.min.z)/2,src=[d,twin(d)].filter(Boolean),ar=src.map(o=>branch(o)),n=ar.flat().length;if(e.parts.length+n>MAXP)return toast('A creation holds up to '+MAXP+' parts.');checkpoint();
 let half=dimensions([d]).sz.z/2,off=d.joint[2]-cz,to=max(.04,dep-half*1.15);if(abs(off)<dep*.45){let s=off<-.02?-1:1,mv=s*to-off;for(let p of ar.flat())for(let k of ['pos','joint'])p[k][2]+=mv;off=s*to}
 let ids=new Map(ar.flat().map(p=>[p.id,uid()])),made=[];for(let p of ar.flat()){let c=copy(p);c.id=ids.get(p.id);if(ids.has(p.parent))c.parent=ids.get(p.parent);if(p.twin&&ids.has(p.twin))c.twin=ids.get(p.twin);else delete c.twin;if(p.maRoot)c.maRoot=ids.get(p.maRoot)||'';delete c.at;for(let k of ['pos','joint'])c[k][2]-=2*off;made.push(c)}
 e.parts.push(...made);e.sel=made[0].id;rebuild();studioUI();toast(d.type==='Leg'?made.filter(c=>c.type==='Leg').length*2+' legs: it can run like a horse now':'Copied to the back',1800)}
const deepOf=d=>{let e=extent(d.p);return d.dep*2/max(.01,e.w,e.h)};
function deepRow(d){return d&&!d.rg&&d.form!==KIT?`<div class="fCols one mt4">${sld('solid.d','Depth of this part',.02,1.5,clamp(deepOf(d),.02,1.5))}</div>`:''}
function setDeep(v){let d=selected();if(!d||d.rg)return;let e=extent(d.p),was=d.dep,k=max(.006,v*max(e.w,e.h)/2)/was;d.dep=was*k;let f=Q(...d.q),i=f.clone().invert();for(let c of ed.parts.filter(p=>p.parent===d.id)){let r=V(...c.joint).sub(V(...d.pos)).applyQuaternion(i),mv=V(0,0,r.z*(k-1)).applyQuaternion(f);for(let q of branch(c))for(let z of ['pos','joint'])q[z]=V(...q[z]).add(mv).toArray()}let t=twin(d);if(t&&ed.mirror)t.dep=d.dep}
