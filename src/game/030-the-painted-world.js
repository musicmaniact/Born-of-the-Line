/* ================================================================
   THE PAINTED WORLD · one cel shader for land, trees, stone and sky
   Real cast shadows, painted ground, ink lines, water, bending grass
   ================================================================ */
const lands3=[ // ground light/mid/dark, path, path edge, shade tint, light, sky top/mid/horizon, cloud shade, water deep/main, leaves, second leaves, trunk, far hills
{g:['#a8d95a','#79c04c','#479746'],p:['#f8dfa0','#dcab63'],sh:'#7f95d8',lt:'#fff3c0',sky:['#1f7fdc','#6cc4f5','#e6f8ef'],cs:'#bcdcf0',w:['#2c9ed8','#59cdee'],l:['#a5dc4e','#58b851','#2f8f5b'],l2:['#ffd862','#f3a93f','#cf7a3a'],t:'#8a5a41',far:['#6fb79a','#9fd0c8']},
{g:['#74c46c','#419d60','#1f7552'],p:['#dcc78f','#a88956'],sh:'#6b86c4',lt:'#e6ffb8',sky:['#176b80','#54b39c','#dcf3bd'],cs:'#a4d3bd',w:['#1c7d8c','#3fb0ae'],l:['#59c583','#268f63','#15655a'],l2:['#c8dd5b','#8bb246','#53803f'],t:'#6b4a3f',far:['#2f8a74','#6cb698']},
{g:['#93dfa9','#58c09b','#2b968a'],p:['#faf2c6','#cdbf86'],sh:'#7a93d6',lt:'#fff6d0',sky:['#2f97e2','#86dcf2','#fdf3da'],cs:'#c0e2ee',w:['#2496cc','#5fd6ea'],l:['#8fe3ac','#3fb29d','#26838a'],l2:['#ff9fae','#ee6f8c','#b94f78'],t:'#7b5f58',far:['#5fb3bd','#9ed6da']},
{g:['#cbdc74','#9dc45a','#699c4e'],p:['#fff2d6','#dabd92'],sh:'#8a8fe0',lt:'#fff0d0',sky:['#4f74ec','#a3bdfb','#fff1e2'],cs:'#c9cdf5',w:['#4f8fe6','#86c3f7'],l:['#b9dc66','#6bb06a','#3f8272'],l2:['#ffbf5c','#ee8f45','#bb6242'],t:'#84604c',far:['#8f9fdc','#bcc6f2']},
{g:['#d6805a','#ad5748','#7b383e'],p:['#f0b46d','#b46b42'],sh:'#775a9c',lt:'#ffd9a0',sky:['#4a1c4e','#b8403f','#ffb45c'],cs:'#9c4a55',w:['#e2461f','#ff8a2b'],l:['#ffab45','#e55f31','#a03335'],l2:['#7e4a58','#5a3148','#3b2038'],t:'#432a35',far:['#7a3346','#b2514b']},
{g:['#f0d596','#dbb571','#b48c55'],p:['#fdeabd','#cf9f5a'],sh:'#8486bd',lt:'#fff2c4',sky:['#2f7fa6','#92c9c6','#fdebc0'],cs:'#cbd2bd',w:['#2b8f9c','#5cc3c0'],l:['#74dccb','#36a7a1','#22757d'],l2:['#f3c65a','#d1963a','#99682f'],t:'#7a5a44',far:['#b39a72','#d6c59b']},
{g:['#c6de8c','#95c275','#64996a'],p:['#ffefda','#e2b8a3'],sh:'#9a8fe0',lt:'#fff0d8',sky:['#7b73ee','#f0b2df','#fff2dc'],cs:'#e3bfe2',w:['#5f8fe8','#94c9f6'],l:['#ffd2e0','#f99cbd','#cc689f'],l2:['#fff3c0','#ffcf7d','#df9560'],t:'#7a4d58',far:['#b98cc9','#e0b5dc']},
{g:['#ffffff','#e6f3fc','#bcdaf1'],p:['#cfe1f0','#98b9d8'],sh:'#7f9fe6',lt:'#fff6e4',sky:['#2f62c4','#93c2f0','#f5f4ff'],cs:'#bcd2f0',w:['#4b8fd6','#8fd0f5'],l:['#4fae9f','#2f847f','#215c68'],l2:['#e98a5b','#c35f48','#8a4147'],t:'#6b5560',far:['#8fb0dc','#c3d7ef']},
{g:['#7d8ee6','#5a68c8','#3e4699'],p:['#b6c1ff','#7d88e2'],sh:'#5f56b8',lt:'#d9e2ff',sky:['#0e0f38','#3a2f88','#d56db6'],cs:'#5b49a6',w:['#2b8fc4','#5ce6ee'],l:['#ffb0da','#b866d6','#6240aa'],l2:['#7ff0ea','#38b4cd','#2a6fa6'],t:'#2c2b5c',far:['#3f3a86','#6f58b0']},
{g:['#fffaf0','#f6ead2','#dfceb0'],p:['#fffefb','#cdb893'],sh:'#93a0cf',lt:'#fff8e4',sky:['#7fa9d6','#d9e6ec','#fff8e6'],cs:'#d2dbe4',w:['#3a7fb0','#74b8dd'],l:['#7be0d2','#36afa8','#237c86'],l2:['#ffcb6b','#f09a46','#bd6b3b'],t:'#6d6070',far:['#b9bfcb','#dcdfe2']}];
const WU={uNz:{value:null},uS0:{value:null},uS1:{value:null},uM0:{value:new T.Matrix4},uM1:{value:new T.Matrix4},uOn:{value:new T.Vector4(0,0,1024,1024)},uSun:{value:new T.Vector3(-.63,.74,.235).normalize()},
 uShd:{value:new T.Color},uLit:{value:new T.Color},uG0:{value:new T.Color},uG1:{value:new T.Color},uG2:{value:new T.Color},uP0:{value:new T.Color},uP1:{value:new T.Color},uCs:{value:new T.Color},uHz:{value:new T.Color},uW1:{value:new T.Color},uSk:{value:new T.Color},uLp:{value:[0,1,2].map(()=>new T.Vector4(0,-99,0,1))},uLc:{value:[0,1,2].map(()=>new T.Vector3)},uDm:{value:0},
 uRd:{value:new T.Vector4(0,0,0,0)},uT:{value:0},uCl:{value:.62},uRg:{value:0},uHv:{value:new T.Vector4(0,0,0,0)},uHw:{value:new T.Vector3(0,-99,0)},uGs:{value:0},uDry:{value:0},uWv:{value:Array.from({length:6},()=>new T.Vector4(0,0,-99,0))},uFeet:{value:Array.from({length:6},()=>new T.Vector3(0,-99,0))}};

/* a repeating sheet of noise; every channel is spread evenly, so a threshold is a share of the area */
let nzArr=null;
function noiseSheet(){if(nzArr)return WU.uNz.value;let N=256,K=kept.m.get('nz');if(K?.v?.length===N*N&&K.d?.length===N*N*4){kept.m.delete('nz');nzArr=K.v;return noiseTex(K.d,N)}let R=seed(9127),lat=[];for(let o=0;o<5;o++){let n=4<<o;lat.push({n,v:Float32Array.from({length:n*n},()=>R())})}
 let val=new Float32Array(N*N),c1=new Float32Array(N*N),c2=new Float32Array(N*N),c3=new Float32Array(N*N),M=14,pt=Array.from({length:M*M},()=>[R(),R(),R()]);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0,am=1;for(let {n,v} of lat){let u=x/N*n,w=y/N*n,i=Math.floor(u),j=Math.floor(w),a=u-i,b=w-j;a=a*a*(3-2*a);b=b*b*(3-2*b);let g=(p,q)=>v[(p%n)+(q%n)*n];s+=am*((g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b);am*=.48}
  let k=y*N+x,u=x/N*M,w=y/N*M,ci=Math.floor(u),cj=Math.floor(w),d1=9,d2=9,id=0;for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){let P=pt[(ci+p+M)%M+(cj+q+M)%M*M],dx=ci+p+P[0]-u,dy=cj+q+P[1]-w,d=HY(dx,dy);if(d<d1){d2=d1;d1=d;id=P[2]}else if(d<d2)d2=d}
  val[k]=s;c1[k]=d1;c2[k]=d2-d1;c3[k]=id}
 let even=a=>{let o=Uint32Array.from({length:a.length},(_,i)=>i).sort((p,q)=>a[p]-a[q]),e=new Float32Array(a.length);o.forEach((i,r)=>e[i]=r/a.length);return e};val=even(val);
 nzArr=val;let hf=T.DataUtils.toHalfFloat,d=new Uint16Array(N*N*4);for(let i=0;i<N*N;i++){d[i*4]=hf(val[i]);d[i*4+1]=hf(c1[i]);d[i*4+2]=hf(c2[i]);d[i*4+3]=hf(c3[i])}keptPut('nz',{v:nzArr.slice(),d:d.slice()});return noiseTex(d,N)}
function noiseTex(d,N){
 let t=new T.DataTexture(d,N,N,T.RGBAFormat,T.HalfFloatType);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.userData={keep:true};t.needsUpdate=true;return WU.uNz.value=t}
