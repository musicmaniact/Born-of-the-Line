/* ================================================================
   THE LAST PAGE · the player finishes the First Line by hand, opens
   a door for it, walks home through ten restored lands, signs the work
   db.line = {n name, c color, e eye, m mouth, d door, s signature, id friend}
   ================================================================ */
let fin=null;
const lineInk='#17364a',finName=()=>fin?.D?.n||db.line?.n||'The First Line';
const curvePts=(l,n)=>new T.CatmullRomCurve3(l.map(([x,y])=>V(x,y,0))).getPoints(n).map(v=>[v.x,v.y]);
const lineShape=[[0,.5],[-.36,.51],[-.6,.72],[-.66,1.02],[-.56,1.34],[-.3,1.54],[.04,1.6],[.38,1.5],[.6,1.28],[.66,1],[.58,.68],[.34,.51]];
const eyeOval=()=>Array.from({length:20},(_,i)=>[.2+cos(i/20*TAU)*.075,1.13+sin(i/20*TAU)*.115]),mouthArc=()=>stripe([[-.13,.92],[0,.86],[.13,.92]],.022),doorArch=()=>[[-.62,0],[.62,0],...Array.from({length:15},(_,i)=>[cos(i/14*PI)*.62,1.75+sin(i/14*PI)*.45])];
/* a pen line with round ends, as a closed outline */
function stripe(l,r,n=14){let p=curvePts(l,n),a=[],b=[];p.forEach((q,i)=>{let u=p[max(0,i-1)],v=p[min(n,i+1)],L=HY(v[0]-u[0],v[1]-u[1])||1,x=-(v[1]-u[1])/L*r,y=(v[0]-u[0])/L*r;a.push([q[0]+x,q[1]+y]);b.push([q[0]-x,q[1]-y])});let cap=(q,u)=>{let L=HY(q[0]-u[0],q[1]-u[1])||1;return [q[0]+(q[0]-u[0])/L*r*.8,q[1]+(q[1]-u[1])/L*r*.8]};return [...a,cap(p[n],p[n-1]),...b.reverse(),cap(p[0],p[1])]}
/* the drawing becomes a creature like any other: parts, joints, everything */
function lineFriend(D){let out=[],dep=.36,face=(x,y)=>dep*.96*Math.sqrt(max(.1,1-(x/.68)**2-((y-1.04)/.58)**2));
 let add=(type,pts,z,dp,col,par,j)=>{let e=extent(pts),d=newPart(type,pts.map(([x,y])=>[x-e.x,y-e.y]),[e.x,e.y,z],dp,col,par,[...(j||[e.x,e.y]),z]);out.push(d);return d},
  pair=(type,pts,z,dp,col,par,j)=>{let a=add(type,pts,z,dp,col,par,j),b=add(type,pts.map(([x,y])=>[-x,y]).reverse(),z,dp,col,par,j&&[-j[0],j[1]]);a.twin=b.id;b.twin=a.id};
 let B=add('Body',curvePts([...lineShape,lineShape[0]],44).slice(0,-1),0,dep,D.c||palette[6],null);
 pair('Leg',stripe([[.25,.66],[.27,.3],[.27,.06],[.35,.045]],.07),0,.07,lineInk,B,[.25,.66]);
 pair('Arm',stripe([[.55,1.06],[.88,.9],[.98,.62]],.06),0,.06,lineInk,B,[.55,1.06]);
 pair('Horn',stripe([[.2,1.46],[.27,1.68],[.31,1.86]],.045),0,.045,lineInk,B,[.2,1.46]);add('Horn',stripe([[0,1.5],[.02,1.76],[.01,2]],.045),0,.045,lineInk,B,[0,1.5]);
 let e=D.e||eyeOval(),q=extent(e),z=face(abs(q.x),q.y);if(abs(q.x)<.07)add('Eye',e,z,.05,'#19203a',B);else pair('Eye',q.x<0?e.map(([x,y])=>[-x,y]).reverse():e,z,.05,'#19203a',B);
 let m=D.m||mouthArc(),k=extent(m);add('Jaw',m,face(k.x,k.y),.035,'#19203a',B);out[0].vo={k:'squeak',p:1.12};return out}
