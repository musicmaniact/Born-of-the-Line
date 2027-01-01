/* ================================================================
   DRAW A MOVE · tap a part, draw the way it should go, and it goes
   that way. The line is kept in the limb's own lengths, so it still
   fits after you make the arm longer, and any part can learn it:
   an arm, a spider's leg, a tail, a horn, or the whole body
   ================================================================ */
ACTS.draw={n:'Your move',t:.56,m:1,sh:'front',st:.35,push:.8};
const MVN=14,mvPace=[1.4,1,.74],mvTimes=t=>t?[[.22,.48],[.44,.70]]:[[.30,.66],[.30,.66]];
/* ---------- which joints take part ---------- */
const mvShare=(m,n)=>{let all=0;for(let q of m.list)all+=partVol(q.d);return partVol(n.d)/all},mvOwn=z=>!!(z.cl||z.d.lb||z.d.nm||z.d.hd||['Weapon','Shield'].includes(z.d.type)),mvSep=new Set(['ear','arm','tent','wing','tail','leg']);
function mvChain(m,n){let L=[],q=n;while(q&&q.cl!=='body'){L.unshift(q);q=q.up}
 /* trim, screens and knobs belong to whatever they sit on. Eyes look where the head looks */while(L.length&&(!mvOwn(L.at(-1))||L.at(-1).cl==='eye'))L.pop();if(!L.length)return L;
 /* a tabletop or a shell is the body, not a limb */if(!L.some(z=>z.cl)&&mvShare(m,L[0])>.09)return [];
 /* an antenna on a TV: the antenna moves, not the whole TV */let h=L.findLastIndex(z=>z.cl==='head'&&!z.d.rg);if(h>=0&&h<L.length-1&&mvSep.has(L.at(-1).cl)&&mvShare(m,L[h])>.2)L=L.slice(h+1).filter(mvOwn);return L}
