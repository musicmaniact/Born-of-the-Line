/* ================================================================
   SCULPT · every push is kept, so any detail level can replay it
   op {k tool, r radius, a strength, q numbers}
   grab: [x,y,z, vx,vy,vz] · others: dabs of [x,y,z, nx,ny,nz]
   ================================================================ */
const sculptors=[['Grab','Pull the surface','move'],['Puff','Build it up','heart'],['Dent','Push it in','minus'],['Crease','Pinch a line','pen'],['Flatten','Press it flat','layers'],['Smooth','Relax it','undo']];
const canSculpt=d=>d&&!d.rg&&d.form<3;
function weld(g){let u=g.userData;if(u.weld)return u.weld;let p=g.attributes.position,n=p.count,id=new Int32Array(n),m=new Map(),c=0;for(let i=0;i<n;i++){let k=round(p.getX(i)*2e4)+'_'+round(p.getY(i)*2e4)+'_'+round(p.getZ(i)*2e4),v=m.get(k);if(v===undefined)m.set(k,v=c++);id[i]=v}
 let ix=g.index?.array,T3=ix?ix.length:n,nb=Array.from({length:c},()=>new Set());for(let i=0;i<T3;i+=3){let a=id[ix?ix[i]:i],b=id[ix?ix[i+1]:i+1],e=id[ix?ix[i+2]:i+2];nb[a].add(b).add(e);nb[b].add(a).add(e);nb[e].add(a).add(b)}return u.weld={id,c,nb:nb.map(s=>[...s])}}
function sculptOp(g,o,from=0){let P=g.attributes.position.array,n=P.length/3,r=o.r,r2=r*r,q=o.q;
 if(o.k===0){let [x,y,z,u,v,w]=q;for(let i=0;i<n;i++){let j=i*3,a=P[j]-x,b=P[j+1]-y,c=P[j+2]-z,d=a*a+b*b+c*c;if(d<r2){let f=1-d/r2;f*=f;P[j]+=u*f;P[j+1]+=v*f;P[j+2]+=w*f}}return}
 let W=o.k===5?weld(g):null;
 for(let s=from;s<q.length;s+=6){let x=q[s],y=q[s+1],z=q[s+2],u=q[s+3],v=q[s+4],w=q[s+5],a=o.a;
  if(o.k===5){let sum=new Float32Array(W.c*3),has=new Uint8Array(W.c),pos=W.pos??=new Float32Array(W.c*3);for(let i=0;i<n;i++){let j=i*3,k=W.id[i]*3;pos[k]=P[j];pos[k+1]=P[j+1];pos[k+2]=P[j+2]}
   let it=g.userData.fine>60?3:1;for(let t=0;t<it;t++){let ch=[];for(let i=0;i<W.c;i++){let k=i*3,dx=pos[k]-x,dy=pos[k+1]-y,dz=pos[k+2]-z,d=dx*dx+dy*dy+dz*dz;if(d<r2&&W.nb[i].length>2){let f=(1-d/r2)*a*.6,ax=0,ay=0,az=0,m=W.nb[i];for(let e of m){ax+=pos[e*3];ay+=pos[e*3+1];az+=pos[e*3+2]}ch.push(k,mix(pos[k],ax/m.length,f),mix(pos[k+1],ay/m.length,f),mix(pos[k+2],az/m.length,f))}}for(let i=0;i<ch.length;i+=4){pos[ch[i]]=ch[i+1];pos[ch[i]+1]=ch[i+2];pos[ch[i]+2]=ch[i+3]}}
   for(let i=0;i<n;i++){let j=i*3,k=W.id[i]*3;P[j]=pos[k];P[j+1]=pos[k+1];P[j+2]=pos[k+2]}continue}
  for(let i=0;i<n;i++){let j=i*3,dx=P[j]-x,dy=P[j+1]-y,dz=P[j+2]-z,d=dx*dx+dy*dy+dz*dz;if(d>=r2)continue;let f=1-d/r2;f*=f*a;
   if(o.k===1||o.k===2){let h=(o.k===1?1:-1)*r*.085*f;P[j]+=u*h;P[j+1]+=v*h;P[j+2]+=w*h}
   else{let h=dx*u+dy*v+dz*w;if(o.k===3){let t=.1*f;P[j]-=(dx-u*h)*t+u*r*.055*f;P[j+1]-=(dy-v*h)*t+v*r*.055*f;P[j+2]-=(dz-w*h)*t+w*r*.055*f}
    else if(h>-r*.4){let t=.22*f*h;P[j]-=u*t;P[j+1]-=v*t;P[j+2]-=w*t}}}}}