function cleanLine(d){let l=d?.line;if(l===undefined)return;if(!l||typeof l!=='object'||Array.isArray(l)){delete d.line;return}let P=(a,n=160)=>Array.isArray(a)&&a.length>2&&a.length<=n&&a.every(q=>Array.isArray(q)&&q.length===2&&q.every(v=>Number.isFinite(v)&&abs(v)<9))?a:undefined,o={};
 if(typeof l.n==='string')o.n=l.n.slice(0,22);if(/^#[a-f0-9]{6}$/i.test(l.c))o.c=l.c;for(let k of 'emd')if(P(l[k]))o[k]=l[k];if(Array.isArray(l.s))o.s=l.s.filter(s=>Array.isArray(s)&&s.length<=80&&s.every(q=>Array.isArray(q)&&q.length===2&&q.every(v=>Number.isFinite(v)&&abs(v)<9))).slice(0,60);if(/^[a-z0-9]{1,14}$/.test(l.id))o.id=l.id;if(l.done)o.done=1;d.line=o}
const r3=l=>l.map(q=>[round(q[0]*1e3)/1e3,round(q[1]*1e3)/1e3]);
function keepLine(){let D=fin.D;D.n=(D.n||'Scribble').slice(0,22);D.c??=palette[6];db.line={...(db.line||{}),...D};let L=db.line;for(let k of 'emd')if(L[k])L[k]=r3(L[k]);
 if(!db.team.some(h=>h.id===L.id)&&db.team.length<24){let h=fresh(L.n,lineFriend(L));h.lv=max(5,round(hero().lv*.8));h.points=(h.lv-1)*2;h.bond=20;h.aff=1;L.id=h.id;db.team.push(h)}save(true)}

/* ---------- the stage for it ---------- */
const flatShape=(par,pts,col,z)=>{let s=new T.Shape(pts.map(q=>new T.Vector2(...q)));let m=mesh(par,new T.ShapeGeometry(s),flat(col),0,0,z);m.material.side=T.DoubleSide;return m};
const penTube=(par,pts,r=.03,col=lineInk,closed=false,z=0)=>mesh(par,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(q[0],q[1],q[2]||z)),closed),max(24,pts.length*3),r,7,closed),flat(col));
function finBase(blank){let old=db.line?copy(db.line):{};scene('finale');field(getStage(0),true);if(world.motes)world.motes.o.visible=!blank;let kids=[...sc.children];cam.fov=30;cam.near=.2;cam.far=240;
 fin={t:0,D:old,h:hero(),i:-1,bits:[],cast:[],kids,cam:'two',song:'edge',wave:0};for(let v of inkWave.value)v.set(0,0,0,0);paperHide.value=0;
 if(blank){paperHide.value=1;fin.hid=[];for(let o of kids)o.traverse(q=>{if(q.isMesh){if(q.material.isMeshBasicMaterial)q.material=paperMat(q.material);else if(q.visible){q.visible=false;fin.hid.push(q)}}});sky(0);fin.fog=sc.fog.color.clone();sc.fog.color.set('#fbf5e4');
  let g=fin.rule=grp(sc);for(let j=-9;j<4;j++)obj(g,unitBox,flat('#9cc3d8',.4),0,-.05,j*1.15,60,.012,.022)}
 return fin}
function actor(parts,x,z,size,yaw){let m=buildModel(parts,sc,size,30),s=shadow(sc,.5*size/1.7);m.root.position.set(x,0,z);s.position.set(x,.03,z);m.root.rotation.y=yaw;return {m,s,x,z,yaw,parts,move:0,sp:0}}
const heroSize=h=>1.95*Math.sqrt(bodySize(h.parts));
const finBeats=()=>[
 {c:'two',t:()=>'The First Line has run out of shapes to hide behind. It goes very still.'},
 {c:'line',w:1,v:'low',t:()=>'“I waited. The page said you’d finish me tomorrow.”'},
 {c:'two',t:()=>'You open the old sketchbook to its first page. There is still room on it.'},
 {c:'face',w:1,v:'ask',t:()=>'“I tried drawing my own eyes. They came out wrong. You always got them right.”'},
 {c:'face',ask:'eye',t:()=>'Draw its eyes',p:'Draw one, anywhere on its face. The other copies itself.'},
 {c:'face',ask:'smile',t:()=>'Give it a smile',p:'One line is enough.'},
 {c:'line',ask:'color',t:()=>'Pick a color',p:'It has waited a long time for one.'},
 {c:'line',ask:'name',t:()=>'What is its name?',p:'“The First Line” was only ever a description.'},
 {c:'two',w:1,v:'ask',t:()=>'“Is it tomorrow now?”'},
 {c:'two',v:'hero',t:()=>'“It is,” you say.'},
 {c:'door',ask:'door',t:()=>'Draw a door',p:'Any shape, as long as everyone fits.'},
 {c:'door',ask:'open',t:()=>'Now open it',p:'Tap the door, and leave it open.'},
 {c:'door',on:doorstop,t:()=>'The eraser turns out to be a very good doorstop.'},
 {c:'wide',on:floodPage,wait:2.6,t:()=>'“Come on,” you say. “We have plenty of room.”'},
 {c:'wide',end:1,t:()=>finName()+' takes hold of the corner. This time it turns the page itself.'}];
