/* ================================================================
   FLOW · how a place opens, how a fight is shaped, and what stays
   yours when you fall.
   ================================================================ */
/* the first time in a place, the camera shows where you are headed, then comes back to you */
function tourStart(){let r=run,t=r.stage.trek,q=r.trek;if(!t||cfg().calmIntro||q.again||r.guard||waysOf(r.id)[wayAt(t.k,q.b)]&1)return;let l=r.land,A=t.kind==='chains'?{z:-world.l+2,y:2.6,p:13,s:17}:t.kind==='last'?{z:-world.l+6,y:1.6,p:17,s:13}:{z:-world.l+7,y:.8,p:21,s:15};r.tour={t:0,T:t.kind==='chase'?3.4:2.9,A}}
function tourCam(dt){let r=run,q=r.tour,p=r.p,A=q.A,go=!moveInput().no||held.attack||r.tap>0||r.dash;q.t+=dt*(go?5:1);let u=clamp((q.t-.75)/(q.T-.75),0,1),e=u*u*u*(u*(u*6-15)+10),span=camSpan(),tall=H>W,cz=clamp(p.z,-world.l+1.6,world.l-(tall?5.2:5.6)),c=r.cam;c.x=mix(0,clamp(p.x,-4,4),e);c.z=mix(A.z,cz,e);c.y=mix(A.y,0,e);trailCam(mix(A.s*(tall?1.4:1),span,e),c.clone().add(V((rnd()-.5)*r.camShake*shakeK(),0,0)),{p:mix(A.p+(tall?7:0),tall?35:29,e)});r.camShake=max(0,r.camShake-dt*2);if(u>=1)r.tour=null}

/* ---------- what you did stays done ---------- */
function keepRun(){let r=run,q=r.trek,l=r.land;if(!q||!l||r.stage.trek.kind==='lair')return;let live=new Set(r.enemies.filter(e=>!e.prop&&e.hp>0).map(e=>e.ix));q.keep={k:q.k,b:q.b||0,g:r.pickups.map(k=>!!k.done),carry:!!r.carry,n:r.n,e:Array.from({length:r.ix0||0},(_,i)=>i).filter(i=>!live.has(i)),w:r.wave,gate:!!(l.door&&l.door.hp<=0),winch:!!(l.winch&&l.winch.q.open),a:(l.anchors||[]).map(o=>o.hp<=0),got:!!r.got,s:r.p.safe?{...r.p.safe}:null}}
function keepBack(){let r=run,q=r.trek,K=q?.keep,l=r.land;let i0=0;for(let e of r.enemies)if(!e.prop)e.ix=i0++;r.ix0=i0;if(!K)return;q.keep=null;if(K.k!==q.k||K.b!==(q.b||0)||!l)return;
 let drop=e=>{clearWarn(e);e.hp=0;e.bar?.remove();dispose(e.g)};r.pickups.forEach((k,i)=>{if(K.g[i]&&!k.done&&!(K.carry&&r.stage.type===4&&i===K.g.lastIndexOf(true))){k.done=true;dispose(k.g);dispose(k.entry);landWake(k.x,k.z,7.5)}});r.n=K.n;
 if(K.w>1&&r.stage.type===3){r.enemies.forEach(e=>e.prop||drop(e));r.enemies=r.enemies.filter(e=>e.prop);r.wave=K.w;wave();let i=0;for(let e of r.enemies)if(!e.prop)e.ix=i++;r.ix0=i}
 else{for(let e of r.enemies)if(!e.prop&&K.e.includes(e.ix))drop(e);r.enemies=r.enemies.filter(e=>e.prop||e.hp>0)}
 if(K.gate&&l.door?.hp>0){let o=l.door;o.hp=0;o.q.open=true;l.solids=l.solids.filter(s=>s!==o.solid);dispose(o.g)}if(K.winch&&l.winch&&!l.winch.q.open){l.winch.hp=1;winchHit(l.winch,1);r.hint=0;$('playHint').style.display='none'}
 (l.anchors||[]).forEach((o,i)=>{if(K.a[i]){o.hp=0;o.gone=1;o.fall=0;o.ch.visible=false;l.solids=l.solids.filter(s=>s!==o.solid)}});if(K.got)r.got=1;
 if(K.s){let s=freeSpot(K.s.x,K.s.z,.7),near=r.enemies.some(e=>!e.prop&&dst(e,s)<4.2);if(!near&&!l.pits.some(q=>inBox(q,s.x,s.z,.4))){r.p.x=s.x;r.p.z=s.z;r.p.safe={...s};if(r.ally){r.ally.x=s.x+1.2;r.ally.z=s.z+.5}r.cam.z=s.z}}
 if(l.tide){l.tide.n=r.n;l.tide.z=min(world.l+7,r.p.z+11);l.tide.hold=2.6}r.p.inv=2;r.steps.push({t:.5,do:()=>hint('You carry on where you fell. What you woke stays awake.',4)})}

