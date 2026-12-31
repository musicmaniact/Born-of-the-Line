/* ================================================================
   044 · THE ORDINARY FOES · a second attack for every one of them,
   a body that shows what is coming, and manners when you hit them
   ================================================================ */
const fKey=o=>o.cr||'w'+o.type%5;
/* marks belong to the move, so a foe that is interrupted takes them back */
const fHard=()=>1+min(.4,(run?.id||0)*.012);
function fMk(o,m,v){let q=gMark(o,v);q.f*=fHard();(m.L??=[]).push(q);return q}
function mvsOff(o){let m=o.mvs;o.mvs=null;if(!m)return;for(let q of m.L||[])if(!q.done&&q.t>0){q.done=1;dispose(q.g)}foeMoves[m.k].end?.(o,m);if(m.g){dispose(m.g);m.g=null}o.under=0;if(!(o.hopv>0))o.up=0}
function fDash(o,m,t0,L,sp,R,f,dt,push=0){let T1=t0+L/sp;if(m.t<t0||m.p>=T1)return false;if(m.p<t0)m.seen=new Set;stepTo(o,o.yaw,sp*min(dt,T1-m.p));o.v=1;if(rnd()<.6)vfDust(1,o.x,o.z,.35);for(let q of foesOf('e'))if(!m.seen.has(q)&&dst(q,o)<R){m.seen.add(q);woundTarget(q,o.atk*f*fHard(),o);if(push&&!(q===run.p&&run.guarding))shove(q,o.yaw,push)}return true}
/* a jump from here to there that lands exactly when its mark does */
function fHop(o,m,a,b,x,z,h){if(past(m,a)){m.hx=o.x;m.hz=o.z}if(m.t<a||m.hx===undefined||m.p>=b)return;let f=clamp((m.t-a)/(b-a),0,1);o.x=mix(m.hx,x,f);o.z=mix(m.hz,z,f);o.up=h*4*f*(1-f)/(o.scale||1);if(f>=1){o.up=0;vfDust(5,o.x,o.z,.8,.6);sfx('thud',o.x)}}
const fIn=(x,z)=>({x:inX(x),z:inZ(z)}),fTo=(o,p,L)=>{let d=dst(o,p),k=min(1,L/max(.01,d));return fIn(o.x+(p.x-o.x)*k,o.z+(p.z-o.z)*k)},fPush=(o,R,d)=>{for(let q of foesOf('e'))if(dst(q,o)<R&&!(q===run.p&&run.guarding))shove(q,az(o,q),d)},fRing=(o,r,i=0)=>{vfRing(o.x,o.z,r,VE[i]||VE[0],.4);run.camShake=max(run.camShake,.12)};
const foeMoves={
 /* ---------- the five wardens ---------- */
 w0:{T:1.45,R:[1.7,4.4],H:.7,ps:'head',s(o,m,dt,p){if(past(m,0)){o.yaw=az(o,p);fMk(o,m,{x:o.x,z:o.z,len:4.4,w:1.35,yaw:o.yaw,T:.7,f:0,quiet:1})}if(past(m,.7))sfx('swing',o.x);fDash(o,m,.7,3.9,14,1.25,1.1,dt,1.7)}},
 w1:{T:2.05,R:[0,3.5],H:.62,rep:.76,ps:'raise',s(o,m,dt,p){for(let i=0;i<2;i++){let a=i*.76;if(past(m,a)){o.yaw=az(o,p);let v=at(o,1.45,o.yaw);fMk(o,m,{...fIn(v.x,v.z),rad:1.55+i*.2,T:.62,f:.9,fn:()=>{fRing(o,2);sfx('thud',o.x)}})}if(m.t>a+.3&&m.t<a+.62)stepTo(o,o.yaw,dt*1.6)}}},
 w2:{T:1.9,R:[2,7.5],H:.5,ps:'squat',s(o,m,dt,p){if(past(m,.2)){m.q=fIn(p.x,p.z);fMk(o,m,{...m.q,rad:1.65,T:1.0,f:1,fn:()=>fRing(o,2.2)});sfx('flap',o.x)}if(m.q){o.yaw=az(o,p);fHop(o,m,.3,1.2,m.q.x,m.q.z,2.7)}}},
 w3:{T:1.5,R:[2.2,7.6],H:.55,ps:'raise',s(o,m,dt,p){if(past(m,0)){o.yaw=az(o,p);for(let i=0;i<5;i++){let v=at(o,1.5+i*1.35,o.yaw);if(abs(v.x)>world.w||abs(v.z)>world.l)continue;fMk(o,m,{x:v.x,z:v.z,rad:.95,T:.62+i*.13,f:.85,col:'#ffb347',fn:()=>{vfFlames(3,v.x,vfG(v.x,v.z)+.2,v.z,.3,VE[0],{s:.45,up:4,l:.4});if(!i)sfx('launch',v.x)}})}}}},
 w4:{T:1.5,R:[0,2.9],H:.66,ps:'spin',s(o,m,dt,p){if(past(m,0))fMk(o,m,{x:o.x,z:o.z,rad:2.35,T:.66,f:.9,fn:()=>{fRing(o,2.6);sfx('swing',o.x);fPush(o,2.5,1.5)}})}},
 /* ---------- meadow ---------- */
 bumble:{T:1.7,R:[0,3.3],H:.85,ps:'shake',s(o,m,dt,p){if(past(m,0))fMk(o,m,{x:o.x,z:o.z,rad:2.55,T:.85,f:.9,fn:()=>{sfx('metal',o.x);fRing(o,3);vfRing(o.x,o.z,2,VE[6],.55);fPush(o,2.6,1.1)}});if(m.t<.8&&(m.c=(m.c||0)-dt)<=0){m.c=.2;vfRing(o.x,o.z,.8+m.t,VE[6],.25)}}},
 sheep:{T:2.35,R:[2.2,6.5],H:.2,rep:.66,ps:'squat',s(o,m,dt,p){for(let i=0;i<3;i++){let a=.1+i*.66;if(past(m,a)){m.q=fTo(o,p,2.5);o.yaw=az(o,p);fMk(o,m,{...m.q,rad:1.3,T:.56,f:.75})}if(m.q&&m.t>=a)fHop(o,m,a+.12,a+.56,m.q.x,m.q.z,1.25)}}},
 /* ---------- wood ---------- */
 moth:{T:2.3,R:[0,7.5],H:.4,ps:'shake',s(o,m,dt,p){if(past(m,0)){m.a=az(p,o);m.d=o.seed%2>1?1:-1;m.r=clamp(dst(o,p),2.4,4)}m.a+=m.d*dt*2.7;let q=fIn(p.x+sin(m.a)*m.r,p.z+cos(m.a)*m.r),k=1-Math.exp(-dt*7);if(m.t<1.9){o.x=mix(o.x,q.x,k);o.z=mix(o.z,q.z,k);o.yaw=m.a+m.d*PI/2;o.v=1}for(let i=0;i<4;i++)if(past(m,.25+i*.38)){let v=fIn(p.x+sin(m.a)*(i%2?1.5:.2),p.z+cos(m.a)*(i%2?1.5:.2));fMk(o,m,{...v,rad:1.15,T:.9,f:.7,col:'#ffe373',fn:()=>spark(v.x,.3,v.z,'#ffe373',5)});beamFx(V(o.x,1.3,o.z),V(v.x,.2,v.z),'#ffe373',.03,.25)}}},
 rootling:{T:1.55,R:[1.7,7],H:.55,ps:'raise',s(o,m,dt,p){if(past(m,0)){o.yaw=az(o,p);for(let i=0;i<5;i++){let v=at(o,1.3+i*1.25,o.yaw);if(abs(v.x)>world.w||abs(v.z)>world.l)continue;fMk(o,m,{x:v.x,z:v.z,rad:.9,T:.58+i*.11,f:.85,col:'#8a5a3c',fn:()=>{gSpike(v.x,v.z);if(!i)sfx('rev',v.x)}})}}}},
 /* ---------- water ---------- */
 crab:{T:1.6,R:[1.4,5.5],H:1.0,w0:.45,ps:'raise',s(o,m,dt,p){if(past(m,0)){let a=az(p,o),s=o.seed%2>1?1:-1;m.q=fIn(p.x+sin(a+s*1.35)*1.55,p.z+cos(a+s*1.35)*1.55);m.hx=o.x;m.hz=o.z}if(m.t<.48){let f=smooth(m.t/.48);o.yaw=az(o,p);o.x=mix(m.hx,m.q.x,f);o.z=mix(m.hz,m.q.z,f);o.v=1;if(rnd()<.5)vfDust(1,o.x,o.z,.35)}if(past(m,.5)){o.yaw=az(o,p);fMk(o,m,{x:o.x,z:o.z,rad:1.75,T:.5,f:.95,fn:()=>sfx('swing',o.x)})}}},
 frog:{T:1.45,R:[1.9,5.9],H:.72,ps:'stretch',s(o,m,dt,p){if(past(m,0)){o.yaw=az(o,p);fMk(o,m,{x:o.x,z:o.z,len:6,w:.8,yaw:o.yaw,T:.72,f:.6,col:'#ff8aa8',fn:n=>{m.go=.30;m.LL=n?clamp(dst(o,run.p)-.5,1,6):6;sfx('launch',o.x);if(n&&!run.guarding){let d=dst(o,run.p);if(d>1.8)shove(run.p,az(run.p,o),min(3.4,d-1.5));floatAt(run.p,'Slurp!','#ffb3c6',2.2,18)}}})}
  if(m.go>0){m.go-=dt;let L=m.LL*sin(PI*clamp(1-m.go/.30,0,1));if(!m.g){m.g=grp(sc);obj(m.g,unitCylinder,'#ff6f91',0,0,.5,.09,1,.09).rotation.x=PI/2;obj(m.g,unitSphere,'#ff8aa8',0,0,1,.17,.17,.05)}m.g.position.set(o.x+sin(o.yaw)*.4,.75,o.z+cos(o.yaw)*.4);m.g.rotation.y=o.yaw;m.g.scale.set(1,1,max(.05,L));if(m.go<=0){dispose(m.g);m.g=null}}}},
 /* ---------- wind ---------- */
 kite:{T:2.35,R:[2,8.5],H:.62,rep:1.12,ps:'bank',s(o,m,dt,p){for(let i=0;i<2;i++){let a=i*1.12;if(past(m,a)){o.yaw=az(o,p);fMk(o,m,{x:o.x,z:o.z,len:8,w:1.45,yaw:o.yaw,T:.62,f:0,quiet:1})}if(past(m,a+.62))sfx('flap',o.x);fDash(o,m,a+.62,7.4,17,1.2,.8,dt)}}},
 puffer:{T:1.45,R:[0,3.6],H:1.0,ps:'puff',s(o,m,dt,p){if(past(m,0))fMk(o,m,{x:o.x,z:o.z,rad:3,T:1.0,f:.85,col:'#ffffff',fn:()=>{fRing(o,3.4,3);sfx('flap',o.x);sfx('boom',o.x);fPush(o,3.1,2.8);o.dizzy=1.5;floatAt(o,'Out of puff','#d7e6ff',2.3,15)}})}},
 /* ---------- fire ---------- */
 slug:{T:1.6,R:[2,8],H:.5,ps:'stretch',s(o,m,dt,p){if(past(m,0))o.yaw=az(o,p);for(let i=0;i<2;i++)if(past(m,.4+i*.3)){let v=fIn(p.x+(p.mvx||0)*.7*i,p.z+(p.mvz||0)*.7*i);sfx('launch',o.x);fMk(o,m,{...v,rad:1.35,T:.95,f:.85,drop:'fire',col:'#ff8a2b',fn:()=>wildTemp('ember',v.x,v.z,.9,4)})}}},
 kiln:{T:1.75,R:[1.9,7],H:.6,ps:'shake',s(o,m,dt,p){if(past(m,0))o.yaw=az(o,p);for(let i=0;i<4;i++)if(past(m,.45+i*.12)){let a=m.R+i*2.1,d=i?1.5:0,v=fIn(p.x+cos(a)*d,p.z+sin(a)*d);sfx('launch',o.x);vfSparks(6,o.x,1.4,o.z,5,VE[0]);fMk(o,m,{...v,rad:1.1,T:.95+i*.06,f:.75,drop:'fire',col:'#ff8a2b'})}}},
 /* ---------- machines ---------- */
 cog:{T:1.75,R:[2,6.8],H:.35,ps:'squat',s(o,m,dt,p){o.rollv=14;if(past(m,.1)){m.q=fIn(p.x,p.z);o.yaw=az(o,p);fMk(o,m,{...m.q,rad:1.6,T:.95,f:1,fn:()=>{sfx('metal',o.x);fRing(o,2.2);for(let j=0;j<4;j++)critterBolt(o,o.yaw+PI/4+j*PI/2,.5,'#ffd98a',4.4)}});sfx('rev',o.x)}if(m.q)fHop(o,m,.35,1.05,m.q.x,m.q.z,2.1)},end(o){o.rollv=0}},
 jack:{T:1.5,R:[0,5.6],H:.62,ps:'stretch',s(o,m,dt,p){o.shut=0;if(past(m,0)){o.yaw=az(o,p);fMk(o,m,{x:o.x,z:o.z,len:5.6,w:1.25,yaw:o.yaw,T:.62,f:1,fn:n=>{m.go=.42;m.LL=n?clamp(dst(o,run.p)-.9,.8,5):5;sfx('launch',o.x);if(n&&!run.guarding)shove(run.p,o.yaw,2.8)}})}
  if(m.go>0){m.go-=dt;let L=.4+m.LL*sin(PI*clamp(1-m.go/.42,0,1));if(!m.g){m.g=grp(sc);m.gl=grp(m.g);obj(m.gl,unitSphere,'#e4483f',0,0,0,.56,.50,.58,true);obj(m.gl,unitSphere,'#e4483f',.40,.10,-.06,.22,.20,.25,true);obj(m.gl,unitCylinder,'#fff6df',0,0,-.52,.34,.26,.34).rotation.x=PI/2;m.sp=[];for(let i=0;i<9;i++){let r=mesh(m.g,ringTor('jkspr',.24,.055),flat('#7c8aa3'));r.raycast=()=>{};m.sp.push(r)}}m.g.position.set(o.x,1.0,o.z);m.g.rotation.y=o.yaw;m.gl.position.z=L;m.sp.forEach((r,i)=>r.position.z=.2+(L-.6)*(i+.5)/9);if(m.go<=0){dispose(m.g);m.g=null}}},end(o){o.open=1.3}},
 /* ---------- carnival ---------- */
 mask:{T:2.5,R:[0,7.5],H:1.75,w0:1.0,ps:'raise',s(o,m,dt,p){if(past(m,.05)){burst(o.x,o.z,'#c9a8ff',1.4,.35);sfx('swing',o.x);o.under=1;let n=Math.floor(m.R*7)%3;for(let i=0;i<3;i++){let a=m.R+i*TAU/3,v=fIn(p.x+sin(a)*1.35,p.z+cos(a)*1.35),k=(i+n)%3;fMk(o,m,{...v,rad:1.4,T:.85+k*.45,f:.85,col:'#c9a8ff',fn:()=>{sfx('swing',v.x);burst(v.x,v.z,'#c9a8ff',1.3,.3)}});if(k===2)m.q=v}}if(past(m,1.0)&&m.q){o.under=0;o.x=m.q.x;o.z=m.q.z;o.yaw=az(o,p);burst(o.x,o.z,'#c9a8ff',1.3,.3)}},end(o){o.under=0}},
 dancer:{T:2.4,R:[1.9,7.5],H:.65,rep:1.15,ps:'spin',s(o,m,dt,p){for(let i=0;i<2;i++){let a=i*1.15;if(past(m,a)){o.yaw=az(o,p);fMk(o,m,{x:o.x,z:o.z,len:5.6,w:1.7,yaw:o.yaw,T:.65,f:0,quiet:1,col:'#ff9dbb'})}fDash(o,m,a+.65,5.2,12,1.3,.8,dt)}if(past(m,2.15))for(let j=0;j<4;j++)critterBolt(o,o.yaw+PI/4+j*PI/2,.45,'#ff9dbb',4.2)}},
 /* ---------- frost ---------- */
 hare:{T:2.15,R:[2.4,8.5],H:.2,rep:.36,ps:'squat',s(o,m,dt,p){for(let i=0;i<3;i++){let a=.08+i*.34;if(past(m,a)){let t=az(o,p)+(i%2?-.7:.7),d=min(2.3,dst(o,p)*.5);m.q=fIn(o.x+sin(t)*d,o.z+cos(t)*d);o.yaw=t}if(m.q&&m.t>=a)fHop(o,m,a,a+.3,m.q.x,m.q.z,.75);if(past(m,a+.3))wildTemp('ice',o.x,o.z,1,3.5)}if(past(m,1.12)){o.yaw=az(o,p);m.z=fIn(p.x,p.z);fMk(o,m,{...m.z,rad:1.6,T:.66,f:1,col:'#bdefff',fn:()=>{fRing(o,2.2,2);wildTemp('ice',m.z.x,m.z.z,1.5,5)}})}if(m.z)fHop(o,m,1.36,1.78,m.z.x,m.z.z,1.5)}},
 tome:{T:1.75,R:[1.9,7.6],H:1.0,ps:'raise',s(o,m,dt,p){if(past(m,0)){m.hx=o.x;m.hz=o.z}if(m.t<.5){m.q=fIn(p.x,p.z);o.yaw=az(o,p)}if(past(m,.5))fMk(o,m,{...m.q,rad:1.6,T:.55,f:1.1,col:'#fff2cf',fn:()=>{sfx('thud',o.x);fRing(o,2.2);for(let i=0;i<8;i++)spark(o.x+rnd(1.4)-.7,.4,o.z+rnd(1.4)-.7,'#fffaf0',1);o.dizzy=.95}});let f=smooth(clamp(m.t/.8,0,1));o.x=mix(m.hx,m.q.x,f);o.z=mix(m.hz,m.q.z,f);o.up=m.t<.85?1.5*f:m.t<1.06?1.5*(1-(m.t-.85)/.2)-.5:-.35}},
 /* ---------- the unfinished city ---------- */
 smudge:{T:2.15,R:[1.9,8],H:1.55,w0:0,ps:'flat',s(o,m,dt,p){if(m.t<1){o.yaw=az(o,p);let d=dst(o,p);if(d>.3)stepTo(o,o.yaw,min(d,dt*(o.half?6.4:5.6)));o.v=1;if(rnd()<.4)spark(o.x,.08,o.z,'#2a2350',1)}if(past(m,1.0))fMk(o,m,{x:o.x,z:o.z,rad:1.75,T:.55,f:1,col:'#4a3f7a',fn:()=>{fRing(o,2.3);sfx('splash',o.x)}})}},
 outline:{T:1.75,R:[1.9,7.8],H:1.2,w0:.7,ps:'stretch',s(o,m,dt,p){o.near=m.t>.7;if(past(m,.02)){m.hx=o.x;m.hz=o.z;let a=(p.yaw||0)+PI+(o.seed%1-.5);m.q=fIn(p.x+sin(a)*2.3,p.z+cos(a)*2.3);floatAt(o,'…','#c9b8ff',2,16)}if(m.t<.68&&m.q){let f=smooth(m.t/.68);o.x=mix(m.hx,m.q.x,f);o.z=mix(m.hz,m.q.z,f);o.yaw=az(o,p)}if(past(m,.7)){o.yaw=az(o,p);fMk(o,m,{x:o.x,z:o.z,len:4,w:1.3,yaw:o.yaw,T:.52,f:0,quiet:1,col:'#c9b8ff'});sfx('click',o.x)}fDash(o,m,1.22,3.4,14,1.2,1,dt)}},
 /* ---------- the edge ---------- */
 eraser:{T:2.45,R:[0,4.6],H:.58,rep:.62,ps:'rub',s(o,m,dt,p){if(past(m,0))m.y0=az(o,p);for(let i=0;i<3;i++)if(past(m,i*.62)){let y=m.y0+[-.5,.5,0][i];o.yaw=y;fMk(o,m,{x:o.x,z:o.z,len:4.4,w:1.55,yaw:y,T:.58,f:.8,col:'#ffd0d8',fn:()=>{sfx('swing',o.x);for(let k=1;k<5;k++)spark(o.x+sin(y)*k,.3,o.z+cos(y)*k,'#ffc2cf',2)}})}}},
 scribble:{T:1.7,R:[1.2,6.8],H:.8,ps:'shake',s(o,m,dt,p){if(past(m,0)){o.yaw=az(o,p);for(let i=0;i<3;i++){let a=m.R+i*PI/3;fMk(o,m,{x:p.x-sin(a)*2.7,z:p.z-cos(a)*2.7,len:5.4,w:.72,yaw:a,T:.78+i*.14,f:.75,col:'#22365a',fn:()=>sfx('click',o.x)})}}}},
 /* ---------- specialists ---------- */
 wall:{T:1.7,R:[3.1,7.4],H:.85,ps:'none',ok:o=>shielded(o),s(o,m,dt,p){if(past(m,0)){o.yaw=az(o,p);floatAt(o,'Make way!','#ffe48a',2.6,17);fMk(o,m,{x:o.x,z:o.z,len:6.4,w:1.9,yaw:o.yaw,T:.85,f:0,quiet:1})}if(past(m,.85))sfx('swing',o.x);if(fDash(o,m,.85,5.7,12.5,1.5,1.05,dt,2.4))m.ran=1;else if(m.ran===1){m.ran=2;o.low=1.3}}},
 mend:{T:1.5,R:[1.9,6.4],H:.75,ps:'stretch',ok:o=>!!o.lone||run.R()<.35,s(o,m,dt,p){if(past(m,0)){o.yaw=az(o,p);for(let s of [-.8,.8]){let a=o.yaw+s;fMk(o,m,{x:p.x-sin(a)*2.1,z:p.z-cos(a)*2.1,len:4.2,w:.7,yaw:a,T:.75,f:.6,col:'#58e59a',fn:()=>{sfx('swing',o.x);beamFx(V(p.x-sin(a)*2,.5,p.z-cos(a)*2),V(p.x+sin(a)*2,.5,p.z+cos(a)*2),'#8dffb8',.05,.2)}})}}}},
 reel:{T:1.85,R:[0,3.6],H:.95,ps:'spin',s(o,m,dt,p){if(past(m,0)){(m.L??=[]).push(gDonut(o,o.x,o.z,1.3,3.5,.95));floatAt(o,'Hook around!','#e9f3ff',2.4,15);run.steps.push({t:.95,do:()=>o.hp>0&&m.t>.8&&sfx('swing',o.x)})}}}};