function finale(){let h=hero();if(!h)return cover();let f=finBase(true);f.B=finBeats();f.hero=actor(h.parts,-1.25,.25,heroSize(h),.5);
 let g=f.lineG=grp(sc,1.1,0,.1),A=guardArt(g,'first',false,9),q=A.q;f.art=A;f.eyes=q.eyes[0].parent;f.eyes.visible=false;f.lsh=shadow(sc,.62);f.lsh.position.set(1.1,.03,.1);
 let w=f.wrong=grp(g);penTube(w,Array.from({length:26},(_,i)=>[-.22+cos(i*.8)*(.03+i*.0044),1.12+sin(i*.8)*(.03+i*.004),.24]),.014);penTube(w,[[.13,1.2,.24],[.2,1.13,.25],[.28,1.05,.24]],.016);penTube(w,[[.28,1.19,.24],[.2,1.12,.25],[.14,1.04,.24]],.016);penTube(w,[[-.12,.86,.24],[-.05,.9,.25],[.02,.85,.25],[.1,.9,.24]],.013);
 ui.innerHTML=`<div id="finPad"></div><div id="finCard" class="finCard"></div>${btn('finSkip','Skip','','btn smallbtn finSkip')}`;finPad();finNext();finCam(0,true)}
function finNext(){let f=fin;if(!f?.B)return;let b=f.B[++f.i];if(!b)return;f.t0=f.t;f.cam=b.c;f.ink=null;b.on?.();
 if(b.ask==='eye'&&f.D.e)showEye(f.D.e);if(b.ask==='smile'&&f.D.m)showMouth(f.D.m);if(b.ask==='door'&&f.D.d)showDoor(f.D.d);
 if(b.v==='hero')speakAs(f.h.parts,'glad',.4,.36);else if(b.v)speakAs(f.friend?.parts||(f.voice??=lineFriend(f.D)),b.v,.42,.34);finCard()}
