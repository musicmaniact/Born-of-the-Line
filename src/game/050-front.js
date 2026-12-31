/* ================================================================
   FRONT · which way it faces, a dot where every part connects,
   and wings that open from the shoulder
   ================================================================ */
/* the picture says which way it faces: head, tail, beak, eye and wing all have a vote */
function pwFacing(){let p=pw,P=p.P,B=P.find(q=>q.role==='Body')||P[0],was=p.face0||p.o.face||'you';if(!B)return was;let b=[1e9,0];for(let q of P){b[0]=min(b[0],q.b[0]);b[1]=max(b[1],q.b[2])}let FW=max(8,b[1]-b[0]),hd=P.filter(q=>q.role==='Head'&&q!==B).sort((a,c)=>c.n-a.n)[0],eyes=P.filter(q=>q.role==='Eye'),arms=P.filter(q=>q.role==='Arm'&&!q.over),legs=P.filter(q=>q.role==='Leg'&&!q.over).length,s=0;
 let tl=P.find(q=>q.role==='Tail'&&!q.over);if(hd&&tl){let a=(hd.c[0]-B.c[0])/FW,z=(tl.c[0]-B.c[0])/FW;if(a*z<0&&abs(a-z)>.35)return a<0?'left':'right'}
 let toe=pwToes(),lone=arms.length+P.filter(q=>q.role==='Arm'&&q.over).length===1;
 let two=eyes.length>1||arms.length===2&&(arms[0].c[0]-B.c[0])*(arms[1].c[0]-B.c[0])<0||P.filter(q=>q.role==='Wing'&&!q.over).length===2;
 if(two&&!p.side)return 'you';if(abs(toe)>.10)s+=clamp(toe,-.4,.4)*4;
 if(hd){s+=(hd.c[0]-B.c[0])/FW*3;s+=pwSnout(hd)*1.3}else if(!two&&!arms.length)s+=pwTopLean(B)*2.4;
 for(let q of P)if(['Tail'].includes(q.role)&&!q.over)s-=(q.c[0]-B.c[0])/FW*3;
 if(eyes.length===1){let f=hd||B;s+=(eyes[0].c[0]-f.c[0])/max(6,f.b[2]-f.b[0])*(hd?1.6:2.4)}
 for(let q of P)if(q.role==='Jaw'){let f=hd||B;s+=(q.c[0]-f.c[0])/max(6,f.b[2]-f.b[0])*1.4}
 let w=P.find(q=>q.role==='Wing'&&q.over);if(w)s+=clamp((B.c[0]-w.c[0])/FW,-.3,.3)*2;
 if(p.side||legs>2)return abs(s)<.05&&was!=='you'?was:s<0?'left':'right';return abs(s)>(lone?.18:.5)?s<0?'left':'right':was}
