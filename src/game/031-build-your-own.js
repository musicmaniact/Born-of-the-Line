/* ================================================================
   BUILD YOUR OWN · a skeleton or a blank page, never a finished body
   Draw over the bones: each shape follows the bone it covers and
   splits at the joints, so a drawn arm bends at the elbow
   ================================================================ */
const skelKinds=[
 ['Two legs',[['hero','Upright'],['brute','Heavyweight'],['sprite','Small and round'],['mech','Broad and square'],['gorilla','Long arms'],['fourarm','Four arms'],['twohead','Two heads'],['raptor','Raptor'],['avian','Bird'],['hopper','Hopper']]],
 ['Four legs',[['beast','Big cat'],['horse','Horse'],['longneck','Long neck'],['lizard','Lizard'],['dragon','Dragon'],['centaur','Centaur']]],
 ['Six or more legs',[['ant','Six legs'],['arachnid','Spider'],['centipede','Centipede']]],
 ['No legs',[['serpent','Snake'],['naga','Half snake'],['kraken','Octopus'],['spine','Just a spine'],['one','One bone']]]];
const skelName=Object.fromEntries(skelKinds.flatMap(k=>k[1])),sideOn=new Set(['beast','horse','longneck','lizard','dragon','centaur','ant','centipede','serpent','raptor','hopper']);
const skelCard=(id,n,on='')=>btn('skel:'+id,thumbImg('fr:'+id)+`<span>${esc(n)}</span>`,'','card '+on);
function buildHub(from){if(db.team.length>=24&&!hero())return;studio(null,from||(hero()?'home':'title'));ed.hub=1;studioUI()}
function hubUI(){let e=ed,mine=myFrames(),fresh0=!db.team.length;ink.style.visibility='hidden';
 let order=[...db.team.keys()].sort((a,b)=>(b===db.active)-(a===db.active)),big=(a,i,t,s)=>btn(a,`<span class="hubI">${I(i,24)}</span><span><b>${t}</b><small>${s}</small></span>`,'','hubBig');
 let own=`<h3>Start from nothing</h3><div class="hubStart">${big('hubBlank','pen','Blank page','Draw every part yourself')}${big('fGuide','wand','Step by step',fresh0?'Best for a first creature':'One shape at a time')}${big('hubPic','pic','My own picture','A photo, a drawing or any art')}</div>`,
 keep=db.team.length?`<h3>Keep working on</h3><div class="hubMine">${order.map(i=>{let h=db.team[i];return btn('hubEdit:'+h.id,thumbImg('hero:'+h.id)+`<span>${esc(h.name)}</span>`,'','card')}).join('')}</div>`:`<p class="hubSkip">${btn('adopt','Not now. Lend me a creature to look around with.','','btn plain')}</p>`;
 ui.innerHTML=`<div class="hub pass"><div class="hubTop"><div class="flex">${ic('leave','back','Back','circle light')}<h1 class="grow">Build your own</h1>${btn('allTools','Simple','','btn')}</div></div>
 <div class="hubBody scroll active"><section class="hubBones"><h3>Start with a skeleton</h3><p>Pick a body shape. It already knows how to run and fight. You draw everything else.</p>
 ${mine.length?`<h4>My skeletons</h4><div class="fGrid">${mine.map(f=>skelCard(f.id,f.n)).join('')}</div>`:''}
 ${skelKinds.map(([t,l],i)=>`<h4>${t}</h4><div class="fGrid">${l.map(([id,n])=>skelCard(id,n)).join('')}${i===3?btn('skelMix','<span class="fIcon">'+I('dice',30)+'</span><span>Mix one for me</span>','','card'):''}</div>`).join('')}</section>
 <section class="hubSide">${own}${keep}</section></div></div>`;wantThumbs()}
