/* ================================================================
   FIRST PAGE · a few strokes become somebody, and a blank page
   teaches them to walk, leap, smash, fight and use a power
   ================================================================ */
paths.wand='M4 20 15 9M14 4v3M19 9h3M17.500 5.500l1.800-1.800M17.500 12.500l1.800 1.800M10.500 5.500 8.700 3.700';
paths.leg='M9 3v9l-3 7h5M15 3v9l3 7h-5';
const makeSteps=['body','move','head','face','more','alive'];
const makeName=['Biscuit','Moss','Pocket','Toast','Pickle','Noodle','Waffle','Juniper','Button','Marble','Domino','Clementine'];
const makeKinds={
 move:{legs:['2 legs','Leg'],four:['4 legs','Leg'],wings:['Wings','Wing'],wheels:['Wheels','Wheel'],none:['None','']},
 face:{eye:['Eye','Eye'],mouth:['Mouth','Jaw'],mark:['Mark','Decoration']},
 more:{arm:['Arms','Arm'],horn:['Horns','Horn'],tail:['Tail','Tail'],wing:['Wings','Wing'],weapon:['Weapon','Weapon']}};
const isFirst=()=>!!ed?.lesson?.first;
const newcomer=()=>!db.first&&db.team.length===1&&!db.done.length;

function firstDraw(){studio(null,hero()?'home':'title');let e=ed;
 e.lesson={first:1,step:0,side:false,kind:'legs',hist:[],drew:0,pop:0,goal:null,name:makeName[Math.floor(rnd(makeName.length))]};
 set(e,{mode:0,form:0,shape:0,mirror:true,axis:0,anchor:'',guides:false,suggest:false,yaw:0,pitch:0,span:3.4,target:V(),dirty:false});
 stepIn();firstUI();firstFit()}
const makeStep=()=>makeSteps[ed.lesson.step];
function darker(c,k=.72){return '#'+C(c).multiplyScalar(k).getHexString()}
function stepIn(){let e=ed,l=e.lesson,k=makeStep(),b=e.parts.find(d=>d.type==='Body');l.drew=0;l.last='';
 l.kind={body:'body',move:l.side?'legs':'legs',head:'head',face:'eye',more:'arm',alive:''}[k];
 e.mode=k==='alive'?5:0;e.anim=1;e.yaw=k==='alive'?0:l.side?-PI/2:0;e.pitch=0;kindCol();
 if(k==='alive'){e.h.parts=copy(e.parts);usedSound=true;voAt=0;voCache.delete(e.parts);sting('level');setTimeout(()=>{if(ed===e&&isFirst())speakAs(e.parts,'glad',.42,.4)},260)}}
function kindCol(){let e=ed,l=e.lesson,b=e.parts.find(d=>d.type==='Body')?.col||palette[1];
 e.col=l.kind==='body'?e.col:l.kind==='head'?b:l.kind==='eye'?'#202137':l.kind==='mouth'?'#c0392b':l.kind==='mark'?'#ffffe6':l.kind==='horn'||l.kind==='weapon'?'#aeb8c6':l.kind==='wheels'?'#2b3142':l.kind==='wing'||l.kind==='wings'?'#ffffe6':darker(b)}

const makeWords={
 body:()=>['Draw a body','One shape is enough: a blob, a box, a snake, a table.'],
 legs:()=>['How does it get around?',ed.lesson.side?'Draw one leg. Its twin appears on the far side. Draw another for four legs.':'Draw one leg. The other one copies itself.'],
 four:()=>['How does it get around?',ed.lesson.side?'Draw a front leg, then a back leg. Each gets a twin.':'Draw one front leg. Three more copy themselves.'],
 wings:()=>['How does it get around?','Draw one wing. The other one copies itself.'],
 wheels:()=>['How does it get around?','Draw one wheel. The rest copy themselves.'],
 none:()=>['How does it get around?','No legs needed. It will slide or hop.'],
 head:()=>['Give it a head','Draw it where it belongs. A square TV counts. With no head, the face goes on the body.'],
 eye:()=>['Give it a face','Draw an eye, or just tap. A second eye appears unless you draw it in the middle.'],
 mouth:()=>['Give it a face','Draw a mouth. A single line works.'],
 mark:()=>['Give it a face','Spots, stripes, a screen, buttons. Draw anything on the surface.'],
 arm:()=>['Anything else?','Draw one arm. The other one copies itself.'],
 horn:()=>['Anything else?','Horns, ears or antennas. Single lines work.'],
 tail:()=>['Anything else?','Draw a tail. It can swing it in a fight.'],
 wing:()=>['Anything else?','Draw one wing. The other one copies itself.'],
 weapon:()=>['Anything else?','A sword, a spoon, a guitar. Draw it by a hand.']};