/* a bird or a beast seen from the side with no head found: the raised end is the head, the low end the tail */
function pwSideOn(){let p=pw,{w,h,lab}=p,P=p.P,B=P.find(q=>q.role==='Body'&&!q.up)||P.find(q=>q.role==='Body');if(!B||p.side||P.some(q=>q.role==='Head'||q.hand||q.over&&['Eye','Jaw'].includes(q.role)&&P.filter(z=>z.role===q.role).length>1))return;let arms=P.filter(q=>q.role==='Arm'&&!q.over);if(arms.length>2||P.some(q=>q.role==='Leg')&&P.filter(q=>q.role==='Leg').length>2)return;
 let y0=B.b[1],y1=B.b[3],x0=B.b[0],x1=B.b[2],BH=y1-y0+1;for(let q of arms){x0=min(x0,q.b[0]);x1=max(x1,q.b[2])}let FW=x1-x0+1;if(FW<BH*.85)return;let lean=pwTopLean(B),s=lean<0?-1:1;if(abs(lean)<.16)return;
 if(arms.length===2){let dy=abs(arms[0].c[1]-arms[1].c[1]);if(dy<BH*.22)return}
 let M=pwOwn(B),D=seeDist(M,w,h),best=-1,bi=0;for(let y=y0;y<y0+BH*.36;y++)for(let x=B.b[0];x<=B.b[2];x++){let i=y*w+x;if(!M[i])continue;let r=1e9;/* the first full round shape from the top */if(D[i]>=D[i-1]&&D[i]>=D[i+1]&&D[i]>=D[i-w]&&D[i]>=D[i+w]&&D[i]>BH*.06){let up=y-y0;if(up<D[i]*1.35){let v=D[i]*(1-abs(up-D[i])/D[i]*.5);if(v>best){best=v;bi=i}}}}if(best<0)return;
 let R=D[bi],hx=bi%w,hy=Math.floor(bi/w),id=max(...P.map(q=>q.id))+1,nx=-s*.45,ny=.89,n=0;for(let y=y0;y<=y1;y++)for(let x=B.b[0];x<=B.b[2];x++){let i=y*w+x;if(M[i]&&(x-hx)*nx+(y-hy)*ny<R*.92&&HY(x-hx,y-hy)<R*3.2){lab[i]=id;n++}}if(n<40)return;
 let H0={id,role:'Head',up:B.id,over:0,j:[hx+nx*R*.92,hy+ny*R*.92],c:[hx,hy]};P.push(H0);for(let q of arms){if((q.c[0]-B.c[0])*s>0&&q.c[1]<y0+BH*.5){if(q.n<n*.5){for(let i=0;i<lab.length;i++)if(lab[i]===q.id)lab[i]=id;q.gone=1}}else q.role='Tail'}p.P=P.filter(q=>!q.gone);for(let q of p.P)if(q!==H0&&q.up===B.id&&q.over&&(q.c[1]<hy+R*.9)&&HY(q.c[0]-hx,q.c[1]-hy)<R*1.6){q.up=id;q.over=id}p.side=true;p.face0=s<0?'left':'right';p.R=null;pwTally()}
/* a beak or a muzzle: the side of a head that reaches out further, low on the head, not on top */
function pwSnout(q){let p=pw,h0=q.b[3]-q.b[1]+1,l=1e9,r=-1,sx=0,c=0;for(let y=q.b[1];y<=q.b[3];y++)for(let x=q.b[0];x<=q.b[2];x++)if(p.lab[y*p.w+x]===q.id){if(y<q.b[1]+h0*.75){l=min(l,x);r=max(r,x)}sx+=x;c++}if(!c||r<l)return 0;let m=sx/c;return ((r-m)-(m-l))/(r-l+1)}
/* one shape with no head named yet: the raised end is most likely the head */
function pwTopLean(q){let p=pw,h0=q.b[3]-q.b[1]+1,w0=q.b[2]-q.b[0]+1,a=0,n=0,m=0,c=0;if(w0<h0*.62)return 0;for(let y=q.b[1];y<=q.b[3];y++)for(let x=q.b[0];x<=q.b[2];x++)if(p.lab[y*p.w+x]===q.id){m+=x;c++;if(y<q.b[1]+h0*.16){a+=x;n++}}return n&&c?(a/n-m/c)/w0:0}
const pwFaces=[['left','Left','back'],['right','Right','next'],['you','At me','eye'],['away','Away','up']];
const pwFaceUI=t=>`<div class="faceAsk"><b>${t}</b>${seg('pwFace',pwFaces,pw.o.face)}</div>`;
/* the arrow painted over the picture */
function pwFrontDraw(g,S){let p=pw;if(p.step!==1||p.tool!=='front'||!p.P.length)return;let b=[1e9,1e9,0,0];for(let q of p.P)b=[min(b[0],q.b[0]),min(b[1],q.b[1]),max(b[2],q.b[2]),max(b[3],q.b[3])];let a=S([b[0],b[1]]),z=S([b[2],b[3]]),cx=(a[0]+z[0])/2,cy=(a[1]+z[1])/2,f=p.o.face,d=f==='left'?[-1,0]:f==='right'?[1,0]:f==='away'?[0,-1]:[0,1],L=min(150,max(70,(z[0]-a[0])*.42)),x0=cx-d[0]*L*.35,y0=cy-d[1]*L*.35,x1=cx+d[0]*L,y1=cy+d[1]*L*(d[1]?.8:1),nx=-d[1],ny=d[0],hw=13,hd=34;
 g.beginPath();for(let [i,[u,v]] of [[0,-hw],[1,-hw],[1,-hw*2.3],[2,0],[1,hw*2.3],[1,hw],[0,hw]].entries()){let bx=u===0?x0:u===1?x1-d[0]*hd:x1,by=u===0?y0:u===1?y1-d[1]*hd:y1;g[i?'lineTo':'moveTo'](bx+nx*v,by+ny*v)}g.closePath();g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#14263f';g.stroke();g.fillStyle='#ffd04a';g.fill();
 g.font='800 15px DM,sans-serif';g.textAlign='center';g.textBaseline='middle';let t=f==='you'?'Front, facing you':f==='away'?'Front, facing away':'Front',w=g.measureText(t).width+22,X=clamp(x1+d[0]*(w/2+12),w/2+6,innerWidth-w/2-6),Y=y1+d[1]*22+(d[0]?0:4);g.fillStyle='#14263f';g.beginPath();g.roundRect(X-w/2,Y-14,w,28,14);g.fill();g.fillStyle='#fffaf0';g.fillText(t,X,Y+1)}