function nz(u,v){let N=256;u=(u-Math.floor(u))*N-.5;v=(v-Math.floor(v))*N-.5;let i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,g=(p,q)=>nzArr[(p+N)%N+(q+N)%N*N];return (g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b}
const toneAt=(x,z)=>.72*nz(x*.031,z*.031)+.28*nz(x*.11+.3,z*.11+.3),
 roadAt=(x,z)=>{let q=WU.uRd.value,a=9;if(q.y>.5)a=abs(x-sin(z*.236+q.x)*1.39)-1.12;if(q.z>0)a=min(a,HY(x,z-q.w)-q.z);return a+(nz(x*.09,z*.09)-.5)*.95};

const tapGL=`float tapS(highp sampler2DShadow t,vec3 u,float n){if(u.x<.004||u.y<.004||u.x>.996||u.y>.996||u.z>1.)return 1.;float e=1./n,z=u.z-.0011,r=0.;vec2 q=u.xy*n,b=floor(q+.5),f=q+.5-b;b=(b-.5)*e;
 if(n<1100.){vec2 w0=3.-2.*f,w1=1.+2.*f,o0=((2.-f)/w0-1.)*e,o1=(f/w1+1.)*e;r=(w0.x*w0.y*texture(t,vec3(b+o0,z))+w1.x*w0.y*texture(t,vec3(b+vec2(o1.x,o0.y),z))+w0.x*w1.y*texture(t,vec3(b+vec2(o0.x,o1.y),z))+w1.x*w1.y*texture(t,vec3(b+o1,z)))/16.;}
 else{vec2 w0=4.-3.*f,w2=1.+3.*f,o0=((3.-2.*f)/w0-2.)*e,o1=(3.+f)/7.*e,o2=(f/w2+2.)*e;
  r=(w0.x*w0.y*texture(t,vec3(b+o0,z))+7.*w0.y*texture(t,vec3(b+vec2(o1.x,o0.y),z))+w2.x*w0.y*texture(t,vec3(b+vec2(o2.x,o0.y),z))+7.*w0.x*texture(t,vec3(b+vec2(o0.x,o1.y),z))+49.*texture(t,vec3(b+o1,z))+7.*w2.x*texture(t,vec3(b+vec2(o2.x,o1.y),z))+w0.x*w2.y*texture(t,vec3(b+vec2(o0.x,o2.y),z))+7.*w2.y*texture(t,vec3(b+vec2(o1.x,o2.y),z))+w2.x*w2.y*texture(t,vec3(b+o2,z)))/144.;}
 return smoothstep(.24,.76,r);}`;
const lampGL0=`uniform vec4 uLp[3];uniform vec3 uLc[3];uniform float uDm;
vec3 lampS(vec3 c,vec3 p){vec3 g=c*mix(vec3(1.),vec3(.22,.26,.52),uDm);for(int i=0;i<3;i++){float d=distance(p,uLp[i].xyz)/max(uLp[i].w,.01),f=max(0.,1.-d);f=.45*f*f+.26*smoothstep(.30,.33,f)+.26*smoothstep(.62,.65,f);g+=uLc[i]*f*(.09+c*.80);}return g;}
`;
const landGL=lampGL0+`uniform sampler2D uNz;uniform highp sampler2DShadow uS0,uS1;uniform mat4 uM0,uM1;uniform vec4 uOn,uRd,uHv;uniform vec3 uSun,uShd,uLit,uG0,uG1,uG2,uP0,uP1,uCs,uHz,uW1,uSk;uniform float uT,uCl,uDry;uniform int uRg;uniform vec4 uWv[6];
vec3 drainS(vec3 c,vec3 p){float k=uDry,g=0.;if(k<.005&&uWv[0].z<0.)return c;for(int i=0;i<6;i++){float d=distance(p.xz,uWv[i].xy)-uWv[i].z;k*=smoothstep(-1.1,.2,d);g+=uWv[i].w*(1.-smoothstep(0.,.6,abs(d)));}float y=dot(c,vec3(.30,.55,.15));return mix(c,vec3(y)*vec3(1.06,1.01,.93)+.015,k)+vec3(1.,.84,.46)*min(g,1.)*.34;}
float tapS(highp sampler2DShadow t,vec3 u,float n){if(u.x<.004||u.y<.004||u.x>.996||u.y>.996||u.z>1.)return 1.;float e=1./n,z=u.z-.0011,r=0.;vec2 q=u.xy*n,b=floor(q+.5),f=q+.5-b;b=(b-.5)*e;
 if(n<1100.){vec2 w0=3.-2.*f,w1=1.+2.*f,o0=((2.-f)/w0-1.)*e,o1=(f/w1+1.)*e;r=(w0.x*w0.y*texture(t,vec3(b+o0,z))+w1.x*w0.y*texture(t,vec3(b+vec2(o1.x,o0.y),z))+w0.x*w1.y*texture(t,vec3(b+vec2(o0.x,o1.y),z))+w1.x*w1.y*texture(t,vec3(b+o1,z)))/16.;}
 else{vec2 w0=4.-3.*f,w2=1.+3.*f,o0=((3.-2.*f)/w0-2.)*e,o1=(3.+f)/7.*e,o2=(f/w2+2.)*e;
  r=(w0.x*w0.y*texture(t,vec3(b+o0,z))+7.*w0.y*texture(t,vec3(b+vec2(o1.x,o0.y),z))+w2.x*w0.y*texture(t,vec3(b+vec2(o2.x,o0.y),z))+7.*w0.x*texture(t,vec3(b+vec2(o0.x,o1.y),z))+49.*texture(t,vec3(b+o1,z))+7.*w2.x*texture(t,vec3(b+vec2(o2.x,o1.y),z))+w0.x*w2.y*texture(t,vec3(b+vec2(o0.x,o2.y),z))+7.*w2.y*texture(t,vec3(b+vec2(o1.x,o2.y),z))+w2.x*w2.y*texture(t,vec3(b+o2,z)))/144.;}
 return smoothstep(.24,.76,r);}
float sunAt(vec3 p,vec3 n){float s=1.;if(uOn.x>.5)s=tapS(uS0,(uM0*vec4(p+n*.07,1.)).xyz*.5+.5,uOn.z);if(uOn.y>.5)s=min(s,tapS(uS1,(uM1*vec4(p+n*.05,1.)).xyz*.5+.5,uOn.w));return s;}
float cloudAt(vec2 p){float c=texture2D(uNz,p*.0105+uT*vec2(.0042,.0012)).r+(texture2D(uNz,p*.12).r-.5)*.016,w=max(FW(c),.0008);return 1.-uCl*smoothstep(.735-w,.735+w,c);}
float roadD(vec2 p){float a=9.;if(uRd.y>.5)a=abs(p.x-sin(p.y*.236+uRd.x)*1.39)-1.12;if(uRd.z>0.)a=min(a,length(p-vec2(0.,uRd.w))-uRd.z);return a+(texture2D(uNz,p*.09).r-.5)*.95;}
vec3 groundC(vec2 p,float hi){
 float a=texture2D(uNz,p*.031).r,b=texture2D(uNz,p*.11+.3).r,f=.72*a+.28*b+(texture2D(uNz,p*.47).r-.5)*.045,w=max(FW(f)*1.5,.017);
 float k1=smoothstep(.56-w,.56+w,f),k2=1.-smoothstep(.33-w,.33+w,f);
 vec3 c=mix(uG1,uG0,k1);c=mix(c,uG2,k2*.86);
 float st=texture2D(uNz,vec2(p.x*.62,p.y*.20)).r;                      // brush strokes
 c=mix(c,mix(uG0,uG1,k1),.40*smoothstep(.88,.93,st)*(1.-k2));c=mix(c,uG2,.28*smoothstep(.11,.06,st)*(1.-k2));
 {vec2 e=uSun.xz*.016;float rl=(texture2D(uNz,p*.052+e).r-texture2D(uNz,p*.052-e).r)*2.1+(texture2D(uNz,p*.29+e*3.).r-texture2D(uNz,p*.29-e*3.).r)*.42;c*=1.+clamp(rl,-.24,.20);c*=.955+.09*texture2D(uNz,p*.73).r;}
 if(uRg==4){vec4 q=texture2D(uNz,p*.045+.02*b);float g=1.-smoothstep(.025,.05,q.b);c=mix(c,uG2*.42,(1.-smoothstep(.05,.085,q.b))*.9);c=mix(c,mix(vec3(1.,.22,.03),vec3(1.,.72,.16),.5+.5*sin(uT*1.6+a*20.)),g*smoothstep(.45,.6,a));}
 if(uRg==5){float r=sin(p.y*3.1+b*7.+a*9.);c=mix(c,uG2,.30*smoothstep(.80,.87,r));vec2 t=p/1.5,h=abs(fract(t)-.5);float m=max(h.x,h.y),on=step(.80,texture2D(uNz,(floor(t)+.5)*.137).r);vec3 br=mix(vec3(.72,.42,.13),vec3(.90,.62,.22),step(.5,fract(floor(t.x)*.5+floor(t.y)*.5)));br*=1.-.4*smoothstep(.41,.425,m)*(1.-smoothstep(.45,.465,m));float rv=length(abs(fract(t)-.5)-.36);br=mix(br,vec3(.98,.82,.45),1.-smoothstep(.035,.05,rv));c=mix(c,br,on*step(m,.47));}
 if(uRg==6||uRg==3){vec4 q=texture2D(uNz,p*.19);float pt=(1.-smoothstep(.10,.125,q.g))*step(uRg==6?.42:.80,q.a);c=mix(c,uRg==6?mix(vec3(1.,.55,.70),vec3(1.,.82,.88),step(.7,q.a)):vec3(1.,.95,.86),pt);}
 if(uRg==7){float r=sin(p.y*2.2+p.x*.5+b*6.+a*8.);c=mix(c,uG2,.55*smoothstep(.86,.92,r)*(1.-k2));vec4 q=texture2D(uNz,p*.33);c+=.35*step(.93,q.a)*(1.-smoothstep(.05,.07,q.g))*(.5+.5*sin(uT*3.+q.a*200.));}
 if(uRg==8){vec2 t=p/vec2(1.9,1.15);t.x+=.5*mod(floor(t.y),2.);vec2 h=abs(fract(t)-.5);float e=max((h.x-.5)*1.9,(h.y-.5)*1.15)+.5*0.;float ln=smoothstep(-.055,-.035,e);float id=texture2D(uNz,(floor(t)+.5)*.173).r;c=mix(c,mix(uG0,uG2,step(.5,id)),.30*step(.62,abs(id-.5)*2.));c=mix(c,uG2*.62,ln);c=mix(c,vec3(.72,.80,1.),.55*step(.93,id)*(1.-smoothstep(.012,.022,abs(max((h.x-.5)*1.9,(h.y-.5)*1.15)+.16))));}
 if(uRg==9){float ln=abs(fract(p.y*.62)-.5);c=mix(c,vec3(.45,.68,.86),.55*smoothstep(.487,.492,ln));float hq=abs(fract((p.x+p.y)*2.6+b*.25)-.5);c=mix(c,vec3(.34,.38,.52),.5*k2*smoothstep(.40,.44,hq));}
 if(uRg==2){vec4 q=texture2D(uNz,p*.07);c=mix(c,uG2*1.04,.5*(1.-smoothstep(.03,.05,abs(q.g-.42)))*k2);}
 if(hi<.5){float d=roadD(p),aw=max(FW(d),.004),in0=1.-smoothstep(-aw,aw,d);
  if(in0>0.){float cut=1.-smoothstep(-aw,aw,roadD(p-uSun.xz*.0+vec2(-.14,-.10)));vec4 q=texture2D(uNz,p*.24);
   vec3 r=mix(uP0,uP1,.42*smoothstep(-.30-aw,-.30+aw,d+(b-.5)*.18));r=mix(r,uP1,.6*smoothstep(.80,.81,texture2D(uNz,vec2(p.x*.16,p.y*.42)).r));
   float pb=(1.-smoothstep(.17,.20,q.g))*step(.80,q.a);r=mix(r,mix(uP1,vec3(1.),.35),pb*.75);r=mix(r,uP1*.78,(1.-smoothstep(.17,.20,texture2D(uNz,p*.24+vec2(-.006,-.010)).g))*step(.80,q.a)*(1.-pb));
   r=mix(uP1*uShd*1.22,r,cut);
   if(uRd.z>2.5){float g=abs(length(p-vec2(0.,uRd.w))-uRd.z*.70);r=mix(r,uP1*.92,1.-smoothstep(.05,.07,g+(b-.5)*.03));g=abs(length(p-vec2(0.,uRd.w))-uRd.z*.62);r=mix(r,uP1*.92,1.-smoothstep(.022,.04,g+(b-.5)*.03));}
   c=mix(c,r,in0);}
  c*=1.-.16*(1.-smoothstep(0.,.11,d))*(1.-in0);}
 return c;}
`;
const seeGL=`if(uHv.w>.5&&vWp.y>uHv2.y+.42&&-vVp.z<-uHv.z-.75){float q=distance(vVp.xy/-vVp.z,uHv.xy/-uHv.z)*-uHv.z;if(q<1.62){vec2 g=mod(floor(gl_FragCoord.xy/uDot),2.);if(q<1.32||g.x==g.y)discard;}}`;
const inkSee=seeGL;
const bossSee=`if(uGs>.02&&uHv.w>.5&&-vVp.z<-uHv.z-.7){float q=distance(vVp.xy/-vVp.z*vec2(1.,.80),uHv.xy/-uHv.z*vec2(1.,.80))*-uHv.z,k=(1.-smoothstep(1.05,1.75,q))*uGs;vec2 g=mod(floor(gl_FragCoord.xy/uDot),4.);float b=mod(g.x*2.+g.y*3.+floor(g.y*.5)*2.+floor(g.x*.5),8.)/8.;if(b<k*.86)discard;}`;

function landMat(){ // every baked piece of scenery uses this
 noiseSheet();let m=new T.MeshBasicMaterial({color:'#ffffff',vertexColors:true});m.userData.look=-1;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,WU,{uDot:dotU,uHv2:WU.uHw});
 s.vertexShader='attribute float wk;varying float vK;varying vec3 vWn,vWp,vVp;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 vK=wk;vWp=(modelMatrix*vec4(transformed,1.)).xyz;vWn=normalize(mat3(modelMatrix)*normal);vVp=mvPosition.xyz;`);
 s.fragmentShader='varying float vK;varying vec3 vWn,vWp,vVp;uniform float uDot;uniform vec3 uHv2;\n#define FW(x) fwidth(x)\n'+landGL+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 N=normalize(vWn),P=vWp;int k=int(vK+.5);
 if(k!=2){${seeGL}}
 float l=dot(N,uSun),s=1.,far=smoothstep(34.,60.,-vVp.z);vec3 c=outgoingLight;float cl=cloudAt(P.xz);
 if(k==8){float a=smoothstep(-.02,.0,l+(texture2D(uNz,P.xy*.05).r-.5)*.3),b=smoothstep(.50,.52,l);vec3 V8=normalize(cameraPosition-P);float r8=pow(1.-abs(dot(N,V8)),2.),t8=texture2D(uNz,P.xy*.09+P.z*.05).r;outgoingLight=mix(mix(uCs,vec3(1.),.55*a),vec3(1.),a*.55+b*.45)*c;outgoingLight=mix(outgoingLight,outgoingLight*mix(uCs,vec3(1.),.5),(1.-smoothstep(-.6,.5,N.y+(t8-.5)*.5))*.55)+uLit*(r8*.22*a+.05*b);}
 else if(k==5){outgoingLight=c*(1.05+.18*smoothstep(.45,.5,l));}
 else{
  s=sunAt(P,N);
  if(k==2){if(N.y>.6)c=groundC(P.xz,step(.25,P.y));else{float t=texture2D(uNz,vec2((P.x+P.z)*.16,P.y*.10)).r;float lip=-.20-.30*t-.16*texture2D(uNz,vec2((P.x+P.z)*.42,.3)).r;c=P.y>lip&&P.y<.1?mix(uG1,uG2,.65):c*mix(.80,1.06,step(.42,t));}if(P.y>.25)c=mix(c,vec3(1.,1.,.90),.10);}
  if(k==1){float t=texture2D(uNz,vec2(P.x+P.z*.6,P.y+P.z*.35)*.30).r;l+=(t-.5)*.26;c*=.95+.10*smoothstep(.60,.64,t);}
  if(k==3){float t=texture2D(uNz,vec2((P.x+P.z)*.17,P.y*.33)).r,t2=texture2D(uNz,vec2((P.x-P.z)*.05,P.y*.52)).r;c*=mix(.84,1.,smoothstep(.30,.32,t));c=mix(c,c*1.13+.02,smoothstep(.86,.87,t));c*=1.-.13*(1.-smoothstep(.02,.03,abs(t2-.5)));
   float ms=smoothstep(.0,.03,N.y-.60+(t-.5)*.5);if(P.y>-1.4)c=mix(c,mix(uG1,uG2,step(t,.5)*.6),ms);}
  if(k==4&&abs(N.y)<.5&&far<1.){float u=abs(N.x)>abs(N.z)?P.z:P.x;vec2 q=vec2(u/.78,P.y/.37);q.x+=.5*mod(floor(q.y),2.);vec2 h=abs(fract(q)-.5);float id=texture2D(uNz,(floor(q)+.5)*.217).r,wb=(texture2D(uNz,vec2(u,P.y)*.9).r-.5)*.035,e=max((h.x-.5)*.78,(h.y-.5)*.37)+wb;c*=mix(.88,1.10,id);c*=1.-.42*smoothstep(-.036,-.022,e);c+=.10*c*(1.-smoothstep(.0,.03,abs(fract(q.y)-.86)))*step(e,-.04);}
  if(k==6){float u=abs(N.x)>abs(N.z)?P.z:P.x;vec2 q=vec2(u*3.4,P.y*4.6);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-vec2(.5,1.);float r=length(f*vec2(1.,.92));c*=1.-.30*smoothstep(.50,.56,r)*step(r,1.);c*=.94+.12*texture2D(uNz,(floor(q)+.5)*.19).r;}
  if(k==7){float t=texture2D(uNz,vec2((P.x+P.z)*1.1,P.y*.13)).r;c*=mix(.82,1.05,smoothstep(.34,.38,t));}
  float fl=clamp(FW(l)*.8,.012,.09),a=smoothstep(-fl,fl,l)*s*cl,b=smoothstep(.41-fl,.41+fl,l)*s,h=smoothstep(.81-fl,.81+fl,l)*s;
  if(k==2)b=1.,h=0.;
  float up=clamp(N.y*.5+.5,0.,1.);vec3 amb=mix(mix(uShd,uG1,.46)*.94,uShd*1.08+.015,up),sh=c*amb*(k==1?.92:1.);sh*=mix(.90,1.08,smoothstep(-.5,.1,l));
  if(k!=2)c*=mix(vec3(1.),vec3(1.10,.96,.80),.75*(1.-smoothstep(fl,.24+fl,l)));
  outgoingLight=mix(sh,c*mix(.90,1.05,b),a)+(uLit*.055+c*.09)*h*a;
  vec3 V=normalize(cameraPosition-P);float rim=smoothstep(.67,.77,1.-abs(dot(N,V)))*smoothstep(.0,.12,N.y+.2)*(k==2?0.:1.);if(k!=4)outgoingLight+=rim*a*(uLit*.05+c*.12);
  if(P.y<-.9)outgoingLight=mix(outgoingLight,uHz,.80*smoothstep(-1.,-9.,P.y));
 }
 outgoingLight=lampS(drainS(outgoingLight,P),P);
 #include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>'land';return m}
const dotU={value:1.5};

/* ink lines around scenery: thin with distance, and they take the air color */
let landInk=null;
function sceneInk(){if(landInk)return landInk;landInk=new T.ShaderMaterial({side:T.BackSide,fog:false,uniforms:{wh:edgeMat.uniforms.wh,uHz:WU.uHz,uHv:WU.uHv,uHv2:WU.uHw,uDot:dotU,uInk:{value:1}},
 vertexShader:`attribute vec3 sn;uniform vec2 wh;uniform float uInk;varying vec3 vWp,vVp;varying float vF;void main(){vec4 w=modelMatrix*vec4(position,1.);vWp=w.xyz;vec4 e=viewMatrix*w;vVp=e.xyz;vec4 p=projectionMatrix*e;vec3 n=normalize(mat3(viewMatrix)*mat3(modelMatrix)*sn);vec2 d=n.xy;
 float q=projectionMatrix[3][3]>.5?1.:clamp(25./p.w,.0,1.35);vF=projectionMatrix[3][3]>.5?0.:1.-exp(-pow(p.w*.0125,2.));p.xy+=d/(length(d)+.035)*p.w*2.*1.12*uInk*q/wh;p.z+=.00012*p.w;gl_Position=p;}`,
 fragmentShader:`uniform vec3 uHz;uniform vec4 uHv;uniform vec3 uHv2;uniform float uDot;varying vec3 vWp,vVp;varying float vF;void main(){${seeGL}vec3 c=mix(vec3(.022,.030,.066),uHz,clamp(vF*1.15,0.,1.));if(vWp.y<-.9)c=mix(c,uHz,.8*smoothstep(-1.,-9.,vWp.y));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`});landInk.userData.keep=true;return landInk}
const snOf=new WeakMap;
function hullNormals(g){let s=snOf.get(g);if(s)return s;let p=g.attributes.position,n=g.attributes.normal,m=new Map,key=i=>round(p.getX(i)*500)+','+round(p.getY(i)*500)+','+round(p.getZ(i)*500);
 for(let i=0;i<p.count;i++){let k=key(i),a=m.get(k)||m.set(k,[0,0,0,new Set]).get(k),t=[n.getX(i),n.getY(i),n.getZ(i)],h=t.map(v=>round(v*20)).join();if(a[3].has(h))continue;a[3].add(h);a[0]+=t[0];a[1]+=t[1];a[2]+=t[2]}
 s=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){let a=m.get(key(i)),l=HY(a[0],a[1],a[2])||1;s.set([a[0]/l,a[1]/l,a[2]/l],i*3)}snOf.set(g,s);return s}

