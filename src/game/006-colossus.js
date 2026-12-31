/* ================================================================
   COLOSSUS · giants you climb
   The body's distance field is solved in its rest pose, so a climber can
   crawl anywhere on the skin while the bones carry that point around.
   ================================================================ */
const giants=[
['Old Mossback','beast','A hill that learned to walk.',{size:11.5,col:'#6f9150',col2:'#4f6d3c',mat:10,dna:{mus:1.1,fat:.9,legL:.82,legW:1.6,head:1.1},kits:[['mushroom',{kind:'chest',dir:[.3,.2,-1],s:1.5}],['crystal',{kind:'pelvis',dir:[.4,0,-1]}],['leaf',{s:1.2}]]}],
['Grandfather Clay','brute','He sat down to rest a thousand years ago.',{size:12,col:'#a8917a',col2:'#7d6a5a',mat:2,dna:{mus:1.2,fat:.5,legL:.85,legW:1.4,armL:1.05},kits:[['barnacle',{kind:'chest',dir:[.5,.3,-1],s:1.4}]]}],
['Rust Baron','mech','Nobody remembers who wound him up.',{size:12.5,col:'#b5652f',col2:'#5d6472',dna:{legW:1.25,sh:1.1},kits:[['gearBig',{s:1.3}],['exhaust',{s:1.3}]]}],
['Deepmother','kraken','The tide goes out when she breathes in.',{size:15,col:'#2f8391',mat:8,dna:{mus:.7,fat:.8,head:1.15},kits:[['barnacle',{kind:'head',dir:[.5,.6,-.6],s:1.6}]]}],
['The Red Giant','titan','All strength, no skin, very bad mood.',{size:12.5,dna:{mus:1.6,fat:.1,legW:1.15},kits:[]}],
['Cinderwing','dragon','The mountain was only her bed.',{size:15,col:'#8f2a3a',col2:'#3a2030',mat:13,dna:{mus:1.2,legL:1.05,legW:1.5,neck:1.05,fat:.4},kits:[['flameHead',{kind:'chest',dir:[0,.3,-1],s:.8}]]}]];
const giantCache={};
function giantParts(i){if(giantCache[i])return copy(giantCache[i]);let [,bp,,o]=giants[i],parts=growBlueprint(bp),base=parts[0].col;Object.assign(parts[0].rg.dna,o.dna||{});
 for(let d of parts)if(d.rg&&o.col){let c=d.rg.k==='head'||d.col===base&&d.rg.k!=='ext'?o.col:o.col2||o.col;d.col=c;if(d.rg.ts===3)d.tc=c;if(o.mat!=null&&isFlesh(d))d.mat=o.mat}
 forging=true;try{for(let [k,q] of o.kits)addKit(parts,k,q)}finally{forging=false}sortParts(parts);layout(parts);giantCache[i]=copy(parts);return parts}
const huntLog=()=>Array.isArray(db.giants)?db.giants:(db.giants=[]);
const nextGiant=()=>{let l=huntLog(),i=0;while(l.includes(i)&&i<giants.length)i++;return i};
function huntStart(k){let i=+k,own=db.team.find(f=>f.id===k),t;if(own&&!(String(i)===k&&giants[i]))t={own:k,name:'Giant '+own.name,parts:copy(own.parts),size:12.5,lv:1+Math.floor(hero().lv*.5),line:'You drew this. Good luck.'};else if(giants[i])t={i,name:giants[i][0],parts:giantParts(i),size:giants[i][3].size,lv:1+i*1.5,line:giants[i][2]};else return huntMenu();gameStart(0,false,false,{who:'giant',giant:t,foe:{name:t.name},k:t.own?3:i,again:k})}

