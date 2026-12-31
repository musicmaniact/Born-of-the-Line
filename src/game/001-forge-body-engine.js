/* ================================================================
   THE FORGE · body engine
   A creature is still a tree of parts, so joints, mirror, paint, combat
   and saves all keep working. Two new volumes join Inflate/Extrude/Lathe:
   form 10 = flesh (a bone with named muscles and fat, fused into one skin)
   form 11 = kit   (a ready-made object from the arsenal)
   ================================================================ */
const FLESH=10,KIT=11,MAXP=160;
const isRig=d=>!!d?.rg,isFlesh=d=>d?.form===FLESH,isKit=d=>d?.form===KIT;
const tissues=['Skin','Muscle','Bone','Machine'],tissueCol=['','#c23a35','#efe3c4','#8d9bb0'];
let peel=0;                                   // studio x-ray: 0 skin, 1 muscle, 2 skeleton
const tissueOf=d=>isFlesh(d)?(ed&&peel?peel:veil.size&&veil.has(d.id)?4:(d.rg?.ts??d.ts??0)):0;
const tissueColor=d=>{let t=tissueOf(d);return !t?d.col:(d.tc&&t===(d.rg?.ts??0)?d.tc:tissueCol[t])};

/* ---------- mesh builder: merges coloured primitives ---------- */
const linC={};function linear(c){return linC[c]??=new T.Color(c).toArray()}
function tone(c){ // m main · d dark main · l light main · '#hex' fixed · '!#hex' glowing
 if(c==='m')return [1,1,1,1];if(c==='d')return [.42,.42,.5,1];if(c==='l')return [1.5,1.5,1.45,1];
 if(c[0]==='!')return [...linear(c.slice(1)),2];return [...linear(c),0]}
class Kit{
 constructor(){this.pos=[];this.nor=[];this.sn=[];this.kc=[];this.idx=[];this.subs=[]}
 add(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){
  let P=g.attributes.position,N=g.attributes.normal,n=P.count,base=this.pos.length/3,k=tone(c),hash=new Map(),keys=[];
  for(let i=0;i<n;i++){let key=round(P.getX(i)*2e3)+','+round(P.getY(i)*2e3)+','+round(P.getZ(i)*2e3);keys.push(key);
   let a=[N.getX(i),N.getY(i),N.getZ(i)],h=hash.get(key);if(!h)hash.set(key,h={s:[0,0,0],l:[]});
   if(!h.l.some(b=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]>.97)){h.l.push(a);for(let j=0;j<3;j++)h.s[j]+=a[j]}}
  let m=new T.Matrix4().compose(V(x,y,z),Q().setFromEuler(new T.Euler(rx,ry,rz)),V(sx,sy,sz)),nm=new T.Matrix3().getNormalMatrix(m),v=V();
  for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);this.pos.push(v.x,v.y,v.z);
   v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();this.nor.push(v.x,v.y,v.z);
   let s=hash.get(keys[i]).s;v.set(...s);if(v.lengthSq()<1e-6)v.fromBufferAttribute(N,i);v.applyMatrix3(nm).normalize();this.sn.push(v.x,v.y,v.z);this.kc.push(...k)}
  let I0=g.index?Array.from(g.index.array):Array.from({length:n},(_,i)=>i);
  if(m.determinant()<0)for(let i=0;i<I0.length;i+=3)this.idx.push(base+I0[i],base+I0[i+2],base+I0[i+1]);else for(let i of I0)this.idx.push(base+i);
  g.dispose();return this}
 box(c,w,h,d,x,y,z,rx,ry,rz){return this.add(new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz)}
 cyl(c,a,b,h,x,y,z,rx,ry,rz,n=14){return this.add(new T.CylinderGeometry(b,a,h,n),c,x,y,z,rx,ry,rz)}
 ball(c,r,x,y,z,rx,ry,rz,n=14){let [a,b,d]=Array.isArray(r)?r:[r,r,r];return this.add(new T.SphereGeometry(1,n,max(6,n*.7|0)),c,x,y,z,rx,ry,rz,a,b,d)}
 dome(c,r,x,y,z,rx,ry,rz,k=.5){let [a,b,d]=Array.isArray(r)?r:[r,r,r];return this.add(new T.SphereGeometry(1,16,9,0,TAU,0,PI*k),c,x,y,z,rx,ry,rz,a,b,d)}
 tor(c,R,r,x,y,z,rx,ry,rz,arc=TAU,n=22){return this.add(new T.TorusGeometry(R,r,8,n,arc),c,x,y,z,rx,ry,rz)}
 plate(c,o,dep,x,y,z,rx,ry,rz,bv=.25){let s=new T.Shape(o.map(([x,y])=>new T.Vector2(x,y))),b=dep*bv,g=new T.ExtrudeGeometry(s,{depth:dep-2*b,bevelThickness:b,bevelSize:b,bevelSegments:1,steps:1,curveSegments:4});g.translate(0,0,-dep/2+b);return this.add(g,c,x,y,z,rx,ry,rz)}
 blade(c,o,dep,x,y,z,rx,ry,rz,lod=22){return this.add(inflate(o,dep,lod),c,x,y,z,rx,ry,rz)}
 lathe(c,prof,x,y,z,rx,ry,rz,n=16){return this.add(new T.LatheGeometry(prof.map(p=>new T.Vector2(...p)),n),c,x,y,z,rx,ry,rz)}
 cord(c,pts,rad,seg=18,sides=8,flat=1){ // tapered tube through points; rad is a number or r(t)
  let cv=new T.CatmullRomCurve3(pts.map(p=>V(...p))),R=typeof rad==='function'?rad:()=>rad,fr=cv.computeFrenetFrames(seg,false),pos=[],nor=[],id=[];
  for(let i=0;i<=seg;i++){let t=i/seg,o=cv.getPointAt(t),r=R(t);for(let j=0;j<=sides;j++){let a=j/sides*TAU,n=fr.normals[i].clone().multiplyScalar(cos(a)).addScaledVector(fr.binormals[i],sin(a)*flat);pos.push(o.x+n.x*r,o.y+n.y*r,o.z+n.z*r);n.normalize();nor.push(n.x,n.y,n.z)}}
  let w=sides+1;for(let i=0;i<seg;i++)for(let j=0;j<sides;j++){let a=i*w+j,b=a+w;id.push(a,a+1,b,b,a+1,b+1)}
  for(let e of [0,1]){let o=cv.getPointAt(e),t=cv.getTangentAt(e).multiplyScalar(e?1:-1),b=pos.length/3;pos.push(o.x,o.y,o.z);nor.push(t.x,t.y,t.z);for(let j=0;j<=sides;j++){let k=(e*seg*w+j)*3;pos.push(pos[k],pos[k+1],pos[k+2]);nor.push(t.x,t.y,t.z)}for(let j=0;j<sides;j++)e?id.push(b,b+1+j,b+2+j):id.push(b,b+2+j,b+1+j)}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(id);return this.add(g,c)}
 spindle(c,p,tendon=null,inset=1){ // a muscle belly with tendons
  let n=12,m=9,pos=[],nor=[],id=[],kc=[],ax=V(...p.b).sub(V(...p.a)),L=max(1e-4,ax.length());ax.divideScalar(L);
  let x=V(1,0,0).addScaledVector(ax,-ax.x);if(x.lengthSq()<.01)x.set(0,0,1).addScaledVector(ax,-ax.z);x.normalize();let z=V().crossVectors(x,ax),k=tone(c),q=tendon?tone(tendon):k;
  for(let i=0;i<=n;i++){let u=i/n,e=L+p.r0+p.r1,s=-p.r0+e*(1-cos(u*PI))/2,t=clamp(s/L,0,1),r=mix(p.r0,p.r1,t)+p.be*4*t*(1-t);
   if(s<0)r=Math.sqrt(max(0,p.r0*p.r0-s*s));if(s>L)r=Math.sqrt(max(0,p.r1*p.r1-(s-L)**2));r*=inset;
   let f=tendon?clamp(1-abs(u-.5)*2.6+.55,0,1):1;f=f*f*(3-2*f);
   for(let j=0;j<=m;j++){let a=j/m*TAU,d=x.clone().multiplyScalar(cos(a)*p.sx).addScaledVector(z,sin(a)*p.sz),o=V(...p.a).addScaledVector(ax,s).addScaledVector(d,r);pos.push(o.x,o.y,o.z);
    let nn=x.clone().multiplyScalar(cos(a)/p.sx).addScaledVector(z,sin(a)/p.sz).normalize().multiplyScalar(sin(u*PI)).addScaledVector(ax,-cos(u*PI)).normalize();nor.push(nn.x,nn.y,nn.z);for(let g=0;g<4;g++)kc.push(mix(q[g],k[g],f))}}
  let w=m+1;for(let i=0;i<n;i++)for(let j=0;j<m;j++){let a=i*w+j,b=a+w;id.push(a,b,a+1,b,b+1,a+1)}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(id);
  let s=this.kc.length;this.add(g,c);for(let i=0;i<kc.length;i++)this.kc[s+i]=kc[i];return this}
 // a moving piece: spin, pump, flame, sway, pulse
 sub(type,o,axis,speed,fn){let k=new Kit;fn(k);this.subs.push({type,o,axis,speed,k});return this}
 both(fn){fn(1);fn(-1);return this}
 ring(n,fn){for(let i=0;i<n;i++)fn(i*TAU/n,i);return this}
}
function boxOf(k){let b=new T.Box3,v=V();for(let i=0;i<k.pos.length;i+=3)b.expandByPoint(v.set(k.pos[i],k.pos[i+1],k.pos[i+2]));return b}
function toGeo(k,f=null,nf=null){
 let g=new T.BufferGeometry(),n=k.pos.length/3,P=new Float32Array(k.pos),N=new Float32Array(k.nor),S=new Float32Array(k.sn),U=new Float32Array(n*2);
 if(f)for(let i=0;i<n;i++){let p=f(P[i*3],P[i*3+1],P[i*3+2]);P[i*3]=p[0];P[i*3+1]=p[1];P[i*3+2]=p[2];
  for(let A of [N,S]){let a=A[i*3]*nf[0],b=A[i*3+1]*nf[1],c=A[i*3+2]*nf[2],l=HY(a,b,c)||1;A[i*3]=a/l;A[i*3+1]=b/l;A[i*3+2]=c/l}}
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('sn',new T.BufferAttribute(S,3));g.setAttribute('kc',new T.Float32BufferAttribute(k.kc,4));g.setIndex(k.idx);
 g.computeBoundingBox();let b=g.boundingBox,w=max(.001,b.max.x-b.min.x),h=max(.001,b.max.y-b.min.y);for(let i=0;i<n;i++){U[i*2]=(P[i*3]-b.min.x)/w;U[i*2+1]=(P[i*3+1]-b.min.y)/h}
 g.setAttribute('uv',new T.BufferAttribute(U,2));g.computeBoundingSphere();return g}