/* ---------- the arrow on the floor, and the little compass ---------- */
let frontMesh=null;
function frontArrow(){if(frontMesh)return frontMesh;let c=canvas(320,380),g=c.getContext('2d');g.lineJoin='round';g.translate(160,0);g.beginPath();for(let [i,[x,y]] of [[-34,16],[34,16],[34,150],[92,150],[0,262],[-92,150],[-34,150]].entries())g[i?'lineTo':'moveTo'](x,y);g.closePath();g.lineWidth=20;g.strokeStyle='#14263f';g.stroke();g.fillStyle='#ffd04a';g.fill();g.fillStyle='#14263f';g.font='800 82px DM,sans-serif';g.textAlign='center';g.lineWidth=14;g.strokeStyle='#fffaf0';g.strokeText('FRONT',0,352);g.fillText('FRONT',0,352);
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(new T.PlaneGeometry(1,1.19),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}));m.rotation.x=-PI/2;m.renderOrder=-1;m.geometry.userData.keep=true;m.userData.keep=true;return frontMesh=m}
function frontTick(){let e=ed,ok=e&&!e.hub&&!e.lesson&&!e.show&&!isFirst()&&e.parts.length&&e.model?.dims;let m=frontMesh;if(!ok){if(m?.parent)m.parent.remove(m);frontSpin();return}m=frontArrow();if(m.parent!==sc)sc.add(m);let d=e.model.dims,b=d.bb,k=clamp(d.total*.32,.18,1.6);m.scale.setScalar(k);m.position.set((b.min.x+b.max.x)/2,b.min.y+.004,b.max.z+k*.66);m.visible=e.pitch>-.02||true;frontSpin()}
const frontSays=yaw=>{let a=((yaw/(PI/2)%4)+4.5)%4|0;return ['Front','Side','Back','Side'][a]};
function frontSpin(){let a=document.querySelector('.compass i');if(!a||!ed)return;let y=ed.yaw;a.style.transform=`rotate(${Math.atan2(-sin(y),-cos(y))}rad)`;let t=frontSays(y),q=document.querySelector('.compass em');if(q&&q.textContent!==t)q.textContent=t}
/* it looks backwards when the head is behind the body, or the tail is in front */
function looksBack(l){let B=l.find(d=>d.type==='Body')||l[0];if(!B||l.some(d=>d.rg))return false;let D=dimensions(l),z=d=>(d.pos[2]-B.pos[2])/max(.2,D.sz.z),h=l.filter(d=>d.type==='Head'),t=l.filter(d=>d.type==='Tail'),s=0;if(h.length)s+=h.reduce((a,d)=>a+z(d),0)/h.length;if(t.length)s-=t.reduce((a,d)=>a+z(d),0)/t.length;return s<-.2}
/* turn the whole creature on the spot; what it looks like stays, what counts as its front changes */
function turnFront(k){let e=ed;if(!e.parts.length||hasRig())return toast('A skeleton already knows its front.');k=((round(k)%4)+4)%4;if(!k)return toast('That side is already the front.');checkpoint();let c=V(...e.parts[0].pos),q=Q().setFromAxisAngle(V(0,1,0),k*PI/2),odd=k%2;for(let d of e.parts){for(let f of ['pos','joint'])d[f]=V(...d[f]).sub(c).applyQuaternion(q).add(c).toArray();d.q=q.clone().multiply(Q(...d.q)).normalize().toArray();if(d.twin&&odd&&(d.ma===0||d.ma===2)){d.ma=2-d.ma}if(d.twin)delete d.mc}
 for(let d of e.parts){let t=twin(d);if(t&&!atPart(d.maRoot)&&(d.ma===0||d.ma===2))d.mc=(d.pos[d.ma]+t.pos[d.ma])/2}
 e.yaw-=k*PI/2*-1;e.dirty=true;rebuild();studioUI();fit();sfx('coin')}
