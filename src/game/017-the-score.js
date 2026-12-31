/* ================================================================
   THE SCORE · every instrument is made here, every tune is written out
   Instruments are built once into short samples, then played like a
   sampler, so a full band costs a phone almost nothing.
   ================================================================ */
const SRT=32000;
/* the workshop: runs beside the game in a worker, so building a violin never costs a frame */
function synthLib(){const {max,min,abs,PI}=Math,TAU=PI*2,clamp=(v,a,b)=>max(a,min(b,v)),rnd=(n=1)=>Math.random()*n;
const SRT=32000,TAB={};
function waveTab(key,amp){if(TAB[key])return TAB[key];let t=new Float32Array(2049),m=0;for(let h=1;h<=amp.length;h++){let a=amp[h-1];if(!a)continue;for(let i=0;i<2049;i++)t[i]+=a*Math.sin(h*i/2048*TAU)}for(let v of t)m=max(m,abs(v));for(let i=0;i<2049;i++)t[i]/=m||1;return TAB[key]=t}
const rdTab=(t,p)=>{p=(p-Math.floor(p))*2048;let i=p|0;return t[i]+(t[i+1]-t[i])*(p-i)};
const harm=(f,fn,top=.42)=>{let n=clamp(Math.floor(SRT*top/f),1,40);return Array.from({length:n},(_,i)=>fn(i+1,(i+1)*f))};
const peakF=(f,l)=>l.reduce((a,[c,w,g])=>a+g*Math.exp(-(((f-c)/w)**2)),0);
/* a plucked string: a burst of noise going round a loop that slowly softens it */
function string0(f,len,bright,decay,seed=1){let n=Math.floor(len*SRT),y=new Float32Array(n),R=seed*7919|1,rn=()=>((R=Math.imul(R,1103515245)+12345|0)>>>16&32767)/16384-1,D=SRT/f,b=.5+.5*bright,N=Math.floor(D-(1-b)),fr=D-(1-b)-N,g=Math.pow(.001,1/(f*decay)),lp=0;for(let i=0;i<n;i++){let v=0;if(i<N){lp+=(rn()-lp)*(.18+.8*bright);v=lp}if(i>N+2){let a=i-N,p=(1-fr)*y[a]+fr*y[a-1],q=(1-fr)*y[a-1]+fr*y[a-2];v+=g*(b*p+(1-b)*q)}y[i]=v}return y}
function partials(f,len,L){let n=Math.floor(len*SRT),y=new Float32Array(n);for(let [r,a,d,ph=0] of L){let w=TAU*f*r/SRT;if(f*r>SRT*.45)continue;let k=Math.exp(-1/(d*SRT)),e=a,c=2*Math.cos(w),s1=Math.sin(ph-w),s2=Math.sin(ph-2*w);for(let i=0;i<n;i++){let s=c*s1-s2;s2=s1;s1=s;y[i]+=s*e;e*=k}}return y}
function sustain(f,len,tabs,o={}){let n=Math.floor(len*SRT),y=new Float32Array(n),V=o.v||[[0,1]],at=(o.at??.05)*SRT,vr=o.vr??5.2,vd=o.vd??.004,vin=(o.vin??.35)*SRT;for(let [cents,g,ph=0] of V){let p=ph,inc=f*Math.pow(2,cents/1200)/SRT;for(let i=0;i<n;i++){let vb=1+vd*min(1,i/vin)*Math.sin(TAU*(vr+(cents*.03))*i/SRT+ph*9),br=o.br?o.br(i/SRT):0;p+=inc*vb;let s=br>0&&tabs[1]?rdTab(tabs[0],p)*(1-br)+rdTab(tabs[1],p)*br:rdTab(tabs[0],p);y[i]+=s*g}}for(let i=0;i<min(n,at);i++)y[i]*=Math.sin(i/at*PI/2)**1.4;if(o.air){let lp=0,l2=0;for(let i=0;i<n;i++){lp+=(rnd(2)-1-lp)*min(.9,f*2.6/SRT*4);l2+=(lp-l2)*.02;y[i]+=(lp-l2)*o.air*(.35+.65*Math.exp(-i/SRT*9))*min(1,i/900)}}return y}
function shape(y,drive,lo,hi){let a=1-Math.exp(-TAU*lo/SRT),b=1-Math.exp(-TAU*hi/SRT),l=0,l2=0,h=0,p=0;for(let i=0;i<y.length;i++){let c=y[i]*drive,v=0;for(let j=1;j<5;j++)v+=Math.tanh(p+(c-p)*j/4);p=c;v*=.25;l+=(v-l)*a;l2+=(l-l2)*a;h+=(l2-h)*b;y[i]=l2-h}return y}
const saw=(f,cut=2600,q=1)=>harm(f,(h,x)=>Math.pow(h,-q)/(1+(x/cut)**2));
const INST={
 nylon:{lv:.9,d:1.6,f:f=>string0(f,2.2,.42,2.1,3)},harp:{lv:.85,d:2,f:f=>string0(f,2.8,.55,3.4,5)},steel:{lv:.8,d:1.6,f:f=>string0(f,2.2,.86,2.4,7)},pizz:{lv:1,d:.4,f:f=>{let y=string0(f,.6,.3,.34,9);return y}},
 bass:{lv:.95,d:1,f:f=>{let y=string0(f,1.6,.26,1.5,11),s=partials(f,1.6,[[1,.5,.5],[2,.16,.25]]);for(let i=0;i<y.length;i++)y[i]=y[i]*.8+s[i];return y}},
 harpsi:{lv:.62,d:1,f:f=>{let a=string0(f,1.4,.97,1.5,13),b=string0(f*2.003,1.4,.97,1,17);for(let i=0;i<a.length;i++)a[i]=a[i]*.7+b[i]*.45;return a}},
 bell:{lv:.6,d:3,f:f=>partials(f,3.2,[[.5,.35,1.8],[1,1,1.5],[1.19,.5,1],[2,.55,.8],[2.51,.32,.5],[3.02,.22,.35],[4.1,.14,.22]])},
 glass:{lv:.62,d:2,f:f=>partials(f,2.2,[[1,1,.9],[2.76,.34,.4],[5.4,.16,.16],[8.9,.07,.07]])},
 mbox:{lv:.62,d:1.6,f:f=>partials(f,1.8,[[1,1,.62],[2,.12,.4],[5.95,.2,.12],[3.01,.09,.3]])},celesta:{lv:.66,d:1.6,f:f=>partials(f,1.8,[[1,1,.75],[4,.3,.2],[2,.14,.5],[10.2,.05,.04]])},
 toy:{lv:.55,d:.8,f:f=>partials(f,.9,[[1,1,.22],[2.02,.5,.14],[3.93,.4,.09],[6.1,.18,.05],[.5,.12,.2]])},marimba:{lv:.95,d:.7,f:f=>partials(f,.9,[[1,1,.22],[3.93,.28,.07],[9.2,.1,.025]])},
 epiano:{lv:.8,d:1.8,f:f=>{let n=Math.floor(2.2*SRT),y=new Float32Array(n);for(let i=0;i<n;i++){let t=i/SRT,m=1.5*Math.exp(-t*2.4),k=.5*Math.exp(-t*16);y[i]=(Math.sin(TAU*f*t+m*Math.sin(TAU*f*t))+.35*Math.sin(TAU*f*t+k*2*Math.sin(TAU*f*14*t)))*Math.exp(-t*1.5)*min(1,i/90)}return y}},
 flute:{lv:.62,s:1,rel:.09,f:f=>sustain(f,2.8,[waveTab('fl',[1,.24,.1,.03,.015])],{at:.055,vd:.0045,vr:5,air:.1})},clar:{lv:.55,s:1,rel:.07,f:f=>sustain(f,2.6,[waveTab('cl',[1,.03,.42,.03,.2,.02,.09,.01,.04])],{at:.04,vd:.0018,air:.02})},
 reed:{lv:.42,s:1,rel:.05,f:f=>sustain(f,2.4,[waveTab('rd'+Math.round(f),harm(f,(h,x)=>Math.pow(h,-.72)/(1+(x/3000)**2)))],{at:.03,vd:0,v:[[-7,.6],[8,.6,.3],[1,.35,.6]]})},
 fiddle:{lv:.5,s:1,rel:.08,f:f=>sustain(f,2.8,[waveTab('fd'+Math.round(f),harm(f,(h,x)=>Math.pow(h,-.95)*(1+1.4*peakF(x,[[500,220,1],[1300,500,.8],[2700,700,.7]]))/(1+(x/5200)**4)))],{at:.055,vd:.006,vr:5.8,v:[[0,1],[4,.35,.4]],air:.03})},
 strings:{lv:.52,s:1,rel:.28,f:f=>sustain(f,3.6,[waveTab('st'+Math.round(f),saw(f,2300,.95))],{at:.18,vd:.003,v:[[-11,.42,.1],[-4,.5,.37],[3,.5,.62],[10,.42,.85]]})},
 stac:{lv:.62,d:.3,f:f=>{let y=sustain(f,.5,[waveTab('sc'+Math.round(f),saw(f,3000,.9))],{at:.012,vd:0,v:[[-8,.5,.1],[0,.5,.5],[7,.5,.8]]});for(let i=0;i<y.length;i++)y[i]*=Math.exp(-i/SRT*9);return y}},
 choir:{lv:.52,s:1,rel:.35,f:f=>sustain(f,3.6,[waveTab('ch'+Math.round(f),harm(f,(h,x)=>Math.pow(h,-.55)*(.05+peakF(x,[[f<330?620:760,140,1],[1080,170,.6],[2700,330,.24]]))))],{at:.22,vd:.005,vr:5.1,v:[[-9,.5,.2],[0,.55,.5],[8,.5,.8]],air:.02})},
 brass:{lv:.6,s:1,rel:.09,f:f=>sustain(f,2.4,[waveTab('b0'+Math.round(f),saw(f,900,1)),waveTab('b1'+Math.round(f),saw(f,3400,.8))],{at:.045,vd:.002,v:[[-4,.6,.1],[4,.6,.45]],br:t=>.18+.65*Math.min(1,t*12)*Math.exp(-t*2.2)})},
 organ:{lv:.46,s:1,rel:.05,f:f=>sustain(f,2.6,[waveTab('or',[1,.7,.5,.45,0,.25,0,.3,0,0,0,0,0,0,0,.12])],{at:.02,vd:.0015,vr:6.2,v:[[0,1],[3,.3,.3]]})},
 pad:{lv:.5,s:1,rel:.5,f:f=>sustain(f,3.8,[waveTab('pd'+Math.round(f),saw(f,850,1.1))],{at:.4,vd:.002,v:[[-14,.4,.1],[-5,.45,.3],[5,.45,.6],[13,.4,.9]]})},
 lead:{lv:.42,s:1,rel:.09,f:f=>sustain(f,2.4,[waveTab('ld'+Math.round(f),harm(f,(h,x)=>(h%2?1:.55)*Math.pow(h,-1)/(1+(x/2800)**2)))],{at:.018,vd:.005,vr:5.6,vin:.25,v:[[-5,.6,.1],[5,.6,.6]]})},
 sbass:{lv:.66,s:1,rel:.05,f:f=>{let y=sustain(f,1.4,[waveTab('s0',[1,.45,.2,.08]),waveTab('s1'+Math.round(f),saw(f,1500,.9))],{at:.006,vd:0,v:[[0,1],[4,.4,.3]],br:t=>.75*Math.exp(-t*7)});return y}},
 gtr:{lv:.5,s:1,rel:.06,f:f=>{let y=string0(f,2.6,.8,5,19);let v=new Float32Array(y.length);for(let i=0;i<y.length;i++){let k=i/SRT,p=i-(60+38*Math.sin(TAU*5.4*k)*min(1,k*2)*.32);let j=p|0;v[i]=j>0?y[j]+(y[j+1]-y[j])*(p-j):y[i]}return shape(v,7,3400,110)}},
 pow:{lv:.5,s:1,rel:.05,f:f=>{let a=string0(f,2.2,.72,3.4,23),b=string0(f*1.4983,2.2,.72,3.2,29),c=string0(f*2,2.2,.72,2.6,31);for(let i=0;i<a.length;i++)a[i]=a[i]+b[i]*.85+c[i]*.6;return shape(a,4.2,3000,85)}},
 chug:{lv:.62,d:.2,f:f=>{let a=string0(f,.34,.4,.22,37),b=string0(f*1.4983,.34,.4,.2,41);for(let i=0;i<a.length;i++)a[i]=(a[i]+b[i]*.8)*Math.exp(-i/SRT*7);return shape(a,5.5,2600,80)}}};
/* drums: each one a few lines of physics */
let DV=0;
function drum0(k){let mk=(len,fn)=>{let n=Math.floor(len*SRT),y=new Float32Array(n),R=99991+DV*7919,z=0,s={a:0,b:0,c:0},rn=()=>((R=Math.imul(R,1103515245)+12345|0)>>>16&32767)/16384-1;for(let i=0;i<n;i++)y[i]=fn(i/SRT,rn,s,i);return y},ph=0,sw=(t,f0,f1,d)=>{let f=f1+(f0-f1)*Math.exp(-t/d);ph+=f/SRT;return Math.sin(TAU*ph)},hp=(s,x,c)=>{s.a+=(x-s.a)*c;return x-s.a},bp=(s,x,f,q)=>{let w=2*Math.sin(PI*f/SRT);s.b+=w*s.c;let h=x-s.b-q*s.c;s.c+=w*h;return s.c};
 switch(k){case 'kick':return mk(.34,(t,r)=>sw(t,150,46,.035)*Math.exp(-t*9)+.12*r()*Math.exp(-t*260));case 'skick':return mk(.3,(t,r)=>sw(t,110,50,.03)*Math.exp(-t*11)*.9);case 'snare':return mk(.26,(t,r,s)=>.55*sw(t,240,178,.02)*Math.exp(-t*22)+.75*hp(s,r(),.22)*Math.exp(-t*17));case 'brush':return mk(.2,(t,r,s)=>.55*hp(s,r(),.3)*Math.exp(-t*21)*min(1,t*160));case 'rim':return mk(.08,(t,r)=>(sw(t,1750,1650,.01)*.7+.3*r())*Math.exp(-t*85));
 case 'hat':return mk(.07,(t,r,s)=>hp(s,r(),.75)*Math.exp(-t*75));case 'ohat':return mk(.3,(t,r,s)=>hp(s,r(),.75)*Math.exp(-t*13));case 'shake':return mk(.1,(t,r,s)=>hp(s,r(),.6)*Math.sin(min(1,t/.03)*PI/2)*Math.exp(-max(0,t-.02)*55));case 'tamb':return mk(.22,(t,r,s)=>(hp(s,r(),.8)*.5+.12*(Math.sin(TAU*6100*t)+Math.sin(TAU*8230*t)))*Math.exp(-t*19));case 'sleigh':return mk(.3,(t,r,s)=>(hp(s,r(),.8)*.22+.14*(Math.sin(TAU*4310*t)+Math.sin(TAU*5470*t)+Math.sin(TAU*7120*t)))*Math.exp(-t*13));
 case 'crash':return mk(1.7,(t,r,s)=>(hp(s,r(),.55)*.8+.05*Math.sin(TAU*3170*t))*Math.exp(-t*2.7));case 'tom':return mk(.42,(t,r)=>sw(t,190,105,.06)*Math.exp(-t*8)+.06*r()*Math.exp(-t*60));case 'taiko':return mk(.9,(t,r,s)=>sw(t,120,62,.05)*Math.exp(-t*4.6)+.35*bp(s,r(),320,.7)*Math.exp(-t*24));case 'bodh':return mk(.4,(t,r,s)=>sw(t,150,88,.03)*Math.exp(-t*9)+.2*bp(s,r(),900,.6)*Math.exp(-t*50));
 case 'wood':return mk(.09,(t,r)=>sw(t,980,930,.01)*Math.exp(-t*62)+.1*r()*Math.exp(-t*300));case 'wood2':return mk(.09,(t,r)=>sw(t,740,705,.01)*Math.exp(-t*58)+.1*r()*Math.exp(-t*300));case 'tick':return mk(.04,(t,r,s)=>(hp(s,r(),.7)*.6+.5*Math.sin(TAU*3400*t))*Math.exp(-t*190));case 'tock':return mk(.05,(t,r,s)=>(hp(s,r(),.5)*.4+.6*Math.sin(TAU*2100*t))*Math.exp(-t*150));case 'anvil':return mk(.8,(t,r)=>.24*[1130,1717,2390,3310,4470].reduce((a,f,i)=>a+Math.sin(TAU*f*t)*Math.exp(-t*(6+i*3.4)),0)+.2*r()*Math.exp(-t*170));case 'piston':return mk(.24,(t,r,s)=>.6*bp(s,r(),1500,.5)*Math.exp(-t*15)*min(1,t*50)+.5*sw(t,90,55,.02)*Math.exp(-t*22));case 'clap':return mk(.2,(t,r,s)=>bp(s,r(),1350,.55)*(Math.exp(-t*26)+(t<.03?.8*Math.abs(Math.sin(t*330)):0)))}
 return mk(.1,()=>0)}

const make=(inst,slot)=>{let dr=!INST[inst],y=dr?drum0(inst):INST[inst].f(440*Math.pow(2,(slot-69)/12)),m=0,e=0;for(let i=0;i<y.length;i++)m=max(m,abs(y[i]));let n=min(y.length,SRT*.45);for(let i=0;i<n;i++)e+=y[i]*y[i];e=Math.sqrt(e/n);let g=dr?.9/m:min(.92/m,.2/max(e,.001));for(let i=0;i<y.length;i++)y[i]*=g;let fade=min(400,y.length);for(let i=0;i<fade;i++)y[y.length-1-i]*=i/fade;let k=Object.keys(TAB);if(k.length>90)for(let q of k.slice(0,40))delete TAB[q];return y};/* ================================================================
   045 · THE SOUND LAB · every effect is made once, in the workshop,
   and afterwards only played back
   ================================================================ */
let R0=1;const Rs=s=>{R0=(s*7919+13)|1},R=(a=1,b)=>{R0=Math.imul(R0^R0>>>15,2246822519)+3266489917|0;let u=((R0^R0>>>13)>>>0)/4294967296;return b===undefined?u*a:a+u*(b-a)},SIN=Math.sin,EXP=Math.exp,PW=Math.pow;
const NEW=s=>new Float32Array(Math.ceil(s*SRT)),val=(f,t)=>typeof f==='function'?f(t):f,hump=(t,a,b)=>t<0||t>a+b?0:t<a?SIN(t/a*PI/2)**2:Math.cos((t-a)/b*PI/2)**2;
/* one voice: pitch glides from f to `to`, loudness rises over a and falls away over d */
function sTone(y,o){let {t=0,f=200,to=f,gl=.05,a=.002,d=.1,hold=0,g=1,w='sin',fm,vib,E}=o,i0=Math.round(t*SRT),p=R(),q=0,k=o.det?1+R(-o.det,o.det):1;if(w==='sin')p=0;let tab=w==='sin'?null:waveTab(w+Math.round(Math.log2(max(20,max(val(f,0),val(to,0))*k))*6),harm(max(20,max(val(f,0),val(to,0))*k),(h)=>w==='saw'?1/h:w==='sq'?(h%2?1/h:0):h%2?(h%4===1?1:-1)/h/h:0));
 for(let i=0;i0+i<y.length;i++){let s=i/SRT,e=E?E(s):s<a?SIN(s/a*PI/2)**2:EXP(-max(0,s-a-hold)/d);if(!E&&s>a+hold&&e<1e-4)break;let F=(typeof f==='function'?f(s):to+(f-to)*EXP(-s/gl))*k;if(vib)F*=1+vib[1]*SIN(TAU*vib[0]*s);if(fm){q+=F*fm[0]/SRT;p+=F*(1+0)/SRT;y[i0+i]+=g*e*SIN(TAU*p+fm[1]*EXP(-s/fm[2])*SIN(TAU*q));continue}p+=F/SRT;y[i0+i]+=g*e*(tab?rdTab(tab,p):SIN(TAU*p))}}
/* filtered air: f may move over time */
function air(y,o){let {t=0,f=1000,q=1,a=.002,d=.1,hold=0,g=1,ty='bp',E,to,gl=.1}=o,i0=Math.round(t*SRT),s1=0,s2=0,G=0,k=1/q,a1=0,a2=0,a3=0;
 for(let i=0;i0+i<y.length;i++){let s=i/SRT,e=E?E(s):s<a?SIN(s/a*PI/2)**2:EXP(-max(0,s-a-hold)/d);if(!E&&s>a+hold&&e<1e-4)break;if(i%12===0){let F=typeof f==='function'?f(s):to?to+(f-to)*EXP(-s/gl):f;G=Math.tan(PI*clamp(F,20,SRT*.45)/SRT);a1=1/(1+G*(G+k));a2=G*a1;a3=G*a2}
  let x=R(-1,1),v3=x-s2,v1=a1*s1+a2*v3,v2=s2+a2*s1+a3*v3;s1=2*v1-s1;s2=2*v2-s2;y[i0+i]+=g*e*(ty==='bp'?v1*k*1.6:ty==='lp'?v2*1.4:x-k*v1-v2)}}
/* something struck: a set of ringing modes, a little different every time */
function sRing(y,o){let {t=0,g=1,L,det=.012,k=1,dk=1}=o,i0=Math.round(t*SRT);for(let [f,a,d] of L){f*=k*(1+R(-det,det));if(f>SRT*.44)continue;let w=TAU*f/SRT,c=2*Math.cos(w),s1=0,s2=-SIN(w),e=g*a*(1+R(-.2,.2)),m=EXP(-1/(d*dk*SRT));for(let i=i0;i<y.length;i++){let s=c*s1-s2;s2=s1;s1=s;let u=i-i0;y[i]+=s*e*(u<24?u/24:1);e*=m;if(e<1e-5)break}}}
const some=(n,a,b,fn)=>{for(let i=0;i<n;i++)fn(a+(b-a)*(i+R())/n,i)};
/* soft saturation, done at four times the speed so it never turns to fizz */
function drive(y,k){let p=0,n=1/Math.tanh(k);for(let i=0;i<y.length;i++){let c=y[i],s=0;for(let j=1;j<5;j++)s+=Math.tanh(k*(p+(c-p)*j/4));p=c;y[i]=s*.25*n}return y}
function lowcut(y,f=45){let a=EXP(-TAU*f/SRT);for(let n=0;n<2;n++){let x1=0,o=0;for(let i=0;i<y.length;i++){let x=y[i];o=a*(o+x-x1);x1=x;y[i]=o}}return y}
function soft(y,f){let a=1-EXP(-TAU*f/SRT),l=0;for(let i=0;i<y.length;i++){l+=(y[i]-l)*a;y[i]=l}return y}
/* a small room round the sound, baked in */
function room(y,g=.15,T=.5,br=.45){let n=y.length,w=new Float32Array(n);for(let ms of [23.1,29.3,33.7,38.9]){let D=Math.round(ms*SRT/1000),b=new Float32Array(D),l=0,fb=PW(.001,ms/1000/T);for(let i=0;i<n;i++){let j=i%D,v=b[j];l+=(v-l)*br;b[j]=y[i]+l*fb;w[i]+=v*.3}}for(let ms of [5.3,1.9]){let D=Math.round(ms*SRT/1000),b=new Float32Array(D);for(let i=0;i<n;i++){let j=i%D,v=b[j],x=w[i];b[j]=x+v*.6;w[i]=v-.6*b[j]}}for(let i=0;i<n;i++)y[i]+=w[i]*g;return y}
/* same loudness for everybody: the mix is decided later, by one table */
function done(y,cut=48){lowcut(y,cut);let n=Math.round(.05*SRT),m=0,a=EXP(-TAU*170/SRT),x1=0,o=0,e=0,q=[];for(let i=0;i<y.length;i++){let x=y[i];o=a*(o+x-x1);x1=x;let v=o*.8+x*.35;e+=v*v;q.push(v*v);if(i>=n)e-=q[i-n];m=max(m,e)}let pk=0;for(let v of y)pk=max(pk,abs(v));let g=min(.24/Math.sqrt(m/n+1e-12),.92/(pk+1e-9));for(let i=0;i<y.length;i++)y[i]*=g;let f=min(900,y.length>>2);for(let i=0;i<f;i++)y[y.length-1-i]*=i/f;for(let i=0;i<16;i++)y[i]*=i/16;return y}
const CLANG=[[523,.8,.22],[1187,.7,.18],[1930,.55,.13],[2810,.4,.09],[3990,.25,.05]],WOODY=[[290,1,.045],[705,.7,.03],[1240,.45,.02],[2100,.2,.01]],STONE=[[410,.8,.03],[930,.6,.022],[1720,.5,.015],[2900,.3,.01]];
const thump=(y,o={})=>{let {t=0,f=150,to=52,g=1,d=.09}=o;sTone(y,{t,f,to,gl:.028,d,g});air(y,{t,ty:'lp',f:520,d:d*.55,g:g*.55});air(y,{t,f:1900,q:.7,d:.008,g:g*.45})};
const swish=(y,o={})=>{let {t=0,a=.07,b=.13,lo=420,hi=1900,g=1,q=1.1}=o;air(y,{t,q,E:s=>g*hump(s,a,b)*(s>a+b?0:1),f:s=>lo+(hi-lo)*hump(s,a,b*1.2)})};
const fizz=(y,o)=>some(o.n,o.a,o.b,t=>air(y,{t,f:R(1800,6200),q:2,d:R(.002,.007),g:(o.g||.4)*R(.3,1)}));
const bub=(y,t,f,g)=>sTone(y,{t,f,to:f*R(1.5,2.3),gl:.03,a:.004,d:R(.018,.035),g});
const S={
 /* ---- desk and paper ---- */
 click(){let y=NEW(.08);sRing(y,{g:.7,L:[[1750,1,.007],[2900,.5,.004],[640,.6,.012]]});air(y,{ty:'hp',f:3600,d:.003,g:.25});return y},
 ui(){let y=NEW(.14);sTone(y,{f:700,to:930,gl:.02,d:.026,g:.8});sRing(y,{g:.3,L:[[2100,1,.008]]});return y},
 back(){let y=NEW(.14);sTone(y,{f:640,to:410,gl:.025,d:.03,g:.9});return y},
 ok(){let y=NEW(.5);[784,1175].forEach((f,i)=>{sRing(y,{t:i*.065,g:.8,det:.002,L:[[f,1,.10],[f*2,.25,.06],[f*4,.10,.02]]})});return room(y,.18,.4)},
 coin(){let y=NEW(.6);[1568,2349].forEach((f,i)=>sRing(y,{t:i*.055,g:.7,det:.002,L:[[f,1,.13],[f*2.01,.3,.08],[f*2.76,.22,.05]]}));return room(y,.2,.5)},
 swap(){let y=NEW(.4);swish(y,{a:.08,b:.12,lo:700,hi:3000,g:.7});sTone(y,{f:440,to:880,gl:.06,a:.02,d:.07,g:.4,w:'tri'});return room(y,.12,.3)},
 draw(){let y=NEW(.16),k=R(38,60);air(y,{q:1.2,f:s=>2300+1400*SIN(s*30),E:s=>hump(s,.03,.12)*(.55+.45*SIN(TAU*k*s+SIN(s*90)))});return y},
 ink(){let y=NEW(.18);bub(y,0,R(420,620),.9);bub(y,.045,R(700,900),.4);air(y,{f:900,d:.02,g:.2});return y},
 paper(){let y=NEW(.32);air(y,{q:.8,f:s=>2200+1800*SIN(s*21),E:s=>hump(s,.05,.24)*(.4+.6*PW(R(),2))});fizz(y,{n:9,a:.01,b:.24,g:.5});return y},
 page(){let y=NEW(.55);air(y,{q:.8,f:s=>800+5200*s,E:s=>hump(s,.22,.18)*(.6+.4*R())});air(y,{t:.33,ty:'lp',f:700,d:.03,g:.5});fizz(y,{n:7,a:.05,b:.35,g:.3});return room(y,.1,.3)},
 page2(){let y=NEW(.45);air(y,{q:.8,f:s=>3600-5200*s,E:s=>hump(s,.09,.25)*(.6+.4*R())});return y},
 /* ---- blows ---- */
 hit(){let y=NEW(.26);thump(y,{f:R(190,230),to:72,d:.05,g:.9});air(y,{f:R(1500,2300),q:.8,d:.014,g:.75});sRing(y,{g:.22,L:[[340,1,.03],[610,.6,.02]]});return drive(y,1.7)},
 hitH(){let y=NEW(.6);thump(y,{f:165,to:46,d:.12,g:1.1});air(y,{f:1500,q:.6,d:.03,g:.9});air(y,{t:.012,ty:'lp',f:900,d:.07,g:.7});fizz(y,{n:6,a:.03,b:.2,g:.25});return room(drive(y,2.4),.16,.4)},
 hitM(){let y=NEW(.5);thump(y,{f:180,to:70,d:.04,g:.6});sRing(y,{g:.55,k:R(.92,1.1),L:CLANG,dk:.55});air(y,{ty:'hp',f:3000,d:.006,g:.5});return room(drive(y,1.4),.12,.35)},
 hitW(){let y=NEW(.3);sRing(y,{g:1,k:R(.9,1.12),L:WOODY,dk:1.3});thump(y,{f:170,to:80,d:.035,g:.5});air(y,{f:1500,d:.01,g:.5});return drive(y,1.5)},
 hitS(){let y=NEW(.3);sTone(y,{f:210,to:88,gl:.05,d:.06,g:.8});air(y,{ty:'lp',f:750,a:.004,d:.05,g:.9});air(y,{t:.02,f:420,q:1.5,d:.05,g:.35});return y},
 hitG(){let y=NEW(.45);sTone(y,{f:330,to:120,gl:.09,d:.10,g:.6,fm:[1.51,2.2,.08]});air(y,{f:s=>2600*EXP(-s*9)+300,q:2,a:.006,d:.09,g:.6});return room(y,.2,.5)},
 hurt(){let y=NEW(.42);thump(y,{f:150,to:50,d:.09,g:1});sTone(y,{f:300,to:130,gl:.06,d:.07,g:.4,w:'tri'});air(y,{f:1100,q:.7,d:.02,g:.6});return drive(y,1.9)},
 crit(){let y=NEW(.8);thump(y,{f:175,to:46,d:.12,g:1});sRing(y,{t:.004,g:.4,L:[[2350,1,.16],[3520,.7,.12],[5270,.4,.07]]});air(y,{f:2600,q:.6,d:.03,g:.8});return room(drive(y,1.8),.2,.5)},
 block(){let y=NEW(.45);sRing(y,{g:.7,L:[[392,1,.07],[871,.8,.06],[1530,.6,.05],[2480,.35,.03]]});thump(y,{f:190,to:90,d:.03,g:.55});air(y,{f:2700,q:1,d:.008,g:.5});return room(y,.14,.35)},
 parry(){let y=NEW(.95);sRing(y,{g:.6,L:[[1318,1,.26],[1987,.8,.22],[3010,.6,.15],[4430,.4,.09]]});air(y,{ty:'hp',f:4200,d:.05,g:.35});thump(y,{f:240,to:110,d:.025,g:.35});return room(y,.22,.7)},
 swing(){let y=NEW(.27);swish(y,{a:R(.05,.075),b:.14,lo:380,hi:R(1500,2100)});return y},
 swingH(){let y=NEW(.42);swish(y,{a:.11,b:.2,lo:180,hi:950,q:.9});swish(y,{t:.03,a:.09,b:.17,lo:600,hi:2200,g:.35});return y},
 thud(){let y=NEW(.42);thump(y,{f:R(118,140),to:50,d:.085,g:1});sRing(y,{g:.25,L:STONE,k:.8});return room(drive(y,1.6),.1,.3)},
 stomp(){let y=NEW(.75);thump(y,{f:115,to:42,d:.15,g:1.1});air(y,{ty:'lp',f:380,d:.12,g:.8});some(7,.02,.3,t=>sRing(y,{t,g:.16*R(),k:R(.7,1.6),L:STONE}));return room(drive(y,2),.15,.45)},
 boom(){let y=NEW(1.35);air(y,{ty:'lp',f:s=>220+3600*EXP(-s*13),a:.002,hold:.03,d:.21,g:1.1});sTone(y,{f:105,to:36,gl:.09,d:.22,g:.9});air(y,{f:2400,q:.5,d:.02,g:.8});some(12,.08,.7,t=>air(y,{t,f:R(500,2600),q:1.5,d:R(.006,.02),g:.35*(1-t)}));return room(drive(y,2.2),.2,.8)},
 crumble(){let y=NEW(1.1);air(y,{ty:'lp',f:600,a:.01,d:.24,g:.7});some(22,0,.75,t=>sRing(y,{t,g:R(.15,.55)*(1-t),k:R(.6,1.9),L:STONE}));thump(y,{f:110,to:45,d:.12,g:.8});return room(drive(y,1.6),.15,.5)},
 /* ---- machines, shots ---- */
 shot(){let y=NEW(.35);air(y,{f:1800,q:.6,d:.022,g:1});sTone(y,{f:260,to:60,gl:.02,d:.04,g:.9});return room(drive(y,2.4),.14,.35)},
 rat(){let y=NEW(.14);air(y,{f:1700,q:.8,d:.012,g:.9});sTone(y,{f:230,to:90,gl:.012,d:.018,g:.6});return drive(y,2)},
 laser(){let y=NEW(.5);sTone(y,{f:s=>1500*EXP(-s*7)+150,d:.12,g:.55,w:'saw'});sTone(y,{f:s=>2250*EXP(-s*6)+220,d:.1,g:.35});air(y,{ty:'hp',f:3500,d:.03,g:.25});return room(soft(y,5200),.15,.4)},
 zap(){let y=NEW(.45);some(9,0,.22,t=>sTone(y,{t,f:R(420,2100),to:R(160,600),gl:.02,d:R(.008,.02),g:.55,w:'saw'}));air(y,{f:4200,q:.9,d:.06,g:.6});fizz(y,{n:16,a:0,b:.3,g:.8});return drive(soft(y,7000),1.5)},
 bow(){let y=NEW(.3);sTone(y,{f:330,to:170,gl:.03,d:.05,g:.7,w:'tri',vib:[46,.06]});swish(y,{a:.02,b:.14,lo:900,hi:3200,g:.6});return y},
 launch(){let y=NEW(.5);swish(y,{a:.05,b:.3,lo:260,hi:1500,g:.9});sTone(y,{f:130,to:300,gl:.09,a:.004,d:.07,g:.55});air(y,{ty:'lp',f:600,d:.02,g:.5});return y},
 flap(){let y=NEW(.34);[0,.13].forEach((t,i)=>{air(y,{t,ty:'lp',E:s=>hump(s,.035,.085)*(i?.6:1),f:s=>950-4000*s});air(y,{t:t+.01,f:1500,q:.8,E:s=>.25*hump(s,.02,.05)})});return y},
 rev(){let y=NEW(.6);let e=s=>hump(s,.12,.42);sTone(y,{f:s=>52+70*hump(s,.25,.4),E:s=>e(s)*(.7+.3*SIN(TAU*27*s)),g:.6,w:'saw'});sTone(y,{f:s=>78+105*hump(s,.25,.4),E:e,g:.3,w:'sq'});air(y,{f:700,q:.7,E:s=>.3*e(s)});return soft(drive(y,1.6),2600)},
 saw(){let y=NEW(.3);sTone(y,{f:R(88,112),E:s=>hump(s,.04,.22),g:.5,w:'saw',vib:[31,.05]});air(y,{f:2900,q:1.6,E:s=>.55*hump(s,.03,.22)*(.6+.4*SIN(TAU*88*s))});return y},
 jet(){let y=NEW(.34);air(y,{ty:'lp',f:1400,E:s=>hump(s,.08,.24)});return y},
 metal(){let y=NEW(.7);sRing(y,{g:.7,k:R(.94,1.07),L:CLANG});air(y,{ty:'hp',f:3200,d:.006,g:.5});thump(y,{f:170,to:90,d:.03,g:.35});return room(y,.16,.5)},
 gear(){let y=NEW(.7);let t=0,g=.085;while(t<.55){sRing(y,{t,g:.55,L:[[1450,1,.008],[2300,.7,.006],[760,.6,.012]]});t+=g;g=max(.022,g*.84)}sTone(y,{f:s=>90+260*s,E:s=>.25*hump(s,.4,.25),w:'saw'});return room(soft(y,6000),.12,.35)},
 crack(){let y=NEW(.4);sRing(y,{g:.9,L:STONE,dk:1.2});some(6,.01,.16,t=>sRing(y,{t,g:R(.2,.7),k:R(.8,2),L:WOODY}));air(y,{f:1700,q:.7,d:.02,g:.8});return drive(y,1.8)},
 wood(){let y=NEW(.35);sRing(y,{g:1,L:WOODY,k:R(.9,1.15),dk:1.4});sRing(y,{t:.05,g:.4,L:WOODY,k:1.4});air(y,{f:1400,d:.012,g:.5});return y},
 splash(){let y=NEW(.65);air(y,{q:.6,f:s=>2400*EXP(-s*5)+600,a:.012,d:.12,g:.9});air(y,{ty:'lp',f:500,d:.05,g:.6});some(9,.05,.45,t=>bub(y,t,R(380,1000),R(.15,.4)));return room(y,.14,.4)},
 boing(){let y=NEW(.42);sTone(y,{f:s=>150+330*(1-EXP(-s*14)),d:.11,a:.004,g:.9,vib:[24,.06]});sTone(y,{f:s=>300+680*(1-EXP(-s*14)),d:.07,a:.004,g:.3,vib:[24,.06]});return y},
 spring(){let y=NEW(.75);sTone(y,{f:s=>210+150*SIN(TAU*13*s)*EXP(-s*5),d:.2,a:.003,g:.75,fm:[2.76,2.4,.16]});swish(y,{a:.03,b:.2,lo:500,hi:2400,g:.6});thump(y,{t:.09,f:190,to:75,d:.05,g:.8});return room(drive(y,1.3),.14,.4)},
 /* ---- elements ---- */
 burn(){let y=NEW(.6);air(y,{q:.6,f:s=>500+1500*hump(s,.12,.4),E:s=>hump(s,.09,.46)*(.7+.3*R())});fizz(y,{n:12,a:.05,b:.5,g:.5});return y},
 flame(){let y=NEW(1.05);air(y,{ty:'lp',f:s=>500+2100*hump(s,.12,.6),E:s=>hump(s,.06,.85)*(.75+.25*SIN(TAU*17*s+SIN(TAU*5*s))),g:1});sTone(y,{f:115,to:44,gl:.12,a:.01,d:.18,g:.6});fizz(y,{n:22,a:.08,b:.9,g:.55});return room(drive(y,1.4),.12,.5)},
 candle(){let y=NEW(.4);air(y,{ty:'lp',f:s=>700+1600*hump(s,.05,.2),E:s=>hump(s,.03,.28)});fizz(y,{n:5,a:.04,b:.25,g:.4});return y},
 wave(){let y=NEW(1.1);air(y,{q:.55,f:s=>450+1900*hump(s,.26,.6),E:s=>hump(s,.17,.8)});air(y,{t:.2,ty:'hp',f:3600,E:s=>.28*hump(s,.12,.6)});sTone(y,{f:150,to:60,gl:.12,a:.02,d:.14,g:.45});some(12,.2,.9,t=>bub(y,t,R(380,1100),R(.06,.22)));return room(y,.16,.6)},
 whoosh(){let y=NEW(1);air(y,{q:1.1,f:s=>320+1500*hump(s,.3,.6),E:s=>hump(s,.26,.66)});air(y,{q:3.2,f:s=>700+1500*hump(s,.34,.5),E:s=>.35*hump(s,.3,.55)});return room(y,.14,.5)},
 gust(){let y=NEW(1.7);air(y,{q:1.2,f:s=>330+620*hump(s,.7,.9)+60*SIN(s*9),E:s=>hump(s,.55,1.05)});air(y,{q:5,f:s=>760+420*hump(s,.8,.8),E:s=>.2*hump(s,.7,.8)});return y},
 quake(){let y=NEW(1.35);sTone(y,{f:78,to:34,gl:.25,a:.01,d:.30,g:.8});air(y,{ty:'lp',f:260,E:s=>hump(s,.04,1.1)*(.6+.4*SIN(TAU*13*s)),g:1.1});some(16,.02,.8,t=>sRing(y,{t,g:R(.12,.5)*(1-t*.8),k:R(.6,1.8),L:STONE}));return room(drive(y,1.9),.14,.5)},
 thunder(){let y=NEW(1.8);air(y,{f:3400,q:.45,d:.018,g:1.4});some(7,.01,.13,t=>air(y,{t,f:R(1100,4200),q:.7,d:R(.006,.02),g:R(.5,1)}));air(y,{ty:'lp',f:s=>170+1500*EXP(-s*7),E:s=>hump(s,.03,1.6)*(.65+.35*SIN(TAU*7*s+3*SIN(TAU*2.3*s))),g:1.1});sTone(y,{f:88,to:38,gl:.2,d:.32,g:.6});return room(drive(y,2.3),.2,.9)},
 leaf(){let y=NEW(.9);air(y,{q:1,f:s=>2300+1900*hump(s,.2,.4),E:s=>.5*hump(s,.1,.5)*(.4+.6*R())});[523,659,784,1047].forEach((f,i)=>sRing(y,{t:i*.055,g:.55,det:.003,L:[[f,1,.13],[f*3.93,.25,.03]]}));return room(y,.24,.7)},
 chime(){let y=NEW(1.5);[880,1175,1480,1760,2349].forEach((f,i)=>sRing(y,{t:i*.035,g:.5-.05*i,det:.002,L:[[f,1,.34],[f*2.76,.22,.12],[f*5.4,.07,.04]]}));air(y,{ty:'hp',f:5000,E:s=>.07*hump(s,.1,.6)});return room(y,.3,1)},
 dark(){let y=NEW(1.4);sTone(y,{f:86,to:42,gl:.3,a:.03,d:.36,g:.8,fm:[1.41,1.8,.5]});sTone(y,{f:s=>180-70*s,E:s=>.35*hump(s,.3,.8),w:'saw',vib:[5.5,.03]});air(y,{q:2.4,f:s=>260+900*hump(s,.4,.8),E:s=>.8*hump(s,.35,.85)});return room(soft(drive(y,1.5),3000),.24,.9)},
 gather(){let y=NEW(.55);sTone(y,{f:s=>190+640*s*s*4,E:s=>.5*hump(s,.4,.12),vib:[9,.02]});air(y,{q:2,f:s=>600+5200*s*s*3,E:s=>.8*hump(s,.4,.12)});return room(y,.16,.4)},
 ice(){let y=NEW(.75);some(13,0,.24,t=>{let f=R(1900,5200);sRing(y,{t,g:R(.2,.6),L:[[f,1,R(.03,.11)],[f*1.51,.5,.04]]})});air(y,{ty:'hp',f:3600,d:.03,g:.6});return room(y,.22,.6)},
 heal(){let y=NEW(1.1);[523,659,784,1047].forEach((f,i)=>{sTone(y,{t:i*.07,f,a:.02,d:.17,g:.42});sRing(y,{t:i*.07,g:.2,det:.002,L:[[f*2,1,.2],[f*3,.4,.12]]})});return room(y,.3,.9)},
 /* ---- what each foe does ---- */
 toll(){let y=NEW(1.4);sRing(y,{g:.75,k:R(.98,1.02),L:[[196,.5,.5],[392,1,.42],[466,.55,.34],[784,.6,.26],[1021,.3,.16],[1560,.22,.09]]});air(y,{f:1500,d:.008,g:.5});return room(y,.2,.8)},
 hop(){let y=NEW(.24);sTone(y,{f:s=>210+260*(1-EXP(-s*18)),a:.004,d:.045,g:.7});air(y,{ty:'lp',f:800,E:s=>.6*hump(s,.02,.09)});return y},
 dust(){let y=NEW(.7);some(14,0,.4,t=>{let f=R(1700,4400);sTone(y,{t,f,to:f*.8,a:.004,d:.03,g:R(.08,.3)})});air(y,{q:.8,f:4200,E:s=>.35*hump(s,.08,.45)*R()});return room(y,.25,.6)},
 roots(){let y=NEW(.6);air(y,{ty:'lp',f:500,a:.006,d:.07,g:.9});some(8,0,.24,t=>sRing(y,{t,g:R(.3,.8),k:R(.55,1.2),L:WOODY}));sTone(y,{f:95,to:180,gl:.1,d:.07,g:.6});return room(drive(y,1.8),.1,.3)},
 snip(){let y=NEW(.3);for(let t of [0,.075]){sRing(y,{t,g:t?.9:.55,L:[[1650,1,.02],[2740,.8,.016],[820,.6,.022],[4100,.4,.01]]});air(y,{t,f:3000,q:1,d:.006,g:.5})}return room(y,.1,.25)},
 tongue(){let y=NEW(.5);sTone(y,{f:s=>240+900*hump(s,.10,.18),E:s=>.6*hump(s,.05,.26)});air(y,{q:3,f:s=>500+2200*hump(s,.10,.18),E:s=>.8*hump(s,.05,.26)});bub(y,.26,340,.7);bub(y,.31,520,.5);thump(y,{t:.02,f:200,to:110,d:.02,g:.4});return y},
 dive(){let y=NEW(.6);sTone(y,{f:s=>1500-1700*s,E:s=>.32*hump(s,.12,.36)});swish(y,{a:.28,b:.2,lo:300,hi:1800,g:.9});return y},
 puffup(){let y=NEW(1);air(y,{q:1.6,f:s=>420+1500*s,E:s=>.7*hump(s,.8,.12)*(.7+.3*SIN(TAU*11*s))});sTone(y,{f:s=>260+360*s*s,E:s=>.45*hump(s,.8,.1),vib:[7,.03],w:'tri'});some(6,.1,.8,t=>sTone(y,{t,f:R(700,1100),to:R(900,1500),gl:.03,d:.02,g:.14}));return y},
 pop(){let y=NEW(.7);air(y,{f:1500,q:.45,d:.02,g:1.4});air(y,{t:.01,ty:'lp',f:s=>1900*EXP(-s*8)+250,E:s=>.8*hump(s,.02,.45)});sTone(y,{f:230,to:62,gl:.03,d:.06,g:.9});return room(drive(y,1.8),.16,.4)},
 spit(){let y=NEW(.4);bub(y,0,260,1);air(y,{f:900,q:1.2,d:.03,g:.6});air(y,{t:.05,ty:'hp',f:3000,E:s=>.25*hump(s,.03,.26)*(.5+.5*R())});return y},
 ghost(){let y=NEW(.8);air(y,{q:5,f:s=>520+500*hump(s,.4,.35),E:s=>.8*hump(s,.3,.45)});sTone(y,{f:s=>392+120*SIN(s*7),E:s=>.3*hump(s,.3,.45),vib:[6,.02]});return room(y,.35,.9)},
 vanish(){let y=NEW(.8);[1047,1245,1480,1760].forEach((f,i)=>sTone(y,{t:i*.03,f:f*1.2,to:f*.7,gl:.2,E:s=>.22*hump(s,.05,.35)}));air(y,{q:1.5,f:s=>4200*EXP(-s*4)+500,E:s=>.6*hump(s,.05,.4)});return room(y,.3,.8)},
 petals(){let y=NEW(.6);swish(y,{a:.16,b:.32,lo:800,hi:3000,g:.7,q:1.4});fizz(y,{n:10,a:.05,b:.45,g:.2});return y},
 icehop(){let y=NEW(.35);some(5,0,.08,t=>{let f=R(2200,4600);sRing(y,{t,g:R(.3,.6),L:[[f,1,.04]]})});sTone(y,{f:s=>280+300*(1-EXP(-s*18)),a:.004,d:.04,g:.5});return y},
 book(){let y=NEW(.5);air(y,{ty:'lp',f:1300,d:.035,g:1.1});sTone(y,{f:135,to:62,gl:.03,d:.06,g:.9});air(y,{t:.03,q:.8,f:2600,E:s=>.35*hump(s,.03,.24)*R()});return room(drive(y,1.6),.14,.35)},
 glorp(){let y=NEW(.7);[0,.09,.17,.24].forEach((t,i)=>sTone(y,{t,f:R(100,150)+i*28,to:R(230,330)+i*40,gl:.05,a:.012,d:.05,g:.8-.1*i}));air(y,{ty:'lp',f:600,E:s=>.5*hump(s,.1,.4)});return room(y,.12,.3)},
 rub(){let y=NEW(.42);let b=R(620,820);sTone(y,{f:s=>b*(1+.35*hump(s,.12,.2)),E:s=>.4*hump(s,.06,.28)*(.55+.45*SIN(TAU*44*s)),w:'tri',vib:[31,.05]});air(y,{q:1.1,f:1700,E:s=>.75*hump(s,.05,.3)*(.6+.4*SIN(TAU*44*s))});return y},
 scrib(){let y=NEW(.55);for(let t=0,i=0;t<.45;i++){let L=R(.05,.085);air(y,{t,q:1.6,f:s=>(i%2?3200-9000*s:2100+9000*s),E:s=>hump(s,L*.4,L*.6)*(.5+.5*SIN(TAU*150*s))});t+=L}return y},
 charge(){let y=NEW(.95);let t=0,g=.16;while(t<.8){thump(y,{t,f:140,to:62,d:.035,g:.5+.5*t});t+=g;g=max(.07,g*.86)}air(y,{ty:'lp',f:460,E:s=>.45*hump(s,.7,.2)});return drive(y,1.5)},
 stitch(){let y=NEW(.4);for(let i=0;i<5;i++)sRing(y,{t:i*.032,g:.35,L:[[2300+i*240,1,.008]]});swish(y,{t:.1,a:.04,b:.12,lo:1500,hi:4600,g:.7});return y},
 hook(){let y=NEW(.8);for(let i=0;i<3;i++)swish(y,{t:i*.2,a:.08,b:.12,lo:420,hi:1500+i*250,g:.6+.2*i});some(12,.05,.65,t=>sRing(y,{t,g:.16,k:R(.9,1.6),L:CLANG,dk:.2}));return y},
 snort(){let y=NEW(.45);for(let t of [0,.17])air(y,{t,q:1.5,f:s=>520+300*SIN(s*20),E:s=>hump(s,.025,.12)*(.65+.35*SIN(TAU*33*s))});return drive(y,1.6)},
 whirl(){let y=NEW(.8);air(y,{q:1.2,f:s=>500+900*SIN(TAU*5.5*s)**2,E:s=>hump(s,.2,.55)});sTone(y,{f:s=>95+25*SIN(TAU*5.5*s),E:s=>.3*hump(s,.2,.5),w:'tri'});return y},
 spikes(){let y=NEW(.4);sRing(y,{g:.6,L:[[880,1,.03],[1720,.8,.03],[2950,.5,.02]]});air(y,{f:1300,q:.7,a:.004,d:.03,g:.8});sTone(y,{f:110,to:230,gl:.05,d:.04,g:.6});return drive(y,1.5)},
 /* ---- captains ---- */
 capgo(){let y=NEW(2);sRing(y,{g:.6,L:[[98,.7,.7],[147,.6,.6],[233,.7,.5],[311,.5,.42],[466,.35,.3],[740,.22,.2],[1130,.15,.12]]});thump(y,{f:120,to:44,d:.16,g:.9});air(y,{ty:'lp',f:1500,E:s=>.35*hump(s,.02,.9)});return room(drive(y,1.5),.24,1)},
 hedge(){let y=NEW(.9);air(y,{q:.9,f:s=>1800+900*SIN(s*13),E:s=>.7*hump(s,.35,.45)*(.35+.65*R())});some(10,.05,.75,t=>sRing(y,{t,g:.35,k:R(.6,1.1),L:WOODY}));for(let t=.05;t<.8;t+=.115)thump(y,{t,f:130,to:60,d:.03,g:.5});return drive(y,1.4)},
 snuff(){let y=NEW(.9);air(y,{q:.8,f:s=>1500*EXP(-s*5)+240,E:s=>hump(s,.05,.4)});sTone(y,{t:.12,f:311,to:207,gl:.25,a:.08,d:.2,g:.35,vib:[5,.02]});sTone(y,{t:.12,f:220,to:147,gl:.25,a:.08,d:.22,g:.35,vib:[4.4,.02]});return room(y,.32,1)},
 shing(){let y=NEW(.75);air(y,{ty:'hp',f:s=>2600+6000*s,E:s=>.55*hump(s,.05,.2)});sRing(y,{t:.03,g:.4,L:[[2093,1,.2],[3140,.8,.16],[4710,.5,.1],[6280,.3,.06]]});return room(y,.2,.6)},
 post(){let y=NEW(.9);swish(y,{a:.3,b:.35,lo:350,hi:1700,g:.9});for(let i=0;i<9;i++)air(y,{t:.12+i*.07,q:.9,f:R(2400,4200),E:s=>.4*hump(s,.012,.04)});return y},
 hammer(){let y=NEW(1.2);sRing(y,{g:.65,L:[[740,1,.34],[1127,.8,.26],[1960,.6,.18],[3010,.4,.1]]});thump(y,{f:150,to:42,d:.15,g:1.1});air(y,{ty:'lp',f:s=>300+2600*EXP(-s*14),d:.12,g:.8});fizz(y,{n:10,a:.03,b:.4,g:.35});return room(drive(y,1.9),.2,.7)},
 windup(){let y=NEW(.9);for(let i=0;i<13;i++)sRing(y,{t:i*.045,g:.4+.02*i,L:[[1250+i*55,1,.009],[2500+i*80,.6,.006],[610,.6,.012]]});sTone(y,{f:s=>110+420*s,E:s=>.35*hump(s,.6,.2),w:'saw'});return room(soft(y,5500),.14,.4)},
 spot(){let y=NEW(.9);sRing(y,{g:.8,L:[[310,1,.05],[1040,.7,.04],[2210,.4,.02]]});thump(y,{f:140,to:70,d:.05,g:.6});sTone(y,{t:.04,f:120,E:s=>.22*hump(s,.04,.7),w:'sq'});air(y,{t:.04,q:3,f:5200,E:s=>.10*hump(s,.05,.6)});return room(y,.25,.8)},
 whump(){let y=NEW(.5);air(y,{ty:'lp',f:850,a:.008,d:.08,g:1});sTone(y,{f:150,to:66,gl:.05,a:.006,d:.07,g:.8});fizz(y,{n:7,a:.02,b:.25,g:.18});return y},
 roll(){let y=NEW(1.15);air(y,{ty:'lp',f:300,E:s=>hump(s,.4,.7)*(.55+.45*SIN(TAU*9*s))});some(20,.02,1,t=>air(y,{t,ty:'lp',f:R(500,1100),d:.018,g:R(.2,.5)*hump(t,.4,.7)}));return drive(y,1.7)},
 lamp(){let y=NEW(1.3);sTone(y,{f:s=>196+36*SIN(TAU*1.5*s),E:s=>.4*hump(s,.3,.9),w:'saw'});sTone(y,{f:s=>294+54*SIN(TAU*1.5*s),E:s=>.3*hump(s,.3,.9),w:'saw'});air(y,{q:4,f:s=>1800+900*SIN(TAU*1.5*s),E:s=>.5*hump(s,.3,.9)});return room(soft(y,2800),.2,.6)},
 erase(){let y=NEW(.7);air(y,{q:.8,f:s=>900+2600*hump(s,.25,.35),E:s=>hump(s,.16,.42)*(.65+.35*SIN(TAU*36*s))});sTone(y,{f:s=>520+240*hump(s,.25,.3),E:s=>.22*hump(s,.15,.4)*(.5+.5*SIN(TAU*36*s)),w:'tri'});return room(y,.12,.4)},
 /* ---- places ---- */
 boulder(){let y=NEW(1.6);air(y,{ty:'lp',f:260,E:s=>1.1*hump(s,.15,1.35)*(.5+.5*SIN(TAU*7.5*s)**2)});some(18,.02,1.3,t=>sRing(y,{t,g:R(.12,.4),k:R(.4,.9),L:STONE}));thump(y,{f:105,to:42,d:.16,g:1});return room(drive(y,1.9),.14,.5)},
 gate(){let y=NEW(1.2);air(y,{ty:'lp',f:700,E:s=>.8*hump(s,.12,.62)*(.55+.45*SIN(TAU*24*s+SIN(s*31)))});some(12,.03,.7,t=>sRing(y,{t,g:.2,k:R(.6,1.1),L:STONE}));thump(y,{t:.72,f:120,to:46,d:.11,g:1.1});sRing(y,{t:.72,g:.35,L:STONE});return room(drive(y,1.6),.18,.6)},
 plate(){let y=NEW(.45);sRing(y,{g:.8,L:STONE,dk:1.5});thump(y,{f:150,to:74,d:.05,g:.8});sRing(y,{t:.09,g:.35,det:.002,L:[[784,1,.12],[1568,.4,.07]]});return room(y,.16,.4)},
 chain(){let y=NEW(.75);some(11,0,.45,t=>sRing(y,{t,g:R(.25,.6),k:R(1,1.9),L:CLANG,dk:.3}));thump(y,{f:150,to:70,d:.05,g:.5});return room(y,.14,.4)},
 stake(){let y=NEW(.35);sRing(y,{g:1,L:WOODY,k:.85,dk:1.2});thump(y,{f:140,to:66,d:.05,g:.8});return y},
 dial(){let y=NEW(.5);for(let i=0;i<5;i++)sRing(y,{t:i*.03,g:.35,L:STONE,k:1.2});sRing(y,{t:.16,g:.8,L:STONE,dk:1.5});thump(y,{t:.16,f:150,to:80,d:.04,g:.6});return room(y,.14,.35)},
 /* ---- feet ---- */
 stGrass(){let y=NEW(.13);air(y,{q:.8,f:R(1500,2300),E:s=>.7*hump(s,.02,.07)*(.4+.6*R())});air(y,{ty:'lp',f:420,d:.018,g:.7});return y},
 stSoil(){let y=NEW(.12);air(y,{ty:'lp',f:600,d:.02,g:.9});sTone(y,{f:120,to:74,gl:.02,d:.022,g:.6});return y},
 stStone(){let y=NEW(.12);sRing(y,{g:.5,L:STONE,k:R(.9,1.2)});air(y,{f:1500,q:.8,d:.008,g:.6});sTone(y,{f:130,to:80,gl:.02,d:.02,g:.5});return y},
 stWood(){let y=NEW(.12);sRing(y,{g:.9,L:WOODY,k:R(.95,1.3)});air(y,{f:1600,d:.005,g:.4});return y},
 stSnow(){let y=NEW(.18);air(y,{q:.9,f:R(1900,2600),E:s=>hump(s,.03,.1)*PW(R(),2)*2});air(y,{ty:'lp',f:480,d:.03,g:.5});return y},
 stWet(){let y=NEW(.24);air(y,{q:.7,f:s=>1700*EXP(-s*12)+500,E:s=>.8*hump(s,.015,.13)});bub(y,.04,R(480,800),.4);return y},
 stMetal(){let y=NEW(.18);sRing(y,{g:.6,L:CLANG,k:R(1.2,1.5),dk:.16});air(y,{f:1900,d:.006,g:.5});return y},
 stSlide(){let y=NEW(.28);air(y,{q:.8,f:900,E:s=>hump(s,.08,.17)*(.6+.4*R())});return y}};
/* ---- the air of ten regions: ten seconds that loop without a seam ---- */
function amb(i){let D=10,X=1.2,y=NEW(D+X),wind=(f,q,g,sp=.21)=>{let a=R(9);air(y,{q,f:s=>f*(1+.35*SIN(TAU*sp*s+a)+.18*SIN(TAU*sp*2.7*s)),E:s=>g*(.55+.3*SIN(TAU*sp*.8*s+a)+.15*SIN(TAU*sp*2.1*s))})},bird=(t,f,g)=>{let n=2+Math.floor(R(4));for(let j=0;j<n;j++){let F=f*R(.9,1.15);sTone(y,{t:t+j*R(.09,.15),f:s=>F*(1+.22*SIN(s*70)*(s<.05?1:.4)),E:s=>g*hump(s,.02,.05)})}},T=(n,fn)=>some(n,.3,D-.6,fn);
 [()=>{wind(520,.7,.5);T(9,t=>bird(t,R(2500,3900),R(.05,.16)));T(3,t=>air(y,{t,q:6,f:4300,E:s=>.06*hump(s,.3,.6)*(.5+.5*SIN(TAU*31*s))}))},
  ()=>{wind(420,.8,.5);wind(1900,.9,.22,.33);T(4,t=>sTone(y,{t,f:R(330,392),to:300,gl:.3,E:s=>.12*hump(s,.12,.4)}));T(5,t=>sRing(y,{t,g:.12,k:R(.6,1.1),L:WOODY}));T(3,t=>bird(t,R(1900,2600),.06))},
  ()=>{wind(700,.6,.34,.4);T(70,t=>bub(y,t,R(340,1200),R(.03,.13)));T(4,t=>sTone(y,{t,f:R(150,190),E:s=>.12*hump(s,.03,.16)*(.5+.5*SIN(TAU*28*s))}))},
  ()=>{wind(430,1,.8,.16);wind(1100,2.6,.25,.23);T(3,t=>sTone(y,{t,f:s=>1500-300*s,E:s=>.05*hump(s,.1,.5)}))},
  ()=>{air(y,{ty:'lp',f:150,E:s=>1+.2*SIN(TAU*.4*s)});wind(350,.8,.4,.5);T(60,t=>air(y,{t,f:R(1400,4800),q:2,d:R(.002,.008),g:R(.1,.55)}));T(3,t=>sRing(y,{t,g:.09,L:CLANG,k:.8}))},
  ()=>{wind(300,.8,.25);for(let t=0,j=0;t<D+X-.1;t+=.5,j++)sRing(y,{t,g:j%2?.13:.19,L:[[j%2?1450:1900,1,.012],[j%2?2700:3300,.5,.007]],det:.004});T(6,t=>sRing(y,{t,g:.05,L:CLANG,k:R(.7,1.2),dk:.4}));sTone(y,{f:60,E:s=>.12,w:'tri'})},
  ()=>{wind(560,.7,.4);T(9,t=>sRing(y,{t,g:R(.02,.07),det:.002,L:[[[1047,1175,1319,1568,1760][Math.floor(R(5))],1,.5]]}));T(4,t=>bird(t,R(3300,4300),.04))},
  ()=>{wind(620,2.2,.55,.14);wind(1500,4.5,.22,.19);T(8,t=>sRing(y,{t,g:.05,L:[[R(2600,4600),1,.12]]}))},
  ()=>{sTone(y,{f:55,E:s=>.35,w:'tri'});sTone(y,{f:110.3,E:s=>.10*(1+.3*SIN(TAU*.3*s)),w:'saw'});wind(380,.9,.35);T(5,t=>air(y,{t,f:3200,q:3,E:s=>.10*hump(s,.02,.12)*(R()<.5?1:0)}))},
  ()=>{wind(480,1.4,.45,.12);T(7,t=>{let f=[523,587,784,880,1047][Math.floor(R(5))];sTone(y,{t,f,E:s=>.05*hump(s,.5,1.2),vib:[4,.004]})})}][i]();
 lowcut(y,60);let n=Math.round(D*SRT),x=Math.round(X*SRT),o=new Float32Array(n),e=0;for(let j=0;j<n;j++)o[j]=j<x?y[j]*SIN(j/x*PI/2)+y[n+j]*Math.cos(j/x*PI/2):y[j];for(let v of o)e+=v*v;e=.10/Math.sqrt(e/n);let pk=0;for(let j=0;j<n;j++){o[j]*=e;pk=max(pk,abs(o[j]))}if(pk>.85)for(let j=0;j<n;j++)o[j]*=.85/pk;return o}
/* ---- voices: a throat, a mouth and some breath ---- */
function vox(o){let {K,f0,p,M,mood,len,seed}=o;Rs(seed);let D=len*(K.ring?2.5:1)+.12,y=NEW(D),src=NEW(D),pt=t=>{let u=clamp(t/len,0,1);for(let i=1;i<M.length;i++)if(u<=M[i][0]){let [a,b]=M[i-1],[c,d]=M[i];if(K.step)return u<c?b:d;let k=(u-a)/max(.001,c-a);k=k*k*(3-2*k);return b*PW(d/b,k)}return M.at(-1)[1]},fm=f0*max(...M.map(q=>q[1])),tab=waveTab('v'+K.w+Math.round(Math.log2(fm)*6),K.w==='sine'?[1,.08]:harm(fm,h=>K.w==='sawtooth'?1/h:K.w==='square'?(h%2?1/h:.04/h):h%2?(h%4===1?1:-1)/h/h:0)),a=0,b=R(),j=0,jt=0,rr=K.rough*R(.88,1.12),n0=0;
 for(let i=0;i<src.length;i++){let t=i/SRT;if(i%180===0)jt=R(-1,1);j+=(jt-j)*.01;let F=f0*pt(t)*(1+.010*j+(K.vib?.035*SIN(TAU*5.8*t):0));a+=F/SRT;b+=F*1.007/SRT;let am=K.rough?1-.5*(K.step?(SIN(TAU*rr*t)>0?1:0):.5+.5*SIN(TAU*rr*t)):1,ns=R(-1,1);n0+=(ns-n0)*.55;src[i]=(.55*rdTab(tab,a)+.45*rdTab(tab,b))*am+n0*(K.ns*.8+.03)}
 let up=mood==='hurt'?1.25:mood==='ask'?1.18:.9;for(let [F,Q] of K.fm){let s1=0,s2=0,k=1/Q,F0=F*(.8+.2*min(2,p)),a1=0,a2=0,a3=0;for(let i=0;i<src.length;i++){if(i%24===0){let u=min(1,i/SRT/len),G=Math.tan(PI*min(SRT*.44,F0*(1+(up-1)*u)*(.82+.18*SIN(min(1,u*2.2)*PI/2)))/SRT);a1=1/(1+G*(G+k));a2=G*a1;a3=G*a2}let v3=src[i]-s2,v1=a1*s1+a2*v3,v2=s2+a2*s1+a3*v3;s1=2*v1-s1;s2=2*v2-s2;y[i]+=v1*k*1.1}}
 let dry=K.ring?1:.24;for(let i=0;i<y.length;i++){let t=i/SRT,at=min(.03,len*.2),e=t<at?SIN(t/at*PI/2)**2:t<len*.55?1:EXP(-(t-len*.55)/(len*(K.ring?.7:.13)));y[i]=(y[i]+src[i]*dry)*e}if(K.ring)sRing(y,{g:.35,L:[[f0*2.76,1,len*.5]]});return room(y,.14,.35)}
const makeInst=(i,s)=>{DV=INST[i]?0:s;return make(i,s)};
/* '@name' is an effect, '~json' a voice, '%i' the air of a region; the rest are instruments and drums */
function make2(i,s){if(i[0]==='@'){let k=i.slice(1);let h=0;for(let c of k)h=h*31+c.charCodeAt(0)|0;Rs(abs(h%99991)+s*977+1);return done(S[k](s),['boom','quake','thunder','stomp','hitH','boulder'].includes(k)?42:55)}if(i[0]==='~')return done(vox({...JSON.parse(i.slice(1)),seed:s*131+7}),80);if(i[0]==='%'){Rs(31+ +i.slice(1));return amb(+i.slice(1))}return makeInst(i,s)}
const fxNames=Object.keys(S);

return {INST,make:make2,drum0,fxNames}}
const lib=synthLib(),INST=lib.INST;
const DRUMS=new Set(['kick','skick','snare','brush','rim','hat','ohat','shake','tamb','sleigh','crash','tom','taiko','bodh','wood','wood2','tick','tock','anvil','piston','clap']);
const bank={},asked=new Set;let bankUse=0,shop=null;
const slotOf=(inst,midi)=>inst[0]==='@'||inst[0]==='~'||inst[0]==='%'?midi:DRUMS.has(inst)?clamp(midi|0,0,2):Math.round((midi-3)/5)*5+3;
function sample(ctx,inst,midi,make=true){let slot=slotOf(inst,midi),b=bank[inst+slot];if(!b){if(!make)return null;b=keep(ctx,inst,slot,lib.make(inst,slot))}b.u=++bankUse;return b}
/* ---------- notation ----------
   chords: scale degrees, M/m force the colour, ^ adds the seventh
   tunes: one token per step, ' up an octave, , down, - hold, . rest
   patterns: chord tones for arps, roots and fifths for bass, x for hits */