function finCard(){let f=fin,b=f.B[f.i],a=b.ask,ready={eye:f.D.e,smile:f.D.m,color:f.D.c,door:f.D.d}[a],el=$('finCard');
 el.className='finCard '+(a?'ask':'');el.innerHTML=(b.w?`<div class="kicker">${esc(finName())}</div>`:'')+`<div class="finText">${esc(b.t())}</div>${b.p?`<p>${b.p}</p>`:''}`+
  (a==='color'?`<div class="palette">${palette.slice(0,11).map(c=>`<button data-do="finCol:${c}" class="${f.D.c===c?'pick':''}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')}</div>`:'')+
  (a==='name'?`<input class="wide" id="finNm" type="text" maxlength="22" aria-label="Name" value="${esc(f.D.n||'Scribble')}">`:'')+
  (a==='open'?'':`<div class="finRow">${['eye','smile','door'].includes(a)&&ready?btn('finRedo','Redo','undo','btn smallbtn'):''}${btn('finNext',b.end?'Turn the page':a?'That’s it':'Next','next',a||b.end?'main':'btn',off(a&&a!=='name'&&!ready))}</div>`);
 el.classList.remove('in');void el.offsetWidth;el.classList.add('in')}
/* strokes on the page, taps to go on */
function finPad(){let p=$('finPad'),s=null;p.onpointerdown=e=>{let b=fin?.B?.[fin.i];if(fin?.roll){fin.fast=1;return}if(!b)return;e.preventDefault();p.setPointerCapture?.(e.pointerId);s=[[e.clientX,e.clientY]];fin.ink=['eye','smile','door'].includes(b.ask)?s:null;if(fin.ink){ink.style.visibility='visible'}};
 p.onpointermove=e=>{if(!s)return;let l=e.getCoalescedEvents?.()||[e];for(let q of l.length?l:[e]){let a=s.at(-1);if(HY(q.clientX-a[0],q.clientY-a[1])>1.5&&s.length<900)s.push([q.clientX,q.clientY])}};
 p.onpointerup=p.onpointercancel=e=>{if(fin)fin.fast=0;if(!s||!fin?.B)return;let q=s,b=fin.B[fin.i];s=null;fin.ink=null;if(e.type==='pointercancel')return;if(b.ask==='open')return openDoor();if(b.ask)return ['eye','smile','door'].includes(b.ask)&&finStroke(b.ask,q);if(!b.end&&fin.t-fin.t0>(b.wait||.45))finNext()}}
const onPlane=(x,y,z)=>{let r=cast(x,y).ray,k=(z-r.origin.z)/r.direction.z;return r.origin.clone().addScaledVector(r.direction,k)};
function finStroke(k,pts){let f=fin,e=extent(pts),tap=max(e.w,e.h)<9;if(tap){if(k!=='eye')return toast('Press and drag to draw.');let z=H*.02;pts=presetPoints(1,e.x,e.y,z*1.5,z*2.1)}
 let sh=shapeUp(pts,k==='smile'?'mouth':k==='eye'?'eye':'body');if(!sh||poly(sh.p)<9)return toast('Try that once more.');
 let z=k==='door'?-1:.34,o=k==='door'?V():f.lineG.position,p=sh.p.map(q=>{let v=onPlane(q[0],q[1],z);return [v.x-o.x,v.y-o.y-(k==='door'?0:f.sit||0)]}),q=extent(p);
 if(k==='door'){let s=max(1,1.7/q.h,.85/q.w,0);s=min(s*1,3.1/max(q.h*s,q.w*s)*s);f.D.d=p.map(a=>[(a[0]-q.x)*s,(a[1]-q.b)*s]);showDoor(f.D.d);sting('find')}
 else{let lim=k==='eye'?.34:.62,s=min(1,lim/max(q.w,q.h)),cx=clamp(q.x,-.42,.42),cy=clamp(q.y,.74,1.4);p=p.map(a=>[cx+(a[0]-q.x)*s,cy+(a[1]-q.y)*s]);if(k==='eye'){if(abs(cx)<.07)p=p.map(a=>[a[0]-cx,a[1]]);f.D.e=p;showEye(p)}else{if(abs(cx)<.09)p=p.map(a=>[a[0]-cx,a[1]]);f.D.m=p;showMouth(p)}sfx('draw')}
 f.voice=null;finCard()}
function showEye(p){let f=fin;f.wrong.visible=false;if(f.eg)dispose(f.eg);let g=f.eg=grp(f.lineG),q=extent(p);flatShape(g,p,'#19203a',.235);if(abs(q.x)>=.07)flatShape(g,p.map(([x,y])=>[-x,y]).reverse(),'#19203a',.235);for(let e of abs(q.x)<.07?[0]:[-1,1])ball(g,flat('#ffffff'),e*abs(q.x)+q.w*.16,q.y+q.h*.2,.25,min(q.w,q.h)*.13,min(q.w,q.h)*.16,.01);f.pop=1;puff(1.1,1.2,.5,'#ffd54a',10)}
function showMouth(p){let f=fin;if(f.mg)dispose(f.mg);f.mg=grp(f.lineG);flatShape(f.mg,p,'#19203a',.235);f.pop=1;puff(1.1,1,.5,'#ff8f8f',8);speakAs(f.voice??=lineFriend(f.D),'glad',.3,.3)}
/* color fills it in, and the outline becomes a body */
function finColor(c){let f=fin,first=!f.friend;f.D.c=c;let P=lineFriend(f.D);if(f.friend){dispose(f.friend.m.root);dispose(f.friend.s)}f.friend=actor(P,1.1,.1,dimensions(P).total,-.35);f.lineG.visible=false;f.lsh.visible=false;f.friend.hop=1;f.voice=null;for(let i=0;i<4;i++)puff(1.1+(rnd()-.5)*.8,.7+rnd()*.8,.4,i%2?c:'#ffffff',8);sfx('coin');sting(first?'open':'find');speakAs(P,'glad',.5,.4);finCard()}
function showDoor(p){let f=fin;if(f.door)dispose(f.door);let q=extent(p),g=f.door=grp(sc,0,0,-1);f.glow=flatShape(g,p,'#fffbe0',-.03);let P=f.panel=grp(g,q.a,0,0),s=new T.Shape(p.map(a=>new T.Vector2(a[0]-q.a,a[1]))),m=mesh(P,new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:false}),toon('#c9703f'));edge(m);let kx=q.w*.8,ky=q.h*.45;for(let i=0;i<14&&!inside(p,kx+q.a,ky);i++)kx-=q.w*.05;ball(P,toon('#ffcf4b'),kx,ky,.12,.065);
 let inset=p.map(a=>[(a[0]-q.a-q.w/2)*.8+q.w/2,(a[1]-q.h/2)*.86+q.h/2,.075]);penTube(P,inset,.012,'#7c3d20',true);penTube(g,p,.045,lineInk,true,.04);f.swing=0;f.swung=0;g.scale.y=.02;f.rise=1;puff(0,.6,-.7,'#ffd54a',12)}