function bareBones(P){let r=rootRig(P);for(let d of P){if(!d.rg)continue;if(isFlesh(d)){d.rg.ts=2;delete d.tc;d.mat=1;d.col='#f1e6c8'}else{d.col='#e2d5b2';d.mat=1}}if(r)r.rg.bare=0;return P}
function takeSkeleton(id,mix0){let e=ed,P=bareBones(frameParts(id)),r=rootRig(P);
 if(mix0&&r){let a=r.rg.dna,j=(k,l,h)=>a[k]=l+rnd(h-l);j('sh',.8,1.35);j('chest',.8,1.3);j('hip',.8,1.3);j('armL',.8,1.35);j('legL',.75,1.4);j('neck',.8,1.7);j('head',.8,1.5);j('tail',.7,1.5);j('torso',.8,1.3)}
 let was=e.hub;checkpoint();if(was)e.undo=[];e.hub=0;e.parts=P;e.sel=P[0].id;if(P[0].rg)P[0].rg.bp=id;e.mirror=true;e.axis=0;e.anchor='';e.mode=0;e.over=1;e.form=0;e.shape=0;e.type=2;e.col=e.col||palette[1];e.yaw=sideOn.has(id)?-PI/2:0;e.pitch=0;e.dirty=true;close(true);relay();studioUI();fit();toast('Now draw over the bones',1600)}

/* ---------- which bones a shape hides ---------- */
let veil=new Set;
function veiled(parts){let s=new Set,r=rootRig(parts);for(let d of parts)if(Array.isArray(d.cv))for(let i of d.cv)s.add(i);if(r?.rg.bare===2)for(let d of parts)if(d.rg)s.add(d.id);return s}
function cleanCv(d){if(d.cv===undefined)return;if(!Array.isArray(d.cv)||d.rg){delete d.cv;return}d.cv=d.cv.filter(i=>typeof i==='string'&&/^[a-z0-9]{1,14}$/.test(i)).slice(0,40)}
const overOn=()=>!!(ed&&ed.over&&ed.mode===0&&ed.form<4&&ed.form!==3&&hasRig()&&!hasHull()&&!ed.lesson&&!ed.pin);
const torsoK=['pelvis','belly','chest'],headK=['neck','head'];
const boneSay=d=>d.rg.k==='seg'?d.type.toLowerCase():partName(d).toLowerCase();
function boneShots(){let l=[],v=veiled(ed.parts);for(let d of ed.parts){if(!d.rg)continue;let f=frameOf(d),h=V(0,f.s[1]/2,0).applyQuaternion(f.q),a=f.o.clone().sub(h),b=f.o.clone().add(h),A=screen(a),B=screen(b);l.push({d,f,A,B,L:HY(B.x-A.x,B.y-A.y),r:max(5,(f.s[0]+f.s[2])/4*H/ed.span),z:f.o.dot(ed.dir),hid:v.has(d.id)})}return l}
function inPoly(p,x,y){let w=0;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[j],[u,v]=p[i],z=(u-a)*(y-b)-(x-a)*(v-b);if(b<=y){if(v>y&&z>0)w++}else if(v<=y&&z<0)w--}return w!==0}
/* keep the side of a line that points along (ux,uy), and round the cut like a ball joint */
function cutJoint(p,J,ux,uy){let s=q=>(q[0]-J.x)*ux+(q[1]-J.y)*uy,t=q=>-(q[0]-J.x)*uy+(q[1]-J.y)*ux,o=[],n=p.length;for(let i=0;i<n;i++){let a=p[i],b=p[(i+1)%n],x=s(a),y=s(b);if(x>=0)o.push([a[0],a[1],a[2]??.5]);if(x>=0!==y>=0){let k=x/(x-y);o.push([mix(a[0],b[0],k),mix(a[1],b[1],k),.5,1])}}
 if(o.length<3)return null;for(let i=0;i<o.length;i++){let a=o[i],b=o[(i+1)%o.length];if(a[3]&&b[3]&&t(a)*t(b)<=0){let ta=t(a),tb=t(b),c=(ta+tb)/2,r=abs(tb-ta)/2,arc=[];for(let k=1;k<9;k++){let w=k/9*PI,q=c+(ta-c)*cos(w),z=-sin(w)*r*.92;arc.push([J.x+ux*z-uy*q,J.y+uy*z+ux*q,.5])}o.splice(i+1,0,...arc);break}}
 return o.map(q=>q.slice(0,3))}