function sculptDone(g){g.attributes.position.needsUpdate=true;g.computeVertexNormals();let W=weld(g),N=g.attributes.normal,s=new Float32Array(W.c*3),n=N.count;for(let i=0;i<n;i++){let k=W.id[i]*3;s[k]+=N.getX(i);s[k+1]+=N.getY(i);s[k+2]+=N.getZ(i)}for(let i=0;i<n;i++){let k=W.id[i]*3,l=HY(s[k],s[k+1],s[k+2])||1;N.setXYZ(i,s[k]/l,s[k+1]/l,s[k+2]/l)}N.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()}
/* long triangles are split and rounded, so a pulled ear stays smooth */
function refine(g,L,passes=3,cap=26000){for(let q=0;q<passes;q++){let P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,ix=g.index?[...g.index.array]:Array.from({length:P.count},(_,i)=>i),p=[...P.array],n=[...N.array],u=[...U.array],mid=new Map(),out=[],L2=L*L,any=0;if(ix.length/3>cap)return;
  let far=(a,b)=>(p[a*3]-p[b*3])**2+(p[a*3+1]-p[b*3+1])**2+(p[a*3+2]-p[b*3+2])**2>L2,m=(a,b)=>{let k=a<b?a*1e6+b:b*1e6+a,v=mid.get(k);if(v!==undefined)return v;let A=[p[a*3],p[a*3+1],p[a*3+2]],B=[p[b*3],p[b*3+1],p[b*3+2]],M=A.map((x,i)=>(x+B[i])/2),na=[n[a*3],n[a*3+1],n[a*3+2]],nb=[n[b*3],n[b*3+1],n[b*3+2]],da=0,dbb=0;for(let i=0;i<3;i++){da+=(M[i]-A[i])*na[i];dbb+=(M[i]-B[i])*nb[i]}v=p.length/3;let nn=[0,1,2].map(i=>na[i]+nb[i]),l=HY(...nn)||1;for(let i=0;i<3;i++){p.push(M[i]-.3*(da*na[i]+dbb*nb[i]));n.push(nn[i]/l)}u.push((u[a*2]+u[b*2])/2,(u[a*2+1]+u[b*2+1])/2);mid.set(k,v);any=1;return v};
  for(let i=0;i<ix.length;i+=3){let a=ix[i],b=ix[i+1],c=ix[i+2],x=far(a,b),y=far(b,c),z=far(c,a),k=x+y+z;if(!k){out.push(a,b,c);continue}if(k===3){let d=m(a,b),e=m(b,c),f=m(c,a);out.push(a,d,f,d,b,e,f,e,c,d,e,f);continue}while(!x||(k===2&&!y)){[a,b,c]=[b,c,a];[x,y,z]=[y,z,x]}let d=m(a,b);if(k===1)out.push(a,d,c,d,b,c);else{let e=m(b,c);out.push(a,d,c,d,b,e,d,e,c)}}
  if(!any)return;g.setIndex(out);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));delete g.userData.weld}}
