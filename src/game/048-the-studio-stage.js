/* ================================================================
   THE STUDIO STAGE · lights down, a straw target, the real power
   ================================================================ */
function playAct(q){let e=ed;e.prev={k:q.o,ids:q.ids,both:q.A.both,spin:q.A.spin,leap:q.A.sh==='leap',T:max(.7,q.T*1.25),t:0,el:q.mp?q.el:null,q,n:0};if(q.mp&&vfHost()){let d=VF.dm;vfClear();VF.dm=d;let c=e.cs;if(!c||c.out){e.cs={y0:c?.y0??e.yaw,s0:c?.s0??e.span,p0:c?.p0??e.pitch,t0:c?.tg0??e.target.clone(),t:0,f:[e.yaw,e.span,e.pitch,e.target.clone()]};e.cs.tg0=e.cs.t0}else c.out=0;if(e.prev.T<1.1)e.prev.T=1.1}}
function stageEnd(now){let e=ed,c=e?.cs;if(!c)return;if(e.straw){dispose(e.straw);e.straw=null}if(now){e.yaw=c.y0;e.span=c.s0;e.pitch=c.p0;e.target=c.t0.clone();e.cs=null}else{c.out=1;c.t=0;c.f=[e.yaw,e.span,e.pitch,e.target.clone()]}}
function stageCam(dt){let e=ed,c=e.cs;if(!c)return;c.t+=dt;let f=smooth(min(1,c.t/.34)),m=e.model,z=m.dims.total,way=c.y0<0?-1:1,D=stageFar(e.prev?.q,z),to=c.out?[c.y0,c.s0,c.p0,c.t0]:[way*1.02,max(c.s0,(D+z*1.5)*max(.72,(W<H?1.28*H/W*.62:.9))),.30,V(m.dims.center.x,m.dims.center.y+z*.02,D*.46)];e.yaw=mix(c.f[0],to[0],f);e.span=mix(c.f[1],to[1],f);e.pitch=mix(c.f[2],to[2],f);e.target=c.f[3].clone().lerp(to[3],f);if(c.out&&f>=1)e.cs=null}
const stageFar=(q,z)=>z*({zap:1.75,bolt:1.95,beam:1.9,breath:1.35,burst:.95}[q?.A.sh]||1.4);
function strawMan(z,y){let g=grp(sc,0,y,0),st='#e9bd62',dk='#b9813c',k=z;obj(g,unitCylinder,toon('#8a5a3c'),0,.24*k,0,.035*k,.5*k,.035*k,true);obj(g,unitSphere,toon(st),0,.45*k,0,.155*k,.21*k,.135*k,true);obj(g,unitCylinder,toon(dk),0,.42*k,0,.160*k,.035*k,.142*k);obj(g,unitSphere,toon(st),0,.75*k,0,.125*k,.125*k,.115*k,true);obj(g,unitCylinder,toon('#8a5a3c'),0,.52*k,0,.024*k,.62*k,.024*k,true).rotation.z=PI/2;for(let s of [-1,1])obj(g,unitGem,toon(st),s*.31*k,.52*k,0,.06*k,.05*k,.05*k,true);return g}
function previewAct(dt){let e=ed,m=e.model,a=e.prev;m.act=null;m.leap=0;if(e.cs){if(e.mode!==6||e.show){stageEnd(true)}else stageCam(dt)}
 if(!a&&e.mvd?.hold!=null&&e.mvd.q?.ids.mv){m.act={k:'draw',u:.48,ids:e.mvd.q.ids,at:e.mvd.hold};return 0}if(!a){if(e.cs&&!e.cs.out&&(e.cs.idle=(e.cs.idle||0)+dt)>.55)stageEnd();return 0}a.t+=dt;let u=a.t/a.T;if(e.cs)e.cs.idle=0;if(u>=1){e.prev=null;if(e.combo?.length)playAct(e.combo.shift());return 0}m.act={k:a.k,u,ids:a.ids,both:a.both,spin:a.spin};if(e.mvd?.hold!=null&&m.act.ids.mv)m.act.at=e.mvd.hold;if(a.el==null&&a.q&&vfHost()){VF.k=m.dims.total/1.92;m.root.updateMatrixWorld(true);trailRun(m,a.q,u,a);VF.k=1}
 if(a.el!=null&&vfHost()){let q=a.q,z=m.dims.total,k=z/1.92,M=m.mo||prepMotion(m),gy=M.G||m.dims.bb.min.y,D=stageFar(q,z),sh=q.A.sh,E=vfE(q.el,q.c);VF.k=k;VF.gy=gy;vfDim(.90,.35);m.root.updateMatrixWorld(true);let t=tipsOf(m,a.ids);if(!t.length)t=[m.dims.center.clone()];if(!e.straw)e.straw=strawMan(z,gy);let S=e.straw;S.position.set(0,gy,D);S.rotation.y=PI;a.hit=max(0,(a.hit||0)-dt*2.2);S.rotation.x=.55*sin(a.hit*9)*a.hit;let chest={x:0,y:gy+.52*z,z:D},hurt=(s=1)=>{a.hit=1;vfHit(q.el,chest.x,chest.y,chest.z,s,q.c)},live=i=>()=>tipsOf(m,a.ids)[i]||t[i];
  if(u<.47){if(!a.said){a.said=1;sfx('gather')}vfCharge(q.el,t,u,dt,q.c,.9)}
  if(sh==='breath'&&u>.34&&u<.80){let v=t.reduce((s,w)=>s.add(w),V()).divideScalar(t.length);vfBreath(q.el,v,0,D/k*1.08,dt,q.c,1);if(u>.5)a.hit=max(a.hit,.5);if(!a.n){a.n=1;vfSay(q.el)}}
  else if(!a.n&&u>=.47){a.n=1;if(sh!=='burst')t.forEach(v=>vfMuzzle(q.el,v,0,1,E));if(sh==='zap'){t.forEach((v,i)=>vfZap(q.el,live(i),chest,q.c,true,t.length>1?.85:1));hurt(.95)}if(sh==='beam'){sfx('laser');t.forEach((v,i)=>vfBeam(q.el,live(i),0,(D-t[0].z)/k*1.12,q.c,t.length>1?.8:1));hurt(1)}if(sh==='burst'){sfx('boom');vfBurst(q.el,0,m.dims.center.z,D/k*1.02,q.c);vfLater(.12,()=>{if(ed===e)a.hit=1})}
   if(sh==='bolt'){sfx('launch');vfSay(q.el);t.forEach((v,i)=>{let b={i:q.el,x:v.x,y:v.y,z:v.z,yaw:Math.atan2(chest.x-v.x,D-v.z),tint:q.c,big:t.length>1?.85:1.15},x=v.x,y=v.y,z0=v.z;vfJob(.34,(w,d)=>{b.x=mix(x,chest.x,w);b.y=mix(y,chest.y,w);b.z=mix(z0,chest.z,w);vfShot(b,d);if(w>=1){b.dead=1;if(!i&&ed===e)hurt(1.1)}})})}}
  VF.k=1;VF.gy=null}
 if(a.leap){let j=u>.3&&u<.7?sin(PI*(u-.3)/.4):0;m.leap=j;return j*.34*m.dims.total}return 0}

