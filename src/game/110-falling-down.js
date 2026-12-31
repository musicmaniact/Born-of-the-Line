/* ================================================================
   040 · FALLING DOWN · bodies have weight and rest ON the ground
   The outermost points of everything that is drawn are known, so
   whatever way a body turns, its lowest point touches the grass.
   ================================================================ */
const dir26=(()=>{let L=[];for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)if(x||y||z)L.push(V(x,y,z).normalize());return L})();
function hullOf(g){let L=[],seen=new Set,N=dir26.length;g.updateMatrixWorld(true);
 g.traverseVisible(o=>{let G=o.geometry,P=G?.attributes?.position;if(!o.isMesh||!P||o.isInstancedMesh||o.raycastSkip)return;let mat=Array.isArray(o.material)?o.material[0]:o.material;if(!mat||mat.depthWrite===false||mat.side===T.BackSide&&!o.isSkinnedMesh)return;if(o.isSkinnedMesh){if(seen.has(G))return;seen.add(G)}
  let sk=o.isSkinnedMesh,I=G.attributes.skinIndex,Wt=G.attributes.skinWeight,n=P.count,st=max(1,Math.floor(n/(sk?6000:260))),B=new Map,v=V();
  for(let i=0;i<n;i+=st){v.fromBufferAttribute(P,i);let k=-1;if(sk&&I){let b=-1;for(let j=0;j<4;j++){let w=Wt.getComponent(i,j);if(w>b){b=w;k=I.getComponent(i,j)}}v.applyMatrix4(o.bindMatrix).applyMatrix4(o.skeleton.boneInverses[k])}let e=B.get(k);if(!e)B.set(k,e={d:new Float64Array(N).fill(-1e9),p:Array(N)});for(let q=0;q<N;q++){let D=dir26[q],s=v.x*D.x+v.y*D.y+v.z*D.z;if(s>e.d[q]){e.d[q]=s;e.p[q]=[v.x,v.y,v.z]}}}
  for(let [k,e] of B){let u=new Set,p=[];for(let q of e.p){let s=q.join();if(!u.has(s)){u.add(s);p.push(...q)}}L.push({m:k<0?o:o.skeleton.bones[k],p})}});return L}
/* lowest, highest and middle of a body the way it is posed right now */
function hullBox(H){let b={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9};for(let {m,p} of H){let e=m.matrixWorld.elements;for(let i=0;i<p.length;i+=3){let x=p[i],y=p[i+1],z=p[i+2],X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14];if(X<b.x0)b.x0=X;if(X>b.x1)b.x1=X;if(Y<b.y0)b.y0=Y;if(Y>b.y1)b.y1=Y;if(Z<b.z0)b.z0=Z;if(Z>b.z1)b.z1=Z}}return b}
const dropGround=(x,z)=>{let g=vfG(x,z);return g>-1?g:0};
/* limbs that go limp: every arm, leg, tail, wing and tentacle sinks until it lies on the ground, joint by joint */
const limpCl=new Set(['arm','leg','tail','tent','wing']);
function drapeOf(m,H){let by=new Map(m.list.map(n=>[n.piv,n])),own=o=>{while(o&&!by.has(o))o=o.parent;return o?by.get(o):null},limb=n=>{while(n){if(limpCl.has(n.cl))return true;n=n.up}return false},pts=new Map,trunk=[];for(let h of H){let n=own(h.m);if(n&&limb(n)){if(!pts.has(n))pts.set(n,[]);pts.get(n).push(h)}else trunk.push(h)}
 let L=[],dep=n=>{let d=0;while(n=n.up)d++;return d},A=V(),B=V();m.root.updateMatrixWorld(true);
 for(let n of m.list){if(!limb(n))continue;A.setFromMatrixPosition(n.piv.matrixWorld);let sub=m.list.filter(c=>c.up===n&&c.cl===n.cl&&!c.d.kit),t=null,bd=0;for(let c of sub){let d=B.setFromMatrixPosition(c.piv.matrixWorld).distanceTo(A);if(d>bd){bd=d;t={o:c.piv}}}
  let inv=n.piv.matrixWorld.clone().invert(),far=0,fp=null,P=[];for(let h of pts.get(n)||[]){let M=inv.clone().multiply(h.m.matrixWorld);for(let i=0;i<h.p.length;i+=3){let q=V(h.p[i],h.p[i+1],h.p[i+2]).applyMatrix4(M);P.push(q);let w=q.length();if(w>far){far=w;fp=q}}}
  if(!t||bd<.02){if(!fp)continue;t={v:fp.clone()}}let dir=(t.v?t.v.clone():V().setFromMatrixPosition(t.o.matrixWorld).applyMatrix4(inv)).normalize(),R=0,k=0;for(let q of P){let a=q.clone().addScaledVector(dir,-q.dot(dir)).length();R=max(R,a);}L.push({n,t,r:min(R,far||R)*.62,d:dep(n)})}
 L.sort((a,b)=>a.d-b.d);return {trunk:trunk.length?trunk:H,L}}