function firstUI(){let e=ed,l=e.lesson,k=makeStep(),n=e.parts.length,last=e.parts.find(d=>d.id===l.last),kinds=makeKinds[k];
 e.boardKey='';let head=`<div class="sHead pass" id="studiohead"><div class="flex">${ic('fExit','x','Leave','circle light')}<div class="serif grow">${k==='alive'?'It moves!':'Your first creature'}</div>${btn('fStudio','Full Studio','pen','btn smallbtn')}</div><div class="lessonDots">${makeSteps.map((_,j)=>'<i class="'+(l.step>j?'past':l.step===j?'now':'')+'"></i>').join('')}</div></div>`,body;
 if(k==='alive'){let P=powersOf(e.model,e.h.aff||0,false),can=[...new Set(Object.values(P).filter(Boolean).map(q=>q.A.n))].slice(0,5);
  body=`<h3>Say hello</h3><p>${can.length?'With this body it can: <b>'+can.map(esc).join(', ')+'</b>.':'It is ready for its first page.'}</p>
  <div class="fChips">${[['0','Rest'],['1','Run'],['3','Jump']].map(([a,t])=>btn('anim:'+a,t,'','chip '+(e.anim===+a?'on':''))).join('')}${btn('swing','Strike','','chip')}</div>
  <label class="mt4">Name<input class="wide" id="fName" type="text" maxlength="22" value="${esc(l.name)}"></label>
  <div class="row mt">${btn('fBack','Back','back','btn')}${btn('fGo',db.first?'Bring it home':'Step onto the page','spark','main')}</div>`}
 else{let [t,p]=makeWords[l.kind]();if(l.drew)p={body:'Not right? Draw it again to replace it.',legs:l.side?'Draw another leg, or go on.':'Good legs. Draw more, or go on.'}[l.kind]||p;
  body=`<div class="flex"><h3 class="grow">${t}</h3>${btn('fUndo','','undo','btn smallbtn',off(!l.hist.length)+' aria-label="Undo"')}</div><p>${p}</p>
  ${k==='body'?`<div class="fChips">${btn('fSide:0','From the front','','chip '+(l.side?'':'on'))}${btn('fSide:1','From the side','','chip '+(l.side?'on':''))}${n?'':btn('fPic','Use my drawing','pic','chip')}</div>`:''}
  ${kinds?`<div class="fChips">${Object.entries(kinds).filter(([a])=>!(l.side&&k==='move'&&a==='legs')).map(([a,q])=>btn('fKind:'+a,l.side&&a==='four'?'Legs':q[0],'','chip '+(l.kind===a||l.side&&a==='four'&&l.kind==='legs'?'on':''))).join('')}</div>`:''}
  ${toolsPalette()}
  ${last?`<div class="fMake"><div class="seg">${btn('fForm:0','Puffy','','chip '+(last.form===0?'on':''))}${btn('fForm:1','Boxy','','chip '+(last.form===1?'on':''))}</div><label>Depth<input type="range" id="fDeep" min=".06" max="1.300" step=".01" value="${clamp(deepOf(last),.06,1.3)}" aria-label="Depth"></label></div>`:''}
  <div class="row mt">${l.step?btn('fBack','Back','back','btn'):''}${btn('fNext',k==='body'?'Next':l.drew||l.kind==='none'?'Next':'Skip','next','main'+(l.drew?' ready':''),off(!n))}</div>`}
 ui.innerHTML=head+`<div id="studiofeet" class="sFeet pass"><div class="paper active lessonPaper firstPaper">${body}</div></div>`;firstGoal()}