function bake(root){root.updateMatrixWorld(true);let list=[],nv=0,ni=0,nk=0;
 root.traverse(o=>{if(!o.isMesh)return;let g=o.geometry,c=g.attributes.position.count,q=g.index?g.index.count:c;g.boundingSphere||g.computeBoundingSphere();let k=o.userData.k??g.userData.k??0,e=o.matrixWorld.elements,s=max(HY(e[0],e[1],e[2]),HY(e[4],e[5],e[6]),HY(e[8],e[9],e[10])),lf=g.userData.leaf&&k===1&&leafSpot(o,s),ink=!(k===2||k===8||o.userData.noInk||g.userData.noInk||s*g.boundingSphere.radius<.13);list.push([o,g,c,q,k,ink,lf]);nv+=c;ni+=q;if(ink)nk+=q});
 if(!nv){dispose(root);return}
 let P=new Float32Array(nv*3),N=new Float32Array(nv*3),S=new Float32Array(nv*3),K=new Float32Array(nv),L=new Float32Array(nv*3),I=new Uint32Array(ni),J=new Uint32Array(nk),v=0,i=0,j=0,col=new T.Color,m3=new T.Matrix3;
 for(let [o,g,c,q,k,ink,lf] of list){let p=g.attributes.position.array,n=g.attributes.normal.array,sn=ink?hullNormals(g):n,e=o.matrixWorld.elements,a=m3.getNormalMatrix(o.matrixWorld).elements,st=g.attributes.position.isInterleavedBufferAttribute;if(st)throw Error('interleaved');col.copy(o.material.color);if(lf)col.multiplyScalar(.72);let flip=o.matrixWorld.determinant()<0;
  let e0=e[0],e1=e[1],e2=e[2],e4=e[4],e5=e[5],e6=e[6],e8=e[8],e9=e[9],e10=e[10],e12=e[12],e13=e[13],e14=e[14],a0=a[0],a1=a[1],a2=a[2],a3=a[3],a4=a[4],a5=a[5],a6=a[6],a7=a[7],a8=a[8],cr=col.r,cg=col.g,cb=col.b;
  for(let t=0,w=v*3,u=0;t<c;t++,w+=3,u+=3){let x=p[u],y=p[u+1],z=p[u+2];P[w]=e0*x+e4*y+e8*z+e12;P[w+1]=e1*x+e5*y+e9*z+e13;P[w+2]=e2*x+e6*y+e10*z+e14;
   x=n[u];y=n[u+1];z=n[u+2];let X=a0*x+a3*y+a6*z,Y=a1*x+a4*y+a7*z,Z=a2*x+a5*y+a8*z,l=1/(Math.sqrt(X*X+Y*Y+Z*Z)||1);N[w]=X*l;N[w+1]=Y*l;N[w+2]=Z*l;
   if(ink){x=sn[u];y=sn[u+1];z=sn[u+2];X=a0*x+a3*y+a6*z;Y=a1*x+a4*y+a7*z;Z=a2*x+a5*y+a8*z;l=1/(Math.sqrt(X*X+Y*Y+Z*Z)||1);S[w]=X*l;S[w+1]=Y*l;S[w+2]=Z*l}
   L[w]=cr;L[w+1]=cg;L[w+2]=cb;K[v+t]=k}
  let G=g.index?.array;for(let t=0;t<q;t++){let u=t;if(flip)u=t%3===1?t+1:t%3===2?t-1:t;let id=(G?G[u]:u)+v;I[i++]=id;if(ink)J[j++]=id}v+=c}
 dispose(root);let at=(a,n)=>new T.BufferAttribute(a,n),g=new T.BufferGeometry;g.setIndex(at(I,1));g.setAttribute('position',at(P,3));g.setAttribute('normal',at(N,3));g.setAttribute('color',at(L,3));g.setAttribute('wk',at(K,1));g.computeBoundingSphere();
 let o=mesh(sc,g,landMat());o.layers.enable(5);o.userData.land=1;if(world)world.shadeOld=1;
 if(nk){let h=new T.BufferGeometry;h.setIndex(at(J,1));h.setAttribute('position',g.attributes.position);h.setAttribute('sn',at(S,3));h.boundingSphere=g.boundingSphere;let e=mesh(o,h,sceneInk());e.renderOrder=1;e.raycast=()=>{};o.userData.ink=e}
 return o}

/* ---------- cast shadows: once for the land, every frame for the living ---------- */
let shPass=null;
function shadowTarget(n){let t=new T.WebGLRenderTarget(n,n,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:true});t.depthTexture=new T.DepthTexture(n,n,T.UnsignedIntType);t.depthTexture.minFilter=t.depthTexture.magFilter=T.LinearFilter;t.depthTexture.compareFunction=T.LessEqualCompare;return t}
function shadowGear(){if(shPass)return shPass;let c=()=>new T.OrthographicCamera(-1,1,1,-1,.5,120);shPass={a:c(),b:c(),m:new T.MeshBasicMaterial({color:'#fff',side:T.DoubleSide,colorWrite:false}),t0:null,t1:null};shPass.a.layers.set(5);shPass.b.layers.set(4);shPass.m.userData.keep=true;return shPass}
function aimShade(c,x,z,rw,rl,y=1.5,n=0,tall=5.2){let S=WU.uSun.value,to=V(x,y,z),up=abs(S.y)>.98?V(0,0,1):V(0,1,0);c.position.copy(to).addScaledVector(S,60);c.up.copy(up);c.lookAt(to);c.updateMatrixWorld();let e=c.matrixWorld.elements,r=[0,1].map(i=>{let a=V(e[i*4],e[i*4+1],e[i*4+2]);return abs(a.x)*rw+abs(a.y)*tall+abs(a.z)*rl});
 if(n){let q=[0,1].map(i=>{let a=V(e[i*4],e[i*4+1],e[i*4+2]),px=2*r[i]/n,d=a.dot(c.position);return Math.round(d/px)*px-d});c.position.addScaledVector(V(e[0],e[1],e[2]),q[0]).addScaledVector(V(e[4],e[5],e[6]),q[1])}
 c.left=-r[0];c.right=r[0];c.top=r[1];c.bottom=-r[1];c.near=1;c.far=130;c.updateProjectionMatrix();c.updateMatrixWorld()}