function coverPlan(pts){if(pts.length<3)return [];let all=boneShots(),byId=new Map(all.map(b=>[b.d.id,b])),e=extent(pts);
 for(let b of all){let n=0;for(let i=0;i<=8;i++){let k=.06+.88*i/8;if(inPoly(pts,mix(b.A.x,b.B.x,k),mix(b.A.y,b.B.y,k)))n++}b.f=n/9}
 let C=all.filter(b=>b.f>=.5);C=C.filter(b=>{let t=twin(b.d)&&byId.get(twin(b.d).id);return !(t&&C.includes(t)&&HY(t.A.x-b.A.x,t.A.y-b.A.y)+HY(t.B.x-b.B.x,t.B.y-b.B.y)<b.r*2+14&&(t.z>b.z+1e-6||abs(t.z-b.z)<=1e-6&&t.d.id<b.d.id))});if(!C.length)return [];
 let near=l=>l.reduce((a,b)=>{let q=z=>HY((z.A.x+z.B.x)/2-e.x,(z.A.y+z.B.y)/2-e.y);return q(b)<q(a)?b:a}),torso=C.filter(b=>torsoK.includes(b.d.rg.k)),head=C.filter(b=>headK.includes(b.d.rg.k)),depth=b=>{let n=0,d=b.d;while(d=atPart(d.parent))n++;return n};
 let chain=(l,base)=>{l=l.slice().sort((a,b)=>depth(a)-depth(b));let out=[],rest=base,grp0=[l[0]];for(let i=1;i<l.length;i++){let a=l[i-1],b=l[i],J=b.A,nx=0,ny=0;for(let q of [a,b]){if(q.L<4)continue;nx+=(q.B.x-q.A.x)/q.L;ny+=(q.B.y-q.A.y)/q.L}let m=HY(nx,ny);if(m<.2||a.L<5||b.d.rg.k==='head'&&a.d.rg.k==='neck'){grp0.push(b);continue}nx/=m;ny/=m;let lo=cutJoint(rest,J,-nx,-ny),hi=cutJoint(rest,J,nx,ny);if(!lo||!hi||extent(lo).h*extent(lo).w<40||extent(hi).h*extent(hi).w<40){grp0.push(b);continue}out.push({host:grp0.at(-1).d,bones:grp0.map(q=>q.d),pts:lo});grp0=[b];rest=hi}out.push({host:grp0.at(-1).d,bones:grp0.map(q=>q.d),pts:rest});return out};
 let G=new Map;for(let b of C){if(torso.includes(b))continue;let k=headK.includes(b.d.rg.k)?'head':limbTop(b.d)?.id||b.d.id;(G.get(k)||G.set(k,[]).get(k)).push(b)}let sum=l=>l.reduce((s,q)=>s+q.L*q.f,0),best=max(0,...[...G].filter(([k])=>k!=='head').map(([,l])=>sum(l)));if(torso.length&&best>sum(torso)*1.15&&torso.length<all.filter(b=>torsoK.includes(b.d.rg.k)).length){torso=[];head=[];G.delete('head')}
 if(torso.length){let host=near(torso).d,top=head.filter(b=>b.d.rg.k==='head');if(top.length===1&&head.length){let first=head.slice().sort((a,b)=>depth(a)-depth(b))[0],J=first.A,nx=first.B.x-first.A.x,ny=first.B.y-first.A.y,m=HY(nx,ny);if(m>4){let lo=cutJoint(pts,J,-nx/m,-ny/m),hi=cutJoint(pts,J,nx/m,ny/m);if(lo&&hi)return [{host,bones:torso.map(b=>b.d),pts:lo},{host:top[0].d,bones:head.map(b=>b.d),pts:hi}]}}
  return [{host,bones:[...torso,...head].map(b=>b.d),pts,limbs:C.filter(b=>b.f>.95&&!torso.includes(b)&&!head.includes(b)).length>2}]}
 let L=[...G.values()].sort((a,b)=>b.reduce((s,q)=>s+q.L*q.f,0)-a.reduce((s,q)=>s+q.L*q.f,0)),A=L[0],T=L.find(l=>l!==A&&twin(A[0].d)&&l.some(q=>A.some(z=>twin(z.d)===q.d)));
 let midX=l=>l.reduce((s,q)=>s+(q.A.x+q.B.x)/2,0)/l.length,midY=l=>l.reduce((s,q)=>s+(q.A.y+q.B.y)/2,0)/l.length;if(T&&HY(midX(A)-e.x,midY(A)-e.y)>HY(midX(T)-e.x,midY(T)-e.y))[A,T]=[T,A];if(T&&HY(midX(A)-e.x,midY(A)-e.y)<.34*HY(midX(A)-midX(T),midY(A)-midY(T)))T=null;
 if(T){let up=limbTop(A[0].d),host=atPart((up||A[0].d).parent)||A[0].d;return [{host,bones:[...A,...T].map(b=>b.d),pts,limbs:1}]}
 return chain(A,pts)}
