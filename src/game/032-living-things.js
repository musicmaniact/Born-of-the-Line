/* ================================================================
   LIVING THINGS · sculpted bodies, painted surfaces and faces
   Blobs melt together into one smooth skin. One shader paints fur,
   metal, glass, paper, bark and eyes, under the same sun as the land
   ================================================================ */
const mSK=0,mFU=1,mME=2,mGL=3,mPA=4,mWO=5,mGS=6,mST=7,mEY=9,mGE=10,mWI=11,mLA=12;
const el=(x,y,z,a,b,c,col,o={})=>({t:0,c:[x,y,z],r:[a,b??a,c??a],col,...o}),ca=(x0,y0,z0,x1,y1,z1,ra,rb,col,o={})=>({t:1,c:[x0,y0,z0],e:[x1,y1,z1],r:[ra,rb,0],col,...o}),bx=(x,y,z,a,b,c,r,col,o={})=>({t:2,c:[x,y,z],r:[a,b,c],q:r,col,...o});
const linOf={},lin=c=>linOf[c]??=C(c).toArray();
function* clayRun(list,o={}){let {n:n0=30,k=.09,paint=null,mk=mSK,sym=true}=o,B=[],n=Math.round(n0*[.66,.82,1][cfg().quality]);
 for(let b of list){let two=sym&&!b.one&&(abs(b.c[0])>1e-4||b.e&&abs(b.e[0])>1e-4);for(let s of two?[1,-1]:[1]){let q={...b,c:[b.c[0]*s,b.c[1],b.c[2]],e:b.e&&[b.e[0]*s,b.e[1],b.e[2]],k:b.k??k};if(b.rx||b.ry||b.rz){let m=new T.Matrix4().makeRotationFromEuler(new T.Euler(b.rx||0,(b.ry||0)*s,(b.rz||0)*s)).transpose().elements;q.m=[m[0],m[4],m[8],m[1],m[5],m[9],m[2],m[6],m[10]]}B.push(q)}}
 let dist=(b,x,y,z)=>{let X=x-b.c[0],Y=y-b.c[1],Z=z-b.c[2];if(b.t===1){let u=b.e[0]-b.c[0],v=b.e[1]-b.c[1],w=b.e[2]-b.c[2],t=clamp((X*u+Y*v+Z*w)/(u*u+v*v+w*w+1e-9),0,1);return HY(X-u*t,Y-v*t,Z-w*t)-(b.r[0]+(b.r[1]-b.r[0])*t)}
  if(b.m){let m=b.m,a=m[0]*X+m[1]*Y+m[2]*Z,c=m[3]*X+m[4]*Y+m[5]*Z,d=m[6]*X+m[7]*Y+m[8]*Z;X=a;Y=c;Z=d}if(b.t===2){let q=b.q,a=abs(X)-b.r[0]+q,c=abs(Y)-b.r[1]+q,d=abs(Z)-b.r[2]+q;return HY(max(a,0),max(c,0),max(d,0))+min(max(a,c,d),0)-q}
  let r=b.r,a=X/r[0],c=Y/r[1],d=Z/r[2],k0=Math.sqrt(a*a+c*c+d*d),e=a/r[0],f=c/r[1],g=d/r[2],k1=Math.sqrt(e*e+f*f+g*g);return k1<1e-6?-min(r[0],r[1],r[2]):k0*(k0-1)/k1},
 F=(x,y,z)=>{let d=9;for(let b of B){let e=dist(b,x,y,z),K=b.k;if(b.sub){e=-e;let h=max(K-abs(d-e),0)/K;d=max(d,e)+h*h*K*.25}else{let h=max(K-abs(d-e),0)/K;d=min(d,e)-h*h*K*.25}}return d};
 let lo=[9,9,9],hi=[-9,-9,-9];for(let b of B){if(b.sub)continue;let R=b.t===1?max(b.r[0],b.r[1]):b.m?max(...b.r):0;for(let i=0;i<3;i++)for(let p of b.t===1?[b.c,b.e]:[b.c]){let r=R||b.r[i];lo[i]=min(lo[i],p[i]-r);hi[i]=max(hi[i],p[i]+r)}}
 let h=max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/n,pad=h*2.2;if(sym){let m=max(-lo[0],hi[0]);lo[0]=-m;hi[0]=m}let N=lo.map((v,i)=>2*Math.ceil((hi[i]-v+2*pad)/h/2)+1),O=lo.map((v,i)=>(v+hi[i])/2-(N[i]-1)*h/2),[nx,ny,nz]=N,G=new Float32Array(nx*ny*nz),at=(i,j,q)=>i+nx*(j+ny*q),mid=(nx-1)/2;
 /* a coarse look first, then full care only near the surface */
 let H2=h*2,CX=Math.ceil(nx/2)+1,CY=Math.ceil(ny/2)+1,CZ=Math.ceil(nz/2)+1,K=new Float32Array(CX*CY*CZ);for(let q=0;q<CZ;q++,yield)for(let j=0;j<CY;j++)for(let i=0;i<CX;i++)K[i+CX*(j+CY*q)]=F(O[0]+i*H2,O[1]+j*H2,O[2]+q*H2);
 for(let q=0;q<nz;q++,yield)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(sym&&i>mid){G[at(i,j,q)]=G[at(nx-1-i,j,q)];continue}let c=K[(i>>1)+CX*((j>>1)+CY*(q>>1))];G[at(i,j,q)]=abs(c)>h*6.2?c:F(O[0]+i*h,O[1]+j*h,O[2]+q*h)}
 let id=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[],E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]],v=new Float32Array(8);
 for(let q=0;q<nz-1;q++,yield)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;for(let c=0;c<8;c++){v[c]=G[at(i+(c&1),j+(c>>1&1),q+(c>>2))];if(v[c]<0)m|=1<<c}if(!m||m===255)continue;let x=0,y=0,z=0,t=0;for(let [a,b] of E){if((m>>a&1)===(m>>b&1))continue;let u=v[a]/(v[a]-v[b]);x+=(a&1)+u*((b&1)-(a&1));y+=(a>>1&1)+u*((b>>1&1)-(a>>1&1));z+=(a>>2)+u*((b>>2)-(a>>2));t++}id[at(i,j,q)]=P.length/3;P.push(O[0]+(i+x/t)*h,O[1]+(j+y/t)*h,O[2]+(q+z/t)*h)}
 let quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
 for(let q=1;q<nz-1;q++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){let a=G[at(i,j,q)]<0;if(a!==G[at(i+1,j,q)]<0)quad(id[at(i,j-1,q-1)],id[at(i,j,q-1)],id[at(i,j,q)],id[at(i,j-1,q)],a);if(a!==G[at(i,j+1,q)]<0)quad(id[at(i-1,j,q-1)],id[at(i-1,j,q)],id[at(i,j,q)],id[at(i,j,q-1)],a);if(a!==G[at(i,j,q+1)]<0)quad(id[at(i-1,j-1,q)],id[at(i,j-1,q)],id[at(i,j,q)],id[at(i-1,j,q)],a)}
 let c=P.length/3,Nn=new Float32Array(c*3),L=new Float32Array(c*3),W=new Float32Array(c),e=h*.5;for(let i=0;i<c;i++){if(!(i%48))yield;let x=P[i*3],y=P[i*3+1],z=P[i*3+2];for(let g=0;g<2;g++){let d=F(x,y,z);if(abs(d)<h*.02)break;let a=F(x+e,y,z)-d,b=F(x,y+e,z)-d,w=F(x,y,z+e)-d,l=HY(a,b,w)||1,s=clamp(d,-h*.5,h*.5);x-=a/l*s;y-=b/l*s;z-=w/l*s}P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;
  let a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),w=F(x,y,z+e)-F(x,y,z-e),l=HY(a,b,w)||1;a/=l;b/=l;w/=l;Nn[i*3]=a;Nn[i*3+1]=b;Nn[i*3+2]=w;let m=9,s=B[0];for(let q of B){if(q.sub){if(q.col&&abs(dist(q,x,y,z))<h*.8){s=q;m=-9}continue}let d=dist(q,x,y,z)-(q.b||0);if(d<m){m=d;s=q}}let k1=paint?.(x,y,z,s.col,[a,b,w])||s.col,r=lin(k1);L[i*3]=r[0];L[i*3+1]=r[1];L[i*3+2]=r[2];W[i]=s.mk??mk}
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Nn,3));g.setAttribute('color',new T.BufferAttribute(L,3));g.setAttribute('wk',new T.BufferAttribute(W,1));g.setIndex(I);g.userData={keep:true,clay:1};return g}

