/* ================================================================
   PROFILE · a picture from the side becomes a whole body:
   one visible arm, leg, wing, ear or eye stands for both
   ================================================================ */
/* which way the feet point: below zero is left */
function pwToes(){let p=pw,{w,h,lab}=p,y0=1e9,y1=-1,l=[],r=[],a=1e9,b=-1;for(let y=0;y<h;y++){let u=1e9,v=-1;for(let x=0;x<w;x++)if(lab[y*w+x]){u=min(u,x);v=max(v,x)}l.push(u);r.push(v);if(v>=0){y0=min(y0,y);y1=y;a=min(a,u);b=max(b,v)}}let H1=y1-y0+1,W1=b-a+1;if(H1<W1*1.2)return 0;let row=(p0,p1)=>{let L=[],R=[];for(let y=max(0,round(y1-H1*p1));y<=y1-H1*p0;y++)if(r[y]>=0){L.push(l[y]);R.push(r[y])}return L.length?[min(...L),max(...R),L.sort((x,y)=>x-y)[L.length>>1],R.sort((x,y)=>x-y)[R.length>>1]]:[0,0,0,0]},f=row(0,.055),k=row(.09,.15);return ((f[1]-k[3])-(k[2]-f[0]))/W1}
const pwSided=()=>pw.o.face==='left'||pw.o.face==='right';
/* the clearer of two twins is used for both sides; a half-hidden far one steps aside */
function pwCohere(Z){let own=z=>{let c=0;for(let v of z.own)c+=v;return c},drop=new Set,kids=z=>{drop.add(z);for(let q of Z)if(q.up===z&&!drop.has(q))kids(q)},size=z=>own(z)+Z.filter(q=>q.up===z&&(q.seg||['Hand','Foot'].includes(q.role))).reduce((a,q)=>a+size(q),0),heads=r=>Z.filter(z=>z.role===r&&!z.seg&&z.up&&z.up.role!==r);
 for(let r of ['Arm','Wing','Ear']){let l=heads(r).sort((a,b)=>size(b)-size(a));for(let z of l.slice(1))if(r!=='Ear'||l.length===2&&z.up===l[0].up)kids(z)}
 let l=heads('Leg');if(l.length===2&&(pw.who?.legs===2||size(l[0])&&min(size(l[0]),size(l[1]))<max(size(l[0]),size(l[1]))*.72&&pw.who?.legs!==4)){l.sort((a,b)=>size(b)-size(a));kids(l[1])}
 let fw=pw.o.face==='left'?-1:1,e=heads('Eye').sort((a,b)=>(b.cx-a.cx)*fw);for(let z of e.slice(1))if(z.up===e[0].up)kids(z);
 let o=Z.filter(z=>!drop.has(z));for(let z of o)if(['Wing','Ear','Wheel'].includes(z.role)&&!z.over&&!z.seg&&z.up){z.z=1;z.solo=1}
 if(pw.who?.legs===4){let g=o.filter(z=>z.role==='Leg'&&!z.seg&&z.up);if(g.length===2)for(let z of g)z.alone=1}return o}

/* ---------- characters saved before this version ---------- */
function healParts(l){let B=l.find(d=>d.type==='Body')||l[0];if(!B?.img||l.some(d=>d.rg))return false;let N=V(0,0,1).applyQuaternion(Q(...B.q)),hit=false,by=id=>id&&l.find(d=>d.id===id);if(abs(N.x)<.7)return false;
 if(looksBack(l)){let c=V(...B.pos),q=Q().setFromAxisAngle(V(0,1,0),PI);for(let d of l){for(let f of ['pos','joint'])d[f]=V(...d[f]).sub(c).applyQuaternion(q).add(c).toArray();d.q=q.clone().multiply(Q(...d.q)).normalize().toArray();if(d.twin)d.mc=2*c.x-(Number.isFinite(d.mc)?d.mc:c.x)}hit=true}
 let X=B.pos[0],spec={i:0,c:X,root:B.id};for(let r of ['Arm','Leg','Wing']){let roots=l.filter(d=>d.type===r&&!d.kit&&by(d.parent)&&by(d.parent).type!==r);if(!roots.length||roots.some(d=>by(d.twin))||roots.length>1)continue;let d=roots[0],tree=[d],ids=new Set([d.id]);for(let z of l)if(ids.has(z.parent)&&!ids.has(z.id)){ids.add(z.id);tree.push(z)}if(l.length+tree.length>MAXP)continue;let off=d.pos[0]-X,want=by(d.parent).dep*(r==='Leg'?.62:.92);if(abs(off)<want*.4){let k=(off<0?-1:1)*want-off;for(let z of tree){z.pos[0]+=k;z.joint[0]+=k}}let map={};for(let z of tree){let m=mirroredData(z,uid(),spec,map[z.parent]||z.parent);map[z.id]=m.id;l.push(m)}hit=true}
 for(let d of l)if(d.type==='Wing'&&!d.kit&&healWing(d))hit=true;return hit}
function healWing(d){let q=Q(...d.q),N=V(0,0,1).applyQuaternion(q);if(abs(N.x)<.72)return false;let P=d.p.map(a=>V(a[0],a[1],0).applyQuaternion(q).add(V(...d.pos))),m=P.reduce((a,v)=>a.add(v),V()).multiplyScalar(1/P.length),A=null,b=0;for(let u of P)for(let v of P){let k=HY(u.y-v.y,u.z-v.z);if(k>b){b=k;A=[u,v]}}if(!A)return false;let j=V(...d.joint);if(HY(j.y-m.y,j.z-m.z)>b*.24)return false;let [u,v]=A,f=abs(u.z-v.z)>b*.35?(u.z>v.z?u:v):u.y<v.y?u:v,g=m.clone().lerp(f,.8);d.joint=[d.joint[0],g.y,g.z];return true}
function healTeam(){let n=0;for(let h of db.team||[]){if(h.hl>=24||!Array.isArray(h.parts))continue;try{let l=copy(h.parts);if(healParts(l)){sortParts(l);validateParts(l);h.parts=l;n++}h.hl=24}catch(e){console.warn('heal',e)}}if(n)save(true);return n}