/* ---------- the camera leaves room for the next stroke ---------- */
function firstGoal(){let e=ed,l=e.lesson,b=visibleBounds(),k=makeStep();if(!e.parts.length){l.goal={t:V(),s:max(2.5*H/b.h,2.3*H/b.w)};return}
 let m=e.model.dims,c=m.center.clone(),s=m.sz,w=l.side?s.z:s.x,h=s.y,pw=.7,ph=.6;
 if(k==='body'){pw=.6;ph=.6}else if(k==='move'){pw=l.kind[0]==='w'?1.5:.8;ph=1.1;c.y-=l.kind==='wings'?0:.42}else if(k==='head'){ph=1.2;pw=.9;c.y+=.42}else if(k==='face'){let d=headOf();let q=dimensions([d]);c=q.bb.getCenter(V());w=l.side?q.sz.z:q.sz.x;h=q.sz.y;pw=.5;ph=.5}else if(k==='more'){pw=1.5;ph=1}else{w=max(s.x,s.z);pw=.5;ph=.7}
 l.goal={t:c,s:max((h+ph)*H/b.h,(w+pw)*H/b.w)}}
function firstFit(){firstGoal();let e=ed,g=e.lesson.goal;e.target=g.t.clone();e.span=g.s;studioCamera()}
function firstCam(dt){let e=ed,l=e.lesson,g=l.goal;if(g&&!stroke){let k=1-Math.exp(-dt*5);e.target.lerp(g.t,k);e.span=mix(e.span,g.s,k)}
 if(makeStep()==='alive'&&!stroke)e.yaw=(l.turn=(l.turn||0)+dt*.7)*1;
 l.pop=max(0,(l.pop||0)-dt*2.6);let r=e.model.root,v=stroke?0:sin(l.pop*PI*3)*l.pop*.11;r.scale.set(1+v,1-v,1+v)}
const headOf=()=>ed.parts.find(d=>d.type==='Head')||ed.parts.find(d=>d.type==='Body');

/* ---------- any scribble becomes a clean outline ---------- */
const pathLen=(p,c)=>{let a=0;for(let i=c?0:1;i<p.length;i++){let q=p[(i||p.length)-1];a+=HY(p[i][0]-q[0],p[i][1]-q[1])}return a};
function evenPts(p,n,closed){let L=pathLen(p,closed),q=closed?[...p,p[0]]:p,st=L/(closed?n:n-1),out=[q[0].slice(0,2)],w=st,d=0;for(let i=1;i<q.length&&out.length<n;i++){let a=q[i-1],b=q[i],l=HY(b[0]-a[0],b[1]-a[1]);while(d+l>=w-1e-9&&out.length<n&&l>0){let t=(w-d)/l;out.push([mix(a[0],b[0],t),mix(a[1],b[1],t)]);w+=st}d+=l}return out}
function soften(p,n=2,closed=true){for(let k=0;k<n;k++)p=p.map((q,i)=>{if(!closed&&(!i||i===p.length-1))return q;let a=p[(i-1+p.length)%p.length],b=p[(i+1)%p.length];return [(a[0]+2*q[0]+b[0])/4,(a[1]+2*q[1]+b[1])/4]});return p}
function crossings(p){let n=0;for(let i=0;i<p.length-1;i++)for(let j=i+2;j<p.length-1;j++){let [a,b,c,d]=[p[i],p[i+1],p[j],p[j+1]],f=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]);if(f(a,b,c)*f(a,b,d)<0&&f(c,d,a)*f(c,d,b)<0)n++}return n}
function traceInk(pts,fill,wide){let e=extent(pts),k=100/max(e.w+wide*2,e.h+wide*2,1),w=Math.ceil((e.w+wide*2)*k)+6,h=Math.ceil((e.h+wide*2)*k)+6,c=canvas(w,h),g=c.getContext('2d',{willReadFrequently:true}),X=x=>(x-e.a+wide)*k+3,Y=y=>(y-e.b+wide)*k+3;
 g.lineJoin=g.lineCap='round';g.lineWidth=max(2.5,wide*2*k);g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](X(p[0]),Y(p[1])));if(fill){g.closePath();g.fill('nonzero')}g.stroke();
 let d=g.getImageData(0,0,w,h).data,on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>110,s=null;for(let y=0;y<h&&!s;y++)for(let x=0;x<w;x++)if(on(x,y)){s=[x,y];break}if(!s)return null;
 let D=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],out=[],[x,y]=s,dir=6;for(let i=0;i<4000;i++){out.push([(x+.5-3)/k+e.a-wide,(y+.5-3)/k+e.b-wide]);let f=0;for(let j=0;j<8;j++){let q=(dir+6+j)%8;if(on(x+D[q][0],y+D[q][1])){x+=D[q][0];y+=D[q][1];dir=q;f=1;break}}if(!f||x===s[0]&&y===s[1]&&i>2)break}return out.length>8?out:null}