foeMoves.reel.s0=1;
/* ---------- choosing and running ---------- */
function fMoveGo(o,k){let r=run,M=foeMoves[k];o.next2=0;o.last2=1;o.n++;o.wait=0;clearWarn(o);o.mvs={k,t:0,p:-1,T:M.T,R:r.R()*TAU,first:1};o.up=o.up||0;o.hopv=0;if(rnd()<.3)foeVoice(o,'yell',.14,.2);if(SNDMAP[k]?.go)sfx(SNDMAP[k].go,o.x)}
function foeMore(o,dt,p,d){let r=run,b=o.hopB;if(o.dummy||o.limb||o.fake)return false;
 if(b){b.t+=dt;let f=clamp(b.t/b.T,0,1);o.x=mix(b.x0,b.x1,smooth(f));o.z=mix(b.z0,b.z1,smooth(f));o.up=b.h*4*f*(1-f)/(o.scale||1);o.yaw=az(o,p);o.under=b.dig&&f<.95?1:0;o.v=0;if(f>=1){o.hopB=null;o.up=0;o.under=0;vfDust(5,o.x,o.z,.8,.6);if(b.dig)burst(o.x,o.z,'#9c6a45',1.2,.35);o.cd=.28}return true}
 if(!o.cr&&o.dizzy>0){o.dizzy-=dt;return true}
 let m=o.mvs;if(m){let M=foeMoves[m.k];m.p=m.t;if(m.first){m.p=-1;m.first=0}else m.t+=dt;o.v=0;inCtx(m.k,()=>M.s(o,m,dt,p));if(o.mvs===m&&m.t>=m.T){mvsOff(o);let c=o.cr?critters[o.cr].cd:1.7;o.cd=(c*.7+r.R()*.7)*(o.slow?1.4:1)}return true}
 if(!o.alert||o.cd||o.wait>0||o.rush>0||o.roll>0||o.leap||o.dizzy>0||o.under>0||o.up>.05||o.hold||o.scare>0||o.sew)return false;
 if(r.id<1&&(r.stage.trek?.k||0)<2||r.training)return false;let k=o.force||fKey(o),M=foeMoves[k];if(!M)return false;if(o.rl!==o.n){o.rl=o.n;o.want=o.force||o.next2||r.R()<(o.last2?.28:.62);if(o.want&&M.ok&&!M.ok(o))o.want=0}
 if(!o.want||d<M.R[0]||d>M.R[1]){if(o.want===0||!o.want)o.last2=0;return false}
 fMoveGo(o,k);return foeMore(o,dt,p,d)}