function shadePass(t,c){let vg=VF.grp?.parent===sc&&VF.grp.visible;if(vg)VF.grp.visible=false;let old=sc.overrideMaterial,bg=sc.background;sc.overrideMaterial=shPass.m;renderer.setRenderTarget(t);renderer.clear();renderer.render(sc,c);renderer.setRenderTarget(null);sc.overrideMaterial=old;sc.background=bg;if(vg)VF.grp.visible=true}
function castShade(){let w=world,q=cfg().quality,g=shadowGear(),on=WU.uOn.value;if(!w||w.noShade||!w.w){on.x=on.y=0;return}
 if(w.shadeOld){w.shadeOld=0;let n=[1024,2048,3072][q];if(!g.t0||g.t0.width!==n){g.t0?.dispose();g.t0=shadowTarget(n)}on.x=0;aimShade(g.a,0,0,w.w+4.5,w.l+4.5);on.y=0;shadePass(g.t0,g.a);WU.uS0.value=g.t0.depthTexture;WU.uM0.value.multiplyMatrices(g.a.projectionMatrix,g.a.matrixWorldInverse);on.z=n}
 on.x=1;let gi=run?.giant,f=run?gi?V((run.p.x+gi.x)/2,0,(run.p.z+gi.z)/2):run.cam:home?V(0,0,1):fin&&fin.cv?V(fin.cv[0],0,fin.cz||0):mode==='title'?V(w.hx||0,0,-1):null;if(q<1||!f){on.y=0;if(!WU.uS1.value||WU.uS1.value!==g.t1?.depthTexture)WU.uS1.value=g.t0.depthTexture;return}
 let n=q>1?2048:1536;if(!g.t1||g.t1.width!==n){g.t1?.dispose();g.t1=shadowTarget(n)}let z=gi?1.25:run?max(1,(run.zoom||13)/13.2):.6,rw=min(w.w+2,(run?10.5:6)*z*(W<H?.72:1)),rl=(run?11:6)*z*(W<H?1.25:1);aimShade(g.b,f.x,f.z-(run&&!gi?1.5:0),rw,rl,gi?5:1.5,n,gi?12:5.2);on.y=0;shadePass(g.t1,g.b);WU.uS1.value=g.t1.depthTexture;WU.uM1.value.multiplyMatrices(g.b.projectionMatrix,g.b.matrixWorldInverse);on.y=1;on.w=n}

/* ---------- shapes ---------- */
const shapeOf={};
const geoOf=(P,N,k,noInk)=>{let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));if(N)g.setAttribute('normal',new T.Float32BufferAttribute(N,3));else g.computeVertexNormals();g.userData={keep:true,k,noInk};return g};
function leafBall(v=0,lo=0){if(!cfg().quality)lo=min(2,lo+1);return shapeOf['p'+v+lo]??=(()=>{let R=seed(77+v*13),B=[];for(let i=0;i<24;i++){let y=1-2*(i+.5)/24,r=Math.sqrt(1-y*y),a=i*2.39996+v;B.push(V(cos(a)*r,y,sin(a)*r).add(V(R()-.5,R()-.5,R()-.5).multiplyScalar(.28)).normalize())}
 let g=new T.IcosahedronGeometry(1,[4,3,1][lo]),p=g.attributes.position,P=[],N=[],I=[],seen=new Map,d=V(),c=V(),hAt=d=>{c.set(0,0,0);for(let q of B)c.addScaledVector(q,Math.exp(26*(d.dot(q)-1)));c.normalize();let e=Math.acos(min(1,d.dot(c)))/.46;return .80+.22*Math.sqrt(max(.04,1-e*e*.72))};for(let i=0;i<p.count;i++){d.fromBufferAttribute(p,i).normalize();let k=round(d.x*999)+','+round(d.y*999)+','+round(d.z*999),at=seen.get(k);if(at===undefined){seen.set(k,at=P.length/3);let h=hAt(d),n=d.clone().multiplyScalar(.80).addScaledVector(d.clone().sub(c),.95).normalize();P.push(d.x*h,d.y*h*(d.y<0?.80:1),d.z*h);N.push(n.x,n.y,n.z)}I.push(at)}g=geoOf(P,N,1);g.setIndex(I);g.userData.leaf=lo<2;return g})()}
function crag(v=0){return shapeOf['c'+v]??=(()=>{let R=seed(31+v*7),g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,m=new Map,P=[];for(let i=0;i<p.count;i++){let d=V().fromBufferAttribute(p,i),k=d.toArray().map(x=>round(x*99)).join(),s=m.get(k);if(!s)m.set(k,s=.80+R()*.36);let q=d.multiplyScalar(s);q.y=q.y>.62?.62+(q.y-.62)*.3:q.y;P.push(q.x,q.y*1.12,q.z)}return geoOf(P,null,3)})()}
function rockBox(v=0){return shapeOf['b'+v]??=(()=>{let R=seed(53+v*11),n=5,ring=(y,s)=>Array.from({length:7},(_,i)=>{let a=i/7*TAU+.2,r=s*(.86+R()*.26);return [cos(a)*r,y+(R()-.5)*.06,sin(a)*r]}),L=[ring(-1,.80),ring(-.35,.98),ring(.35,.94),ring(.86,.80)],P=[],q=(a,b,c)=>P.push(...a,...b,...c);for(let j=0;j<3;j++)for(let i=0;i<7;i++){let e=(i+1)%7;q(L[j][i],L[j+1][i],L[j+1][e]);q(L[j][i],L[j+1][e],L[j][e])}for(let i=0;i<7;i++)q(L[3][i],[0,1,0],L[3][(i+1)%7]);return geoOf(P,null,3)})()}
function trunk(){return shapeOf.t??=(()=>{let P=[],N=[],S=9,J=7,pt=(i,j)=>{let t=j/J,a=i/S*TAU,r=(.62+.75*Math.pow(1-t,5)*(1+.35*cos(a*3)))*(1-.42*t),cx=.55*sin(t*2.4)*t,cz=.25*sin(t*3.1+1)*t;return [[cx+cos(a)*r,t,cz+sin(a)*r],[cos(a),.15,sin(a)]]};for(let j=0;j<J;j++)for(let i=0;i<S;i++)for(let [a,b] of [[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]]){let [p,n]=pt(a%S,b);P.push(...p);N.push(...n)}return geoOf(P,N,7)})()}
function skirt(){return shapeOf.s??=(()=>{let S=22,P=[],N=[],R=[[1,.0],[.62,.30],[.30,.66],[.02,1]],pt=(i,j)=>{let a=i/S*TAU,z=i%2?1:.80,[r,y]=R[j];if(j===0){r*=z;y=i%2?-.10:.05}let n=V(cos(a),.62+(i%2?.18:-.1),sin(a)).normalize();return [[cos(a)*r,y,sin(a)*r],n.toArray()]};for(let j=0;j<3;j++)for(let i=0;i<S;i++)for(let [a,b] of [[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]]){let [p,n]=pt(a%S,b);P.push(...p);N.push(...n)}for(let i=0;i<S;i++){let a=pt(i,0)[0],b=pt((i+1)%S,0)[0];P.push(...a,...b,0,.12,0);N.push(0,-1,0,0,-1,0,0,-1,0)}return geoOf(P,N,1)})()}
function snowCap(){return shapeOf.sc??=(()=>{let g=skirt(),p=g.attributes.position,n=g.attributes.normal,P=[],N=[];for(let i=0;i<p.count;i++){let y=p.getY(i),k=1.04;P.push(p.getX(i)*k*.72,(y<.02?.30+y*.6:.30+y*.76)+.015,p.getZ(i)*k*.72);N.push(n.getX(i),n.getY(i),n.getZ(i))}return geoOf(P,N,0,1)})()}
const kb=(k,o)=>{o.userData.k=k;return o};
const look=()=>lands3[world?.i??0];

/* ---------- trees: a shape for every region ---------- */
function tree(p,x,z,y,r,R,kind=0,o={}){let i=world.i,L=look(),g=grp(p,x,y,z),v=Math.floor(R()*4),leaf=R()<(o.gold??.16)?L.l2:L.l,tr=L.t;g.scale.setScalar(r*(world.title?1:1.12));g.rotation.y=R()*TAU;g.rotation.z=(R()-.5)*.07;
 let pf=(a,b,c,s,t,q=1)=>{let m=block(g,leafBall((v+t)%4,y<-1?2:s<.8?1:0),leaf[t%3],a,b,c,s,s*.90*q,s);m.rotation.y=a*3+c+t;return m},wood=(h,s)=>{let m=block(g,trunk(),tr,0,0,0,s,h,s);return m},arm=(a,b,c,h,s,q)=>kb(7,block(g,unitCylinder,tr,a,b,c,s,h,s,q));
 let conif=(n,snow)=>{wood(1.5,.17);let H=2.75+R()*.5;for(let j=0;j<n;j++){let t=j/n,s=(.98-.66*t),m=block(g,skirt(),leaf[j===0?2:j<n-1?1:0],0,.62+t*H*.80,0,s,1.04-.20*t,s);m.rotation.y=j*.9;if(snow)block(g,snowCap(),'#ffffff',0,.62+t*H*.80,0,s,1.04-.20*t,s).rotation.y=j*.9}};
 if(i===7)return conif(kind?4:3,1);
 if(i===4){wood(2.1,.19);for(let j=0;j<5;j++){let a=j*2.4;arm(cos(a)*.28,1.2+j*.22,sin(a)*.2,.85,.055,-cos(a)*.95)}if(kind||R()<.45)for(let j=0;j<4;j++)pf(cos(j*2.4)*.55,1.75+j*.17,sin(j*2.4)*.45,.36+R()*.12,j%2,.8);return}
 if(i===5&&kind!==1){wood(1.35,.14);let s=.78;for(let j=0;j<3;j++){kb(1,block(g,unitSphere,leaf[2-j],0,1.42+j*.66,0,s,s*.52,s));kb(5,block(g,unitCylinder,'#e6b04a',0,1.42+j*.66,0,s*1.03,.05,s*1.03));s*=.72}kb(5,block(g,unitGem,'#f7cf66',0,3.15,0,.14,.24,.14));return}
 if(i===8){arm(0,.8,0,1.6,.09);for(let j=0;j<5;j++){let q=kb(j%2?1:5,block(g,unitBox,leaf[j%3],(R()-.5)*.9,1.55+j*.28,(R()-.5)*.8,.62-j*.05,.62-j*.05,.62-j*.05));q.rotation.y=j*.5}return}
 if(i===9&&kind!==1){arm(0,.75,0,1.5,.07);for(let j=0;j<4;j++){let q=kb(1,block(g,unitCone,leaf[j%2?0:1],0,1.05+j*.52,0,.92-j*.19,.72,.92-j*.19));q.rotation.y=j*.4}return}
 if(kind===1||i===1&&R()<.35)return conif(3+(R()>.5));
 if(i===2&&R()<.5){wood(1.9,.17);for(let j=0;j<7;j++){let a=j*2.4,d=j?.62:0;pf(cos(a)*d,1.95-(j?.28:0),sin(a)*d,j?.46:.72,j?j%2+1:0,j?1.5:.8)}return}
 if(i===3){let m=wood(1.7,.16);m.rotation.z=-.22;for(let [a,b,c,s,t] of [[.55,1.62,0,.62,2],[.95,1.85,.1,.55,1],[.25,1.95,-.05,.6,1],[.72,2.22,.05,.5,0],[1.35,2.05,0,.38,0]])pf(a,b,c,s,t,.72);return}
 /* round crowns */
 let H=1.35+R()*.35;wood(H+.25,.19);arm(.27,H*.80,0,.75,.065,-.75);arm(-.25,H*.86,.06,.62,.055,.8);
 let S=kind===2?1.25:1;pf(0,H+.42,0,.86*S,2);let n=4+(R()>.5);for(let j=0;j<n;j++){let a=j/n*TAU+R()*.5,d=(.62+R()*.16)*S;pf(cos(a)*d,H+.22+R()*.36,sin(a)*d,(.50+R()*.17)*S,j%2+1)}pf(.10,H+1.0*S,.05,.62*S,1);pf(-.24,H+1.12*S,.18,.42*S,0);
 if(i===6||i===0&&R()<.3)for(let j=0;j<5;j++){let a=j*2.4;kb(5,block(g,unitGem,i===6?'#fff3f6':'#ff6a4d',cos(a)*.86*S,H+.42+R()*.6,sin(a)*.86*S,.085))}}