/* ---------- waking it up ---------- */
function wakeGiant(t){let r=run,g=grp(sc),m=buildModel(t.parts,g,t.size,62),all=compileFlesh(t.parts),f=m.factor,S=t.size/12,o=r.giant={t,g,m,all,f,S,x:0,z:-3.5,yaw:0,state:'wake',time:0,cd:2.4,v:0,a:0,poise:1,down:0,shake:0,warn:0,cores:[],sh:shadow(sc,t.size*.36,.8),tilt:0,n:0,free:!all.length};
 if(!all.length){all=o.all=compileFlesh(t.parts.map(d=>{let e=extent(d.p);return d.type==='Decoration'||d.type==='Eye'?d:{...d,form:FLESH,rg:{k:'seg',z:[1,1,1],at:[0,0,0],r:[0,0,0,1],s:[1,1,1],ms:0,t:[1,1]},p:d.p}}).filter(d=>d.form===FLESH),{...dnaDefaults,mus:0,fat:.4})}
 for(let p of all){let n=m.nodes[p.id];p.node=n;p.off=V(...p.d.joint)}
 m.root.position.set(o.x,0,o.z);g.updateMatrixWorld(true);
 // three cores: low, middle, high, kept well apart
 let hard=[.75,1,1.25][cfg().difficulty??1],hp=round((r.s.power*9.5+60)*(1+t.lv*.05)*hard*(r.ally?1.3:1)),top=m.dims.bb,hy=v=>mix(top.min.y,top.max.y,v),mid=m.dims.center,far=m.dims.total*2,tries=[[.30,[[1,0,.2],[-1,0,.2],[0,0,1],[0,0,-1]]],[.6,[[0,0,-1],[.4,0,-1],[1,0,0],[0,0,1]]],[.97,[[0,1,-.25],[0,1,0],[0,0,-1],[.3,1,.2]]]];
 for(let [h,dirs] of tries){let best=null;for(let d of dirs){let dir=V(...d).normalize(),list=[];if(d[1]>0)for(let p of all)list.push(V(...p.d.pos));else list.push(V(mid.x,hy(h),mid.z),...all.filter(p=>abs(p.d.pos[1]-hy(h))<m.dims.sz.y*.2).map(p=>V(...p.d.pos)));
   for(let c of list){let q=skinRay(all,c.clone().addScaledVector(dir,far),dir.clone().negate(),far*2);if(!q)continue;let gap=o.cores.length?min(...o.cores.map(k=>k.pt.distanceTo(q.point))):9,sc0=min(gap,m.dims.total*.34)*2-abs(q.point.y-hy(h))*1.1+(q.normal.y>-.2?.2:-1);if(!best||sc0>best.s)best={s:sc0,...q}}}
  if(best)addCore(o,best.point,best.normal,hp)}
 // feet: what your partner and your weapons can reach from the ground
 let feet=m.list.filter(n=>n.d.type==='Foot');if(!feet.length)feet=m.list.filter(n=>all.some(p=>p.id===n.d.id)).sort((a,b)=>a.d.pos[1]-b.d.pos[1]);let used=[];for(let n of feet){let v=n.a.getWorldPosition(V());if(used.length<4&&used.every(u=>u.distanceTo(v)>1.6)){used.push(v);let bar=document.createElement('div');bar.innerHTML='<i></i>';r.enemies.push({limb:true,n,x:v.x,z:v.z,hp:1e6,max:1e6,scale:1.5+.35*S,bar,alert:true,stun:0,slow:0,burn:0,cd:0,hurt:0,wait:0,origin:{x:0,z:0}})}}
 limbSize(o);r.enemies.forEach(e=>limbStep(e));skinRoutes(o);return o}
function addCore(o,pt,n,hp){let all=o.all,id=all[fieldAt(all,pt.x,pt.y,pt.z).id],p=id.node,s=1/o.f,g=grp(p.piv);g.position.copy(pt).sub(id.off);g.quaternion.setFromUnitVectors(V(0,0,1),n);g.scale.setScalar(s*.62);
 let halo=mesh(g,new T.RingGeometry(1.05,1.32,30),flat('#ffd84a',.9),0,0,.16);halo.material.side=T.DoubleSide;obj(g,unitSphere,toon('#3a2a55'),0,0,-.1,1.06,1.06,.34,true);let gem=obj(g,unitGem,flat('#ff5fd0'),0,0,.3,.62,.62,.6),in2=obj(g,unitGem,flat('#ffe3fa'),0,0,.52,.3,.3,.5);o.cores.push({pt:pt.clone(),n:n.clone(),hp,max:hp,g,halo,gem,in2,hit:0})}