/* where the joints and the tapped spot are now, in the body's own space */
function mvNow(m,n,p,L=mvChain(m,n)){let inv=m.root.matrixWorld.clone().invert(),J=L.map(q=>q.piv.getWorldPosition(V()).applyMatrix4(inv)),tip=n.piv.localToWorld(V(...p)).applyMatrix4(inv);J.push(tip);let len=0;for(let i=1;i<J.length;i++)len+=J[i].distanceTo(J[i-1]);return {L,J,tip,len:max(len,1e-3),inv}}
const mvPts=g=>Array.from({length:g.p.length/3},(_,i)=>V(g.p[i*3],g.p[i*3+1],g.p[i*3+2]));
const mvAt=(P,s)=>{let q=clamp(s,0,1)*(P.length-1),i=min(P.length-2,Math.floor(q));return P[i].clone().lerp(P[i+1],q-i)};
/* swing round the shoulder instead of cutting through the chest */
function mvArc(a,b,k){let la=a.length(),lb=b.length();if(la<1e-4||lb<1e-4)return a.clone().lerp(b,k);let q=Q().slerp(turnTo(a.clone().normalize(),b.clone().normalize()),k);return a.clone().normalize().applyQuaternion(q).multiplyScalar(mix(la,lb,k))}
/* ---------- the whole body follows a line ---------- */
function mvBody(m,P,u,at){let [a,b]=mvTimes(0)[0],z=m.dims.total,g=u<a?P[0].clone().multiplyScalar(smooth(u/a)):u<b?mvAt(P,mvEase((u-a)/(b-a))):P.at(-1).clone().multiplyScalar(1-smooth((u-b)/(1-b)));if(at!=null)g=mvAt(P,at);g.multiplyScalar(z);g.y=max(g.y,-.10*z);let l=g.clone().sub(m.mvL||g);m.mvL=g.clone();m.body.position.add(g);let k=1/max(.01,z);m.mvT??=V();m.mvT.lerp(V(clamp(l.z*k*9,-.5,.5),0,clamp(-l.x*k*9,-.5,.5)),.35);m.body.quaternion.premultiply(qe(m.mvT.x,0,m.mvT.z))}
const mvEase=w=>.42*w+.58*smooth(w);
/* ---------- one limb along one line ---------- */
function mvLimb(m,n,p,P,u,win,at,M){let R=mvNow(m,n,p),{L,J,len}=R,k=L.length;if(!k)return;let S=J[0].clone(),rest=J[k].clone().sub(S),[a,b]=win,g;
 if(at!=null)g=mvAt(P,at).multiplyScalar(len);else if(u<a)g=mvArc(rest,P[0].clone().multiplyScalar(len),smooth(u/a));else if(u<b)g=mvAt(P,mvEase((u-a)/(b-a))).multiplyScalar(len);else g=mvArc(P.at(-1).clone().multiplyScalar(len),rest,smooth((u-b)/(1-b)));
 let far=0;for(let i=0;i<k;i++)far=max(far,J[i].distanceTo(S));g.clampLength(len*.22,len*.985);let goal=S.clone().add(g);goal.y=max(goal.y,(M.G??m.dims.bb.min.y)+len*.03);
 /* new places for the joints. Elbows go down and back, knees go up and out */
 let X=J.map(v=>v.clone()),d=[];for(let i=0;i<k;i++)d.push(max(1e-4,J[i+1].distanceTo(J[i])));let cl=L[0].cl,sd=Math.sign(S.x-m.dims.center.x)||0,bias=cl==='arm'?V(sd*.35,-.7,-.8):cl==='leg'?V(sd*.3,L[0].chain?.lat?1:.15,L[0].chain?.lat?0:1):null,w=at!=null?1:u<a?smooth(u/a):u<b?1:1-smooth((u-b)/(1-b));if(bias&&k>1&&k<5){bias.multiplyScalar(.30*len*w);for(let i=1;i<k;i++)X[i].add(bias)}
 for(let it=0;it<10;it++){X[k].copy(goal);for(let i=k-1;i>=0;i--)X[i].sub(X[i+1]).setLength(d[i]).add(X[i+1]);X[0].copy(S);for(let i=0;i<k;i++)X[i+1].sub(X[i]).setLength(d[i]).add(X[i])}
 if(X.some(v=>!Number.isFinite(v.x)))return;
 let rq=m.root.getWorldQuaternion(Q()).invert(),pq=Q(),v=V();for(let i=0;i<k;i++){let q=L[i],me=q.piv.getWorldPosition(V()).applyMatrix4(R.inv),nx=(i<k-1?L[i+1].piv.getWorldPosition(v):n.piv.localToWorld(v.set(...p))).clone().applyMatrix4(R.inv),c=nx.sub(me),t=X[i+1].clone().sub(me);if(c.lengthSq()<1e-9||t.lengthSq()<1e-9)continue;let T1=turnTo(c.normalize(),t.normalize());q.piv.parent.getWorldQuaternion(pq).premultiply(rq);q.piv.quaternion.premultiply(pq.clone().invert().multiply(T1).multiply(pq));q.piv.updateMatrixWorld(true)}
 /* a part made of one piece cannot bend, so it slides a little in its socket */if(k===1){let q=L[0],v=goal.sub(n.piv.localToWorld(V(...p)).applyMatrix4(R.inv)).clampLength(0,len*.2);if(v.lengthSq()>1e-8){let s=q.piv.parent.getWorldScale(V()).x/(m.root.getWorldScale(V()).x||1);q.piv.parent.getWorldQuaternion(pq).premultiply(rq);(m.mvR??=[]).push([q,q.piv.position.clone()]);q.piv.position.add(v.applyQuaternion(pq.invert()).divideScalar(s||1));q.piv.updateMatrixWorld(true)}}}
/* called after every other movement, so the line has the last word */
function mvPose(m,ac){let g=ac.ids.mv,pin=ac.ids.pin,n=pin&&m.nodes[pin.w];if(!g||!n)return;let P=ac.mvP??=g===m.mvG?m.mvPP:(m.mvG=g,m.mvPP=mvPts(g)),M=m.mo||prepMotion(m),at=ac.at??null;m.root.updateMatrixWorld(true);
 if(g.b||!mvChain(m,n).length){mvBody(m,P,ac.u,at);return}
 let W=mvTimes(g.n&&pin.t),t=pin.t?pinTwin(m,n):null;mvLimb(m,n,pin.p,P,ac.u,W[0],at,M);if(t&&t!==n)mvLimb(m,t,[-pin.p[0],pin.p[1],pin.p[2]],P.map(v=>V(-v.x,v.y,v.z)),ac.u,W[1],at,M)}