/* ---------- hit it, and it shows where the blow came from ---------- */
function foeStruck(e,d,stun,dot,from=run.p){if(dot||e.gk||e.dupe||e.limb||e.prop||e.dummy)return;let r=run,a=dst(from,e)>.05?az(from,e):from.yaw||0;e.flin={a,k:clamp(.16+d/max(1,e.max)*1.5+(stun>.48?.22:0),.16,.62),t:0};
 /* the fourth quick blow in a row: it breaks away, and comes back with something else */
 let t=r.time;e.cmb=t-(e.cmA||-9)<1.15?(e.cmb||0)+1:1;e.cmA=t;if(e.cmb<4||r.id<1||e.hp<=0||e.boss||e.rival||e.jug||e.lob||e.held||e.mvs||e.hold||e.half||e.born||t-(e.brk??-9)<5||['wall','toss'].includes(e.cr)||r.sgn||r.fsh||r.training||(e.toss||0)>.05)return;
 e.brk=t;e.cmb=0;if(e.cr==='jack'){e.stun=0;e.open=0;e.shut=1;e.cd=min(e.cd,.5);e.next2=1;floatAt(e,'Shut!','#d7e6ff',1.8,15);return}let q=null;for(let i=0;i<7&&!q;i++){let b=a+[0,.6,-.6,1.2,-1.2,1.8,-1.8][i],x=e.x+sin(b)*2.8,z=e.z+cos(b)*2.8;if(abs(x)<world.w-.6&&abs(z)<world.l-.6&&!(r.land&&(wallAt(e,x,z,0,e.x,e.z)||edgeAt(x,z))))q={x,z}}if(!q)return;
 clearWarn(e);e.wait=0;e.rush=0;e.stun=0;e.dizzy=0;let dig=critters[e.cr]?.mv==='burrow'||e.cr==='smudge',bl=e.cr==='mask';if(bl){burst(e.x,e.z,'#c9a8ff',1.2,.3)}e.hopB={t:0,T:bl?.16:.32,x0:e.x,z0:e.z,x1:q.x,z1:q.z,h:dig||bl?0:.8,dig:dig||bl};e.next2=1;sfx('swing',e.x);if(rnd()<.6)foeVoice(e,'hey',.14,.18)}
