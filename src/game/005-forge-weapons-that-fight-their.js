/* ================================================================
   THE FORGE · weapons that fight their own way, flight, partners, the Ring
   k class · act button label · cd seconds · c stamina · m damage · r reach
   (melee reach multiplies the body's own; guns use world units)
   ================================================================ */
const WP={
sword:{k:'slash',act:'Slash',cd:.5,c:10,m:.95,r:1.18,d:'Balanced cuts with a strong third hit.'},
katana:{k:'slash',act:'Slash',cd:.48,c:10,m:.9,r:1.2,lunge:1.5,d:'Darts forward with every cut.'},
saber:{k:'slash',act:'Slash',cd:.5,c:10,m:.92,r:1.2,parry:1,d:'Swings knock enemy shots back.'},
greatsword:{k:'slash',act:'Cleave',cd:.98,c:20,m:1.95,r:1.5,wide:1,stun:.6,d:'Slow, wide cuts that stagger a crowd.'},
scythe:{k:'slash',act:'Reap',cd:.82,c:16,m:1.35,r:1.5,spin:1,leech:.1,d:'Full circle cuts that return a little life.'},
bladeArm:{k:'slash',act:'Slice',cd:.4,c:8,m:.43,r:1.1,echo:1,d:'Two quick cuts per strike.'},
dagger:{k:'stab',act:'Stab',cd:.27,c:6,m:.5,r:.95,crit:.25,d:'Very fast, with many critical hits.'},
spear:{k:'stab',act:'Thrust',cd:.58,c:11,m:1.08,r:1.9,line:1,d:'Long thrusts that pass through a line of enemies.'},
pencil:{k:'stab',act:'Thrust',cd:.62,c:12,m:1.1,r:1.9,line:1,ink:1,d:'Long thrusts that leave a stroke of ink.'},
tailSting:{k:'stab',act:'Sting',cd:.7,c:11,m:1,r:1.5,burn:4,d:'Poison that keeps hurting for four seconds.'},
axe:{k:'slash',act:'Chop',cd:.86,c:17,m:1.55,r:1.25,wide:1,burn:3,d:'Heavy chops that keep hurting for three seconds.'},
hammer:{k:'smash',act:'Smash',cd:1.05,c:21,m:1.8,r:1.25,area:2.6,stun:.8,d:'A shockwave that staggers everything near it.'},
mace:{k:'smash',act:'Smash',cd:.76,c:15,m:1.3,r:1.1,area:1.7,stun:.5,d:'Short, heavy hits that stagger.'},
flail:{k:'slash',act:'Whirl',cd:.78,c:15,m:1.15,r:1.45,spin:1,push:1.4,d:'Swings all the way around and throws enemies back.'},
inkBrush:{k:'slash',act:'Paint',cd:.58,c:11,m:.8,r:1.35,wide:1,ink:1,d:'Paints the ground. Ink slows and hurts enemies.'},
gauntlet:{k:'gun',act:'Punch',cd:1,c:16,m:1.6,r:7,fist:1,push:2.4,d:'Launches a fist that throws enemies back.'},
chainsaw:{k:'grind',act:'Saw',hold:1,tick:.1,c:1.5,m:.21,r:1.2,d:'Hold to saw. Enemies caught in it cannot act.'},
drill:{k:'grind',act:'Drill',hold:1,tick:.13,c:1.9,m:.29,r:1.15,pull:1,d:'Hold to drill. Pulls the target onto the point.'},
buzzsaw:{k:'grind',act:'Saw',hold:1,tick:.1,c:1.4,m:.2,r:1.1,d:'Hold to saw through whatever is in front.'},
blaster:{k:'gun',act:'Shoot',cd:.25,c:4,m:.42,r:8.5,sp:17,col:'#7dfff0',d:'Quick shots at any distance.'},
rifle:{k:'gun',act:'Snipe',cd:1,c:15,m:1.55,r:12.5,beam:1,col:'#7dfff0',d:'A beam that passes through every enemy in line.'},
gatling:{k:'gun',act:'Fire',hold:1,tick:.085,c:1.15,m:.135,r:8.5,sp:20,wind:1,col:'#ffd76a',d:'Hold to spin up, then pour out fire.'},
cannon:{k:'gun',act:'Fire',cd:1.25,c:19,m:1.75,r:9,lob:1,boom:2.3,col:'#ffb347',d:'Lobs a shell that bursts over a wide area.'},
rocketPod:{k:'gun',act:'Launch',cd:1.4,c:19,m:.6,r:10,n:4,home:4.2,boom:1.2,sp:9,col:'#ff8a4a',d:'Four rockets that chase their target.'},
bow:{k:'gun',act:'Loose',cd:.62,c:10,m:1,r:11,sp:19,arrow:1,d:'Long shots. A heavy shot looses three arrows.'},
staff:{k:'gun',act:'Cast',cd:.6,c:8,m:.62,r:9,sp:9,home:3.4,magic:1,d:'Homing bolts of your element. Uses Magic.'},
orb:{k:'gun',act:'Zap',cd:.52,c:8,m:.55,r:5.6,chain:1,magic:1,d:'Lightning that jumps between enemies. Uses Magic.'}
};
const armsOf=h=>{let l=[...new Set(h.parts.filter(d=>isKit(d)&&Object.hasOwn(WP,d.kit)).map(d=>d.kit))],held=k=>['grip','gun','float'].includes(kits[k].m)?0:1;return l.sort((a,b)=>held(a)-held(b))};
function armTech(h,id){let base=tech(h),w=WP[id],hs=1-min(.4,growth(h).m.haste||0);if(!w){base.cd*=hs;return base}let n=h.parts.filter(d=>d.kit===id).length,two=n>1?1+min(.3,(n-1)*.15):1,v=h.variant,q=[.82,1,1,1,1,1][v];
 return {...base,i:-1,w,id,name:kits[id].n,cd:(w.cd||.16)*q*hs,cost:w.c,mult:w.m*two*[.93,.95,1.05,1.2,.9,.92][v],reach:w.r,wide:!!w.wide||v===1,spin:!!w.spin,kind:w.spin?1:w.k==='stab'?2:0}}