function nearBone(pts){let e=extent(pts),b=boneShots().map(b=>{let dx=b.B.x-b.A.x,dy=b.B.y-b.A.y,k=clamp(((e.x-b.A.x)*dx+(e.y-b.A.y)*dy)/(dx*dx+dy*dy+.01),0,1);return [HY(b.A.x+dx*k-e.x,b.A.y+dy*k-e.y)-b.r,b,k]}).sort((a,c)=>a[0]-c[0])[0];return b?{id:b[1].d.id,point:b[1].f.o.clone()}:null}
function layCover(l,plan,s){let e=ed,{spec,joined}=plan,made=[],k0=e.span/H;let need=l.reduce((n,q)=>n+(e.mirror&&twin(q.host)?2:1),0);if(e.parts.length+need>MAXP)return toast('A creation holds up to '+MAXP+' parts.');
 for(let q of l){let b=extent(q.pts);if(min(b.w,b.h)<3)continue;let n=q.pts.length,p=q.pts.filter((_,i)=>i%Math.ceil(n/144)===0).map(([x,y])=>[(x-b.x)*k0,(b.y-y)*k0]);if(p.length<3||poly(p)<b.w*b.h*.012*k0*k0)continue;if(!e.shape&&p.length>9)p=smoothPath(p,1);
  let per=0;for(let i=0;i<n;i++)per+=HY(q.pts[i][0]-q.pts[(i+1)%n][0],q.pts[i][1]-q.pts[(i+1)%n][1]);let f=frameOf(q.host),fat=0;for(let d of q.bones){let z=frameOf(d).s;fat=max(fat,min(z[0],z[2])/2)}
  let dep=max(depthFor(b,s,e.shape?1e9:max(4,3.2*poly(q.pts)/max(1,per))),fat*(q.host.rg.k==='head'?1.0:.86)),pos=plane(b.x,b.y,f.o);dep=layCoverTop(q,dep,pos);if(!twin(q.host)&&joined)pos.setComponent(spec.i,spec.c);
  let k=q.host.rg.k,d=newPart(torsoK.includes(k)?'Body':k==='head'?'Head':'Decoration',p,pos.toArray(),dep,e.col,q.host.id,[...q.host.joint],cam.quaternion.toArray(),e.form);d.cv=q.bones.map(d=>d.id);let g=makeGeo(d,25);if(g.attributes.position.count<3){g.dispose();continue}g.dispose();made.push(d)}
 if(!made.length)return toast('Try a simpler outline.');
 checkpoint();for(let d of made){e.parts.push(d);let t=e.mirror&&twin(atPart(d.parent));if(t){let r=mirroredData(d,uid(),{i:0,c:e.parts[0].pos[0]},t.id);r.cv=d.cv.map(i=>twin(atPart(i))?.id||i);e.parts.push(r)}}
 e.sel=made[0].id;sortParts(e.parts);rebuild();studioUI();sound('click',.75,1.25);
 if(l.some(q=>q.limbs)&&!e.saidLimb&&abs(sin(e.yaw))<.3){e.saidLimb=1;toast('This moves as one piece. Draw each arm and leg on its own to let it swing.',3200)}else if(made.length>1)toast('Split at '+(made.length>2?'the joints':'the joint')+' so it bends',1300)}
function boneBoard(plan){let e=ed;if(!hasRig()||e.lesson)return;let l=boneShots(),hot=plan&&overOn()?new Set(coverPlan(plan.pts).flatMap(q=>q.bones.map(d=>d.id))):null;
 for(let b of l){if(b.L<3)continue;let on=hot?.has(b.d.id);boardPath([b.A,b.B],on?'#fff6d0':b.hid?'#ffffff40':'#fff6d080',on?6:b.hid?2:3.4);boardPath([b.A,b.B],on?'#e08a12':b.hid?'#142f4530':'#142f4585',on?3:b.hid?1:1.5);if(!b.hid||on)boardCircle(b.A,on?4.6:3,on?honey:chalk,navyInk,1.2)}
 if(hot?.size){let n=[...new Set(l.filter(b=>hot.has(b.d.id)).map(b=>boneSay(b.d)))];return n.slice(0,3).join(', ')+(n.length>3?'…':'')}}