/* ---------- points on a moving body ---------- */
const gA=new T.Matrix4,gB=new T.Matrix4;
function partMat(p,out){return out.copy(p.node.piv.matrixWorld).multiply(gB.makeTranslation(-p.off.x,-p.off.y,-p.off.z))}
function bodyPoint(o,pt,nm){let all=o.all,D=all.map(p=>evalFlesh(p,pt.x,pt.y,pt.z)),m=min(...D),w=0,pos=V(),nor=V();for(let p of all){let k=1-(D[p.i]-m)/(p.R*.9);if(k<=0)continue;k*=k;partMat(p,gA);pos.addScaledVector(pt.clone().applyMatrix4(gA),k);nor.addScaledVector(nm.clone().transformDirection(gA),k);w+=k}return {p:pos.divideScalar(w),n:nor.normalize()}}
function skinNormal(all,p,e=.02){return V(fieldAt(all,p.x+e,p.y,p.z).v-fieldAt(all,p.x-e,p.y,p.z).v,fieldAt(all,p.x,p.y+e,p.z).v-fieldAt(all,p.x,p.y-e,p.z).v,fieldAt(all,p.x,p.y,p.z+e).v-fieldAt(all,p.x,p.y,p.z-e).v).normalize()}
function settle(all,p,n=6){ // Newton steps: the field is flatter than a true distance inside creases, so divide by its slope
 let e=.012,F=(x,y,z)=>fieldAt(all,x,y,z).v;for(let i=0;i<n;i++){let v=F(p.x,p.y,p.z);if(abs(v)<.0015)break;let g=V(F(p.x+e,p.y,p.z)-F(p.x-e,p.y,p.z),F(p.x,p.y+e,p.z)-F(p.x,p.y-e,p.z),F(p.x,p.y,p.z+e)-F(p.x,p.y,p.z-e)).divideScalar(2*e),l=max(.08,g.lengthSq());p.addScaledVector(g.multiplyScalar(v/l).clampLength(0,.2),-1)}return p}
function nearBody(v){ // closest place to grab, measured against the limbs where they are right now
 let o=run.giant,best=null;for(let p of o.all){partMat(p,gA);let q=v.clone().applyMatrix4(gA.invert()),d=evalFlesh(p,q.x,q.y,q.z);if(!best||d<best.d)best={d,q}}return best&&{gap:best.d*o.f,q:best.q}}
function grab(){let r=run,o=r.giant,p=r.p;if(!o||o.dead||r.climb||r.fall||r.stun)return;if(p.st<r.s.sta*.28)return floatAt(p,'Catch your breath','#ffd899',2.2,14);let b=nearBody(V(p.x,1.1+p.air*3.6,p.z));if(!b||b.gap>1.75+p.air)return floatAt(p,'Get closer','#ffe7b0',2.2,14);
 let q=settle(o.all,b.q,12);r.climb={q,n:skinNormal(o.all,q),up:V(0,1,0),leap:0,face:0};r.flying=false;r.dive=null;r.windup=r.charge=0;r.route=null;p.air=1;p.m.air=0;p.sh.visible=false;o.cd=o.down>0||o.rec>0||closest(p,gaLegs(o))?.stuck>0?3.6:1.5;o.camp=0;sfx('thud');r.tip=(r.tip||0)+1;if(r.tip<3)hint('Push the stick to crawl. Strike the glowing cores. Hold Guard when it shakes.',5)}