function reachOf(r){if(!r.arm&&r.pw?.s)return r.pw.s.A.mp?r.pw.s.R*.8:r.pw.s.A.sh==='rush'?2.1:r.pw.s.A.sh==='leap'?4.4:r.pw.s.R*.9;let f=r.move,w=f.w;return !w?(f.i===9?9.6:r.s.range*f.reach):w.k==='gun'?w.r:r.s.range*w.r}
function takeArm(id,quiet=false){let r=run,m=r.p.m;r.arm=id;r.move=armTech(r.body||r.h,id);r.spin=0;m.strike=null;rigRoles(m);
 if(id){let held=m.list.filter(n=>n.d.kit===id);m.strike=[...new Set(held.map(n=>n.arm).filter(Boolean))];for(let a of m.arms)a.aim=false;if(['gun','grind'].includes(WP[id].k))for(let a of m.strike)a.aim=true;m.muzzle=held[0]||null}else{m.muzzle=null;for(let a of m.arms)a.aim=false}
 let b=$('act-attack');if(b){b.childNodes[1].nodeValue=r.move.w?.act||(r.pw?.s?actLabel(r.pw.s):'Strike')}
 if(!quiet){if(!r.fi){r.h.arm=id||'-';save(true)}floatAt(r.p,r.move.name,'#ffe279',2.2,15);sfx('swap')}}
function swapArm(){let r=run,l=[...r.arms,''],i=l.indexOf(r.arm);if(l.length<2)return;if(r.windup)return;takeArm(l[(i+1)%l.length])}
function muzzleOf(m,o){let v=V(),n=m?.muzzle;if(n){let b=n.a.geometry.boundingBox;if(b){let k=WP[n.d.kit],top=n.d.kit==='cannon'||n.d.kit==='rocketPod'?V(0,b.max.y*.5,b.max.z):V(0,b.max.y,0);v.copy(top).applyMatrix4(n.a.matrixWorld);if(Number.isFinite(v.x)&&HY(v.x-o.x,v.z-o.z)<3)return v}}return v.set(o.x+sin(o.yaw)*.5,1,o.z+cos(o.yaw)*.5)}

/* ---------- shots ---------- */
function shotLook(w,col){let g=grp(sc);
 if(w.arrow){obj(g,unitCylinder,flat('#8a5532'),0,0,0,.025,.95,.025).rotation.x=PI/2;obj(g,unitCone,flat('#eef3f8'),0,0,.52,.075,.2,.075).rotation.x=PI/2;for(let s of [-1,1])obj(g,unitBox,flat('#f04a31'),s*.05,0,-.42,.09,.015,.2)}
 else if(w.fist){let m=toon(w.tint||'#3263c5');obj(g,unitBox,m,0,0,0,.52,.44,.46,true);for(let i=0;i<4;i++)obj(g,unitBox,m,-.18+i*.12,0,.28,.1,.3,.16,true);obj(g,unitCone,flat('#ffb13d'),0,0,-.5,.16,.5,.16).rotation.x=-PI/2}
 else if(w.lob){obj(g,unitSphere,toon('#3a4356'),0,0,0,.24,.24,.24,true);obj(g,unitSphere,flat(col),0,0,-.2,.12,.12,.2)}
 else if(w.boom){obj(g,unitCylinder,toon('#e8edf4'),0,0,0,.07,.34,.07,true).rotation.x=PI/2;obj(g,unitCone,flat('#f0503a'),0,0,.24,.08,.16,.08).rotation.x=PI/2;obj(g,unitCone,flat('#ffb13d'),0,0,-.34,.07,.36,.07).rotation.x=-PI/2}
 else if(w.magic){obj(g,unitSphere,flat(col),0,0,0,.2);obj(g,unitSphere,flat('#ffffff'),0,0,0,.11);obj(g,unitGem,flat(col,.5),0,0,-.25,.13,.13,.34)}
 else{obj(g,unitSphere,flat(col),0,0,0,.075,.075,.42);obj(g,unitSphere,flat('#ffffff'),0,0,.06,.045,.045,.3)}
 return g}
function fire(o){ // {from, yaw, w, d, side, aim, tgt, el}
 let r=run,w=o.w,col=o.col||w.col||'#fff2b0',g=shotLook({...w,tint:o.tint},col),v=o.from.clone();g.position.copy(v);g.rotation.y=o.yaw;
 let s={g,w,up:max(0,r.p.base||0),x:v.x,y:v.y,z:v.z,yaw:o.yaw,d:o.d,side:o.side||'p',sp:w.sp||14,t:w.t||1.25,hit:new Set,tgt:o.tgt,o:o.owner,el:o.el,big:o.big||1};
 if(w.lob){let a=o.aim||{x:v.x+sin(o.yaw)*6,z:v.z+cos(o.yaw)*6},d=HY(a.x-v.x,a.z-v.z);s.t=s.T=clamp(d/11,.35,.85);s.x0=v.x;s.z0=v.z;s.y0=v.y;s.ax=a.x;s.az=a.z;s.mark=ring(a.x,a.z,w.boom*s.big,s.side==='e'?'#ff4537':'#ffd76a',.8,.12,.09)}
 r.shots.push(s);return s}
function blast(x,z,rad,d,side,o,col='#ffb347'){let r=run,y=vfG(x,z)+.5;vfHits[0](x,y,z,clamp(rad*.78,.8,2.2),VE[0]);vfSmoke(4,x,y+.3,z,rad*.4,...VE[0].s,{s:.34,v:1.4,up:2.4,l:.8,dl:.1});vfRing(x,z,rad*1.05,VE[0],.42);vfStop(.04);r.camShake=max(r.camShake,.16);sfx('boom');
 if(side==='p')for(let e of [...r.enemies]){let q=HY(e.x-x,e.z-z);if(q<rad+hr(e))hurtEnemy(e,d*(q<rad*.5?1:.75),.42)}
 else for(let t of foesOf('e'))if(HY(t.x-x,t.z-z)<rad)woundTarget(t,d,o,true)}