function openDoor(){let f=fin;if(f.swung)return;f.swung=1;sfx('wood');setTimeout(()=>{if(fin===f)finNext()},700)}
function floodPage(){let f=fin;f.wave=.01;f.song='curtain';sting('win');let l=db.team.filter(h=>h!==f.h&&h.id!==db.line?.id).slice(0,6),S=[[-2.7,.5],[2.8,.4],[-3.7,-.5],[3.8,-.6],[-2.1,1.55],[2.3,1.5]];l.forEach((h,i)=>{let a=actor(h.parts,0,-1.2,1.45*bodySize(h.parts),0);a.m.root.visible=a.s.visible=false;a.wait=.8+i*.35;a.to=S[i];a.sp=4.2;f.cast.push(a)});f.hero.wait=f.friend.wait=0;guardsIn()}
function puff(x,y,z,c,n=8){let f=fin;for(let i=0;i<n&&f.bits.length<150;i++){let a=rnd(TAU),v=.6+rnd(1.5),o=ball(sc,flat(c),x,y,z,.028+rnd(.03));f.bits.push({o,vx:cos(a)*v,vy:.6+rnd(1.8),vz:sin(a)*v*.5,t:.9+rnd(.5)})}}
function bitsRun(dt){let f=fin;f.bits=f.bits.filter(b=>{b.t-=dt;if(b.t<=0){dispose(b.o);return false}b.vy-=4.6*dt;b.o.position.x+=b.vx*dt;b.o.position.y+=b.vy*dt;b.o.position.z+=b.vz*dt;let s=min(1,b.t*3);b.o.scale.setScalar(.05*s+.001);return true})}
function finCam(dt,snap){let f=fin,c={two:[-.05,1,0,4.6,2.9,.12],line:[1.1,1.02,0,2.9,2.7,.08],face:[1.1,1.08+(f.sit||0),0,2.05,1.75,0],door:[0,1.45,-.6,5.1,3.6,.13],wide:[0,1.15,-.3,8.4,4.3,.3],group:[0,1.25,-.2,W<H?6.4:9.2,4.6,.2]}[f.cam]||[0,1,0,5,3,.1];if(W<H&&f.cam==='wide')c=[0,1.4,-.3,6.3,5,.3];
 let el=$('finCard'),free=el?clamp((el.offsetTop||H)/H,.45,1):1,tan=Math.tan(PI/12),k=snap?1:1-Math.exp(-dt*2.6),vh=max(c[4]/free,c[3]*H/W),d=vh/(2*tan);
 let to=[c[0],c[1]-(1-free)/2*vh,c[2],d,c[5]];f.cv=f.cv&&!snap?f.cv.map((v,i)=>mix(v,to[i],k)):to;let [x,y,z,D,e]=f.cv;cam.position.set(x+.05*sin(f.t*.4)*D*.12,y+D*e+.02,z+D);cam.lookAt(x,y,z);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
function pose(a,dt,t){let m=a.m;if(a.wait>0){a.wait-=dt;if(a.wait<=0){m.root.visible=a.s.visible=true;puff(0,.8,-.8,'#fff1a8',5)}else return}
 let v=0;if(a.to){let dx=a.to[0]-a.x,dz=a.to[1]-a.z,d=HY(dx,dz);if(d>.06){let s=min(d,a.sp*dt);a.x+=dx/d*s;a.z+=dz/d*s;a.yaw=Math.atan2(dx,dz);v=.8;m.walk+=dt*8}else{a.to=null;a.yaw=clamp(-a.x*.12,-.5,.5);m.dance=!a.still}}
 let y=0;if(a.hop>0){a.hop-=dt*1.1;y=abs(sin(a.hop*PI*2))*.35*max(0,a.hop)}let r=m.root.rotation;r.y+=Math.atan2(sin(a.yaw-r.y),cos(a.yaw-r.y))*(1-Math.exp(-dt*9));m.root.position.set(a.x,y,a.z);a.s.position.set(a.x,.03,a.z);animateModel(m,t+a.x,v,y)}
function finFrame(dt){let f=fin;if(paused)return;f.t+=dt;let t=f.t;bitsRun(dt);if(f.sign)return;if(f.roll)return rollFrame(dt);wind(t,dt);
 if(f.lineG?.visible){let q=f.art,sad=f.i<4,target=sad?-.05:0;f.sit=mix(f.sit??-.05,target,1-Math.exp(-dt*3));f.pop=max(0,(f.pop||0)-dt*2);let j=.03*sin(f.pop*18)*f.pop;f.lineG.position.y=f.sit+.012*sin(t*2.2)+max(0,sin(f.pop*PI))*.12;f.lineG.scale.set(1+j+.006*sin(t*13),1-j+.006*cos(t*11),1);f.lineG.rotation.z=sad?.045*sin(t*1.1):.02*sin(t*2)}
 if(f.i<0)return;if(f.hero)pose(f.hero,dt,t);if(f.friend)pose(f.friend,dt,t);for(let a of f.cast)pose(a,dt,t);guardsRun(dt);
 if(f.rise>0){f.rise=max(0,f.rise-dt*1.8);f.door.scale.y=1-f.rise**3*.98}if(f.panel){f.swing=mix(f.swing,f.swung?1.95:0,1-Math.exp(-dt*4));f.panel.rotation.y=-f.swing;}
 if(f.wave){f.wave=min(60,f.wave+dt*(2.2+f.wave*.75));inkWave.value[0].set(0,-1,f.wave,f.wave<50?1:0);sky(clamp(f.wave/16,0,1));sc.fog.color.set('#fbf5e4').lerp(f.fog,clamp(f.wave/22,0,1));if(f.rule&&f.wave>30){dispose(f.rule);f.rule=null}if(f.wave>34&&f.hid){for(let o of f.hid)o.visible=true;f.hid=null;if(world.motes)world.motes.o.visible=true}}
 finCam(dt);ctx.clearRect(0,0,W,H);if(f.ink){let P=f.ink;if(P.length>1){boardPath(P,'#fffdf4',9);boardPath(P,lineInk,5)}}else if(f.B&&['eye','smile','door'].includes(f.B[f.i].ask)&&!f.D[{eye:'e',smile:'m',door:'d'}[f.B[f.i].ask]])finGhost();else ink.style.visibility='hidden'}
function finGhost(){let f=fin,k=f.B[f.i].ask,o=k==='door'?V(0,0,-1):f.lineG.position,g=(k==='eye'?eyeOval():k==='smile'?curvePts([[-.13,.92],[0,.86],[.13,.92]],16):[...doorArch(),doorArch()[0]]).map(([x,y])=>{let v=screen(V(x+o.x,y+o.y,k==='door'?-1:o.z+.24));return [v.x,v.y]});if(k==='eye')g.push(g[0]);ink.style.visibility='visible';boardPath(g,'#17334966',1.6,'',[3,6]);let n=max(2,Math.ceil(min(1,(clock*.45)%1.3)*g.length)),q=g.slice(0,n),p=q.at(-1);boardPath(q,navyInk,3);boardCircle({x:p[0],y:p[1]},6.5,honey,navyInk,2)}

/* ---------- a sheet of paper crosses the screen ---------- */
function turnPage(fn){travel(fn,{})}

/* ---------- the walk home ---------- */
const thanks=[
 ['Lio, bell mender','It rings on the hour again. The sheep have opinions about it.'],
 ['Mira, forester','The house is back among the trees. Somebody left a light on for you.'],
 ['Rue, ferryman','No fare today. Look over the side and tell me who you see.'],
 ['Otis, postmaster','Every letter is delivered. Yours took longest, so I walked it over myself.'],
 ['June, glassblower','The glass animals won’t stay on the shelf anymore. Good.'],
 ['Finch, clock repairer','I got my afternoon back. We fixed a clock together. It still runs slow.'],
 ['Vi, costume maker','Crooked seams are in this season. I decided that.'],
 ['Ira, archivist','Your book is no longer overdue. Please write more of it.'],
 ['Esme, sign painter','New sign on the corner. Second Chances, open late.'],
 ['','I looked past the last page. There’s more paper.']];
const landKind=['orchard','pines','reeds','orchard','basalt','brass','orchard','pines','spire','spire'];
function rollCast(){let L=db.line,h=hero(),out=db.team.filter(f=>f!==h&&f.id!==L?.id).map(f=>({p:f.parts,n:f.name,s:'Level '+f.lv+(f.wins?' · '+f.wins+(f.wins===1?' win':' wins'):'')}));
 for(let f of db.team)for(let q of f.past||[])if(out.length<10&&f.id!==L?.id)out.push({p:q,n:f.name,s:'An earlier drawing'});return out.slice(0,20)}
function rollText(k){let el=$('rollBox'),f=fin;if(k===-1)el.innerHTML='<div class="rollT">Born of the Line</div><p>Drawn by you</p>';else if(k<10){let [who,q]=thanks[k];el.innerHTML=`<div class="kicker">${lands[k][0]}</div><div class="rollQ">“${q}”</div><p>${esc(who||finName())}</p>`}
 else{let pop=v=>{let n=0;for(;v;v&=v-1)n++;return n},sk=Object.values(db.finds||{}).reduce((a,v)=>a+pop(v),0),row=[[db.team.length,'creatures'],[db.team.reduce((a,h)=>a+h.parts.length,0),'parts drawn'],[db.done.length,'pages restored'],[db.team.reduce((a,h)=>a+h.wins,0),'fights won'],[db.done.filter(i=>i%6===5).length,'guardians freed'],[sk,'lost sketches found'],[(db.giants||[]).length,'giants climbed']].filter(v=>v[0]).slice(0,6);
  el.innerHTML=`<div class="rollT small">Everything you made</div><div class="rollN">${row.map(([a,b])=>`<div><b>${a}</b>${a===1?b.replace(/s\b/,''):b}</div>`).join('')}</div>`}
 el.classList.remove('in');void el.offsetWidth;el.classList.add('in')}

/* ---------- sign your work ---------- */
function signPage(){let D=db.line||{};scene('finale');cam.fov=30;fin={sign:1,t:0,D,bits:[],song:'curtain',S:copy(D.s||[]),i:-1};cv.style.background='#fbf5e4';
 ui.innerHTML=`<div class="signPage"><div class="signIn"><h2>Sign your work</h2><p>Everything you just walked past came from your hand.</p><canvas id="signC" width="1200" height="400" aria-label="Signature"></canvas><div class="finRow">${btn('signClear','Clear','undo','btn')}${btn('signDone','That’s mine','next','main')}</div></div></div>`;
 let c=$('signC'),g=c.getContext('2d'),s=null,pt=e=>{let r=c.getBoundingClientRect();return [clamp((e.clientX-r.left)/r.width*3,0,3),clamp((e.clientY-r.top)/r.height,0,1)]};fin.drawSign=()=>{g.clearRect(0,0,1200,400);inkSign(g,fin.S,0,0,400,'#17364a')};fin.drawSign();
 c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture?.(e.pointerId);if(fin.S.length>=60)return;s=[pt(e)];fin.S.push(s);fin.drawSign()};c.onpointermove=e=>{if(!s||s.length>400)return;let p=pt(e),a=s.at(-1);if(HY(p[0]-a[0],p[1]-a[1])>.012){s.push(p);fin.drawSign()}};c.onpointerup=c.onpointercancel=()=>{if(s&&s.length>80){let q=evenPts(s,80,false);s.length=0;s.push(...q)}s=null}}