function letGo(push=3,spin=false){let r=run,p=r.p,c=r.climb;if(!c)return;let w=c.w,n=c.wn;r.climb=null;r.charge=0;r.fall={x:w.x+n.x*.5,y:w.y,z:w.z+n.z*.5,vx:n.x*push,vz:n.z*push,vy:spin?4.5:2.6,top:w.y,spin,a:0};p.m.climb=0;if(spin)sfx('swing')}
function fallRun(dt){let r=run,p=r.p,f=r.fall,wing=canFly(r.s);f.vy-=dt*(wing&&f.vy<0?7:17);if(wing)f.vy=max(f.vy,-4.2);f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;p.x=clamp(f.x,-world.w,world.w);p.z=clamp(f.z,-world.l,world.l);p.m.air=wing?1:0;f.a+=dt*(f.spin?9:0);
 let q=p.m.root;q.rotation.set(f.a,p.yaw,0);q.position.set(p.x,max(.06,f.y-.9),p.z);p.m.drop=1;animateModel(p.m,r.time,.3,0,f.spin?.5:0);p.m.drop=0;p.sh.visible=true;p.sh.position.set(p.x,.075,p.z);
 if(f.y<=1){r.fall=null;q.rotation.set(0,p.yaw,0);p.air=0;p.m.air=0;burst(p.x,p.z,'#fff2d0',1.5,.35);sfx('thud');let d=!wing&&!f.soft&&f.top>4.5?r.s.life*.02*min(6,f.top-4):0;if(d&&!r.training){p.inv=0;let k=max(1,round(d));p.hp=max(1,p.hp-k);floatAt(p,'−'+k,'#ffaaa1',1.85)}p.inv=.8;r.stun=f.spin?.35:0}}
function camMove(){let v=moveInput(),y=run.camYaw||0;if(v.no)return v;let c=cos(y),s=sin(y);return {x:v.x*c+v.z*s,z:-v.x*s+v.z*c,no:false}}

/* ---------- climbing ---------- */
/* The way to a core runs over the skin, never through the body: shortest paths on a thin shell of cells, dearer underneath. */
function skinRoutes(o){if(o.routes)return o.routes;let all=o.all,bb=o.m.dims.bb.clone().expandByScalar(.3),sz=bb.getSize(V()),c=max(sz.x,sz.y,sz.z)/38,nx=Math.ceil(sz.x/c/3)*3,ny=Math.ceil(sz.y/c/3)*3,nz=Math.ceil(sz.z/c/3)*3,at=new Int32Array(nx*ny*nz).fill(-1),P=[],F=[],C=[],f=(x,y,z)=>fieldAt(all,bb.min.x+x*c,bb.min.y+y*c,bb.min.z+z*c).v;
 // blocks of 3x3x3 far from the skin are skipped whole
 for(let z=1;z<nz;z+=3)for(let y=1;y<ny;y+=3)for(let x=1;x<nx;x+=3){if(abs(f(x,y,z))>c*3.4)continue;for(let k=z-1;k<z+2;k++)for(let j=y-1;j<y+2;j++)for(let i=x-1;i<x+2;i++){let v=f(i,j,k);if(v<-c*.75||v>c*.95)continue;at[i+nx*(j+ny*k)]=F.length;F.push(v);C.push(i,j,k);P.push(bb.min.x+i*c,bb.min.y+j*c,bb.min.z+k*c)}}
 let n=F.length,near=[];for(let k=-1;k<2;k++)for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(i||j||k)near.push([i,j,k,HY(i,j,k)*c]);
 let get=(i,j,k)=>i<0||j<0||k<0||i>=nx||j>=ny||k>=nz?-1:at[i+nx*(j+ny*k)],under=F.map((v,a)=>{let u=get(C[a*3],C[a*3+1]+1,C[a*3+2]),d=get(C[a*3],C[a*3+1]-1,C[a*3+2]);return 1+.8*clamp(((u<0?v:F[u])-(d<0?v:F[d]))/-(c*2),0,1)});
 let close=p=>{let b=0,bd=1e9;for(let i=0,j=0;i<n;i++,j+=3){let x=P[j]-p.x,y=P[j+1]-p.y,z=P[j+2]-p.z,d=x*x+y*y+z*z;if(d<bd){bd=d;b=i}}return b};
 for(let k of o.cores){let D=k.D=new Float64Array(n).fill(1e9),B=k.B=new Int32Array(n).fill(-1),H=[],push=(i,d)=>{let c=H.length;H.push([d,i]);while(c){let p=(c-1)>>1;if(H[p][0]<=H[c][0])break;[H[p],H[c]]=[H[c],H[p]];c=p}},pop=()=>{let t=H[0],e=H.pop();if(H.length){H[0]=e;let c=0;for(;;){let l=2*c+1,m=c;if(l<H.length&&H[l][0]<H[m][0])m=l;if(l+1<H.length&&H[l+1][0]<H[m][0])m=l+1;if(m===c)break;[H[m],H[c]]=[H[c],H[m]];c=m}}return t},s=close(k.pt);D[s]=0;push(s,0);
  while(H.length){let [d,i]=pop();if(d>D[i])continue;for(let [x,y,z,l] of near){let j=get(C[i*3]+x,C[i*3+1]+y,C[i*3+2]+z);if(j<0)continue;let q=d+l*under[j];if(q<D[j]-1e-6){D[j]=q;B[j]=i;push(j,q)}}}}
 return o.routes={P,close}}