function shapeUp(pts,kind){ // -> {p outline in pixels, box, line}
 let r=extent(pts),dg=HY(r.w,r.h),L=pathLen(pts),raw=evenPts(pts,Math.min(140,max(12,round(L/3)))),gap=HY(pts[0][0]-pts.at(-1)[0],pts[0][1]-pts.at(-1)[1]),ar=poly(raw),x=crossings(raw),body=kind==='body'||kind==='head',thin=ar<.012*dg*dg+.02*L*dg*.2;
 let line=(gap>.42*dg&&ar<(body?.11:.2)*dg*dg||thin)&&L<4*dg||(kind==='mouth'&&gap>.3*dg);
 if(line){let w=dg*({body:.13,head:.14,legs:.1,four:.1,arm:.09,tail:.085,horn:.05,weapon:.05,mouth:.055}[kind]||.07);w=max(w,3.2);let q=traceInk(soften(raw,3,false),false,w);return q&&{p:soften(evenPts(q,64,true),3),line:true}}
 if(x>2||x&&ar<.3*r.w*r.h||L>3.2*2*(r.w+r.h)/2){let q=traceInk(raw,true,1);if(q)raw=q;ar=poly(raw);r=extent(raw)}
 if(ar>.875*r.w*r.h&&kind!=='eye')return {p:presetPoints(3,r.x,r.y,r.w,r.h),box:true};
 return {p:soften(evenPts(raw,64,true),kind==='eye'?7:2)}}
function inside(p,x,y){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[i],[u,v]=p[j];if(b>y!==v>y&&x<(u-a)*(y-b)/(v-b)+a)c=!c}return c}
/* a part drawn beside its owner is moved until they touch */
function seat(p,owners){let best=null;for(let d of owners){let o=outlineWorld(d).map(v=>{let s=screen(v);return [s.x,s.y]}),q=p.filter(a=>inside(o,a[0],a[1])),c=extent(o);if(q.length>1){let m=q.reduce((a,b)=>[a[0]+b[0]/q.length,a[1]+b[1]/q.length],[0,0]);return {p,at:m,d}}
  if(inside(p,c.x,c.y))return {p,at:[c.x,c.y],d};for(let a of p)for(let b of o){let l=HY(a[0]-b[0],a[1]-b[1]);if(!best||l<best.l)best={l,a,b,d,c}}}
 let {a,b,c,d}=best,k=HY(c.x-b[0],c.y-b[1])||1,pu=min(9,k*.2),at=[b[0]+(c.x-b[0])/k*pu,b[1]+(c.y-b[1])/k*pu],dx=at[0]-a[0],dy=at[1]-a[1];return {p:p.map(q=>[q[0]+dx,q[1]+dy]),at,d}}

function firstStroke(s){let e=ed,l=e.lesson,k=l.kind,st=makeStep();if(st==='alive'||!s.pts.length)return;if(k==='none'){l.kind=l.side?'four':'legs';k=l.kind;kindCol()}
 let pts=s.pts.map(p=>[p[0],p[1]]),r=extent(pts),tap=max(r.w,r.h)<9;
 if(tap){if(k!=='eye'&&k!=='mark')return toast('Press and drag to draw.');let z=.055*HY(...(q=>[q.w,q.h])(extent(outlineWorld(headOf()).map(v=>{let a=screen(v);return [a.x,a.y]}))));pts=presetPoints(1,r.x,r.y,z*1.6,z*2)}
 if(!tap&&max(r.w,r.h)<16&&st==='body')return toast('A little bigger.');
 let sh=shapeUp(pts,k);if(!sh||poly(sh.p)<9)return toast('Try that once more.');
 let snap=JSON.stringify([e.parts,l.step,l.kind,l.last,l.drew,e.sel]);if(e.parts.length>MAXP-4)return toast('That is as many parts as it can hold.');
 let ok=st==='body'?makeBody(sh):['eye','mouth','mark'].includes(k)?makeFace(sh,k):makeLimb(sh,k);if(!ok)return;
 l.hist.push(snap);e.dirty=true;l.drew++;l.last=ok.id;e.sel=ok.id;l.pop=1;rebuild();
 if(k==='eye'){l.kind='mouth';kindCol()}else if(k==='mouth'){l.kind='mark';kindCol()}
 firstUI();sfx('draw');sound('click',.75,1+.12*min(5,l.drew));if(st==='body'||st==='head'){voAt=0;voCache.delete(e.parts);speakAs(e.parts,'ask',.16,.22)}}