const foesOf=side=>side==='p'?run.enemies:[run.p,...(allyFoot()?[run.ally]:[])];
function shots(dt){let r=run;
 r.shots=r.shots.filter(s=>{let w=s.w;s.t-=dt;
  if(w.lob){let f=clamp(1-s.t/s.T,0,1);s.x=mix(s.x0,s.ax,f);s.z=mix(s.z0,s.az,f);s.y=mix(s.y0,.2,f)+sin(f*PI)*2.6;if(s.t<=0){dispose(s.mark);r.pal=s.o==='pal'?1:0;blast(s.ax,s.az,w.boom*s.big,s.d,s.side,s.o);r.pal=0;dispose(s.g);return false}}
  else{
   if(w.home){let l=foesOf(s.side),t=s.tgt?.hp>0?s.tgt:closest(s,l);if(t){let a=Math.atan2(t.x-s.x,t.z-s.z),q=Math.atan2(sin(a-s.yaw),cos(a-s.yaw));s.yaw+=clamp(q,-w.home*dt,w.home*dt)}}
   s.x+=sin(s.yaw)*s.sp*dt;s.z+=cos(s.yaw)*s.sp*dt;s.up=max(0,s.up-(s.side==='e'?0:dt*2.6));s.y=mix(s.y,.85+s.up,1-Math.exp(-dt*5));
   for(let t of foesOf(s.side)){if(s.hit.has(t)||t.under)continue;let rad=s.side==='p'?.38+hr(t):.60;if(HY(t.x-s.x,t.z-s.z)>rad)continue;s.hit.add(t);
    if(w.boom){r.pal=s.o==='pal'?1:0;blast(s.x,s.z,w.boom,s.d,s.side,s.o,w.col);r.pal=0;s.t=0;break}
    if(s.side==='p'){r.shotNow=1;r.pal=s.o==='pal'?1:0;if(s.el!=null)spellImpact(t,s.d,s.el);else hurtEnemy(t,s.d,w.fist?.7:.12,r.R()<r.s.crit&&!w.wind,false,!!w.wind);if(w.push)stepTo(t,s.yaw,w.push);if(w.wind)spark(t.x,1,t.z,w.col);r.pal=0;r.shotNow=0}
    else woundTarget(t,s.d,s.o,true);
    s.t=0;break}}
  if(s.t>0&&!w.lob&&shotStops(s.x,s.z,s.y)){spark(s.x,s.y,s.z,'#fff2d0',2);if(w.boom){r.pal=s.o==='pal'?1:0;blast(s.x,s.z,w.boom,s.d,s.side,s.o,w.col);r.pal=0}s.t=0}
  if(s.t<=0){dispose(s.g);return false}
  s.g.position.set(s.x,s.y,s.z);s.g.rotation.y=s.yaw;if(w.magic||w.lob)s.g.rotation.z+=dt*8;return true})}
function spark(x,y,z,c='#ffe08a',n=3){if(n<1)return;vfSparks(min(12,n*1.6),x,y,z,4.6,{a:vfMx(c,'#ffffff',.6),b:vfC(c)})}
function sparksRun(dt){let r=run;r.sparks=r.sparks.filter(s=>{s.t-=dt;if(s.t<=0){dispose(s.g);return false}s.y-=14*dt;s.g.position.x+=s.x*dt;s.g.position.y+=s.y*dt;s.g.position.z+=s.z*dt;s.g.rotation.z+=dt*14;s.m.opacity=min(1,s.t*5);return true});
 r.pools=r.pools.filter(q=>{q.t-=dt;q.tick-=dt;if(q.t<=0){dispose(q.g);return false}q.g.children[0].material.opacity=min(.62,q.t);if(q.tick<=0){q.tick=.34;for(let e of [...r.enemies])if(HY(e.x-q.x,e.z-q.z)<q.r+.3){e.slow=max(e.slow,.7);hurtEnemy(e,q.d,0,false,true,true)}}return true})}
function inkPool(x,z,rad,d,col){let r=run,g=grp(sc,x,.1+rnd(.02),z),m=flat(col,.6),p=[];for(let i=0;i<14;i++){let a=i/14*TAU,q=rad*(.78+rnd(.4));p.push(new T.Vector2(cos(a)*q,sin(a)*q))}let a=mesh(g,new T.ShapeGeometry(new T.Shape().setFromPoints(p)),m);a.rotation.x=-PI/2;if(r.pools.length>14){dispose(r.pools.shift().g)}r.pools.push({x,z,r:rad,d,t:3.4,tick:.1,g})}
function beamFx(a,b,col,wd=.09,t=.2){let A=vfMx(col,'#ffffff',.7),B=vfC(col),P=Array.from({length:8},(_,i)=>[mix(a.x,b.x,i/7),mix(a.y,b.y,i/7),mix(a.z,b.z,i/7)]);for(let [k,m] of [[7,7],[1,3.2]])vfStrip({k,a:A,b:B,pts:P,T:t+.08,w:(f,u)=>wd*m*(1-u*u),al:u=>min(1,(1-u)*3)});vfGlow(a.x,a.y,a.z,wd*7,B,.14);vfSparks(3,b.x,b.y,b.z,4,{a:A,b:B});vfLamp(a.x,a.y,a.z,B,2.6,.16)}