function bush(p,x,z,r,R,y=0){let L=look(),l=R()<.14?L.l2:L.l,n=2+(R()>.4);for(let j=0;j<n;j++){let a=R()*TAU,m=block(p,leafBall(j,1),l[j===0?2:1],x+cos(a)*r*.6*(j>0),y+r*.28,z+sin(a)*r*.5*(j>0),r*(j?.62:.86),r*(j?.60:.74),r*(j?.62:.86));m.rotation.y=a}if(R()<.45&&![4,8].includes(world.i))for(let j=0;j<4;j++){let a=R()*TAU;kb(5,block(p,unitGem,world.b[R()>.5?4:3],x+cos(a)*r*.62,y+r*(.55+R()*.35),z+sin(a)*r*.62,.07*r+.03))}}
function boulder(p,x,z,r,R,y=0,c=null){let b=c||world.b[7],m=block(p,R()>.45?crag(Math.floor(R()*3)):rockBox(Math.floor(R()*3)),b,x,y+r*.36,z,r,r*(.70+R()*.35),r*.9);m.rotation.y=R()*TAU;return m}
function tuft(p,x,y,z,r,R,flower=false){let b=world.b,L=look(),m=kb(1,block(p,bladeTuft(),R()>.5?L.g[2]:L.l[1],x,y,z,r*.95,r*(.85+R()*.5),r*.95));m.rotation.y=R()*TAU;m.userData.noInk=1;
 if(flower){let h=(.2+R()*.2)*r,cc=R()>.45?b[3]:R()>.5?b[4]:'#fff9e1',q=block(p,petals(),cc,x+.06*r,y+h,z,.13*r);q.rotation.set(.5,R()*3,0);q.userData.k=0;kb(5,block(p,unitGem,'#ffae2a',x+.06*r,y+h+.02*r,z+.012*r,.042*r))}}
function bladeTuft(){return shapeOf.bt??=(()=>{let P=[],N=[];for(let i=0;i<5;i++){let a=i*TAU/5+.4,dx=cos(a),dz=sin(a),w=.055,h=.30+(i%3)*.09,l=.16+(i%2)*.07,p=[[-dz*w,0,dx*w],[dz*w,0,-dx*w],[dx*l*.4+dz*w*.7,h*.6,dz*l*.4-dx*w*.7],[dx*l*.4-dz*w*.7,h*.6,dz*l*.4+dx*w*.7],[dx*l,h,dz*l]];for(let t of [[0,1,2],[0,2,3],[3,2,4]]){for(let q of t){P.push(...p[q]);N.push(-.25,.95,.2)}for(let q of [...t].reverse()){P.push(...p[q]);N.push(-.25,.95,.2)}}}return geoOf(P,N,1,1)})()}
function petals(){return shapeOf.pt??=(()=>{let P=[],N=[];for(let i=0;i<5;i++){let a=i*TAU/5,q=(r,b,y)=>[cos(a+b)*r,y,sin(a+b)*r],p=[[0,0,0],q(.72,-.42,.10),q(1.05,0,.12),q(.72,.42,.10)];for(let t of [[0,2,1],[0,3,2],[0,1,2],[0,2,3]])for(let j of t){P.push(...p[j]);N.push(-.3,.9,.3)}}return geoOf(P,N,0,1)})()}

/* ---------- houses ---------- */
function house(p,x,z,y,s,roof,mill=false){let g=grp(p,x,y,z),b=world.b,wall='#fff1cf',tim='#7d4a40',navy='#24486c',st=C(b[7]).lerp(C('#ffffff'),.18).getHex();g.scale.setScalar(s);
 kb(4,block(g,unitBox,st,0,.16,0,2.06,.34,1.52));block(g,unitBox,wall,0,.86,0,1.86,1.16,1.34);let gable=shapeOf.gb??=(()=>{let a=[-.5,0,.5],b0=[.5,0,.5],c=[0,1,.5],d=[-.5,0,-.5],e=[.5,0,-.5],f=[0,1,-.5];return geoOf([...a,...b0,...c,...e,...d,...f],null,0)})();block(g,gable,wall,0,1.42,0,1.86,.98,1.34);
 for(let r of [-1,1]){kb(6,block(g,unitBox,roof,r*.60,1.86,0,1.62,.15,1.84,-r*.80));block(g,unitBox,tim,r*.90,.86,.68,.12,1.2,.07);block(g,unitBox,tim,r*.56,1.92,.70,1.34,.085,.07,-r*.80);
  block(g,unitBox,tim,r*.53,.93,.685,.42,.47,.05);kb(5,block(g,unitBox,'#ffd97a',r*.53,.93,.70,.32,.37,.05));block(g,unitBox,tim,r*.53,.93,.73,.035,.37,.02);block(g,unitBox,tim,r*.53,.93,.73,.32,.035,.02);block(g,unitBox,'#9c5b43',r*.53,.655,.77,.46,.10,.15);for(let k=-1;k<=1;k++)kb(5,block(g,unitGem,k?b[4]:b[3],r*.53+k*.14,.74,.79,.062))}
 block(g,unitBox,tim,0,1.40,.69,1.88,.11,.07);block(g,unitBox,'#5b3a3e',0,.62,.68,.52,.94,.06);kb(7,block(g,unitBox,b[4],0,.60,.70,.42,.86,.06));kb(5,block(g,unitGem,'#ffe08a',.13,.60,.75,.035));block(g,unitCylinder,tim,0,1.82,.67,.22,.07,.22,0,PI/2);kb(5,block(g,unitCylinder,'#ffd97a',0,1.82,.69,.155,.07,.155,0,PI/2));
 kb(4,block(g,unitBox,st,.62,2.42,-.36,.28,.80,.28));block(g,unitBox,tim,.62,2.84,-.36,.36,.09,.36);
 if(mill){let o=grp(sc,x,y+1.95*s,z+.98*s);o.scale.setScalar(s);for(let i=0;i<4;i++){let h=grp(o);h.rotation.z=i*PI/2;obj(h,unitBox,tim,0,.83,0,.075,1.75,.06,true);obj(h,unitBox,'#fff5cd',.18,1.12,0,.30,1.10,.04,true);obj(h,unitBox,roof,.18,1.52,.03,.30,.12,.04)}ball(o,'#c3572b',0,0,.05,.17,.17,.17,true);world.spins.push(o)}}

/* ---------- islands, far hills and a landmark for every land ---------- */
function island(p,x,y,z,r,R,kind=0){let b=world.b,L=look(),g=grp(p,x,y,z);g.scale.setScalar(r);
 kb(1,block(g,unitCylinder,L.g[1],0,-.06,0,1.02,.16,1.02));kb(1,block(g,unitCylinder,L.g[0],.02,.022,-.02,.90,.02,.90));for(let i=0;i<9;i++){let a=i/9*TAU+R()*.3;kb(1,block(g,leafBall(i%4,2),L.g[i%2+1],cos(a)*.93,-.07,sin(a)*.93,.20+R()*.08,.13,.20))}
 for(let i=0;i<10;i++){let a=i*2.4,t=R()*.28+.42,m=block(g,crag(i%3),i%2?b[7]:C(b[7]).multiplyScalar(.80).getHex(),cos(a)*t,-.42-R()*.35,sin(a)*t,.42,.52+R()*.40,.38);m.rotation.y=a}
 block(g,crag(1),b[7],0,-1.05,0,.62,1.05,.60);block(g,unitCone,C(b[7]).multiplyScalar(.86).getHex(),0,-1.55,0,.44,1.5,.44,PI);
 if(kind){house(p,x,z,y+.02*r,.32*r,b[4],kind===2);for(let j of [-1,1])tree(p,x+j*.62*r,z+.10*r,y,.20*r,R,1)}else for(let j=0;j<3;j++){let a=j*2.1+R();tree(p,x+cos(a)*.5*r,z+sin(a)*.5*r,y,.19*r+R()*.06*r,R,0)}
 if(kind===2){let m=kb(5,block(p,unitBox,L.w[1],x+r*.42,y-r*1.55,z+r*.95,.26*r,3.1*r,r*.07));m.userData.noInk=1;for(let i=0;i<3;i++)kb(5,block(p,unitBox,'#ffffff',x+r*(.33+.09*i),y-r*(1.2+.5*i),z+r*1.0,.025*r,1.6*r,.03*r)).userData.noInk=1}}
function cloudPile(p,x,y,z,s,R){let n=4+Math.floor(R()*3);for(let j=0;j<n;j++){let u=(j-(n-1)/2),m=kb(8,block(p,leafBall(j%4,1),'#ffffff',x+u*s*.95,y+(1-abs(u)/n*1.7)*s*.42,z+(R()-.5)*s*.6,s*(1-.22*abs(u)*.8),s*(.82-.17*abs(u)),s*.85));m.rotation.y=R()*TAU}}
function farHills(p,R,w,L0){let L=look(),i=world.i,hz=C(L.sky[2]),N=26;
 for(let ring=0;ring<2;ring++)for(let j=0;j<N;j++){let a=(j+R()*.7+ring*.5)/N*TAU,d=(ring?98:66)+R()*16,x=sin(a)*d,z=-cos(a)*d,s=(ring?17:9.5)*(.7+R()*.75),c=C(L.far[ring]).lerp(hz,ring*.18).getHex(),y=-13,o;
  if([0,2,6].includes(i)){o=block(p,leafBall(j%4,1),c,x,y+s*.30,z,s*1.35,s*1.02,s*1.1);o.userData.k=0}
  else if(i===8){for(let k=0;k<2;k++){let h=s*(1.3+R()*1.2);o=kb(0,block(p,unitBox,c,x+k*s*.62,y+h*.5,z,s*.52,h,s*.52));for(let q=0;q<4;q++)kb(5,block(p,unitBox,q%2?'#6ce6ec':'#ff9ad0',x+k*s*.62+(q%2-.5)*s*.22,y+h*(.45+.12*q),z+s*.27,s*.09,s*.055,.1)).userData.noInk=1}}
  else if(i===5){o=kb(0,block(p,unitCylinder,c,x,y+s*.6,z,s*.75,s*1.2,s*.6));kb(0,block(p,unitCylinder,c,x,y+s*1.24,z,s*.82,s*.12,s*.66))}
  else{o=block(p,i===9?unitCone:rockBox(j%3),c,x,y+s*.6,z,s*.85,s*(i===9?2.4:1.25),s*.8);o.userData.k=0;o.rotation.y=R()*TAU;if(i!==9){let t=block(p,crag(j%3),[7,3].includes(i)?'#ffffff':c,x,y+s*1.85,z,s*.52,s*.62,s*.5);t.userData.k=0;if(i===4&&!ring&&j%4===0)kb(5,block(p,unitCone,'#ff8a35',x,y+s*2.45,z,s*.20,s*.4,s*.2))}}}
 for(let j=0;j<22;j++){let a=R()*TAU,d=54+R()*62;cloudPile(p,sin(a)*d,-7+R()*4+(j%4===0?11+R()*9:0),-cos(a)*d,3.4+R()*4.6,R)}}