/* ---------- only a few come at you at once ---------- */
function turnsOf(){let r=run,h=cfg().difficulty??1;return max(1,(r.id<5?1:r.id<14?2:3)+(h===2?1:h===0?-1:0))}
function takeTurns(){let r=run,n=turnsOf()+campTurns(),busy=0;campRun(r.dtNow||.016);for(let e of r.enemies)if(!e.prop&&!e.limb&&(e.wait>0||e.rush>0||e.roll>0||e.leap||e.mvs))busy++;for(let e of r.enemies){if(e.prop||e.limb||e.boss||e.gk||e.rival||e.hp<=0||e.wait>0||e.rush>0||e.mvs||e.hopB||e.cr==='drum'||e.cr==='mend'||e.held||e.lob)continue;if(!(e.cd>0)&&e.alert){if(busy>=n)e.cd=.22+.2*r.R();else if(e.cr||dst(e,r.p)<7.5)busy+=.001}}}

/* ---------- sparks that lead the way ---------- */
function raiseTrail(){let r=run,l=r.land,pl=world.plan;if(!l||!r.stage.trek||r.stage.trek.kind==='lair')return;let L=[],ok=(x,z)=>abs(x)<world.w-.5&&abs(z)<world.l-1&&!l.pits.some(q=>inBox(q,x,z,.3))&&!l.solids.some(s=>!s.ground&&inBox(s,x,z,.45)),put=(x,z,y=0)=>L.push({x,z,y}),j=0;
 for(let z=world.l-6;z>-world.l+4;z-=1.15,j++){if(j%9>4)continue;let x=WU.uRd.value.y>.5?sin(z*.236+WU.uRd.value.x)*1.39:0;if(ok(x,z))put(x,z)}
 for(let q of pl.pads||[])for(let k of [-.35,.35])put(q.x+k,q.z,.05);for(let q of pl.spin||[])for(let i=0;i<8;i++){let a=i*TAU/8;put(q.x+cos(a)*2.6,q.z+sin(a)*2.6)}
 for(let q of pl.planks||[])for(let i=-1;i<2;i++)put(q.x,q.z+i*.9,.05);if(pl.bridge)for(let i=-1;i<2;i++)put(pl.bridge.x,pl.bridge.z+i*.9,.05);
 let z=l.pz;if(z&&!z.open){let dx=z.x,s=Math.sign(dx)||1;for(let i=0;i<3;i++){let x=z.x-s*(3.4+i*1.05),q=z.z+2.2;if(ok(x,q))put(x,q)}}
 if(!L.length)return;let m=new T.InstancedMesh(unitGem,lampCol('#8df3ff',2),L.length);m.frustumCulled=false;m.raycast=()=>{};sc.add(m);l.trail={L,m,n:0}}