function sculptBase(g,d){let e=extent(outlinePoints(d)),L=max(e.w,e.h,d.dep)/(g.userData.fine>=48?62:g.userData.fine>=30?40:32);g.userData.cell=L;sculptDone(g);refine(g,L*1.7);weld(g);sculptDone(g);return g}
function sculptGeo(g,d,live){if(!d.sc)return g;sculptBase(g,d);for(let o of d.sc)sculptOp(g,o);sculptDone(g);if(!live&&d.sc.some(o=>o.k===0)){refine(g,g.userData.cell*2,2,34000);sculptDone(g)}return g}
const sculptLod=lod=>lod>=60?84:lod>=36?78:lod>=30?58:46;
const localOf=(a,v)=>a.worldToLocal(v.clone());
function sculptDown(s,ev,h){let e=ed,d=atPart(h?.object.userData.id)||null;if(!d){return false}e.sel=d.id;
 if(!canSculpt(d)){toast(d.rg?'Shape this body in the Body tab. Sculpt works on parts you draw.':'Sculpt works on parts you draw.');return false}
 if((d.sc?.length||0)>420){toast('This part has all the sculpting it can hold.');return false}
 s.snap=snapEdit();s.d=d;s.sc=1;let a=e.model.nodes[d.id].a;s.a=a;s.k=e.sculpt||0;s.r=false;let px=e.span/H;s.rad=max(.01,(e.scSize||70)*px*.62);s.str=e.scStr??.6;
 if(!d.sc){d.sc=[];let g=makeGeo(d,50,true);swapGeo(a,g);d.scNew=1}else swapGeo(a,makeGeo(d,50,true));a.updateMatrixWorld(true);
 s.g=a.geometry;s.p0=s.g.attributes.position.array.slice();let hh=castPart(ev.clientX,ev.clientY,a)||h;s.w0=hh.point.clone();s.c=localOf(a,hh.point);
 s.ops=[];let sp=e.mirror&&!twin(d)?mirrorSpec():null;s.sp=sp;if(s.k===0){s.ops=[{k:0,r:r3v(s.rad),a:1,q:[...arr3(s.c),0,0,0]}];if(sp){let w=reflectV(hh.point.clone(),sp),c=localOf(a,w);if(c.distanceTo(s.c)>s.rad*.12)s.ops.push({k:0,r:r3v(s.rad),a:1,q:[...arr3(c),0,0,0]})}}
 else{s.ops=[{k:s.k,r:r3v(s.rad),a:r3v(s.str),q:[]}];if(sp)s.ops.push({k:s.k,r:r3v(s.rad),a:r3v(s.str),q:[]});dab(s,hh)}return true}
const r3v=v=>round(v*1e4)/1e4,arr3=v=>[r3v(v.x),r3v(v.y),r3v(v.z)];
function swapGeo(a,g){let old=a.geometry;a.geometry=g;for(let c of a.children)if(c.geometry===old&&c.isMesh)c.geometry=g;if(!old.userData.keep)old.dispose();g.userData.keep=false}
function castPart(x,y,a){return cast(x,y).intersectObject(a,false)[0]}
function normalAt(h){let n=h.normal||h.face.normal;return n.clone().normalize()}
function dab(s,h){let a=s.a,c=localOf(a,h.point),n=normalAt(h),q=s.ops[0].q;if(q.length>=1800)return;let last=s.lastC;if(last&&last.distanceTo(c)<s.rad*.16)return;s.lastC=c;let from=q.length;q.push(...arr3(c),...arr3(n));sculptOp(s.g,s.ops[0],from);
 if(s.sp){let w=reflectV(h.point.clone(),s.sp),nw=h.point.clone().add(n.clone().transformDirection(a.matrixWorld)),n2=reflectV(nw,s.sp),c2=localOf(a,w),m=localOf(a,n2).sub(c2).normalize();if(c2.distanceTo(c)>s.rad*.1){let f=s.ops[1].q.length;s.ops[1].q.push(...arr3(c2),...arr3(m));sculptOp(s.g,s.ops[1],f)}}s.dirty=1}
function sculptMove(s,ev){s.now=[ev.clientX,ev.clientY];if(s.hv)return moldMove(s,ev);let e=ed,a=s.a;if(s.k===0){let r=cast(ev.clientX,ev.clientY).ray,k=(s.w0.clone().sub(r.origin).dot(e.dir))/r.direction.dot(e.dir),w=r.origin.clone().addScaledVector(r.direction,k),v=localOf(a,w).sub(s.c);v.clampLength(0,s.rad*3.2+.6);let g=s.g.attributes.position.array;g.set(s.p0);let q=s.ops[0].q;q[3]=r3v(v.x);q[4]=r3v(v.y);q[5]=r3v(v.z);if(s.ops[1]){let v2=localOf(a,reflectV(a.localToWorld(s.c.clone().add(v)),s.sp)).sub(localOf(a,reflectV(a.localToWorld(s.c.clone()),s.sp)));[s.ops[1].q[3],s.ops[1].q[4],s.ops[1].q[5]]=arr3(v2)}for(let o of s.ops)sculptOp(s.g,o);s.dirty=1;return}
 let l=ev.getCoalescedEvents?.();for(let v of l?.length?l.slice(-6):[ev]){let h=castPart(v.clientX,v.clientY,a);if(h)dab(s,h)}}
