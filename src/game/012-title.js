/* ================================================================
   TITLE · a line is drawn, the paper opens, and your creation is there
   ================================================================ */
let opened=false,ptr={x:0,y:0,sx:0,sy:0};
window.addEventListener('pointermove',e=>{if(mode==='title'&&e.pointerType==='mouse'){ptr.x=e.clientX/W*2-1;ptr.y=e.clientY/H*2-1}});
const stillness=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

/* the logotype: real lettering, with one stroke of ink running through it */
function logoMark(){
 const word=(t,y,sz,sp,n0)=>[...t].map((c,i)=>`<tspan class="lt" style="--i:${n0+i}">${c}</tspan>`).join('');
 const lines=(cl)=>`<g class="${cl}"><text x="300" y="148" font-size="166" textLength="500" lengthAdjust="spacing">BORN</text><text x="300" y="352" font-size="196" textLength="516" lengthAdjust="spacing">LINE</text></g>`;
 const small=cl=>`<text class="${cl}" x="300" y="193" font-size="37" letter-spacing="11">OF THE</text>`;
 const stroke='M22 182 C70 171 128 187 186 181 M414 181 C474 176 560 170 580 186 C598 204 560 214 548 200';
 const sweep='M34 392 C140 372 262 402 366 384 C446 370 520 372 574 386';
 return `<svg class="mark" viewBox="0 0 600 420" role="img" aria-label="Born of the Line" text-anchor="middle">
 <g class="under" transform="translate(0 9)">${lines('deep')}${small('deepS')}<path class="deepL" d="${sweep}"/></g>
 ${lines('rim')}${small('rimS')}<path class="rimL" d="${stroke}"/><path class="rimL sweep" d="${sweep}"/>
 ${lines('face')}${small('faceS')}<path class="ink1" pathLength="1" d="${stroke}"/><path class="ink2" pathLength="1" d="${sweep}"/>
 <path class="nib" d="M578 366 L586 381 L601 386 L586 391 L578 406 L570 391 L555 386 L570 381Z"/></svg>`}

function titleMenu(){
 let h=hero(),dr=!h&&drafts[0],next=h&&getStage(nextStage()),all=h&&db.done.length>=60,row=(a,t,i)=>btn(a,`<span>${t}</span>`,i,'tm');
 return `<nav class="menuT" aria-label="Main menu">
 <button class="main go" data-do="${dr?'draftGo:'+dr.id:'begin'}">${I('compass',26)}<span><b>${h?'Continue':dr?'Finish your character':skAsk?'Make your character':'New adventure'}</b><small>${h?esc(h.name)+' · Level '+h.lv+' · '+(all?'All islands restored':esc(next.title)):dr?'It is just how you left it':skAsk?'Use your pictures or draw':'Bring a drawing to life'}</small></span></button>
 <div class="tms" style="grid-template-columns:repeat(${h||!skAsk?3:dr?2:1},1fr)">${!h&&skAsk?'':row('maker','Build','pen')}${h?row('arena','The Ring','sword')+row('team','Characters','heart'):(db.bin?.length?row('binBack:'+db.bin[0].id,'Bring back '+esc(db.bin[0].name),'undo'):'')+(dr?row('begin','Start another','add'):'')+btn('import',`<span>I have a saved game</span>`,'bag','tm wide')}</div></nav>`}

function cover(){
 scene('title');let first=!opened;opened=true;field(getStage(0),true);hourSet(3);let hx=1.95;cam.fov=30;cam.near=.3;cam.far=240;
 /* the stars of the show are whoever you made */
 let h=hero(),parts=h?h.parts:tubes(),fit=(q,tall,wide)=>{let d=q.dims.sz,k=min(tall/d.y,wide/(HY(d.x,d.z)*.84));q.root.scale.setScalar(k);q.high=d.y*k;q.wide=max(d.x,d.z)*k;return q};
 let m=world.model=fit(buildModel(parts,sc,2.2,52),2.15,2.75);m.root.position.set(hx-.15,0,.25);world.cast=[{m,x:hx-.15,z:.25,yaw:-.3,aff:h?.aff||0,t:first?3.4:1.6,n:0,y:0}];
 let f=h&&buddyOf();if(f){let q=fit(buildModel(f.parts,sc,1.5,36),1.35,1.5);q.root.position.set(hx+1.75,0,-.75);world.cast.push({m:q,x:hx+1.75,z:-.75,yaw:-.62,aff:f.aff||0,t:4.4,n:1,y:0})}
 for(let c of world.cast){let r=min(1.2,c.m.wide*.36+.1);c.sh=shadow(sc,r,.62);c.sh.position.set(c.x,.014+.004*c.n,c.z)}
 world.hx=hx;world.t0=clock;world.arcs=[];
 ui.innerHTML=`<div class="veilT"></div><div class="tools pass">${ic('sound',cfg().sound?'sound':'mute','Sound','tool')}${ic('expand','expand','Fullscreen','tool')}${ic('settings','gear','Settings','tool')}</div>
 <div class="lockup ${first&&trip?.boot?'booted':''}">${logoMark()}${titleMenu()}</div><div class="verT">050</div>`;
 titleFrame(0)}