/* ---------- what kind of hit is this line? ---------- */
function mvRead(m,g,n,p){let M=m.mo||prepMotion(m),P=mvPts(g),body=g.b||!mvChain(m,n).length;
 if(!g.r||g.rn!==n.d.id){let R=body?null:mvNow(m,n,p),c=m.dims.center,z=m.dims.total,len=body?z:R.len,S=body?V():R.J[0].clone().sub(V(c.x,c.y,c.z)),A=P.map(v=>v.clone().multiplyScalar(len).add(S)),dy=(A.at(-1).y-A[0].y)/len,L=0,turn=0,a0=null,lo=0,hi=0,sum=0,hits=1,last=A[0],dir=null;
  for(let i=1;i<A.length;i++){L+=A[i].distanceTo(A[i-1]);let a=Math.atan2(A[i].x,A[i].z);if(a0!=null&&HY(A[i].x,A[i].z)>.12*z){sum+=Math.atan2(sin(a-a0),cos(a-a0));lo=min(lo,sum);hi=max(hi,sum)}a0=a}
  /* how often does it turn back on itself? A scribble is many small hits */
  for(let i=2;i<A.length;i++){let e=A[i].clone().sub(A[i-2]);if(e.length()<.05*len)continue;e.normalize();if(dir&&e.dot(dir)<-.25&&A[i].distanceTo(last)>.12*len){hits++;last=A[i];dir=e}else if(!dir)dir=e;else dir.lerp(e,.5).normalize()}
  turn=hi-lo;let zs=A.reduce((s,v)=>s+v.z,0)/A.length,mean=abs(zs),far=max(...A.map(v=>HY(v.x,v.z))),rest=body?z*.5:max(.2*z,HY(R.tip.x-c.x,R.tip.z-c.z),len*.8),up=max(...A.map(v=>v.y))-A[0].y,k=hits>2?'many':turn>2.7?'round':dy>.55&&turn<1.25?'up':dy<-.55&&turn<1.25?'down':turn>.75||abs(A.at(-1).x-A[0].x)>.75*len?'wide':body&&up>.5*len?'down':'front';
  g.r={k,b:zs<-.22*z&&k!=='round'?1:0,L:+(L/len).toFixed(2),f:+clamp(far/rest,.82,1.15).toFixed(2),s:Math.sign(A.at(-1).x-A[0].x)||1,h:min(4,hits)};g.rn=n.d.id}
 return g.r}
const mvKinds={up:['Rising hit','Lifts a foe off its feet.','Upper'],down:['Slam','Comes down hard and dazes.','Slam'],wide:['Swipe','Hits everyone in a wide curve.','Swipe'],front:['Thrust','Straight ahead. It pushes a foe back.','Jab'],round:['Whirl','Hits everything around you.','Whirl'],many:['Flurry','Several quick hits.','Flurry']};
const mvName=q=>q.mv.k==='up'&&q.g.cl==='arm'&&!q.ids.mv.b?'Uppercut':mvKinds[q.mv.k][0];
/* the numbers behind it come from the line and from the part that moves */
function mvSpec(m,z,a,n){let g=a.g;if(!g||!a.p)return z;let w=m.nodes[z.ids.pin?.w]||n,r=mvRead(m,g,w,a.p),v=mvPace[g.v??1],turn=g.n&&a.t,K=mvKinds[r.k];z.ids.mv=g;z.mv=r;let long=clamp(.70+.24*r.L,.8,1.55)*v*(turn?1.2:1);
 if(z.A.mp){z.T*=clamp(long,.8,1.5);return z}
 let w0=clamp(z.g.mass,.01,1),was=z.T,A={up:{sh:'front',st:.6,push:.3},down:{sh:'front',st:.75,push:.2,slam:1},wide:{sh:'wide',st:.35,push:.9},front:{sh:'front',st:.35,push:1.5},round:{sh:'round',r:.35,st:.5,push:1.1},many:{sh:'front',st:.1,push:.4,hits:r.h}}[r.k];A={n:mvName(z),t:.56,m:r.k==='round'?.92:r.k==='wide'?.97:1,...A};if(turn&&A.sh!=='round')A.hits=max(2,A.hits||0);if(r.b)A.flip=1;z.A=A;z.T=clamp(was*long,.40,1.5);z.mult=2.05*z.T*A.m*clamp(.9+.35*w0,.9,1.3);let l=z.g.wl||.4;z.R=clamp((.75+l*(A.sh==='round'?.8:.95)+(A.r||0))*r.f,1.3,5.5);z.area=z.R;z.cost=round(5+z.T*11+w0*5);return z}
const mvLifts=q=>q?.mv?.k==='up',mvSlams=q=>q?.mv?.k==='down';
/* how the rest of the body helps: it turns with a swipe, leans into a slam, rises with an uppercut */
function mvHelp(ac,L,H,LL){let r=ac.ids.mv.r||{},s=r.s||1;return {up:{ab:.16*L-.16*H,ay:(-.10*L+.09*H)*LL,sy:0,lg:.08*LL*H},down:{ab:-.16*L+.30*H,ay:(.05*L-.07*H)*LL,sy:0,lg:.10*LL*H},wide:{ab:.08*H,ay:0,sy:s*(-.26*L+.30*H),lg:.08*LL*H},front:{ab:.10*H-.06*L,ay:0,sy:0,lg:(.20*H-.08*L)*LL},round:{ab:.05*H,ay:-.05*LL*H,sy:s*(-.3*L+.4*H),lg:0},many:{ab:.10*H,ay:0,sy:0,lg:.10*LL*H}}[r.k]||{ab:0,ay:0,sy:0,lg:0}}
function mvClean(g){if(!g||typeof g!=='object'||!Array.isArray(g.p)||g.p.length<9||g.p.length>90||g.p.length%3||!g.p.every(v=>Number.isFinite(v)&&abs(v)<9))return null;return {p:g.p.map(v=>+v.toFixed(3)),v:[0,1,2].includes(g.v)?g.v:1,...(g.n?{n:1}:{}),...(g.b?{b:1}:{})}}