/* what stands past the gate */
function landmark(p,z,R){let i=world.i,b=world.b,L=look(),x=[-9,8,-10,9,-9,10,-8,9,-9,0][i],y=-2.2,g=grp(p,x,y,z),B=(k,ge,c,...a)=>kb(k,block(g,ge,c,...a)),st=b[7],lt=C(b[7]).lerp(C('#ffffff'),.35).getHex();
 island(p,x,y,z,9,R,9);for(let j=0;j<5;j++){let a=j*1.4+.4;tree(p,x+cos(a)*6.4,z+sin(a)*5.4,y,1.6+R()*.7,R,j%2)}
 if(i===0){B(4,unitCylinder,lt,0,4,0,2.1,8,2.1);B(6,unitCone,'#e8583c',0,9.7,0,2.9,3.6,2.9);for(let a of [0,1,2,3])B(5,unitBox,'#24486c',cos(a*PI/2)*2.05,6.4,sin(a*PI/2)*2.05,.9,1.7,.9);B(5,unitSphere,'#ffc941',0,6.2,2,.75,.85,.5);B(0,unitGem,'#ffc941',0,11.9,0,.35,.7,.35)}
 if(i===1){B(7,trunk(),L.t,0,0,0,2.6,9,2.6);for(let j=0;j<9;j++){let a=j*2.4,d=j?3.9:0,m=B(1,leafBall(j%4),L.l[j%3],cos(a)*d,8.6+(j%3)*1.2,sin(a)*d,3.3,2.7,3.3);m.rotation.y=a}for(let j of [-1,1])B(5,unitBox,'#ffe08a',j*.8,2.2,2.2,.5,.8,.3)}
 if(i===2){B(4,unitCylinder,'#f6f1de',0,4.5,0,1.5,9,1.5);for(let j=0;j<3;j++)B(0,unitCylinder,'#f0708c',0,1.8+j*2.8,0,1.54,1.1,1.54);B(5,unitCylinder,'#fff0a0',0,9.7,0,1.1,1.4,1.1);B(6,unitCone,'#f0708c',0,11.1,0,1.7,1.6,1.7)}
 if(i===3){B(4,unitCylinder,lt,0,3.6,0,1.3,7.2,1.3);B(7,unitBox,'#8d5a48',0,7.4,0,5,.4,3.4);house(p,x,z,y+7.6,1.9,b[4]);for(let j of [-1,1])for(let k=0;k<5;k++)B(0,unitGem,['#ef6b4f','#ffd457','#6fb3f2'][k%3],j*(2.6+k*.9),7+k*.55,0,.4,.5,.08)}
 if(i===4){B(0,crag(1),'#5e3040',0,2.6,0,6,6.4,5.4);B(0,rockBox(1),'#7b3d46',0,6.6,0,3,2.6,3);B(5,unitCylinder,'#ffb03f',0,9.2,0,1.9,.3,1.9);for(let j=0;j<4;j++)B(5,unitBox,'#ff6d27',(j-1.5)*1.5,4.8-j%2*1.4,3.6,.45,4.4,.6,(j-1.5)*.16)}
 if(i===5){B(4,unitBox,'#caa066',0,4.5,0,3.8,9,3.8);B(0,unitBox,'#8d6a4a',0,9.3,0,4.4,.7,4.4);B(6,unitCone,'#2f9f9b',0,11.4,0,3.1,3.6,3.1);B(0,unitCylinder,'#8d5b2e',0,6.7,1.94,1.55,.25,1.55,0,PI/2);B(5,unitCylinder,'#fff3cd',0,6.7,2.02,1.32,.25,1.32,0,PI/2);B(0,unitBox,'#24364d',0,7.15,2.2,.12,.95,.06);B(0,unitBox,'#24364d',.32,6.7,2.2,.7,.12,.06)}
 if(i===6){B(0,unitCylinder,'#fff1f3',0,1.7,0,4.2,3.4,4.2);for(let j=0;j<12;j++){let a=j/12*TAU;B(0,unitBox,j%2?'#f27fa6':'#fff5e6',cos(a)*4.1,1.7,sin(a)*4.1,1.2,3.5,1.2).rotation.y=-a}B(6,unitCone,'#f27fa6',0,5.1,0,5.2,3.6,5.2);B(5,unitSphere,'#ffd04a',0,7.2,0,.6)}
 if(i===7){B(4,unitBox,'#b9c6e2',0,3.6,0,6.2,7.2,4.6);for(let j=-1;j<=1;j++){B(5,unitBox,'#ffdf8f',j*1.8,3.6,2.34,.8,2.8,.1);B(0,unitBox,'#ffffff',j*1.8,5.2,2.42,1.1,.22,.2)}for(let e of [-1,1]){B(4,unitCylinder,'#a9b8da',e*3.4,5,0,1.2,10,1.2);B(6,unitCone,'#e07a55',e*3.4,11.2,0,1.6,2.8,1.6)}B(0,unitBox,'#ffffff',0,7.4,0,6.6,.5,5)}
 if(i===8){for(let [a,h,s] of [[0,12,2.6],[-3.4,8,2],[3.3,9.5,2.1]]){B(0,unitBox,a?'#4a4da6':'#5a5fc4',a,h/2,0,s,h,s);for(let j=0;j<h-2;j++)B(5,unitBox,(j+(a>0))%3?'#6ce6ec':'#ff9ad0',a+(j%2-.5)*s*.4,1.5+j,s/2+.02,s*.24,.42,.06)}}
 if(i===9){B(0,unitBox,'#ffffff',0,5.2,0,5.4,10.4,.7);B(5,unitBox,'#ffd77a',0,4.9,.3,4.2,9,.3);B(0,unitBox,'#24486c',-1.5,4.9,1.4,2.2,9,.35).rotation.y=-.8;B(5,unitSphere,'#ffb52e',-1.0,4.7,2.3,.3)}}