/* ---------- kits: templates are cached, then fitted to the part's own size ---------- */
const kitCache={};
function kitTemplate(id){if(kitCache[id])return kitCache[id];let def=kits[id]||kits.spike,k=new Kit;def.make(k);let b=boxOf(k);for(let s of k.subs){let v=V(...s.o),c=boxOf(s.k);if(s.type!=='flame'){c.translate(v);b.union(c)}}
 return kitCache[id]={k,c:b.getCenter(V()),h:b.getSize(V()).multiplyScalar(.5).max(V(.004,.004,.004)),def}}
function fitKit(d){
 let {k,c,h}=kitTemplate(d.kit),e=extent(d.p),sx=e.w/2/h.x,sy=e.h/2/h.y,sz=d.dep/h.z;
 let f=(x,y,z)=>{x=(x-c.x)*sx+e.x;y=(y-c.y)*sy+e.y;return [x*(1+d.taper*y)+d.bend*y*y,y,(z-c.z)*sz]};
 return {geo:toGeo(k,f,[1/sx,1/sy,1/sz]),subs:k.subs.map(s=>{let o=f(...s.o);return {...s,at:o,geo:toGeo(s.k,(x,y,z)=>[x*sx,y*sy,z*sz],[1/sx,1/sy,1/sz]),k:null}})}}
function kitOutline(id,u=1){let {h}=kitTemplate(id);return presetPoints(3,0,0,h.x*2*u,h.y*2*u).map(p=>p.slice(0,2))}

