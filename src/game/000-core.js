;(()=>{
"use strict";
const AUDIO={"theme": "data:audio/mpeg;base64,{{music-theme.mp3}}"};
const $=id=>document.getElementById(id),cv=$('view'),ink=$('ink'),ui=$('ui'),dlg=$('dialog'),ctx=ink.getContext('2d',{willReadFrequently:true}),fx=$('fx');
let W=0,H=0,dpr=1,mode='title',clock=0,last=0,tick=0,toastT=0,world=null,sc,cam,renderer,ed=null,run=null,home=null,focusPage=null,modalBack=null,paused=false,menuPage=0;
const HY=(a,b=0,c=0)=>Math.sqrt(a*a+b*b+c*c);
const PI=Math.PI,TAU=PI*2, sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min,clamp=(v,l,h)=>max(l,min(h,v)),rnd=(n=1)=>Math.random()*n,round=Math.round,V=(...a)=>new T.Vector3(...a),Q=(...a)=>new T.Quaternion(...a),C=c=>new T.Color(c),copy=o=>JSON.parse(JSON.stringify(o)),mix=(a,b,t)=>a+(b-a)*t,deg=d=>PI*d/180,one=a=>a[Math.floor(rnd(a.length))],uid=()=>Math.random().toString(36).slice(2,11),set=(o,v)=>(Object.assign(o,v),o),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),pct=(n,d)=>clamp(100*n/d,0,100)+'%';
function seed(n){return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}}
const paths={
bone:'M7.5 9.500a2.6 2.6 0 1 1 2-3.600l5 5a2.600 2.600 0 1 1 3 4 2.600 2.600 0 1 1-4-1l-5-5a2.600 2.600 0 0 1-1 .6',
up:'M12 20V4m-7 7 7-7 7 7',link:'M9 15l6-6M8 11l-3 3a4 4 0 0 0 6 6l3-3m2-4 3-3a4 4 0 0 0-6-6l-3 3',
back:'M20 12H4m7 7-7-7 7-7',next:'M4 12h16m-7-7 7 7-7 7',x:'M6 6l12 12M6 18 18 6',add:'M5 12h14M12 5v14',minus:'M5 12h14',ok:'m4 12 5 5L20 6',pen:'m4 15-1 6 6-1L21 8l-5-5ZM13 6l5 5M4 15l5 5',home:'m3 11 9-8 9 8M5 10v10h5v-6h4v6h5V10',undo:'M4 9h10a6 6 0 0 1 0 12H9M9 4 4 9l5 5',redo:'M20 9H10a6 6 0 0 0 0 12h5m0-17 5 5-5 5',eye:'M2 12Q12-4 22 12 12 28 2 12Zm14 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0',move:'M3 12h18M12 3v18M6 9l-3 3 3 3m12-6 3 3-3 3M9 6l3-3 3 3M9 18l3 3 3-3',spin:'M3 12a9 5 0 1 1 6 4.7M6 9l-3 3-2-4M12 3v18',paint:'m9 15 8-12q6-3 4 2L11 16M3 21q3-2 2-5c1-5 9-3 7 2q-1 4-9 3Z',joint:'M8 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0m-7 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M7 9l3 6m7-6-3 6',layers:'m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',clone:'M8 8h13v13H8zM4 16H3V3h13v2',trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15m-8 5v5m4-5v5',flip:'M12 2v20M9 5 2 18h7ZM15 5l7 13h-7Z',save:'M4 3h12l5 5v13H4ZM8 3v6h8V3M8 21v-8h9v8',gear:'M5 6a1 1 0 0 0 1-1l3-2 3 2 3-2 3 2v2l3 2v5l-3 2v3l-4 2-2-2-3 2-3-2v-3l-3-2V9l2-1ZM16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0',music:'M8 18V6l12-3v12M8 18a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0m12-3a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0M8 10l12-3',mute:'M3 9h4l5-5v16l-5-5H3Zm13 1 6 6m0-6-6 6',sound:'M3 9h4l5-5v16l-5-5H3Zm13-1q4 4 0 8m3-11q6 7 0 14',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',map:'m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2ZM9 3v15m6-12v15',compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM17 7l-3 7-7 3 3-7Z',sword:'m7 14 10-11 4 0v4L10 17M4 12l8 8M3 21l5-5M2 20l2 2',shield:'M12 2q5 4 9 4l-1 8q-1 5-8 8-7-3-8-8L3 6q4 0 9-4ZM12 7v9',wing:'M3 19C3 9 9 4 21 4c-1 3-3 4-5 4 1 1 1 1 2 1-1 3-3 3-5 3 1 1 1 1 2 1-2 4-7 3-9 3l-3 3',swap:'M4 8h14m-4-4 4 4-4 4M20 16H6m4-4-4 4 4 4',spark:'M10 3Q9 12 2 13q7 0 8 9 1-8 8-9-7-1-8-10ZM19 2v6m-3-3h6',play:'M6 4v16l14-8Z',pause:'M8 5v14M16 5v14',heart:'M12 21 4 13C-3 6 7 0 12 7c5-7 15-1 8 6Z',dash:'M2 7h10M2 12h14M2 17h10m3-13 7 8-7 8',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.2',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',bag:'M5 8h14l2 13H3ZM9 8V6a3 3 0 0 1 6 0v2M8 13h8',star:'m12 2 3 7 7 .5-5.5 5 1 7-5.5-3.7-6 3.7 1.3-7-5.3-5L9 9Z',lock:'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3m-4 5v2',flag:'M5 22V4q4-3 8-1t8 0v11q-4 2-8 0t-8 1',gem:'M3 9l4-6h10l4 6-9 12ZM3 9h18M9 9l3 12 3-12-3-6Z',bolt:'m14 2-11 12h8l-1 8L21 9h-8Z',target:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 2v5m0 10v5M2 12h5m10 0h5',box:'m3 7 9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10',bolt2:'M8 17 3 12l5-5m8 10 5-5-5-5',file:'M4 15v6h16v-6M12 3v13m-5-5 5 5 5-5'};
function I(n,s=20){return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.95" stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true"><path d="${paths[n]||paths.spark}"/></svg>`}
const btn=(a,t='',i='',cl='btn',extra='')=>`<button class="${cl}" data-do="${a}" ${extra}>${i?I(i):''}${t}</button>`,ic=(a,i,t,cl='circle')=>btn(a,'',i,cl,`aria-label="${t}" title="${t}"`),bar=(n,d,c='#32b99b',id='')=>`<div class="bar"><i id="${id}" style="width:${pct(n,d)};background:${c}"></i></div>`,opt=(arr,val)=>arr.map((a,i)=>`<option value="${i}" ${i==val?'selected':''}>${esc(a)}</option>`).join(''),off=b=>b?'disabled':'';
function toast(s,t=2200){$('toast').textContent=s;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').textContent='',t)}
function modal(t,body,k='',back=null,locked=false){
modalBack=back;paused=true;$('toast').textContent='';resetInput();dlg.className='';dlg.innerHTML=`<article class="sheet" role="dialog" aria-modal="true"><header class="sheethead"><div class="grow"><div class="kicker">${k}</div><h2>${t}</h2></div>${locked?'':ic('close',back?'back':'x',back?'Back':'Close','btn')}</header><div class="sheetbody scroll">${body}</div></article>`;pinFoot();wantThumbs();keyFocus()}
function close(force=false){if(!force&&modalBack){const f=modalBack;modalBack=null;f();return}modalBack=null;dlg.innerHTML='';dlg.className='';paused=false;last=performance.now()}
function promptYes(t,txt,a,label,back=null){modal(t,`<p>${txt}</p><div class="row mt">${btn('close','Cancel')}${btn(a,label,'','main')}</div>`,'',back)}
let savesOK=true,storageKey='line.v1.journey',db={team:[],active:0,done:[],trials:[],pearls:24,food:3,rank:1,cxp:0,buildings:[0,0,0,0],settings:{sound:true,music:true,pen:false,quality:1,left:false,guide:true,difficulty:1},records:{},ending:false};
let needsLarge=false,brokenText='';
try{let q=localStorage.getItem(storageKey);try{let a=JSON.parse(q);if(a&&a.team){db=a;if(!a.settings||typeof a.settings!=='object')a.settings={sound:true,music:true,quality:1,guide:true,difficulty:1}}else if(a?.large)needsLarge=true}catch(e){brokenText=q}}catch(e){savesOK=false}
const hero=()=>tryOn?.h||db.team[db.active],cfg=()=>db.settings;

let usedSound=false,ac=null;
function soundStart(){usedSound=true;if(wake())applyVol()}
document.addEventListener('keydown',soundStart,{capture:true});
document.addEventListener('pointerdown',soundStart,{capture:true});
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function grp(parent,x=0,y=0,z=0){let o=new T.Group();o.position.set(x,y,z);if(parent)parent.add(o);return o}
function mesh(p,g,m,x=0,y=0,z=0){let a=new T.Mesh(g,m);a.position.set(x,y,z);if(p)p.add(a);return a}
function init(){
try{renderer=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'})}catch(e){window.BOOT?.say('This game draws in 3D, and this browser would not let it.<br>Open the file in Chrome, Samsung Internet or Safari, and make sure hardware acceleration is on.<br><button onclick="location.reload()">Try again</button>',1);return false}
renderer.setClearColor(0,0);resize();return true}
/* how much the phone can carry: size of the picture and how rich the light is. It finds its level by itself */
const easeSteps=[[1,3],[.88,3],[.88,2],[.76,2],[.76,1],[.64,1],[.84,0],[.64,0]];
const easeQ={at:0,r:1,k:1,fx:3,s:0,f:0,n:0,up:0};
function easeSet(at){let q=easeQ;q.at=clamp(at,0,easeSteps.length-1);[q.k,q.fx]=easeSteps[q.at]}
function easeTick(ms){let q=easeQ;if(ms>250||document.hidden||q.off||!cfg().quality&&q.at>5&&q.k<.65)return;q.s+=ms;if(++q.n<70)return;let a=q.s/q.n;q.s=q.n=0;let at=q.at;
 /* a smaller picture that is no faster means something else sets the pace, so keep it rich */
 if(q.was){if(a>q.was[1]*.95&&a<42){at=q.was[0];q.off=1}q.was=0}else if(a>23.5&&at<easeSteps.length-1){q.was=[at,a];at+=a>40?3:a>30?2:1;q.up=0;q.f++}else if(a<17.4&&at>0&&q.f<3&&++q.up>9){at--;q.up=0}
 if(at!==q.at){easeSet(at);db.settings.ez=q.at;resize()}}
function resize(){W=innerWidth;H=innerHeight;if(!easeQ.r0){easeQ.r0=1;let e=db.settings?.ez;if(Number.isInteger(e)&&e>0&&e<easeSteps.length)easeSet(e)}{let q=cfg().quality,d=window.devicePixelRatio||1,lens=q&&easeQ.fx,px=Math.sqrt(W*H),cap=[1.25,2.6,3.5][q],want=min(d,cap,Math.sqrt([900000,2500000,4600000][q])/px)*(q?easeQ.k:1);dpr=lens?min(d,3.5,Math.sqrt([0,4400000,7000000][q])/px):want;easeQ.r=lens?min(1,want/dpr):1}renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);ink.width=round(W*dpr);ink.height=round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);if(cam){if(cam.isPerspectiveCamera)cam.aspect=W/H;cam.updateProjectionMatrix()}}
function scene(kind,ortho=false){if(kind!=='battle')tryOn=null;ui.classList.remove('scene');peelOld(kind);clearKeys();if(ed)draftPut();for(let q of document.querySelectorAll('.pin9,#trekFade,#mvS,#gdS'))q.remove();close(true);ui.innerHTML=fx.innerHTML='';ink.style.visibility='hidden';ctx.clearRect(0,0,W,H);$('toast').textContent='';if(sc)dispose(sc);if(ed?.cache){for(let g of ed.cache.values()){g.geo.dispose();g.subs.forEach(z=>z.geo.dispose())}if(ed.weave){ed.weave.g.dispose();for(let g of Object.values(ed.weave.prox))g.dispose()}peel=0}$('refPic')?.remove();ed=run=home=world=fin=null;mode=kind;sc=new T.Scene();cam=ortho?new T.OrthographicCamera(-1,1,1,-1,.05,260):new T.PerspectiveCamera(42,W/H,.05,310);cv.style.background='linear-gradient(#61c6f0,#fff1b4)';cv.style.touchAction='none';document.body.className=kind}
function frameCamera(span,c,p){let size=span/2;set(cam,{top:size,bottom:-size,left:-size*W/H,right:size*W/H});cam.position.copy(p);cam.lookAt(c);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
const ray=new T.Raycaster();
function cast(x,y){ray.setFromCamera(new T.Vector2(x/W*2-1,1-y/H*2),cam);return ray}
function screen(v){if(cam.isPerspectiveCamera&&run){let q=v.clone().applyMatrix4(cam.matrixWorldInverse);if(q.z>-1)return {x:W*.5+q.x*W*.06,y:H*2+abs(q.z)*20,z:2}}let a=v.clone().project(cam);return {x:(1+a.x)*W*.5,y:(1-a.y)*H*.5,z:a.z}}
const unitSphere=new T.SphereGeometry(1,24,16),unitBox=new T.BoxGeometry(1,1,1),unitGem=new T.IcosahedronGeometry(1,0),lowSphere=new T.SphereGeometry(1,9,6),unitCone=new T.ConeGeometry(1,1,9),unitCylinder=new T.CylinderGeometry(1,1,1,20);
for(const g of [unitSphere,unitBox,unitGem,lowSphere,unitCone,unitCylinder])g.userData.keep=true;
function flat(c,trans=1){return new T.MeshBasicMaterial({color:c,transparent:trans<1,opacity:trans,depthWrite:trans>=1,forceSinglePass:true})}
const edgeMat=new T.ShaderMaterial({side:T.BackSide,uniforms:{wh:{value:new T.Vector2(400,800)},thick:{value:1.45}},vertexShader:`uniform vec2 wh;uniform float thick;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vec2 d=n.xy; p.xy+=d/(length(d)+.035)*p.w*2.*thick/wh;p.z+=.00015*p.w;gl_Position=p;}`,fragmentShader:`void main(){gl_FragColor=vec4(.009,.016,.037,1.);
#include <colorspace_fragment>
}`});edgeMat.userData.keep=true;
function obj(p,g,m,x,y,z,a=1,b=a,d=a,outline=false){let o=mesh(p,g,typeof m==='object'?m:toon(m),x,y,z);o.scale.set(a,b,d);if(outline)edge(o);return o}
const ball=(p,c,x,y,z,a,b=a,d=a,out=false)=>obj(p,unitSphere,c,x,y,z,a,b,d,out);
const softMat=T=>new T.MeshBasicMaterial({color:'#172440',vertexColors:true,transparent:true,depthWrite:false});
function shadow(p,r=1,z=.6){let live=world&&cfg().quality;r*=live?1:1.18;let S=30,P=[0,0,0],K=[1,1,1,live?.30:.40],I=[],R=[[.38,.86],[.68,.44],[.88,.12],[1,0]];R.forEach(([a,o],k)=>{for(let i=0;i<S;i++){let t=i/S*TAU;P.push(cos(t)*a*r,sin(t)*a*r,0);K.push(1,1,1,o*K[3]);let n=(i+1)%S,c=1+k*S;if(!k)I.push(0,c+i,c+n);else I.push(c-S+i,c+i,c+n,c-S+i,c+n,c-S+n)}});let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,4));g.setIndex(I);let a=mesh(p,g,softMat(T),0,.025,0);a.rotation.x=-PI/2;a.scale.y=z;return a}
function hookTexture(c){let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;return tx}
function line3(p,vs,col,r=.02,segments=12){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(vs.map(v=>V(...v))),segments,r,6,false),flat(col))}


let vault=null,writing=0,largeMode=false,preventOverwrite=false;
function openVault(){
if(vault)return vault;
return vault=new Promise((ok,no)=>{
let r=indexedDB.open('BornOfTheLine',1);r.onupgradeneeded=()=>r.result.createObjectStore('saves');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(new Error('Busy'))
})}
async function readLarge(){
try{let a=await openVault(),text=await new Promise((ok,no)=>{let q=a.transaction('saves').objectStore('saves').get(storageKey);q.onsuccess=()=>ok(q.result);q.onerror=no});if(!text)throw Error();let d=JSON.parse(text);if(!d.team||!d.settings)throw Error();db=d;largeMode=true;savesOK=true}
catch(e){preventOverwrite=true;savesOK=false}}
function localFailure(){savesOK=false;
if($('safety'))return;
let b=document.createElement('button');b.textContent=preventOverwrite?'Saved journey unavailable · try reloading':'Storage unavailable · export journey';b.id='safety';b.className='btn smallbtn';b.style.cssText='position:absolute;top:17%;left:50%;transform:translateX(-50%);width:max-content;max-width:95%;background:#ffdc91;color:#432d16;z-index:26';document.body.append(b);b.onclick=()=>{if(hero())download({kind:'LineJourney',data:db},'Born_of_the_Line_Save');else toast('Save a creation before exporting.')}}
function save(quiet=false){
if(preventOverwrite){localFailure();return false}if(quiet&&saveLater())return true;saveDue=0;if(otherTab()==='took')return true;stampNow();
let text=JSON.stringify(db),version=++writing;
if(!largeMode){
try{localStorage.setItem(storageKey,text);stampPut();lsOK=savesOK=true;$('safety')?.remove();mirrorPut(text);return true}
catch(e){if(e.name!=='QuotaExceededError'){lsOK=savesOK=false;mirrorPut(text);return true}}
}
largeMode=true;
openVault().then(a=>{
let t=a.transaction('saves','readwrite');
t.objectStore('saves').put(text,storageKey);
t.oncomplete=()=>{if(version!==writing)return;try{localStorage.setItem(storageKey,JSON.stringify({large:true}));savesOK=true;$('safety')?.remove()}catch{localFailure()}};
t.onabort=()=>{if(version===writing)localFailure()}
}).catch(()=>localFailure());return true}
function startTitle(){readKept().then(startTitle9)}
function startTitle9(){if(init()){mendSave();fillSettings();healTeam();holdOn();cover();requestAnimationFrame(render);if(preventOverwrite)localFailure()}}


const roles=['Body','Head','Arm','Leg','Hand','Foot','Wing','Tail','Jaw','Horn','Tentacle','Wheel','Weapon','Shield','Eye','Decoration'];
const finishes=['Satin','Metal','Grain','Glow','Gloss','Stripe'],palette=['#f04a31','#ff8542','#ffc53e','#ffffe6','#abdb46','#1fb997','#1390a5','#3263c5','#8454bb','#ec73a5','#854839','#202137'];
const roleIndex=k=>roles.indexOf(k);
function extent(p){let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;for(let [x,y] of p){a=min(a,x);b=min(b,y);c=max(c,x);d=max(d,y)}return {a,b,c,d,w:c-a,h:d-b,x:(a+c)/2,y:(b+d)/2}}
function poly(p){let a=0;for(let i=0;i<p.length;i++){let [x,y]=p[i],[u,v]=p[(i+1)%p.length];a+=x*v-y*u}return abs(a)/2}
function smoothPath(p,n=1){for(let j=0;j<n;j++){let r=[];for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length];r.push([mix(a[0],b[0],.24),mix(a[1],b[1],.24)],[mix(a[0],b[0],.76),mix(a[1],b[1],.76)])}p=r}return p}
function egg(w,h,n=42,k=0){return Array.from({length:n},(_,i)=>[cos(i*TAU/n)*w*(1-k*sin(i*TAU/n)),sin(i*TAU/n)*h])}
function newPart(type,p,pos,dep,col,parent=null,joint=pos,q=[0,0,0,1],form=0){return {id:uid(),type,p,pos:[...pos],dep,col,parent:parent?.id||parent||null,joint:[...joint],q:[...q],form,strokes:[],mat:0,axis:'Auto',swing:1,taper:0,bend:0}}
function contours(d){return d.p.map(([x,y])=>[x*(1+d.taper*y)+d.bend*y*y,y])}
function modPoints(d){return (d.mods||[]).map(q=>({cut:q.cut,p:q.p.map(([x,y])=>[x*(1+d.taper*y)+d.bend*y*y,y])}))}
function outlinePoints(d){return contours(d).concat(...modPoints(d).filter(q=>!q.cut).map(q=>q.p))}
function inflate(p,dep,lod=44,mods=[],opt={}){const two=opt.two;
let {a,b,c,d,w,h}=extent(p.concat(...mods.filter(q=>!q.cut).map(q=>q.p)));w=max(.002,w);h=max(.002,h);
const nx=max(10,Math.ceil(lod*w/max(w,h))),ny=max(10,Math.ceil(lod*h/max(w,h))),dx=w/nx,dy=h/ny,pts=[],tri=[],geo=new T.BufferGeometry(),vertices=[],uv=[],boundary=new Map();let rad=.00001;
const edgeList=p=>p.map(([x,y],i)=>{let [u,v]=p[(i+1)%p.length];return [x,y,u-x,v-y,1/((x-u)**2+(y-v)**2+1e-13)]});
const groups=[{edges:edgeList(p),cut:false},...mods.map(o=>({edges:edgeList(o.p),cut:o.cut}))];
for(let j=-1;j<=ny+1;j++)for(let i=-1;i<=nx+1;i++){
 let x=a+i*dx,y=b+j*dy,s=-1e20;for(let group of groups){let edges=group.edges,inside=false,md=1e24;
 for(let k=0;k<edges.length;k++){let e=edges[k],u=x-e[0],v=y-e[1],vx=e[2],vy=e[3],t=clamp((u*vx+v*vy)*e[4],0,1);if((v<0)!=(v<vy)&&u<vx*v/vy)inside=!inside;md=min(md,(u-vx*t)**2+(v-vy*t)**2)}
 let val=inside?Math.sqrt(md):-Math.sqrt(md);s=group.cut?min(s,-val):max(s,val)}if(abs(s)<1e-6)s=-.000001;
 rad=max(rad,s);pts.push({i:pts.length,x,y,s})
}
if(!opt.box&&!opt.raw){let N=nx+3,it=round(lod/9);for(let k=0;k<it;k++){let q=pts.map((p,i)=>{if(p.s<=0)return p.s;let a=pts[i-1]?.s,b=pts[i+1]?.s,c=pts[i-N]?.s,d=pts[i+N]?.s;return a>0&&b>0&&c>0&&d>0?p.s*.4+(a+b+c+d)*.15:p.s});q.forEach((v,i)=>pts[i].s=v)}rad=.00001;for(let p of pts)rad=max(rad,p.s)}
if(opt.box)rad=min(rad,opt.box);
function index(v,back){let k=back&&(two||v.s!==0)?'bi':'fi';if(v[k]!=null)return v[k];let t=clamp(v.s/(rad*.96),0,1),z=(back?-1:1)*dep*Math.sqrt(max(0,t*(2-t)));
uv.push(two?((v.x-a)/w+(back?1:0))*.5:(v.x-a)/w,(v.y-b)/h);vertices.push(v.x,v.y,z);return v[k]=vertices.length/3-1}
function cut(v,u){let k=min(v.i,u.i)*10000+max(v.i,u.i);if(boundary.has(k))return boundary.get(k);let t=v.s/(v.s-u.s),s={x:mix(v.x,u.x,t),y:mix(v.y,u.y,t),s:0};boundary.set(k,s);return s}
function face(a,b,c){tri.push(index(a,0),index(b,0),index(c,0),index(c,1),index(b,1),index(a,1))}
function clip(a,b,c){if(a.s<0&&b.s<0&&c.s<0)return;if(a.s>0&&b.s>0&&c.s>0){face(a,b,c);return}
let ar=[a,b,c],out=[];for(let k=0;k<3;k++){let v=ar[k],u=ar[(k+1)%3];if(v.s>0)out.push(v);if((v.s>0)!=(u.s>0))out.push(cut(v,u))}face(out[0],out[1],out[2]);if(out.length===4)face(out[0],out[2],out[3])}
for(let j=0;j<ny+2;j++)for(let i=0;i<nx+2;i++){let k=i+j*(nx+3),l=k+nx+3;clip(pts[k],pts[k+1],pts[l+1]);clip(pts[k],pts[l+1],pts[l])}
if(!tri.length)return null;
geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(tri);geo.computeVertexNormals();if(two)sculptDone(geo);return geo
}
function makeGeo(d,lod=42,live=false){let p=contours(d),{a,b,c,d:top,w,h}=extent(p),g;if(d.bx&&!d.sc&&(d.bx.s||d.bx.v)){g=solidGeo(d,lod);g.userData.fine=lod;g.computeBoundingBox();g.computeBoundingSphere();return g}
if(d.form===0)g=inflate(p,d.dep,d.sc?sculptLod(lod):d.mods?.length?max(lod,49):d.img&&d.p.length>90&&lod>30?round(lod*1.25):lod,modPoints(d),{two:d.two});if(d.form===1&&d.sc)g=inflate(p,d.dep,sculptLod(lod),modPoints(d),{two:d.two,box:min(d.dep*.45,min(w,h)*.09)});
if(d.form===2){let prof=[],SG=d.sc?72:36;for(let i=0;i<=SG;i++){let y=b+h*i/SG,r=0;for(let j=0;j<p.length;j++){let [x,u]=p[j],[z,v]=p[(j+1)%p.length];if(y>=min(u,v)&&y<=max(u,v)&&u!==v)r=max(r,abs(mix(x,z,(y-u)/(v-u))))}prof.push(new T.Vector2(i===0||i===SG?0:r,y))}g=new T.LatheGeometry(prof,SG);g.scale(1,1,d.dep/max(.01,w*.5));g.computeVertexNormals()}
if(!g){let shape=new T.Shape(p.map(([x,y])=>new T.Vector2(x,y)));let r=min(d.dep*.35,min(w,h)*.06);
for(let m of modPoints(d))if(m.cut)shape.holes.push(new T.Path(m.p.map(([x,y])=>new T.Vector2(x,y))));g=new T.ExtrudeGeometry(shape,{depth:2*(d.dep-r),bevelSegments:3,bevelSize:r*.55,bevelThickness:r,steps:1});g.translate(0,0,-d.dep+r);let at=g.attributes.position,u=g.attributes.uv,nz=g.attributes.normal;for(let i=0;i<at.count;i++)u.setXY(i,d.two?((at.getX(i)-a)/w+(nz.getZ(i)<-.02?1:0))*.5:(at.getX(i)-a)/w,(at.getY(i)-b)/h)}
g.userData.fine=lod;if(d.sc)sculptGeo(g,d,live);g.computeBoundingBox();g.computeBoundingSphere();return g}
const artPts=d=>d.bb?[...outlinePoints(d),[d.bb[0],d.bb[1]],[d.bb[2],d.bb[3]]]:outlinePoints(d),artDep=d=>d.bb?max(d.dep,d.bb[4]):d.dep;
function dimensions(parts){let bb=new T.Box3(),hr=parts.length>1&&parts.find(d=>d.hv);if(hr)for(let q of hvBox(hr,parts))bb.expandByPoint(V(...q));for(let d of parts){if(hr&&d.vs!=null)continue;let q=Q(...d.q);for(let [x,y] of artPts(d))for(let z of [-artDep(d),artDep(d)])bb.expandByPoint(V(d.flip?-x:x,y,z).applyQuaternion(q).add(V(...d.pos)))}if(!parts.length)bb.set(V(-1,-1,-1),V(1,1,1));let sz=bb.getSize(V()),center=bb.getCenter(V());return {bb,sz,center,total:max(sz.x,sz.y,sz.z,.04)}}
function animateCore(m,t,v=0,a=0,hurt=0,guard=false,which=null,style=0){
if(!(m.climb>.001))return moveModel(m,t,v,a,hurt,guard,which,style);if(m.mo?.S)restLimbs(m);
if(m.air)v*=1-.72*m.air;if(m.muzzle)which=null;
let {body,dims,feet,fly,wheel,snake}=m,size=dims.total;
let f=m.walk,step=sin(f),bob=sin(t*2.6),squash=.012*bob+.022*v*abs(step)-.07*guard+.04*a;
let rise=fly&&!feet?.09+.043*sin(t*3.6)+.042*v:feet?.044*abs(step)*v:wheel?0:snake?.018*v:.16*max(0,abs(step)*1.2-.2)*v;
body.position.set(0,(rise+.01+.008*bob)*size,0);body.rotation.set(.12*v+.17*guard-.22*hurt+.14*a, .06*bob+(m.muzzle&&'gungrind'.includes(WP[m.muzzle.d.kit]?.k)?.06:style===1?-.95:.48)*a,.028*sin(t*1.8)+.045*v*step-.09*hurt);
body.scale.set(1-squash*.4,1+squash,1-squash*.4);if(m.lift)body.position.y+=m.lift*size*(1+.12*sin(t*3));if(m.air)body.rotation.x+=.16*m.air;if(m.dance){let k=t*5.2;body.position.y+=abs(sin(k))*.055*size;body.rotation.y+=.55*sin(k*.5);body.rotation.z+=.09*sin(k)}
for(let o of m.list){if(o.d.rg){animRig(m,o,t,v,a,guard,which,style);if(o.subs.length)animSubs(o,t,v+(m.air||0),a);continue}
let {d,piv,side:s,i}=o,phase=sin(f+(o.idx??i)%2*PI+((o.idx??0)>>1)*.6),u=sin(t*2.2+i*.8),x=0,y=0,z=0;
switch(d.type){
case 'Leg':x=.71*phase*v;z=s*(.025*bob+.14*guard);break;
case 'Foot':x=-.26*step*v*s;break;
case 'Hand':case 'Arm':x=.49*step*v*s-.82*guard;z=s*(.055*u+.10*v+.38*guard);break;
case 'Wing':{let A=m.air||0,k=sin((A>.5?11:6)*t+f*.46);y=s*(.28+k*(.3+.46*v)*(1-.6*A));z=s*k*(.27+.42*A);break}
case 'Tentacle':case 'Tail':if(d.kit==='vines'){x=0;break}y=(.18+.42*v)*sin(t*3+i+f*.26);z=.16*u;break;
case 'Wheel':if(o.subs.length){let n=V(0,1,0).applyQuaternion(o.q0??=Q(...d.q));o.rolled=f*(n.x<-.3?-1:1)*(d.flip?-1:1)}else x=f;break;
case 'Head':x=.045*u+.07*guard;y=.085*sin(t*1.48);z=.045*sin(t*1.7);break;
case 'Jaw':x=abs(u)*.11;break;
case 'Shield':y=-s*guard*.92;break;
case 'Horn':z=s*.04*u;break;
case 'Eye':{let b=t%4.35;piv.scale.y=b>4.16?max(.07,abs(b-4.255)/.095):1;break}
}
if(a&&((which&&which===d.id)||(!which&&!o.held&&['Arm','Weapon','Tentacle','Jaw','Horn'].includes(d.type)))){x-=a*(style===2?.35:1.44);y+=s*a*(style===1?1.56:.28);z+=s*a*.35}
if(d.axis==='Fixed'){x=y=z=0}else if(d.axis!=='Auto'){let l=x+y+z;if(!l&&d.parent)l=.17*u;x=d.axis==='X'?l:0;y=d.axis==='Y'?l:0;z=d.axis==='Z'?l:0}
piv.rotation.set(x*d.swing,y*d.swing,z*d.swing);if(o.subs.length)animSubs(o,t,v+(m.air||0),a)}
}
function starter(){
let p=[],add=(type,path,x,y,z,r,col,pa,jx=x,jy=y,jz=z)=>{let d=newPart(type,path,[x,y,z],r,col,pa,[jx,jy,jz]);p.push(d);return d},oval=(t,x,y,z,w,h,d,col,pa,...rest)=>add(t,egg(w,h),x,y,z,d,col,pa,...rest);
const red='#f4512b',light='#ff772d',cream='#fff1c4',dark='#222037',gold='#ffbd25',blue='#00a49f';
let body=add('Body',egg(.63,.68,46,.21),0,-.31,0,.49,red);
for(let s of [-1,1]){
let leg=oval('Leg',.302*s,-1.02,0,.195,.32,.23,dark,body,.30*s,-.78);
oval('Foot',.31*s,-1.22,.078,.225,.155,.295,dark,leg);
let ar=add('Arm',egg(.166,.365,32,-.18),s*.58,-.43,.01,.205,red,body,.488*s,-.166);ar.q=Q().setFromAxisAngle(V(0,0,1),s*.285).toArray();
oval('Hand',.67*s,-.71,.025,.151,.163,.186,dark,ar)}
let tail=add('Tail',smoothPath([[-.6,-.22],[-.18,-.36],[.32,-.24],[.61,.12],[.62,.56],[.34,.37],[.08,.33],[-.16,.16],[-.19,-.09]],2),.745,-.49,-.36,.22,light,body,.29,-.72,-.37);
tail.strokes=[{col:cream,pts:[[.805,.04,236],[.95,.23,196]]}];
oval('Decoration',0,-.445,.435,.325,.356,.08,cream,body);
let head=add('Head',smoothPath([[-.82,-.29],[-.654,-.082],[-.63,.205],[-.4,.43],[0,.51],[.4,.43],[.63,.205],[.654,-.082],[.82,-.29],[.42,-.48],[0,-.512],[-.42,-.48]],2),0,.438,.04,.562,light,body,0,.025,.04);
for(let s of [-1,1]){
let ear=add('Horn',smoothPath([[-.225*s,-.31],[-.27*s,.034],[.225*s,.629],[.239*s,.029],[.115*s,-.32]].map(a=>a),2),s*.465,.948,0,.15,red,head,.4*s,.69,0);
ear.strokes=[{col:dark,pts:[[s===1?.805:.195,.07,210],[s===1?.65:.35,.006,156]]},{col:'#ffbc6b',pts:[[s===1?.40:.6,.777,142],[s===1?.62:.38,.48,61]]}];
let cheek=add('Decoration',smoothPath([[-.30,-.032],[-.142,.118],[.07,.047],[.34,.108],[.26,-.084],[-.12,-.151]].map(([x,y])=>[s*x,y]),2),s*.31,.2,.478,.066,cream,head);cheek.q=Q().setFromAxisAngle(V(0,1,0),s*.54).toArray();
let e=oval('Eye',.268*s,.442,.562,.092,.125,.059,dark,head);e.q=Q().setFromAxisAngle(V(0,1,0),.44*s).toArray();
oval('Decoration',.268*s-.021,.489,.62,.029,.032,.01,'#ffffff',e);
let brow=oval('Decoration',.311*s,.656,.482,.079,.032,.035,cream,head);brow.q=Q().setFromAxisAngle(V(0,0,1),s*.36).toArray();
}
oval('Decoration',0,.245,.555,.211,.152,.075,cream,head);
oval('Decoration',0,.297,.631,.08,.055,.029,dark,head);
for(let s of [-1,1]){let smile=oval('Decoration',s*.034,.199,.631,.043,.011,.009,dark,head);smile.q=Q().setFromAxisAngle(V(0,0,1),s*.23).toArray()}
let scarf=oval('Decoration',0,-.076,.085,.63,.15,.535,blue,body);
add('Decoration',smoothPath([[.41,-.085],[-.24,-.155],[-.562,.064],[-.385,.069],[-.47,.226],[.069,.19],[.35,.038]],1),-.841,.009,-.32,.075,blue,scarf);
add('Decoration',[[0,.15],[.131,0],[0,-.15],[-.131,0]],0,-.105,.623,.072,gold,scarf);
oval('Decoration',0,-.108,.693,.041,.052,.025,blue,scarf);
return p}
function fresh(name='Pip',parts=starter()){
return {id:uid(),name,parts,lv:1,xp:0,skills:Array(20).fill(0),stats:[0,0,0,0,0,0,0,0],points:0,energy:100,health:1,spirit:84,bond:0,hunger:90,wins:0,hits:0,casts:0,blocks:0,hurt:'',aff:0,magic:0,mod:0,discipline:0,variant:0,tempo:1,part:'',path:[],tech:'',spell:'',sigil:[],past:[],task:0}}