function faceHud(){let e=ed;document.querySelector('.faceBox')?.remove();if(!e||e.hub||e.lesson||e.show||pw||!e.parts.length||isFirst())return;let host=ui.querySelector('.sSide')||ui.querySelector('.sHead')||ui,back=!e.faceSaid&&looksBack(e.parts);
 let c=document.createElement('div');c.innerHTML=`<button class="compass" data-do="faceTap" aria-label="Which way is the front?"><i></i><em></em></button>`;let q=c.firstChild;if(!host.querySelector('.compass'))host.append(q);
 if(e.faceOpen||back){let p=document.createElement('div');p.className='faceBox paper active pass';p.innerHTML=back&&!e.faceOpen?`<b>Is it facing backwards?</b><p>The yellow arrow shows where it will walk.</p><div class="row">${btn('faceNo','It is right')}${btn('faceFlip','Flip it','spin','main')}</div>`:`<div class="flex"><b class="grow">Where is its front?</b>${ic('faceTap','x','Close','btn')}</div><p>It walks the way the yellow arrow points.</p><div class="row">${btn('faceLook','See the front','eye')}${btn('faceFlip','Flip it','spin','main')}</div>${btn('faceHere','The side I see now is the front','ok','btn wide')}`;ui.append(p)}frontSpin()}
function frontAct(a,k){let e=ed,p=pw;if(a==='pwFace'&&p&&!p.busy){p.o.face=k;p.o.fset=1;p.stamp=Math.random();sfx('click');if(p.step===2)pwLife();else pwUI();return true}
 if(p&&a==='boneTo'&&!p.busy){let b=pwBoneList().find(z=>pwBoneKey(z)===p.bsel);if(!b)return true;p.sel=b.q.id;p.link=p.link?'':'up';if(!p.link)p.sel=0;pwUI();return true}
 if(!e||p)return false;switch(a){case 'faceTap':e.faceOpen=!e.faceOpen;e.faceSaid=1;faceHud();return true;case 'faceNo':e.faceSaid=1;faceHud();return true;
 case 'faceFlip':e.faceSaid=1;turnFront(2);toast('Turned around.',1300);return true;case 'faceLook':e.yaw=e.mode===0||e.mode===3?0:.35;e.pitch=.06;studioCamera();return true;
 case 'faceHere':turnFront(-round(e.yaw/(PI/2)));return true;
 case 'movePins':e.linking=0;e.mode=+k;studioUI();fit();return true;case 'pinTo':e.linking=e.linking?0:1;studioUI();return true}return false}