function setBare(k){let P=ed.parts,r=rootRig(P);if(!r)return;checkpoint();r.rg.bare=k;for(let d of P)if(d.rg){if(isFlesh(d)){d.rg.ts=k===1?0:2;d.mat=1;d.col=k===1?ed.col:'#f1e6c8'}else d.col=k===1?ed.col:'#e2d5b2'}relay();studioUI()}
function overRow(){let e=ed;if(!hasRig())return '';let r=rootRig(e.parts);return `<div class="overRow">${seg('over',[[1,'Over the bones'],[0,'Add a part']],e.over?1:0)}</div>`}
function bareRow(){let k=rootRig(ed.parts)?.rg.bare??0;return `<label class="bareRow"><span>Bones you leave bare</span>${seg('bare',[[0,'Show'],[1,'Fill in'],[2,'Hide']],k)}</label>`}
function coverTip(){let l=ed.parts.filter(d=>d.rg),v=veiled(ed.parts),n=l.filter(d=>v.has(d.id)).length;return n>=l.length&&rootRig(ed.parts)?.rg.bare!==2?'Every bone is covered. Add a face, or try Run.':n&&rootRig(ed.parts)?.rg.bare!==2?n+' of '+l.length+' bones covered. Draw around the next one.':'Draw around a bone, or a whole arm or leg. It hides the bone and moves with it.'}

/* ---------- the path from bones to story ---------- */
function buildSteps(){let e=ed;if(e.lesson||e.show)return '';let rig=hasRig(),n=e.parts.length,now=e.mode===6?e.tab==='motion'?e.mview==='hit'?3:2:0:e.mode===0||e.mode===1||e.mode===2||e.mode===7?1:-1;
 return `<div class="bSteps">${[['Bones','bones'],['Draw','draw'],['Run','run'],['Fight','hit'],['Story','go']].map(([t,a],i)=>btn('step:'+a,`<i>${i+1}</i>${t}`,'',(i===now?'on':'')+(i===4?' last':''),off(i>1&&!n))).join('')}</div>`}
function buildStep(k){let e=ed;if(k==='go')return nameCreation();e.slim=false;peel=0;if(k==='draw'){studioAction('tool','0');return}
 if(e.mode!==6)studioAction('tool','6');if(k==='bones'){e.tab='limbs';e.bview=hasRig()?'edit':'lib'}else{e.tab='motion';e.mview=k==='hit'?'hit':'move';e.pace=k==='hit'?0:3}rebuild();studioUI();fit()}