/* ================================================================
   the drawing table
   ================================================================ */
const mvOn=()=>!!ed?.mvd&&ed.mode===6&&!ed.hub&&!pw,mvRec=()=>ed.parts.flatMap(d=>d.at||[]).find(z=>z.s===ed.pslot),mvViews=[['front','Front'],['side','Side'],['top','Top']];
function mvOpen(){let e=ed,q=powSet()[e.pslot];stageEnd(true);e.prev=null;e.combo=null;e.mvd={y0:e.yaw,p0:e.pitch,s0:e.span,t0:e.target.clone(),snap:snapEdit(),wait:0};if(q?.ids.pin&&mvRec()){mvBegin()}else e.mvd.ask=1;studioUI();mvLook(e.mvd.view||'front')}
/* the part is known: pick the best side to look from */
function mvBegin(){let e=ed,q=powSet()[e.pslot],n=e.model.nodes[q?.ids.pin?.w];if(!n)return;e.mvd.ask=0;let L=mvChain(e.model,n),cl=L[0]?.cl;e.mvd.view=q.ids.mv?e.mvd.view||'side':!L.length?'side':cl==='tail'?'top':L[0]?.chain?.lat?'front':'side'}
function mvClose(keep){let e=ed,d=e.mvd;if(!d)return;e.mvd=null;$('mvS')?.remove();e.prev=null;if(!keep&&d.snap!==snapEdit()){let w=JSON.parse(d.snap);e.parts=w[0];e.sel=w[1];rebuild()}e.yaw=d.y0;e.pitch=d.p0;e.span=d.s0;e.target=d.t0;e.pinM=null;studioUI();studioCamera()}
function mvLook(v){let e=ed,d=e.mvd;if(!d)return;d.view=v;let q=powSet()[e.pslot],n=e.model.nodes[q?.ids.pin?.w],s=1;if(n&&mvChain(e.model,n).length){e.model.root.updateMatrixWorld(true);s=n.piv.getWorldPosition(V()).x<e.model.dims.center.x-.01?-1:1}let to=v==='front'?[0,.02]:v==='side'?[s*PI/2,.02]:[0,1.5];let y=e.yaw,p=e.pitch,sp=e.span;e.yaw=to[0];e.pitch=to[1];fit();e.span*=1.24;let a={yaw:e.yaw,pitch:e.pitch,span:e.span,target:e.target.clone()};if(n){let c=V();for(let k of mvChain(e.model,n))c.add(k.piv.getWorldPosition(V()));let l=mvChain(e.model,n).length;if(l)a.target.lerp(c.divideScalar(l),.35)}let dy=Math.atan2(sin(a.yaw-y),cos(a.yaw-y));d.cam={t:0,f:[y,p,sp,d.at0?.clone()||e.target.clone()],to:[y+dy,a.pitch,a.span,a.target]};d.at0=a.target;e.yaw=y;e.pitch=p;e.span=sp;studioCamera()}
/* ---------- from the glass to the limb ---------- */
/* the line you drew, flat, measured from the shoulder in lengths of the limb */
function mvFlat(xy,I){let ray=cast(xy[0],xy[1]).ray.clone().applyMatrix4(I.inv),o=ray.origin.clone().sub(I.S).divideScalar(I.len),d=ray.direction.clone().normalize(),k=I.ax;if(abs(d.getComponent(k))<.05)return null;let t=-o.getComponent(k)/d.getComponent(k),q=o.addScaledVector(d,t);return k===2?[q.x,q.y]:k===0?[q.z,q.y]:[q.x,q.z]}
const mvWhole=()=>!!(ed.mvd?.all||mvRec()?.g?.b);
function mvInfo(){let e=ed,m=e.model,q=powSet()[e.pslot],pin=q?.ids.pin,n=pin&&m.nodes[pin.w];if(!n)return null;m.root.updateMatrixWorld(true);let L=mvChain(m,n),body=!L.length||mvWhole(),R=mvNow(m,n,pin.p,L),D=e.dir,ax=abs(D.y)>.72?1:abs(D.x)>abs(D.z)?0:2,S=body?m.dims.center.clone():R.J[0].clone(),len=body?m.dims.total:R.len,off=body?V():R.tip.clone().sub(S).divideScalar(len),sd=Math.sign(S.x-m.dims.center.x+(body?0:off.x*.2))||1;if(abs(S.x-m.dims.center.x)<.02*m.dims.total&&abs(off.x)<.12)sd=0;return {m,n,pin,L,body,S,len,off,sd,ax,inv:R.inv,back:!body&&off.z<-.4,cl:L[0]?.cl,lat:L[0]?.chain?.lat}}
/* give the flat line its depth. From the front, a swing reaches out toward you, the way a real arm does */
function mvDeep(q,I){if(I.body)return I.ax===2?V(q[0],q[1],0):I.ax===0?V(0,q[1],q[0]):V(q[0],0,q[1]);let R=.95;if(I.ax===2){let l=HY(...q),w=Math.sqrt(max(0,R*R-l*l));return V(q[0],q[1],(I.back?-1:1)*w)}if(I.ax===0){let x=I.lat?I.off.x*.6:I.cl==='arm'?-I.sd*.16:I.off.x*.4,l=HY(...q);if(l*l+x*x>R*R)x=Math.sign(x)*Math.sqrt(max(0,R*R-l*l));return V(x,q[1],q[0])}
 let y=I.cl==='arm'?-.18:I.cl==='leg'?I.off.y*.8:I.off.y*.5,l=HY(...q);if(l*l+y*y>R*R)y=Math.sign(y)*Math.sqrt(max(0,R*R-l*l));return V(q[0],y,q[1])}
