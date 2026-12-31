/* ================================================================
   041 · SOLID PIECES · square, rounded, round or puffy
   d.bx = {s: 0 puffy · 1 rounded · 2 square · 3 round, r: how round the edges are,
           z: [[back,front]…] the piece from the side, bottom to top,
           v: [front, back, side, top, bottom] where each picture lies on the sheet}
   ================================================================ */
const solidNames=[[2,'Square'],[1,'Rounded'],[3,'Round'],[0,'Puffy']];
/* the drawn outline as one left and one right edge per height, or null when it is no simple column */
function outlineRows(p,n){let {b,d,h}=extent(p),L=[],two=0;for(let i=0;i<n;i++){let y=b+h*clamp(i/(n-1),.0015,.9985),x=[];for(let j=0;j<p.length;j++){let [x0,y0]=p[j],[x1,y1]=p[(j+1)%p.length];if((y0<=y)!==(y1<=y))x.push(x0+(x1-x0)*(y-y0)/(y1-y0))}if(!x.length){L.push(L.at(-1)||[0,0]);continue}x.sort((a,c)=>a-c);if(x.length>2)two++;L.push([x[0],x.at(-1)])}return {L,b,h,ok:two<=n*.06}}
function solidGeo(d,lod){let bx=d.bx,p=contours(d),e=extent(p),s=bx.s,D=max(.002,d.dep),mods=modPoints(d),R=outlineRows(p,64),tri=[],P=[];
 let push=(...q)=>{let i=P.length/3;for(let v of q)P.push(...v);return i},quad=(a,b,c,f)=>{tri.push(a,b,c,a,c,f)};
 if(!mods.length&&(R.ok||s===3)){
  let at=y=>{let u=clamp((y-R.b)/(R.h||1),0,1)*63,i=min(62,Math.floor(u)),t=u-i;return [mix(R.L[i][0],R.L[i+1][0],t),mix(R.L[i][1],R.L[i+1][1],t)]},zq=bx.z,zAt=y=>{if(!zq)return [-D,D];let u=clamp((y-R.b)/(R.h||1),0,1)*(zq.length-1),i=min(zq.length-2,Math.floor(u)),t=u-i;return [mix(zq[i][0],zq[i+1][0],t)*D,mix(zq[i][1],zq[i+1][1],t)*D]};
  let mw=0;for(let q of R.L)mw=max(mw,q[1]-q[0]);let hh=R.h/2,small=min(mw/2,D,hh),round9=s===3||s===0,re=s===0?hh*.98:s===2?small*.035:small*clamp(bx.r??.3,0,1)*(s===3?.6:.98),rc=s===2?small*.035:min(mw/2,D)*clamp(bx.r??.3,0,1);
  let Y=[],K=s===0?9:s===2?1:4,nm=max(2,round(lod*.42*min(1,R.h/max(mw,R.h,D*2))));for(let i=0;i<=K;i++)Y.push(R.b+re*(1-cos(PI/2*i/K)));for(let i=1;i<nm;i++)Y.push(mix(R.b+re,R.b+R.h-re,i/nm));for(let i=K;i>=0;i--)Y.push(R.b+R.h-re*(1-cos(PI/2*i/K)));Y=Y.filter((y,i)=>!i||y-Y[i-1]>1e-6);
  let KC=round9?(s===0?7:max(4,round(lod/7))):s===2?1:4,rings=[],lowX=at(R.b+re),topX=at(R.b+R.h-re);
  for(let y of Y){let q=min(y-R.b,R.b+R.h-y),ins=q<re?re-Math.sqrt(max(0,re*re-(re-q)**2)):0,[x0,x1]=at(y),[z0,z1]=zAt(y),w0=(x1-x0)/2,cx=(x0+x1)/2;if(ins>0){let m=y<R.b+hh?lowX:topX,hw=(m[1]-m[0])/2;if(s===0){let k=Math.sqrt(max(0,1-(1-q/re)**2));w0=min(w0,hw*max(.02,k))}else w0=min(w0,max(hw-ins,.02*hw))}
   let hz=(z1-z0)/2,cz=(z0+z1)/2;hz=s===0?hz*max(.02,q<re?Math.sqrt(max(0,1-(1-q/re)**2)):1):max(.03*hz,hz-ins);let rx=round9?w0:min(rc,w0*.98),rz=round9?hz:min(rc,hz*.98);if(!round9&&s!==2){let k=min(rx,rz);rx=rz=k}let g=[];
   for(let c=0;c<4;c++){let sx=[1,-1,-1,1][c],sz=[1,1,-1,-1][c];for(let i=0;i<=KC;i++){if(round9&&i===KC)break;let a=PI/2*(c+i/KC),ca=cos(a),sa=sin(a);if(s===0){let f=v=>Math.sign(v)*abs(v)**.82;ca=f(ca);sa=f(sa)}g.push([cx+sx*(w0-rx)+ca*rx,y,cz+sz*(hz-rz)+sa*rz])}}rings.push(g)}
  let n=rings[0].length,I=rings.map(g=>push(...g));for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){let k=(i+1)%n;quad(I[j]+i,I[j+1]+i,I[j+1]+k,I[j]+k)}
  for(let [j,up] of [[0,0],[rings.length-1,1]]){let g=rings[j],c=push([g.reduce((a,q)=>a+q[0],0)/n,g[0][1],g.reduce((a,q)=>a+q[2],0)/n]);for(let i=0;i<n;i++){let k=(i+1)%n;up?tri.push(c,I[j]+k,I[j]+i):tri.push(c,I[j]+i,I[j]+k)}}
 }else{let q=p;if(T.ShapeUtils.area(p.map(([x,y])=>new T.Vector2(x,y)))<0)q=[...p].reverse();let small=min(e.w,e.h)*.5,r=min(D*.96,small*.45)*(s===2?.04:clamp(bx.r??.3,.04,1)),shape=new T.Shape(q.map(([x,y])=>new T.Vector2(x,y)));for(let m of mods)if(m.cut)shape.holes.push(new T.Path(m.p.map(([x,y])=>new T.Vector2(x,y))));
  let g=new T.ExtrudeGeometry(shape,{depth:max(.001,2*(D-r)),bevelSegments:s===2?1:4,bevelSize:r*.9,bevelOffset:-r*.9,bevelThickness:r,steps:1,curveSegments:1});g.translate(0,0,-D+r);let a=g.attributes.position,zq=bx.z;for(let i=0;i<a.count;i++){let z=a.getZ(i),y=a.getY(i);if(zq){let u=clamp((y-e.b)/e.h,0,1)*(zq.length-1),k=min(zq.length-2,Math.floor(u)),t=u-k,z0=mix(zq[k][0],zq[k+1][0],t),z1=mix(zq[k][1],zq[k+1][1],t);z=mix(z0,z1,(z/D+1)/2)*D}P.push(a.getX(i),y,z);tri.push(i)}g.dispose()}
 return solidSkin(d,e,P,tri)}
