/* ================================================================
   SPECIAL EFFECTS · painted light, drawn on the graphics chip
   particles, ribbons, ground marks, stones and lamps, a few draw calls in all
   ================================================================ */
const VF={t:1,k:1,sc:null,grp:null,strips:[],jobs:[],lamps:[],sol:[],pi:0,di:0,dm:0,dw:0,dh:0,stop:0,gy:null,PN:1800,DN:72,SN:72,VN:7200,lo:1e9,hi:-1,dlo:1e9,dhi:-1};
const vfHexes={};
function vfC(h){if(typeof h!=='string')return h;return vfHexes[h]??=(q=>q.length<7?[1,2,3].map(i=>parseInt(q[i]+q[i],16)/255):[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)/255))(h)}
const vfMx=(a,b,t)=>{a=vfC(a);b=vfC(b);return [0,1,2].map(i=>a[i]+(b[i]-a[i])*t)};
const vr=(a,b)=>a+(b-a)*rnd(),vs=a=>(rnd()-.5)*2*a;
const vfN=n=>max(1,round(n*[.5,.82,1][cfg().quality??1]));
/* the colors of every element: heart, body, edge, deep, and the light it throws */
const VE=[
 {a:'#fff2a6',b:'#ff7d1c',c:'#d22a10',d:'#34161f',l:'#ff8c34',s:['#6b5566','#2e2233']},
 {a:'#effdff',b:'#41b8fa',c:'#1a68d0',d:'#0c2a66',l:'#55c6ff',s:['#e6f9ff','#8fcdf2']},
 {a:'#ffffff',b:'#a6f5de',c:'#3fae9f',d:'#1a5058',l:'#b8ffe9',s:['#f6fffb','#a9d9cf']},
 {a:'#ffe8bb',b:'#cf8f58',c:'#7b4c39',d:'#38242f',l:'#ffc274',s:['#f0d9b4','#a37c5e']},
 {a:'#ffffe6',b:'#ffe33c',c:'#7058ff',d:'#1b1350',l:'#fff08a',s:['#fff7c0','#8f7bff']},
 {a:'#f5ffc9',b:'#7ee151',c:'#23873f',d:'#113c2a',l:'#aeff7a',s:['#efffc6','#8fd070'],p:'#ff8ec5'},
 {a:'#ffffff',b:'#ffe684',c:'#ffab2c',d:'#8d5210',l:'#fff2ba',s:['#fffbe6','#ffe08c']},
 {a:'#dcb0ff',b:'#8e42f5',c:'#3d1580',d:'#0e051e',l:'#a058ff',s:['#6a3fa8','#160a2b']}];
const vfTints={};
function vfE(el,tint){let e=VE[el]||VE[0];if(!tint)return e;return vfTints[el+tint]??=(()=>{let h={},c=new T.Color(tint);c.getHSL(h);let mk=(dh,s,l)=>'#'+new T.Color().setHSL((h.h+dh+1)%1,clamp(s,0,1),clamp(l,0,1)).getHexString(),s=h.s;return {a:mk(-.03,s,.92),b:mk(0,min(1,s*1.1),clamp(h.l,.5,.66)),c:mk(.04,s,.36),d:mk(.05,s*.8,.10),l:mk(0,s,.68),s:[mk(0,s*.35,.72),mk(.03,s*.4,.26)],p:mk(.45,s,.76)}})()}

const vfNoise=`uniform sampler2D uNz;uniform float uT;float NZ(vec2 p){return texture2D(uNz,p).r;}vec4 N4(vec2 p){return texture2D(uNz,p);}\n#define E(a,x) smoothstep((a)-w,(a)+w,x)\n`;
const vfPV=`attribute vec4 a0,a1,a2,a3,a4,a5;uniform float uT;varying vec2 q;varying vec3 vA,vB;varying vec4 vI;
void main(){float t=uT-a0.w,u=t/a1.w;q=position.xy;vA=a3.rgb;vB=a4.rgb;vI=vec4(u,a2.w,a4.w,t);if(u<0.||u>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float d=max(a5.y,.02),e=exp(-d*t),k=(1.-e)/d;vec3 P=a0.xyz+a1.xyz*k,v=a1.xyz*e;P.y-=a5.x*(t-k)/d;v.y-=a5.x*k;if(P.y<a5.w){P.y=a5.w;v=vec3(0.);}
 float s=mix(a2.x,a2.y,1.-(1.-u)*(1.-u));vec4 m=viewMatrix*vec4(P,1.);vec2 c=q,ax;float bz=a2.w>10.5&&a2.w<11.5||a2.w>5.5&&a2.w<7.5?1.15:a2.w<.5?.8:.35;if(projectionMatrix[2][3]==0.)m.z+=bz;else m.xyz*=1.-bz/max(-m.z,2.);
 if(a5.z>0.){vec2 z=(viewMatrix*vec4(v,0.)).xy;float l=length(z);ax=l>.001?z/l:vec2(0.,1.);c.y*=1.+min(a5.z*l,11.);}else{float r=a2.z+a3.w*t;ax=vec2(sin(r),cos(r));}
 m.xy+=(ax*c.y+vec2(ax.y,-ax.x)*c.x)*s;gl_Position=projectionMatrix*m;}`;