/* ---------- connection points in the Studio ---------- */
const pinned=()=>ed.parts.filter(d=>!d.rg&&d.parent&&atPart(d.parent));
function pinAt(x,y,r=28){let b=null;for(let d of pinned()){let j=screen(V(...d.joint)),q=HY(j.x-x,j.y-y)-(d.id===ed.sel?7:0);if(q<r){r=q;b=d}}return b}
function pinsDraw(){let e=ed,l=pinned(),near=[];for(let d of l){let j=screen(V(...d.joint)),u=atPart(d.parent),c=screen(V(...u.pos)),on=d.id===e.sel;boardPath([j,c],on?'#eb8d16':'#14263f66',on?2.4:1.3,'',[4,4]);}
 for(let d of l.slice().sort((a,b)=>(a.id===e.sel)-(b.id===e.sel))){let j=screen(V(...d.joint)),on=d.id===e.sel;boardCircle(j,on?11:8,on?'#ffffff':'#ffd04a','#14263f',3)}
 let d=atPart(e.sel);if(d&&!d.rg&&d.parent){let j=screen(V(...d.joint));boardTag((easyNames.find(q=>q[0]===easyOf(d))?.[1]||d.type)+' connects here',j.x,j.y-26)}}
/* give a part a new parent */
function pinLink(id){let e=ed,d=selected(),u=atPart(id);e.linking=0;if(!d||!u||u===d||branch(d).includes(u)){toast(u===d?'Pick a different part.':'That part already hangs from this one.');return studioUI()}checkpoint();if(d===e.parts[0]||!d.parent){toast('Everything else connects to this part.');return studioUI()}d.parent=u.id;syncPairs([d],'parent');sortParts(e.parts);rebuild();studioUI();sfx('coin');toast('Connected to '+(easyNames.find(q=>q[0]===easyOf(u))?.[1]||u.type).toLowerCase()+'.',1300)}
function pinsPane(){let e=ed,d=selected(),u=d&&atPart(d.parent),nm=q=>easyNames.find(z=>z[0]===easyOf(q))?.[1]||q.type;
 if(e.linking)return `<p class="easyAsk"><b>Tap the part it connects to.</b></p>${btn('pinTo','Cancel','','btn wide')}`;
 if(!d||d.rg||!u)return `<p class="easyAsk"><span>Every part has a dot where it connects. <b>Drag a dot</b> to move it.</span></p>`;
 return `<p class="easyAsk"><span><b>${nm(d)}</b> connects to <b>${nm(u)}</b>. It turns around the dot.</span></p>${btn('pinTo','Connect it to another part','link','btn wide')}`}
const moveTabs=()=>`<div class="mb6">${seg('shTab',[[4,'Body','shape'],[1,'Move','move'],[3,'Joints','joint']],ed.mode)}</div>`;

/* ---------- wings ---------- */
/* a wing drawn flat on the side of a body unfolds from its shoulder; a kit wing or one drawn spread keeps its own way */
function wingSet(n){let d=n.d;n.wg=0;if(d.kit||d.rg||n.up?.cl==='wing')return;let q=Q(...d.q),N=V(0,0,1).applyQuaternion(q);if(abs(N.x)<.72)return;let bx=(n.up?.d||d).pos[0],ox=d.pos[0]-bx,sd=abs(ox)>1e-4?Math.sign(ox):d.flip?-1:1,J=V(...d.joint),best=0,tip=null;for(let a of d.p){let v=V(a[0],a[1],0).applyQuaternion(q).add(V(...d.pos)).sub(J);v.x=0;let l=v.length();if(l>best){best=l;tip=v.clone()}}if(!tip||best<1e-3)return;let T0=tip.normalize(),N0=V(sd,0,0),U0=V().crossVectors(N0,T0),T1=V(sd*.97,.04,-.24).normalize(),N1=V(0,1,0),U1;N1.addScaledVector(T1,-N1.dot(T1)).normalize();U1=V().crossVectors(N1,T1);
 let a=new T.Matrix4().makeBasis(T0,U0,N0),b=new T.Matrix4().makeBasis(T1,U1,N1);n.wg={q:Q().setFromRotationMatrix(b.multiply(a.transpose())),op:0,sd}}