const thickOf=p=>2.7*poly(p)/max(.001,pathLen(p,true));
const px=()=>ed.span/H;
function localOut(p,c){let u=px();return p.map(([x,y])=>[(x-c.x)*u,(c.y-y)*u])}
const along=(v,t)=>v.addScaledVector(ed.dir,t-v.dot(ed.dir));
function makeBody(sh){let e=ed,l=e.lesson,b=extent(sh.p),p=localOut(sh.p,b),big=max(b.w,b.h)*px(),k=clamp(big,1.15,1.75)/big;p=p.map(q=>[q[0]*k,q[1]*k]);
 let c=plane(b.x,b.y),w=b.w*px()*k,h=b.h*px()*k,dep=sh.box?max(w,h)*(l.side?.24:.33):sh.line?min(w,h,thickOf(p)*.62):min(w,h)*(l.side?.36:.42);
 let d=newPart('Body',p,[0,0,0],dep,e.col,null,[0,0,0],cam.quaternion.toArray(),sh.box?1:0);e.parts=[d];
 /* the drawing stays under the pen while the page slides to fit */
 e.span*=k;e.target=e.target.clone().sub(c).multiplyScalar(k);return d}
function makeLimb(sh,k){let e=ed,l=e.lesson,side=l.side,B=e.parts.find(d=>d.type==='Body'),hd=e.parts.find(d=>d.type==='Head'),type={legs:'Leg',four:'Leg',wings:'Wing',wheels:'Wheel',head:'Head',arm:'Arm',horn:'Horn',tail:'Tail',wing:'Wing',weapon:'Weapon'}[k];
 let own=k==='horn'?[hd||B]:k==='weapon'?(q=>q.length?q:[B])(e.parts.filter(d=>d.type==='Arm')):[B],o0=screen(V()).x,bb=extent(outlineWorld(B).map(v=>{let a=screen(v);return [a.x,a.y]})),c0=extent(sh.p),single=k==='head'||k==='tail'||k==='weapon'||!side&&k!=='wheels'&&k!=='four'&&(k[0]!=='w')&&abs(c0.x-o0)<max(5,bb.w*(k==='horn'?.05:.07));
 if(!side&&(k==='head'||single&&k!=='weapon'&&k!=='tail')&&abs(c0.x-o0)<bb.w*.2)sh.p=sh.p.map(q=>[q[0]+o0-c0.x,q[1]]);
 if(k==='wheels'){let b=extent(sh.p),z=(b.w+b.h)/2;if(b.w/b.h>.6&&b.w/b.h<1.6&&!sh.box&&!sh.line)sh.p=presetPoints(1,b.x,b.y,z,z)}
 let q=seat(sh.p,own),off=0;
 /* legs reach up into a round belly, so none of them hang beside it */
 if(type==='Leg'&&!single&&(side||k==='four')){let o=outlineWorld(B).map(v=>{let a=screen(v);return [a.x,a.y]}),lx=clamp(q.at[0],bb.a+2,bb.c-2),ys=[];o.forEach((a,i)=>{let b=o[(i+1)%o.length];if(a[0]>lx!==b[0]>lx)ys.push(mix(a[1],b[1],(lx-a[0])/(b[0]-a[0])))});let y0=min(...ys),y1=max(...ys);if(ys.length>1){let hh=(y1-y0)/2,f=B.form?1:clamp(hh*2/bb.h,.45,1),want=B.form?y1-min(8,hh*.4):y0+hh*1.74,e2=extent(q.p),d=e2.b-want;off=f;if(d>0)q.p=q.p.map(a=>[a[0],a[1]-d*(1-(a[1]-e2.b)/max(1,e2.h))]),q.at=[q.at[0],want+2]}}
 let b=extent(q.p),p=localOut(q.p,b),w=b.w*px(),h=b.h*px(),mn=min(w,h,thickOf(p)),pos=plane(b.x,b.y,V()),jo=plane(q.at[0],q.at[1],V()),quat=cam.quaternion.clone(),body=B.dep,
 dep={Leg:mn*(sh.box?.5:.48),Head:sh.box?max(w,h)*(side?.24:.3):mn*(side?.4:.44),Arm:mn*.46,Horn:mn*.42,Tail:mn*.42,Wing:max(.02,mn*.09),Wheel:mn*.16,Weapon:max(.02,mn*.3)}[type],par=q.d,made=[];
 let place=(t)=>{along(pos,t);along(jo,t)};
 if(k==='tail'&&!side){ /* seen from the front, a tail runs away from you */
  let s=pos.x>=jo.x?1:-1,dx=pos.x-jo.x,rot=Q().setFromAxisAngle(V(0,1,0),s*PI/2);quat=rot.multiply(quat);let z=-body*.75;jo.set(0,jo.y,z);pos.set(0,pos.y,z-abs(dx))}
 else if(k==='wheels'&&!side){let s=pos.x<0?-1:1;quat=Q().setFromAxisAngle(V(0,1,0),PI/2);pos.x=s*max(abs(jo.x),bb.w*px()*.5)+s*dep*.6;jo.x=pos.x;jo.y=pos.y;if(body<w*.62){B.dep=w*.62;body=B.dep}pos.z=jo.z=max(body-w*.42,w*.52)}
 else if(k==='wheels'){place(body+dep*.7);jo.copy(pos)}
 else if(side&&!single)place(type==='Leg'?B.form?max(body-dep*1.05,body*.45):body*(off||1)*.52:type==='Arm'?body*.92:type==='Horn'?par.dep*.45:body*.7);
 else if(k==='four'){let need=max(bb.w*px()*.3,mn*1.3);if(body<need){B.dep=need;body=need}place(B.form?max(body-dep*1.1,dep*1.1):max(body*(off||1)*.56,dep*1.1))}
 else if(k==='weapon'){let a=V(...par.pos).dot(e.dir);place(par.type==='Arm'?a:body*.9)}
 else if(k==='wings'||k==='wing')place(-body*.45);
 if(type==='Leg'&&single){pos.x=jo.x=0}
 if(type==='Head'){pos.x=side?0:pos.x;jo.x=side?0:jo.x}
 let d=newPart(type,p,pos.toArray(),dep,e.col,par.id,jo.toArray(),quat.toArray(),k==='wheels'||sh.box?1:0);e.parts.push(d);made.push(d);
 if(!single){let spec=mirrorSpec();let t=mirroredData(d,uid(),spec);e.parts.push(t);made.push(t)}
 if((k==='four'||k==='wheels')&&!side){let cp=made.map(x=>{let y=copy(x);y.id=uid();y.pos[2]*=-1;y.joint[2]*=-1;return y});if(cp[1]){cp[0].twin=cp[1].id;cp[1].twin=cp[0].id}e.parts.push(...cp)}
 return d}