const vfPF=`precision highp float;${vfNoise}varying vec2 q;varying vec3 vA,vB;varying vec4 vI;
void main(){float u=vI.x,sd=vI.z,r=length(q),w=.02;int k=int(vI.y+.5);vec3 A=vA,B=vB,D=B*B*.5,o=vec3(0.);float al=0.;
 if(k==0){float f=max(0.,1.-r);f*=f*(1.-u)*smoothstep(0.,.08,u);o=mix(B,A,f)*f;al=f*.35;}
 else if(k==1||k==9){vec2 p=q*vec2(1.,.86);p.y+=.12;p.x*=1.+.35*max(p.y,0.);float n=NZ(p*.24+vec2(sd*7.1,sd*3.3-vI.w*.42)),n2=NZ(p*.55+vec2(sd*2.7,-vI.w*.8));float v=1.-length(p)+(n-.5)*.95+(n2-.5)*.32-u*u*u*1.15;w=max(fwidth(v),.02);if(v<-w)discard;al=E(0.,v);float h=v-u*.24;
  if(k==1){o=D;o=mix(o,B,E(.10,h));o=mix(o,mix(B,A,.62),E(.26,h));o=mix(o,A,E(.42,h));o=mix(o,vec3(1.),E(.66,h)*.85);}
  else{o=A;o=mix(o,B,E(.09,v));o=mix(o,D*.5,E(.20,v));o=mix(o,vec3(.035,.01,.07),E(.32,v));}
  o*=al;}
 else if(k==2){float n=NZ(q*.22+vec2(sd*5.3,sd*9.1-vI.w*.06)),n2=NZ(q*.6+sd*3.);float v=1.-r+(n-.5)*.62-max(0.,u-.25)*1.05*(.5+n2);w=max(fwidth(v),.02);if(v<-w)discard;al=E(0.,v);vec3 N=vec3(q,sqrt(max(0.,1.-r*r)));float l=dot(N,vec3(-.55,.74,.38))+(n-.5)*.9;o=mix(B,mix(B,A,.55),smoothstep(-.16,-.08,l));o=mix(o,A,smoothstep(.34,.40,l));o*=1.-.35*(1.-E(.07,v));al*=.88*(1.-smoothstep(.55,1.,u));o*=al;}
 else if(k==3){float x=abs(q.x),t=1.-q.y*q.y,v=t*(.55+.45*q.y)-x*1.1;v=max(v,0.);float f=(1.-u*u);float c=smoothstep(.10,.22,v),h=smoothstep(.34,.5,v);o=mix(B,A,h)*c*f+B*v*.35*f;al=c*f;}
 else if(k==4){vec2 p=q;p.x*=1.+.8*max(p.y,0.);p.x/=max(.12,1.-max(p.y,0.)*max(p.y,0.));float v=1.-length(p*vec2(1.5,1.));w=max(fwidth(v),.02);if(v<-w)discard;al=E(0.,v);o=mix(D,B,E(.12,v));o=mix(o,A,E(.36,v+q.x*-.4+q.y*.1));o=mix(o,vec3(1.),1.-smoothstep(.13,.17,distance(q,vec2(-.18,-.12))));al*=1.-smoothstep(.8,1.,u);o*=al;}
 else if(k==5){float f=abs(cos(vI.w*7.+sd*20.))*.75+.25;vec2 p=vec2(q.x/f,q.y);float v=1.-abs(p.x)*1.5-abs(p.y)*(1.+.3*sin(sd*40.));w=max(fwidth(v),.02);if(v<-w)discard;al=E(0.,v)*(1.-smoothstep(.8,1.,u));o=mix(B,A,step(0.,p.x+p.y*.35));o=mix(D*.7,o,E(.16,v));o*=al;}
 else if(k==6){float s=sin(3.1416*pow(u,.6));vec2 p=abs(q)/max(s,.02);float v=1.-pow(p.x,.5)-pow(p.y,.5);w=max(fwidth(v),.015);float c=E(0.,v);float g=max(0.,1.-r/max(s,.02));g*=g*g*.7;o=mix(B,vec3(1.),E(.12,v))*c+B*g;al=c+g*.35;}
 else if(k==7){float th=.20*(1.-u),v=th-abs(r-.80);w=max(fwidth(v),.01);al=E(0.,v)*(1.-u*u);o=mix(B,A,E(th*.45,v))*al;}
 else if(k==8){float a=vI.w*(4.+sd*4.)+sd*20.,f=.25+.75*abs(cos(a));vec2 p=vec2(q.x/f,q.y);float v=.46*(1.-p.y*p.y)-abs(p.x);w=max(fwidth(v),.02);if(v<-w)discard;al=E(0.,v)*(1.-smoothstep(.82,1.,u));o=mix(B,A,step(0.,cos(a)*p.x+.02));o=mix(o,D,1.-smoothstep(.02,.05,abs(p.x)));o=mix(D,o,E(.07,v));o*=al;}
 else if(k==10){float v=1.-r;w=max(fwidth(v),.02);al=E(0.,v)*(1.-smoothstep(.85,1.,u));float rm=1.-E(.16,v);o=mix(A*.30,B,rm);al*=mix(.30,1.,rm);o*=al/max(mix(.30,1.,rm),.01);o+=vec3(1.)*(1.-smoothstep(.12,.18,distance(q,vec2(-.35,.35))))*al;}
 else if(k==11){float an=atan(q.y,q.x)+sd*6.28,n=9.,c=floor(an/6.2832*n),f=abs(fract(an/6.2832*n)-.5)*2.,j=fract(sin((c+sd*31.)*12.99)*437.5),R=mix(.40,.62+.38*j,pow(1.-f,1.35));R*=min(1.,u*7.);float v=R-r;v=u>.45?min(v,r-(u-.45)*1.7*R):v;w=max(fwidth(v),.012);al=E(0.,v);o=mix(D,B,E(.045,v));o=mix(o,A,E(.12,v));o=mix(o,vec3(1.),E(.22,v));o*=al;}
 else if(k==13){float s=min(1.,u*5.)*(1.-smoothstep(.85,1.,u)),an=atan(q.y,q.x),R=(.56+.36*abs(cos(an*2.5+sd*6.)))*s,v=R-r;w=max(fwidth(v),.02);if(v<-w)discard;al=E(0.,v);o=mix(D,B,E(.07,v));o=mix(o,A,E(.26*s,v)*step(.3,abs(cos(an*2.5+sd*6.))));o=mix(o,vec3(1.,.78,.2),1.-smoothstep(.20*s,.24*s,r));o*=al;}
 else if(k==14){vec2 p=q;float a=atan(p.y,p.x),n=NZ(vec2(a*.5,uT*.9+sd));float f=max(0.,1.-r);float rays=smoothstep(.45,.9,NZ(vec2(a*1.1+sd,sd+uT*.05)))*f*f;float c=smoothstep(.30,.0,r);float e=(1.-u)*smoothstep(0.,.1,u);o=(B*rays*.9+mix(B,vec3(1.),c)*c+B*f*f*f*.6)*e;al=(c+rays*.4)*e*.8;}
 if(al<.003&&dot(o,o)<.00002)discard;gl_FragColor=vec4(o,al);}`;