/* ---------- strikes ---------- */
function armSwing(f){let r=run,{p,s,h}=r,w=f.w,power=r.power,o=target(),combo=!w.hold&&w.k!=='gun'&&r.combo===2?1.29:1,bonus=(1+power*1.7)*combo*(r.counter>0?1.62:1),dmg=(w.magic?s.magic*1.05:s.power)*f.mult*bonus,col=(r.body||h).parts.find(d=>d.kit===f.id)?.col||'#fff';
 r.counter=0;if(w.rank>=3&&w.k==='gun'&&!w.hold&&!power)r.taps=(r.taps||0)+1;if(power>.45)r.camShake=.13;
 if(w.hold)dmg*=w.k==='grind'?5:3.2;
 if(w.k==='gun'){shootFrom({m:p.m,x:p.x,z:p.z,yaw:p.yaw},f,dmg,'p',o,power,h.aff,col);if(w.rank>=3&&!w.hold&&r.taps%3===0&&!power)r.steps.push({t:.13,do:()=>{if(run===r&&!r.climb&&!r.fall)shootFrom({m:p.m,x:p.x,z:p.z,yaw:p.yaw},f,dmg*.6,'p',o?.hp>0?o:null,0,h.aff,col)}});r.fired=max(r.fired,.0);return}
 let len=s.range*w.r+.3*power,hits=[];
 if(w.k==='smash'){let x=p.x+sin(p.yaw)*len*.62,z=p.z+cos(p.yaw)*len*.62,area=w.area*(1+power*.45);burst(x,z,'#ffd98a',area,.4);burst(x,z,'#ffffff',area*.6,.24);r.camShake=.24;sfx('thud');spark(x,.3,z,'#d9b98a',6);hits=r.enemies.filter(e=>HY(e.x-x,e.z-z)<area+hr(e));if(w.rank>=3)r.steps.push({t:.34,do:()=>{burst(x,z,'#ffd98a',area*1.1,.36);sfx('thud');for(let e of [...r.enemies])if(HY(e.x-x,e.z-z)<area*1.1+hr(e))hurtEnemy(e,dmg*.35,.2)}})}
 else if(w.k==='grind'){burst(p.x,p.z,'#ffe08a',len*1.15,.3);sfx('saw');hits=r.enemies.filter(e=>dst(p,e)<len*1.12+hr(e))}
 else{burst(p.x,p.z,power?'#ffca55':'#fff6d5',len,.23,f.spin?'burst':'slash',.69);sfx('swing');if(w.rank>=3&&w.k==='slash'&&r.combo===2)fire({from:V(p.x,.9,p.z),yaw:p.yaw,w:{sp:13,t:.6,magic:1},d:dmg*.45,side:'p',col:'#fff2b0'});
  hits=r.enemies.filter(e=>{let d=dst(p,e),t=az(p,e);if(d>len+hr(e))return false;if(w.line)return abs(sin(t-p.yaw)*d)<.5+hr(e)&&cos(t-p.yaw)>0||d<1.1;return f.spin||cos(t-p.yaw)>=(f.wide?-.48:.05)})}
 for(let e of [...hits]){let crit=r.R()<s.crit+(w.crit||0),d=dmg*(crit?1.62:1),t=az(p,e);hurtEnemy(e,d,power>.35?.6:w.stun||.135,crit);
  if(w.push)stepTo(e,t,w.push);if(w.leech||f.v===5)heal(d*(w.leech||0)+(f.v===5?d*.14:0));if(w.burn&&e.hp>0){e.burn=max(e.burn,w.burn);e.dot=min(e.dot||.4,.4)}
  if(w.echo||f.v===4)r.steps.push({t:.15,do:()=>{if(e.hp>0)hurtEnemy(e,d*(w.echo?.8:.48),.08)}})}
 if(w.ink){let n=w.line?3:2;for(let i=1;i<=n;i++)inkPool(p.x+sin(p.yaw)*len*i/n*.9,p.z+cos(p.yaw)*len*i/n*.9,w.line?.42:.72,dmg*(w.line?.045:.06),col)}
 if(w.parry){for(let b of r.bolts)if(b.enemy&&dst(b,p)<len+1){b.enemy=false;b.i=-1;b.yaw=b.o?.hp>0?az(b,b.o):b.yaw+PI;b.t=1.3;b.d*=1.6;floatAt(p,'Return!','#7dfff0',2.1,16)}for(let b of r.shots)if(b.side==='e'&&!b.w.lob&&HY(b.x-p.x,b.z-p.z)<len+1){b.side='p';b.yaw+=PI;b.t=1.2;b.hit.clear()}}}
function shootFrom(a,f,d,side,tgt,power=0,el=0,tint='#3263c5',owner=null){let r=run,w=f.w,from=muzzleOf(a.m,a),yaw=tgt?Math.atan2(tgt.x-from.x,tgt.z-from.z):a.yaw,ecol=w.magic?elements[el][1]:null;
 if(w.beam){let b=V(from.x+sin(yaw)*13,.9,from.z+cos(yaw)*13);beamFx(from,b,side==='e'?'#ff7a5a':w.col,.08+.1*power);sfx('laser');for(let t of [...foesOf(side)]){let q=HY(t.x-from.x,t.z-from.z),g=Math.atan2(t.x-from.x,t.z-from.z)-yaw;if(cos(g)>0&&abs(sin(g)*q)<.55+.3*(t.scale||1)){if(side==='p')hurtEnemy(t,d,.3,r.R()<r.s.crit);else woundTarget(t,d,owner,true)}}return}
 if(w.chain){let l=[],c={x:a.x,z:a.z},at=from,pool=[...foesOf(side)],n=3+(power>.4?2:0);while(l.length<n){let t=closest(c,pool.filter(e=>!l.includes(e)));if(!t||dst(c,t)>(l.length?4.4:w.r+.6))break;let b=V(t.x,.95,t.z);beamFx(at,b,ecol,.05,.14);beamFx(at.clone().lerp(b,.5).add(V(rnd(.5)-.25,.25,rnd(.5)-.25)),b,'#ffffff',.03,.1);l.push(t);c=t;at=b}sfx('zap');l.forEach((t,i)=>{let q=d*[1,.75,.55,.45,.4][i];if(side==='p')hurtEnemy(t,q,.2,false,true);else woundTarget(t,q,owner,true)});return}
 let n=w.n||1,sp=[0];if(w.n)sp=Array.from({length:n},(_,i)=>(i-(n-1)/2)*.34);else if(power>.35&&(w.arrow||w.sp&&!w.magic&&!w.wind))sp=[-.17,0,.17];else if(w.wind&&power)sp=Array.from({length:9},(_,i)=>(i-4)*.11);
 let each=w.wind&&power?d/4.5:d/(sp.length>1&&!w.n?1.9:1);
 sp.forEach((j,i)=>{let go=()=>fire({from:i?muzzleOf(a.m,a):from,yaw:yaw+j+(w.wind&&!power?rnd(.12)-.06:0),w,d:each,side,aim:tgt&&{x:tgt.x,z:tgt.z},tgt,el:w.magic&&side==='p'?el:null,col:side==='e'?'#ff7a5a':ecol,tint,owner,big:1+power*.4});if(w.n&&i)r.steps.push({t:i*.09,do:go});else go()});
 sfx(w.boom?'launch':w.arrow?'bow':w.magic?'zap':w.fist?'launch':w.wind?'rat':'shot');spark(from.x,from.y,from.z,w.col||ecol||'#ffe08a',w.wind?1:3)}
