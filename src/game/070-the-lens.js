/* ================================================================
   THE LENS · the picture is painted into a high-range buffer first,
   then lit once more as a whole: soft shade in corners, beams of sun,
   glow around bright things, depth haze, focus and a color grade.
   Battery saver skips all of it and paints straight to the screen.
   ================================================================ */
const LN={T:{},w:0,h:0,ok:null,k:{foc:16,dof:.55,bloom:1,ao:1,ray:1,warm:0,expo:1,vig:.2}};
const lnSafe=()=>{if(LN.ok===null){let g=renderer.getContext();LN.ok=!!(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float'))}return LN.ok};
/* 0 straight to screen · 1 glow and grade · 2 adds soft corners · 3 adds sunbeams */
function lensTier(){if(ed||!cfg().quality||!world?.sky?.d.visible||!cam?.isPerspectiveCamera||!lnSafe())return 0;return easeQ.fx}
function lnRT(n,w,h,o={}){let t=LN.T[n];w=max(2,w|0);h=max(2,h|0);if(t&&t.width===w&&t.height===h)return t;if(t){t.depthTexture?.dispose();t.dispose()}t=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,...o});t.texture.generateMipmaps=false;return LN.T[n]=t}
function lnFree(){for(let t of Object.values(LN.T)){t.depthTexture?.dispose();t.dispose()}LN.T={};LN.w=0}
const lnVS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
function lnPass(id,fs,u){return LN[id]??=(()=>{let m=new T.ShaderMaterial({uniforms:u,vertexShader:lnVS,fragmentShader:'precision highp float;varying vec2 v;\n'+fs,depthTest:false,depthWrite:false,toneMapped:false});m.userData.keep=true;return m})()}
function lnDraw(m,t){let q=LN.quad??=(()=>{let s=new T.Scene,g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2));let o=new T.Mesh(g,m);o.frustumCulled=false;s.add(o);return {s,o,c:new T.Camera}})();q.o.material=m;renderer.setRenderTarget(t);renderer.render(q.s,q.c)}
const U_=v=>({value:v});
function lnMake(){if(LN.main)return;
 let D='uniform sampler2D tD;uniform vec4 uP;float zAt(vec2 u){float d=texture2D(tD,u).r*2.-1.;return 2.*uP.x*uP.y/(uP.y+uP.x-d*(uP.y-uP.x));}vec3 pAt(vec2 u){float z=zAt(u);return vec3((u*2.-1.)*uP.zw*z,-z);}\n';
 /* shade in corners and beams of light, at half size */
 lnPass('aux',D+`uniform vec2 px;uniform float uRay,uT;uniform highp sampler2DShadow uS0;uniform mat4 uM0,uIV;uniform vec3 uCam;uniform sampler2D uNz;uniform float uCl;
 float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){vec3 p=pAt(v);float z=-p.z,ao=1.,ray=0.,n0=ign(gl_FragCoord.xy);
  if(z<70.){vec3 a=pAt(v+vec2(px.x,0.))-p,b=p-pAt(v-vec2(px.x,0.)),c=pAt(v+vec2(0.,px.y))-p,d=p-pAt(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
   float s=0.,R=min(1.15,z*.055),rs=R/(z*uP.w)*.5;for(int i=0;i<9;i++){float t=(float(i)+.5+n0*.8)/9.6,g=(float(i)*2.3999632+n0*6.2831853);vec2 o=vec2(cos(g)*uP.w/uP.z,sin(g))*rs*t;vec3 q=pAt(v+o)-p;float e=dot(q,q),k=max(0.,dot(q,n)-.028*z*.12-.02);s+=k/(e+.09)*max(0.,1.-e/(R*R*1.6));}
   ao=clamp(1.-s*.30,0.,1.);ao=mix(ao,1.,smoothstep(38.,70.,z));}
  if(uRay>.5){vec3 w=(uIV*vec4(p,1.)).xyz,dir=w-uCam;float L=min(length(dir),70.);dir=normalize(dir);float t0=dir.y<-.02?max(0.,(7.-uCam.y)/dir.y):0.,t1=L;if(dir.y<-.02)t1=min(L,(-.6-uCam.y)/dir.y);t1=min(t1,t0+30.);
   if(t1>t0){float st=(t1-t0)/9.;for(int i=0;i<9;i++){vec3 q=uCam+dir*(t0+st*(float(i)+n0));vec3 u=(uM0*vec4(q,1.)).xyz*.5+.5;float l=u.x<.004||u.y<.004||u.x>.996||u.y>.996||u.z>1.?1.:texture(uS0,vec3(u.xy,u.z-.001));float cl=1.-uCl*smoothstep(.70,.77,texture2D(uNz,q.xz*.0105+uT*vec2(.0042,.0012)).r);ray+=l*cl*exp(-max(q.y,0.)*.30)*st;}ray=min(ray/11.,1.);}}
  float e=clamp(z/90.,0.,.9999)*255.;gl_FragColor=vec4(ao,ray,floor(e)/255.,fract(e));}`,
  {tD:U_(null),uP:U_(new T.Vector4),px:U_(new T.Vector2),uRay:U_(1),uT:WU.uT,uS0:WU.uS0,uM0:WU.uM0,uIV:U_(new T.Matrix4),uCam:U_(new T.Vector3),uNz:WU.uNz,uCl:WU.uCl});
 lnPass('soft',`uniform sampler2D t;uniform vec2 d;float dz(vec4 q){return q.b+q.a/255.;}void main(){vec4 c=texture2D(t,v);float z=dz(c),w=1.;vec2 s=c.rg;for(int i=1;i<4;i++)for(int e=-1;e<2;e+=2){vec4 q=texture2D(t,v+d*float(i*e)*1.0);float k=exp(-float(i*i)*.16)*max(0.,1.-abs(dz(q)-z)/(z*.05+.002));s+=q.rg*k;w+=k;}gl_FragColor=vec4(s/w,c.ba);}`,{t:U_(null),d:U_(new T.Vector2)});
 /* glow: only what is brighter than paper, then spread wide and narrow */
 lnPass('half',`uniform sampler2D t;uniform vec2 px;uniform float th;vec3 g(vec2 o){vec3 c=min(texture2D(t,v+o*px).rgb,vec3(6.));return c*c;}void main(){vec3 a=g(vec2(-1.,-1.)),b=g(vec2(1.,-1.)),c=g(vec2(-1.,1.)),d=g(vec2(1.,1.));vec3 s=(a+b+c+d)*.25;float l=max(s.r,max(s.g,s.b)),k=clamp(l-th+.22,0.,.44);k=k*k/.88;gl_FragColor=vec4(s*max(k,l-th)/max(l,1e-4),1.);}`,{t:U_(null),px:U_(new T.Vector2),th:U_(1)});
 lnPass('down',`uniform sampler2D t;uniform vec2 px;void main(){vec3 s=texture2D(t,v).rgb*4.;s+=texture2D(t,v+px*vec2(-1.,-1.)).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v+px*vec2(-1.,1.)).rgb+texture2D(t,v+px*vec2(1.,1.)).rgb;gl_FragColor=vec4(s/8.,1.);}`,{t:U_(null),px:U_(new T.Vector2)});
 lnPass('up',`uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 s=texture2D(t,v+px*vec2(-2.,0.)).rgb+texture2D(t,v+px*vec2(2.,0.)).rgb+texture2D(t,v+px*vec2(0.,2.)).rgb+texture2D(t,v+px*vec2(0.,-2.)).rgb+2.*(texture2D(t,v+px*vec2(-1.,1.)).rgb+texture2D(t,v+px*vec2(1.,1.)).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v+px*vec2(-1.,-1.)).rgb);gl_FragColor=vec4(texture2D(b,v).rgb+s/12.*k,1.);}`,{t:U_(null),b:U_(null),px:U_(new T.Vector2),k:U_(.9)});
 lnPass('blur4',`uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 c=min(texture2D(t,v+vec2(float(x),float(y))*px*2.2).rgb,vec3(3.));s+=c*c;}gl_FragColor=vec4(s/9.,1.);}`,{t:U_(null),px:U_(new T.Vector2)});
 /* the final picture */
 lnPass('main',D+`uniform sampler2D tS,tA,tB,tQ;uniform vec2 px,ax,qx;uniform float uTier,uAo,uRay,uBl,uFoc,uDof,uWarm,uEx,uVig,uSh,uT,uDm;uniform vec3 uShd,uLit,uHz,uIa,uIb,uNk;uniform float uInk,uNi;uniform vec2 uAsp;
 float dz(vec4 q){return q.b+q.a/255.;}
 void main(){vec3 c=texture2D(tS,v).rgb,a=texture2D(tS,v+vec2(px.x,0.)).rgb,b=texture2D(tS,v-vec2(px.x,0.)).rgb,d=texture2D(tS,v+vec2(0.,px.y)).rgb,e=texture2D(tS,v-vec2(0.,px.y)).rgb;
  vec3 lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e)));c=clamp(c+(c*4.-a-b-d-e)*uSh,lo,hi);
  float z=zAt(v);c=min(c,vec3(8.));vec3 l=c*c;
  if(uTier>1.5){float zz=clamp(z/90.,0.,.9999),w=.0001;vec2 s=vec2(0.);vec2 g=v/ax-.5,f=fract(g);g=(floor(g)+.5)*ax;for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1));vec4 q=texture2D(tA,g+o*ax);float k=(o.x>.5?f.x:1.-f.x)*(o.y>.5?f.y:1.-f.y)*max(.002,1.-abs(dz(q)-zz)/(zz*.06+.002));s+=q.rg*k;w+=k;}s/=w;
   float ao=mix(1.,s.x,uAo);l*=mix(uShd*uShd*.62+.05,vec3(1.),ao*ao*(3.-2.*ao)*.35+ao*.65);l+=uLit*uLit*max(0.,s.y-.22)*1.28*uRay*(.35+.65*(1.-l));}
  float co=smoothstep(uFoc+9.,uFoc+44.,z)*uDof+smoothstep(uFoc*.42,uFoc*.16,z)*uDof*.8;if(co>.004){vec3 q=(texture2D(tQ,v+qx*vec2(.5,.5)).rgb+texture2D(tQ,v+qx*vec2(-.5,.5)).rgb+texture2D(tQ,v+qx*vec2(.5,-.5)).rgb+texture2D(tQ,v+qx*vec2(-.5,-.5)).rgb)*.25;l=mix(l,q,min(co,.9));}
  l+=texture2D(tB,v).rgb*uBl;l*=uEx;
  c=sqrt(max(l,0.));
  vec3 ov=max(c-.86,0.);c=min(c,.86)+.14*(1.-exp(-ov/.14));                          // bright things roll off instead of clipping
  float y=dot(c,vec3(.30,.55,.15));c=mix(c,c*c*(3.-2.*c),.26);                       // a little more depth between dark and light
  float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));c=mix(vec3(dot(c,vec3(.30,.55,.15))),c,1.+.05*(1.-sat));
  c+=(uShd-.5)*.055*(1.-smoothstep(0.,.5,y))+(uLit-.72)*vec3(.09,.075,.05)*smoothstep(.42,1.,y);c*=mix(vec3(1.),vec3(1.075,1.0,.90),uWarm);
  vec2 q=(v-.5)*uAsp;c=mix(c,c*c*vec3(.93,.95,1.06),uVig*smoothstep(.30,1.05,length(q)*1.18)*2.);if(uNi>.01){vec3 rw=texture2D(tS,v).rgb;float hot=smoothstep(1.02,1.6,max(rw.r,max(rw.g,rw.b))),f=smoothstep(uFoc+.7,uFoc+4.2,z),L=dot(c,vec3(.30,.55,.15));vec3 nk=uNk*(.22+L*.85),nr=c*mix(vec3(1.),uNk*1.5+.42,.45);c=mix(c,mix(nr,nk,f),uNi*(1.-hot));}if(uInk>.01){float L=dot(c,vec3(.30,.55,.15));c=mix(c,mix(uIa,uIb,smoothstep(.40,.47,L)),uInk);}
  c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,
  {tS:U_(null),tD:U_(null),tA:U_(null),tB:U_(null),tQ:U_(null),uP:U_(new T.Vector4),px:U_(new T.Vector2),ax:U_(new T.Vector2),qx:U_(new T.Vector2),uAsp:U_(new T.Vector2(1,1)),uTier:U_(3),uAo:U_(1),uRay:U_(.2),uBl:U_(.6),uFoc:U_(16),uDof:U_(.5),uWarm:U_(0),uEx:U_(1),uVig:U_(.2),uSh:U_(.12),uT:WU.uT,uDm:WU.uDm,uShd:WU.uShd,uLit:WU.uLit,uHz:WU.uHz,uInk:U_(0),uNi:U_(0),uNk:U_(new T.Vector3(.1,.15,.4)),uIa:U_(new T.Vector3),uIb:U_(new T.Vector3)})}
/* paint one frame through the lens; false means the plain way has to do it */
function lensFrame(){let tier=lensTier();if(!tier){if(LN.w)lnFree();return false}lnMake();
 let w=max(2,round(W*dpr*easeQ.r)),h=max(2,round(H*dpr*easeQ.r)),K=LN.k,q=cfg().quality,S=LN.T.S;
 if(!S||S.width!==w||S.height!==h){S=lnRT('S',w,h,{depthBuffer:true,samples:4,colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});S.isXRRenderTarget=true;S.depthTexture.minFilter=S.depthTexture.magFilter=T.NearestFilter;LN.w=w;LN.h=h}
 dotU.value=max(1,Math.round(dpr*easeQ.r*1.2));
 renderer.setRenderTarget(S);renderer.render(sc,cam);
 let hw=w>>1,hh=h>>1,tn=1/cam.projectionMatrix.elements[5],P=[cam.near,cam.far,tn*cam.aspect,tn];
 if(tier>1){let A=lnRT('A',hw,hh,{type:T.UnsignedByteType,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),B=lnRT('B',hw,hh,{type:T.UnsignedByteType,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),u=LN.aux.uniforms;u.tD.value=S.depthTexture;u.uP.value.set(...P);u.px.value.set(1/hw,1/hh);u.uRay.value=tier>2&&WU.uS0.value&&WU.uOn.value.x?1:0;u.uIV.value.copy(cam.matrixWorld);u.uCam.value.setFromMatrixPosition(cam.matrixWorld);lnDraw(LN.aux,A);
  u=LN.soft.uniforms;u.t.value=A.texture;u.d.value.set(1/hw,0);lnDraw(LN.soft,B);u.t.value=B.texture;u.d.value.set(0,1/hh);lnDraw(LN.soft,A)}
 /* glow */
 let b=[lnRT('b0',hw>>0,hh>>0)],u=LN.half.uniforms;u.t.value=S.texture;u.px.value.set(1/w,1/h);u.th.value=[1.02,1.02,1.04,1.04,1.02,1.06,1.04,1.16,1.02,1.12][world.i];lnDraw(LN.half,b[0]);let n=5,ww=hw,wh=hh;for(let i=1;i<=n;i++){ww=max(2,ww>>1);wh=max(2,wh>>1);b[i]=lnRT('b'+i,ww,wh);u=LN.down.uniforms;u.t.value=b[i-1].texture;u.px.value.set(1/b[i-1].width,1/b[i-1].height);lnDraw(LN.down,b[i])}
 let up=b[n];for(let i=n-1;i>=0;i--){let t=lnRT('u'+i,b[i].width,b[i].height);u=LN.up.uniforms;u.t.value=up.texture;u.b.value=b[i].texture;u.px.value.set(.5/up.width,.5/up.height);u.k.value=[.85,.9,.95,1,1][i];lnDraw(LN.up,t);up=t}
 let Q=lnRT('Q',w>>2,h>>2);u=LN.blur4.uniforms;u.t.value=S.texture;u.px.value.set(1.2/w,1.2/h);lnDraw(LN.blur4,Q);
 u=LN.main.uniforms;u.tS.value=S.texture;u.tD.value=S.depthTexture;u.tA.value=tier>1?LN.T.A.texture:null;u.tB.value=up.texture;u.tQ.value=Q.texture;u.uP.value.set(...P);u.px.value.set(1/w,1/h);u.ax.value.set(1/hw,1/hh);u.qx.value.set(1/Q.width,1/Q.height);u.uAsp.value.set(max(1,W/H*.62),max(1,H/W*.62));
 let foc=run?cam.position.distanceTo(run.fin&&run.land?.work?V(0,1.5,run.land.work.z):run.p.m.root.position):home?12:mode==='title'?cam.position.distanceTo(V(world.hx||0,1,.25))-7.6:16;K.foc=foc;u.uTier.value=tier;u.uAo.value=K.ao;u.uRay.value=K.ray*.15*(1-WU.uDm.value*.8);u.uBl.value=.42*K.bloom;u.uFoc.value=foc;u.uDof.value=mode==='title'?1:K.dof;u.uWarm.value=K.warm;u.uEx.value=K.expo*[.97,1.06,1.0,.98,1.0,.97,.98,.90,1.06,.92][world.i];u.uVig.value=K.vig;u.uSh.value=easeQ.r<.99?.16:.07;{u.uNi.value=run?.nite||0;if(run?.niteC)u.uNk.value.set(run.niteC.r**.45,run.niteC.g**.45,run.niteC.b**.45);let q=VF.ink;if(q&&run){u.uInk.value=q.t>0?1:0;u.uIa.value.set(q.a.r**.45,q.a.g**.45,q.a.b**.45);u.uIb.value.set(q.b.r**.45,q.b.g**.45,q.b.b**.45);if(q.t<=0)VF.ink=null}else u.uInk.value=0}
 lnDraw(LN.main,null);return true}