function wayUp(){let r=run,o=r.giant,c=r.climb;if(!c)return null;if(c.way&&r.time-c.way.t<.12&&c.way.k.hp>0&&r.time>=c.way.t)return c.way;let live=o.cores.filter(k=>k.hp>0);if(!live.length)return null;let R=skinRoutes(o),near=live.sort((a,b)=>a.pt.distanceTo(c.q)-b.pt.distanceTo(c.q))[0],k=near,to=near.pt,far=near.pt.distanceTo(c.q);
 if(R){let i=R.close(c.q),v=i,b=live.reduce((a,b)=>b.D[i]<a.D[i]?b:a);if(b.D[i]<1e8){k=b;far=b.D[i];to=b.pt;while(b.B[v]>=0){v=b.B[v];let p=V(R.P[v*3],R.P[v*3+1],R.P[v*3+2]);if(p.distanceTo(c.q)>.42){to=p;break}}}}
 return c.way={t:r.time,k,to,far:far*o.f}}
function climbRun(dt){let r=run,{p,s}=r,o=r.giant,c=r.climb,v=moveInput(),flatTop=c.wn&&c.wn.y>.62,hold=!!held.guard,moving=!v.no&&!hold&&!o.shake&&!c.hop;r.guarding=hold;
 if(r.charge)r.charge=min(1.25,r.charge+dt);c.leap=max(0,c.leap-dt);
 let R=V().setFromMatrixColumn(cam.matrixWorld,0),U=V().setFromMatrixColumn(cam.matrixWorld,1),inv=o.m.base.getWorldQuaternion(Q()).invert();R.applyQuaternion(inv);U.applyQuaternion(inv);
 if(moving||c.leap){let d=v.no?V(0,1,0):R.multiplyScalar(v.x).addScaledVector(U,-v.z);d.addScaledVector(c.n,-d.dot(c.n));if(d.lengthSq()>1e-4){d.normalize();let sp=(c.leap?8.5:2.5+s.speed*.2)*(r.charge?.5:1)*dt/o.f,steps=c.leap?3:1;for(let i=0;i<steps;i++){let step=sp/steps,best=null;for(let k of [0,.55,-.55,1.1,-1.1]){let e=k?d.clone().applyAxisAngle(c.n,k):d,q=settle(o.all,c.q.clone().addScaledVector(e,step).addScaledVector(c.n,step*.35),8),gone=q.clone().sub(c.q).dot(d);if(abs(fieldAt(o.all,q.x,q.y,q.z).v)<.02&&gone>step*.3){best=q;break}}if(!best&&(c.snag=(c.snag||0)+dt)>.15){let q=settle(o.all,c.q.clone().addScaledVector(d,.16).addScaledVector(c.n,.12),16);if(abs(fieldAt(o.all,q.x,q.y,q.z).v)<.03){best=q}}if(best){c.snag=0;c.q=best;c.n.lerp(skinNormal(o.all,best,.035),.6).normalize();d.addScaledVector(c.n,-d.dot(c.n)).normalize()}}c.dir=d}}
 climbFree(dt,moving);
 // grip: resting on a level back wins it back
 let drain=o.shake?(hold?17:0):flatTop?-26:hold?-3:moving?4.6:1.6;p.st=clamp(p.st-drain*(drain>0?1-s.g.grip:1)*dt,0,s.sta);track('back',dt*1.3);growTick(dt,0);p.mp=min(s.mp,p.mp+dt*2);
 let w=bodyPoint(o,c.q,c.n);c.w=w.p;c.wn=w.n;p.x=clamp(w.p.x,-world.w,world.w);p.z=clamp(w.p.z,-world.l,world.l);p.air=1;
 if(!p.st&&!flatTop){floatAt({x:p.x,z:p.z},'Lost grip!','#ffd899',w.p.y+1.4,17);(r.why??={}).grip=(r.why.grip||0)+1;return letGo(3.2)}
 if(o.shake&&!hold&&!c.leap&&o.shakeT>.28){floatAt({x:p.x,z:p.z},'Thrown!','#ffaaa1',w.p.y+1.4,19);return letGo(7.5,true)}
 c.low=w.p.y<.6&&!v.no&&v.z>.55?(c.low||0)+dt:0;if(c.low>.4){(r.why??={}).low=(r.why.low||0)+1;return letGo(1.4)}
 if(o.dead)return;
 let near=coreNear(1.75),auto=held.attack||r.tap>0;if(auto&&!r.cd&&!o.shake)climbHit(0);
 // pose: face the skin on a slope, stand up on a level back
 let up=V(0,1,0).addScaledVector(w.n,-w.n.y),flat01=clamp((w.n.y-.45)/.35,0,1),q1,q2;if(up.lengthSq()<.02)up.copy(c.up);up.normalize();if(c.dir&&moving){let d=c.dir.clone().transformDirection(o.m.base.matrixWorld);d.addScaledVector(w.n,-d.dot(w.n)).normalize();c.up.lerp(d,1-Math.exp(-dt*7)).normalize();if(!flatTop&&d.y>-.5)up.lerp(d,.45).normalize()}
 {let z=w.n.clone().negate(),y=up.clone().addScaledVector(z,-up.dot(z)).normalize();q1=Q().setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(y,z),y,z));let f=c.up.clone().addScaledVector(w.n,-c.up.dot(w.n));if(f.lengthSq()<.01)f.set(0,0,1).addScaledVector(w.n,-w.n.z);f.normalize();q2=Q().setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(w.n,f),w.n.clone(),f))}
 let q=q1.slerp(q2,flat01),m=p.m,lift=mix(.34,.04,flat01);m.root.quaternion.slerp(q,1-Math.exp(-dt*14));let foot=w.p.clone().addScaledVector(w.n,lift).addScaledVector(V(0,1,0).applyQuaternion(m.root.quaternion),-.95*(1-flat01));m.root.position.copy(foot);
 m.climb=1-flat01;m.grip=hold||o.shake?1:0;if(moving)m.walk+=dt*(c.leap?16:9);let ss=r.strike?sin(PI*r.strike/r.attacked):0;animateModel(m,r.time,moving?.8:0,ss,p.hurt*3,false,null,0);if(near&&!r.saw){r.saw=1;hint('Strike the core!',2)}}