/* ---------- materials ---------- */
const glNoise=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float cell(vec3 x){vec3 i=floor(x),f=fract(x);float d=9.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)for(int c=-1;c<=1;c++){vec3 g=vec3(a,b,c);vec3 r=g+.5+.42*(vec3(h3(i+g),h3(i+g+7.1),h3(i+g+13.7))*2.-1.)-f;d=min(d,dot(r,r));}return sqrt(d);}
`;
const finishGL=['',
'outgoingLight+=vec3(.14,.17,.19)*step(.7,l)*step(l,.81);',
'outgoingLight*=.93+.07*step(.0,sin(vLocal.x*47.+sin(vLocal.y*17.)));',
'outgoingLight+=.22*diffuseColor.rgb+.24*vec3(.55,1.,.92)*edge;',
'outgoingLight+=.24*step(.95,l);',
'outgoingLight*=.86+.14*step(.0,sin(24.*vLocal.y+3.*vLocal.x));',
// scales
`{vec2 p=vec2((vLocal.x+vLocal.z*.8)*9.,vLocal.y*11.);float row=floor(p.y);p.x+=mod(row,2.)*.5;vec2 f=fract(p)-vec2(.5,1.);float r=length(f*vec2(1.,.85));outgoingLight*=mix(1.,.72,smoothstep(.5,.62,r)*step(r,.95));outgoingLight+=.07*diffuseColor.rgb*step(r,.32);}`,
// fur
`{float s=n3(vec3(vLocal.x*26.,vLocal.y*6.,vLocal.z*26.)),q=n3(vLocal*5.);outgoingLight*=.8+.34*smoothstep(.3,.72,s*.7+q*.3);}`,
// spots
`{float c=cell(vLocal*4.2);outgoingLight*=mix(.5,1.,smoothstep(.30,.34,c));}`,
// tiger
`{float s=sin(vLocal.y*17.+n3(vLocal*3.4)*7.+abs(vLocal.x)*5.);outgoingLight*=mix(.30,1.,smoothstep(-.62,-.5,s));}`,
// camo
`{float a1=step(.52,n3(vLocal*3.1)),b1=step(.6,n3(vLocal*3.7+9.));outgoingLight*=mix(1.,.66,a1);outgoingLight*=mix(vec3(1.),vec3(.68,.62,.5),b1);}`,
// carbon
`{vec2 p=floor(vec2(vLocal.x+vLocal.z,vLocal.y)*24.);float w=mod(p.x+p.y,2.);outgoingLight*=.62+.22*w;outgoingLight+=.2*step(.9,l)+.12*edge;}`,
// circuit
`{vec3 p=vLocal*6.;vec3 f=abs(fract(p)-.5);float k=h3(floor(p));float ln=k<.34?f.x:k<.67?f.y:f.z;float g=1.-smoothstep(.035,.06,ln);float nd=1.-smoothstep(.1,.13,length(fract(p.xy)-.5));nd*=step(.72,k);outgoingLight=outgoingLight*.62+vec3(.12,.95,.88)*max(g*.8,nd);}`,
// lava
`{float c=cell(vLocal*3.2);float k=smoothstep(.52,.78,c);outgoingLight=mix(outgoingLight*.55,vec3(1.,.42,.05)+vec3(0.,.4,.1)*smoothstep(.72,.95,c),k);}`,
// holo
`{vec3 r=.5+.5*cos(6.283*(vec3(0.,.33,.67)+N.x*.8+N.y*.6+vLocal.y*.25));outgoingLight=mix(outgoingLight,outgoingLight*.55+r*.62,.62)+.2*step(.9,l);}`,
// crystal
`{vec3 f=floor(vLocal*5.);float k=h3(f+floor(N*3.));outgoingLight*=.8+.5*k;outgoingLight+=vec3(.2,.26,.32)*edge+.3*step(.86,l);}`];
finishes.push('Scales','Fur','Spots','Tiger','Camo','Carbon','Circuit','Lava','Holo','Crystal');
const FIBRE=40,BONEMAT=41,GHOST=42;
finishGL[FIBRE]=`outgoingLight*=.86+.14*smoothstep(-.3,.3,sin(vLocal.x*95.+vLocal.z*70.+sin(vLocal.y*9.)*1.5));outgoingLight+=.1*step(.93,l);`;
finishGL[BONEMAT]=`outgoingLight*=.93+.07*step(.42,n3(vLocal*14.));`;
finishGL[GHOST]=`diffuseColor.a=.13+.6*edge*edge;outgoingLight=diffuseColor.rgb+.35*edge;`;
function toon(col,tex=null,mat=0,kit=false,ghost=false,crease=false){
 let m=new T.MeshBasicMaterial({color:col,map:tex,vertexColors:mat===-1,transparent:ghost,depthWrite:!ghost});m.userData.look=mat;if(crease)m.defines={CREASE:1};
 let fin=finishGL[mat]||'',st=mat===GHOST?0:styleNow,fx=tex?skinFx:null;m.userData.fx=fx;
 let inW=!!(world&&world.w&&!ed&&!thumbing)&&mat!==-1;m.onBeforeCompile=s=>{
 if(inW)Object.assign(s.uniforms,{uS0:WU.uS0,uM0:WU.uM0,uOn:WU.uOn,uShd:WU.uShd,uLp:WU.uLp,uLc:WU.uLc,uDm:WU.uDm,uSun:WU.uSun,uG1:WU.uG1,uLit:WU.uLit,uNz:WU.uNz});if(fx)s.uniforms.uFx={value:fx};
 s.vertexShader='varying vec3 vNor; varying vec3 vLocal;varying vec3 vView;'+(inW?'varying vec3 vWq,vSz,vLg;uniform vec3 uSun;':'')+'\n'+(kit?'attribute vec4 kc;varying vec4 vKc;\n':'')+'\n#ifdef CREASE\nattribute float cav;varying float vCav;\n#endif\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vView=mvPosition.xyz;'+(inW?'vWq=(modelMatrix*vec4(transformed,1.)).xyz;vSz=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vLg=normalize(mat3(viewMatrix)*uSun+vec3(0.,.04,.22));':'')).replace('#include <begin_vertex>',`#include <begin_vertex>
 vLocal=position;${kit?'vKc=kc;':''}
 #ifdef USE_SKINNING
 vNor=transformedNormal;
 #ifdef CREASE
 vCav=cav;
 #endif
 #else
 vNor=normalMatrix*normal;
 #endif`);
 let f=s.fragmentShader;
 if(kit)f=f.replace('#include <map_fragment>',`
 diffuseColor.rgb=mix(vKc.rgb,diffuseColor.rgb*vKc.rgb,clamp(vKc.a,0.,1.));if(vKc.a>1.5)diffuseColor.rgb=vKc.rgb;
 #ifdef USE_MAP
 vec4 ink=texture2D(map,vMapUv);diffuseColor.rgb=mix(diffuseColor.rgb,ink.rgb,ink.a);
 #endif`);
 s.fragmentShader='varying vec3 vNor; varying vec3 vLocal;varying vec3 vView;'+(inW?'varying vec3 vWq,vSz,vLg;uniform sampler2D uNz;uniform highp sampler2DShadow uS0;uniform mat4 uM0;uniform vec4 uOn;uniform vec3 uShd,uG1,uLit;'+tapGL+vfLampGL:'')+(fx?'uniform sampler2D uFx;':'')+'\n#ifdef CREASE\nvarying float vCav;\n#endif\n'+(kit?'varying vec4 vKc;\n':'')+(/n3\(|cell\(|h3\(/.test(fin+(lookGL[st]||''))?glNoise:'')+f.replace('#include <opaque_fragment>',`
 vec3 N=normalize(vNor);float glowA=0.,hgt=0.;
 ${fx?bumpGL:''}
 float l=dot(N,${inW?'normalize(vLg)':'normalize(vec3(-.55,.80,.56))'});
 float fl=clamp(fwidth(l)*.8,.02,.09),a=smoothstep(-.02-fl,-.02+fl,l), b=smoothstep(.50-fl,.50+fl,l), c=smoothstep(.86-fl,.86+fl,l);
 vec3 tint=mix(vec3(.43,.43,.59),vec3(.77,.77,.85),a);
 tint=mix(tint,vec3(1.0,.99,.95),b);
 ${lookGL[st]||''}
 ${inW?'float shW=1.;if(uOn.x>.5)shW=tapS(uS0,(uM0*vec4(vWq+vec3(0.,.25,0.),1.)).xyz*.5+.5,uOn.z);tint=mix(tint*mix(vec3(1.),uShd*1.25,.62),tint,shW);tint=mix(tint,tint*mix(vec3(1.),uShd*1.5,.35),1.-a);{vec3 q=vSz*.42;float pn=texture2D(uNz,q.xy+q.zx*.6).r*.6+texture2D(uNz,(q.zy+q.xz*.5)*2.3).r*.4;outgoingLight*=.945+.11*pn;float gy=smoothstep(-.1,.75,vWq.y);tint*=mix(mix(vec3(.80),uG1*.55+.55,.5),vec3(1.),gy);tint*=mix(vec3(1.),vec3(1.07,.97,.85),a*(1.-smoothstep(fl,.30+fl,l))*shW);}':''}
 vec3 rawC=outgoingLight;outgoingLight=outgoingLight*tint+vec3(.046,.033,.018)*c;${fx?'outgoingLight*=1.+.16*clamp(hgt,-1.,1.);':''}
 #ifdef CREASE
 outgoingLight*=mix(vec3(1.),vec3(.58,.56,.7),smoothstep(.035,.11,vCav));
 #endif
 float edge=1.-smoothstep(.14,.35,abs(N.z));
 outgoingLight+=vec3(.18,.14,.085)*edge*max(.0,N.y+.3)*${st===2||st===5?'.25':'1.'};
 ${inW?'{float fr=1.-clamp(dot(normalize(-vView),N),0.,1.);outgoingLight+=smoothstep(.62,.80,fr)*smoothstep(-.05,.45,l)*shW*(uLit*.10+rawC*.34);}':''}
 ${fin}
 ${kit?'if(vKc.a>1.5)outgoingLight=vKc.rgb*1.06+.25*(1.-edge)*vKc.rgb;':''}
 ${fx?'outgoingLight=mix(outgoingLight,rawC*1.5+.12*vec3(1.),smoothstep(.08,.8,glowA));':''}
 ${inW?'outgoingLight=lampS(outgoingLight,vWq);':''}
 #include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>mat+'/'+(kit?1:0)+'/'+st+'/'+(fx?1:0)+(inW?'w':'');return m}
const edgeSkin=new T.ShaderMaterial({side:T.BackSide,uniforms:edgeMat.uniforms,vertexShader:`uniform vec2 wh;uniform float thick;
#include <skinning_pars_vertex>
void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 p=projectionMatrix*modelViewMatrix*vec4(transformed,1.);vec3 n=normalize(normalMatrix*objectNormal);vec2 d=n.xy;p.xy+=d/(length(d)+.035)*p.w*2.*thick/wh;p.z+=.00015*p.w;gl_Position=p;}`,fragmentShader:edgeMat.fragmentShader});
const edgeHard=new T.ShaderMaterial({side:T.BackSide,uniforms:edgeMat.uniforms,vertexShader:edgeMat.vertexShader.replace('void main','attribute vec3 sn;void main').replace('normalMatrix*normal','normalMatrix*sn'),fragmentShader:edgeMat.fragmentShader});
edgeSkin.userData.keep=edgeHard.userData.keep=true;

/* ---------- anatomy ----------
   Each kind returns volumes in the bone's own space. +Y runs along the bone,
   +Z is the front, -X is the outside of a limb. Names are the muscles you can grow. */
const dnaDefaults={mus:.8,fat:.3,bone:1,torso:1,sh:1,chest:1,waist:1,hip:1,armL:1,armW:1,legL:1,legW:1,hand:1,foot:1,neck:1,head:1,tail:1,pose:0};
const muscleNames={
 uparm:[['delt','Deltoid'],['bi','Biceps'],['tri','Triceps']],forearm:[['brac','Brachioradialis'],['flex','Flexors']],
 thigh:[['quad','Quads'],['tear','Vastus medialis'],['ham','Hamstrings'],['add','Adductors']],shin:[['calf','Calves'],['tib','Tibialis']],shank:[['calf','Tendon']],
 chest:[['pec','Pecs'],['lat','Lats'],['trap','Traps'],['ser','Serratus']],belly:[['abs','Abs'],['obl','Obliques'],['ere','Lower back']],pelvis:[['glu','Glutes']],
 neck:[['scm','Neck']],head:[['jaw','Jaw muscle']],seg:[['ring','Coils']]};
const kindNames={pelvis:'Hips',belly:'Waist',chest:'Chest',neck:'Neck',head:'Head',uparm:'Upper arm',forearm:'Forearm',thigh:'Thigh',shin:'Shin',shank:'Ankle',seg:'Segment',ext:'Extremity'};
const partName=d=>nmOf(d)?nmOf(d):d.rg?(d.rg.k==='ext'?(d.type==='Foot'?'Foot':'Hand'):d.rg.k==='seg'?d.type:kindNames[d.rg.k]):isKit(d)?kits[d.kit]?.n||d.type:d.type;
function rootRig(parts){return parts.find(d=>d.rg?.dna)}
function dnaOf(parts){return {...dnaDefaults,...(rootRig(parts)?.rg.dna||{})}}
function anatomy(d,dna){ // -> [{a,b,r0,r1,be,sx,sz,n}]
 let g=d.rg||d.fl,k=g.k,e=extent(d.p),w=e.w,L=e.h,dp=d.dep*2,R=(w+dp)/4,out=[];
 let M=clamp(dna.mus*(g.ms??1)*(1+(g.tr||0)),0,2.4),F=clamp(dna.fat*(g.ft??1),0,2.4),mu=n=>.12+1.18*M*(g.mu?.[n]??1);
 let n=(x,y,z)=>[x*w/2,y*L,z*dp/2],B=.86+.14*dna.bone;
 let add=(a,b,r0,r1,be=0,nm='',sx=1,sz=1)=>out.push({a:n(...a),b:n(...b),r0:max(.001,r0),r1:max(.001,r1),be:be,n:nm,sx,sz});
 let both=f=>{f(1);f(-1)};
 switch(k){
 case 'uparm':{let b=R*(.55+.26*F)*B,q=R;add([0,-.44,0],[0,.5,0],b,b*.86);
  let m=mu('delt');add([-.22,-.44,0],[-.3,-.02,0],q*(.34+.3*m),q*.14,q*.14*m,'delt',.95,1.12);
  m=mu('bi');add([.05,-.26,.42],[.02,.36,.28],q*.2,q*.17,q*.4*m,'bi');
  m=mu('tri');add([-.05,-.34,-.4],[0,.32,-.24],q*.22,q*.14,q*.4*m,'tri',1.1,.95);break}
 case 'forearm':{let b=R*(.54+.26*F)*B;add([0,-.5,0],[0,.5,0],b,b*.76);
  let m=mu('brac');add([-.34,-.42,.18],[-.12,.3,.06],R*.18,R*.1,R*.36*m,'brac');m=mu('flex');add([.34,-.4,.08],[.1,.3,0],R*.17,R*.1,R*.34*m,'flex');add([-.02,-.38,-.34],[0,.2,-.12],R*.15,R*.08,R*.24*m,'flex');break}
 case 'thigh':{let b=R*(.58+.32*F)*B;add([0,-.46,0],[0,.5,0],b,b*.76);
  let m=mu('quad');add([-.34,-.36,.24],[-.22,.36,.22],R*.24,R*.14,R*.34*m,'quad');add([.02,-.34,.46],[.0,.36,.34],R*.22,R*.13,R*.32*m,'quad');
  m=mu('tear');add([.32,-.02,.28],[.26,.4,.26],R*.12,R*.18,R*.28*m,'tear');
  m=mu('ham');add([-.2,-.36,-.42],[-.22,.36,-.24],R*.22,R*.12,R*.33*m,'ham');add([.18,-.36,-.42],[.2,.36,-.24],R*.2,R*.12,R*.3*m,'ham');
  m=mu('add');add([.4,-.42,-.02],[.3,.05,.0],R*.26,R*.12,R*.18*m,'add');break}
 case 'shin':{let b=R*(.56+.2*F)*B;add([0,-.5,0],[0,.5,0],b,b*.72);
  let m=mu('calf');add([-.3,-.42,-.34],[-.08,.12,-.3],R*.2,R*.1,R*.42*m,'calf');add([.32,-.4,-.32],[.08,.16,-.3],R*.2,R*.1,R*.46*m,'calf');
  m=mu('tib');add([-.14,-.4,.3],[.0,.34,.16],R*.13,R*.08,R*.22*m,'tib');break}
 case 'shank':{let b=R*(.62+.2*F)*B;add([0,-.5,0],[0,.5,0],b,b*.85);let m=mu('calf');add([0,-.46,-.4],[0,.3,-.3],R*.16,R*.09,R*.2*m,'calf');break}
 case 'chest':{let r=dp*.41*(.92+.2*F)*B,s=w*.36/(dp*.41);add([0,-.3,0],[0,.16,-.04],r*.94,r,0,'',s);
  add([-.6,.27,-.06],[.6,.27,-.06],dp*.24*B,dp*.24*B,0,'');
  let m=mu('pec');both(i=>{add([.25*i,.09,.6],[.6*i,.17,.34],dp*(.12+.05*m),dp*.1,dp*.075*m,'pec',1,.95);add([.27*i,.2,.5],[.56*i,.25,.28],dp*(.1+.04*m),dp*.09,dp*.04*m,'pec')});
  m=mu('lat');both(i=>add([.4*i,-.4,-.22],[.74*i,.16,-.28],dp*.07,dp*.12,dp*.19*m,'lat',1,1.05));
  m=mu('trap');both(i=>add([.1*i,.46,-.26],[.66*i,.34,-.2],dp*.13,dp*.1,dp*.13*m,'trap'));
  m=mu('ser');both(i=>{for(let j=0;j<3;j++)add([.62*i,-.34+j*.13,.3-.03*j],[.7*i,-.26+j*.13,.1],dp*.05,dp*.045,dp*.055*m,'ser')});
  if(F>.7)both(i=>add([.34*i,-.1,.6],[.36*i,-.08,.6],dp*.2*(F-.4),dp*.2*(F-.4)));break}
 case 'belly':{let r=dp*.4*(.88+.3*F)*B,s=w*.4/(dp*.4);add([0,-.42,0],[0,.4,0],r*1.02,r,0,'',s);
  let m=mu('abs');both(i=>{for(let j=0;j<3;j++)add([.185*i,-.4+j*.33,.62],[.185*i,-.32+j*.33,.62],w*(.06+.035*min(1.4,m)),w*(.06+.035*min(1.4,m)),w*.025*m,'abs',1.2,.95)});
  m=mu('obl');both(i=>add([.7*i,-.44,.14],[.6*i,.34,.12],dp*.12,dp*.1,dp*.1*m,'obl'));
  m=mu('ere');both(i=>add([.22*i,-.46,-.6],[.24*i,.46,-.56],dp*.1,dp*.1,dp*.06*m,'ere'));
  if(F>.35)add([0,-.22,.25+.3*F],[0,.05,.2+.26*F],dp*.42*F,dp*.34*F,0,'',1.18);break}
 case 'pelvis':{let r=dp*.41*(.94+.22*F)*B,s=w*.36/(dp*.41);add([0,-.1,0],[0,.22,0],r,r*.96,0,'',s);
  let m=mu('glu');both(i=>add([.36*i,.1,-.5],[.42*i,-.3,-.42],dp*.16,dp*.17,dp*.17*m,'glu'));
  if(F>.4)both(i=>add([.62*i,-.05,0],[.62*i,-.2,0],dp*.3*F,dp*.3*F));break}
 case 'neck':{let b=R*(.7+.34*F)*B;add([0,-.6,0],[0,.6,0],b*1.06,b);let m=mu('scm');both(i=>add([.24*i,-.6,.5],[.6*i,.5,-.1],R*.12,R*.12,R*.18*m,'scm'));add([0,-.7,-.4],[0,.4,-.3],R*.3*m,R*.2*m,0,'scm');break}
 case 'head':{let f={sn:0,sw:1,jw:1,br:.5,ck:.4,cr:1,no:0,ea:0,...g.f},c=f.cr;
  if(f.no>.02){let z=f.sn>.02?.8+f.sn*1.5:.8;add([0,.02,z-.06],[0,-.1,z+.06+.12*f.no],w*.035,w*.055*(.5+.6*f.no),0,'',1.1)}
  if(f.ea>.02)both(i=>add([.92*i,-.06,-.08],[.98*i,.1,-.12],w*.05,w*.075*(.5+.6*f.ea),0,'',.6,1.1));
  add([0,.12,-.1],[0,.14,-.1],L*.36*c,L*.36*c,0,'',w*.47/(L*.36),dp*.46/(L*.36));
  let jr=w*.2*(.6+.4*f.jw);add([-.34*f.jw,-.23,.14],[.34*f.jw,-.23,.14],jr,jr,0,'',1,dp/w*.95);add([0,-.27,.2],[0,-.29,.52],jr*1.05,jr*.88,0,'',1.25);
  if(f.sn>.02){let q=w*.21*f.sw;add([0,-.1,.4],[0,-.17,.72+f.sn*1.5],q*1.25,q,0,'',1.12,1);add([0,-.3,.4],[0,-.33,.6+f.sn*1.35],jr*.95,q*.68,0,'',1.05)}
  if(f.br>.02)add([-.44,.15,.62],[.44,.15,.62],w*.07*f.br,w*.07*f.br,w*.05*f.br);
  both(i=>add([.46*i,-.08,.46],[.5*i,-.1,.36],w*.1*(.5+f.ck+F*.6),w*.1*(.5+f.ck+F*.6)));
  let m=mu('jaw');both(i=>add([.62*i,-.02,.1],[.5*i,-.3,.2],w*.06,w*.06,w*.07*m,'jaw'));break}
 default:{let [t0,t1]=g.t||[1,.8],b=R*(.8+.22*F)*B;add([0,-.5,0],[0,.5,0],b*t0,b*t1,0,'',w/(2*R),dp/(2*R));let m=mu('ring')-.25;if(m>.05)both(i=>add([.42*i*t0,-.4,.1],[.42*i*t1,.4,.1],R*.16*t0,R*.16*t1,R*.2*m*t0,'ring'))}
 }
 return out}

/* ---------- skeleton layout: every bone hangs from its parent, so one slider moves everything ---------- */
function frameOf(d){let e=extent(d.p);return {o:V(...d.pos),q:Q(...d.q),s:[max(.01,e.w),max(.01,e.h),max(.01,d.dep*2)]}}
function regionScale(d,a){let g=d.rg,s=g.s||[1,1,1],x=1,y=1,z=1;
 switch(g.k){
 case 'uparm':case 'forearm':x=z=a.armW;y=a.armL;break;case 'thigh':case 'shin':case 'shank':x=z=a.legW;y=a.legL;break;
 case 'chest':x=a.sh;y=a.torso;z=a.chest;break;case 'belly':x=a.waist;y=a.torso;z=(a.waist+a.chest)/2;break;case 'pelvis':x=a.hip;z=(a.hip+a.chest)/2;break;
 case 'neck':y=a.neck;x=z=.6+.4*a.head;break;case 'head':x=y=z=a.head;break;case 'ext':x=y=z=d.type==='Foot'?a.foot:a.hand;break;
 case 'seg':y=a.tail;x=z=.5+.5*a.tail}
 return [x*s[0],y*s[1],z*s[2]]}
const boneOutline=(w,h)=>presetPoints(9,0,0,w,h).map(p=>[p[0],p[1]]);
function layout(parts,fresh=false){
 let a=dnaOf(parts),old=new Map,now=new Map,rx=v=>Q().setFromAxisAngle(V(1,0,0),v);
 for(let d of parts)old.set(d.id,frameOf(d));
 for(let d of parts){let p=now.get(d.parent),po=old.get(d.parent),g=d.rg;
  if(g){let k=regionScale(d,a),w=g.z[0]*k[0],L=g.z[1]*k[1],dp=g.z[2]*k[2],r=Q(...g.r),j,q;
   if(p){j=V(g.at[0]*p.s[0],g.at[1]*p.s[1],g.at[2]*p.s[2]).applyQuaternion(p.q).add(p.o);q=p.q.clone().multiply(r)}else{j=V(...(g.o||[0,0,0]));q=r}
   if(g.bi&&a.pose){let h=a.pose;if(g.k==='belly')q.premultiply(rx(.18*h));if(g.k==='chest')q.premultiply(rx(.42*h));if(g.k==='neck')q.premultiply(rx(-.1*h));if(g.k==='head')q.premultiply(rx(-.42*h));if(g.k==='uparm')q.premultiply(rx(-.55*h))}
   let root=g.k==='pelvis',e=extent(d.p);
   if(fresh||abs(e.w-w)+abs(e.h-L)>1e-6)d.p=isKit(d)?presetPoints(3,0,0,w,L).map(p=>[p[0],p[1]]):boneOutline(w,L);
   d.dep=dp/2;d.q=q.toArray();let o=root?j.clone():V(0,L/2,0).applyQuaternion(q).add(j);d.pos=o.toArray();d.joint=j.toArray();
   now.set(d.id,{o,q,s:[w,L,dp]})}
  else if(p&&po&&(po.o.distanceToSquared(p.o)>1e-14||abs(po.q.dot(p.q))<1-1e-12||po.s.some((v,i)=>abs(v-p.s[i])>1e-7))){
   let inv=po.q.clone().invert(),rel=V(...d.joint).sub(po.o).applyQuaternion(inv),par=parts.find(z=>z.id===d.parent),k=1;
   if(par.rg){rel.set(rel.x*p.s[0]/po.s[0],rel.y*p.s[1]/po.s[1],rel.z*p.s[2]/po.s[2]);let c=par.rg.k==='head'||par.rg.k==='ext'||par.rg.k==='chest';if(c)k=Math.cbrt(p.s[0]*p.s[1]*p.s[2]/(po.s[0]*po.s[1]*po.s[2]))}
   let dq=p.q.clone().multiply(inv),off=V(...d.pos).sub(V(...d.joint)).applyQuaternion(dq).multiplyScalar(k),j=rel.applyQuaternion(p.q).add(p.o);
   d.joint=j.toArray();d.pos=off.add(j).toArray();d.q=dq.multiply(Q(...d.q)).normalize().toArray();
   if(abs(k-1)>1e-6){d.p=d.p.map(([x,y])=>[x*k,y*k]);d.dep*=k;for(let m of d.mods||[])m.p=m.p.map(([x,y])=>[x*k,y*k]);d.taper/=k;d.bend/=k}
   now.set(d.id,frameOf(d))}
  else now.set(d.id,frameOf(d))}
 return parts}
// Read a bone's place in the world back into its own numbers (after Move, Copy, Parent)
function capture(d,parts){let g=d.rg;if(!g)return;let p=parts.find(z=>z.id===d.parent),a=dnaOf(parts),e=extent(d.p),k=regionScale(d,a),s=g.s||=[1,1,1];
 s[0]*=e.w/(g.z[0]*k[0]);s[1]*=e.h/(g.z[1]*k[1]);s[2]*=d.dep*2/(g.z[2]*k[2]);
 let root=g.k==='pelvis',q=Q(...d.q),j=root?V(...d.pos):V(0,-e.h/2,0).applyQuaternion(q).add(V(...d.pos));
 if(p){let f=frameOf(p),i=f.q.clone().invert();g.at=j.sub(f.o).applyQuaternion(i).toArray().map((v,n)=>v/f.s[n]);g.r=i.multiply(q).toArray()}else{g.o=j.toArray();g.r=q.toArray()}}
function mirrorRig(g){let r=copy(g);r.at[0]*=-1;r.r=[g.r[0],-g.r[1],-g.r[2],g.r[3]];return r}
function syncRig(d){let t=ed.mirror&&twin(d);if(!t||!d.rg||!t.rg)return;let m=mirrorRig(d.rg);t.rg=m;t.kit=d.kit;t.form=d.form;t.type=d.type}

/* ---------- distance field ---------- */
function compileFlesh(parts,dna=dnaOf(parts),want=()=>true){
 let all=[];for(let d of parts){if(!isFlesh(d)||!want(d))continue;let q=Q(...d.q),f=d.flip?-1:1,o=V(...d.pos),g=d.rg,e=extent(d.p),R=(e.w+d.dep*2)/4,F=dna.fat*(g.ft??1),M=dna.mus*(g.ms??1),pr=[],bb=[1e9,1e9,1e9,-1e9,-1e9,-1e9];
  let X=V(f,0,0).applyQuaternion(q);
  for(let p of anatomy(d,dna)){let a=V(p.a[0]*f,p.a[1],p.a[2]).applyQuaternion(q).add(o),b=V(p.b[0]*f,p.b[1],p.b[2]).applyQuaternion(q).add(o),c=a.clone().add(b).multiplyScalar(.5),ax=b.clone().sub(a),h=ax.length()/2;
   if(h<1e-5){ax.set(0,1,0).applyQuaternion(q);h=1e-5}else ax.normalize();
   let x=X.clone().addScaledVector(ax,-X.dot(ax));if(x.lengthSq()<1e-3)x=V(0,0,1).applyQuaternion(q).addScaledVector(ax,-V(0,0,1).applyQuaternion(q).dot(ax));x.normalize();let z=V().crossVectors(x,ax),r=(max(p.r0,p.r1)+p.be)*max(p.sx,p.sz,1);
   pr.push([c.x,c.y,c.z,x.x,x.y,x.z,ax.x,ax.y,ax.z,z.x,z.y,z.z,h,p.r0,p.r1-p.r0,p.be*4,1/p.sx,1/p.sz,min(1,p.sx,p.sz)]);
   for(let v of [a,b]){bb[0]=min(bb[0],v.x-r);bb[1]=min(bb[1],v.y-r);bb[2]=min(bb[2],v.z-r);bb[3]=max(bb[3],v.x+r);bb[4]=max(bb[4],v.y+r);bb[5]=max(bb[5],v.z+r)}}
  all.push({d,id:d.id,pr,bb,R,k:R*clamp(.13+.36*F-.05*M,.07,.75),par:null,i:all.length})}
 for(let p of all)p.par=all.find(z=>z.id===p.d.parent)||null;
 for(let p of all)if(p.par)p.kj=min(p.R,p.par.R)*(p.d.rg.k==='uparm'||p.d.rg.k==='thigh'?.55:['belly','chest'].includes(p.d.rg.k)?1:.8)+.02*p.R;
 return all}
function evalFlesh(P,x,y,z){let best=9,k=P.k,pr=P.pr;
 for(let i=0;i<pr.length;i++){let p=pr[i],a=x-p[0],b=y-p[1],c=z-p[2],X=(a*p[3]+b*p[4]+c*p[5])*p[16],Y=a*p[6]+b*p[7]+c*p[8],Z=(a*p[9]+b*p[10]+c*p[11])*p[17],h=p[12],t=(Y+h)/(2*h);t=t<0?0:t>1?1:t;Y-=-h+2*h*t;
  let d=(Math.sqrt(X*X+Y*Y+Z*Z)-p[13]-p[14]*t-p[15]*t*(1-t))*p[18],q=k-Math.abs(best-d);best=(best<d?best:d)-(q>0?q*q/(4*k):0)}
 return best}
function fieldAt(all,x,y,z){let v=9,id=-1,D=all.map(p=>evalFlesh(p,x,y,z));for(let p of all){let d=D[p.i];if(d<v){v=d;id=p.i}if(p.par){let e=D[p.par.i],q=p.kj-abs(d-e),s=min(d,e)-(q>0?q*q/(4*p.kj):0);if(s<v)v=s}}return {v,id}}
// March a ray onto the living surface: where eyes, horns and wings grow
function skinRay(all,o,dir,far=20){let t=0;for(let i=0;i<90&&t<far;i++){let p=o.clone().addScaledVector(dir,t),f=fieldAt(all,p.x,p.y,p.z);if(f.v<.0012){let e=.006,n=V(fieldAt(all,p.x+e,p.y,p.z).v-fieldAt(all,p.x-e,p.y,p.z).v,fieldAt(all,p.x,p.y+e,p.z).v-fieldAt(all,p.x,p.y-e,p.z).v,fieldAt(all,p.x,p.y,p.z+e).v-fieldAt(all,p.x,p.y,p.z-e).v).normalize();return {point:p,normal:n,id:all[f.id].id}}t+=max(.0015,f.v*.8)}return null}

/* ---------- one living skin: surface nets, split cleanly along each body region ---------- */
function weaveSkin(all,res,proxies){
 let B=[1e9,1e9,1e9,-1e9,-1e9,-1e9],np=all.length,thin=1e9;for(let p of all){for(let i=0;i<3;i++){B[i]=min(B[i],p.bb[i]);B[i+3]=max(B[i+3],p.bb[i+3])}thin=min(thin,p.R)}
 let span=max(B[3]-B[0],B[4]-B[1],B[5]-B[2]),h=clamp(thin*.36,span/(res*1.7),span/(res*.8)),pad=h*2.5,ox=B[0]-pad,oy=B[1]-pad,oz=B[2]-pad;
 for(let p of all)if(p.R<2.4*h){for(let q of p.pr){let k=max(q[16],q[17]),e=min(q[13],q[13]+q[14])/k,a=.92*h-e;if(a>0)q[13]+=a*k}for(let i=0;i<3;i++){p.bb[i]-=h;p.bb[i+3]+=h}}
 let nx=Math.ceil((B[3]-ox+pad)/h)+1,ny=Math.ceil((B[4]-oy+pad)/h)+1,nz=Math.ceil((B[5]-oz+pad)/h)+1,sy=nx,sz=nx*ny,N=sz*nz,F=new Float32Array(N).fill(h*4);
 for(let p of all){let m=max(p.k,p.kj||0,...all.filter(c=>c.par===p).map(c=>c.kj))+h*2.2,b=p.bb,i0=max(0,Math.floor((b[0]-m-ox)/h)),i1=min(nx-1,Math.ceil((b[3]+m-ox)/h)),j0=max(0,Math.floor((b[1]-m-oy)/h)),j1=min(ny-1,Math.ceil((b[4]+m-oy)/h)),k0=max(0,Math.floor((b[2]-m-oz)/h)),k1=min(nz-1,Math.ceil((b[5]+m-oz)/h)),w=i1-i0+1,u=j1-j0+1,G=new Float32Array(w*u*(k1-k0+1)),c=0;
  for(let k=k0;k<=k1;k++)for(let j=j0;j<=j1;j++){let id=i0+j*sy+k*sz;for(let i=i0;i<=i1;i++,id++){let v=G[c++]=evalFlesh(p,ox+i*h,oy+j*h,oz+k*h);if(v<F[id])F[id]=v}}
  p.g={i0,i1,j0,j1,k0,k1,w,wu:w*u,G}}
 for(let p of all){let a=p.par;if(!a)continue;let g=p.g,q=a.g,K=p.kj;
  for(let k=max(g.k0,q.k0);k<=min(g.k1,q.k1);k++)for(let j=max(g.j0,q.j0);j<=min(g.j1,q.j1);j++)for(let i=max(g.i0,q.i0);i<=min(g.i1,q.i1);i++){
   let d=g.G[i-g.i0+(j-g.j0)*g.w+(k-g.k0)*g.wu],e=q.G[i-q.i0+(j-q.j0)*q.w+(k-q.k0)*q.wu],t=K-Math.abs(d-e);if(t>0){let v=(d<e?d:e)-t*t/(4*K),id=i+j*sy+k*sz;if(v<F[id])F[id]=v}}}
 for(let p of all)p.g=null;
 let vid=new Int32Array(N).fill(-1),pos=[],tri=[],C=[0,1,sy,sy+1,sz,sz+1,sz+sy,sz+sy+1],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],s=new Float32Array(8);
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let id=i+j*sy+k*sz,m=0;for(let c=0;c<8;c++){let v=F[id+C[c]];s[c]=v;if(v<0)m|=1<<c}if(!m||m===255)continue;
  let x=0,y=0,z=0,n=0;for(let e=0;e<12;e++){let a=E[e][0],b=E[e][1];if((s[a]<0)===(s[b]<0))continue;let t=s[a]/(s[a]-s[b]);x+=(a&1)+t*((b&1)-(a&1));y+=((a>>1)&1)+t*(((b>>1)&1)-((a>>1)&1));z+=(a>>2)+t*((b>>2)-(a>>2));n++}
  vid[id]=pos.length/3;pos.push(ox+(i+x/n)*h,oy+(j+y/n)*h,oz+(k+z/n)*h);
  let q=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?tri.push(a,c,b,b,c,d):tri.push(a,b,c,b,d,c)};
  let v0=vid[id],neg=s[0]<0;
  if(neg!==(s[1]<0)&&j&&k)q(v0,vid[id-sy],vid[id-sz],vid[id-sy-sz],!neg);
  if(neg!==(s[2]<0)&&i&&k)q(v0,vid[id-1],vid[id-sz],vid[id-1-sz],neg);
  if(neg!==(s[4]<0)&&i&&j)q(v0,vid[id-1],vid[id-sy],vid[id-1-sy],!neg)}
 let nv=pos.length/3,nb=new Float32Array(nv*3),cnt=new Uint16Array(nv),cav=new Float32Array(nv);
 let gather=(src)=>{nb.fill(0);cnt.fill(0);for(let i=0;i<tri.length;i+=3)for(let e=0;e<3;e++){let a=tri[i+e],b=tri[i+(e+1)%3];nb[a*3]+=src[b*3];nb[a*3+1]+=src[b*3+1];nb[a*3+2]+=src[b*3+2];cnt[a]++}};
 for(let it=0;it<3;it++){gather(pos);let w=[.55,-.4,.45][it];for(let v=0;v<nv;v++)if(cnt[v])for(let j=0;j<3;j++)pos[v*3+j]+=w*(nb[v*3+j]/cnt[v]-pos[v*3+j])}
 let nor=new Float32Array(nv*3),dist=new Float32Array(nv*np).fill(9),lab=new Int16Array(nv);
 for(let i=0;i<tri.length;i+=3){let a=tri[i]*3,b=tri[i+1]*3,c=tri[i+2]*3,ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(let v of [a,b,c]){nor[v]+=x;nor[v+1]+=y;nor[v+2]+=z}}
 let unit=()=>{for(let v=0;v<nv;v++){let l=HY(nor[v*3],nor[v*3+1],nor[v*3+2])||1;nor[v*3]/=l;nor[v*3+1]/=l;nor[v*3+2]/=l}};unit();
 gather(pos);for(let v=0;v<nv;v++){let c=0;for(let j=0;j<3;j++)c+=(nb[v*3+j]/(cnt[v]||1)-pos[v*3+j])*nor[v*3+j];cav[v]=c/(h*h)*thin}
 {let cv2=new Float32Array(nv);for(let i=0;i<tri.length;i+=3)for(let e=0;e<3;e++)cv2[tri[i+e]]+=cav[tri[i+(e+1)%3]];for(let v=0;v<nv;v++)cav[v]=cav[v]*.5+.5*cv2[v]/(cnt[v]||1)}
 gather(nor);for(let i=0;i<nor.length;i++)nor[i]+=nb[i]*.5;unit();
 for(let v=0;v<nv;v++){let x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2];let bd=9,b=0;
  for(let p of all){let q=p.bb,m=p.R*1.3;if(x<q[0]-m||y<q[1]-m||z<q[2]-m||x>q[3]+m||y>q[4]+m||z>q[5]+m)continue;let e=evalFlesh(p,x,y,z);dist[v*np+p.i]=e;if(e<bd){bd=e;b=p.i}}lab[v]=b}
 // working vertices: [pos3, nor3, weights...]; cut vertices are interpolated
 let link=all.map(p=>[p.i,...(p.par?[p.par.i]:[]),...all.filter(c=>c.par===p).map(c=>c.i)]),VW=[];
 function verts(v){return VW[v]??=(()=>{let L=lab[v],d0=dist[v*np+L],w=[],t=0;for(let i of link[L]){let rho=min(all[L].R,all[i].R)*1.15,u=1-(dist[v*np+i]-d0)/rho;if(u>0){u*=u;w.push([i,u]);t+=u}}w.sort((a,b)=>b[1]-a[1]);w.length=min(4,w.length);t=w.reduce((s,a)=>s+a[1],0);for(let a of w)a[1]/=t;return {p:[pos[v*3],pos[v*3+1],pos[v*3+2]],n:[nor[v*3],nor[v*3+1],nor[v*3+2]],w,c:cav[v]}})()}
 let cuts=new Map,regs=all.map(()=>[]);
 function cutAt(a,b,la,lb){let key=min(a,b)+'_'+max(a,b);if(cuts.has(key))return cuts.get(key);let f=dist[a*np+la]-dist[a*np+lb],g=dist[b*np+la]-dist[b*np+lb],t=clamp(f/(f-g||1e-6),.02,.98),A=verts(a),D=verts(b),m=new Map;for(let [i,w] of A.w)m.set(i,w*(1-t));for(let [i,w] of D.w)m.set(i,(m.get(i)||0)+w*t);let w=[...m].sort((x,y)=>y[1]-x[1]).slice(0,4),s=w.reduce((q,x)=>q+x[1],0);w.forEach(x=>x[1]/=s);
  let n=A.n.map((v,i)=>mix(v,D.n[i],t)),l=HY(...n)||1,o={p:A.p.map((v,i)=>mix(v,D.p[i],t)),n:n.map(v=>v/l),w,c:mix(A.c,D.c,t)};cuts.set(key,o);return o}
 for(let i=0;i<tri.length;i+=3){let a=tri[i],b=tri[i+1],c=tri[i+2],x=lab[a],y=lab[b],z=lab[c];
  if(x===y&&y===z){regs[x].push(verts(a),verts(b),verts(c));continue}
  if(x!==y&&y!==z&&x!==z){regs[x].push(verts(a),verts(b),verts(c));continue}
  if(x===y){[a,b,c]=[c,a,b]}else if(x===z){[a,b,c]=[b,c,a]}let one=lab[a],two=lab[b],p=cutAt(a,b,one,two),q=cutAt(a,c,one,two);
  regs[one].push(verts(a),p,q);regs[two].push(p,verts(b),verts(c),p,verts(c),q)}
 let P=[],Nn=[],CV=[],U=[],SI=[],SW=[],I=[],groups=[],prox={};
 all.forEach((p,r)=>{let d=p.d,qi=Q(...d.q).invert(),e=extent(d.p),wd=e.w*1.75,ht=e.h*1.45,f=d.flip?-1:1,start=I.length,map=new Map,L=[],LN=[],LU=[],LI=[],base=P.length/3,o=V(...d.pos),v=V(),zf=V(0,0,1).applyQuaternion(Q(...d.q));
  let list=regs[r];for(let i=0;i<list.length;i+=3){let A=list[i],D=list[i+1],G=list[i+2],front=(A.n[0]+D.n[0]+G.n[0])*zf.x+(A.n[1]+D.n[1]+G.n[1])*zf.y+(A.n[2]+D.n[2]+G.n[2])*zf.z>=0?0:1;
   for(let u of [A,D,G]){let m=map.get(u);if(!m)map.set(u,m=[-1,-1]);if(m[front]<0){m[front]=P.length/3;P.push(...u.p);Nn.push(...u.n);CV.push(u.c);for(let j=0;j<4;j++){SI.push(u.w[j]?.[0]??0);SW.push(u.w[j]?.[1]??0)}
     v.set(...u.p).sub(o).applyQuaternion(qi);v.x*=f;let uu=clamp(v.x/wd+.5,.01,.99),q=[(uu+front)*.5,clamp(v.y/ht+.5,.005,.995)];U.push(...q);if(proxies){L.push(v.x,v.y,v.z);LU.push(...q);v.set(...u.n).applyQuaternion(qi);LN.push(v.x*f,v.y,v.z)}}
    I.push(m[front]);if(proxies)LI.push(m[front]-base)}}
  groups.push([start,I.length-start]);
  if(proxies){let g=new T.BufferGeometry();if(!LI.length)g=new T.BoxGeometry(.02,.02,.02);else{if(d.flip)for(let i=0;i<LI.length;i+=3){let t=LI[i];LI[i]=LI[i+1];LI[i+1]=t}g.setAttribute('position',new T.Float32BufferAttribute(L,3));g.setAttribute('normal',new T.Float32BufferAttribute(LN,3));g.setAttribute('uv',new T.Float32BufferAttribute(LU,2));g.setIndex(LI)}g.computeBoundingBox();g.computeBoundingSphere();prox[d.id]=g}});
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('cav',new T.Float32BufferAttribute(CV,1));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4));g.setIndex(I);
 groups.forEach(([s,c],i)=>g.addGroup(s,c,i));g.boundingSphere=new T.Sphere(V(),span*3);
 return {g,prox,ids:all.map(p=>p.id),span,verts:P.length/3}}

/* ---------- what lies beneath ---------- */
function boneMesh(K,d,c='m'){let g=d.rg,k=g.k,e=extent(d.p),w=e.w,L=e.h,D=d.dep*2,R=(w+D)/4*.92,dk='#8a7a62';
 let long=(x,z,r,y0=-.5,y1=.5)=>{let l=L*(y1-y0),pr=[];for(let i=0;i<=14;i++){let t=i/14,q=.52+.62*Math.pow(abs(t-.5)*2,4);pr.push([r*(i===0||i===14?.35:q),(t-.5)*l])}K.lathe(c,pr,x,L*(y0+y1)/2,z,0,0,0,10);K.both(s=>K.ball(c,[r*.72,r*.55,r*.7],x+s*r*.42,L*y1-r*.1,z));K.ball(c,r*.9,x,L*y0+r*.1,z)};
 let vert=(y,r,z=0)=>{K.cyl(c,r,r,r*.72,0,y,z);K.box(c,r*.36,r*.42,r*1.1,0,y-r*.1,z-r*1.15,.5);K.both(s=>K.box(c,r*1.1,r*.3,r*.34,s*r*1.1,y,z-r*.4,0,0,s*.2))};
 switch(k){
 case 'uparm':case 'thigh':case 'shank':long(0,0,R*.46);break;
 case 'forearm':long(-R*.26,0,R*.27);long(R*.26,0,R*.24);break;
 case 'shin':long(R*.08,.02,R*.36);long(-R*.44,-R*.12,R*.18,-.42,.46);break;
 case 'belly':{let n=max(3,round(L/(D*.24)));for(let i=0;i<n;i++)vert(-L/2+L*(i+.5)/n,D*.13,-D*.12);break}
 case 'neck':{let n=max(2,round(L/(R*.42)));for(let i=0;i<n;i++)vert(-L/2+L*(i+.5)/n,R*.42,-R*.1);break}
 case 'chest':{for(let i=0;i<6;i++)vert(-L*.46+L*.92*(i+.5)/6,D*.105,-D*.3);
  for(let i=0;i<6;i++){let y=L*(.32-i*.125),q=[.6,.8,.92,.96,.9,.76][i],a=w*.36*q,b=D*.4;K.both(s=>K.cord(c,[[s*.02,y+L*.05,-D*.34],[s*a*.75,y+L*.06,-D*.3],[s*a,y-L*.02,0],[s*a*.7,y-L*.08,b*.82],[s*(i>4?a*.45:w*.05),y-L*(i>4?.12:.06),b*(i>4?.86:1)]],D*.038,12,6))}
  K.blade(c,[[-w*.05,L*.33],[w*.05,L*.33],[w*.035,-L*.2],[0,-L*.3],[-w*.035,-L*.2]],D*.05,0,0,D*.42);K.both(s=>{K.cord(c,[[s*w*.04,L*.36,D*.36],[s*w*.2,L*.4,D*.26],[s*w*.42,L*.32,0]],D*.045,8,6);K.blade(c,[[s*w*.14,L*.3],[s*w*.42,L*.28],[s*w*.22,-L*.18]],D*.05,0,0,-D*.42)});break}
 case 'pelvis':{K.both(s=>{K.blade(c,smoothPath([[s*w*.05,-L*.05],[s*w*.12,L*.36],[s*w*.4,L*.52],[s*w*.46,L*.2],[s*w*.32,-L*.12],[s*w*.2,-L*.36],[s*w*.08,-L*.3]],1),D*.12,0,0,-D*.08,0,s*.5);K.tor(c,w*.1,w*.035,s*w*.17,-L*.3,D*.08,.3,s*.4,0)});for(let i=0;i<3;i++)vert(L*(.3-i*.2),D*(.13-.02*i),-D*.24);break}
 case 'head':{let f={sn:0,sw:1,jw:1,...g.f},z0=D*.42,sn=f.sn*D*.72;
  K.ball(c,[w*.45,L*.36,D*.45],0,L*.13,-D*.05,0,0,0,18);K.ball(c,[w*.3,L*.2,D*.24],0,-L*.1,D*.24);
  if(f.sn>.05){K.cord(c,[[0,-L*.06,D*.25],[0,-L*.12,z0+sn*.5],[0,-L*.17,z0+sn]],t=>w*mix(.24,.12,t)*f.sw,8,10);K.both(s=>K.ball('#1d1b28',[w*.035,L*.03,w*.03],s*w*.06,-L*.11,z0+sn+w*.06))}
  else K.blade('#1d1b28',[[0,L*.06],[w*.07,-L*.04],[0,-L*.02],[-w*.07,-L*.04]],D*.03,0,-L*.03,D*.46,-.15);
  K.both(s=>{K.ball('#1d1b28',[w*.115,L*.095,D*.08],s*w*.2,L*.05,D*.37,0,s*.35);K.cord(c,[[s*w*.3,-L*.06,D*.32],[s*w*.44,-L*.06,D*.12],[s*w*.42,0,-D*.12]],w*.045,8,6)});
  let jz=z0+sn*.95;K.cord(c,[[-w*.36,-L*.08,-D*.04],[-w*.3,-L*.34,D*.08],[-w*.13*f.sw,-L*.4,jz*.9],[0,-L*.41,jz],[w*.13*f.sw,-L*.4,jz*.9],[w*.3,-L*.34,D*.08],[w*.36,-L*.08,-D*.04]],w*.055,24,7);
  for(let i=-4;i<=4;i++){let t=i/4.6,z=jz*(1-.5*t*t)+.0,x=t*w*.24*f.sw;if(f.sn>.05){z=mix(jz,D*.3,abs(t)*.9);x=Math.sign(t)*w*.12*f.sw*min(1,abs(t)*3+.0)}K.both(u=>K.box('#fffaf0',w*.05,L*.055,w*.035,x,-L*.255+u*L*.032,z,0,0,0))}break}
 default:{let [a,b]=g.t||[1,.8],n=max(2,round(L/(R*.7)));for(let i=0;i<n;i++)vert(-L/2+L*(i+.5)/n,R*.42*mix(a,b,i/n))}}
 return K}
function muscleMesh(d,dna){let K=new Kit,g=d.rg,inn=new Kit;boneMesh(K,d,'#efe3c4');let vol=anatomy(d,{...dna,mus:max(.7,dna.mus),fat:min(.2,dna.fat)});
 for(let p of vol)if(!p.n)K.spindle('d',{...p},null,g.k==='head'?.86:.7);
 for(let p of vol)if(p.n)K.spindle('m',p,'#f0dcc2',1);
 if(g.k==='head'){let e=extent(d.p),w=e.w,L=e.h,D=d.dep*2;K.both(s=>{K.ball('#fffdf4',w*.1,s*w*.2,L*.05,D*.4);K.ball('#23202e',w*.05,s*w*.21,L*.05,D*.48)})}
 return K}
function machineMesh(d){let K=new Kit,g=d.rg,k=g.k,e=extent(d.p),w=e.w,L=e.h,D=d.dep*2,R=(w+D)/4,st='#aeb8c6',dk='#333c50',gl='!#4ff0e0',am='#f0a93a';
 let piston=(x,z,y0,y1,r)=>{let l=L*(y1-y0),y=L*(y0+y1)/2;K.cyl(dk,r,r,l*.55,x,y-l*.22,z);K.cyl('#e9eef5',r*.55,r*.55,l,x,y,z);K.ball(st,r*1.05,x,L*y0,z);K.ball(st,r*1.05,x,L*y1,z)};
 switch(k){
 case 'uparm':case 'forearm':case 'thigh':case 'shin':case 'shank':{let big=k==='uparm'||k==='thigh'?1:.92;
  K.cyl(st,R*.62,R*.62,w*.98,0,-L/2,0,0,0,PI/2);K.cyl(dk,R*.36,R*.36,w*1.12,0,-L/2,0,0,0,PI/2);K.cyl(dk,R*.36,R*.36,L*.94,0,0,0);
  K.add(new T.CylinderGeometry(R*.62*big,R*.94*big,L*.56,8),'m',0,-L*.02,0,0,PI/8,0,w/(2*R),1,D/(2*R));K.add(new T.CylinderGeometry(R*.7,R*.7,L*.07,8),st,0,L*.3,0,0,PI/8,0,w/(2*R),1,D/(2*R));
  K.plate('l',[[-w*.2,-L*.2],[w*.2,-L*.2],[w*.14,L*.16],[-w*.14,L*.16]],D*.1,0,0,D*.44,.1);K.box(gl,w*.06,L*.18,D*.05,0,-L*.03,D*.51,.1);
  piston(w*.24,-D*.42,-.36,.42,R*.15);piston(-w*.24,-D*.42,-.36,.42,R*.15);K.both(s=>K.cyl(am,R*.1,R*.1,w*1.0,0,L*.2,s*D*.2,0,0,PI/2,8));break}
 case 'chest':{K.plate('m',[[-w*.2,-L*.48],[w*.2,-L*.48],[w*.4,-L*.05],[w*.46,L*.3],[w*.3,L*.46],[-w*.3,L*.46],[-w*.46,L*.3],[-w*.4,-L*.05]],D*.8,0,0,0,0,0,0,.18);
  K.plate('l',[[-w*.3,-L*.02],[w*.3,-L*.02],[w*.34,L*.26],[w*.18,L*.36],[-w*.18,L*.36],[-w*.34,L*.26]],D*.14,0,0,D*.42);K.tor(st,D*.17,D*.04,0,L*.12,D*.5);K.ball(gl,[D*.13,D*.13,D*.06],0,L*.12,D*.5);
  K.both(s=>{for(let i=0;i<3;i++)K.box(dk,w*.16,L*.03,D*.05,s*w*.2,-L*(.12+i*.075),D*.41);K.cyl(st,D*.22,D*.22,w*.14,s*w*.43,L*.26,0,0,0,PI/2);K.cyl(am,.0,D*.07,D*.16,s*w*.2,L*.3,-D*.48,PI/2)});K.box(dk,w*.44,L*.5,D*.2,0,L*.08,-D*.44);break}
 case 'belly':{let n=4;for(let i=0;i<n;i++)K.add(new T.CylinderGeometry(R*.86,R*.86,L*.17,12),i%2?st:'m',0,L*(-.36+i*.24),0,0,0,0,w*.84/(2*R),1,D*.9/(2*R));K.cyl(dk,R*.55,R*.55,L,0,0,0);K.both(s=>piston(s*w*.34,D*.2,-.46,.46,R*.12));break}
 case 'pelvis':{K.plate('m',[[-w*.42,L*.3],[w*.42,L*.3],[w*.3,-L*.24],[w*.1,-L*.5],[-w*.1,-L*.5],[-w*.3,-L*.24]],D*.78);K.plate('l',[[-w*.16,L*.2],[w*.16,L*.2],[w*.08,-L*.42],[-w*.08,-L*.42]],D*.12,0,0,D*.42);K.both(s=>K.ball(st,D*.24,s*w*.28,-L*.2,0));K.cyl(dk,R*.6,R*.6,L*.3,0,L*.36,0);break}
 case 'neck':for(let i=0;i<4;i++)K.tor(i%2?dk:st,R*.52,R*.2,0,L*(-.4+i*.27),0,PI/2);break;
 case 'head':{let f={sn:0,jw:1,...g.f};K.plate('m',[[-w*.34,-L*.3],[w*.34,-L*.3],[w*.44,-L*.02],[w*.4,L*.32],[w*.2,L*.46],[-w*.2,L*.46],[-w*.4,L*.32],[-w*.44,-L*.02]],D*.82,0,0,-D*.02,0,0,0,.2);
  K.plate(dk,[[-w*.32,-L*.02],[w*.32,-L*.02],[w*.36,L*.16],[-w*.36,L*.16]],D*.12,0,0,D*.4);K.both(s=>K.box(gl,w*.17,L*.055,D*.06,s*w*.16,L*.08,D*.46,0,0,s*.14));
  K.plate(st,[[-w*.22,-L*.42],[w*.22,-L*.42],[w*.28,-L*.1],[-w*.28,-L*.1]],D*(.22+f.sn*.6),0,0,D*(.4+f.sn*.3));for(let i=-2;i<=2;i++)K.box(dk,w*.03,L*.16,D*.03,i*w*.08,-L*.27,D*(.52+f.sn*.6));
  K.both(s=>{K.cyl(st,D*.16,D*.16,w*.1,s*w*.46,L*.04,0,0,0,PI/2);K.cyl(dk,.012,.02,L*.42,s*w*.48,L*.34,-D*.05,0,0,-s*.1);K.ball('!#ff6a4a',w*.035,s*w*.5,L*.56,-D*.05)});break}
 default:{let [a,b]=g.t||[1,.8],n=max(2,round(L/(R*.8)));for(let i=0;i<n;i++){let r=R*.86*mix(a,b,(i+.3)/n);K.add(new T.CylinderGeometry(r*.82,r,L/n*.74,10),i%2?st:'m',0,-L/2+L*(i+.5)/n,0,0,0,0,w/(2*R),1,D/(2*R))}K.cyl(dk,R*.5*a,R*.5*b,L,0,0,0)}}
 return K}

/* ---------- materials and geometry hooks used by the rest of the studio ---------- */
function edge(a,line=null){a.layers.enable(4);let g=a.geometry,b=mesh(a,g,line||(g.attributes.sn?edgeHard:edgeMat));b.renderOrder=1;b.raycast=()=>{};return b}
function forgeGeo(d,dna){ // -> {geo,subs}
 if(isKit(d))return fitKit(d);
 let t=tissueOf(d),K=t===1?muscleMesh(d,dna):t===2?boneMesh(new Kit,d):machineMesh(d);return {geo:toGeo(K),subs:[]}}
function dispose(o){if(!o)return;let mats=new Set(),geos=new Set(),maps=new Set();o.traverse(x=>{if(x.skeleton)x.skeleton.dispose();if(x.geometry&&!x.geometry.userData.keep)geos.add(x.geometry);for(let m of x.material?[x.material].flat():[]){if(m.userData.keep)continue;mats.add(m);if(m.map&&!m.map.userData.keep)maps.add(m.map);if(m.userData.fx)maps.add(m.userData.fx)}});for(let z of [...mats,...geos,...maps])z.dispose();o.removeFromParent()}
function addSubs(node,subs){node.subs=subs.map(s=>{let g=grp(node.a,...s.at),m=s.type==='flame'||s.type==='pulse'?null:node.a.material,b=mesh(g,s.geo,m||toon(node.d.col,null,0,true));b.raycast=()=>{};if(!s.geo.userData.keep)s.geo.userData.keep=!!ed&&!thumbing;if(s.type!=='flame')lined(b,node.d);return {o:g,b,type:s.type,axis:s.axis,speed:s.speed,own:!!m}})}
function addSkin(m,lod){
 let list=m.list.filter(n=>n.d.vs==null&&(isFlesh(n.d)&&tissueOf(n.d)===0)||n.d.vs==null&&(ed&&!thumbing&&peel&&isFlesh(n.d)&&!(n.d.rg.ts)));if(!list.length)return;
 let studioLive=ed&&!thumbing&&m.live,dna=dnaOf(m.list.map(n=>n.d)),res=studioLive?(ed.fast?36:[56,78,98][cfg().quality]):clamp(lod*1.9,30,82),parts=list.map(n=>n.d);
 let key=studioLive?JSON.stringify([res,dna,parts.map(d=>[d.id,d.parent,d.p.length&&extent(d.p),d.dep,d.pos,d.q,d.flip,d.rg.ms,d.rg.tr,d.rg.ft,d.rg.mu,d.rg.f,d.rg.t])]):'',w=studioLive&&ed.weave?.key===key?ed.weave:null;
 if(!w){let all=compileFlesh(m.list.map(n=>n.d),dna,d=>parts.includes(d));w=weaveSkin(all,res,studioLive);w.key=key;
  if(studioLive){if(ed.weave){ed.weave.g.dispose();for(let g of Object.values(ed.weave.prox))g.dispose()}ed.weave=w;w.g.userData.keep=true;for(let g of Object.values(w.prox))g.userData.keep=true}}
 m.root.updateMatrixWorld(true);
 let ghost=!!(ed&&peel&&!thumbing),mats=w.ids.map((id,i)=>{let n=m.nodes[id];n.slot=i;if(ghost)return toon('#9fd9e6',null,GHOST,false,true);return n.a.material});
 let sk=new T.SkinnedMesh(w.g,mats);m.base.add(sk);sk.layers.enable(4);m.base.updateMatrixWorld(true);let skel=new T.Skeleton(w.ids.map(id=>m.nodes[id].piv));sk.bind(skel);
 sk.frustumCulled=false;sk.boundingSphere=w.g.boundingSphere;sk.raycast=()=>{};m.skin=sk;if(ghost)sk.renderOrder=3;
 if(!ghost&&lookNow.l!==3){let e=new T.SkinnedMesh(w.g,lookNow.l?w.ids.map(id=>lineMat('skin',m.nodes[id].d,lookNow)):edgeSkin);m.base.add(e);e.updateMatrixWorld(true);e.bind(skel,sk.bindMatrix);e.frustumCulled=false;e.boundingSphere=w.g.boundingSphere;e.renderOrder=1;e.raycast=()=>{}}
 if(studioLive)for(let n of list){let g=w.prox[n.d.id];if(!ghost){n.a.geometry=g}}
}
let thumbing=false;
let lookNow={s:0,l:0};
function buildModel(parts,par,sz=0,lod=40,live=false){let a=styleNow,b=texRes,c=lookNow,q=cfg().quality,n=0;for(let d of parts)if(d.strokes?.length||d.img)n++;lookNow=lookOf(parts);styleNow=lookNow.s;texRes=thumbing?lod>=50?1024:256:lod>=48?1024:n>40?256:n>16||q===0?384:640;try{return raiseModel(parts,par,sz,lod,live)}finally{styleNow=a;texRes=b;lookNow=c}}
const lined=(a,d)=>{if(lookNow.l!==3)edge(a,lookNow.l?lineMat(a.geometry.attributes.sn?'hard':'',d,lookNow):null)};
function raiseModel(parts,par,sz=0,lod=40,live=false){
 let root=grp(par),body=grp(root),base=grp(body),dims=dimensions(parts),factor=sz?sz/dims.total:1;
 if(sz){root.scale.setScalar(factor);base.position.set(-dims.center.x,-dims.bb.min.y,-dims.center.z)}
 let nodes={},list=[],feet=0,fly=0,wheel=0,snake=0,cache=thumbing?null:ed?.cache,dna=dnaOf(parts),flesh=false;
 veil=ed&&peel?new Set:veiled(parts);for(let d of parts){let p=nodes[d.parent],o=grp(p?p.piv:base),gone=veil.has(d.id);o.position.copy(V(...d.joint));if(p)o.position.sub(V(...p.d.joint));
  let geo,subs=[],fused=d.vs==null&&isFlesh(d)&&!tissueOf(d);
  if(gone||d.vs!=null||d.wn)geo=noGeo;else if(fused){flesh=true;geo=noGeo}
  else{let id=JSON.stringify([d.sc,d.two,d.bx,d.form,d.dep,d.bend,d.taper,d.form>=10?extent(d.p):d.p,d.mods,d.kit,isFlesh(d)?[tissueOf(d),d.rg,dna.mus,dna.fat]:0]),got=cache?.get(id);
   if(!got){got=d.form>=10?forgeGeo(d,dna):{geo:makeGeo(d,lod),subs};if(cache){got.geo.userData.keep=true;cache.set(id,got)}}geo=got.geo;subs=got.subs}
  if(isFlesh(d)&&d.vs==null)flesh=true;
  let a=mesh(o,geo,gone?flat('#888888'):skin(d));if(!fused&&!gone&&d.vs==null&&!d.wn)lined(a,d);else a.visible=false;if(ed&&peel&&!thumbing&&!d.rg&&d.form===KIT)a.visible=false;if(d.flip)a.scale.x=-1;a.quaternion.copy(Q(...d.q));a.position.copy(V(...d.pos).sub(V(...d.joint)));a.userData.id=d.id;
  let node={d,piv:o,a,i:list.length,side:d.pos[0]<dims.center.x-1e-4?-1:1,up:p,subs:[]};nodes[d.id]=node;list.push(node);if(subs.length)addSubs(node,subs);
  if(d.type==='Leg'&&(!d.rg||d.rg.k==='thigh'))node.idx=feet++;if(d.type==='Wing')fly++;if(d.type==='Wheel')wheel++;if(d.type==='Tail'||d.type==='Tentacle')snake++}
 let m={root,base,body,nodes,list,dims,factor,feet,fly,wheel,snake,t:0,walk:0,live,rig:list.some(n=>n.d.rg)};
 if(flesh)addSkin(m,lod);addHull(m,lod);if(m.rig)rigRoles(m);veil=new Set;m.jobs=jobSet(m);return m}
const noGeo=new T.BoxGeometry(.001,.001,.001);noGeo.userData.keep=true;
function refreshPart(d){let n=ed.model.nodes[d.id],a=n.a,old=a.material,z0=styleNow;styleNow=lookOf(ed.parts).s;let m=skin(d);styleNow=z0;a.material=m;for(let s of n.subs)if(s.own)s.b.material=m;let sk=ed.model.skin;if(sk&&n.slot!=null&&!peel)sk.material[n.slot]=m;if(old.map)old.map.dispose();old.userData.fx?.dispose();old.dispose()}

/* ---------- movement ---------- */
function rigRoles(m){
 let armOf=n=>{while(n){if(n.d.rg?.k==='uparm')return n;n=n.up}return null};
 let arms=m.list.filter(n=>n.d.rg?.k==='uparm'),armed=new Set;
 for(let n of m.list)if(!n.d.rg&&['Weapon','Shield','Wheel','Decoration'].includes(n.d.type)){let a=armOf(n);if(a){n.held=true;if(n.d.type==='Weapon')armed.add(a)}}
 for(let n of m.list)n.arm=armOf(n);
 m.arms=arms;m.strike=armed.size?[...armed]:arms.filter(n=>n.side>0).slice(0,1);if(!m.strike.length)m.strike=arms.slice(0,1)}
function animRig(m,o,t,v,a,guard,which,style){
 let g=o.d.rg,s=o.side,f=m.walk,gi=g.gi||0,ph=f+(s>0?0:PI)+gi*PI,x=0,y=0,z=0,u=sin(t*2.2+o.i*.4),w=min(1.25,v);
 let strikers=which&&!m.muzzle&&m.nodes[which]?.arm?[m.nodes[which].arm]:m.strike,hit=a&&strikers?.includes(o.arm)?a:0;
 switch(g.k){
 case 'thigh':if(g.lat){y=-s*.42*sin(ph)*w;z=s*.3*max(0,cos(ph))*w+s*.03*u}else{x=-(g.fr?.5:.66)*sin(ph)*w+.03*guard;z=s*.08*guard}break;
 case 'shin':if(g.lat)z=-s*.22*max(0,cos(ph))*w;else x=(g.fr?.75:1.02)*max(0,cos(ph))*w+.1*w+.06*guard;break;
 case 'shank':x=-.62*max(0,cos(ph))*w-.05*w;break;
 case 'uparm':x=.62*sin(ph)*w+.03*u-.75*guard-1.95*hit;z=s*(.05+.03*u+.08*w)+s*.2*guard*(style===1?1:0);y=(style===1?-1.2:-.15)*s*hit-s*.35*guard;break;
 case 'forearm':x=-.75*w-.1-.95*guard+.35*hit;break;
 case 'ext':if(o.d.type==='Foot')x=g.lat?0:-.35*max(0,cos(ph))*w+.18*max(0,-sin(ph))*w;else x=-.1*hit;break;
 case 'belly':y=.07*sin(f)*w;x=.012*u+.03*w+.1*guard;break;
 case 'chest':y=-.17*sin(f)*w+(m.muzzle&&'gungrind'.includes(WP[m.muzzle.d.kit]?.k)?.05:style===1?.5:.22)*(hit||(m.arms.length?a:0));x=.018*sin(t*2.2)+.05*w;break;
 case 'neck':x=.02*u+(m.arms.length?0:.35*a)-.04*w;y=.05*sin(t*1.1+(g.si||0)*.5);break;
 case 'head':x=.03*u+.1*guard-.05*w+(m.arms.length?0:.45*a);y=.1*sin(t*1.05)+.08*sin(f)*w;z=.03*sin(t*1.6);break;
 case 'seg':{let i=g.si||0,k=o.d.type==='Tentacle'?1:0;y=(k?.16:.1+.03*i)*(1+.9*w)*sin(t*(2.1+w*4)-i*.72+(k?o.i*.31:0));x=(k?.17:.035)*sin(t*1.7-i*.8+o.i*.5)+(k?0:.02);if(k)z=.12*sin(t*1.9-i*.6+o.i);if(a&&(!m.arms.length||k))y+=(k?.45:.4)*a*(i%2?1:.7)*(k?s:1);break}
 }
 let A=m.air||0,K=m.muzzle&&WP[m.muzzle.d.kit]?.k==='grind'?.6:0;
 if(o.arm?.aim){if(g.k==='uparm'){x=(.62*sin(ph)*w+.03*u)*(1-hit)-1.2*hit-.75*guard;y=0;z=s*.05}else if(g.k==='forearm')x=(-.4*w-.05)*(1-hit)-.9*guard;else if(g.k==='ext')x=(1.2+K)*hit+(.4*w)*(1-hit)}
 if(A){if(g.k==='thigh'&&!g.lat){x=x*(1-A)+.5*A+.06*u*A}if(g.k==='shin'&&!g.lat)x=x*(1-A)+.45*A;if(g.k==='uparm'&&!hit){x+=.25*A;z+=s*.35*A}if(g.k==='head'||g.k==='neck')x-=.08*A}
 if(m.kneel){let n=m.kneel;if(g.k==='thigh'&&!g.lat)x-=.5*n;if(g.k==='shin'&&!g.lat)x+=.85*n;if(g.k==='shank')x-=.3*n;if(g.k==='head')x+=.35*n;if(g.k==='chest')x+=.12*n}
 if(m.climb){let n=m.climb,q=f+(s>0?0:PI),mv=min(1,w*1.4)*(1-(m.grip||0)),X=x;if(g.k==='uparm')X=-2.35+.5*sin(q)*mv+(m.grip?.25:0)+1.2*hit;else if(g.k==='forearm')X=-.35-.35*max(0,cos(q))*mv;else if(g.k==='ext')X=o.d.type==='Foot'?.3:0;else if(g.k==='thigh'&&!g.lat)X=-.75-.45*sin(q)*mv;else if(g.k==='shin'&&!g.lat)X=1.05+.3*sin(q)*mv;else if(g.k==='head')X=-.3;x=x*(1-n)+X*n}
 if(m.dance){let q=t*5.2+(s>0?0:PI);if(g.k==='uparm'){x=-1.5-.7*sin(q);z=s*(.35+.25*sin(t*5.2));y=0}else if(g.k==='forearm')x=-.7-.35*cos(q);else if(g.k==='ext')x=o.d.type==='Foot'?0:.3*sin(q);else if(g.k==='thigh'&&!g.lat)x=-.4*max(0,sin(q));else if(g.k==='shin'&&!g.lat)x=.7*max(0,sin(q));else if(g.k==='head'){z=.16*sin(t*5.2);y=.2*sin(t*2.6)}else if(g.k==='belly')z=.1*sin(t*5.2)}
 let k=o.d.swing,axis=o.d.axis;if(axis==='Fixed')k=0;o.piv.rotation.set(x*k,y*k,z*k)}
function animSubs(o,t,v,a){for(let s of o.subs){let g=s.o,ax=s.axis,sp=s.speed;
 if(s.type==='spin')g.rotation[ax]=t*sp*(1+1.6*v+4*a);
 else if(s.type==='roll')g.rotation[ax]=o.rolled??0;
 else if(s.type==='pump')g.position[ax]=(g.userData.o??=g.position[ax])+sp*sin(t*(3+7*v));
 else if(s.type==='sway')g.rotation[ax]=sp*sin(t*2.4+o.i);
 else if(s.type==='snap')g.rotation[ax]=sp*(.35+.35*sin(t*1.9)+a);
 else if(s.type==='pulse')g.scale.setScalar(1+sp*sin(t*4));
 else if(s.type==='flame'){let k=.35+.75*v+1.1*a;g.scale.set(.85+.15*sin(t*31),k*(1+.22*sin(t*43+o.i)),.85+.15*cos(t*37))}}}
function forgeStats(parts){ // what the build is made of, for combat
 let r={mus:0,fat:0,bone:0,mech:0,skel:0,w:0,armor:0,n:0,thrust:0},a=dnaOf(parts);
 for(let d of parts){if(isFlesh(d)&&d.rg){r.n++;r.mus+=clamp(a.mus*(d.rg.ms??1),0,2);r.fat+=clamp(a.fat*(d.rg.ft??1),0,2);let t=d.rg.ts||0;if(t===2)r.skel++;if(t===3)r.mech++}
  if(isKit(d)){let k=kits[d.kit]||{};r.w=max(r.w,k.pw||0);r.armor+=k.ar||0;r.thrust+=k.th||0}}
 if(r.n){r.mus/=r.n;r.fat/=r.n;r.mech/=r.n;r.skel/=r.n;r.bone=a.bone}r.armor=min(5,r.armor);r.thrust=min(2,r.thrust);return r}