function inkSign(g,S,x,y,h,col){g.save();g.strokeStyle=g.fillStyle=col;g.lineCap=g.lineJoin='round';g.lineWidth=h*.026;for(let s of S||[]){if(s.length<2){g.beginPath();g.arc(x+s[0][0]*h,y+s[0][1]*h,h*.018,0,TAU);g.fill();continue}g.beginPath();g.moveTo(x+s[0][0]*h,y+s[0][1]*h);for(let i=1;i<s.length-1;i++)g.quadraticCurveTo(x+s[i][0]*h,y+s[i][1]*h,x+(s[i][0]+s[i+1][0])/2*h,y+(s[i][1]+s[i+1][1])/2*h);g.lineTo(x+s.at(-1)[0]*h,y+s.at(-1)[1]*h);g.stroke()}g.restore()}

/* ---------- the last page, to keep ---------- */
function lastPage(){let S=fin?.S;if(S){db.line={...(db.line||{}),s:S.filter(s=>s.length).map(r3)}}db.line??={};db.line.done=1;save(true);
 let f=finBase(false),D=f.D;f.cam='group';f.song='curtain';sky(1);showDoor(D.d||doorArch());f.rise=0;f.door.scale.y=1;f.swing=f.swung=1.95;f.panel.rotation.y=-1.95;f.glow.material.color.set('#fff4b8');f.bits.forEach(b=>dispose(b.o));f.bits=[];
 f.hero=actor(f.h.parts,-.95,.75,heroSize(f.h),.18);let P=lineFriend(D);f.friend=actor(P,.95,.75,dimensions(P).total*.92,-.18);let l=db.team.filter(h=>h!==f.h&&h.id!==D.id).slice(0,8),X=[[-2.35,.35],[2.35,.35],[-3.55,-.05],[3.55,-.05],[-1.75,-.75],[1.75,-.75],[-2.9,-1.1],[2.9,-1.1]];f.cast=l.map((h,i)=>actor(h.parts,X[i][0],X[i][1],1.4*bodySize(h.parts),-X[i][0]*.09));for(let a of [f.hero,f.friend,...f.cast])a.m.dance=true;f.i=0;
 let s=document.createElement('canvas');s.width=600;s.height=200;inkSign(s.getContext('2d'),D.s,0,0,200,'#17364a');
 ui.innerHTML=`<div class="theEnd"><div>The End</div><p>of the first book</p></div><div id="finCard" class="finCard endCard in">${D.s?.length?`<img alt="Your signature" src="${s.toDataURL()}">`:''}<div class="finRow">${btn('endPhoto','Save the picture','save','btn')}${btn('endDone','Go home','home','main')}</div></div>`;finCam(0,true)}