/* ---------- grass and flowers that move ---------- */
function bladeField(list,flower){if(!list.length)return;let base=flower?petals():bladeTuft(),g=new T.InstancedBufferGeometry,p=base.attributes.position,keepB=[];
 if(flower){let P=[],K=[];for(let i=0;i<p.count;i++){P.push(p.getX(i)*.115,.30+p.getY(i)*.10,p.getZ(i)*.115);K.push(1)}let q=(x,y,z,k)=>{P.push(x,y,z);K.push(k)};for(let s of [1,-1]){q(-.012*s,0,0,0);q(.012*s,0,0,0);q(0,.30,0,0)}for(let i=0;i<6;i++){let a=i*TAU/6,b=a+TAU/6;q(0,.335,0,2);q(cos(b)*.036,.325,sin(b)*.036,2);q(cos(a)*.036,.325,sin(a)*.036,2)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('fk',new T.Float32BufferAttribute(K,1))}
 else{g.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from(p.array),3));g.setAttribute('fk',new T.Float32BufferAttribute(new Float32Array(p.count),1))}
 let A=new Float32Array(list.length*4),B=new Float32Array(list.length*4);list.forEach((q,i)=>{A.set([q[0],q[1],q[2],q[3]],i*4);B.set([...(q[4]?C(q[4]).toArray():[0,0,0]),q[5]],i*4)});g.setAttribute('iA',new T.InstancedBufferAttribute(A,4));g.setAttribute('iB',new T.InstancedBufferAttribute(B,4));g.instanceCount=list.length;
 let m=new T.MeshBasicMaterial({color:'#ffffff',side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,WU);
  s.vertexShader='attribute vec4 iA,iB;attribute float fk;uniform vec3 uFeet[6];varying vec3 vGc;varying vec3 vRt;varying float vH;\n#define FW(x) .02\n'+landGL+s.vertexShader.replace(BV,`
  float sc0=iA.w,rt=iB.w*6.283,cr=cos(rt),sr=sin(rt);vec3 q=position;vec3 rt0=iA.xyz;q.xz=mat2(cr,-sr,sr,cr)*q.xz;q*=sc0;float hh=clamp(position.y/.45,0.,1.);vH=hh;
  float wv=sin(uT*1.7+rt0.x*.55+rt0.z*.32)*.5+sin(uT*3.1+rt0.x*1.3-rt0.z*.7)*.22;q.x+=(wv*.13+.05)*hh*hh*sc0;
  vec2 bd=vec2(0.);for(int i=0;i<6;i++){vec2 d=rt0.xz-uFeet[i].xz;float r=length(d)+.001;bd+=d/r*(1.-smoothstep(.15,.95,r))*step(abs(uFeet[i].y-rt0.y),.7);}
  q.xz+=bd*hh*.42*sc0;q.y*=1.-.62*clamp(length(bd),0.,1.)*hh;
  vec3 transformed=rt0+q;vRt=rt0;vec3 gc=groundC(rt0.xz,step(.25,rt0.y));${flower?'vGc=fk<.5?gc*.8:fk>1.5?vec3(1.,.55,.05):iB.rgb;':'vec3 tp=mix(uG0*1.10+.02,uG1,.35*step(.5,fract(iB.w*7.)));vGc=mix(gc*.86,tp,smoothstep(.10,.95,hh));'}`);
  s.fragmentShader='varying vec3 vGc;varying vec3 vRt;varying float vH;\n#define FW(x) .02\n'+landGL+s.fragmentShader.replace('#include <opaque_fragment>',`
  float s=sunAt(vRt+vec3(0.,.10,0.),vec3(0.,1.,0.))*cloudAt(vRt.xz);outgoingLight=vGc*mix(uShd*1.05,vec3(1.),s)${flower?'':'*(.97+.07*step(.62,vH)*s)'};outgoingLight=lampS(drainS(outgoingLight,vRt),vRt+vec3(0.,.1,0.));
  #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'blade'+(flower?1:0);
 let o=mesh(sc,g,m);o.frustumCulled=false;o.raycast=()=>{};return o}

/* ---------- water, lava, ink and ice ---------- */
function liquidMat(c,kind=0){noiseSheet();let m=new T.MeshBasicMaterial({color:c});m.onBeforeCompile=s=>{Object.assign(s.uniforms,WU);
 s.vertexShader='attribute vec2 le;varying vec2 vE;varying vec3 vLw;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vE=le;vLw=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader='varying vec2 vE;varying vec3 vLw;\n#define FW(x) fwidth(x)\n'+landGL+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 c=outgoingLight;vec2 p=vLw.xz;float e=vE.x;vec2 fl=vE.y>.5?vec2(uT*.10,0.):vec2(uT*.012,uT*.008);if(vE.y>1.5){p=vec2(vLw.y*.55+uT*1.5,vLw.z);fl=vec2(0.);}
 float n=texture2D(uNz,p*.10-fl).r,n2=texture2D(uNz,p*.27+.4-fl*1.7).r;vec4 q=texture2D(uNz,p*vec2(.085,.12)+.035*n-fl);
 float s=1.;
 ${[`vec3 d=c*vec3(.52,.74,.90);c=mix(d,c,smoothstep(.40,.42,n*.45+e*.62));c=mix(c,c*1.18+.05,smoothstep(.60,.61,n2)*.5);
 c=mix(c,vec3(.93,1.,1.),(1.-smoothstep(.035,.055,q.b))*step(.40,n2)*.72);
 float ed=e+(n2-.5)*.14;c=mix(c,vec3(.97,1.,1.),smoothstep(.900,.915,ed));float l2=abs(ed-.80-.03*sin(uT*1.4));c=mix(c,vec3(.93,1.,1.),(1.-smoothstep(.010,.020,l2))*step(.34,n)*.85);
 s=mix(.80,1.,sunAt(vLw,vec3(0.,1.,0.))*cloudAt(p));if(vE.y>1.5){c=mix(c,vec3(1.),smoothstep(.66,.68,n2));s=1.;}
 {vec2 h=vec2(.011,0.),u1=p*.19-fl*1.4,u2=p*.47+fl*2.1+.3;vec2 gd=vec2(texture2D(uNz,u1+h).r-texture2D(uNz,u1-h).r,texture2D(uNz,u1+h.yx).r-texture2D(uNz,u1-h.yx).r)*1.5+vec2(texture2D(uNz,u2+h).r-texture2D(uNz,u2-h).r,texture2D(uNz,u2+h.yx).r-texture2D(uNz,u2-h.yx).r)*.55;if(vE.y>1.5)gd*=.3;
  vec3 WN=normalize(vec3(-gd.x,1.,-gd.y)),VV=normalize(cameraPosition-vLw),RR=reflect(-VV,WN);float fr=pow(1.-max(dot(VV,WN),0.),2.6);vec3 sk=mix(uHz,uSk,smoothstep(.05,.75,RR.y));sk=mix(sk,vec3(1.),.6*smoothstep(.60,.66,texture2D(uNz,RR.xz/(abs(RR.y)+.35)*.16+uT*.002).r));
  c=mix(c,sk,clamp(fr*1.25+.05,0.,.72)*(1.-smoothstep(.84,.90,e)));float sp=max(dot(normalize(uSun+VV),WN),0.);c+=vec3(1.,.95,.80)*(smoothstep(.965,.990,sp)*.55+smoothstep(.992,.997,sp)*2.4)*s*(1.-step(.86,e));}`,
 `vec3 hot=mix(c,vec3(1.,.86,.36)*(.3+c.r),.75),crust=c*vec3(.30,.14,.16);float k=q.b;c=mix(c,hot,1.-smoothstep(.10,.13,k));c=mix(c,crust,smoothstep(.30,.32,k)*smoothstep(.35,.37,n));c=mix(c,crust*.7,smoothstep(.90,.915,e+(n2-.5)*.16));c*=1.+.09*sin(uT*2.+n*9.);`,
 `c=mix(c*.55,c,smoothstep(.45,.47,n));c=mix(c,vec3(.55,.80,.95),(1.-smoothstep(.02,.04,q.b))*step(.55,n2)*.8);c=mix(c,c*.35,smoothstep(.91,.92,e+(n2-.5)*.12));`,
 `c=mix(c,vec3(1.),smoothstep(.66,.67,texture2D(uNz,vec2(p.x*.9+p.y,p.y-p.x*.2)*.06).r)*.8);c=mix(c,c*vec3(.66,.83,.98),(1.-smoothstep(.02,.035,q.b))*.7);c=mix(c,vec3(1.),smoothstep(.905,.92,e+(n2-.5)*.1));s=mix(.78,1.,sunAt(vLw,vec3(0.,1.,0.))*cloudAt(p));`][kind]}
 outgoingLight=lampS(c*mix(uShd*1.1,vec3(1.),${kind===1?'1.':'smoothstep(.78,1.,s)'}),vLw);
 #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'liq'+kind;return m}
function poolGeo(f,rings=5,S=44){let P=[],E=[],I=[];for(let j=0;j<=rings;j++)for(let i=0;i<S;i++){let a=i/S*TAU,t=j/rings,r=f(a)*t;P.push(cos(a)*r,0,sin(a)*r);E.push(t,0)}for(let j=0;j<rings;j++)for(let i=0;i<S;i++){let e=(i+1)%S,a=j*S+i,b=j*S+e,c=a+S,d=b+S;I.push(a,d,c,a,b,d)}let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('le',new T.Float32BufferAttribute(E,2));g.setIndex(I);g.computeVertexNormals();return g}
function streamMesh(w,c,kind){let P=[],E=[],I=[],n=14,x0=w+.46,q=(x,y,z,e,k)=>{P.push(x,y,z);E.push(e,k);return P.length/3-1};
 for(let i=0;i<=n;i++)for(let j=0;j<=6;j++){let z=(j/6*2-1)*(1.24+.05*sin(i*1.9+j));q((i/n*2-1)*x0,.036,z,abs(j/6*2-1),1)}for(let i=0;i<n;i++)for(let j=0;j<6;j++){let a=i*7+j;I.push(a,a+1,a+8,a,a+8,a+7)}
 let o=mesh(sc,new T.BufferGeometry,liquidMat(c,kind));let g=o.geometry;if(!world.plan?.noFalls)for(let s of [-1,1]){let b=P.length/3;for(let i=0;i<=8;i++)for(let j=0;j<=6;j++){let t=i/8,z=(j/6*2-1)*(1.24+t*.25);q(s*(x0+.62*Math.pow(t,.42)),.036-t*t*11,z,abs(j/6*2-1)*.93,2)}for(let i=0;i<8;i++)for(let j=0;j<6;j++){let a=b+i*7+j;s>0?I.push(a,a+1,a+8,a,a+8,a+7):I.push(a,a+8,a+1,a,a+7,a+8)}}
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('le',new T.Float32BufferAttribute(E,2));g.setIndex(I);g.computeVertexNormals();o.material.side=T.DoubleSide;return o}

/* ---------- sky and the sea of cloud ---------- */
function skyDome(seaY=-11){let L=look(),U={uNz:WU.uNz,uT:WU.uT,uDm:WU.uDm,a:{value:C(L.sky[0])},b:{value:C(L.sky[1])},c:{value:C(L.sky[2])},cs:{value:C(L.cs)},pap:{value:0},st:{value:world.i===8?1:world.i===4?.35:0}},gl=`precision highp float;uniform sampler2D uNz;uniform float uT,pap,st,uDm;uniform vec3 a,b,c,cs;varying vec3 vD;`;
 let sh=(vs,fs,side)=>new T.ShaderMaterial({uniforms:U,depthWrite:false,side,fog:false,vertexShader:vs,fragmentShader:gl+'void main(){'+fs+`
 gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.935,.87,.72),pap);gl_FragColor.rgb*=mix(vec3(1.),vec3(.22,.26,.52),uDm);
 #include <colorspace_fragment>
 }`});
 let d=mesh(sc,new T.SphereGeometry(200,32,20),sh('varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',`vec3 d=normalize(vD);float h=d.y,q=h+.012*sin(atan(d.x,-d.z)*9.);vec3 k=mix(c,b,smoothstep(.0,.20,q));k=mix(k,a,smoothstep(.16,.66,q));
 float w=texture2D(uNz,vec2(d.x/(h+.32),d.z/(h+.32))*vec2(.10,.22)+uT*.0012).r;float m=smoothstep(.02,.16,h);k=mix(k,mix(cs,vec3(1.),.62),smoothstep(.735,.745,w)*m*.55);k=mix(k,vec3(1.),smoothstep(.79,.80,w)*m*.75);
 vec3 sd=normalize(vec3(-.42,.30,-1.));float s=dot(d,sd);k=mix(k,k*.6+vec3(.55,.52,.38),(smoothstep(.955,.957,s)*.28+smoothstep(.978,.980,s)*.34)*(1.-st));k+=vec3(1.,.86,.55)*pow(max(s,0.),18.)*.28*(1.-st);k=mix(k,vec3(2.6,2.3,1.7),smoothstep(.9925,.9932,s));
 if(st>0.){vec4 n=texture2D(uNz,vec2(atan(d.x,-d.z)*.9,h*2.4));k+=st*step(.72,n.a)*(1.-smoothstep(.035,.06,n.g))*smoothstep(.02,.3,h)*(.7+.3*sin(uT*2.+n.a*90.));}
 gl_FragColor=vec4(k,1.);`,T.BackSide));d.frustumCulled=false;d.renderOrder=-20;d.raycast=()=>{};
 let s=mesh(sc,new T.PlaneGeometry(420,420),sh('varying vec3 vD;void main(){vec4 w=modelMatrix*vec4(position,1.);w.xz+=cameraPosition.xz;vD=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',`vec2 p=vD.xz;float f=1.-exp(-pow(distance(vD,cameraPosition)*.0125,2.));vec4 q=texture2D(uNz,p*.017+vec2(uT*.0016,0.));float n=texture2D(uNz,p*.008-vec2(uT*.0009,0.)).r;float h=n*.6+(1.-q.g)*.52,up=texture2D(uNz,p*.017+vec2(uT*.0016,0.)+vec2(.010,-.006)).g-q.g;
 vec3 lo=mix(cs,b,.35),k=mix(lo,cs,smoothstep(.40,.42,h));k=mix(k,mix(cs,vec3(1.),.55),smoothstep(.62,.64,h));k=mix(k,vec3(1.),smoothstep(.0,.03,up)*smoothstep(.55,.57,h));gl_FragColor=vec4(mix(k,mix(c,cs,.12),clamp(f*1.1,0.,1.)),1.);`,T.DoubleSide),0,seaY,0);s.rotation.x=-PI/2;s.frustumCulled=false;s.renderOrder=-19;s.raycast=()=>{};
 world.sky={U,d,s,show:v=>{d.visible=s.visible=v}};return world.sky}

/* ---------- a whole stage of land ---------- */
function paintLook(i){let L=lands3[i];noiseSheet();for(let [k,c] of [['uShd',L.sh],['uLit',L.lt],['uG0',L.g[0]],['uG1',L.g[1]],['uG2',L.g[2]],['uP0',L.p[0]],['uP1',L.p[1]],['uCs',L.cs],['uHz',L.sky[2]],['uW1',L.w[1]],['uSk',L.sky[1]]])WU[k].value.set(c);WU.uRg.value=i;WU.uDry.value=0;WU.uSun.value.set(-.63,.74,.235).normalize();LN.k.warm=0;LN.k.expo=1;for(let v of WU.uWv.value)v.set(0,0,-99,0);WU.uCl.value=mode==='battle'?.62:0;WU.uRd.value.set(0,0,0,0);WU.uOn.value.set(0,0,1024,1024);WU.uHv.value.w=0;WU.uGs.value=0;WU.uHw.value.y=-99;for(let f of WU.uFeet.value)f.y=-99}
function field(stage,home=false){
 let i=stage.i,R=seed((stage.sd??stage.id)*812+17+(stage.trial?2102:0)),b=initWorld(i).b,Lk=look(),p=grp(null),w=home?10.5:stage.paper?7.4:stage.giant?16:stage.boss?10:stage.W||12+stage.id%3,L=home?9.5:stage.L?stage.L:stage.paper?21:stage.giant?16:stage.boss?12:stage.type===3?13:stage.type===4?16:stage.id===0?15:20+stage.id%7;
 world.w=w;world.l=L;world.plan=home||stage.giant||stage.noLand?null:stage.paper?paperPlan():planWild(planLand(stage),stage);world.stream=!home&&[1,2,4].includes(stage.type);world.bridge=world.stream?stage.id%2?3.7:-3.7:0;
 let arena=stage.giant?6:stage.boss||stage.type===3?4.6:stage.noLand?4.4:home?2.15:0;WU.uRd.value.set(i,1,arena,home?.9:stage.boss?-1.4:0);
 let pl=world.plan,rock=b[7],dk=C(rock).multiplyScalar(.82).getHex(),busy=(x,z,m=0)=>world.stream&&abs(z)<1.62+m||pl&&(pl.pits.some(q=>inBox(q,x,z,.12+m))||pl.clear.some(q=>inBox(q,x,z,m))||(pl.wild||[]).some(q=>HY(q.x-x,q.z-z)<q.r*(q.k==='tile'?1.45:1.05)+m)||pl.bridge&&HY(pl.bridge.x-x,pl.bridge.z-z)<2.4);
 groundSlabs(p,rock,rock,w,L,pl?.pits||[]);
 /* the rim: turf, rock below, trees behind */
 let rim=[],per=(x,z,nx,nz)=>rim.push([x,z,nx,nz]);for(let z=-L;z<=L;z+=1.02)for(let s of [-1,1])per(s*w,z,s,0);for(let x=-w;x<=w;x+=1.02){per(x,-L,0,-1);per(x,L,0,1)}
 rim.forEach(([x,z,nx,nz],j)=>{if(world.stream&&nx&&abs(z)<1.75||pl?.pits.some(q=>inBox(q,x,z,.3)))return;let gate=nz===-1&&abs(x)<2.1,out=.42+R()*.18;
  let m=kb(1,block(p,leafBall(j%4,2),Lk.g[j%3===0?1:2],x+nx*out,-.10-R()*.06,z+nz*out,.66+R()*.2,.20+R()*.06,.60));m.rotation.y=R()*TAU;
  for(let k=0;k<2;k++){let q=block(p,(j+k)%3?rockBox(j%3):crag(j%3),(j+k)%2?rock:dk,x+nx*(out-.12-k*.35),-1.0-k*1.7-R()*.4,z+nz*(out-.12-k*.35),.78+R()*.3,1.05+R()*.5,.74);q.rotation.y=R()*TAU}
  if(j%4===0)block(p,crag(2),dk,x+nx*-.4,-4.4-R()*1.4,z+nz*-.4,1.15,1.9+R(),1.1);if(gate)return;
  let near=nz===1;if(j%3===0&&!near||j%5===0)boulder(p,x+nx*(.2+R()*.3),z+nz*(.2+R()*.3),(near?.42:.62)+R()*.42,R);
  else if(j%2)bush(p,x+nx*(.12+R()*.3),z+nz*(.12+R()*.3),(near?.46:.60)+R()*.32,R);
  if(!near&&j%3===1){let r=.98+R()*.62;tree(p,x+nx*(.52+R()*.5),z+nz*(.52+R()*.5),-.05,r,R,i%2&&R()<.6?1:0)}if(near&&abs(x)>w*.72&&j%3===1)tree(p,x,z+.7,-.1,.95+R()*.4,R,i%2)});
 /* the gate */
 if(!home&&!stage.paper){for(let s of [-1,1]){let x=s*1.28;kb(4,block(p,unitBox,rock,x,.22,-L,.92,.44,.92));kb(4,block(p,unitCylinder,rock,x,1.45,-L,.34,2.3,.34));block(p,unitCylinder,b[3],x,2.62,-L,.46,.16,.46);kb(5,block(p,unitGem,b[4],x,3.02,-L,.26,.40,.26))}
  let N=9;for(let j=0;j<N;j++){let a=PI*j/(N-1);kb(4,block(p,unitBox,j%2?rock:dk,-cos(a)*1.28,2.55+sin(a)*1.0,-L-.02,.50,.44,.56,PI/2-a+PI/2)).userData.noInk=0}kb(5,block(p,unitGem,b[3],0,3.72,-L+.2,.24,.30,.2));
  for(let j=0;j<7;j++)kb(7,block(p,unitBox,j%2?'#c9864d':'#dba260',0,-.30-.12*j,-L-1.1-j*.86,2.0,.14,.74));landmark(p,-L-19,R)}
 /* resting places inside the land: stones, bushes, shrines */
 let spots=home?[]:Array.from({length:Math.round(w*L/13)},()=>[(R()*2-1)*(w-.9),(R()*2-1)*(L-1.4)]);for(let [x,z] of spots){if(roadAt(x,z)<.75||busy(x,z,.85))continue;let k=R();
  if(k<.40){let r=.34+R()*.46;boulder(p,x,z,r,R);if(R()<.6)boulder(p,x+r*.95,z+r*.35,r*.52,R);if(R()<.5)bush(p,x-r*.9,z+.1,r*.62,R)}
  else if(k<.70)bush(p,x,z,.36+R()*.26,R);else if(k<.86)shrine(p,x,z,.72+R()*.42,i,R);else{tuft(p,x,.01,z,1.5,R,true);tuft(p,x+.3,.01,z+.12,1.3,R)}}
 if(home)homeLand(p,b,R);
 /* water across the land */
 if(world.stream){streamMesh(w,i===4?'#ff7a28':Lk.w[1],i===4?1:0);for(let s of [-1,1])for(let j=0;j<w*2.1;j++){let x=-w+j/2.1*2+R()*.5;if(abs(x)>w)continue;if(abs(x-world.bridge)<1.6||R()<.30)continue;boulder(p,x,s*(1.42+R()*.2),.17+R()*.22,R,-.05)}
  let x=world.bridge;for(let j=-6;j<=6;j++)kb(7,block(p,unitBox,j%2?'#c9864d':'#dfa562',x,.085+.10*cos(j/6*1.5),j*.245,2.3,.13,.225));for(let a of [-1,1]){for(let c of [-1,1]){kb(7,block(p,unitCylinder,'#7b4a45',x+1.13*a,.42,c*1.44,.11,.95,.11));kb(5,block(p,unitGem,b[3],x+1.13*a,.96,c*1.44,.11,.14,.11))}for(let k=-2;k<=2;k++)block(p,unitBox,'#e8c98f',x+1.13*a,.62-.05*(4-k*k)*.6,k*.56,.05,.05,.60)}}
 /* hills, clouds, other islands */
 if(!stage.paper||1){farHills(p,R,w,L);for(let j=0;j<8;j++){let a=(j+.4*R())/8*TAU+.35,d=30+R()*14;if(abs(sin(a)*d)<13&&cos(a)>0)continue;island(p,sin(a)*d,-4.5-R()*4,-cos(a)*(d+L*.4),2.6+R()*3,R,j%4===0?2:j%2)}}
 cullLand(p);bake(p);
 /* grass where the paint is dark, and along the path */
 let q=cfg().quality,dens=[1,1.05,1.1,1,.34,.46,.95,.26,.24,.6][i]*[.35,1,1.5][q],G=[],F=[],n=Math.round(w*L*4*7.4*dens);
 for(let j=0;j<n;j++){let x=(R()*2-1)*(w+.2),z=(R()*2-1)*(L+.2),t=toneAt(x,z),d=roadAt(x,z),e=min(w-abs(x),L-abs(z)),deep=t<.36,k=deep?.95:d<.6?.8:e<1.2?.75:t>.55?.42:.55;if(d<.10||R()>k||busy(x,z,.06))continue;let v=R();G.push([x,-.01,z,(deep?1.05:d<.6||e<1.2?.82:.60)+v*.42,R(),(deep?1.12:.92)+.35*R()*R()])}
 let drifts=Math.round((home?7:w*L/19)*[1,.6,1.1,1.2,.25,.4,1.5,.25,.35,.5][i]);for(let j=0;j<drifts;j++){let x=(R()*2-1)*(w-.8),z=(R()*2-1)*(L-1),c=one2([b[3],b[4],'#ffffff',Lk.l2[0],'#ffffff'],R),m=6+R()*13,s=.7+R()*1.1;for(let k=0;k<m;k++){let a=R()*TAU,r=Math.sqrt(R())*s,X=x+cos(a)*r,Z=z+sin(a)*r*.7;if(roadAt(X,Z)<.18||busy(X,Z,.06)||abs(X)>w||abs(Z)>L)continue;F.push([X,-.01,Z,.85+R()*.65,c,R()])}}
 world.grass=lawnField(G);world.flowers=bladeField(F,true);leafField();skyDome();airMotes(R);hourSet(home?0:hourOf(stage))}
const one2=(a,R)=>a[Math.floor(R()*a.length)];
function shrine(p,x,z,r,k,R){let g=grp(p,x,0,z),b=world.b,tim='#7d4a40',iv='#fff6ce',B=(q,ge,c,...a)=>kb(q,block(g,ge,c,...a));g.rotation.y=(R()-.5)*.7;g.scale.setScalar(r);let st=b[7];
 if(k===0||k===6){for(let s of [-1,1])B(7,unitBox,tim,s*.52,.6,0,.11,1.2,.11);B(7,unitBox,tim,0,1.16,0,1.34,.12,.14);for(let j of [-1,0,1]){B(0,unitBox,b[4],j*.33,.84,0,.27,.44,.07);B(5,unitBox,iv,j*.33,.83,.045,.12,.12,.02,PI/4)}}
 if(k===1||k===2)for(let l=0;l<3;l++){let a=l*2.2,d=.34+R()*.24,X=cos(a)*.36,Z=sin(a)*.3;B(0,unitCylinder,iv,X,d*.62,Z,.085+d*.05,d*1.3,.09+d*.05);let c=B(0,shapeOf.cap??=(()=>{let S=16,P=[],N=[],Q=[[1,0],[.94,.24],[.66,.52],[.02,.68]];for(let j=0;j<3;j++)for(let i=0;i<S;i++)for(let [a,b] of [[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]]){let t=a/S*TAU,[r,y]=Q[b];P.push(cos(t)*r,y,sin(t)*r);let v=V(cos(t)*r,.55+y*.6-(b===0?.5:0),sin(t)*r).normalize();N.push(v.x,v.y,v.z)}for(let i=0;i<S;i++){let t=i/S*TAU,u=(i+1)/S*TAU;P.push(cos(t),0,sin(t),cos(u),0,sin(u),0,.06,0);N.push(0,-1,0,0,-1,0,0,-1,0)}return geoOf(P,N,0)})(),l===1?b[4]:b[3],X,d*1.16,Z,d,d*.95,d);for(let j=0;j<4;j++)B(5,unitSphere,'#fffade',X+cos(j*1.7+.6)*d*.62,d*1.53,Z+sin(j*1.7+.6)*d*.62,.07*d+.02)}
 if(k===3||k===5||k===7){B(4,unitBox,st,0,.12,0,.72,.24,.72);B(0,unitCylinder,st,0,.62,0,.17,.9,.17);B(0,unitBox,b[3],0,1.10,0,.62,.09,.62);B(5,unitBox,'#ffe59a',0,1.33,0,.34,.36,.34);for(let s of [-1,1])for(let t of [-1,1])B(0,unitBox,tim,s*.19,1.33,t*.19,.05,.38,.05);B(6,unitCone,b[4],0,1.72,0,.52,.42,.52)}
 if(k===4||k===8||k===9)for(let j=-1;j<=1;j++){let d=.74-abs(j)*.26;B(j===0?5:0,unitGem,j===0?b[4]:st,j*.36,d*.82,0,d*.42,d*1.18,d*.42,-.30*j)}}
function homeLand(p,b,R){house(p,-4.7,-5.0,0,1.5,'#e8583c',true);house(p,4.9,-5.6,0,1.25,'#2399a0');tree(p,-7.9,-4.4,0,1.5,R,2,{gold:0});tree(p,8,-5.2,0,1.4,R,2,{gold:0});tree(p,2.1,-8.4,0,1.05,R,0,{gold:1});tree(p,-1.9,-8.7,0,.95,R,0);tree(p,8.8,.8,0,1.15,R,0);tree(p,-8.9,1.2,0,1.1,R,0,{gold:1});
 for(let s of [-1,1]){for(let j=0;j<6;j++){kb(7,block(p,unitBox,'#dba868',s*(1.75+j*.86),.36,-7.0,.12,.80,.13));if(j<5)for(let y of [.30,.56])kb(7,block(p,unitBox,'#e8bb7c',s*(2.18+j*.86),y,-7.0,.92,.10,.09))}shrine(p,s*3.15,-1.9,.95,0,R);for(let j=0;j<5;j++)bush(p,s*(2.6+R()*4),-1-R()*2.4,.34+R()*.3,R);for(let j=0;j<4;j++)boulder(p,s*(2.4+R()*4),.4+R()*3.6,.2+R()*.2,R)}
 for(let k=0;k<4;k++)if(db.buildings[k]){let x=-4.5+k*3;for(let j=0;j<db.buildings[k];j++)kb(5,block(p,unitGem,['#ed7552','#ffc42a','#70edf7','#f386cc'][k],x+.26*j,.35,2.45,.21,.5,.22))}}

/* ---------- each picture ---------- */
function paintFrame(){edgeMat.uniforms.wh.value.set(W,H);edgeMat.uniforms.thick.value=ed?1.16:run?1.08:1.48;dotU.value=max(1,Math.round(dpr*1.2));
 if(world&&!ed){WU.uT.value=run?run.time:clock;let h=WU.uHv.value,hw=WU.uHw.value;h.w=0;
  if(run?.p){let p=run.p,q=p.m.root.position,F=WU.uFeet.value;hw.set(q.x,q.y,q.z);if(!run.giant&&cam.isPerspectiveCamera){let v=V(q.x,q.y+.85,q.z).applyMatrix4(cam.matrixWorldInverse);h.set(v.x,v.y,v.z,1)}
   let l=[p,run.ally,...run.enemies.filter(e=>!e.prop&&!e.limb&&e.hp>0).sort((a,b)=>dst(a,p)-dst(b,p)).slice(0,4)].filter(Boolean);for(let i=0;i<6;i++){let o=l[i],y=o?(o===p?q.y:(o.base||0)+(o.up||0)+(o.toss||0)):-99;F[i].set(o?.x||0,y,o?.z||0)}}
  else if(home)WU.uFeet.value[0].set(0,.05,1);
  castShade();if(world.motes)world.motes.m.uniforms.ce.value.copy(run?.cam||V(0,2,0))}
 if(!lensFrame())renderer.render(sc,cam);if(run?.snap){run.snap=0;takeCard()}}

/* the travelling camera: low enough to see where you are going */
function trailCam(span,t,o={}){let tall=H>W,fov=tall?46:37,p=(o.p??(tall?35:29))*PI/180,d=span*.5/tan(fov*PI/360)*(tall?.90:1);if(!cam.isPerspectiveCamera){cam=new T.PerspectiveCamera(fov,W/H,.5,330)}
 if(cam.fov!==fov||abs(cam.aspect-W/H)>1e-4){cam.fov=fov;cam.aspect=W/H}cam.near=.5;cam.far=330;let up=(o.up??(tall?.02:.055))*span;cam.position.set(t.x,t.y+sin(p)*d+up,t.z+cos(p)*d);cam.lookAt(t.x,t.y+up,t.z);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
const tan=Math.tan,BV='#include <begin'+'_vertex>';
biomes.forEach((b,i)=>{let L=lands3[i];b[0]=L.g[1];b[1]=L.l[1];b[2]=L.l[2];b[5]=L.sky[1];b[6]=L.sky[2]});