function sculptTick(s){if(s?.hv)return moldTickOn(s);if(s?.sc&&s.dirty){s.dirty=0;sculptDone(s.g)}}
function sculptUp(s,cancel){if(s.hv)return moldUp(s,cancel);let d=s.d,ops=s.ops.filter(o=>o.k===0?HY(o.q[3],o.q[4],o.q[5])>1e-3:o.q.length);delete d.scNew;if(cancel||!ops.length){if(!d.sc?.length)delete d.sc;restoreEdit(s.snap);return}
 d.sc.push(...ops);s.g.computeBoundingBox();let b=s.g.boundingBox;d.bb=[b.min.x,b.min.y,b.max.x,b.max.y,max(-b.min.z,b.max.z)].map(r3v);let t=ed.mirror&&twin(d);if(t){t.sc=copy(d.sc);t.bb=[...d.bb]}checkpoint(s.snap);rebuild();studioUI();sfx('draw')}

/* ---------- brush work ---------- */
function uvSize(g){let u=g.userData;if(u.us)return u.us;let p=g.attributes.position,t=g.attributes.uv,ix=g.index?.array,n=(ix?ix.length:p.count)/3,U=0,V0=0,wu=0,wv=0,st=max(1,Math.floor(n/900)),a=V(),b=V(),c=V();if(!t)return u.us=[1,1];for(let i=0;i<n;i+=st){let [A,B,D]=[0,1,2].map(k=>ix?ix[i*3+k]:i*3+k);a.fromBufferAttribute(p,A);b.fromBufferAttribute(p,B);c.fromBufferAttribute(p,D);let x1=t.getX(B)-t.getX(A),y1=t.getY(B)-t.getY(A),x2=t.getX(D)-t.getX(A),y2=t.getY(D)-t.getY(A),q=x1*y2-x2*y1;if(abs(q)<1e-9)continue;let e1=b.clone().sub(a),e2=c.clone().sub(a),du=e1.clone().multiplyScalar(y2/q).addScaledVector(e2,-y1/q),dv=e2.clone().multiplyScalar(x1/q).addScaledVector(e1,-x2/q),w=e1.cross(e2).length();U+=du.length()*w;wu+=w;V0+=dv.length()*w}return u.us=[max(.001,U/(wu||1)),max(.001,V0/(wu||1))]}
function readyInk(d){let g=ed.model.nodes[d.id].a.geometry,[u,v]=uvSize(g);if(d.two)u/=2;if(d.form>2&&!d.ar){d.ar=round(clamp(u/v,.2,5)*1e3)/1e3;let t=ed.mirror&&twin(d);if(t)t.ar=d.ar}if(d.form<2){let e=extent(outlinePoints(d));u=e.w;v=e.h}let ar=artAspect(d);return max(v*ar,v,u/ar<=v?u:0)}
function brushPoint(s,ev){let e=ed,x=ev.clientX,y=ev.clientY,b=e.brush||0;
 if(s.sx===undefined||s.px===undefined){s.px=x;s.py=y}else{let k=1-(e.steady||0)*.86;s.px=mix(s.px,x,k);s.py=mix(s.py,y,k)}x=s.px;y=s.py;
 let press=ev.pointerType==='pen'?(.25+ev.pressure*1.45)*(1+.004*HY(ev.tiltX||0,ev.tiltY||0)):1,h=hit(x,y);
 let mark=(h,key)=>{let id=h?.object.userData.id,d=id&&atPart(id),m=s.inks;
  if(d&&h.uv&&id!==s.d.id&&(e.across===false||key||m.has((twin(d)?.id||'')+'')))d=null;if(d&&b>=16&&id!==s.d.id)d=null;
  if(!d||!h.uv){for(let q of m.values())if(q.pts.at(-1)&&b<16)q.pts.push(null);return}
  let q=m.get(id+key);if(!q){q={col:e.col,b,pts:[]};if((e.op??1)<.99)q.a=round((e.op??1)*100)/100;if(e.relief&&!noFx.has(b)&&b!==12)q.r=round(e.relief*100)/100;q.unit=512*(e.span/H)/readyInk(d);if(!d.strokes.length&&!d.ar&&d.form>2)readyInk(d);d.strokes.push(q);m.set(id+key,q);(s.live??=new Map).set(d.id,q);(s.touch??=new Set).add(d)}
  for(let [k,o] of m)if(k!==id+key&&k.endsWith(key||'')&&(key||!k.includes('|'))&&o.pts.at(-1)&&b<16)o.pts.push(null);
  let z=[round(h.uv.x*8192)/8192,round((1-h.uv.y)*8192)/8192,round(e.size*q.unit*press*10)/10],l=q.pts.at(-1);if(l&&b<16&&HY(l[0]-z[0],l[1]-z[1])>.3)q.pts.push(null);if(l&&HY((l[0]-z[0]),(l[1]-z[1]))*512<max(.5,z[2]*.03))return;if(q.pts.length<1800)q.pts.push(z)};
 mark(h,'');
 if(e.mirror&&!twin(s.d)){let sp=mirrorSpec(),r=cast(x,y),a=e.model.nodes[s.d.id].a;r.ray.origin.copy(reflectV(r.ray.origin,sp));r.ray.direction.setComponent(sp.i,-r.ray.direction.getComponent(sp.i));let g=r.intersectObjects(e.model.list.map(n=>n.a),false)[0];mark(g?.object.userData.id===s.d.id?g:null,'|m')}}