/* ---------- they are not alone in there ---------- */
function foeCheer(by){let r=run,t=r.time;if(t-(r.chr??-9)<3.2||r.guard||r.giant||r.training||!by)return;let n=0;for(let e of r.enemies){if(n>1)break;if(e===by||e.prop||e.limb||e.gk||e.hp<=0||!e.alert||e.mvs||e.wait>0||e.rush>0||e.under>0||e.jug||e.stun>0||e.dizzy>0||dst(e,r.p)>9)continue;e.joy=.85;n++}if(n){r.chr=t;foeVoice(by,'glad',.13,.2)}}
function foeGasp(o){let r=run,n=0;for(let e of r.enemies){if(n>1)break;if(e===o||e.prop||e.limb||e.gk||e.hp<=0||e.mvs||e.wait>0||e.jug||e.held||dst(e,o)>4.2)continue;e.gasp=.55;e.cd=max(e.cd||0,.35);n++}}
/* ---------- the body says it first ---------- */
const psOf={dive:'nose',ram:'head',sweep:'bank',roll:'lean',dust:'shake',pop:'squat',pounce:'squat',slam:'raise',pinch:'raise',gust:'puff',petals:'spin',bolt:'stretch',bubble:'puff',fan:'stretch',poke:'stretch',boomer:'raise',0:'raise',1:'stretch',2:'head',3:'raise'};
function foeWind(o){let m=o.mvs;if(!m)return o.wait>0?1-o.wait/o.wind:0;let M=foeMoves[m.k],u=M.rep?m.t%M.rep:m.t,a=M.w0||0;return u<M.H&&u>a?clamp((u-a)/max(.1,M.H-a),0,1):0}
function foeBody(o,t){if(o.gk||o.dupe||o.model)return;let A=o.art,b=A.body;if(!b)return;b.x0??=b.position.x;b.z0??=b.position.z;b.position.x=b.x0;b.position.z=b.z0;let dt=run?.dtNow||.016,m=o.mvs,M=m?foeMoves[m.k]:null,ps='',w=0,h=0,on=0;
 if(m){let u=M.rep?m.t%M.rep:m.t;if(M.rep&&m.t>M.rep*Math.floor((m.T-.1)/M.rep))u=min(u,M.H+.5);ps=M.ps;w=smooth(foeWind(o));h=u>=M.H?1-smooth(clamp((u-M.H)/.36,0,1)):0;on=u>=M.H&&u<M.H+.42?1:0}
 else if(!isCrew(o)||['poke','boomer','slam'].includes(o.attack)){ps=psOf[o.attack]||'';w=o.wait>0?smooth(1-o.wait/o.wind):0;h=o.rush>0?1:o.hit>0?min(1,o.hit*3.2):0;on=h>.2?1:0}
 if(!o.cr&&o.up>0)b.position.y+=o.up;
 for(let f of A.feet||[]){f.y0??=f.position.y;f.position.y=f.y0+max(0,o.up||0)*(f.parent===b?0:1);if(o.up>.15&&f.parent!==b)f.rotation.x=-.55}
 let R=b.rotation,arm=x=>{for(let g of A.arms||[])g.rotation.x+=x};
 if(w||h)switch(ps){
  case 'raise':arm(-1.7*w+1.5*h);R.x+=-.30*w+.55*h;b.position.y+=.16*w-.10*h;break;
  case 'head':R.x+=.42*w+.30*h;b.position.z+=-.30*w+.30*h;b.position.y-=.07*w;R.z+=.06*sin(t*26)*w;break;
  case 'nose':R.x+=-.45*w+.85*h;b.position.y+=.34*w-.12*h;b.position.z-=.18*w;break;
  case 'bank':R.z+=.75*w-.95*h;R.x+=-.25*w+.35*h;b.position.y+=.25*w;break;
  case 'lean':R.x+=-.35*w;b.position.z-=.25*w;R.z+=.05*sin(t*40)*w;break;
  case 'shake':R.z+=.17*sin(t*38)*w;b.position.y+=.14*w-.12*h;R.x+=-.12*w+.30*h;arm(-.8*w);break;
  case 'squat':b.position.y-=.20*w;R.x+=.22*w+(o.up>.1?-.4:0);arm(-.9*(o.up>.1?1:0)+.5*w);break;
  case 'stretch':b.position.z+=-.30*w+.42*h;R.x+=-.34*w+.42*h;arm(.7*w-1.6*h);break;
  case 'puff':b.position.y+=.22*w;R.x+=-.22*w+.25*h;break;
  case 'spin':R.y+=-.9*w+(on?(t*17)%TAU:0);b.position.y+=.10*w;arm(-1.2*(w+on));break;
  case 'rub':R.y+=.35*sin(t*22)*(w+h);R.x+=.35*w;b.position.z+=.25*h;break}
 let S=b.scale,k=o.mvs?.k;
 if(ps==='puff')S.multiplyScalar(1+.50*w-.22*h);else if(ps==='flat'&&m){let f=m.t<1.55?smooth(clamp(m.t/.22,0,1)):1-smooth(clamp((m.t-1.55)/.12,0,1)),u=m.t>1.55?1+.45*(1-smooth(clamp((m.t-1.55)/.4,0,1)))*(1-f):1;S.set(S.x*(1+.55*f)/u**.5,S.y*(1-.80*f)*u,S.z*(1+.55*f)/u**.5);b.position.y-=.34*f}else if(ps==='squat'&&!(o.up>.1)){S.y*=1-.20*w;S.x*=1+.10*w;S.z*=1+.10*w}
 /* a flinch goes the way the blow went */
 let F=o.flin;if(F){F.t+=dt;let e=F.k*Math.exp(-F.t*6.5)*cos(F.t*13),a=F.a-o.yaw;R.x+=cos(a)*e;R.z-=sin(a)*e;b.position.x+=sin(a)*e*.35;b.position.z+=cos(a)*e*.35;if(F.t>.75)o.flin=null}
 if(o.joy>0){o.joy-=dt;let j=abs(sin(o.joy*11));b.position.y+=.24*j;arm(-2.1);R.z+=.14*sin(o.joy*11)}
 if(o.gasp>0){o.gasp-=dt;let j=min(1,o.gasp*4);R.x-=.32*j;b.position.z-=.16*j;arm(-1.1*j)}
 if(o.burn>0&&!m){R.z+=.10*sin(t*31);b.position.y+=.05*abs(sin(t*19))}else if(o.slow>0)b.position.x+=.03*sin(t*46)}
/* ---------- stand in one spot and mash, and the pack closes in ---------- */
function campRun(dt){let r=run,p=r.p;if(r.guard||r.giant||r.training||r.id<2||r.sgn||r.fsh){r.camp=0;return}let steer=!moveInput().no||r.dash>0||r.guarding||(p.jy||0)>.3;if(steer)r.camp=max(0,(r.camp||0)-dt*(r.dash>0||r.guarding?9:5));else if(held.attack||r.time-(r.cpH||-9)<.8)r.camp=min(6,(r.camp||0)+dt);else r.camp=max(0,(r.camp||0)-dt*2);if(held.attack)r.cpH=r.time;
 if(r.camp<2.6)return;if(!r.cpT){r.cpT=1;if(!cfg().campTip){cfg().campTip=1;hint('Stand still and the pack closes in. Hit, then move.',3.6)}}for(let e of r.enemies)if(!e.prop&&!e.limb&&!e.gk&&!e.boss&&e.hp>0&&e.alert&&!(e.stun>0)&&!e.mvs&&dst(e,p)<8){e.cd=max(0,e.cd-dt*(r.id<8?.8:1.4));if(r.id>6)e.next2=1}}
const campTurns=()=>run.camp>2.6?run.id<8?1:2:0;

