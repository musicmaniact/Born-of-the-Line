/* ================================================================
   GRASS · a lawn you can see the wind in. Blades melt into the ground
   at the root, catch light at the tip, and gusts roll over them.
   ================================================================ */
function lawnTuft(){return shapeOf.lt??=(()=>{let P=[],H=[],n=5;for(let i=0;i<n;i++){let a=i*2.39996+.4,d=.05+.05*(i%3),x=cos(a)*d,z=sin(a)*d,w=.030+.006*(i%2),h=.26+.075*(i%4),l=.07+.05*(i%3),dx=cos(a*1.7),dz=sin(a*1.7),px=-dz,pz=dx,q=(t,s)=>[x+px*w*s*(1-t*.55)+dx*l*t*t,h*t,z+pz*w*s*(1-t*.55)+dz*l*t*t,t];let A=q(0,-1),B=q(0,1),C1=q(.55,-1),D=q(.55,1),E=[x+dx*l,h,z+dz*l,1];for(let t of [[A,B,D],[A,D,C1],[C1,D,E]])for(let v of t){P.push(v[0],v[1],v[2]);H.push(v[3],i/n)}}
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('gh',new T.Float32BufferAttribute(H,2));g.userData.keep=true;return g})()}
function lawnField(list){if(!list.length)return null;let base=lawnTuft(),g=new T.InstancedBufferGeometry;for(let k of ['position','gh'])g.setAttribute(k,base.attributes[k].clone());let A=new Float32Array(list.length*4),B=new Float32Array(list.length*2);list.forEach((q,i)=>{A.set([q[0],q[1],q[2],q[3]],i*4);B.set([q[4],q[5]],i*2)});g.setAttribute('iA',new T.InstancedBufferAttribute(A,4));g.setAttribute('iB',new T.InstancedBufferAttribute(B,2));g.instanceCount=list.length;
 let m=new T.MeshBasicMaterial({color:'#ffffff',side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,WU);
  s.vertexShader='attribute vec4 iA;attribute vec2 iB,gh;uniform vec3 uFeet[6];varying vec3 vC;varying vec3 vRt;\n#define FW(x) .02\n'+landGL+s.vertexShader.replace(BV,`
  float sc0=iA.w,rt=iB.x*6.283,cr=cos(rt),sr=sin(rt),hh=gh.x;vec3 q=position,R0=iA.xyz;q.xz=mat2(cr,-sr,sr,cr)*q.xz;q.xz*=mix(1.,sc0,.55);q.y*=sc0*iB.y;
  float gust=texture2D(uNz,R0.xz*.021-uT*vec2(.035,.012)).r,gu=smoothstep(.58,.86,gust),wv=sin(uT*1.9+R0.x*.6+R0.z*.33)*.35+sin(uT*4.1+R0.x*1.7-R0.z+gh.y*5.)*.12;
  q.x+=(wv*.13+.05+gu*.20)*hh*hh*sc0;q.y*=1.-gu*.12*hh;
  vec2 bd=vec2(0.);for(int i=0;i<6;i++){vec2 d=R0.xz-uFeet[i].xz;float r=length(d)+.001;bd+=d/r*(1.-smoothstep(.15,.95,r))*step(abs(uFeet[i].y-R0.y),.7);}
  q.xz+=bd*hh*.42*sc0;q.y*=1.-.62*clamp(length(bd),0.,1.)*hh;vec3 transformed=R0+q;vRt=R0;
  vec3 gc=groundC(R0.xz,step(.25,R0.y)),tp=mix(mix(gc,uG0,.55)*1.10,uG1*1.06,.30*step(.55,fract(iB.x*7.)));tp=mix(tp,tp*vec3(1.16,1.08,.76),step(.80,fract(iB.x*13.)));
  float s=sunAt(R0+vec3(0.,.12,0.),vec3(0.,1.,0.))*cloudAt(R0.xz);vec3 c=mix(gc*.94,tp,smoothstep(.05,1.,hh));
  vC=c*mix(uShd*1.05,vec3(1.03),s);vC+=(uLit*.10+c*.22)*gu*hh*hh*s+c*uLit*.16*pow(hh,3.)*s;`);
  s.fragmentShader='varying vec3 vC;varying vec3 vRt;\n#define FW(x) .02\n'+landGL+s.fragmentShader.replace('#include <opaque_fragment>',`
  outgoingLight=lampS(drainS(vC,vRt),vRt+vec3(0.,.1,0.));
  #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'lawn';
 let o=mesh(sc,g,m);o.frustumCulled=false;o.raycast=()=>{};return o}
/* what floats in the air: soft lights, petals, snow or embers */
function airMotes(R){let i=world.i,q=cfg().quality,n=[90,120,90,120,130,80,90,150,110,90][i]*(q>1?1.5:1)|0,A=new Float32Array(n*4),g=new T.InstancedBufferGeometry;for(let j=0;j<n;j++)A.set([R(),R(),R(),R()],j*4);
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,-1,0,1,1,0,-1,1,0],3));g.setAttribute('iA',new T.InstancedBufferAttribute(A,4));g.instanceCount=n;
 let kind=[0,0,0,2,1,0,2,3,0,0][i],col=wildAir[i],m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:kind<2?T.AdditiveBlending:T.NormalBlending,uniforms:{uT:WU.uT,c:{value:C(col)},c2:{value:C(i===6?'#ffd9e6':i===3?'#fff2c8':'#ffffff')},ce:{value:V()},k:{value:kind},z:{value:[.075,.085,.07,.10,.07,.07,.13,.085,.08,.08][i]},uDm:WU.uDm},
  vertexShader:`attribute vec4 iA;uniform float uT,k,z;uniform vec3 ce;varying vec2 v;varying float a;varying vec4 r;void main(){v=position.xy;r=iA;vec3 B=vec3(26.,9.,24.),p=iA.xyz*B;float t=uT*(.4+iA.w*.8);
   if(k<.5){p.y+=t*.35;p.x+=sin(t*.8+iA.w*40.)*.8;p.z+=cos(t*.6+iA.x*40.)*.6;}else if(k<1.5){p.y+=t*1.5;p.x+=sin(t*2.+iA.w*40.)*.5+t*.4;}else{p.y-=t*(k>2.5?1.1:.75);p.x+=t*.9+sin(t*1.3+iA.w*30.)*.9;p.z+=cos(t+iA.y*30.)*.7;}
   p=mod(p-ce+B*.5,B)-B*.5+ce;p.y=mod(p.y,9.)-.1;vec4 e=viewMatrix*vec4(p,1.);float s=z*(.45+iA.w);vec2 q=position.xy;
   if(k>1.5&&k<2.5){float w=uT*(1.5+iA.x*2.)+iA.w*20.;q.x*=.55;q=mat2(cos(w),-sin(w),sin(w),cos(w))*vec2(q.x*(.35+.65*abs(cos(w*1.3))),q.y);}
   a=(k<.5?.35+.65*pow(.5+.5*sin(uT*(1.+iA.x*2.)+iA.w*50.),2.):1.)*smoothstep(0.,.5,p.y)*smoothstep(9.,7.,p.y)*smoothstep(2.,6.,-e.z);e.xy+=q*s;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`uniform vec3 c,c2;uniform float k,uDm;varying vec2 v;varying float a;varying vec4 r;void main(){float d=length(v),o;vec3 q=mix(c,c2,step(.5,r.x));if(k<1.5){o=exp(-d*d*5.)*.9+smoothstep(.34,.24,d);q*=1.5+k;o*=step(d,1.);}else if(k<2.5){o=1.-smoothstep(.86,1.,d);q*=.86+.2*v.y;}else{o=1.-smoothstep(.55,1.,d);}gl_FragColor=vec4(q,o*a);
  #include <colorspace_fragment>
  }`});let o=mesh(sc,g,m);o.frustumCulled=false;o.raycast=()=>{};o.renderOrder=3;world.motes={o,m};return o}