function armHold(dt,o){let r=run,{p,s,move:f}=r,w=f.w;if(r.stun||r.dash||r.windup||r.cd>.06)return;if(o)p.yaw=az(p,o);r.route=null;
 r.strike=.2;r.attacked=.4;r.spin=min(1,r.spin+dt*(w.wind?2:5));r.tick-=dt;if(w.wind&&r.spin<.7)return;if(r.tick>0)return;if(p.st<w.c){r.cd=.5;floatAt(p,'Low stamina','#ffd899',1.74,14);return}
 r.tick=w.tick;p.st-=w.c;r.cd=.04;let d=s.power*f.mult;
 if(w.k==='gun')return shootFrom({m:p.m,x:p.x,z:p.z,yaw:p.yaw},f,d,'p',o,0,r.h.aff);
 let len=s.range*w.r,c=0;for(let e of [...r.enemies]){let q=dst(p,e);if(q>len+hr(e)||cos(az(p,e)-p.yaw)<.35)continue;c++;hurtEnemy(e,d,0,false,true,true);if(e.hp>0){e.alert=true;e.hurt=max(e.hurt,.07);if(!e.boss||r.R()<.12){e.stun=max(e.stun,.16);if(e.wait&&!e.boss&&!e.rival){e.wait=0;clearWarn(e);e.cd=.5}}if(w.leech)quietHeal(d*w.leech);if(w.pull&&q>.95)stepTo(e,az(e,p),.12)}spark(e.x,.95,e.z,'#ffd76a',2);r.buzz=(r.buzz||0)+1;if(r.buzz%6===0){r.stats.hits++;p.mp=min(s.mp,p.mp+2.4)}}
 if(r.time-(r.sawAt||0)>.16){r.sawAt=r.time;sfx(c?'saw':'rev')}r.camShake=max(r.camShake,c?.05:0)}

/* ---------- flight ---------- */
const canFly=s=>s.wing>0||s.thrust>=.5;
function toggleFly(){if(!run.flying&&!opens(run.h,'fly'))return hint('Flight opens at level '+openAt.fly+'.',2.5);let r=run,p=r.p;if(!canFly(r.s)||r.dive||r.stun)return;if(r.flying){r.flying=false;return}if(p.st<14)return floatAt(p,'Low stamina','#ffd899',1.74,14);p.st-=6;r.flying=true;r.windup=0;burst(p.x,p.z,'#ffffff',1.5,.35);sfx(r.s.wing?'flap':'launch');if(!cfg().flown){cfg().flown=true;save(true);hint('In the air, ground attacks miss you. Strike to dive onto an enemy. Tap Fly again to land.',6)}}
function diveNow(){let r=run,p=r.p,o=target();if(r.dive)return;let d=o?min(dst(p,o),6):2.4,yaw=o?az(p,o):p.yaw;p.yaw=yaw;r.dive={t:.3,T:.3,x:p.x,z:p.z,ax:p.x+sin(yaw)*d,az:p.z+cos(yaw)*d,y:p.air};r.flying=false;p.inv=.5;r.tap=0;r.cd=.5;sfx('swing')}
function flight(dt){let r=run,p=r.p;p.air??=0;
 if(r.dive){let q=r.dive;q.t-=dt;let f=clamp(1-q.t/q.T,0,1);p.x=clamp(mix(q.x,q.ax,f),-world.w,world.w);p.z=clamp(mix(q.z,q.az,f),-world.l,world.l);p.air=q.y*(1-f*f);if(q.t<=0){r.dive=null;p.air=0;let d=r.s.power*(1.55+.12*min(4,r.s.wing))*(1+r.s.g.dive);track('wings',3);burst(p.x,p.z,'#fff2b0',2.4,.4);spark(p.x,.3,p.z,'#d9b98a',8);r.camShake=.28;sfx('thud');for(let e of [...r.enemies])if(dst(p,e)<2.2+hr(e))hurtEnemy(e,d,.6,r.R()<r.s.crit)}}
 else p.air=clamp(p.air+(r.flying?dt*3.4:-dt*3.8),0,1);
 if(r.flying){p.st-=dt*max(4.2,10.5-r.s.wing*.7-r.s.thrust*1.7)*(1-r.s.g.fly);if(p.st<=0){p.st=0;r.flying=false;floatAt(p,'Landing','#ffe7b0',2.2,14)}r.flapT=(r.flapT||0)-dt;if(r.flapT<=0){r.flapT=r.s.wing?.42:.2;sfx(r.s.wing?'flap':'jet')}}
 p.m.air=p.air}

/* ---------- partner ---------- */
const buddyOf=()=>db.team.find(h=>h.id===db.buddy&&h!==hero());

/* ---------- the Ring: rivals built from the same parts as you ---------- */
const nameA=['Gra','Vor','Ski','Mol','Zan','Ket','Bru','Fen','Oru','Tav','Rix','Quil','Dra','Hob','Pim','Lun','Sar','Jub','Wex','Nim'],nameB=['gor','tail','ock','dusk','bit','wick','thorn','ax','elle','bolt','moss','fang','oona','ley','stomp','ka','rook','zu','en','drift'];
const rivalName=()=>one(nameA)+one(nameB);
function ringData(){let a=db.ring;if(!a||typeof a!=='object')a=db.ring={tier:0,best:0,wins:0,rival:null};return a}
function newRival(){let a=ringData(),h=fresh(rivalName(),randomParts());h.lv=max(1,1+Math.floor(a.tier*.8));h.aff=Math.floor(rnd(8));h.stats=h.stats.map(()=>Math.floor(rnd(1+a.tier*.35)));for(let d of h.parts)d.strokes=d.strokes||[];for(let i=0,n=min(5,Math.floor(a.tier/3));i<n;i++){let e=one(evoIds.filter(q=>!evosOf(h).includes(q)));evolve(h,e)}h.past=[];a.rival=h;delete thumbs['rival:'+h.id];return h}
function ringStage(k){let i=(k*3)%10,s=getStage(i*6+5);return {...s,title:'The Ring',chief:'Rival',boss:true,type:5,danger:1+k}}
let challenger=null;
function ringStart(who){let a=ringData(),foe=who==='ladder'?a.rival:who==='guest'?challenger:db.team.find(f=>f.id===who);if(!foe)return ringMenu();gameStart(0,false,false,{who,foe,k:who==='ladder'?a.tier:ringStart.k??db.team.length+Math.floor(rnd(9))})}
function spawnRival(h,x,z,ring){let r=run,s=stats(h),g=grp(sc),m=buildModel(h.parts,g,1.98*s.size,26),l=armsOf(h),hard=[.72,1,1.3][cfg().difficulty??1],my=r.s,friendly=ring.who!=='ladder',lv=friendly?1:1+ring.k*.055;
 let hp=round((friendly?my.power*24*(s.life/125):(520+ring.k*62+ring.k*ring.k*2.1)*clamp(s.life/125,.7,1.9))*(r.ally?1.6:1)*hard),sh=shadow(g,.86,.76);g.position.set(x,.02,z);
 let o={x,z,g,art:{g:m.root},model:m,rival:true,ring,h,s,arms:l,scale:1.08*s.size,sh,hp,max:hp,alert:true,type:0,boss:false,yaw:0,cd:1.2,wait:0,stun:0,hurt:0,hit:0,phase:0,v:0,burn:0,slow:0,dot:0,n:0,seed:rnd(12),atk:round((friendly?my.life*.105:(11+ring.k*1.3+ring.k*ring.k*.03))*clamp(s.power/17,.8,1.4)*[.6,1,1.25][cfg().difficulty??1]),origin:{x,z},hop:0,dodge:0,air:0};
 rivalArm(o,l[0]);mobBar(o);o.bar.classList.add('chief');r.enemies.push(o);return o}