function paintDown(s,ev){let e=ed;s.inks=new Map;brushPoint(s,ev);s.r=true;e.recent=[e.col,...(e.recent||[]).filter(c=>c!==e.col)].slice(0,6)}
function paintTick(s){for(let d of s.touch||[]){let l=[...s.inks].filter(([k])=>k.split('|')[0]===d.id).map(q=>q[1]);if(l.length>1){styleNow=lookOf(ed.parts).s;s.live.delete(d.id);try{refreshPart(d)}finally{styleNow=0}sheets.delete(d.strokes)}else liveInk(d,l[0])}}
function paintUp(s){let all=[...(s.touch||[])];for(let d of all){d.strokes=d.strokes.filter(q=>q.pts.some(Boolean));for(let q of s.inks.values()){delete q.unit;while(q.pts.length&&!q.pts.at(-1))q.pts.pop()}d.strokes=d.strokes.filter(q=>q.pts.length)}s.live=null;for(let d of all)syncPaint(d)}
function dropper(x,y){let h=hit(x,y),d=h&&atPart(h.object.userData.id);if(!d)return;let c=isFlesh(d)?tissueColor(d):d.col;if(h.uv&&(d.strokes.length||d.img)){let S=sheet(d,isKit(d)||!!tissueOf(d),artSize(),c),q=S.g.getImageData(clamp(Math.floor(h.uv.x*S.c.width),0,S.c.width-1),clamp(Math.floor((1-h.uv.y)*S.c.height),0,S.c.height-1),1,1).data;if(q[3]>40)c='#'+[q[0],q[1],q[2]].map(v=>v.toString(16).padStart(2,'0')).join('')}ed.col=c;ed.drop=false;ed.recent=[c,...(ed.recent||[]).filter(z=>z!==c)].slice(0,6);sfx('coin');studioUI()}

/* ---------- front and back painted apart ---------- */
function setTwo(d,on){if(!!d.two===on||d.form>1||d.rg)return;d.two=on||undefined;let half=(s,o)=>({...s,lo:s.b===16?o*.5:undefined,hi:s.b===16?(o+1)*.5:undefined,pts:s.pts.map(p=>p&&[p[0]*.5+o*.5,p[1],p[2]])});
 if(on)d.strokes=d.strokes.flatMap(s=>[half(s,0),half(s,1)]);else{delete d.two;d.strokes=d.strokes.filter(s=>(s.pts.find(Boolean)?.[0]||0)<.5).map(s=>{let q={...s,pts:s.pts.map(p=>p&&[clamp(p[0]*2,0,1),p[1],p[2]])};delete q.lo;delete q.hi;return q})}
 for(let s of d.strokes)for(let k of ['lo','hi'])if(s[k]===undefined)delete s[k]}