/* ---------- ways to run ---------- */
const bodyClass=M=>M.rows.length===1?'two':M.rows.length===2?'four':M.rows.length>2?'many':M.snake?'snake':M.tents.length?'tent':'none';
const RUNS={ // name, gait, then part: [movement, speed or stride, range or lift, looseness or bend]
two:[['Sprint','run',{leg:['natural',1.25,1.15],arm:['sprint',1.1,1.15],body:['natural',1,.8]}],['Jog','lope',{leg:['natural',1,1],arm:['natural',1,1,.6],body:['bounce',1,.8]}],['Arms back','run',{leg:['natural',1.45,.7,.7],arm:['back',1,1.1],body:['low',1,1],head:['lock']}],['Charge','run',{leg:['stomp',1.15,1.1],arm:['loose',1,1.3],body:['heavy',1,1.2],head:['natural']}],['Bound','hop',{leg:['spring',1.3,1.2],arm:['loose',1,1.4,.8],body:['bounce',1,1.3]}],['Waddle','waddle',{leg:['shuffle',.8,.8],arm:['tuck'],body:['loose',1,1.4],head:['bob']}],['High knees','run',{leg:['high',1,1.5],arm:['sprint',1,1.2],body:['swagger',1,.8],head:['proud']}],['Knuckle run','run',{leg:['natural',1,.9],arm:['knuckle',1,1.2],body:['low',1,1.1]}],['Lurch','walk',{leg:['shuffle',.9,.7],arm:['reach'],body:['loose',1,1.5,.9],head:['wobble']}]],
four:[['Gallop','gallop',{leg:['natural',1.3,1.1],body:['natural',1,1.15]}],['Canter','canter',{leg:['natural',1.05,1.1],body:['bounce',1,.8]}],['Trot','trot',{leg:['high',1,1.2],body:['natural',1,.8],head:['proud'],tail:['high']}],['Bound','bound',{leg:['spring',1.35,1.15],body:['loose',1,1.4],tail:['balance']}],['Prowl','trot',{leg:['sneak',1.1,.7,1.3],body:['low',1,1.2],head:['natural'],tail:['balance']}],['Pace','pace',{leg:['natural',1.1,.8],body:['swagger',1,1.2],head:['bob',1,.7]}],['Spring','pronk',{leg:['spring',1,1.6],body:['bounce',1,1.4],tail:['wag']}],['Stampede','gallop',{leg:['stomp',1.05,1.3],body:['heavy',1,1.4],tail:['drag']}],['Lizard dash','trot',{leg:['sprawl',1.2,.8],body:['wave',1.2,1.3],tail:['swim']}]],
many:[['Scuttle','tripod',{leg:['natural',.8,.7],body:['natural',1,.6]}],['Ripple','ripple',{leg:['natural',1.1,1],body:['wave',1,.8]}],['Stalk','ripple',{leg:['sneak',1.3,1.3],body:['low',1,1]}],['Leap','bound',{leg:['spring',1.3,1.2],body:['bounce',1,1.2]}],['Stamp','tripod',{leg:['stomp',1,1.5],body:['heavy',1,1.1]}]],
snake:[['Slither','auto',{tail:['natural',1,1],body:['natural']}],['Wide sweep','auto',{tail:['natural',.8,1.7,.7],body:['loose',1,1.2]}],['Quick ripple','auto',{tail:['natural',1.7,.55,.3],body:['low']}],['Head high','auto',{tail:['natural',1,1.1],body:['swagger',1,.8],head:['proud']}],['Sway','auto',{tail:['natural',1,1.3,.8],body:['wave',1,1.2],head:['snake',1,1.3]}]],
tent:[['Crawl','auto',{tent:['crawl',1,1.1]}],['Glide','auto',{tent:['natural',1,1],body:['natural']}],['Ripple','auto',{tent:['ripple',1.3,1.2],body:['bounce',1,.7]}],['Thrash','auto',{tent:['writhe',1.3,1.3],body:['loose',1,1.2]}],['Reach and pull','auto',{tent:['reach',1.2,1.3],body:['heavy',1,.8]}]],
none:[['Slide','auto',{body:['natural']}],['Hop','auto',{body:['bounce',1,1.5]}],['Wobble','auto',{body:['loose',1,1.6,.9]}],['Creep','auto',{body:['low',.8,1]}],['Stiff','auto',{body:['stiff']}]]};
const runMv=(st,cl)=>{let a=st[2][cl]||(cl==='head'||cl==='arm'||cl==='tail'||cl==='body'||cl==='leg'||cl==='tent'?['natural']:null);return a&&{o:a[0],s:a[1]??1,r:a[2]??1,l:a[3]??.5}};
function runsFor(M){let c=bodyClass(M),gs=gaitSets[min(3,M.rows.length)]||{};return RUNS[c].filter(s=>(s[0]!=='Knuckle run'&&s[0]!=='Arms back'&&s[0]!=='Lurch'||M.arms.length)&&(s[1]==='auto'||gs[s[1]]))}
const sameMv=(a,b)=>a.o===b.o&&abs(a.s-b.s)<.01&&abs(a.r-b.r)<.01&&abs(a.l-b.l)<.01;
function runIs(M,s){let P=ed.parts;return (P[0].mv?.g||'auto')===s[1]&&M.groups.every(g=>{let w=runMv(s,g.cl);return !w||sameMv(mvOf(atPart(g.ids[0])),w)})}
function takeRun(i){let e=ed,M=e.model.mo||prepMotion(e.model),s=runsFor(M)[i];if(!s)return;checkpoint();for(let g of M.groups){let w=runMv(s,g.cl);if(w)mvSet(g.ids,w)}e.parts[0].mv={...(e.parts[0].mv||{}),g:s[1]};e.pace=3;studioUI()}
function runCards(M){return `<h4>Ways to run</h4><div class="fWrap styles">${runsFor(M).map((s,i)=>btn('runs:'+i,s[0],'','chip '+(runIs(M,s)?'on':''))).join('')}</div>`}