/* a soft-edged block, a flame, a wing and a leaf */
const rbox=(a,b,c,r=.08)=>shapeOf['r'+[a,b,c,r]]??=(()=>{let g=new T.BoxGeometry(1,1,1,5,5,5),p=g.attributes.position,n=g.attributes.normal,v=V(),h=V(a/2,b/2,c/2),i3=V(h.x-r,h.y-r,h.z-r);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);let q=[v.x,v.y,v.z].map((t,j)=>{let H=h.getComponent(j),f=clamp(abs(t)*2,0,1),e=f>.9?H:f>.5?H-r*.45:f*(H-r)/.6;return Math.sign(t)*e}),c0=V(...q).clamp(i3.clone().negate(),i3),d=V(...q).sub(c0);if(d.lengthSq()>1e-9)d.normalize();else d.fromBufferAttribute(n,i);let w=c0.addScaledVector(d,r);p.setXYZ(i,w.x,w.y,w.z);n.setXYZ(i,d.x,d.y,d.z)}g.userData={keep:true};return g})();
const lathe=(key,pts,seg=24)=>shapeOf['l:'+key]??=(()=>{let g=new T.LatheGeometry((pts[0][1]>pts.at(-1)[1]?[...pts].reverse():pts).map(v=>new T.Vector2(...v)),seg);g.userData={keep:true};return g})();
const flameGeo=()=>lathe('flame',[[.001,-.5],[.7,-.44],[1,-.18],[.86,.02],[.5,.2],[.26,.36],[.001,.5]],10);
const tubeGeo=(key,pts,r,n=16,s=7)=>shapeOf['u:'+key]??=(()=>{let g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),n,1,s,false),p=g.attributes.position,o=g.attributes.normal;for(let i=0;i<=n;i++){let f=typeof r==='function'?r(i/n):r;for(let j=0;j<=s;j++){let k=i*(s+1)+j;p.setXYZ(k,p.getX(k)-o.getX(k)*(1-f),p.getY(k)-o.getY(k)*(1-f),p.getZ(k)-o.getZ(k)*(1-f))}}g.userData={keep:true};return g})();
function wingGeo(key,f,thick=.02,bend=0){return shapeOf['w:'+key]??=(()=>{let S=40,R=5,P=[],N=[],E=[],I=[],mx=0,my=0;for(let i=0;i<S;i++){let [x,y]=f(i/S*TAU);mx+=x/S;my+=y/S}for(let side of [1,-1]){let b=P.length/3;for(let j=0;j<=R;j++)for(let i=0;i<S;i++){let a=i/S*TAU,t=j/R,[x,y]=f(a);x=mx+(x-mx)*t;y=my+(y-my)*t;P.push(x,y,side*thick*(1-t*t)+bend*(x*x));N.push(0,0,side);E.push(cos(a)*t,sin(a)*t,0)}for(let j=0;j<R;j++)for(let i=0;i<S;i++){let e=(i+1)%S,a=b+j*S+i,c=b+j*S+e,d=a+S,g=c+S;side>0?I.push(a,d,g,a,g,c):I.push(a,g,d,a,c,g)}}let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('ev',new T.Float32BufferAttribute(E,3));g.setIndex(I);g.userData={keep:true};return g})()}
const leafGeo=()=>shapeOf.leaf??=(()=>{let S=[[0,0],[.5,.25],[.62,.55],[.42,.82],[0,1.1],[-.42,.82],[-.62,.55],[-.5,.25]],P=[],N=[];for(let s of [1,-1])for(let i=0;i<8;i++){let a=S[i],b=S[(i+1)%8],m=[0,.5,.12*s],q=[[...m],[a[0],a[1],0],[b[0],b[1],0]];if(s<0)q.reverse();for(let v of q){P.push(...v);let l=HY(v[0],.8);N.push(v[0]/l*.8,.2,s*.8/l)}}let g=geoOf(P,N,0);return g})();
const eyeGeo=s=>shapeOf['ey'+s]??=(()=>{let g=new T.SphereGeometry(1,18,14),p=g.attributes.position,E=[];for(let i=0;i<p.count;i++)E.push(p.getX(i),p.getY(i),p.getZ(i)>-.15?s:9*s);g.setAttribute('ev',new T.Float32BufferAttribute(E,3));g.userData={keep:true};return g})();