const SCALE={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],lyd:[0,2,4,6,7,9,11],mix:[0,2,4,5,7,9,10],phd:[0,1,4,5,7,8,10]};
const degOf=(sc,d)=>SCALE[sc][((d-1)%7+7)%7]+12*Math.floor((d-1)/7);
function chordOf(t,sc){let m=t.match(/^([b#]?)(\d)([Mmsd]?)(\^?)$/),r=degOf(sc,+m[2])+(m[1]==='b'?-1:m[1]==='#'?1:0),d=+m[2],a=[0,degOf(sc,d+2)-degOf(sc,d),degOf(sc,d+4)-degOf(sc,d)];if(m[3]==='M')a=[0,4,7];if(m[3]==='m')a=[0,3,7];if(m[3]==='s')a=[0,5,7];if(m[4])a.push(degOf(sc,d+6)-degOf(sc,d));return {r,a}}
const bars=s=>s.split('|').map(b=>b.match(/[b#]?[1-7][',]*|[-.xXoa8]/g)||[]);
const songs={};
function song(id,o){let S=songs[id]={id,k:0,sc:'maj',bpm:100,bb:4,form:'AABA',lv:1,...o};S.ch=Object.fromEntries(Object.entries(o.ch).map(([k,v])=>[k,v.split(' ')]));S.L=o.L.map(([i,t,p,v,pan=0,l=0,x={}])=>({i,t,v,pan,l,x,p:typeof p==='string'?{'*':bars(p)}:Object.fromEntries(Object.entries(p).map(([k,b])=>[k,bars(b)]))}));return S}
/* drum kits as shared patterns */
const kitFolk=(v=1)=>[['bodh','dr','x...o.x.|x..xo.x.',.5*v,0,1],['shake','dr','oxxxoxxx',.16*v,.3,0],['tamb','dr','..x...x.',.2*v,-.3,1]],
 kitBattle=(v=1)=>[['taiko','dr','X..x..x.X..x.xx.',.62*v,0,1],['snare','dr','....x.......x..o',.3*v,.05,1],['hat','dr','x.x.x.x.x.x.x.x.',.12*v,.3,1],['tom','dr','..............xx|................',.4*v,-.3,2]],
 kitRock=(v=1)=>[['kick','dr','X..x..x.X.x...x.|X..x..x.X..xx...',.62*v],['snare','dr','....X.......X...|....X.......X.oo',.46*v,.04],['hat','dr','x.x.x.x.x.x.x.x.',.16*v,.32],['ohat','dr','..............x.',.12*v,.32],['crash','dr','X...............|................|................|................',.2*v,-.3]];

/* ---------- the tunes · one short motif (up a fifth, then walking home) runs through them all ---------- */
song('home',{bpm:92,k:0,form:'AABA',ch:{A:'1 4 1 5 6 4 5 1',B:'4 5 3 6 4 5 1 1'},L:[
 ['nylon','mel',{A:'1-5-4-3-|4---6---|5-3-1-3-|2-----5,-|1-3-6-5-|4---1---|2-4-7,-2-|1-------',B:'......1-|......2-|........|......3-|......1-|......2-|........|........'},.62,-.1],
 ['flute','mel',{B:'6---1\'---|7-5-2---|5---7-5-|6-----3-|4-6-1\'-6-|5-7-2\'-7-|1\'---5---|3-------'},.4,.15,0,{o:1}],
 ['harp','arp','1.3.5.3.|1.5.3.5.',.3,.3],['bass','bass','1---5-1-|1---5---',.5],['pad','pad','x-------',.2,-.2],['shake','dr','o.x.o.x.',.12,.3],['skick','dr','x...x...',.22]]});
song('studio',{bpm:82,k:5,form:'ABAB',ch:{A:'1^ 6^ 2^ 5^ 1^ 6^ 2^ 5^',B:'4^ 3^ 2^ 1^ 4^ 3^ 2^ 5^'},L:[
 ['epiano','stab','x--x..x-|x--x....',.34,-.12],['celesta','mel',{A:'..5-3-5-|6---3---|..4-6-1\'-|5------.|..3\'-1\'-5-|6-5-3---|4---2-4-|5-----..',B:'1\'---6-4-|7---5-3-|6---4-2-|3-5-7---|........|..5-3-2-|4---6---|5-----..'},.34,.2,0,{o:0}],
 ['bass','bass','1-..5-1.|1-..5.a.',.52],['skick','dr','x.....x.x.......|x.....x.x..x....',.42],['brush','dr','....x.......x..o',.26,.05],['hat','dr','x.xox.xox.xox.xo',.07,.3],['pad','pad','x-------',.13,.1]]});
song('meadow',{bpm:110,k:0,form:'AABA',ch:{A:'1 5 6 4 1 4 5 1',B:'4 5 3 6 2 5 1 5'},L:[
 ['flute','mel',{A:"1-5-4-3-|2---7,-2-|3-1'-7-5-|6---4---|3-5-1'-5-|6-4-2-1-|7,-1-2-4-|3---..5-",B:"6-6-1'-6-|7-5-2-5-|5-3-7-5-|6---3---|4-6-1'-6-|5-7-2'-7-|1'---5-3-|2---5,---"},.44,.12,0,{o:1}],
 ['mbox','mel',{B:"6-6-1'-6-|7-5-2-5-|5-3-7-5-|6---3---|4-6-1'-6-|5-7-2'-7-|1'---5-3-|2---5,---"},.24,-.3,0,{o:1}],
 ['pizz','arp','1.3.5.3.|1.5.3.5.',.42,-.25],['nylon','stab','..x...x.|..x..xx.',.24,.3],['bass','bass','1---5---|1---5-a-',.52],['strings','pad','x-------',.17,-.1],['bell','mel',{A:'1-------|........|........|........|5,-------|........|........|........',B:'........'},.2,.35,0,{o:1}],['shake','dr','o.x.o.x.',.13,.3],
 ...kitFolk(),['brass','stab','x..x..x.|x..x....',.16,.2,2,{o:-1}]]});
song('hollow',{bb:3,bpm:96,k:2,sc:'dor',bt:3,form:'AABA',ch:{A:'1 4 1 7 1 4 5 1',B:'3 7 1 4 3 7 5 5'},L:[
 ['clar','mel',{A:"1-3-5-|6---5-|4-3-1-|7,-----|1-3-5-|1'---6-|7-5-2-|1-----",B:"5---3-|4---2-|4-3-1-|6,---1-|3-5-1'-|7-4-2-|5---7-|5-----"},.44,.1],
 ['harp','arp','135351|351531',.34,-.25,0,{o:-1}],['pizz','bass','1...5.|1...5.',.5],['strings','pad','x-----',.17,0,0,{o:-1}],['wood','dr','x..o..|..x..o',.2,.35],['wood2','dr','..o..x|o..x..',.16,-.35],['celesta','arp','..5...|....4.',.16,.4,0,{o:1}],
 ['bodh','dr','x..x.x',.46,0,1],['stac','stab','x.xx.x',.2,-.1,1,{o:-1}],['taiko','dr','X....x',.5,0,2]]});
song('wetland',{bpm:84,k:5,sc:'lyd',form:'AABA',ch:{A:'1 2 1 6 6 3 2 1',B:'6 3 2 1 6 3 2 5'},L:[
 ['flute','mel',{A:"5---3-5-|6---4-2-|5---7-1'-|6-----..|1'-6-3-1-|5---3---|4---6-2-|1-------",B:"3'---1'-6-|7---5-3-|6-4-2-4-|5-------|1'-3'-1'-6-|7-5-3-5-|6---4---|2---5---"},.4,.1,0,{o:1}],
 ['marimba','arp','1.3.5.4.3.5.4.3.|1.5.3.5.4.3.5.3.',.36,-.28],['glass','arp','....5.......4...|........6.......',.24,.36,0,{o:1}],['pad','pad','x-------',.24],['bass','bass','1-----5-|1---5---',.48],['shake','dr','o...x...|o...x.o.',.1,.3],
 ['skick','dr','x.....x.....x...',.4,0,1],['rim','dr','....x.......x...',.2,.2,1],['stac','stab','x...x.x.',.16,-.2,1],['tom','dr','x..x..x.....x.x.',.4,0,2]]});
song('hanging',{bb:2,bpm:118,k:2,sc:'mix',bt:3,form:'AABA',ch:{A:'1 7 4 1 1 7 4 5',B:'4 1 6 5 4 1 7 1'},L:[
 ['fiddle','mel',{A:"1-35-3|4-24-2|6-46-4|5--3--|1-35-1'|7-42-4|6-46-1'|5--7--",B:"1'--6-4|5--3-5|6-1'3'-1'|2'--7--|1'-64-6|5-31-3|2-47-4|1-----"},.38,.12,0,{o:1}],
 ['flute','mel',{A:'......|......|......|......|......|......|......|......',B:"4'--1'--|3'--1'--|3'--1'--|2'--5'--|4'--1'--|3'--1'--|2'--7--|1'-----"},.24,-.3,0,{o:0}],
 ['steel','stab','x-xx-x|x-xx.x',.28,-.25],['bass','bass','1--5--|1--5-a',.5],['pad','pad','x-----',.15],['bodh','dr','x.ox.o|x.oxxo',.32],['tamb','dr','..x..x',.13,.35,1],['snare','dr','x.xx.xx.xxxx|x.xx.xxxxx.x',.16,.05,1],['taiko','dr','X..x..',.5,0,2]]});
song('furnace',{bpm:106,k:4,sc:'phd',form:'AABA',ch:{A:'1 1 2 1 1 7 2 1',B:'4 1 2 1 4 1 7 1'},L:[
 ['brass','mel',{A:"1---2-3-|5---4-3-|4-2-6,-2-|1-------|1-3-5-6-|7---6-4-|6-4-3-2-|1-------",B:"........|........|........|........|1'---6-4-|5---3-5-|4-2-7,-2-|1-------"},.46,.1],
 ['clar','mel',{B:"4-6-1'-6-|5-3-1-3-|6-4-2-4-|3---1---|........|........|........|........"},.42,-.2,0,{o:0}],
 ['stac','bass','1.1.1.1.|1.1.5.a.',.42,-.1,0,{o:1}],['bass','bass','1---1---',.5],['strings','pad','x-------',.18,.1,0,{o:-1}],['anvil','dr','....x...|....x.x.',.17,.35],['taiko','dr','x.....x.|x..x..x.',.4],
 ...kitBattle(.8),['chug','bass','1.111.11',.3,.2,2,{o:0}]]});
song('clockwork',{bpm:120,k:7,sc:'min',form:'AABA',ch:{A:'1 1 6 5M 1 1 4 5M',B:'6 7 3 1 4 1 5M 5M'},L:[
 ['toy','mel',{A:"1.3.5.3.|1'.5.3.5.|6.3.1.3.|#7,.2.5.2.|1.3.5.1'.|7.5.3.5.|6.4.1.4.|5-#7,-2-5-",B:"6---1'-6-|7---2'-7-|5-3-5-7-|5---3-1-|4-6-1'-6-|5-3-1-3-|2-5-#7-5-|2'---#7---"},.46,.1,0,{o:1}],
 ['clar','mel',{A:'........|........|........|........|5-------|3-------|4-------|2-------',B:'1-------|2-------|3-------|1-------|6,-------|5,-------|5,-------|2-------'},.26,-.25],
 ['pizz','arp','1.5.3.5.1.5.3.5.|1.5.3.5.1.3.5.4.',.36,-.2,0,{o:-1}],['bass','bass','1...5...|1...5.a.',.5],['tick','dr','x...x...x...x...',.2,.4],['tock','dr','..x...x...x...x.',.18,-.4],['piston','dr','........x.......|........x...x...',.16,.2],
 ['kick','dr','x...x...x...x...',.42,0,1],['snare','dr','....x.......x...',.26,0,1],['hat','dr','..x...x...x...x.',.11,.3,1],['stac','bass','1.1.1.1.1.1.1.1.',.24,0,2,{o:1}]]});
song('petal',{bb:3,bpm:158,k:10,bt:3,form:'AABA',ch:{A:'1 6 2 5 1 6 5 1',B:'4 1 5 1 4 1 2M 5'},L:[
 ['reed','mel',{A:"5-3-1-|3---1'-|6-4-2-|5-----|3-5-1'-|3'---1'-|2'-7-5-|1'-----",B:"6-1'-4'-|3'---1'-|2'-7-5-|1'---5-|6-1'-6-|5-3-5-|2-#4-6-|5-----"},.4,.12],
 ['clar','mel',{A:'3-----|1-----|4-----|2-----|5-----|3-----|4-----|3-----',B:'4-----|5-----|4-----|3-----|4-----|3-----|6-----|7-----'},.22,-.25],
 ['bass','bass','1.....|5.....',.56],['pizz','stab','..x.x.',.34,-.2],['celesta','arp','..5.4.|......',.16,.4,0,{o:1}],['tamb','dr','..x.x.',.13,.3],['skick','dr','x.....',.32],
 ['snare','dr','..x.x.|..x.xx',.22,.05,1],['kick','dr','x.....',.4,0,1],['brass','stab','x.....',.2,.2,1,{o:-1}],['tom','dr','....xx',.34,-.2,2]]});
song('winter',{bpm:76,k:4,sc:'min',form:'AABA',ch:{A:'1 6 3 7 1 6 4 5M',B:'6 7 1 1 6 7 3 5M'},L:[
 ['celesta','mel',{A:"1'---7-5-|6---3---|5-7-3'-2'-|2'---7---|1'---7-5-|1'-6-3---|4-6-1'-6-|5---#7---",B:"3'---1'-6-|2'---7-4-|5-1'-3'-1'-|5'-------|6-1'-3'-1'-|7-2'-4'-2'-|3'---7-5-|2'-#7-5---"},.46,.1],
 ['harp','arp','1.3.5.4.|1.5.3.4.',.3,-.25,0,{o:-1}],['strings','pad','x-------',.24],['choir','pad',{A:'........',B:'x-------'},.18,.1],['bass','bass','1-------|1---5---',.42],['sleigh','dr','x...x...|x...x.x.',.09,.35],
 ['taiko','dr','x.....x.|x.....xx',.4,0,1],['stac','arp','1.1.3.3.5.5.3.3.',.2,-.1,1],['snare','dr','....x...',.16,0,1],['tom','dr','x..x..x.',.36,0,2]]});
song('unfinished',{bpm:92,k:11,sc:'min',form:'AABA',ch:{A:'1^ 6^ 3^ 7 1^ 6^ 3^ 7',B:'4^ 1^ 6^ 5 4^ 1^ 6^ 5'},L:[
 ['lead','mel',{A:"5-----3-|1---3---|5---7---|4-----..|5-----1'-|1'---6---|3-5-7-5-|2------.",B:"1'---6-4-|5---3---|1'-7-6-5-|2-------|6-1'-4'-1'-|3'---1'-5-|6---3-1-|2---5---"},.32,.1],
 ['epiano','stab','x---..x-|..x---x-',.34,-.15],['pad','pad','x-------',.26,.1],['sbass','bass','1--.1.5.|1--.1.a.',.44],['skick','dr','x.....x...x.....|x.....x.......x.',.46],['brush','dr','....x.......x...|....x.......x.oo',.24],['hat','dr','x.x.x.x.x.xox.x.',.07,.3],['glass','arp','......5.|....6...',.14,.42,0,{o:1}],
 ['kick','dr','x...x...x...x...',.4,0,1],['snare','dr','....x.......x...',.3,0,1],['sbass','arp','1.1.1.1.1.1.1.1.',.18,.25,1,{o:-1}],['hat','dr','xxxxxxxxxxxxxxxx',.08,-.3,2]]});
song('edge',{bpm:72,k:0,form:'ABAB',ch:{A:'1 5 6 4 1 3 4 5',B:'6 3 4 1 6 3 2 5'},L:[
 ['mbox','mel',{A:"1---5---|4-3-2---|3---1'---|6---4---|5---3-1-|5---7---|1'---6-4-|2-------",B:"1'---3'---|7---5---|6-1'-6-4-|5-------|3'---1'---|7-5-3-5-|4-6-2---|5-------"},.5,.08],
 ['choir','pad','x-------',.24],['harp','arp','1...3...5...3...|1...5...4...3...',.26,-.25],['strings','pad',{A:'........',B:'x-------'},.18,.1,0,{o:0}],['bass','bass','1-------',.42],['celesta','arp','......6.|....5...',.12,.4,0,{o:1}],
 ['taiko','dr','x.x.....|x.x...x.',.42,0,1],['pizz','arp','1.3.5.3.',.3,.2,1],['tom','dr','x.x.x.x.',.32,-.2,2],['stac','stab','x.x.x.x.',.18,0,2]]});
/* ---------- the Ring and the giants ---------- */
song('ring',{bpm:138,k:9,sc:'min',form:'AABA',ch:{A:'1 1 6 7 1 1 6 5M',B:'6 7 1 1 6 7 5M 5M'},L:[
 ['pow','stab5','x-.xx-x-|x-.xx.x-',.4,-.28],['gtr','mel',{A:"1'---7-5-|3-4-5---|6---5-3-|4-2-7,---|1'---7-5-|3'---2'-1'-|1'-6-3-6-|5---#7---",B:"3'---1'-6-|4'-2'-7---|5'---3'-1'-|5---7-1'-|3'-1'-6-1'-|2'---4'-2'-|7-5-2-5-|#7---2'---"},.36,.18],['sbass','bass','1.1.1.1.|1.1.1.5.',.5],...kitRock(),['chug','bass','1111111111111111',.2,.3,1,{o:0}],['organ','pad','x-------',.13,.1,1],['tom','dr','..............xx|............xxxx',.36,-.2,1]]});
song('colossus',{bpm:88,k:2,sc:'min',form:'AABA',ch:{A:'1 7 6 5M 1 7 4 1',B:'6 3 7 1 6 3 4 5M'},L:[
 ['choir','mel',{A:"1---5---|4---2---|3---1-6,-|5,---#7,---|1---5-1'-|7---4---|6-4-1-4-|1-------",B:"1'-------|7---5---|2'---7-4-|5-------|3'---1'---|7-5-3---|6---4---|5---#7---"},.42,.05],['strings','pad','x-------',.24,-.1,0,{o:-1}],['taiko','dr','X.....x.X..x..x.|X.....x.X.x.x.xx',.62],['stac','arp','1.1.3.1.5.1.3.1.',.24,-.2,0,{o:-1}],['bass','bass','1-------|1---5---',.5],['brass','mel',{A:'........|........|........|........|1---5---|4---2---|1---4---|5-------',B:'1---6,---|5,---3---|2---4---|1---5---|1---3---|3---5---|4---1---|2---5---'},.32,.2,1,{o:-1}],['anvil','dr','........x.......',.12,.35,1],['snare','dr','x..x..x.x..x..xx',.2,.05,1],['tom','dr','..x...x...x.x.x.',.4,-.25,2]]});
/* ---------- guardians ---------- */
song('copper',{bpm:126,k:2,sc:'min',form:'AABA',ch:{A:'1 1 4 1 6 4 5M 1',B:'6 7 1 1 6 7 5M 5M'},L:[
 ['brass','mel',{A:"1-5-4-3-|1---5,-1-|6-4-1-4-|3---1---|3'-1'-6-1'-|1'-6-4---|5-#7-2'-#7-|1'-------",B:"6-1'-3'-1'-|2'---7-4-|5-3-1-3-|5-------|1'---6-3-|4---7-2'-|5-#7-2'-5-|#7---5---"},.46,.08],['bell','arp','1.......|........',.5,-.3,0,{o:0}],['stac','bass','1.1.5.1.|1.1.5.a.',.42,-.1,0,{o:1}],['bass','bass','1.1.1.1.',.44],['strings','pad','x-------',.18],...kitBattle().map(l=>(l=[...l],l[5]=0,l)),['bell','arp','5...4...|3...4...',.26,.35,2,{o:1}],['chug','bass','1.1.1.11',.28,.2,2,{o:0}]]});
song('bramble',{bb:2,bpm:136,k:2,sc:'min',bt:3,form:'AABA',ch:{A:'1 1 6 7 1 1 4 5M',B:'6 3 7 1 4 1 5M 5M'},L:[
 ['stac','arp','131535|131535',.4,-.2,0,{o:-1}],['brass','mel',{A:"1'-51'-5|3'-1'5--|6-1'3'-1'|2'-74--|1'-51'-3'|5'-3'1'--|4'-1'6-1'|5--#7--",B:"3'--1'--|7-57-3'|2'--7--|1'--5--|6-1'4'-1'|3'-1'5--|2'-#75-#7|2'-----"},.44,.1],['clar','mel',{B:"1--6,--|5,--7,--|4--2--|3--1--|4--6--|5--1--|5--2--|5-----"},.26,-.3],['bass','bass','1--1-5|1--1-a',.52],['taiko','dr','X.xX.x|X.xXxx',.56],['snare','dr','..x..x|..xx.x',.22,.05],['wood','dr','x.xx.x',.16,.35],['strings','pad','x-----',.18],['tom','dr','xxx...|...xxx',.36,-.2,2],['pow','stab5','x--x--',.22,.25,2]]});
song('diver',{bpm:112,k:5,sc:'min',form:'AABA',ch:{A:'1 1 6 6 4 4 5M 5M',B:'3 7 6 1 3 7 4 5M'},L:[
 ['choir','mel',{A:"5-----1'-|7-5-3---|6-----3-|1'---6---|4-6-1'-6-|4'---1'---|#7---5-2-|5-------",B:"5-7-3'---|2'---7---|1'-6-3---|5---3-1-|7-3'-5'---|4'---2'---|6-4-1---|#7-------"},.42,.05],['sbass','bass','1.1.5.1.1.1.5.1.|1.1.5.1.1.5.1.a.',.46],['glass','arp','5.......|....6...',.34,.38,0,{o:1}],['marimba','arp','1.5.3.5.4.5.3.5.',.28,-.3],['pad','pad','x-------',.24],['kick','dr','x...x...x...x...',.5],['rim','dr','....x.......x..x',.24,.2],['hat','dr','..x...x...x...x.',.12,.3],['taiko','dr','x..x..x.....x.x.',.42,-.1,2],['stac','stab','x.x.x.x.',.2,-.2,2]]});
song('kitem',{bb:2,bpm:142,k:9,sc:'min',bt:3,form:'AABA',ch:{A:'1 7 6 5M 1 7 4 5M',B:'6 7 3 1 6 7 1 1'},L:[
 ['fiddle','mel',{A:"5-1'3'-1'|7-2'4'-2'|6-1'3'-1'|#7-52'--|3'-5'3'-1'|4'-2'7--|6-41'-6|#7--5--",B:"1'--6-3|2'--7-4|3'--7-5|1'--5--|6-1'3'--|7-2'4'--|5'-3'1'-3'|1'-----"},.42,.1,0,{o:0}],['strings','arp','135135',.2,-.25],['stac','stab','x.xx.x',.3,-.1,0,{o:-1}],['bass','bass','1--5--|1--5-a',.52],['bodh','dr','X.xX.x|X.xXxx',.5],['tamb','dr','..x..x',.16,.35],['snare','dr','xxxx.x|xxx.xx',.18,.05],['flute','mel',{A:"3'-----|2'-----|1'-----|2'-----|5'-----|4'-----|4'-----|2'-----",B:"3'-----|4'-----|5'-----|3'-----|3'-----|4'-----|5'-----|5'-----"},.2,-.35,2],['taiko','dr','X..x.x',.5,0,2]]});
song('king',{bpm:140,k:4,sc:'phd',form:'AABA',ch:{A:'1 1 2 1 1 7 2 1',B:'4 1 2 1 7 2 1 1'},L:[
 ['chug','bass','1.1.11.11.1.11.1',.4,-.28,0,{o:0}],['pow','stab5','x-------|x---x---',.3,.28],['brass','mel',{A:"1-1-2-3-|5-4-3-2-|6-4-2-4-|3---1---|1'-1'-7-6-|7-4-2---|6-5-4-2-|1-------",B:"4-6-1'---|5-3-1---|6-4-2-4-|1-3-5---|7-2'-4'-2'-|6-4-2'---|1'-5-3-2-|1-------"},.48,.05],['sbass','bass','1.1.1.1.',.46],['anvil','dr','....x.......x...|....x.......x.x.',.2,.32],...kitRock(.95).slice(0,3),['taiko','dr','X.......x...x...',.44],['choir','pad','x-------',.18,0,2],['gtr','mel',{A:"1'-1'-2'-3'-|5'-4'-3'-2'-|6-4-2-4-|3'---1'---|1'-1'-7-6-|7-4-2---|6-5-4-2-|1'-------",B:'........|........|........|........|........|........|........|........'},.26,-.15,2]]});
song('foreman',{bpm:132,k:7,sc:'min',form:'AABA',ch:{A:'1 1 1 5M 6 6 4 5M',B:'6 7 1 3 6 7 5M 5M'},L:[
 ['sbass','bass','1.111.1.1.115.1.',.5],['toy','mel',{A:"1.1.3.1.|5.3.1.3.|1.1.3.5.|#7,-2-5---|6.6.1'.6.|3'-1'-6---|4-6-1'-4'-|#7---2'---",B:"3'---1'-6-|4'---2'-7-|5'-3'-1'-5-|7---5---|1'-6-3-6-|2'-7-4-7-|5-#7-2'-#7-|5'-------"},.42,.15,0,{o:0}],['brass','stab','x..x..x.|x..x..xx',.22,-.15,0,{o:-1}],['tick','dr','x.x.x.x.x.x.x.x.',.2,.4],['tock','dr','.x...x...x...x..',.15,-.4],['piston','dr','....x.......x...',.36,.1],['kick','dr','x...x...x...x...|x...x...x..xx...',.58],['anvil','dr','..........x.....',.14,.3],['strings','pad','x-------',.16],['chug','bass','1111111111111111',.26,-.3,2,{o:0}],['snare','dr','....x.......x.xx',.32,0,2]]});
song('fold',{bb:3,bpm:184,k:10,sc:'min',bt:3,form:'AABA',ch:{A:'1 1 4 1 5M 1 5M 1',B:'6 3 4 1 6 3 5M 5M'},L:[
 ['reed','mel',{A:"1'-5-3-|5---1'-|6-4-1-|3---5-|#7-2'-5-|3'---1'-|2'-#7-5-|1'-----",B:"1'-6-3-|5---7-|6-4-1-|5-3-1-|3'-1'-6-|7---5-|#7-5-2-|5-----"},.42,.12],['fiddle','mel',{A:'......|......|......|......|......|......|......|......',B:"3'-----|3'-----|4'-----|3'-----|1'-----|3'-----|2'-----|#7-----"},.26,-.25],['bass','bass','1.....|5.....',.58],['pizz','stab','..x.x.',.4,-.2],['kick','dr','x.....',.46],['snare','dr','..x.x.|..x.xx',.24,.05],['tamb','dr','..x.x.',.16,.35],['toy','arp','1.3.5.|5.3.1.',.2,.4,0,{o:1}],['brass','stab','x.....',.24,.1,2,{o:-1}],['taiko','dr','X.....|X...xx',.46,0,2]]});
song('foliom',{bpm:118,k:4,sc:'min',form:'AABA',ch:{A:'1 4 7 3 6 2 5M 1',B:'1 5M 1 5M 4 1 5M 1'},L:[
 ['harpsi','arp','1353135351353135|5313531353135313',.3,-.2],['organ','mel',{A:"1'-5-1'-3'-|4'---1'---|2'-7-2'-4'-|3'---7---|1'-6-1'-3'-|2'---6-4-|5-#7-2'-#7-|1'-------",B:"5'---3'-1'-|2'-#7-5---|3'-1'-5-1'-|2'---#7---|1'-4'-6-4-|5-1'-3'---|2'-#7-5-#7-|1'-------"},.38,.12],['choir','pad','x-------',.2],['bass','bass','1---5-1-|1---5-a-',.5],['stac','stab','x.x.x.x.',.22,.1,0,{o:-1}],['taiko','dr','X..x..x.X.....x.',.5],['snare','dr','....x.......x...',.24],['sleigh','dr','x.x.x.x.',.07,.35],['harpsi','arp','6.5.4.3.',.2,.3,2,{o:1}],['tom','dr','..x..x..x.x.x.x.',.34,-.2,2]]});
song('dupe',{bpm:126,k:11,sc:'min',form:'AABA',ch:{A:'1 6 3 7 1 6 4 5M',B:'6 7 1 3 6 7 5M 5M'},L:[
 ['lead','mel',{A:"1-5-4-3-|1'---6---|7-5-3-5-|4---2---|1'-5-4-3-|6-1'-3'---|4'-1'-6-4-|5---#7---",B:"1'---3'-1'-|2'---4'-2'-|3'-1'-5---|7---5---|6-1'-6-3-|7-2'-7-4-|#7---2'---|5'-------"},.38,.15],['lead','mel',{A:"....1-5-|4-3-1'---|5---7-5-|4-2-4---|3---1'-5-|4-3-6-1'-|4'---6-1'-|5-2-5---",B:'........'},.16,-.45],['sbass','arp','1.1.1.1.1.1.1.1.',.42,0,0,{o:-2}],['epiano','stab','..x...x.',.24,-.2],['pad','pad','x-------',.26],['kick','dr','x...x...x...x...',.6],['snare','dr','....x.......x...',.34],['clap','dr','....x.......x...',.18,.1],['hat','dr','..x...x...x...x.',.15,.3],['glass','arp','5.4.3.4.5.4.3.4.',.18,.35,2,{o:1}],['gtr','mel',{A:"1-5-4-3-|1'---6---|7-5-3-5-|4---2---|1'-5-4-3-|6-1'-3'---|4'-1'-6-4-|5---#7---",B:'........'},.22,-.1,2]]});
song('firstline',{bpm:122,k:0,sc:'min',scB:'maj',form:'AAB',ch:{A:'1 6 4 5M 1 3 4 5M',B:'1 5 6 4 1 5 4 1'},L:[
 ['toy','mel',{A:"1-5-4-3-|1'---6-3-|4-6-1'-6-|5---2---|1-5-4-3-|5-7-3'---|1'-6-4---|#7-2'-5'---",B:"1-5-4-3-|2---7,-2-|3-1'-7-5-|6---1'---|5---3'-1'-|2'---7-5-|6-1'-4'-1'-|1'-------"},.44,.1,0,{o:1}],['strings','mel',{A:"1-5-4-3-|1'---6-3-|4-6-1'-6-|5---2---|1-5-4-3-|5-7-3'---|1'-6-4---|#7-2'-5'---",B:"1-5-4-3-|2---7,-2-|3-1'-7-5-|6---1'---|5---3'-1'-|2'---7-5-|6-1'-4'-1'-|1'-------"},.34,-.1],['pow','stab5','x---x---|x---x.x.',.24,-.28],['choir','pad','x-------',.24],['bass','bass','1.1.1.1.|1.1.5.5.',.5],...kitRock(.85),['taiko','dr','X.....x.X...x...',.4],['gtr','mel',{A:'........',B:"3---5---|5---2---|1'---3---|4---6---|3'---5---|5---2'---|4'---6---|5'-------"},.24,.25,2],['harp','arp','1.3.5.4.3.5.4.3.',.2,.35]]});
const regionSong=['meadow','hollow','wetland','hanging','furnace','clockwork','petal','winter','unfinished','edge'],guardSong={copper:'copper',bramble:'bramble',diver:'diver',kite:'kitem',king:'king',foreman:'foreman',fold:'fold',folio:'foliom',globe:'foliom',dupe:'dupe',first:'firstline'};
for(let [k,v] of Object.entries({bramble:0.89,clockwork:1.05,colossus:1.14,copper:1.04,diver:1.23,dupe:1.51,edge:1.22,firstline:1.08,fold:1.53,foliom:1.29,foreman:1.55,furnace:0.88,hanging:0.94,hollow:1.07,home:0.89,king:1.10,kitem:1.04,meadow:0.95,petal:1.23,ring:1.29,studio:1.02,unfinished:1.20,wetland:0.91,winter:1.06}))songs[k].gn=v;