/* ---------- ways to fight, each made for that kind of body ---------- */
const FIGHTS={ // button: choices in order, part:move, with ^ for the front legs and _ for the back ones
two:[['Boxer',{s:'arm:punch',h:'arm:upper',a:'arm:flurry',b:'leg:kick'}],['Brawler',{s:'arm:hook',h:'arm:smash',a:'head:ram',b:'leg:stomp'}],['Kicker',{s:'leg:kick',h:'leg:pounce',a:'leg:sweep',b:'leg:back'}],['Wrestler',{s:'arm:hook',h:'arm:grab',a:'body:drop',b:'arm:smash'}],['Windmill',{s:'arm:mill',h:'arm:reach',a:'leg:sweep',b:'head:butt'}],['Biter',{s:'jaw:bite|head:butt',h:'leg:pounce',a:'jaw:chomp|head:swing',b:'tail:whip|leg:kick'}],['Tail fighter',{s:'tail:whip',h:'tail:slam',a:'tail:spin',b:'leg:kick'}],['Headstrong',{s:'ear:gore|head:butt',h:'head:ram',a:'ear:toss|head:swing',b:'leg:stomp'}],['Wings',{s:'wing:edge',h:'wing:pounce',a:'wing:gust',b:'leg:kick'}]],
four:[['Horse',{s:'leg_:back',h:'leg^:rear',a:'head:ram',b:'leg^:stomp'}],['Cat',{s:'leg^:kick',h:'leg_:pounce',a:'jaw:bite|head:butt',b:'head:roar'}],['Bull',{s:'ear:gore|head:butt',h:'head:ram',a:'ear:toss|head:swing',b:'leg^:stomp'}],['Wolf',{s:'jaw:bite|head:butt',h:'leg_:pounce',a:'jaw:chomp|head:swing',b:'head:roar'}],['Tail lasher',{s:'tail:whip',h:'tail:slam',a:'tail:spin',b:'leg_:back'}],['Heavyweight',{s:'leg^:stomp',h:'body:drop',a:'body:quake',b:'leg^:rear'}],['Fists',{s:'arm:punch',h:'arm:smash',a:'leg^:rear',b:'leg_:back'}],['Wings',{s:'wing:edge',h:'wing:pounce',a:'wing:gust',b:'leg_:back'}]],
many:[['Stabber',{s:'leg^:kick',h:'leg_:pounce',a:'leg^:stomp',b:'leg^:sweep'}],['Pincer',{s:'jaw:bite|head:butt',h:'jaw:chomp|head:ram',a:'leg^:stomp',b:'leg_:pounce'}],['Stinger',{s:'tail:sting',h:'tail:slam',a:'tail:whip',b:'leg^:stomp'}],['Bulldozer',{s:'head:butt',h:'head:ram',a:'body:drop',b:'body:quake'}]],
snake:[['Striker',{s:'jaw:bite|head:butt',h:'head:ram',a:'tail:whip',b:'tail:spin'}],['Constrictor',{s:'tail:whip',h:'tail:spin',a:'tail:slam',b:'jaw:chomp|head:swing'}],['Scorpion',{s:'tail:sting',h:'tail:slam',a:'head:butt',b:'tail:spin'}],['Fists',{s:'arm:punch',h:'arm:smash',a:'tail:spin',b:'arm:flurry'}]],
tent:[['Lasher',{s:'tent:lash',h:'tent:smash',a:'tent:grab',b:'tent:spin'}],['Grabber',{s:'tent:grab',h:'tent:smash',a:'jaw:bite|head:butt',b:'tent:spin'}],['Wrecking ball',{s:'tent:smash',h:'body:drop',a:'body:roll',b:'tent:spin'}]],
none:[['Bumper',{s:'head:butt|body:ram',h:'body:drop',a:'body:roll',b:'body:quake'}],['Roller',{s:'body:roll',h:'body:drop',a:'body:ram',b:'body:quake'}],['Lasher',{s:'tail:whip',h:'tail:slam',a:'tail:spin',b:'body:drop'}],['Fists',{s:'arm:punch',h:'arm:smash',a:'arm:flurry',b:'body:drop'}],['Snapper',{s:'jaw:bite',h:'jaw:chomp',a:'body:ram',b:'body:drop'}]]};
function fitsBody(M,g,o){if(o==='rear')return M.rows.length>1&&g===M.groups.find(q=>q.cl==='leg');if(o==='back')return M.rows.length<2||g!==M.groups.find(q=>q.cl==='leg');if(o==='flurry'||o==='mill')return M.arms.length>1;if(o==='roll')return M.rows.length<2||g.cl!=='body'||M.roll;return true}
function findMove(M,w){for(let a of w.split('|')){let [p,o]=a.split(':'),at=/[\^_]$/.test(p)?p.at(-1):'',cl=p.replace(/[\^_]$/,''),L=M.groups.filter(g=>g.cl===cl&&g.root);if(!L.length||!partActs[cl]?.includes(o))continue;let g=at==='_'?L.at(-1):at==='^'?L[0]:L.find(g=>fitsBody(M,g,o));if(g&&fitsBody(M,g,o))return [g,o]}return null}
function fightsFor(M){return FIGHTS[bodyClass(M)].map(([n,k])=>{let q={};for(let s in k){let m=findMove(M,k[s]);if(m)q[s]=m}return [n,q]}).filter(([,q])=>q.s&&Object.keys(q).length>2)}
function fightIs(q){for(let s in q){let [g,o]=q[s];if(!ed.parts.some(d=>g.ids.includes(d.id)&&d.at?.some(a=>a.s===s&&a.o===o)))return false}return true}
function takeFight(i){let e=ed,M=measure(e.model),f=fightsFor(M)[i];if(!f)return;checkpoint();for(let s in f[1])setPower(s,...f[1][s]);e.pace=0;studioUI();let l=Object.values(f[1]);playAct(actSpec(e.model,...l[0],0));e.combo=l.slice(1).map(q=>actSpec(e.model,...q,0));toast(l.map(q=>ACTS[q[1]].n).join(' · '),2400)}
function fightCards(M){return `<h4>Ways to fight</h4><div class="fWrap styles">${fightsFor(M).map(([n,q],i)=>btn('fight:'+i,n,'','chip '+(fightIs(q)?'on':''))).join('')}</div>`}