function makeFace(sh,k){let e=ed,l=e.lesson,hd=headOf(),b=extent(sh.p),mid=(q=>[q.x,q.y])(extent(outlineWorld(hd).map(v=>{let a=screen(v);return [a.x,a.y]}))),x=b.x,y=b.y,h=null;
 e.model.root.scale.setScalar(1);e.model.root.updateMatrixWorld(true);for(let i=0;i<=16&&!h;i++){let u=mix(b.x,mid[0],i/16),v=mix(b.y,mid[1],i/16);h=hit(u,v);x=u;y=v}if(!h){toast('Draw it on your creature.');return null}
 let dx=x-b.x,dy=y-b.y,P=sh.p.map(q=>[q[0]+dx,q[1]+dy]),c=extent(P),t0=h.point.dot(e.dir),ts=P.filter((_,i)=>i%8===0).map(q=>hit(q[0],q[1])?.point.dot(e.dir)).filter(v=>v!==undefined&&t0-v<.5),lo=min(t0,...ts),t=mix(t0,lo,.6),mn=min(c.w,c.h)*px(),pid=h.object.userData.id;
 if(atPart(pid)?.type==='Decoration'&&k==='mark')pid=atPart(pid).id;else if(!['Head','Body','Decoration'].includes(atPart(pid)?.type))pid=hd.id;
 let o0=screen(V()).x,single=k!=='eye'||!l.side&&abs(c.x-mid[0])<max(3.5,extent(outlineWorld(hd).map(v=>{let a=screen(v);return [a.x,a.y]})).w*.055);
 if(!l.side&&k!=='mark'&&single&&abs(c.x-o0)<9)c={...c},P=P.map(q=>[q[0]+o0-c.x,q[1]]),c=extent(P);
 let pos=along(plane(c.x,c.y),t),dep=max(k==='eye'?mn*.28:.022,t0-t+.028),jo=pos.clone(),pr=localOut(P,c);
 /* from the side, a mouth goes right through so both cheeks show it */
 if(l.side&&k==='mouth'){dep=abs(t0)+.02;pos=along(pos,0);jo=pos.clone()}
 let d=newPart({eye:'Eye',mouth:'Jaw',mark:'Decoration'}[k],pr,pos.toArray(),dep,e.col,pid,jo.toArray(),cam.quaternion.toArray(),sh.box&&k==='mark'?1:0);e.parts.push(d);
 if(!single||l.side&&k==='mark')e.parts.push(mirroredData(d,uid(),mirrorSpec()));return d}