function rivalArm(o,id){let m=o.model;o.arm=id;o.f=armTech(o.h,id);m.strike=null;rigRoles(m);if(id){let n=m.list.filter(q=>q.d.kit===id);m.strike=[...new Set(n.map(q=>q.arm).filter(Boolean))];m.muzzle=n[0];for(let q of m.arms)q.aim=false;if(['gun','grind'].includes(WP[id].k))for(let q of m.strike)q.aim=true}}
function rivalKind(o){let w=o.f?.w,fly=canFly(o.s),n=o.n%5;if(w?.k==='gun')return n===4?(fly?3:0):1;if(w?.k==='smash')return n===2?0:3;if(w?.k==='stab'||w?.k==='grind')return n===3?0:2;return [0,2,0,fly?3:0,o.s.magic>o.s.power?1:2][n]}
function rivalThink(o,dt){let r=run,p=r.p;o.dodge=max(0,o.dodge-dt);if(o.dodge>.75)stepTo(o,o.side,dt*11);
 if(!o.dodge&&!o.wait&&!o.stun&&dst(o,p)<3&&(r.windup||r.charge>.4)&&r.R()<dt*5*(cfg().difficulty??1)*.8){o.dodge=1.9;o.side=az(p,o)+(r.R()<.5?1.1:-1.1);burst(o.x,o.z,'#fff9d1',.9,.2)}
 if(o.f?.w?.k==='gun'&&!o.wait&&dst(o,p)<3.2)stepTo(o,az(p,o),dt*2.4);
 if(o.phase<1&&o.hp<o.max*.5){o.phase=1;o.cd=.6;burst(o.x,o.z,elements[o.h.aff][1],3,.6);floatAt(o,o.h.name+' is fired up!','#ffd35a',2.4,17);if(o.arms.length>1)rivalArm(o,o.arms[1+Math.floor(rnd(o.arms.length-1))]);sfx('boom')}
 o.air=mix(o.air,o.attack===3&&o.wait>0?sin(PI*(1-o.wait/o.wind)*.9):0,1-Math.exp(-dt*10))}
function rivalPose(o,t,v,a,ouch){if(o.dupe)return dupePose(o,t,v,a,ouch);let m=o.model;m.walk+=(1/60)*v*8.5;m.air=canFly(o.s)?o.air:0;m.root.position.y=o.air*1.9;{o.pw??=Object.values(powersOf(m,o.h.aff,o.arms.length>0)).filter(q=>!q.A.mp);let w=o.wait>0,q=o.f?.w&&o.n%2?null:o.pw[o.n%max(1,o.pw.length)];if(w)o.au=.4*(1-o.wait/o.wind);else if(o.au>0){o.au+=1/60/.55;if(o.au>=1)o.au=0}m.act=q&&o.au>0?{k:q.o,u:min(.999,o.au),ids:q.ids,both:q.A.both}:null;m.root.rotation.y=m.act&&q.A.flip?PI*smooth(o.au/.3)*(1-smooth((o.au-.8)/.2)):0;if(m.act)a=0}animateModel(m,t,v?.95:0,a<0?-a*.55:min(1,a),max(0,ouch)*.6,false,null,o.f?.kind||0)}
function rivalShoot(o){let f=o.f?.w?.k==='gun'?o.f:{w:WP.staff},w=f.w,n=w.wind?7:w===WP.blaster?3:w.arrow?2:1,t=foeAim(o),d=o.atk*(w.wind?.4:w===WP.blaster?.65:w.n?.55:1);for(let i=0;i<n;i++)run.steps.push({t:.01+i*(w.wind?.09:.17),do:()=>{if(o.hp>0)shootFrom({m:o.model,x:o.x,z:o.z,yaw:o.yaw},{...f,w:w.beam?{...w}:{...w,sp:min(w.sp||9,8.4),home:w.home?1.5:0,t:1.6}},d,'e',i||w.beam?{x:o.x+sin(o.yaw)*6,z:o.z+cos(o.yaw)*6}:t,0,o.h.aff,'#3263c5',o)}})}

function recruit(h){if(!h||db.team.length>=24)return toast('Your sanctuary is full.');let c=copy(h);c.id=uid();c.past=[];db.team.push(c);save();toast(c.name+' joined your sanctuary!',2600);return c}

/* ---------- friends, with faces ---------- */
/* ---------- sharing: a picture card with the creature inside, or a code ---------- */
const r4=v=>Math.round(v*1e4)/1e4;
function slim(parts){let ids=new Map(parts.map(p=>[p.id,p])),free=parts.some(d=>d.rg&&d.parent&&!ids.get(d.parent)?.rg);
 return JSON.parse(JSON.stringify(parts,(k,v)=>typeof v==='number'?r4(v):v)).map(d=>{if(d.rg&&!free){delete d.p;delete d.pos;delete d.joint;delete d.q;delete d.dep}if(d.kit&&!d.rg){let e=extent(d.p);d.b=[r4(e.w),r4(e.h)];delete d.p}for(let k of ['mat','taper','bend','swing'])if(d[k]===(k==='swing'?1:0))delete d[k];if(d.axis==='Auto')delete d.axis;if(!d.strokes.length)delete d.strokes;return d})}