const dqA=new T.Quaternion,dqB=new T.Quaternion,dvA=new T.Vector3,dvB=new T.Vector3;
function drape(D,w,gy,cx,cz){if(w<.01)return;for(let e of D.L){let p=e.n.piv,a=dvA.setFromMatrixPosition(p.matrixWorld),b=e.t.o?dvB.setFromMatrixPosition(e.t.o.matrixWorld):dvB.copy(e.t.v).applyMatrix4(p.matrixWorld);let d=b.sub(a),l=d.length();if(l<.01)continue;d.divideScalar(l);let s=p.getWorldScale(V()).x,y=clamp((gy+e.r*s-a.y)/l,-.97,.97),hx=d.x,hz=d.z,h=HY(hx,hz);if(h<.25){let ox=a.x-cx,oz=a.z-cz,q=HY(ox,oz)||1;hx+=ox/q*.3;hz+=oz/q*.3;h=HY(hx,hz)||1}let c=Math.sqrt(1-y*y),to=V(hx/h*c,y,hz/h*c);dqA.setFromUnitVectors(d,to);dqA.slerp(dqB.identity(),1-w);let P=p.parent.getWorldQuaternion(Q());p.quaternion.premultiply(P.clone().invert().multiply(dqA).multiply(P));p.updateMatrixWorld(true)}}
/* one falling body. q: {g, ax:'x'|'z', to: resting angle, th, om, h: gap to the ground, vh, vx, vz, S: size} */
function tipStart(g,o){let H=hullOf(g),b=hullBox(H),y=b.y1-b.y0,w=b.x1-b.x0,l=b.z1-b.z0,S=max(y,.5),q={g,H,S,t:0,th:0,om:0,vh:0,vx:0,vz:0,hits:0,rest:0,x:g.position.x,z:g.position.z,yaw:g.rotation.y,rx:g.rotation.x,rz:g.rotation.z,...o};q.h=max(0,b.y0-dropGround(q.x,q.z));g.rotation.order='YXZ';if(q.m)q.D=drapeOf(q.m,H);
 if(!q.ax){let wide=max(w,l);if(y<.62*wide){q.ax='z';q.to=PI*.94*(q.sd||1);q.flip=1}else if(l>1.25*w||l>.95*y||q.quad){q.ax='z';q.to=PI*.49*(q.sd||1)}else{q.ax='x';q.to=PI*.49*(q.front?1:-1)}}return q}
function tipRun(q,dt){let g=q.g,G0=15.5,s=Math.sign(q.to),left=abs(q.to)-abs(q.th);q.t+=dt;q.vh-=G0*dt;q.h+=q.vh*dt;let was=q.h;
 if(q.h<=0){q.h=0;if(q.vh<-1.5){q.land?.(q,min(1,-q.vh/9));q.vh*=-.30;q.vx*=.55;q.vz*=.55;q.om*=.6}else q.vh=0}
 let air=q.h>.02,f=1-Math.exp(-dt*(air?.4:4.5));q.vx-=q.vx*f;q.vz-=q.vz*f;
 /* on the ground a leaning body tips the way a tree does: slow, then all at once */
 if(!q.down){let k=(q.flip?13:9.5)/Math.sqrt(q.S);if(!air||q.om*s<.5)q.om+=s*k*(.16+sin(min(PI/2,abs(q.th)*.9+.05)))*dt*(q.go??1);q.th+=q.om*dt;if(abs(q.th)>=abs(q.to)&&q.th*s>0){let v=abs(q.om);q.th=q.to;q.hits++;q.thump?.(q,min(1,v/5));if(v>1.2&&q.hits<4)q.om=-s*v*.20;else{q.om=0;q.down=1}}}else q.rest+=dt;
 if(q.m)q.dr=mix(q.dr||0,abs(q.th/q.to)>.34?1:0,1-Math.exp(-dt*(q.S>6?3.4:6)));q.x=clamp(q.x+q.vx*dt,-world.w,world.w);q.z=clamp(q.z+q.vz*dt,-world.l,world.l);tipPut(q)}