const vfSV=`attribute vec3 tn,nr;attribute vec4 b0,b1,b2;uniform float uT;varying vec4 vS;varying vec4 vA;varying vec4 vB;
void main(){vS=b0;vA=b1;vB=b2;vec4 m=viewMatrix*vec4(position,1.);if(dot(nr,nr)>.0001)m=viewMatrix*vec4(position+nr*b0.x*b0.z,1.);else{vec3 t=(viewMatrix*vec4(tn,0.)).xyz,e=projectionMatrix[2][3]==0.?vec3(0.,0.,1.):-normalize(m.xyz);vec3 s=cross(t,e);float l=length(s);s=l>.0001?s/l:vec3(1.,0.,0.);m.xyz+=s*b0.x*b0.z;}if(projectionMatrix[2][3]==0.)m.z+=.3;else m.xyz*=1.-.55/max(-m.z,2.);gl_Position=projectionMatrix*m;}`;
const vfSF=`precision highp float;${vfNoise}varying vec4 vS,vA,vB;
void main(){float x=vS.x,a=abs(x),l=vS.y,u=vS.w,sd=fract(vB.a),w=.03,al=vA.a,o1=0.;int k=int(floor(vB.a)+.1);vec3 A=vA.rgb,B=vB.rgb,D=B*B*.45,o=vec3(0.);float c=0.;
 if(k==0){float h=1.-a;float core=smoothstep(.15,.09,a),mid=smoothstep(.36,.28,a),rim=smoothstep(.54,.44,a);h=h*h;o=B*h*.95;o=mix(o,B*.62,rim*.9);o=mix(o,A,mid);o=mix(o,vec3(1.),core);c=max(max(mid,rim*.9),h*.55);o*=al;c*=al;}
 else if(k==1){float n=NZ(vec2(l*.20-uT*2.6+sd,x*.16+sd)),n2=NZ(vec2(l*.07-uT*1.7,x*.4+sd*3.));float e=a+(n-.5)*.42;float edge=smoothstep(.80,.72,e),mid=smoothstep(.58,.50,e),core=smoothstep(.36,.27,a+(n2-.5)*.2);float h=max(0.,1.-a);h*=h;o=B*h*.9;o=mix(o,mix(B,D,.25),edge);o=mix(o,mix(B,A,.6),mid);o=mix(o,vec3(1.),core);o+=A*smoothstep(.78,.82,n2)*edge*.35;c=max(edge,h*.55);o*=al;c*=al;}
 else if(k==2){float hd=min(1.,u*2.6),tl=max(0.,u*1.9-.75),y=vS.y,v=x*.5+.5;float n=NZ(vec2(y*.30+sd,v*.55+sd*3.));float in0=smoothstep(hd+.001,hd-.02,y)*smoothstep(tl-.25,tl+.12,y);float th=mix(.96,.10,in0*smoothstep(0.,.35,y-tl+.12));float b=smoothstep(th,th+.05,v+(n-.5)*.42*(1.-v))*in0;float ld=smoothstep(.70,.75,v);o=mix(B,A,smoothstep(.40,.46,v+(n-.5)*.35));o=mix(o,vec3(1.),ld);o=mix(D,o,smoothstep(th+.02,th+.12,v+(n-.5)*.42*(1.-v)));c=b*al*smoothstep(1.,.96,v);o*=c;}
 else if(k==3){float n=NZ(vec2(l*.10-uT*1.1+sd,x*.30+sd*5.));float v=n-a*.30;float s=smoothstep(.36,.40,v),s2=smoothstep(.54,.58,v);o=mix(B,A,s2);c=(s*.80+s2*.20)*al*(1.-a*a*a);o*=c;}
 else if(k==4){float n=NZ(vec2(l*.16-uT*2.2+sd,x*.22)),n2=NZ(vec2(l*.38-uT*3.4,x*.35+sd));float e=a+(n-.5)*.34;float edge=smoothstep(.90,.84,e);o=mix(D,B,smoothstep(.80,.72,e));o=mix(o,mix(B,A,.55),smoothstep(.54,.60,n2));o=mix(o,vec3(1.),max(smoothstep(.70,.73,n2),smoothstep(.10,.05,abs(x+.38+(n-.5)*.3))));c=edge*al;o*=c;}
 else if(k==5){float e=a;c=smoothstep(1.,.92,e)*al;o=mix(B,A,smoothstep(-.1,-.02,-x-.12));o=mix(o,D,smoothstep(.70,.78,e));o=mix(o,D,smoothstep(.93,.96,fract(l*2.6+sd))*.5);o*=c;}
 else if(k==6){float n=NZ(vec2(l*.22-uT*.9+sd,x*.25+sd*2.));float e=a+(n-.5)*.6;float ed=smoothstep(.86,.78,e);o=mix(A,B,smoothstep(.80,.68,e));o=mix(o,vec3(.04,.012,.08),smoothstep(.62,.54,e));c=ed*al;o*=c;}
 else if(k==7){float h=1.-a;h=h*h;o=mix(B,A,h)*h*al;c=h*.30*al;}
 else if(k==8){float n=NZ(vec2(l*.26-uT*2.1+sd,x*.26+sd)),n2=NZ(vec2(l*.6-uT*3.2,x*.5));float v=1.-a+(n-.5)*1.0+(n2-.5)*.3-u*.35;float ed=smoothstep(.10,.16,v);o=mix(D,B,smoothstep(.28,.34,v));o=mix(o,mix(B,A,.7),smoothstep(.54,.60,v));o=mix(o,vec3(1.,1.,.9),smoothstep(.86,.92,v));c=ed*al;o*=c;}
 else if(k==9){float v=1.-a;c=smoothstep(.0,.12,v)*al;o=mix(D,A,smoothstep(.30,.40,v));o*=c;}
 if(c<.003&&dot(o,o)<.00002)discard;gl_FragColor=vec4(o,c);}`;
