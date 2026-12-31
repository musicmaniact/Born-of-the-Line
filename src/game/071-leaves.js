/* ================================================================
   LEAVES · tree crowns and bushes wear real leaves. Each leaf has one
   light value, so the edge between sun and shade is made of leaves.
   ================================================================ */
function leafCard(){return shapeOf.card??=(()=>{let P=[],G=[],n=4;for(let i=0;i<n;i++){let a=i*TAU/n+.35*(i%2),c=cos(a),s=sin(a),w=.20+.03*(i%2),L=.62+.12*(i%3),q=(l,b,h,g)=>[c*l-s*b,s*l+c*b,h,g],A=q(.02,0,-.02,0),B=q(L*.46,w,.17,.5),C1=q(L,0,.10,1),D=q(L*.46,-w,.17,.5);for(let t of [[A,D,C1],[A,C1,B]])for(let v of t){P.push(v[0],v[1],v[2]);G.push(v[3],i/n)}}
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('lg',new T.Float32BufferAttribute(G,2));g.userData.keep=true;return g})()}
/* called while scenery is baked: every crown leaves its place and color behind */
function leafSpot(o,s){let w=world;if(!w||w.noLeaf||!cfg().quality)return false;let e=o.matrixWorld.elements,x=e[12],y=e[13],z=e[14];if(s<.2||y<-1.2||y>9||abs(x)>(w.w||12)+4.2||z<-(w.l||12)-7||z>(w.l||12)+3)return false;(w.leafs??=[]).push([o.matrixWorld.clone(),o.material.color.clone(),s]);return true}
function leafField(){let w=world,L=w?.leafs;if(!L?.length)return;w.leafs=null;w.leaves=leafCloud(sc,L)}
/* the same leaves on something that moves: a list of [x,y,z,sx,sy,sz,color] in its own space */
function leafOn(g,B){if(!cfg().quality)return;g.userData.lush=1;return leafCloud(g,B.map(([x,y,z,a,b,c,col])=>[new T.Matrix4().compose(V(x,y,z),new T.Quaternion,V(a,b,c)),C(col),a]))}
function leafCloud(parent,L){let R=seed(4411),q=cfg().quality,list=[],m3=new T.Matrix3,v=V(),n=V(),sun=WU.uSun.value;
 for(let [m,c,s] of L){let N=Math.round(clamp(s*s*(s<.5?120:92),parent.userData.lush?92:12,150)*(q>1?1.3:1)),e=m.elements;m3.getNormalMatrix(m);for(let i=0;i<N;i++){let y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996+s*7;if(y<-.55)continue;n.set(cos(a)*r,y,sin(a)*r);v.copy(n).multiplyScalar(.93+R()*.09);v.y*=n.y<0?.80:1;v.applyMatrix4(m);n.applyMatrix3(m3).normalize();if(n.z<-.5||v.y<.02)continue;
   list.push([v.x,v.y,v.z,(.30+.20*R())*clamp(.45+s*.55,.5,1.02),n.x+(R()-.5)*.5,n.y+(R()-.5)*.5,n.z+(R()-.5)*.5,R(),c.r,c.g,c.b,n.y])}}
 if(!list.length)return null;let base=leafCard(),g=new T.InstancedBufferGeometry;for(let k of ['position','lg'])g.setAttribute(k,base.attributes[k].clone());let A=new Float32Array(list.length*4),B=A.slice(),K=A.slice();list.forEach((p,i)=>{A.set(p.slice(0,4),i*4);B.set(p.slice(4,8),i*4);K.set(p.slice(8,12),i*4)});for(let [k,a] of [['iA',A],['iN',B],['iC',K]])g.setAttribute(k,new T.InstancedBufferAttribute(a,4));g.instanceCount=list.length;
 let m=new T.MeshBasicMaterial({color:'#ffffff',side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,WU,{uDot:dotU,uHv2:WU.uHw});
  s.vertexShader='attribute vec4 iA,iN,iC;attribute vec2 lg;varying vec3 vC,vWp,vVp;varying float vT;\n#define FW(x) .02\n'+landGL+s.vertexShader.replace(BV,`
  vec3 n=normalize(mat3(modelMatrix)*iN.xyz),W0=(modelMatrix*vec4(iA.xyz,1.)).xyz,ax=normalize(cross(abs(n.y)>.93?vec3(1.,0.,0.):vec3(0.,1.,0.),n)),ay=cross(n,ax);float rt=iN.w*6.283,cr=cos(rt),sr=sin(rt);vec3 q=position;q.xy=mat2(cr,-sr,sr,cr)*q.xy;
  float g0=sin(uT*1.35+W0.x*.42+W0.z*.27)*.5+sin(uT*2.7+W0.x*.9-W0.z*.6+W0.y)*.3,g1=sin(uT*5.2+iN.w*40.+W0.x*2.);
  q*=iA.w;q.z+=g1*.035*lg.x*iA.w*2.;vec3 transformed=W0+ax*q.x+ay*q.y+n*q.z;transformed.x+=g0*.045*(.4+W0.y*.25);transformed.z+=g0*.02*(.4+W0.y*.2);
  float l=dot(n,uSun),s=sunAt(W0+uSun*.35,vec3(0.))*cloudAt(W0.xz),a=smoothstep(.0,.10,l)*s,b=smoothstep(.44,.56,l)*s,j=fract(iN.w*7.3);
  vec3 c=iC.rgb*(.90+.22*j);c=mix(c,c*vec3(1.16,1.06,.74),.45*step(.72,fract(iN.w*13.7)));
  vec3 sky=mix(uShd,vec3(.78,.90,1.),.18),sh=c*mix(uG1*uShd*1.35,sky,clamp(iC.w*.5+.5,0.,1.))*(.78+.30*clamp(iC.w,0.,1.));
  vC=mix(sh,c*mix(1.02,1.24,b)+uLit*.045*b,a);vC*=mix(.80,1.06,lg.x);                                   // darker at the stem
  vT=a;`).replace('#include <project_vertex>','vec4 mvPosition=viewMatrix*vec4(transformed,1.);gl_Position=projectionMatrix*mvPosition;\n vWp=transformed;vVp=mvPosition.xyz;');
  s.fragmentShader='varying vec3 vC,vWp,vVp;varying float vT;uniform float uDot;uniform vec3 uHv2;\n#define FW(x) .02\n'+landGL+s.fragmentShader.replace('#include <opaque_fragment>',`${seeGL}
  outgoingLight=lampS(drainS(vC,vWp),vWp);
  #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'leaf';
 let o=mesh(parent,g,m);o.frustumCulled=false;o.raycast=()=>{};return o}