/* ---------- on the drawing board ---------- */
function ghostStroke(){let e=ed,l=e.lesson,k=l.kind,b=visibleBounds(),n=[],go=(f,m=40)=>{for(let i=0;i<=m;i++)n.push(f(i/m))};
 if(k==='body'){let c={x:b.cx,y:b.mid},r=min(b.w,b.h)*.27;go(t=>{let a=t*TAU-PI/2;return [c.x+cos(a)*r*(1.12+.07*sin(a*3)),c.y+sin(a)*r*(.9+.06*cos(a*2))]});return n}
 let P=d=>extent(outlineWorld(d).map(v=>{let s=screen(v);return [s.x,s.y]})),B=P(e.parts[0]),h=P(headOf()),z=min(B.w,B.h),u=.62/px();
 if(k==='legs'||k==='four')go(t=>[B.x+B.w*.28+(t>.8?(t-.8)*u*.8:0),B.d-z*.12+min(t,.8)*u*.95],24);
 else if(k==='wheels'){let r=u*.28;go(t=>[B.x+B.w*.42+cos(t*TAU-PI/2)*r,B.d+r*.55+sin(t*TAU-PI/2)*r])}
 else if(k==='wings'||k==='wing')go(t=>{let a=t*TAU+PI;return [B.c-B.w*.12+(1+cos(a))*u*.6,B.y-B.h*.15-(1+cos(a))*u*.18+sin(a)*u*.24]});
 else if(k==='head'){let r=u*.42;go(t=>{let a=t*TAU+PI/2;return [(l.side?B.c-B.w*.1:B.x)+cos(a)*r,B.b-r*.72+sin(a)*r*.9]})}
 else if(k==='eye'){let r=min(h.w,h.h)*.09;go(t=>[h.x+(l.side?.18:.2)*h.w+cos(t*TAU)*r,h.y-h.h*.1+sin(t*TAU)*r*1.3])}
 else if(k==='mouth')go(t=>[h.x+(l.side?h.w*.28:0)+(t-.5)*h.w*.34,h.y+h.h*.2+sin(t*PI)*h.h*.09],20);
 else if(k==='arm')go(t=>[B.c-B.w*.08+t*u*.8,B.y+B.h*.02+sin(t*PI*.8)*u*.2],20);
 else if(k==='horn')go(t=>[h.x+h.w*.2+t*u*.24,h.b+h.h*.06-t*u*.5],16);
 else if(k==='tail')go(t=>l.side?[B.a+B.w*.06-t*u*.8,B.y-B.h*.1-sin(t*PI*.6)*u*.35]:[B.c-B.w*.06+t*u*.8,B.d-B.h*.3-sin(t*PI*.6)*u*.35],20);
 else return null;return n}