function unslim(list){let parts=list.map(d=>({mat:0,taper:0,bend:0,swing:1,axis:'Auto',strokes:[],...d}));for(let d of parts){if(d.b){d.p=presetPoints(3,0,0,+d.b[0]||.1,+d.b[1]||.1).map(p=>[p[0],p[1]]);delete d.b}if(d.rg&&!d.p){d.p=[[-.1,-.1],[.1,-.1],[0,.1]];d.pos=[0,0,0];d.joint=[0,0,0];d.q=[0,0,0,1];d.dep=.1;d.fresh=1}}
 let rig=parts.filter(d=>d.fresh);if(rig.length){sortParts(rig);layout(rig,true)}for(let d of parts)delete d.fresh;return parts}
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function pipe(u,S,kind){return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new S(kind))).arrayBuffer())}
async function packHero(h){let u=new TextEncoder().encode(JSON.stringify({n:h.name,a:h.aff,w:h.arm||'',l:h.lv,p:slim(h.parts)}));return typeof CompressionStream==='function'?'LINE1.'+b64(await pipe(u,CompressionStream,'deflate-raw')):'LINE0.'+b64(u)}
async function unpackHero(t){t=t.replace(/\s+/g,'');let m=t.match(/LINE([01])\.([A-Za-z0-9+/=]+)/);if(!m||t.length>6e6)throw Error();let u=un64(m[2]);if(m[1]==='1'){let rd=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),ch=[],n=0;for(;;){let {done,value}=await rd.read();if(done)break;n+=value.length;if(n>4e7){rd.cancel();throw Error()}ch.push(value)}u=new Uint8Array(n);let o=0;for(let c of ch){u.set(c,o);o+=c.length}}
 let o=JSON.parse(new TextDecoder().decode(u));if(!Array.isArray(o.p)||!o.p.length||o.p.length>MAXP||!o.p.every(d=>d&&typeof d==='object'&&(!d.rg||validRig(d.rg))))throw Error();let parts=unslim(o.p);validateParts(parts);let h=fresh(String(o.n||'Guest').slice(0,22),parts);h.aff=elements[o.a]?o.a:0;h.arm=typeof o.w==='string'?o.w:'';h.lv=clamp(Math.floor(+o.l)||1,1,100);return h}