/* a line longer than the arm is made smaller, one out of reach is moved closer. Nothing else about it changes */
function mvFit(Q0,I){let R=I.body?.9:.95,x0=min(...Q0.map(q=>q[0])),x1=max(...Q0.map(q=>q[0])),y0=min(...Q0.map(q=>q[1])),y1=max(...Q0.map(q=>q[1])),c=[(x0+x1)/2,(y0+y1)/2],rad=max(1e-3,...Q0.map(q=>HY(q[0]-c[0],q[1]-c[1]))),out=max(...Q0.map(q=>HY(...q))),k=1,note='';if(I.body){let s=Q0[0].slice();return {q:Q0.map(q=>{let v=[q[0]-s[0],q[1]-s[1]],l=HY(...v);return l>R?[v[0]*R/l,v[1]*R/l]:v})}}
 if(out>R){if(rad>R*.97){k=R*.97/rad;note='small'}let l=HY(...c),room=max(0,R-rad*k),f=l>room?room/l:1,c2=[c[0]*f,c[1]*f];/* the gentlest move that still fits */for(let i=0;i<=10;i++){let g=1-i/10*(1-f),t=[c[0]*g,c[1]*g];if(max(...Q0.map(q=>HY(t[0]+(q[0]-c[0])*k,t[1]+(q[1]-c[1])*k)))<=R){c2=t;break}}if(!note&&HY(c2[0]-c[0],c2[1]-c[1])>.12)note='near';Q0=Q0.map(q=>[c2[0]+(q[0]-c[0])*k,c2[1]+(q[1]-c[1])*k])}return {q:Q0,note}}
function mvEven(P,n=MVN){let L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+HY(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));let T0=L.at(-1),out=[],j=1;for(let i=0;i<n;i++){let t=T0*i/(n-1);while(j<P.length-1&&L[j]<t)j++;let k=(t-L[j-1])/max(1e-6,L[j]-L[j-1]);out.push([mix(P[j-1][0],P[j][0],clamp(k,0,1)),mix(P[j-1][1],P[j][1],clamp(k,0,1))])}return {p:out,l:T0}}
function mvTake(raw){let e=ed,I=mvInfo();if(!I||raw.length<3)return;let px=mvEven(raw,40).p,sm=px.map((q,i)=>i&&i<39?[(px[i-1][0]+2*q[0]+px[i+1][0])/4,(px[i-1][1]+2*q[1]+px[i+1][1])/4]:q),F=sm.map(q=>mvFlat(q,I)).filter(Boolean);if(F.length<9)return toast('Turn the view a little and draw it again.',2200);let l=mvEven(F).l;if(l<.22){sfx('back');return toast('Draw a longer line: the way the whole swing goes.',2400)}
 let fit1=mvFit(F,I),E1=mvEven(fit1.q).p,W=mvRec();if(!W)return;checkpoint();let P=E1.map(q=>mvDeep(q,I)).map(v=>I.L.length===1&&v.length()>1e-3?v.setLength(max(.82,v.length())):v),old=W.g;W.g={p:P.flatMap(v=>v.toArray().map(x=>+x.toFixed(3))),v:old?.v??1,...(old?.n?{n:1}:{}),...(I.body?{b:1}:{})};if(!ACTS[W.o].mp)W.o='draw';e.dirty=true;e.mvd.new=1;mvChanged();sfx('coin');if(fit1.note)toast(fit1.note==='small'?'That is longer than it can reach, so I made it fit.':'I moved the line to where it can reach.',2400)}