/* ---------- the shader every creature wears ---------- */
function liveMat(o={}){noiseSheet();let U={uEy:{value:new T.Vector4(0,0,1,0)},uDz:{value:0},uIr:{value:C(o.iris||'#d98a2b')},uSc:{value:C(o.white||'#fffbee')},uFx:{value:new T.Vector4(1,.96,.86,0)},uLf:{value:1}},m=new T.MeshBasicMaterial({color:'#ffffff',vertexColors:true});m.live=U;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,WU,U,{uDot:dotU});
 s.vertexShader='attribute float wk;attribute vec3 ev;flat varying float vK;varying vec3 vWn,vWp,vLp,vEv,vRo,vVp;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 vK=wk;vEv=ev;vLp=position;vWp=(modelMatrix*vec4(transformed,1.)).xyz;vWn=normalize(mat3(modelMatrix)*normal);vRo=modelMatrix[3].xyz;vVp=mvPosition.xyz;`);
 s.fragmentShader='flat varying float vK;varying vec3 vWn,vWp,vLp,vEv,vRo,vVp;uniform vec4 uEy,uFx;uniform float uDz,uLf,uGs,uDot;uniform vec3 uIr,uSc;\n#define FW(x) fwidth(x)\n'+landGL+s.fragmentShader.replace('#include <opaque_fragment>',`
 ${bossSee}
 vec3 N=normalize(vWn),P=vWp,V=normalize(cameraPosition-P),c=outgoingLight,q=vLp;int k=int(vK+.5);float l=dot(N,uSun),dt=0.,gl=0.,em=0.;
 vec2 uv=vec2(q.x*.8+q.z*.6,q.y);
 if(k==1){float t=texture2D(uNz,vec2(atan(q.x,q.z+.001)*.62,q.y*.42)).r,u=texture2D(uNz,vec2(q.x*.5+q.z*.4,q.y*.9)).r;dt=(t-.5)*.42;c*=.93+.12*step(.60,t);c*=1.-.10*step(u,.10);}
 else if(k==2){vec3 r=reflect(-V,N);float m=smoothstep(-.02,.02,r.y+.10*(texture2D(uNz,uv*.12).r-.5));c*=mix(.70,1.08,m);gl=smoothstep(.62,.64,r.y)*smoothstep(.92,.90,r.y)*.34+smoothstep(.965,.97,dot(r,uSun))*.6;c*=1.-.10*step(texture2D(uNz,vec2(uv.x*.9,uv.y*.16)).r,.12);}
 else if(k==4){float t=texture2D(uNz,uv*.7).r;c*=.975+.05*step(.5,t);}
 else if(k==5){float t=texture2D(uNz,vec2(atan(q.x,q.z+.001)*.9,q.y*.10)).r;dt=(t-.5)*.30;c*=mix(.80,1.05,smoothstep(.26,.31,t));}
 else if(k==6){float f=1.-abs(dot(N,V));c=mix(c,c*1.25+.10,smoothstep(.42,.45,f)*.55);c*=.90+.22*smoothstep(-.35,.7,N.y);gl=smoothstep(.945,.955,dot(reflect(-V,N),uSun))*.85+.28*smoothstep(.90,.91,dot(N,normalize(uSun+vec3(.9,.1,.4))));}
 else if(k==7){vec4 t=texture2D(uNz,uv*.30);dt=(t.r-.5)*.24;c*=mix(.88,1.,step(.10,t.b));}
 else if(k==12){vec4 t=texture2D(uNz,uv*vec2(.17,.21));float g=1.-smoothstep(.05,.085,t.b);c=mix(c,c*.72,1.-smoothstep(.085,.12,t.b));c=mix(c,mix(vec3(1.,.28,.03),vec3(1.,.74,.20),.5+.5*sin(uT*3.+t.a*20.)),g);em=g;}
 else if(k==11){float r=length(vEv.xy),an=atan(vEv.y,vEv.x);c*=1.-.42*smoothstep(.84,.86,r+.03*sin(an*22.));float vn=abs(fract(an*2.2)-.5);c*=1.-.16*(1.-smoothstep(.03,.05,vn*r))*step(.2,r);float d=length(vEv.xy-vec2(.10,.30));c=mix(c,vec3(1.,.84,.42),1.-smoothstep(.29,.31,d));c=mix(c,vec3(.12,.13,.22),1.-smoothstep(.17,.19,d));c=mix(c,vec3(1.,.97,.85),1.-smoothstep(.055,.07,distance(vEv.xy,vec2(.05,.37))));}
 float sh0=1.;if(uOn.x>.5)sh0=tapS(uS0,(uM0*vec4(vRo+vec3(0.,.55,0.),1.)).xyz*.5+.5,uOn.z);sh0=mix(.30,1.,sh0)*mix(1.,cloudAt(vRo.xz),.55);
 float fl=clamp(fwidth(l+dt)*.8,.016,.09),a=smoothstep(-.1-fl,-.1+fl,l+dt),b=smoothstep(.345-fl,.345+fl,l+dt),h=smoothstep(.808-fl,.808+fl,l+dt*.5);
 vec3 tint=mix(uShd,vec3(1.),.10),o2=mix(c*tint,c*mix(.91,1.05,b),a);
 o2+=uG1*c*.34*smoothstep(-.05,-.75,N.y)*(1.-a);
 float f=1.-abs(dot(N,V)),rim=smoothstep(.66,.70,f)*smoothstep(-.30,.10,N.y+.4*l);o2+=(uLit*.07+c*.20)*rim*(.35+.65*a);o2+=c*.07*h*(k==1||k==4?.4:1.);o2+=gl*mix(vec3(1.),c,.25)*(.35+.65*a);
 o2=mix(o2,o2*mix(tint,vec3(1.),.30),1.-sh0);
 if(k==3||em>.5)o2=c*1.10+.04;
 if(k==9||k==10){float s=sign(vEv.z);vec2 e=vEv.xy;float op=uEy.z,ag=uEy.w,top=mix(-.95,1.18,op)+ag*.62*e.x*s-max(ag,0.)*.34+min(ag,0.)*.10,bot=-1.2+max(0.,.9-op)*.55*step(.02,op);vec3 lid=o2;float w=.05;
  if(abs(vEv.z)<5.){
  if(k==9){vec2 ct=uEy.xy*vec2(.34,.26);vec2 d=(e-ct)*vec2(1.,1.16);float r=length(d);vec3 g=uSc*(1.-.16*smoothstep(top-.42,top-.30,e.y));
   g=mix(g,uIr*.42,1.-smoothstep(.555,.575,r));g=mix(g,uIr*(1.-.30*smoothstep(ct.y-.05,ct.y+.02,e.y)),1.-smoothstep(.465,.485,r));g=mix(g,uIr*1.45+.05,(1.-smoothstep(.33,.35,distance(d,vec2(.0,-.20))))*step(r,.47));g=mix(g,vec3(.03,.035,.07),1.-smoothstep(.275,.295,r));g=mix(g,vec3(1.),1.-smoothstep(.135,.155,distance(e,ct+vec2(-.20,.27))));g=mix(g,vec3(1.),(1.-smoothstep(.06,.08,distance(e,ct+vec2(.20,-.18))))*.8);
   if(uDz>.5){float an=atan(e.y,e.x*s),sp=sin(an+length(e)*11.-uT*9.);g=mix(uSc,vec3(.05,.06,.12),smoothstep(-.1,.1,sp)*step(length(e),.88));}
   float cv=smoothstep(top-.02,top+.02,e.y),ln=smoothstep(top-.17,top-.14,e.y);o2=mix(mix(g,vec3(.045,.05,.09),ln),lid*.86,cv);o2=mix(o2,mix(vec3(.045,.05,.09),lid,step(bot-.10,e.y)*0.),step(e.y,bot));o2=mix(o2,vec3(.045,.05,.09),smoothstep(.90,.93,length(e))*(1.-cv));}
  else{vec2 g=e*vec2(1.18,1.06);float in0=(1.-smoothstep(.84,.88,length(g)))*(1.-smoothstep(top-.03,top+.03,e.y))*smoothstep(bot-.03,bot+.03,e.y);if(uDz>.5){vec2 z=abs(e);in0=(1.-smoothstep(.17,.21,abs(z.x-z.y)))*(1.-smoothstep(.78,.82,length(e)));}vec3 gw=uIr*1.12+.06;gw=mix(gw,vec3(1.,1.,.94),1.-smoothstep(.30,.34,distance(e,uEy.xy*vec2(.30,.24))));o2=mix(o2,gw,in0*uLf);}}
 }
 outgoingLight=mix(lampS(o2,P),uFx.rgb*1.05,uFx.w);
 #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'live';return m}

/* ---------- building: loose pieces first, then one mesh for every joint ---------- */
const chipMat=new T.MeshBasicMaterial;chipMat.userData.keep=true;
function bit3(par,geo,col,mk=mSK,x=0,y=0,z=0,a=1,h=a,d=a,rz=0,rx=0,ry=0,o={}){let m=new T.Mesh(geo,chipMat);m.position.set(x,y,z);m.scale.set(a,h,d);m.rotation.set(rx,ry,rz);m.userData={chip:1,col,mk,...o};par.add(m);return m}
const eye=(par,x,y,z,a=.12,b=a*1.25,o={})=>{let l=[];for(let s of o.one?[1]:[1,-1])l.push(bit3(par,eyeGeo(s),o.lid||'#19203a',o.mk??mEY,s*x,y,z,a,b,o.d??a*.55,s*(o.tilt||0),o.rx||0,s*(o.ry??.30),{noInk:o.ink===false}));return l};
function joinUp(list,key){if(clayNote)return {g:clayStub(),h:null};return shapeOf['f'+cfg().quality+':'+key]??=(()=>{let nv=0,ni=0,nk=0,L=[];for(let m of list){m.updateMatrix();let g=m.geometry,c=g.attributes.position.count,q=g.index?g.index.count:c;g.boundingSphere||g.computeBoundingSphere();let s=max(m.scale.x,m.scale.y,m.scale.z),ink=!m.userData.noInk&&s*g.boundingSphere.radius>.035&&m.userData.mk!==mGL;L.push([m,g,c,q,ink]);nv+=c;ni+=q;if(ink)nk+=q}
 let P=new Float32Array(nv*3),N=new Float32Array(nv*3),S=new Float32Array(nv*3),K=new Float32Array(nv),Cc=new Float32Array(nv*3),E=new Float32Array(nv*3),I=new Uint32Array(ni),J=new Uint32Array(nk),v=0,i=0,j=0,m3=new T.Matrix3;
 for(let [m,g,c,q,ink] of L){let e=m.matrix.elements,p=g.attributes.position.array,n=g.attributes.normal.array,sn=g.userData.clay?n:hullNormals(g),a=m3.getNormalMatrix(m.matrix).elements,cl=lin(m.userData.col||'#ffffff'),gc=g.userData.clay&&!m.userData.tint?g.attributes.color.array:null,gk=g.userData.clay?g.attributes.wk.array:null,ge=g.attributes.ev?.array,fl=m.matrix.determinant()<0;
  for(let t=0;t<c;t++){let x=p[t*3],y=p[t*3+1],z=p[t*3+2],w=(v+t)*3;P[w]=e[0]*x+e[4]*y+e[8]*z+e[12];P[w+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[w+2]=e[2]*x+e[6]*y+e[10]*z+e[14];for(let [A,B] of [[n,N],[sn,S]]){x=A[t*3];y=A[t*3+1];z=A[t*3+2];let X=a[0]*x+a[3]*y+a[6]*z,Y=a[1]*x+a[4]*y+a[7]*z,Z=a[2]*x+a[5]*y+a[8]*z,l=HY(X,Y,Z)||1;B[w]=X/l;B[w+1]=Y/l;B[w+2]=Z/l}
   for(let u=0;u<3;u++){Cc[w+u]=gc?gc[t*3+u]:cl[u];E[w+u]=ge?ge[t*3+u]:0}K[v+t]=gk&&m.userData.mk===mSK?gk[t]:m.userData.mk}
  let G=g.index?.array;for(let t=0;t<q;t++){let u=fl?(t%3===1?t+1:t%3===2?t-1:t):t,d=(G?G[u]:u)+v;I[i++]=d;if(ink)J[j++]=d}v+=c}
 let mk=(idx,at)=>{let g=new T.BufferGeometry;g.setIndex(new T.BufferAttribute(idx,1));for(let k in at)g.setAttribute(k,at[k]);g.userData={keep:true};return g},A=(a,n)=>new T.BufferAttribute(a,n),pos=A(P,3),g=mk(I,{position:pos,normal:A(N,3),color:A(Cc,3),wk:A(K,1),ev:A(E,3)});g.computeBoundingSphere();let h=nk?mk(J,{position:pos,sn:A(S,3)}):null;if(h)h.boundingSphere=g.boundingSphere;return {g,h}})()}
function fuse(A,key,o={}){let mat=A.mat=liveMat(o),n=0,put=(par,w,m0)=>{let m=m0||new T.Mesh(w.g,mat);if(m0){m0.geometry=w.g;m0.material=mat}else par.add(m);m.layers.enable(4);m.raycast=()=>{};if(w.h){let e=new T.Mesh(w.h,edgeHard);e.renderOrder=1;e.raycast=()=>{};m.add(e)}return m},go=g=>{let kids=[...g.children],l=kids.filter(m=>m.userData.chip&&!m.userData.own);for(let m of kids)if(m.userData.chip&&m.userData.own){let c=new T.Mesh(m.geometry,chipMat);c.userData={...m.userData};put(g,joinUp([c],key+'/'+n++),m)}else if(!m.isMesh)go(m);if(l.length){let w=joinUp(l,key+'/'+n++);for(let m of l)g.remove(m);put(g,w)}};go(A.g);return A}

/* ---------- moods: where it looks, how it feels ---------- */
function livePose(o,t,s,a,ouch){foePose(o,t,s,a,ouch);foeBody(o,t);let A=o.art,U=A?.mat?.live;if(!U)return;let r=run,p=r&&(foeAim?.(o)||r.p),e=U.uEy.value,dz=o.dizzy>0||o.stun>.25&&!o.burn||o.open>0,w=foeWind(o),mv=o.mvn,seed0=(o.seed||0)*3.1,bl=(t*.31+seed0)%1,lx=.55*wander(t*.6,seed0,1.7),ly=.35*wander(t*.6,seed0+5,2.1),op=.80,ag=.04;
 if(p&&(o.alert||o.gk)){let d=az(o,p)-o.yaw;lx=clamp(sin(d)*1.6,-1,1);ly=clamp((p.jy||0)*.5+.05,-1,1);ag=o.gk?.42:.34;op=.92}if(w>0||mv){ag=1;op=.84;ly-=.1}if(o.hit>0){ag=1;op=1.05}if(o.phase)ag=max(ag,.7);if(o.slow>0&&!mv){op*=.72;ag=min(ag,.1)}if(o.hurt>.05){op=.16;ag=.5}if(dz){op=1;ag=-.4}if(bl<.035&&!dz&&!(w>0))op=min(op,.02);if(o.fake)op=max(op,.9);
 let k=.28;e.x=mix(e.x,lx,k);e.y=mix(e.y,ly,k);e.z=mix(e.z,op,op<.1||e.z<.1?.7:k);e.w=mix(e.w,ag,k*.8);U.uDz.value=dz?1:0;U.uLf.value=1;
 let F=U.uFx.value,hot;if((o.hurt||0)>(A.hh||0)+.015)A.fl=1;A.hh=o.hurt||0;A.fl=(A.fl||0)*.70;hot=A.fl*.72;if(hot>.02){F.set(1,.97,.88,hot)}else if(o.burn>0)F.set(1,.42,.10,.16+.08*sin(t*17));else if(o.slow>0&&!o.gk)F.set(.45,.80,1,.26);else F.w=mix(F.w,0,.3);
 /* gather before a blow, stretch into it */
 let b=A.body,q=o.hit>0?.16*min(1,o.hit*4):w>0?-.13*smooth(w):0;q-=clamp((o.hurt||0)*1.1,0,.16)*(o.gk?.4:1);if(o.cr&&A.q?.jelly)q*=.5;if(!(o.gk==='fold'&&o.hide)){let g=o.gk?.55:1;if(o.gk||!o.cr)b.scale.set(1-q*.5*g,1+q*g,1-q*.5*g);else b.scale.multiply(_ps.set(1-q*.5,1+q,1-q*.5))}
 if(A.q?.jaw){A.jw=mix(A.jw||0,o.hit>0||mv&&(mv.t%1.1)<.35?1:w>0?.45:dz?.55:.06+.05*sin(t*2.1),.25);A.q.jaw.rotation.x=(A.q.jaw.k??.7)*A.jw}
 if(A.q?.ears)A.q.ears.forEach((g,i)=>{let e=i%2?-1:1;g.rotation.z=(g.z0??=g.rotation.z)+e*(.05*sin(t*2.3+i)+.30*max(0,ag-.5)-(dz?.35:0))})}
const _ps=V();