function endPhoto(){let f=fin,pw=1920,ph=1080,o=canvas(pw,ph),g=o.getContext('2d'),a=g.createLinearGradient(0,0,0,ph);a.addColorStop(0,'#61c6f0');a.addColorStop(1,'#fff1b4');g.fillStyle=a;g.fillRect(0,0,pw,ph);
 renderer.setPixelRatio(1);renderer.setSize(pw,ph,false);let c=new T.PerspectiveCamera(30,16/9,.2,240);c.position.set(0,2.7,11.6);c.lookAt(0,1.32,-.2);c.updateMatrixWorld();edgeMat.uniforms.wh.value.set(pw,ph);edgeMat.uniforms.thick.value=2.2;renderer.render(sc,c);g.drawImage(cv,0,0);resize();
 g.fillStyle='#fffaf0';g.shadowColor='#0b2236b0';g.shadowBlur=18;g.textAlign='center';g.font='700 118px Fr, serif';g.fillText('Born of the Line',pw/2,150);g.shadowBlur=0;
 if(f.D.s?.length){g.fillStyle='#fffaf0ee';g.beginPath();g.roundRect(pw-560,ph-210,510,170,18);g.fill();inkSign(g,f.D.s,pw-545,ph-205,160,'#17364a')}
 return new Promise(ok=>o.toBlob(z=>{f.shot=z;let u=URL.createObjectURL(z),l=document.createElement('a');l.href=u;l.download='Born_of_the_Line_The_End.png';document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),8000);toast('Picture saved.');ok(z.size)},'image/png'))}