function tipPut(q){let g=q.g,c=1-min(1,q.t*5);g.rotation.set(q.rx*c+(q.ax==='x'?q.th:0),q.yaw+(q.tw||0),q.rz*c+(q.ax==='z'?q.th:0));g.position.set(q.x,0,q.z);g.updateMatrixWorld(true);let b=hullBox(q.H);q.cx=(b.x0+b.x1)/2;q.cz=(b.z0+b.z1)/2;q.b=b;q.gr=dropGround(q.cx,q.cz);let low=b.y0,w=q.dr||0;if(q.D&&w>.01)low=mix(b.y0,hullBox(q.D.trunk).y0,w);g.position.y=q.gr+.015+q.h-low;g.updateMatrixWorld(true);if(q.D&&w>.01){drape(q.D,w,q.gr+.015+q.h,q.cx,q.cz);let z=q.gr+.015+q.h-hullBox(q.H).y0;q.lf=mix(q.lf||0,clamp((q.lf||0)*0+z,0,q.S*.08),.5);g.position.y+=q.lf;g.updateMatrixWorld(true)}}
const tipDust=(q,k)=>{let b=q.b;if(!b)return;let w=max(.4,(b.x1-b.x0+b.z1-b.z0)*.3);vfDust(round(2+3*k*min(3,w)),q.cx,q.cz,w*1.25,.28+.26*min(2.4,w)*k);sfx(k>.45?'thud':'click',q.cx)};

/* ---------- foes ---------- */
function fallUp(e){let r=run,p=r.p,big=e.boss||e.gk||isCrew(e),from=r.ally&&dst(r.ally,e)<dst(p,e)?r.ally:p,a=dst(from,e)>.05?az(from,e):p.yaw,rel=cos(a-e.yaw),sd=sin(a-e.yaw)>0?-1:1,heavy=clamp((e.scale||1)-.8,0,1.6),v=big?1.6:4.4-heavy*1.3;
 let U=e.art?.mat?.live;if(U)U.uFx.value.set(1,.97,.88,.85);e.wait=0;e.hit=0;e.g.scale.x&&livePose(e,r.time+(e.seed||0),0,0,.35);e.g.traverse(o=>{if(o.isMesh)o.raycast=()=>{}});for(let k of ['sh','shadow'])if(e[k]?.isObject3D)e[k].visible=false;
 let q=tipStart(e.g,{e,big,front:rel>0,sd,vx:sin(a)*v,vz:cos(a)*v,vh:big?.6:3.6-heavy,om:0,hold:big?.38:.0,go:big?1.7:1.25,T1:big?.55:.42});q.om=Math.sign(q.to)*(big?.15:2.6);q.h+=.02;q.land=(q,k)=>tipDust(q,k);q.thump=(q,k)=>{tipDust(q,k);if(big){r.camShake=max(r.camShake,.18+.25*k);sfx('boom',q.cx);vfQuake(q.cx,q.cz,1.4+q.S*.5,.35)}};
 (r.fallen??=[]).push(q);if(r.fallen.length>9){let q=r.fallen.shift();dispose(q.W||q.g)}}