function mvChanged(ui1=1){let e=ed;e.pinM=null;e.mvd.q=null;e.mvd.wait=0;if(ui1)studioUI();mvPlay()}
function mvPlay(){let e=ed,q=powSet()[e.pslot];if(!q?.ids.mv)return;e.mvd.q=q;e.prev={k:q.o,ids:q.ids,both:0,spin:0,leap:0,T:max(.62,q.T*1.2),t:0,el:null,q:{...q,mp:0},n:0}}
/* the first tap says which part. A drag still turns the body, to get at a tail */
function mvPick(h){let e=ed;e.mvd.all=0;pinSet(e.pslot,h.n,h.p);e.prev=null;stageEnd(true);mvBegin();studioUI();mvLook(e.mvd.view);return true}
/* ---------- fingers and pens ---------- */
function mvDown(ev){let e=ed,d=e?.mvd;if(!mvOn())return false;if(pointers.size>1){d.raw=null;d.grab=null;return false}if(ev.button===2)return false;let x=ev.clientX,y=ev.clientY;if(d.ask)return false;
 d.id=ev.pointerId;let H=d.dots?.map((q,i)=>[HY(q.x-x,q.y-y),i]).sort((a,b)=>a[0]-b[0])[0];if(H&&H[0]<(ev.pointerType==='touch'?26:18)){d.grab={i:H[1],x,y,g:mvPts(mvRec().g),snap:snapEdit(),I:mvInfo()};e.prev=null;return true}d.raw=[[x,y]];d.t0r=performance.now();return true}
function mvMove(ev){let e=ed,d=e?.mvd;if(!d||ev.pointerId!==d.id)return false;if(d.raw){let l=ev.getCoalescedEvents?.();for(let v of l?.length?l:[ev]){let q=d.raw.at(-1);if(HY(v.clientX-q[0],v.clientY-q[1])>2.5&&d.raw.length<900)d.raw.push([v.clientX,v.clientY])}return true}
 if(d.grab){let G=d.grab,W=mvRec();if(HY(ev.clientX-G.x,ev.clientY-G.y)<3&&!G.go)return true;if(!G.go){G.go=1;checkpoint(G.snap)}let I=G.I,a=mvFlat([G.x,G.y],I),b=mvFlat([ev.clientX,ev.clientY],I);if(!a||!b)return true;let u=[b[0]-a[0],b[1]-a[1]],mv=I.ax===2?V(u[0],u[1],0):I.ax===0?V(0,u[1],u[0]):V(u[0],0,u[1]),c=mvHandles[G.i],P=G.g.map((v,i)=>{let k=Math.exp(-((i-c)**2)/9),w=v.clone().addScaledVector(mv,k),l=w.length();if(!I.body&&l>.95)w.multiplyScalar(.95/l);return w});W.g.p=P.flatMap(v=>v.toArray().map(x=>+x.toFixed(3)));delete W.g.r;e.dirty=true;d.q=powSet()[e.pslot];d.hold=c/(MVN-1);return true}return false}