const vfDV=`attribute vec4 c0,c1,c2,c3;uniform float uT;varying vec2 q,wp;varying vec3 vA,vB;varying vec4 vI;varying float vR;
void main(){float u=(uT-c0.w)/c2.w;q=vec2(position.x,-position.y);vA=c2.rgb;vB=c3.rgb;vI=vec4(u,c1.w,c3.w,uT-c0.w);if(u<0.||u>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}float g=1.-pow(1.-u,3.),R=mix(c1.x,c1.y,g),s=sin(c1.z),c=cos(c1.z);vR=R;vec2 p=mat2(c,s,-s,c)*q*R;vec3 P=vec3(c0.x+p.x,c0.y,c0.z+p.y);wp=P.xz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);gl_Position.z-=.0006*gl_Position.w;}`;
const vfDF=`precision highp float;${vfNoise}varying vec2 q,wp;varying vec3 vA,vB;varying vec4 vI;varying float vR;
void main(){float u=vI.x,sd=vI.z,t=vI.w,r=length(q),an=atan(q.y,q.x),w=.02;int k=int(vI.y+.5);vec3 A=vA,B=vB,D=B*B*.45,o=vec3(0.);float al=0.;if(r>1.)discard;
 if(k==0){float n=NZ(q*.30+sd*7.),n2=NZ(q*.9+sd*3.);float v=1.-r+(n-.5)*.8+(n2-.5)*.22-.10;w=max(fwidth(v),.02);float b=E(0.,v),b2=E(.16,v);float ht=1.-smoothstep(.05,.62,u);vec4 c=N4(q*vR*.085+sd*5.);float cr=1.-smoothstep(.035,.075,c.b);al=b*.80*(1.-smoothstep(.68,1.,u));o=mix(vec3(.16,.11,.14),vec3(.055,.04,.075),b2)*al;float g=cr*b*ht;o=mix(o,mix(B,A,ht*ht),g);al=max(al,g);float rm=b*(1.-E(.08,v))*(1.-smoothstep(0.,.3,u));o=mix(o,B,rm);}
 else if(k==1){float n=NZ(vec2(an*.48+sd,t*.35+r*.25)),n2=NZ(vec2(an*2.2+sd,r*.35-t*.8));float th=(.50*(1.-u)+.03)*(.45+1.1*n);float v=r-(.985-th);w=max(fwidth(v),.01);float b=E(0.,v)*E(.012,1.-r);o=mix(D,B,E(.03,v));o=mix(o,A,E(th*.55,v));o=mix(o,vec3(1.),smoothstep(.93,.945,r));float st=smoothstep(.74,.78,n2)*smoothstep(.15,.9,r)*(1.-u)*(1.-b);al=b*(1.-smoothstep(.55,1.,u));o*=al;o+=mix(B,A,.5)*st*.75;al=max(al,st*.75);}
 else if(k==2){float n=NZ(q*.26+sd*9.),n2=NZ(wp*.5+uT*.06);float v=1.-r+(n-.5)*.75-.10-max(0.,u-.45)*1.7;w=max(fwidth(v),.015);al=E(0.,v);o=mix(B,D,.15);o=mix(o,B,E(.05,v));o=mix(o,mix(B,A,.45),smoothstep(.62,.65,n2)*E(.12,v));float rp=abs(fract(r*2.6-t*1.5)-.5);o=mix(o,A,(1.-smoothstep(.03,.06,rp))*(1.-smoothstep(.1,.6,u))*E(.10,v));o=mix(o,vec3(1.),E(0.,v)*(1.-E(.045,v)));al*=.90;o*=al;}
 else if(k==3){float n=NZ(q*.4+sd*4.);float sp=0.;for(int i=0;i<7;i++){float f=float(i),a0=f*.8976+sd*6.+sin(f*5.+sd*9.)*.35;float d=abs(sin(an-a0+(NZ(vec2(r*.5+f*.13,sd+f*.2))-.5)*.9))*r;float ln=.55+.45*fract(sin(f*7.7+sd*50.)*43.);sp=max(sp,step(0.,cos(an-a0))*smoothstep(.055*(1.-r/ln),.030*(1.-r/ln),d)*step(r,ln*min(1.,u*22.)));}
  vec4 c=N4(q*vR*.07+sd*3.);float web=(1.-smoothstep(.03,.05,c.b))*step(r,.42+.2*n)*step(.02,u);float m=max(sp,web);float ht=1.-smoothstep(0.,.22,u);al=m*.86*(1.-smoothstep(.7,1.,u));o=mix(vec3(.10,.075,.10),mix(B,A,.6),ht)*al;}
 else if(k==4){float e=smoothstep(0.,.12,u)*(1.-smoothstep(.72,1.,u));float a2=an+t*.9,a3=an-t*1.3;float L=0.;L=max(L,1.-smoothstep(.010,.022,abs(r-.94)));L=max(L,1.-smoothstep(.008,.018,abs(r-.80)));L=max(L,(1.-smoothstep(.010,.02,abs(r-.50))));float tk=step(.5,fract(a2/6.2832*24.))*step(.82,r)*step(r,.91);L=max(L,tk);for(int i=0;i<3;i++){float f=a3+float(i)*2.0944;vec2 p=vec2(cos(f),sin(f))*r;float d=abs(p.y-.0);L=max(L,(1.-smoothstep(.010,.022,abs(p.x-.40)))*step(r,.80));}
  float g=max(0.,1.-r);o=(mix(B,vec3(1.),.35)*L+B*g*.35)*e;al=(L*.85+g*.15)*e;}
 else if(k==5){float sw=NZ(vec2(an*.32+r*1.1-t*.35,r*.55-t*.2+sd));float v=1.-r+(sw-.5)*.6-.06-max(0.,u-.6)*2.4;w=max(fwidth(v),.015);al=E(0.,v);o=A;o=mix(o,B,E(.05,v));o=mix(o,D*.6,E(.13,v));o=mix(o,vec3(.03,.01,.06),E(.22,v));o=mix(o,B,smoothstep(.70,.74,sw)*E(.13,v)*.85);al*=.95;o*=al;}
 else if(k==6){float n=NZ(q*.35+sd*6.),v=1.-r+(n-.5)*.7-.12;w=max(fwidth(v),.02);float gr=min(1.,u*5.);v-=1.-gr;al=E(0.,v)*(1.-smoothstep(.75,1.,u))*.85;float st=NZ(wp*vec2(1.7,.6));o=mix(B,A,smoothstep(.60,.64,st)*.8);o=mix(D,o,E(.07,v));o*=al;}
 else if(k==8){float g=max(0.,1.-r);g*=g;float e=smoothstep(0.,.08,u)*(1.-u);o=mix(B,A,g)*g*e;al=g*e*.25;}
 else if(k==10){vec4 c=N4(q*vR*.10+sd*7.+floor(t*16.)*.137);float ln=1.-smoothstep(.02,.05,c.b),h=1.-smoothstep(.0,.22,c.b);float m=step(r,min(1.,u*6.))*(1.-smoothstep(.5,1.,r))*(1.-smoothstep(.5,1.,u));o=(mix(B,vec3(1.),ln)*ln+B*h*.35)*m;al=max(ln,h*.3)*m;}
 if(al<.003&&dot(o,o)<.00002)discard;gl_FragColor=vec4(o,al);}`;