const crcT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function crc32(u){let c=0xffffffff;for(let b of u)c=crcT[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function pngPut(png,text){let body=new TextEncoder().encode('tEXtLineFriend\0'+text),o=new Uint8Array(png.length+body.length+8),dv=new DataView(o.buffer),at=33;o.set(png.subarray(0,at));dv.setUint32(at,body.length-4);o.set(body,at+4);dv.setUint32(at+4+body.length,crc32(body));o.set(png.subarray(at),at+8+body.length);return o}
function pngGet(u){let dv=new DataView(u.buffer,u.byteOffset),at=8;while(at+12<=u.length){let n=dv.getUint32(at),k=String.fromCharCode(...u.subarray(at+4,at+8));if(k==='tEXt'){let s=new TextDecoder('latin1').decode(u.subarray(at+8,at+8+n));if(s.startsWith('LineFriend\0'))return s.slice(11)}if(k==='IEND')break;at+=12+n}return null}
let card=null;
function drawCard(h){let pw=1920,ph=1080,o=canvas(pw,ph),g=o.getContext('2d'),s=stats(h),scn=new T.Scene,keep=[peel,thumbing],a=g.createRadialGradient(650,480,40,650,480,1300);a.addColorStop(0,'#5e93b4');a.addColorStop(1,'#12253b');g.fillStyle=a;g.fillRect(0,0,pw,ph);
 thumbing=true;peel=0;try{let m=buildModel(h.parts,scn,1,60),q=m.dims,k=min(1/(q.sz.y*m.factor),1.15/(HY(q.sz.x,q.sz.z)*.86*m.factor));m.root.scale.multiplyScalar(k);m.root.position.y=-.5*q.sz.y*m.factor*k;animateModel(m,.4,0);m.root.rotation.y=-.45;let c=new T.OrthographicCamera(-1.111,1.111,.625,-.625,-30,30);c.position.set(.36,.12,1);c.lookAt(.36,0,0);c.updateMatrixWorld();
  renderer.setPixelRatio(1);renderer.setSize(pw,ph,false);edgeMat.uniforms.wh.value.set(pw,ph);edgeMat.uniforms.thick.value=2.4;g.save();g.translate(660,980);g.scale(1,.15);let b=g.createRadialGradient(0,0,8,0,0,560);b.addColorStop(0,'#0008');b.addColorStop(1,'#0000');g.fillStyle=b;g.fillRect(-600,-600,1200,1200);g.restore();renderer.render(scn,c);g.drawImage(cv,0,0)}finally{dispose(scn);[peel,thumbing]=keep;resize();edgeMat.uniforms.wh.value.set(W,H);renderer.render(sc,cam)}
 let x=1240,tw=580;g.fillStyle='#fff7de';g.textBaseline='alphabetic';let z=96;do{g.font=`700 ${z}px Fr, serif`;z-=4}while(g.measureText(h.name).width>tw&&z>40);g.fillText(h.name,x,250);g.font='700 32px DM, sans-serif';g.fillStyle='#ffcb5b';g.fillText('Level '+h.lv+'  ·  '+elements[h.aff][0]+(canFly(s)?'  ·  Flies':''),x,306);
 [['Life',s.life,260],['Strike',s.power,60],['Magic',s.magic,70],['Speed',s.speed,8],['Armor',round(s.armor*100),50]].forEach(([n,v,mx],i)=>{let y=390+i*76;g.fillStyle='#fff7de';g.font='700 28px DM, sans-serif';g.fillText(n,x,y);g.textAlign='right';g.fillText(n==='Speed'?v.toFixed(1):n==='Armor'?v+'%':v,x+tw,y);g.textAlign='left';g.fillStyle='#ffffff26';g.beginPath();g.roundRect(x,y+14,tw,14,7);g.fill();g.fillStyle=['#ff705e','#ffcb5b','#78cfff','#67e3a0','#c5b6ff'][i];g.beginPath();g.roundRect(x,y+14,max(14,tw*clamp(v/mx,.04,1)),14,7);g.fill()});
 let l=armsOf(h).slice(0,3).map(k=>kits[k].n).join('  ·  ');g.fillStyle='#fff7de';g.font='600 28px DM, sans-serif';if(l)g.fillText(l,x,805);g.fillStyle='#fff7dea0';g.font='700 34px Fr, serif';g.fillText('Born of the Line',x,985);return o}
async function shareMenu(h=hero()){let cn=drawCard(h),blob=await new Promise(k=>cn.toBlob(k,'image/png')),code=await packHero(h),u=pngPut(new Uint8Array(await blob.arrayBuffer()),code),name=(h.name.replace(/[^a-z0-9_-]/gi,'_')||'Friend')+'_Line_card.png';if(card)URL.revokeObjectURL(card.url);card={code,name,file:new File([u],name,{type:'image/png'})};card.url=URL.createObjectURL(card.file);
 sharePane(h,card)}
async function sendCard(){if(!card)return;try{if(navigator.canShare?.({files:[card.file]})&&matchMedia('(pointer:coarse)').matches)return await navigator.share({files:[card.file],title:card.name})}catch(e){if(e.name==='AbortError')return}let a=document.createElement('a');a.href=card.url;a.download=card.name;document.body.append(a);a.click();a.remove();toast('Card saved.')}
async function copyCode(){try{await navigator.clipboard.writeText(card.code);toast('Code copied.')}catch{modal('Creature code',`<p>Select and copy the whole code.</p><textarea class="codeBox" readonly>${card.code}</textarea>`,'',()=>shareMenu())}}
function importMenu(){modal('Add from a card',`<div class="stack">${btn('importC','Open a card or file','bag','main')}<label>Or paste a code<textarea class="codeBox" id="codeIn" placeholder="LINE1…" spellcheck="false" autocomplete="off"></textarea></label>${btn('readCode','Read code','ok')}</div>`,'Friends',hero()?teamMenu:null)}
async function readCode(t){try{guest(await unpackHero(t))}catch(e){toast('That code is not complete. Copy all of it and try again.',3200)}}
function guest(h){challenger=h;h.id=h.id||uid();modal(esc(h.name)+' has arrived',`<div class="rival">${thumbImg('guest:'+h.id)}<div class="grow"><h3>${esc(h.name)}</h3><p class="small">Level ${h.lv} · ${h.parts.length} parts${armsOf(h).length?' · '+armsOf(h).slice(0,2).map(k=>kits[k].n).join(' and '):''}</p></div></div><div class="stack mt">${hero()?btn('ringGo:guest','Fight '+esc(h.name),'sword','main'):''}${btn('guestAdd','Recruit '+esc(h.name),'heart',hero()?'midnight':'main',off(db.team.length>=24))}</div>`,'Visitor',hero()?teamMenu:null)}
async function openCard(file){let u=new Uint8Array(await file.arrayBuffer()),t;if(u[0]===137&&u[1]===80){t=pngGet(u);if(!t)return toast('This picture has no creature inside. Ask for it as a file, or ask for the code.',4200);return guest(await unpackHero(t))}
 t=new TextDecoder().decode(u);if(/LINE[01]\./.test(t.slice(0,40)))return guest(await unpackHero(t));let a=JSON.parse(t);if(a.kind!=='LineFriend')throw Error();validateParts(a.parts);guest(fresh(String(a.name||'Guest').slice(0,22),a.parts))}

/* ---------- controllers ---------- */
let padWas={},padMoved=false;
function padPoll(){let g=navigator.getGamepads?.();if(!g)return;g=[...g].find(x=>x&&x.connected);if(!g)return;let b=i=>!!g.buttons[i]?.pressed,edge=(k,on,dn,up)=>{if(on&&!padWas[k])dn?.();if(!on&&padWas[k])up?.();padWas[k]=on};
 if(paused||!run){padMenu(g);edge('A',b(0),()=>(byKeys&&document.activeElement!==document.body&&document.activeElement||dlg.querySelector('.main:not(:disabled)')||fin&&ui.querySelector('.finCard [data-do=finNext]:not(:disabled),.finRow .main'))?.click());edge('B',b(1),()=>dlg.querySelector('[data-do=close]')?.click());edge('S',b(9),()=>{if(paused&&run)dlg.querySelector('[data-do=close]')?.click()});return}
 let x=g.axes[0]||0,z=g.axes[1]||0,l=HY(x,z);if(l>.22){joy={x:x/max(1,l),z:z/max(1,l)};run.route=null;padMoved=true}else if(padMoved&&stickId===null){joy={x:0,z:0};padMoved=false}
 let act=(k,on)=>edge('g'+k,on,()=>startAction(k),()=>endAction(k));act('attack',b(0)||b(7));act('dash',b(1));act('charge',b(2));act('cast',b(3));act('guard',b(4)||b(6));act('jump',b(5));act('swap',b(12));act('pa',b(8));act('pb',b(15));act('climb',b(13));act('shift',b(14));act('team',b(11));edge('gsign',b(6)&&b(7),()=>startAction('sign'),()=>{});edge('O',b(10),cycleOrder);edge('S',b(9),pauseMenu)}

function fightAction(a,k){switch(a){
 case 'arena':if(run)sanctuary();ringMenu();return true;case 'ringGo':close(true);ringStart(k);return true;case 'ringTab':k==='hunt'?huntMenu():ringMenu();return true;case 'hunt':close(true);huntStart(k);return true;case 'huntMenu':if(run)sanctuary();huntMenu();return true;case 'tame':{let g=giants[+k],h=fresh(g[0].slice(0,22),giantParts(+k));h.lv=2+(+k);recruit(h);sanctuary();return true}case 'ringNew':newRival();save(true);ringMenu();return true;
 case 'recruit':{let q=ringData().beat;recruit(q);ringData().beat=null;save(true);sanctuary();ringMenu();return true}case 'guestAdd':{let first=!hero(),c=recruit(challenger);if(first&&c)db.active=0;save(true);sanctuary();return true}
 case 'pal':{let h=db.team[+k];db.buddy=db.buddy===h.id?'':h.id;save(true);teamMenu();return true}
 case 'shareMenu':shareMenu().catch(e=>{console.warn(e);toast('Could not make the card.')});return true;case 'sendCard':sendCard();return true;case 'copyCode':copyCode();return true;case 'importMenu':importMenu();return true;case 'readCode':readCode($('codeIn').value);return true}return false}
document.addEventListener('change',ev=>{if(ev.target.id==='buddy'){let l=db.team.filter(f=>f!==hero());db.buddy=l[+ev.target.value-1]?.id||'';save(true)}});