function firstOverlay(s){let e=ed,l=e.lesson;if(!e.parts.length&&!s){let b=visibleBounds();boardTag(l.side?'It will face this way  →':'It will face you',b.cx,b.bot-22)}
 if(s?.m===0&&s.pts.length){let w=5,P=s.pts.map(p=>[p[0],p[1]]);boardPath(P,navyInk,w+3.4);boardPath(P,e.col,w);let o=screen(V()).x;if(e.parts.length&&!l.side&&!['head','tail','weapon','mouth','mark'].includes(l.kind)&&abs(extent(P).x-o)>5)boardPath(P.map(p=>[2*o-p[0],p[1]]),tealInk+'a0',2,'',[4,5]);return}
 if(s||l.drew||l.kind==='none')return;let g=ghostStroke();if(!g)return;let t=(clock*.42)%1.25,n=max(2,Math.ceil(min(1,t)*g.length)),q=g.slice(0,n),p=q.at(-1);boardPath(g,'#17334955',1.6,'',[3,6]);boardPath(q,navyInk,3);boardCircle({x:p[0],y:p[1]},6.5,honey,navyInk,2)}

function firstAction(a,k){let e=ed,l=e.lesson,put=()=>{stepIn();firstUI()};
 switch(a){
 case 'fExit':case 'exitStudio':if(e.parts.length)return promptYes('Leave this drawing?','It has not been saved yet.','leave','Discard'),true;return leaveStudio(),true;
 case 'fNext':if(!e.parts.length)return true;l.step=min(makeSteps.length-1,l.step+1);sound('click',.7,1.3);put();return true;
 case 'fBack':if(makeStep()==='alive')l.name=$('fName').value;l.step=max(0,l.step-1);put();return true;
 case 'fUndo':case 'undo':{if(makeStep()==='alive'||!l.hist.length)return true;let q=JSON.parse(l.hist.pop());[e.parts,l.step,,l.last,l.drew,e.sel]=q;let kind=q[2];rebuild();stepIn();l.kind=kind;l.drew=q[4];l.last=q[3];kindCol();firstUI();sound('click',.6,.8);return true}
 case 'fSide':{let v=!!+k;if(v===l.side)return true;l.side=v;l.hist=[];e.parts=[];l.drew=0;l.last='';rebuild();e.yaw=v?-PI/2:0;firstUI();firstFit();return true}
 case 'fKind':l.kind=k;l.last='';l.drew=0;kindCol();firstUI();return true;
 case 'fForm':{let d=atPart(l.last),t=twin(d);if(d){for(let x of e.parts)if(x===d||x===t||x.type===d.type&&x.p.length===d.p.length&&x.dep===d.dep)x.form=+k;l.pop=.7;rebuild();firstUI()}return true}
 case 'fStudio':{let p=copy(e.parts);let h=e.h,f=e.from;studio(null,f);if(p.length){ed.parts=p;ed.sel=p[0].id;ed.type=2;ed.dirty=true;ed.mode=0;rebuild();studioUI();fit()}return true}
 case 'fPic':askPicture(m=>{studio(null,e.from);pictureStart(m)});return true;
 case 'fGo':return firstGo(),true}
 return !['col','anim','swing','leave','close'].includes(a)}
function firstDeep(v){let e=ed,l=e.lesson,d=atPart(l.last);if(!d)return;e.sel=d.id;let same=e.parts.filter(x=>x!==d&&x.type===d.type&&x.dep===d.dep&&x.p.length===d.p.length);setDeep(v);for(let x of same)x.dep=d.dep;rebuild();firstGoal()}
document.addEventListener('input',e=>{if(e.target.id==='fDeep'&&isFirst())firstDeep(+e.target.value)});
function firstGo(){let e=ed,h=e.h;h.name=$('fName').value.trim()||e.lesson.name;h.parts=copy(e.parts);h.symmetry={on:true,axis:0,anchor:''};db.team.push(h);db.active=db.team.length-1;save();if(newcomer())startPage();else{sanctuary();toast('Welcome home, '+h.name+'!')}}