/* it rests a moment, turns back into a drawing lying on the page, and the colour goes back to the land */
function fallenRun(dt){let r=run;for(let q of r.fallen){let U=q.e.art?.mat?.live;if(U){U.uFx.value.w=q.t<.4?max(0,.85-q.t*3):0;U.uDz.value=1;U.uEy.value.z=mix(U.uEy.value.z,.12,min(1,dt*5))}
  if(q.hold>0){q.hold-=dt;q.t+=dt;let w=sin(q.t*23)*.05;q.rz=w;q.rx=-.05+.03*sin(q.t*17);tipPut(q);if(q.hold<=0){q.t=.0001}continue}
  if(!q.W){tipRun(q,dt);if(q.rest>=q.T1||q.t>3.4){let b=q.b,W=q.W=grp(q.g.parent||sc,q.cx,q.gr,q.cz);W.updateMatrixWorld(true);W.attach(q.g);q.u=0;sfx('paper',q.cx)}continue}
  q.u+=dt/(q.big?.62:.40);let u=min(1,q.u),k=smooth(u/.62);q.W.scale.set(1+.13*k,mix(1,.025,k),1+.13*k);q.W.position.y=q.gr+.03;if(U){U.uFx.value.set(1,.96,.86,.9*k)}
  if(u>.62&&!q.pop){q.pop=1;let b=world.b,c=[b[3],b[4],b[0]],x=q.cx,z=q.cz,R=max(.6,(q.b.x1-q.b.x0+q.b.z1-q.b.z0)*.25);for(let i=0;i<3;i++)vfSparks(q.big?10:5,x+vs(R*.5),q.gr+.2,z+vs(R*.5),q.big?5:3.4,VE[[0,3,6][i]]||VE[0],{s:1.5,l:.9,up:2.4});for(let i=0;i<(q.big?10:6);i++)spark(x+rnd(R*2)-R,q.gr+.2+rnd(.3),z+rnd(R*2)-R,c[i%3],2);vfRing(x,z,q.big?3.2:1.9,VE[0],.45);landWake(x,z,q.big?4.6:2.8)}
  if(u>.62){let s=1-smooth((u-.62)/.38);q.W.scale.x=1.13*max(.02,s);q.W.scale.z=1.13*max(.02,s)}
  if(u>=1){dispose(q.W);q.done=1}}r.fallen=r.fallen.filter(q=>!q.done)}

/* ---------- you ---------- */
function koStart(){let r=run,p=r.p,m=p.m,f=r.fall,c=r.climb;finCalm?.();r.act=null;m.act=null;r.charge=r.windup=r.strike=0;r.dash=0;r.dive=null;r.guarding=false;held={};stickEnd();r.flying=false;let y=0,vx=0,vz=0,vh=1.4;if(c?.w){y=c.w.y;vx=c.wn.x*3;vz=c.wn.z*3;r.climb=null}else if(f){y=f.y;vx=f.vx*.6;vz=f.vz*.6;vh=min(0,f.vy);r.fall=null}m.climb=0;m.air=0;m.drop=0;m.leap=0;p.sh.visible=true;
 let o=r.giant||closest(p,r.enemies.filter(e=>e.hp>0&&!e.prop&&!e.limb)),a=o?az(o,p):p.yaw+PI,rel=cos(a-p.yaw),M=m.mo||prepMotion(m),quad=M.rows?.length>1;p.yaw=m.root.rotation.y;m.root.rotation.set(0,p.yaw,0);if(y)m.root.position.y=y;animateModel(m,r.time,0,0,.4);
 if(!y){vx=sin(a)*2.2;vz=cos(a)*2.2}r.ko=tipStart(m.root,{m,front:rel>.25,sd:sin(a-p.yaw)>0?-1:1,quad,vx,vz,vh,go:.0});r.ko.om=0;r.ko.land=(q,k)=>{tipDust(q,k);r.camShake=max(r.camShake,.12*k)};r.ko.thump=(q,k)=>{tipDust(q,k);r.camShake=max(r.camShake,.14+.16*k);buzz(40);sfx('thud')};
 ui.classList.add('koOut');r.slowT=max(r.slowT||0,.55);vfStop(.09);r.koD=r.dry||0;r.koY=r.camYaw||0;r.shot=null;let P=cam.position.clone(),L=V(p.x,1,p.z);if(cam.isPerspectiveCamera){let d=V(0,0,-1).applyQuaternion(cam.quaternion);L=P.clone().addScaledVector(d,max(4,P.distanceTo(V(p.x,1,p.z))));shot(P,L,cam.fov)}}