/* first visit: blank paper, one line, and the page parts along it */
function opening(){
 let y=x=>50+3.1*sin(x*.075+.5)+1.7*sin(x*.151+2),N=60,pts=Array.from({length:N+1},(_,i)=>[i/N*100,y(i/N*100)]),s=pts.map(q=>q[0].toFixed(2)+'% '+q[1].toFixed(2)+'%').join(','),d='M'+pts.map(q=>q[0].toFixed(2)+' '+q[1].toFixed(2)).join(' L');
 let o=document.createElement('div');o.id='opening';o.innerHTML=`<i class="pg up" style="clip-path:polygon(0 -1%,100% -1%,${pts.slice().reverse().map(q=>q[0].toFixed(2)+'% '+(q[1]+.12).toFixed(2)+'%').join(',')})"></i><i class="pg dn" style="clip-path:polygon(${s},100% 101%,0 101%)"></i><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path pathLength="1" d="${d}"/></svg>`;
 document.body.append(o);let t=[],done=()=>{t.forEach(clearTimeout);if(!o.isConnected)return;o.remove();window.removeEventListener('pointerdown',skip,true);window.removeEventListener('keydown',skip,true)},skip=e=>{e.stopPropagation();e.preventDefault();ui.querySelector('.lockup')?.classList.add('now');done()};
 window.addEventListener('pointerdown',skip,true);window.addEventListener('keydown',skip,true);t.push(setTimeout(()=>o.classList.add('open'),1250),setTimeout(done,2300))}

function titleArc(a,b,col,w){let g=grp(sc),m=flat(col,.98),n=6,q=a.clone();for(let i=1;i<=n;i++){let v=a.clone().lerp(b,i/n);if(i<n){v.x+=(rnd()-.5)*.16;v.y+=(rnd()-.5)*.16+.12*sin(PI*i/n);v.z+=(rnd()-.5)*.1}let d=v.clone().sub(q),o=obj(g,unitBox,m,(q.x+v.x)/2,(q.y+v.y)/2,(q.z+v.z)/2,w,d.length(),w);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());q=v}world.arcs.push({g,m,t:.12})}
function perform(c,dt){let m=c.m;c.t-=dt;m.spin=0;
 if(!c.act&&c.t<=0){c.pw??=Object.values(powersOf(m,c.aff,false)).filter(q=>!['rush','leap'].includes(q.A.sh));let hop=c.i%3===2||!c.pw.length;c.i=(c.i||0)+1;if(hop){c.v=3.1;c.y=.001}else{c.act={q:c.pw[(c.i-1)%c.pw.length],u:0}}c.t=4.6+rnd(2.4)}
 if(c.act){let a=c.act,q=a.q;a.u+=dt/(q.T*1.45);m.act={k:q.o,u:min(.999,a.u),ids:q.ids,both:q.A.both,spin:q.A.spin};
  if(q.A.mp&&a.u>.42&&a.u<.72){c.z0=(c.z0||0)-dt;if(c.z0<=0){c.z0=.07;m.root.updateMatrixWorld(true);let t=tipsOf(m,q.ids),col=elements[q.el][1];if(t.length){let a0=t[0],b0=t[1]||a0.clone().add(V(-.7-rnd(.3),.15+rnd(.35),.4));titleArc(a0,b0,col,.03);titleArc(a0,b0,'#ffffff',.012)}}}
  if(a.u>=1){c.act=null;m.act=null}}
 if(c.y>0){c.v-=9.5*dt;c.y=max(0,c.y+c.v*dt)}m.leap=clamp(c.y/.4,0,1);m.leapV=clamp((c.v||0)/4,-1,1);m.root.position.y=c.y;c.sh.scale.set(1-.3*c.y,.62*(1-.3*c.y),1);
 m.root.rotation.y=c.yaw+.1*sin(clock*.5+c.n*2)-(c.n?0:ptr.sx*.22);animateModel(m,clock+c.n*3,0,0)}
function titleFrame(dt){
 let t=clock,p=W/H,wide=p>1.12,hx=world.hx,e=1-Math.exp(-dt*2.5);ptr.sx=mix(ptr.sx,ptr.x,e);ptr.sy=mix(ptr.sy,ptr.y,e);
 let push=stillness()?1:1-Math.exp(-(t-world.t0)*.9),duo=world.cast.length>1,span=wide?4.7:max(5.3,(duo?4.35:3.55)/p),d=span/(2*Math.tan(deg(15)))*mix(1.12,1,push);
 let half=span*p/2,cx=wide?hx-half*.4:hx+(duo?.55:-.02),ty=wide?1.42:span*.5-1.62,sw=.16*sin(t*.23)+ptr.sx*.24;if(cam.fov!==30)cam.fov=30;
 cam.position.set(cx+sw,ty+.42+.06*sin(t*.31)-ptr.sy*.12,d);cam.lookAt(cx+sw*.35,ty,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 for(let c of world.cast)perform(c,dt);
 world.arcs=world.arcs.filter(a=>{a.t-=dt;if(a.t<=0){dispose(a.g);return false}a.m.opacity=min(1,a.t*12);return true});wind(t,dt)}
window.addEventListener('keydown',e=>{if(mode!=='title'||paused||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))return;let l=[...ui.querySelectorAll('.menuT button,.tools button')],i=l.indexOf(document.activeElement);l[(i+(['ArrowUp','ArrowLeft'].includes(e.code)?-1:1)+l.length)%l.length]?.focus();e.preventDefault()});