function coreNear(reach){let r=run,o=r.giant,c=r.climb;if(!c)return null;let b=null;for(let k of o.cores){if(k.hp<=0)continue;let d=k.pt.distanceTo(c.q)*o.f;if(d<reach+r.s.range*.18&&(!b||d<b.d))b={k,d}}return b?.k||null}
function climbHit(power){let r=run,{p,s,move:f}=r,o=r.giant;if(r.cd>0||o.dead)return;let w=f.w,hold=w?.hold,cost=round((hold?5:min(f.cost,16))*(1+power)*.42);if(p.st<cost){return}
 p.st-=cost;let cd=(hold?.3:clamp(f.cd,.3,1.05))*(1+power*.5);r.cd=cd;r.tap=0;r.strike=r.attacked=min(.34,cd*.8);let k=coreNear(1.75),c=r.climb,crit=r.R()<s.crit+(w?.crit||0),d=(w?.magic?s.magic*1.05:s.power)*(hold?f.mult*3:f.mult*(w?.n||1))*(1+power*1.9)*(crit?1.62:1)*(o.down>0?1.35:1);
 let at=c.w.clone().addScaledVector(c.wn,.5);if(!k){spark(at.x,at.y,at.z,'#ffe9b8',2);sfx(hold?'rev':'swing');return}
 let pos=k.g.getWorldPosition(V());spark(pos.x,pos.y,pos.z,'#ff8fe0',6);sfx(w?.k==='grind'?'saw':w?.k==='gun'?'shot':'thud');if(crit)d*=1+s.g.critd/1.62;d=max(1,round(d));quietHeal(d*s.g.leech*.5);if(r.arm)r.use[r.arm]=(r.use[r.arm]||0)+d/s.power;track('arms',d/s.power*.6);track('back',2);k.hp-=d;k.hit=.2;r.score+=d;addSync(d/(r.s.power*30));r.stats.hits++;r.camShake=max(r.camShake,.07);floatAt({x:pos.x,z:pos.z},(crit?'✦ ':'')+d,crit?'#ffe84b':'#fff',pos.y+.8,crit?27:21);
 if(k.hp<=0)coreBroke(k,pos)}
