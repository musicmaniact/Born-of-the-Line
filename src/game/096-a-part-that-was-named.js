/* ================================================================
   A PART THAT WAS NAMED finds its own owner: eyes and mouth on the
   head, hands on arms, feet on legs, a tail on the body. If it was
   drawn a little beside it, it is pulled in until they touch
   ================================================================ */
const wantOne=k=>['Tail','Weapon','Head','Neck','Body'].includes(k),wantSide=k=>k==='Tail'||k==='Wheel';
/* a head drawn almost over the middle goes to the middle */
function headHome(pts,g){let d=pts.map(p=>axisDist(p,g)),l=min(...d),r=max(...d),m=(l+r)/2;return abs(m)<(r-l)*.5?pts.map(p=>[p[0]-m*g.u,p[1]-m*g.v,...p.slice(2)]):pts}
/* on a head that sits far to one side, the other eye would hang in the air */
function looseFace(k,g){if(k!=='Eye'&&k!=='Ear'&&k!=='Horn')return false;let d=wantOwners(k)?.[0],o=d&&partHull(d);if(!o||o.length<3)return false;let c=extent(o);return abs(axisDist([c.x,c.y],g))>c.w*.22}
function wantOwners(k){let H0=hasHull(),P=ed.parts.filter(d=>H0?1:d.vs==null&&!d.hv),ty=(...L)=>P.filter(d=>!d.rg&&d.form<3&&L.includes(d.type)),rg=(...K)=>P.filter(d=>d.rg&&K.includes(d.rg.k)),or=(...L)=>L.find(l=>l.length)||[],body=()=>or(ty('Body'),rg('chest','belly','pelvis')),head=()=>or([...ty('Head'),...rg('head')],body());switch(k){case 'Eye':case 'Jaw':case 'Ear':case 'Horn':case 'Nose':return head();case 'Hand':return or([...ty('Arm'),...rg('forearm')],body());case 'Foot':return or([...ty('Leg'),...rg('shin','shank')],body());case 'Weapon':return or(P.filter(d=>d.type==='Hand'),[...ty('Arm'),...rg('forearm')],body());case 'Wing':{let c=H0?rg('chest','belly'):[];return c.length?c:body()}case 'Tail':{let c=H0?rg('pelvis','belly'):[];return c.length?c:body()}case 'Head':case 'Neck':case 'Arm':case 'Leg':case 'Tentacle':case 'Wheel':return body()}return H0?P.filter(d=>d.rg):null}
/* the skin of a figure made from pictures, exactly where you touch it */
function hullHit(x,y){let m=ed.model;if(!m.hull)return null;cast(x,y);m.root.updateMatrixWorld(true);let l=[];try{T.SkinnedMesh.prototype.raycast.call(m.hull,ray,l)}catch(z){}l.sort((a,b)=>a.distance-b.distance);return l[0]||null}
/* a bone has no skin of its own: what covers it counts, or a soft egg the size of the bone */
const skinOf=d=>d.rg?hasHull()?[]:ed.parts.filter(p=>p.parent===d.id&&!p.rg&&p.form<3&&!['Eye','Jaw','Horn','Weapon'].includes(p.type)):[d];
/* the outline of a part as you see it from here */
function partHull(d){let l=[],S=skinOf(d);for(let q of S){let a=ed.model.nodes[q.id]?.a,p=a?.geometry?.attributes?.position;if(!p)continue;a.updateWorldMatrix(true,false);let st=max(1,Math.floor(p.count/320));for(let i=0;i<p.count;i+=st){let s=screen(a.localToWorld(V().fromBufferAttribute(p,i)));l.push([s.x,s.y])}}if(!l.length){let D=dimensions([d]),c=D.center,z=D.sz;for(let i=0;i<14;i++)for(let j=1;j<7;j++){let a=TAU*i/14,b=PI*j/7,s=screen(V(c.x+z.x/2*sin(b)*cos(a),c.y+z.y/2*cos(b),c.z+z.z/2*sin(b)*sin(a)));l.push([s.x,s.y])}}l.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=L=>{let h=[];for(let q of L){while(h.length>1&&cr(h.at(-2),h.at(-1),q)<=0)h.pop();h.push(q)}h.pop();return h};return [...half(l),...half(l.slice().reverse())]}
/* the front-most spot of one part, whatever lies on it included */
function ownHit(d,x,y){let S=skinOf(d),ids=new Set(S.map(q=>q.id)),L=[];for(let p of ed.parts)if(ids.has(p.id)||ids.has(p.parent)&&p.type==='Decoration'){let a=ed.model.nodes[p.id]?.a;if(a)L.push(a)}let R=cast(x,y);if(L.length)return R.intersectObjects(L,false)[0]?.point?.clone()||null;let D=dimensions([d]),h=D.sz.clone().multiplyScalar(.5),o=R.ray.origin.clone().sub(D.center).divide(h),v=R.ray.direction.clone().divide(h),A=v.dot(v),B=o.dot(v),q=B*B-A*(o.dot(o)-1);return q<0?null:R.ray.at((-B-Math.sqrt(q))/A,V())}
/* one tap is enough for an eye */
function tapEye(s){let d=wantOwners('Eye')?.[0],o=d&&partHull(d);if(!o||o.length<3)return false;let c=extent(o),z=clamp(min(c.w,c.h)*.2,9,90);s.pts=presetPoints(1,s.x,s.y,z*.82,z).map(p=>[p[0],p[1],.5]);return true}
function wantSeat(plan){let e=ed,H0=hasHull(),k=e.want||(H0?'any':'');if(!k||e.pin||!e.parts.length||overOn()||!H0&&['Decoration','Body'].includes(k))return false;let own=wantOwners(k);if(!own?.length)return false;let l=plan.pts.map(p=>[p[0],p[1]]),side=abs(e.dir.x)>.7,best=null,mean=q=>[q.reduce((s,a)=>s+a[0],0)/q.length,q.reduce((s,a)=>s+a[1],0)/q.length];
 for(let d of own){let o=partHull(d);if(o.length<3)continue;let c=extent(o),q=l.filter(a=>inside(o,a[0],a[1])),s;if(q.length>1)s={d,c,at:mean(q),dx:0,dy:0,v:-q.length/l.length};else if(inside(l,c.x,c.y))s={d,c,at:[c.x,c.y],dx:0,dy:0,v:-1};else{let n=null;for(let i=0;i<o.length;i++)for(let j=0;j<5;j++){let u=o[i],w=o[(i+1)%o.length],b=[mix(u[0],w[0],j/5),mix(u[1],w[1],j/5)];for(let a of l){let g=HY(a[0]-b[0],a[1]-b[1]);if(!n||g<n.g)n={g,a,b}}}let k0=HY(c.x-n.b[0],c.y-n.b[1])||1,pu=min(9,k0*.2),at=[n.b[0]+(c.x-n.b[0])/k0*pu,n.b[1]+(c.y-n.b[1])/k0*pu];s={d,c,at,dx:at[0]-n.a[0],dy:at[1]-n.a[1],v:n.g}}if(!best||s.v<best.v)best=s}
 if(!best)return false;let {d,c,at,dx,dy}=best;if(plan.joined)dx=0;
 /* a hollow side: keep going until there really is something to hold on to */
 if(!ownHit(d,...at))for(let i=1;i<=12;i++){let q=[mix(at[0],c.x,i/12),mix(at[1],c.y,i/12)];if(ownHit(d,...q)){if(dx||dy){dx+=plan.joined?0:q[0]-at[0];dy+=q[1]-at[1]}at=q;break}}
 if(dx||dy)plan.pts=plan.pts.map(p=>[p[0]+dx,p[1]+dy,p[2]]);
 let C0=dimensions(skinOf(d).length?skinOf(d):[d]).center,P0=null;if(k==='Eye'||k==='Jaw'||H0&&['any','Decoration','Body'].includes(k)){let b=extent(plan.pts);P0=H0?hullHit(b.x,b.y)?.point?.clone()||(k==='any'||k==='Decoration'||k==='Body'?null:hullHit(...at)?.point?.clone()):ownHit(d,b.x,b.y)||ownHit(d,...at)}else if(side&&k!=='Tail'&&k!=='Head')P0=ownHit(d,...at);plan.mid=!P0;P0??=plane(at[0],at[1],C0);if(k==='Tail'&&side)P0.x=C0.x;plan.ref={id:d.id,point:P0};plan.base=P0;plan.fixed=1;return true}