function trailRun34(dt){let r=run,t=r.land?.trail;if(!t)return;let p=r.p,M=trailRun34.M??=new T.Matrix4,q=trailRun34.q??=new T.Quaternion,e=trailRun34.e??=new T.Euler,v=trailRun34.v??=V(),s=trailRun34.s??=V();t.rest=max(0,(t.rest||0)-dt);if(!t.rest)t.up=0;
 t.L.forEach((o,i)=>{if(o.got===2)return;let y=o.y+.62+.07*sin(r.time*2.6+i*.7),k=1;if(!o.got&&!r.ending&&!r.tour&&dst(o,p)<1.7&&abs((p.base||0)+(p.jy||0)-o.y)<1.5){o.got=1;o.t=0}if(o.got===1){o.t+=dt*4.2;let u=min(1,o.t);o.x=mix(o.x,p.x,u*.4);o.z=mix(o.z,p.z,u*.4);y=mix(y,(p.gy||0)+1,u);k=1-u*.55;if(u>=1){o.got=2;k=0;t.n++;t.up=min(14,(t.up||0)+1);t.rest=1.1;pzNote(587*Math.pow(2,[0,2,4,7,9,12,14,16,19,21,24,26,28,31][t.up-1]/12),p.x,.16,.10);p.mp=min(r.s.mp,p.mp+1);p.st=min(r.s.sta,p.st+3);if(t.n%10===0&&!r.training){db.pearls++;floatAt(p,'+1 pearl','#c9f2ff',2,15)}}}
  e.set(0,r.time*2+i,0);q.setFromEuler(e);M.compose(v.set(o.x,y,o.z),q,s.set(.12*k,.19*k,.12*k));t.m.setMatrixAt(i,M)});t.m.instanceMatrix.needsUpdate=true}
/* a block that drops off a ledge rolls clear, so there is always room to get behind it */
function rollClear(b){let l=run.land,g=1.38,best=null;for(let s of l.solids){if(s===b.solid||s.ground||s.box||s.h<.42||s.h>1.3||s.w<.9||s.d<.9)continue;let dx=b.x-s.x,dz=b.z-s.z,ox=abs(dx)-s.w-BX,oz=abs(dz)-s.d-BX;for(let [o,q,v] of [[oz,ox,[0,Math.sign(dz)||1]],[ox,oz,[Math.sign(dx)||1,0]]])if(o>-.35&&o<g&&q<-.05&&(!best||o>best.o))best={o,v}}if(!best)return;let n=g-best.o;for(let q of l.plates){let u=(q.x-b.x)*best.v[0]+(q.z-b.z)*best.v[1],w=best.v[0]?abs(q.z-b.z):abs(q.x-b.x);if(u>-.2&&u<n+.5&&w<6.5)n=min(n,max(0,u))}if(n<.03)return;let x=b.x+best.v[0]*n,z=b.z+best.v[1]*n;if(abs(x)>world.w-1||abs(z)>world.l-1||l.pits.some(q=>inBox(q,x,z,BX))||l.solids.some(s=>s!==b.solid&&!s.ground&&inBox(s,x,z,BX-.04)))return;b.roll={x,z}}
function rollRun(b,dt){let q=b.roll;if(!q||b.home||b.sink){b.roll=null;return}let dx=q.x-b.x,dz=q.z-b.z,L=HY(dx,dz),v=min(L,dt*3.4);if(L<.02){b.roll=null;return}b.x+=dx/L*v;b.z+=dz/L*v;b.solid.x=b.x;b.solid.z=b.z;b.g.position.x=b.x;b.g.position.z=b.z}
/* push straight at a post or a small stone and you slip around it instead of sticking */
function slipRound(p,s,mx,mz,up,dt){let l=run.land,L=HY(mx,mz),got=HY(p.x-l.was[0],p.z-l.was[1]);if(L<.012||L>.6)return;if(p.slipO!==s){p.slipO=s;p.slipW=0;p.slipS=0}
 if(!p.slipS){if(got>L*.12){p.slipW=0;return}p.slipW+=dt;if(p.slipW<.16)return}
 /* only a lone post: between two of them there is nowhere to slip to */
 let xf=abs(p.x-s.x)-s.w>abs(p.z-s.z)-s.d,half=xf?s.d:s.w,u=(xf?mz:mx)/L,o=xf?p.z-s.z:p.x-s.x,R=run.keys.rad*2+.1;if(half>.9||s.q?.k==='pz'||l.solids.some(q=>q!==s&&!q.ground&&q.h>STEP&&abs(q.x-s.x)<q.w+s.w+R&&abs(q.z-s.z)<q.d+s.d+R)){p.slipS=0;return}
 let e=p.slipS||=abs(u)>.45?Math.sign(u):Math.sign(o)||1,x=p.x,z=p.z;if(xf)p.z=clamp(z+e*L*.85,-world.l,world.l);else p.x=clamp(x+e*L*.85,-world.w,world.w);walkLand(p,x,z,up);if(HY(p.x-x,p.z-z)<L*.1){p.slipS=0;p.slipW=-.5}}