function mvUp(ev,cancel){let e=ed,d=e?.mvd;if(!d||ev.pointerId!==d.id)return false;d.id=null;if(d.raw){let r=d.raw;d.raw=null;if(!cancel){if(r.length<3||mvEven(r,9).l<14){/* a tap on another part means that part */let h=pinNear(r[0][0],r[0][1]);if(h&&!mvWhole()){pinSet(e.pslot,h.n,h.p);e.prev=null;stageEnd(true);mvChanged()}}else mvTake(r)}return true}if(d.grab){let go=d.grab.go;d.grab=null;d.hold=null;if(go)mvChanged();else mvPlay();return true}return false}
const mvHandles=[0,3,7,10,13];
/* ---------- every frame: the line, its dots, and the spot that travels along it ---------- */
function mvTick(dt){let e=ed,d=e?.mvd,s=$('mvS');if(!mvOn()){s?.remove();if(d&&e.mode!==6)e.mvd=null;return}
 if(d.cam){let c=d.cam;c.t+=dt;let f=smooth(min(1,c.t/.3));e.yaw=mix(c.f[0],c.to[0],f);e.pitch=mix(c.f[1],c.to[1],f);e.span=mix(c.f[2],c.to[2],f);e.target=c.f[3].clone().lerp(c.to[3],f);studioCamera();if(c.t>=.3)d.cam=null}
 if(!s){s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.id='mvS';s.innerHTML='<defs><marker id="mvA" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.200" markerHeight="4.200" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ff5a2b"/></marker></defs><path class="a"/><path class="b" marker-end="url(#mvA)"/><g></g><circle class="t" r="6"/><path class="r"/>';document.body.append(s)}
 let D=l=>l.length?'M'+l.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L'):'',[pa,pb]=s.querySelectorAll('path.a,path.b'),pr=s.querySelector('.r'),G=s.querySelector('g'),t=s.querySelector('.t');pr.setAttribute('d',d.raw?D(d.raw):'');
 let q=d.q??=powSet()[e.pslot],g=q?.ids.mv,n=g&&e.model.nodes[q.ids.pin.w];if(!n||d.raw){pa.setAttribute('d','');pb.setAttribute('d','');G.innerHTML='';t.style.display='none';d.dots=null}
 else{let m=e.model,L=mvChain(m,n),inv=m.root.matrixWorld,R=mvNow(m,n,q.ids.pin.p,L),S=L.length&&!g.b?R.J[0]:m.dims.center,len=L.length&&!g.b?R.len:m.dims.total,P=mvPts(g),W=[];for(let i=0;i<=39;i++){let v=screen(mvAt(P,i/39).multiplyScalar(len).add(S).applyMatrix4(inv));W.push([v.x,v.y])}let l=D(W);pa.setAttribute('d',l);pb.setAttribute('d',l);d.dots=mvHandles.map(i=>{let v=screen(P[i].clone().multiplyScalar(len).add(S).applyMatrix4(inv));return {x:v.x,y:v.y}});G.innerHTML=d.dots.map((v,i)=>`<circle cx="${v.x.toFixed(1)}" cy="${v.y.toFixed(1)}" r="${d.grab?.i===i?10:i?6.500:8}" class="${i?'':'s'}"/>`).join('');
  let a=e.prev;if(a&&!d.grab){let u=a.t/a.T,[w0,w1]=mvTimes(g.n&&q.ids.pin.t)[0],on=u>w0&&u<w1,v=on?screen(mvAt(P,mvEase((u-w0)/(w1-w0))).multiplyScalar(len).add(S).applyMatrix4(inv)):null;t.style.display=on?'':'none';if(v){t.setAttribute('cx',v.x);t.setAttribute('cy',v.y)}}else t.style.display='none';
  if(!a&&!d.grab&&!d.id&&(d.wait+=dt)>.55){d.wait=0;mvPlay()}}}
/* ---------- the panel ---------- */
function mvPanel(){let e=ed,d=e.mvd,m=e.model,q=powSet()[e.pslot],W=mvRec(),g=q?.ids.mv,n=m.nodes[q?.ids.pin?.w],slot=atkSlots.find(z=>z[0]===e.pslot)?.[1]||'Strike',top=`<div class="mvTop"><b>Draw how it moves</b><small>${slot}</small></div>`;
 if(d.ask||!n)return `${top}<div class="mvAsk"><span>1</span><p><b>Tap the part that should move.</b> The front paw, a fist, the tip of the tail. Any part works.</p></div>${btn('mvStop','Never mind','','btn wide')}`;
 let two=!mvWhole()&&pinTwin(m,n),body=mvWhole()||!mvChain(m,n).length,nm=body?'Whole body':q.g.cl==='leg'&&(m.mo?.rows.length||0)>1?q.g.label:useName(m,n),r=g&&q.mv,K=r&&mvKinds[r.k],who=!q.ids.pin.t?0:g?.n?2:1;
 return `${top}<div class="mvPart">${I('target',18)}<b>${esc(nm)}</b>${mvChain(m,n).length?btn('mvAll',body?'Only this part':'Whole body','','chip '+(body?'on':'')):'<small>Tap a limb to move only that</small>'}</div>${seg('mvView',mvViews,d.view)}
 ${g?`<div class="mvSay"><span><b>${mvName(q)}.</b> ${q.A.mp?'The power goes off halfway.':K[1]}</span>${btn('mvTurn','Other way','flip','chip')}</div>
 ${seg('mvV',[[0,'Slow, strong'],[1,'Normal'],[2,'Fast']],g.v??1)}${two?`${seg('mvW',[[0,'This one'],[1,'Both'],[2,'In turn']],who)}`:''}
 <div class="row pwGo">${btn('mvTry','Try it out','play')}${btn('mvKeep','Keep it','ok','main')}</div>${btn('mvOff','Use a ready-made move','','btn plain wide')}`
 :`<div class="mvAsk"><span>2</span><p><b>Draw the motion with one line.</b> Start where the swing starts. For an uppercut, draw from low to high.</p></div>${btn('mvStop','Never mind','','btn wide')}`}`}