/* ---------- choosing powers, the short way ---------- */
const powSlots=[['a','Power 1'],['b','Power 2'],['m','Magic']];
function powSet(){let P=powSet0(),C=P.s&&chainFor(ed.model,P);if(C){P.s2=C[1];P.s3=C[2]}else{delete P.s2;delete P.s3}return P}
function powSet0(){let e=ed,h=draftHero();return magicFor(e.model,{...h,aff:!e.h.pe&&(e.h.an===undefined&&!e.h.casts&&!e.h.aff||e.h.aff===e.h.an)?natureOf(e.parts):h.aff||0},powersOf(e.model,natureNow(),armsOf(h).length>0))}
const natureNow=()=>{let h=ed.h;return plainMagic(h)&&(h.an===undefined?!h.aff&&!h.casts:h.aff===h.an)?natureOf(ed.parts):h.aff||0};
function powAct(a,k){let e=ed;if(!e||!a.startsWith('pow'))return false;let m=e.model,P=powSet(),sl=e.pslot||'a',q=P[sl],G=measure(m).groups.filter(g=>g.root),put=(g,o,el,c)=>{checkpoint();setPower(sl,g,o,el);let d=atPart(g.root.d.id),w=d?.at?.find(z=>z.s===sl);if(w){if(c)w.c=c;else delete w.c}e.dirty=true;let s=actSpec(m,g,o,el??0);s.c=c;playAct(s);studioUI()},g0=()=>q?.g&&atPart(q.g.root?.d.id)?q.g:G[0];
 if(a==='pow'){e.pslot=k;let z=P[k];if(z)playAct(z);studioUI();return true}
 if(a==='powEl'){let g=g0();put(g,q?.mp?q.o:wayFor(g.cl),+k,q?.c&&q.el===+k?q.c:null);return true}
 if(a==='powWay'){put(g0(),k,q?.mp?q.el:natureNow(),q?.c);return true}
 if(a==='powFrom'){let g=G[+k];if(g)put(g,q?.mp?q.o:wayFor(g.cl),q?.mp?q.el:natureNow(),q?.c);return true}
 if(a==='powCol'){if(q?.mp)put(g0(),q.o,q.el,k||null);return true}
 if(a==='powPlay'){if(q)playAct(q);return true}
 if(a==='powAuto'){checkpoint();for(let d of e.parts)if(d.at){d.at=d.at.filter(z=>!['a','b','m'].includes(z.s));if(!d.at.length)delete d.at}studioUI();let z=powSet()[e.pslot];if(z)playAct(z);return true}
 return false}