const vfGL=()=>({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,side:T.DoubleSide,fog:false});
function vfMake(){noiseSheet();let U=VF.U={uNz:WU.uNz,uT:{value:1}},g=VF.grp=new T.Group,quad=()=>{let b=new T.InstancedBufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));b.setIndex([0,1,2,0,2,3]);b.userData={keep:true};return b},add=(geo,vs,fs,ro)=>{let m=new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,...vfGL()});m.userData.keep=true;let o=new T.Mesh(geo,m);o.frustumCulled=false;o.renderOrder=ro;o.raycast=()=>{};g.add(o);return o};
 let at=(geo,buf,names)=>names.forEach((n,i)=>geo.setAttribute(n,new T.InterleavedBufferAttribute(buf,4,i*4)));
 VF.pa=new Float32Array(VF.PN*24).fill(0);for(let i=0;i<VF.PN;i++){VF.pa[i*24+3]=-999;VF.pa[i*24+7]=1}VF.pb=new T.InstancedInterleavedBuffer(VF.pa,24);VF.pb.setUsage(T.DynamicDrawUsage);let pg=quad();at(pg,VF.pb,['a0','a1','a2','a3','a4','a5']);pg.instanceCount=VF.PN;
 VF.da=new Float32Array(VF.DN*16).fill(0);for(let i=0;i<VF.DN;i++){VF.da[i*16+3]=-999;VF.da[i*16+11]=1}VF.db=new T.InstancedInterleavedBuffer(VF.da,16);VF.db.setUsage(T.DynamicDrawUsage);let dg=quad();at(dg,VF.db,['c0','c1','c2','c3']);dg.instanceCount=VF.DN;
 let sg=new T.BufferGeometry,V0=VF.VN;VF.sa={position:new Float32Array(V0*3),tn:new Float32Array(V0*3),nr:new Float32Array(V0*3),b0:new Float32Array(V0*4),b1:new Float32Array(V0*4),b2:new Float32Array(V0*4)};for(let k in VF.sa){let a=new T.BufferAttribute(VF.sa[k],VF.sa[k].length/V0);a.setUsage(T.DynamicDrawUsage);sg.setAttribute(k,a)}VF.si=new Uint16Array(V0*3);let ix=new T.BufferAttribute(VF.si,1);ix.setUsage(T.DynamicDrawUsage);sg.setIndex(ix);sg.userData={keep:true};sg.setDrawRange(0,0);
 VF.dm_=add(dg,vfDV,vfDF,4);VF.sm=add(sg,vfSV,vfSF,7);VF.pm=add(pg,vfPV,vfPF,8);
 /* stones and spikes */
 let hard=(P)=>{let b=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(P,3));b.computeVertexNormals();let c=Float32Array.from(P);b.setAttribute('sn',new T.BufferAttribute(c.map((_,i)=>{let j=i-i%3,l=HY(c[j],c[j+1],c[j+2])||1;return c[i]/l}),3));b.userData={keep:true};return b};
 let R=seed(41),ball0=(()=>{let q=new T.IcosahedronGeometry(1,0).attributes.position,m={},P=[];for(let i=0;i<q.count;i++){let v=[q.getX(i),q.getY(i),q.getZ(i)],k=v.map(x=>round(x*50)).join(),s=m[k]??=.78+R()*.42;P.push(v[0]*s,v[1]*s,v[2]*s)}return hard(P)})(),spike=(()=>{let P=[],n=6,A=[],B=[];for(let i=0;i<n;i++){let a=i/n*TAU,r=.8+R()*.4;A.push([cos(a)*r,-.15,sin(a)*r]);B.push([cos(a+.2)*r*.62,.42+R()*.16,sin(a+.2)*r*.62])}let tp=[.10,1,.05],q=(...l)=>l.forEach(v=>P.push(...v));for(let i=0;i<n;i++){let j=(i+1)%n;q(A[i],B[i],A[j]);q(A[j],B[i],B[j]);q(B[i],tp,B[j])}return hard(P)})();
 let vs=`attribute vec3 ic;varying vec3 vC,vN,vP;void main(){vC=ic;mat4 M=modelMatrix*instanceMatrix;vec4 p=M*vec4(position,1.);vN=normalize(mat3(M)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fs=`precision highp float;${vfLampGL}varying vec3 vC,vN,vP;void main(){float l=dot(normalize(vN),normalize(vec3(-.63,.74,.235)));vec3 c=vC*mix(.50,.80,smoothstep(-.02,.02,l));c=mix(c,vC*1.06,smoothstep(.44,.48,l));c*=mix(vec3(.80,.82,1.),vec3(1.),smoothstep(-.02,.02,l));gl_FragColor=vec4(lampS(c,vP),1.);}`,
 ev=`attribute vec3 sn;uniform vec2 wh;uniform float thick;void main(){mat4 M=modelViewMatrix*instanceMatrix;vec4 p=projectionMatrix*M*vec4(position,1.);vec2 d=(mat3(M)*sn).xy;p.xy+=d/(length(d)+.0001)*p.w*2.*thick/wh;p.z+=.00015*p.w;gl_Position=p;}`;
 VF.im=[ball0,spike].map(b=>{b.setAttribute('ic',new T.InstancedBufferAttribute(new Float32Array(VF.SN*3),3));let m=new T.ShaderMaterial({uniforms:{uLp:WU.uLp,uLc:WU.uLc,uDm:WU.uDm},vertexShader:vs,fragmentShader:fs,fog:false}),e=new T.ShaderMaterial({side:T.BackSide,fog:false,uniforms:edgeMat.uniforms,vertexShader:ev,fragmentShader:`void main(){gl_FragColor=vec4(.075,.105,.17,1.);}`});m.userData.keep=e.userData.keep=true;return [m,e].map(z=>{let o=new T.InstancedMesh(b,z,VF.SN);o.frustumCulled=false;o.raycast=()=>{};o.count=0;o.visible=false;g.add(o);return o})});
 /* the lights go down in the Studio */
 let bk=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,depthWrite:false,depthTest:false,fog:false,uniforms:{a:{value:0}},vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,.99,1.);}',fragmentShader:'uniform float a;varying vec2 q;void main(){float r=length(q*vec2(.9,.8));gl_FragColor=vec4(mix(vec3(.115,.135,.27),vec3(.035,.045,.12),smoothstep(.1,1.25,r)),a);}'}));bk.geometry.userData.keep=true;bk.material.userData.keep=true;bk.frustumCulled=false;bk.renderOrder=-60;bk.raycast=()=>{};bk.visible=false;g.add(bk);VF.bk=bk}
function vfHost(){if(!sc)return false;if(!VF.grp)vfMake();if(VF.sc===sc&&VF.grp.parent===sc)return true;VF.sc=sc;vfClear();sc.add(VF.grp);return true}
function vfClear(){VF.strips=[];VF.jobs=[];VF.lamps=[];VF.sol=[];VF.dm=VF.dw=VF.dh=VF.stop=0;VF.k=1;VF.gy=null;if(VF.pa){for(let i=0;i<VF.PN;i++)VF.pa[i*24+3]=-999;VF.pb.clearUpdateRanges();VF.pb.needsUpdate=true;for(let i=0;i<VF.DN;i++)VF.da[i*16+3]=-999;VF.db.clearUpdateRanges();VF.db.needsUpdate=true;VF.lo=VF.dlo=1e9;VF.hi=VF.dhi=-1}for(let v of WU.uLc.value)v.set(0,0,0);WU.uDm.value=0;if(VF.bk){VF.bk.visible=false;VF.bk.material.uniforms.a.value=0}}
/* one speck: shape, place, speed, life, size from and to, two colors */
function vfp(kind,x,y,z,vx,vy,vz,life,s0,s1,A,B,o){if(!vfHost())return;let i=VF.pi;VF.pi=(i+1)%VF.PN;let a=VF.pa,j=i*24,k=VF.k;A=vfC(A);B=vfC(B||A);a[j]=x;a[j+1]=y;a[j+2]=z;a[j+3]=VF.t+(o?.dl||0);a[j+4]=vx*k;a[j+5]=vy*k;a[j+6]=vz*k;a[j+7]=life;a[j+8]=s0*k;a[j+9]=s1*k;a[j+10]=o?.r??vs(3.1);a[j+11]=kind;a[j+12]=A[0];a[j+13]=A[1];a[j+14]=A[2];a[j+15]=o?.w??0;a[j+16]=B[0];a[j+17]=B[1];a[j+18]=B[2];a[j+19]=rnd();a[j+20]=(o?.g||0)*k;a[j+21]=o?.d??1.5;a[j+22]=(o?.st||0)/k;a[j+23]=o?.fl??-99;if(i<VF.lo)VF.lo=i;if(i>VF.hi)VF.hi=i}
/* one mark on the ground */
function vfd(kind,x,z,r0,r1,life,A,B,o){if(!vfHost())return;let i=VF.di;VF.di=(i+1)%VF.DN;let a=VF.da,j=i*16,k=VF.k;A=vfC(A);B=vfC(B||A);a[j]=x;a[j+1]=o?.y??vfG(x,z)+.085*k+rnd()*.02*k;a[j+2]=z;a[j+3]=VF.t+(o?.dl||0);a[j+4]=r0*k;a[j+5]=r1*k;a[j+6]=o?.r??vs(3.1);a[j+7]=kind;a[j+8]=A[0];a[j+9]=A[1];a[j+10]=A[2];a[j+11]=life;a[j+12]=B[0];a[j+13]=B[1];a[j+14]=B[2];a[j+15]=rnd();if(i<VF.dlo)VF.dlo=i;if(i>VF.dhi)VF.dhi=i}
function vfG(x,z){if(VF.gy!=null)return VF.gy;return run?.land?max(0,landY(x,z)||0):0}
function vfStrip(o){if(!vfHost()||VF.strips.length>110)return o;o.t0=VF.t+(o.dl||0);o.sd=rnd()*.98;o.a=vfC(o.a);o.b=vfC(o.b);o.ks=VF.k;VF.strips.push(o);return o}
function vfJob(T0,f,dl=0){if(vfHost())VF.jobs.push({t:-dl,T:T0,f,k:VF.k,gy:VF.gy})}
const vfLater=(t,f)=>vfJob(0,f,t);
function vfLamp(x,y,z,c,r,T0,f){if(!vfHost())return;VF.lamps.push({x,y,z,c:vfC(c),r:r*VF.k,t:0,T:T0,f})}
function vfDim(a,t){if(stillness()||cfg().softFx)return;VF.dw=max(VF.dw,a);VF.dh=max(VF.dh,t)}
function vfStop(t){if(run)buzz(t>.09?28:14);if(!stillness()&&run&&!run.giant)VF.stop=max(VF.stop,t)}
/* a stone: kind 0 is a boulder, 1 is a spike */
function vfStone(kind,x,y,z,sx,sy,sz,col,T0,f,o={}){if(!vfHost())return;if(VF.sol.length>=VF.SN*1.6)VF.sol.shift();let k=VF.k;VF.sol.push({kind,x,y,z,sx:sx*k,sy:sy*k,sz:sz*k,rx:o.rx||0,ry:o.ry??rnd(TAU),rz:o.rz||0,c:vfC(col),t:-(o.dl||0),T:T0,f,k:1,vx:(o.vx||0)*k,vy:(o.vy||0)*k,vz:(o.vz||0)*k,wx:vs(9),wz:vs(9),g:(o.g||0)*k,fl:o.fl??-99})}
const vfM4=new T.Matrix4,vfQt=new T.Quaternion,vfEu=new T.Euler,vfP=new T.Vector3,vfSc=new T.Vector3;
function vfTick(dt){if(!VF.grp||VF.sc!==sc||!VF.grp.parent)return;VF.t+=dt;VF.U.uT.value=VF.t;let k0=VF.k,g0=VF.gy;
 for(let j of [...VF.jobs]){j.t+=dt;if(j.t<0)continue;VF.k=j.k;VF.gy=j.gy;let u=j.T?min(1,j.t/j.T):1;j.f(u,dt,j);if(u>=1)j.done=1}VF.jobs=VF.jobs.filter(j=>!j.done);VF.k=k0;VF.gy=g0;
 /* ribbons */
 let S=VF.sa,n=0,m=0,I=VF.si;VF.strips=VF.strips.filter(s=>VF.t<s.t0+s.T);
 for(let s of VF.strips){if(VF.t<s.t0)continue;let u=(VF.t-s.t0)/s.T;VF.k=s.ks;s.upd?.(s,u,dt);VF.k=k0;let P=s.pts,c=P?.length||0;if(c<2||n+c*2>VF.VN)continue;let al=typeof s.al==='function'?s.al(u):s.al??1,L=0,wd=s.w,fn=typeof wd==='function',A=s.a,B=s.b,ks=s.ks;if(al<=0)continue;
  for(let i=0;i<c;i++){let p=P[i],a=P[i?i-1:0],b=P[i<c-1?i+1:c-1],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],f=i/(c-1),w=(fn?wd(f,u):wd)*ks;if(i)L+=HY(p[0]-a[0],p[1]-a[1],p[2]-a[2])/ks;let N=s.nr?.[i];
   for(let q=-1;q<2;q+=2){let i3=n*3,i4=n*4;S.position[i3]=p[0];S.position[i3+1]=p[1];S.position[i3+2]=p[2];S.tn[i3]=x;S.tn[i3+1]=y;S.tn[i3+2]=z;S.nr[i3]=N?N[0]:0;S.nr[i3+1]=N?N[1]:0;S.nr[i3+2]=N?N[2]:0;S.b0[i4]=q;S.b0[i4+1]=s.k===2?f:L;S.b0[i4+2]=w;S.b0[i4+3]=u;S.b1[i4]=A[0];S.b1[i4+1]=A[1];S.b1[i4+2]=A[2];S.b1[i4+3]=al;S.b2[i4]=B[0];S.b2[i4+1]=B[1];S.b2[i4+2]=B[2];S.b2[i4+3]=s.k+s.sd;n++}
   if(i<c-1){let v=n-2;I[m++]=v;I[m++]=v+1;I[m++]=v+2;I[m++]=v+1;I[m++]=v+3;I[m++]=v+2}}}
 let sg=VF.sm.geometry;VF.sm.visible=m>0;sg.setDrawRange(0,m);if(m){for(let k in S){let a=sg.attributes[k];a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}sg.index.clearUpdateRanges();sg.index.addUpdateRange(0,m);sg.index.needsUpdate=true}
 if(VF.hi>=0){if(VF.pb.updateRanges.length>24){VF.pb.clearUpdateRanges();VF.pb.addUpdateRange(0,VF.pa.length)}else VF.pb.addUpdateRange(VF.lo*24,(VF.hi-VF.lo+1)*24);VF.pb.needsUpdate=true;VF.lo=1e9;VF.hi=-1;VF.pl=VF.t}
 if(VF.dhi>=0){if(VF.db.updateRanges.length>24){VF.db.clearUpdateRanges();VF.db.addUpdateRange(0,VF.da.length)}else VF.db.addUpdateRange(VF.dlo*16,(VF.dhi-VF.dlo+1)*16);VF.db.needsUpdate=true;VF.dlo=1e9;VF.dhi=-1;VF.dl=VF.t}
 VF.pm.visible=VF.t-(VF.pl??-99)<9;VF.dm_.visible=VF.t-(VF.dl??-99)<14;
 /* stones */
 let c=[0,0];VF.sol=VF.sol.filter(o=>{o.t+=dt;if(o.t<0)return true;if(o.t>=o.T)return false;let u=o.t/o.T;if(o.g||o.vx||o.vy||o.vz){o.vy-=o.g*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.rx+=o.wx*dt;o.rz+=o.wz*dt;if(o.y<o.fl&&o.vy<0){o.y=o.fl;o.vy*=-.38;o.vx*=.55;o.vz*=.55;o.wx*=.4;o.wz*=.4}}o.k=1;o.f?.(o,u,dt);if(!o.f&&u>.7)o.k=(1-u)/.3;let i=c[o.kind];if(i>=VF.SN||o.k<=.001)return true;c[o.kind]++;vfM4.compose(vfP.set(o.x,o.y,o.z),vfQt.setFromEuler(vfEu.set(o.rx,o.ry,o.rz)),vfSc.set(o.sx*o.k,o.sy*(o.ky??o.k),o.sz*o.k));let im=VF.im[o.kind];im[0].setMatrixAt(i,vfM4);im[1].setMatrixAt(i,vfM4);im[0].geometry.attributes.ic.array.set(o.c,i*3);return true});
 VF.im.forEach((im,i)=>{for(let o of im){o.count=c[i];o.visible=c[i]>0;if(c[i])o.instanceMatrix.needsUpdate=true}if(c[i])im[0].geometry.attributes.ic.needsUpdate=true});
 /* lamps: the strongest three light the world */
 for(let l of VF.lamps)l.t+=dt;VF.lamps=VF.lamps.filter(l=>l.t<l.T);let q=VF.lamps.map(l=>{let u=l.t/l.T;return [l,(l.f?l.f(u):(1-u)*(1-u))*(cfg().softFx?.45:1)]}).sort((a,b)=>b[1]*b[0].r-a[1]*a[0].r);for(let i=0;i<3;i++){let e=q[i],P=WU.uLp.value[i],C0=WU.uLc.value[i];if(e){P.set(e[0].x,e[0].y,e[0].z,e[0].r);C0.set(...e[0].c).multiplyScalar(e[1])}else C0.set(0,0,0)}
 VF.dh-=dt;if(VF.dh<=0)VF.dw=0;VF.dm+=(VF.dw-VF.dm)*(1-Math.exp(-dt*(VF.dw>VF.dm?13:5)));if(VF.dm<.004)VF.dm=0;WU.uDm.value=ed?0:VF.dm;let bk=VF.bk;bk.material.uniforms.a.value=ed?VF.dm:0;bk.visible=!!ed&&VF.dm>.01;let dk=!!ed&&VF.dm>.42;if(dk!==VF.dk){VF.dk=dk;document.body.classList.toggle('vfdark',dk)}}