/* ---------- the camera glides to where the work is ---------- */
function glide(fn){let e=ed,a={t:e.target.clone(),s:e.span,y:e.yaw,p:e.pitch};if(e.camTo)camSnap();fn();let b={t:e.target.clone(),s:e.span,y:e.yaw,p:e.pitch};if(stillness()||thumbing)return;let d=Math.atan2(sin(b.y-a.y),cos(b.y-a.y));if(a.t.distanceTo(b.t)<.002&&abs(a.s-b.s)<.004&&abs(d)<.01&&abs(a.p-b.p)<.01)return;e.camTo={a,b,d,u:0};e.target.copy(a.t);e.span=a.s;e.yaw=a.y;e.pitch=a.p;studioCamera()}
function camSnap(){let e=ed,c=e?.camTo;if(!c)return;e.camTo=null;e.target.copy(c.b.t);e.span=c.b.s;e.yaw=c.b.y;e.pitch=c.b.p;studioCamera()}
function camRun(dt){let e=ed;if(e?.homeG&&e.model){e.homeG=0;glide(()=>{if(e.tv){e.tv=0;e.yaw=0;e.pitch=0}fit()})}let c=e?.camTo;if(!c)return;if(gesture||(c.u+=dt/.46)>=1)return camSnap();let k=smooth(c.u);e.target.lerpVectors(c.a.t,c.b.t,k);e.span=mix(c.a.s,c.b.s,k);e.yaw=c.a.y+c.d*k;e.pitch=mix(c.a.p,c.b.p,k)}
/* face, side or whole body, whichever the next part needs */
function wantLook(k){let e=ed;if(!e.parts.length)return;glide(()=>{let P=e.parts,hd=P.find(d=>d.type==='Head'&&!d.rg)||P.find(d=>d.rg?.k==='head'),near=['Eye','Jaw'].includes(k)?1.75:['Ear','Horn'].includes(k)?2.9:0;
  if(wantSide(k)){if(abs(cos(e.yaw))>.3){e.yaw=-PI/2;e.tv=1}e.pitch=0;e.faceZ=0;fit();e.span*=1.45;studioCamera();return}
  if(e.tv){e.tv=0;e.yaw=0;e.pitch=0;fit();e.span*=1.34;studioCamera()}
  if(['Leg','Foot'].includes(k)&&!hasHull()&&!hasRig()){e.faceZ=1;fit();e.span*=1.62;e.target.y-=dimensions([P.find(d=>d.type==='Body')||P[0]]).sz.y*.30;studioCamera();return}
  if(!near||!hd&&!P.some(d=>d.type==='Body')){if(e.faceZ){e.faceZ=0;fit();e.span*=1.34;studioCamera()}return}
  if(abs(sin(e.yaw))>.3||cos(e.yaw)<0||abs(e.pitch)>.2){e.yaw=0;e.pitch=0}studioCamera();let b=visibleBounds(),D=dimensions([hd||P[0]]),s=D.sz;e.faceZ=1;e.target=D.center.clone();e.span=max(s.y*H/b.h,max(s.x,s.z)*H/b.w)*near;studioCamera()})}
/* back to the front when the drawing is done */
function wantDone(){let e=ed;e.want='';if(e.tv||e.faceZ){e.faceZ=0;e.homeG=1}}