function coreBroke(k,pos){let r=run,{p,s}=r,o=r.giant;addSync(.12);if(k.hp<=0){k.g.visible=false;r.kills++;for(let i=0;i<4;i++)spark(pos.x,pos.y,pos.z,['#ff5fd0','#ffe3fa','#ffd84a','#ffffff'][i],7);sfx('boom');r.camShake=.55;let left=o.cores.filter(c=>c.hp>0).length;floatAt({x:pos.x,z:pos.z},'Core broken!','#ffd84a',pos.y+1.7,25);heal(s.life*.2);p.st=s.sta;o.warn=0;o.shake=0;o.cd=4.5;if(left){o.buck=.8;o.cd=max(o.cd,1)}else fell()}}
function fell(){let r=run,o=r.giant;o.dead=.001;o.state='fall';o.warn=o.shake=0;calm(o);for(let s of r.shots)s.t=0;hint(o.t.name+' falls!',3)}

/* ---------- what a giant does ---------- */
function giantHud(){let r=run,o=r.giant,near=!r.climb&&!r.fall&&!o.dead,b=$('act-climb');if(b){let g=near?nearBody(V(r.p.x,1.1+r.p.air*3.6,r.p.z)):null,can=!!g&&g.gap<1.75+r.p.air;b.style.display=can||r.climb?'flex':'none';let s=r.climb?'Let go':'Climb';if(b.childNodes[1].nodeValue!==s)b.childNodes[1].nodeValue=s;b.classList.toggle('lit',can);r.canClimb=can}
 $('act-guard')?.classList.toggle('lit',!!(r.climb&&(o.warn||o.shake)));let left=o.cores.filter(c=>c.hp>0).length,ar=$('objectiveArrow');ar.style.display='none';if(!o.dead&&r.climb?.w){let w=wayUp();if(w&&w.far>1.9+r.s.range*.18){let v=screen(bodyPoint(o,w.to,r.climb.n).p),a=screen(r.climb.w),dx=v.x-a.x,dy=v.y-a.y,d=HY(dx,dy);if(d>4){let k=clamp(w.far*14,64,min(H*.2,W*.3))/d;ar.style.display='grid';ar.style.transform=`translate(${a.x+dx*k-12}px,${a.y+dy*k-12}px) rotate(${Math.atan2(dy,dx)+PI/2}rad)`}}}
 return esc(o.t.name)+'  ·  '+'◆'.repeat(left)+'◇'.repeat(o.cores.length-left)+`<small>${o.down>0?'Dazed':r.climb?(r.climb.wn?.y>.62?'Resting':'Grip '+round(100*r.p.st/r.s.sta)+'%'):gaLegs(o).some(e=>e.stuck>0)?'Stuck. Hit it!':o.brace>0?'Braced':'Balance '+round(100*o.poise)+'%'}</small>`}