function wingPose(n,o,air,run,tt,dt,r,S,isA,ak,aL,aH,env){let w=n.wg,sd=w.sd,want=air>.35?1:o==='flap'?.8:o==='display'?.95:o==='flutter'?.55:o==='fold'?0:.05+.14*run,rate=o==='flutter'&&air<=.35?5:air>.35?(o==='glide'?.5:2.1):o==='flap'?1.5:.5;if(isA)want=max(want,min(1,env*1.4));
 w.op+=(want-w.op)*(1-Math.exp(-dt*(want>w.op?9:5)));w.ph=fr1((w.ph||0)+dt*rate*(n.gr.d.mv?.s??1));let up=w.ph,beat=up<.42?cos(PI*up/.42):-cos(PI*(up-.42)/.58),amp=(air>.35?(o==='glide'?.12:.62):o==='flap'?.5:o==='display'?.06:.10)*r*w.op,lift=.16*w.op,ang=beat*amp+lift;if(isA&&(ak==='gust'||ak==='edge'))ang=ang*(1-env)+(1.05*aL-.75*aH);
 let tw=-.26*sin(TAU*up)*w.op*(air>.35?1:.4);n.ql.copy(Q().setFromAxisAngle(V(0,0,1),sd*ang)).multiply(Q().setFromAxisAngle(V(1,0,0),tw)).multiply(Q().slerp(w.q,w.op*w.op*(3-2*w.op)));if(w.op<.3){let k=(.3-w.op)/.3;n.ql.multiply(Q().setFromAxisAngle(V(0,0,1),sd*(.02+.02*sin(tt*1.7))*k))}}
/* the shoulder of a wing in a picture */
function pwWingRoot(q){let p=pw,u=p.P.find(z=>z.id===q.up)||p.P[0],f=p.o.face,side=f==='left'||f==='right',c=[0,0,0],xx=0,yy=0,xy=0;let own=[];for(let y=q.b[1];y<=q.b[3];y++)for(let x=q.b[0];x<=q.b[2];x++)if(p.lab[y*p.w+x]===q.id){own.push(x,y);c[0]+=x;c[1]+=y;c[2]++}if(c[2]<12)return;let mx=c[0]/c[2],my=c[1]/c[2];for(let i=0;i<own.length;i+=2){let a=own[i]-mx,b=own[i+1]-my;xx+=a*a;yy+=b*b;xy+=a*b}let an=.5*Math.atan2(2*xy,xx-yy),d=[cos(an),sin(an)],lo=1e9,hi=-1e9;for(let i=0;i<own.length;i+=2){let t=(own[i]-mx)*d[0]+(own[i+1]-my)*d[1];lo=min(lo,t);hi=max(hi,t)}
 let E=[lo,hi].map(t=>[mx+d[0]*t*.80,my+d[1]*t*.80]),pick;if(side&&q.over){let s=f==='left'?-1:1;pick=abs(d[0])>.35?(E[0][0]*s>E[1][0]*s?0:1):E[0][1]>E[1][1]?0:1}else{let D=e=>{let b=1e9;for(let y=u.b[1];y<=u.b[3];y+=2)for(let x=u.b[0];x<=u.b[2];x+=2)if(p.lab[y*p.w+x]===u.id)b=min(b,(x-e[0])**2+(y-e[1])**2);return b};pick=q.over?(HY(E[0][0]-u.c[0],E[0][1]-u.c[1])<HY(E[1][0]-u.c[0],E[1][1]-u.c[1])?0:1):D(E[0])<D(E[1])?0:1}q.j=E[pick]}