function buildAct(a,k){let e=ed;if(a!=='sort'&&soAct(a,k))return true;if(gdAct(a,k))return true;if(nmAct(a,k))return true;if(mvAct(a,k)||pkAct(a,k))return true;if(useAct(a,k))return true;if(gearAct2(a,k))return true;if(dotAct(a,k))return true;if(viewsAct(a,k))return true;if(skAct(a,k))return true;if(frontAct(a,k))return true;if(easyAct(a,k))return true;if(pw&&a.startsWith('pw'))return pwAct(a,k);if(a==='picFile'){askPicture(pictureStart);return true}if(a==='picPaste'){pasteNow();return true}switch(a){
 case 'maker':buildHub(k||(mode==='home'?'home':mode==='title'?'title':undefined));return true;}
 if(!e||mode!=='studio')return false;if(powAct(a,k))return true;switch(a){
 case 'skel':if(e.hub)takeSkeleton(k);else useFrame(k);return true;
 case 'skelMix':{let l=skelKinds.flatMap(q=>q[1]).map(q=>q[0]).filter(q=>q!=='one'&&q!=='spine');takeSkeleton(one(l),1);return true}
 case 'hubBlank':e.hub=0;e.mode=0;e.over=0;e.type=0;studioUI();fit();toast('Draw the body first',1300);return true;
 case 'hubPic':if(simple())askPicture(pictureStart);else pictureAsk();return true;
 case 'hubEdit':{let h=db.team.find(q=>q.id===k);if(h){let f=e.from;studio(h,f)}return true}
 case 'hubBack':e.hub=1;e.parts=[];studioUI();return true;
 case 'coverRest':coverRest();return true;case 'over':e.over=+k;e.pin=null;if(!e.over&&e.type===0)e.type=2;studioUI();return true;
 case 'bare':setBare(+k);return true;case 'step':buildStep(k);return true;case 'runs':takeRun(+k);return true;case 'fight':takeFight(+k);return true}
 return false}