function mvPlain(W){let e=ed,g=powSet()[e.pslot]?.g;delete W.g;if(W.o==='draw')W.o=actsFor(g?.cl||'arm').find(o=>!ACTS[o].mp&&fitsBody(measure(e.model),g,o))||'butt';e.dirty=true;e.pinM=null}
function mvAct(a,k){let e=ed;if(!e||!a.startsWith('mv')||a==='mview')return false;let W=mvRec();switch(a){
 case 'mvGo':mvOpen();return true;case 'mvStop':mvClose(0);return true;case 'mvKeep':mvClose(1);toast('Saved. It moves your way now.',1800);return true;case 'mvView':mvLook(k);studioUI();return true;
 case 'mvV':if(W?.g){checkpoint();W.g.v=+k;mvChanged()}return true;
 case 'mvW':if(W?.g){checkpoint();if(+k)W.t=1;else delete W.t;if(+k===2)W.g.n=1;else delete W.g.n;delete W.g.r;mvChanged()}return true;
 case 'mvAll':{let on=mvWhole();e.mvd.all=on?0:1;if(W?.g){checkpoint();mvPlain(W)}mvLook(on?'front':'side');mvChanged();return true}
 case 'mvTurn':if(W?.g){checkpoint();let P=mvPts(W.g).reverse();W.g.p=P.flatMap(v=>v.toArray());delete W.g.r;mvChanged()}return true;
 case 'mvOff':if(W){checkpoint();mvPlain(W);mvClose(1);let z=powSet()[e.pslot];if(z)playAct(z)}return true;
 case 'mvTry':tryOut();return true}return false}

/* ================================================================
   TRY IT OUT · the real fight, with straw foes, and one tap back
   ================================================================ */
let tryOn=null;
function tryOut(){let e=ed;if(!e?.parts.length)return;let keep={};for(let k of ['h','parts','from','sel','undo','redo','dirty','mirror','axis','anchor','mode','mview','pslot','ask','col','askP','lastPic','yaw','pitch'])keep[k]=e[k];if(e.mvd)keep.mv={snap:e.mvd.snap,view:e.mvd.view};let h=copy({...e.h,parts:e.parts});h.id='tryout';h.name=h.name||'Your character';h.lv=max(h.lv||1,openAt[e.pslot]||1);if(natureNow()!==h.aff)h.aff=natureNow();h.an=-1;
 tryOn={e:keep,h,s:e.pslot};let t=tryOn;close(true);gameStart(0,false,true);tryOn=t;let r=run;r.tryM=1;if(r.ally){r.ally.m.root.removeFromParent();r.ally.sh.visible=false;r.ally=null}for(let q of r.enemies){q.x=0;q.z=-.8}for(let [x,z] of [[-2.300,-2.200],[2.400,-2]])spawn(x,z,0,false,true);for(let q of r.enemies)q.g.position.set(q.x,.02,q.z);r.p.z=3.2;r.cam.z=3.2;r.hint=0;$('playHint').style.display='none';let b=document.createElement('div');b.id='tryBar';b.innerHTML=btn('tryBack','Back to building','back','main');ui.append(b);tryPad()}
const tryBtn={s:'attack',s2:'attack',s3:'attack',a:'pa',b:'pb',m:'cast'};
function tryPad(){let b=$('act-'+tryBtn[tryOn.s]);b?.classList.add('tryMe');hint(tryOn.s==='s2'?'Strike twice to see it.':tryOn.s==='s3'?'Strike three times to see it.':'Press the glowing button.',3)}
function tryRun(dt){let r=run;if(!r?.tryM)return;r.p.mp=r.s.mp;r.p.st=max(r.p.st,r.s.sta*.6);for(let e of r.enemies){e.hp=e.max;if(!e.jug){let h=e.home??=[e.x,e.z],k=1-Math.exp(-dt*1.6);if(!(e.stun>0)){e.x=mix(e.x,h[0],k);e.z=mix(e.z,h[1],k)}}}}
function tryBack(){let t=tryOn;if(!t)return;tryOn=null;paused=false;let k=t.e;studio(k.h,k.from);let mv=k.mv;delete k.mv;Object.assign(ed,k);ed.h=k.h;rebuild();studioUI();fit();if(mv){ed.mvd={y0:ed.yaw,p0:ed.pitch,s0:ed.span,t0:ed.target.clone(),snap:mv.snap,wait:0,view:mv.view};studioUI();mvLook(mv.view)}}