function koRun(dt){let r=run,q=r.ko,p=r.p,m=p.m;if(!q)return;/* knees give, then the body goes over */
 m.kneel=mix(m.kneel||0,q.down?0:.9,1-Math.exp(-dt*7));m.limp=mix(m.limp||0,abs(q.th/q.to)>.38?1:0,1-Math.exp(-dt*6));q.go=q.t>.24?1:.12;animateModel(m,r.time*(q.down?.45:1),0,0,q.t<.3?.5:.1);tipRun(q,dt);p.x=q.x;p.z=q.z;p.sh.position.set(q.cx,q.gr+.075,q.cz);p.sh.scale.set(1.25,.85,1);r.barrier.visible=false;
 if(r.dry!=null){r.dry=min(.88,max(r.koD,r.dry)+dt*.42);for(let w of r.waves||[])w.g=max(0,(w.g??1)-dt);dryPut()}
 if(r.shot){let y=q.gr,D=(H>W?6.4:4.9)*clamp(.6+.4*r.s.size,.85,1.6),yy=r.koY+.35+q.t*.10;let X=q.cx+sin(yy)*D,Z=q.cz+cos(yy)*D,X1=clamp(X,-world.w+.4,world.w-.4),Z1=clamp(Z,-world.l+.4,world.l-.4);shot(V(X1,y+1.5+D*.27+HY(X-X1,Z-Z1)*.7,Z1),V(q.cx,y+.45,q.cz),H>W?52:42,2.6)}}
/* a partner that went down lies there too, on top of the grass */
function restOn(a){let g=a.m.root;if(!a.hull){a.hull=hullOf(g);a.drp=drapeOf(a.m,a.hull)}g.updateMatrixWorld(true);let b=hullBox(a.m.limp>.5?a.drp.trunk:a.hull);a.restY=mix(a.restY??0,dropGround(a.x,a.z)+.02-b.y0,.5);g.position.y+=dropGround(a.x,a.z)+.02-b.y0;g.updateMatrixWorld(true);drape(a.drp,a.m.limp,dropGround(a.x,a.z)+.02,a.x,a.z)}

/* ---------- giants ---------- */
function giantFall(o,dt){let r=run,q=o.tip,m=o.m;if(!q){m.act=null;let f=cos(gaRel(o,r.p))<-.2,M=m.mo,tent=M.tents?.length&&!M.legs?.length;m.root.rotation.set(0,o.yaw,0);q=o.tip=tipStart(m.root,{m,front:f,quad:1,ax:'z',sd:sin(gaRel(o,r.p))>0?-1:1,go:0});q.to=PI*(tent?.40:.49)*(sin(gaRel(o,r.p))>0?-1:1);let hit=(q,k)=>{let b=q.b;r.camShake=max(r.camShake,.35+.6*k);sfx('boom');sfx('thud');buzz(60);for(let i=0;i<5;i++){let u=(i+.5)/5;vfQuake(mix(o.x,q.cx,u*2),mix(o.z,q.cz,u*2),2.2+2*k,.35+.5*k)}vfDust(26,q.cx,q.cz,(b.x1-b.x0+b.z1-b.z0)*.28,2.4)};q.thump=(q,k)=>{if(q.hits===1||k>.3)hit(q,k)};
  /* anyone in the way gets out from under it */
  for(let t of [r.p,r.ally])if(t&&!t.climb&&dst(t,o)<4.5*o.S)shove(t,az(o,t),2.5)}
 let t=o.dead;m.kneel=q.down?.25:min(1,t*1.4);m.limp=mix(m.limp||0,abs(q.th/q.to)>.3?1:0,1-Math.exp(-dt*3.5));q.go=t<.75?0:1.9;if(t<.75){q.om=0;q.th=.05*sin(t*9)*(q.ax==='x'?Math.sign(q.to):1)}q.x=o.x;q.z=o.z;animateModel(m,r.time*.5,0,0,0,false,null,0);tipRun(q,dt);if(q.down&&!o.boom){o.boom=1}o.g.updateMatrixWorld(true);o.sh.position.set(q.cx,.03,q.cz);return q}