function endHome(){let L=db.line||{},here=db.team.some(h=>h.id===L.id);sanctuary();
 modal('Somebody moved in',`<p>${here?`<b>${esc(L.n||'Scribble')}</b> lives in your sanctuary now. Play as it, bring it along as a partner, or draw it more parts.`:'Your sanctuary is full. Make room, then watch the ending again from Keepsakes to welcome your new friend.'}</p>
 <div class="sect"><b>Tomorrow’s Pages</b><p>${esc(L.n||'Scribble')} has started drawing pages of its own. They never run out, and they never come out the same way twice.</p></div><div class="stack mt">${btn('tomo','Open Tomorrow’s Pages','next','main')}${btn('close','Stay home','home','midnight')}</div>`,'The first book is finished')}
function finAct(a,k){if(a==='finale')return finale(),true;if(a==='rollOnly')return roll(),true;if(a==='endHome')return endHome(),true;if(!fin)return false;let f=fin;switch(a){
 case 'finNext':{let b=f.B[f.i];if(b.ask==='name'){f.D.n=$('finNm').value.trim()||'Scribble';f.friend.hop=1;speakAs(f.friend.parts,'glad',.5,.4)}if(b.end){keepLine();turnPage(roll)}else finNext();return true}
 case 'finRedo':{let b=f.B[f.i].ask,k={eye:'e',smile:'m',door:'d'}[b];delete f.D[k];if(b==='eye'){dispose(f.eg);f.eg=null;f.wrong.visible=true}if(b==='smile'){dispose(f.mg);f.mg=null}if(b==='door'){dispose(f.door);f.door=f.panel=null}finCard();return true}
 case 'finCol':finColor(k);return true;
 case 'finSkip':keepLine();turnPage(roll);return true;
 case 'rollSkip':if(!f.over){f.over=1;turnPage(signPage)}return true;
 case 'signClear':f.S=[];f.drawSign();return true;
 case 'signDone':turnPage(lastPage);return true;
 case 'endPhoto':endPhoto();return true;
 case 'endDone':endHome();return true}return false}
window.addEventListener('keydown',e=>{if(!fin||paused||e.target.matches?.('input'))return;if(e.code==='Enter'||e.code==='Space'){if(document.activeElement?.matches?.('button'))return;let b=fin.B?.[fin.i];if(b&&!b.ask){e.preventDefault();ui.querySelector('[data-do=finNext]')?.click()}else if(b?.ask==='open')openDoor();if(fin.roll)fin.fast=1}});window.addEventListener('keyup',()=>{if(fin)fin.fast=0});