/* flat sides stay flat, round ones stay round, and each side looks at its own picture */
function solidSkin(d,e,P,tri){let D=max(.002,d.dep),v=d.bx.v,nt=tri.length/3,FN=new Float32Array(nt*3),at=new Map,key=i=>round(P[i*3]*2e4)+','+round(P[i*3+1]*2e4)+','+round(P[i*3+2]*2e4),K=Array(P.length/3);for(let i=0;i<K.length;i++)K[i]=key(i);
 let keep=[];for(let t=0;t<nt;t++){let [a,b,c]=[tri[t*3],tri[t*3+1],tri[t*3+2]].map(i=>i*3),ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=HY(x,y,z);if(l<1e-12)continue;let k=keep.length;keep.push(t);FN[t*3]=x/l;FN[t*3+1]=y/l;FN[t*3+2]=z/l;for(let j=0;j<3;j++){let q=K[tri[t*3+j]],o=at.get(q);if(!o)at.set(q,o=[]);o.push([t,l])}}
 let W=[],N=[],S=[],U=[],pb=(u,w,c)=>c?[c[0]+(c[2]-c[0])*clamp(u,0,1),c[1]+(c[3]-c[1])*clamp(w,0,1)]:null;
 for(let t of keep){let nx=FN[t*3],ny=FN[t*3+1],nz=FN[t*3+2],f=abs(ny)>.74?(ny>0?3:4):abs(nx)>abs(nz)*1.08?2:nz>=0?0:1;
  for(let j=0;j<3;j++){let i=tri[t*3+j],x=P[i*3],y=P[i*3+1],z=P[i*3+2],a=[0,0,0],b=[0,0,0];for(let [o,l] of at.get(K[i])){let c=FN[o*3]*nx+FN[o*3+1]*ny+FN[o*3+2]*nz;b[0]+=FN[o*3];b[1]+=FN[o*3+1];b[2]+=FN[o*3+2];if(c>.76){a[0]+=FN[o*3]*l;a[1]+=FN[o*3+1]*l;a[2]+=FN[o*3+2]*l}}let m=HY(...a)||1,h=HY(...b)||1;W.push(x,y,z);N.push(a[0]/m,a[1]/m,a[2]/m);S.push(b[0]/h,b[1]/h,b[2]/h);
   let ux=(x-e.a)/e.w,uy=(y-e.b)/e.h,uz=(D-z)/(2*D);if(v){let c=v[f];U.push(...(f===0?pb(ux,uy,c):f===1?pb(1-ux,uy,c):f===2?pb(uz,uy,c):f===3?pb(ux,uz,c):pb(ux,1-uz,c)))}else{if(f===2)ux=nx>0?.95:.05;if(f>2)uy=f===3?.95:.05;U.push(d.two?(ux+(nz<-.02?1:0))*.5:ux,uy)}}}
 let g=new T.BufferGeometry;for(let [n,a,c] of [['position',W,3],['normal',N,3],['uv',U,2],['sn',S,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,c));return g}
function cleanSolid(d){let b=d.bx;if(b===undefined)return;let n=(v,a,c)=>Number.isFinite(v)?clamp(v,a,c):a;if(!b||typeof b!=='object'||![0,1,2,3].includes(b.s)||d.rg||d.form>2){delete d.bx;return}let q={s:b.s,r:n(b.r??.3,0,1)};if(Array.isArray(b.z)&&b.z.length>1&&b.z.length<=40&&b.z.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))q.z=b.z.map(p=>p.map(v=>clamp(v,-1.5,1.5)));if(d.img&&Array.isArray(b.v)&&b.v.length===5&&b.v.every(c=>Array.isArray(c)&&c.length===4&&c.every(Number.isFinite)))q.v=b.v.map(c=>c.map(v=>clamp(v,0,1)));if(b.n&&typeof b.n==='string')q.n=b.n.slice(0,24);d.bx=q}

