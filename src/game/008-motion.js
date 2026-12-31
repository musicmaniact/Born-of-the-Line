/* ================================================================
   MOTION · everything that moves, moves from here
   Feet are planted by measuring how fast the body really travels.
   A gait is a table: when each leg lands, and how long it stays down.
   Hips, spine, arms, head and tail all take their motion from the feet.
   ================================================================ */
const MOVES={
 gait:{n:'Gait'},
 body:{n:'Body',sl:['Speed','Range','Looseness'],o:{natural:'Natural',loose:'Loose',swagger:'Swagger',bounce:'Bouncy',low:'Prowl',wave:'Lizard',heavy:'Heavy',rear:'Rear up',stiff:'Stiff'}},
 leg:{n:'Legs',sl:['Stride','Lift','Bend'],o:{natural:'Natural',high:'High step',sneak:'Sneak',stomp:'Stomp',spring:'Springy',sprawl:'Sprawl',shuffle:'Shuffle',dangle:'Hold up'}},
 arm:{n:'Arms',sl:['Speed','Range','Looseness'],o:{natural:'Swing',sprint:'Sprinter',loose:'Loose',reach:'Zombie',back:'Swept back',box:'Boxer',mantis:'Mantis',tuck:'Tucked',knuckle:'Walk on hands',flail:'Flail'}},
 head:{n:'Head',sl:['Speed','Range','Looseness'],o:{natural:'Steady',look:'Look around',bob:'Bird bob',nod:'Nod',snake:'Snake sway',sniff:'Sniff low',proud:'Held high',wobble:'Wobble',lock:'Locked'}},
 tail:{n:'Tail',sl:['Speed','Range','Looseness'],o:{natural:'Natural',wag:'Wag',balance:'Balance',whip:'Whip',high:'Held high',curl:'Curl',swim:'Swim',scorpion:'Scorpion',drag:'Drag'}},
 tent:{n:'Tentacles',sl:['Speed','Range','Looseness'],o:{natural:'Drift',ripple:'Ripple',writhe:'Writhe',reach:'Reach',curl:'Curl',crawl:'Crawl',still:'Still'}},
 wing:{n:'Wings',sl:['Speed','Range','Looseness'],o:{natural:'Natural',flap:'Flap',flutter:'Flutter',glide:'Glide',fold:'Folded',display:'Display'}},
 ear:{n:'Ears & antennas',sl:['Speed','Range','Looseness'],o:{natural:'Twitch',perk:'Perked',flop:'Floppy',back:'Laid back',still:'Still'}},
 cloth:{n:'Loose parts',sl:['Speed','Range','Looseness'],o:{natural:'Natural',wind:'In the wind',stiff:'Stiff'}},
 eye:{n:'Eyes',sl:['Speed','Range'],o:{natural:'Blink',dart:'Dart',sleepy:'Sleepy',wide:'Wide',squint:'Squint'}},
 jaw:{n:'Mouth',sl:['Speed','Range'],o:{natural:'Natural',chew:'Chew',chatter:'Chatter',pant:'Pant',open:'Open',still:'Still'}},
 gear:{n:'Machines',sl:['Speed'],o:{natural:'Always',move:'When moving',off:'Off'}}
};
const gaitSets={1:{auto:'Automatic',walk:'Walk',run:'Run',lope:'Lope',hop:'Hop',waddle:'Waddle'},2:{auto:'Automatic',walk:'Walk',trot:'Trot',pace:'Pace',canter:'Canter',gallop:'Gallop',bound:'Bound',pronk:'Spring'},3:{auto:'Automatic',ripple:'Ripple',tripod:'Alternate',bound:'Bound'}};
const manners={
 natural:['Natural',{}],heavy:['Heavy',{body:'heavy',leg:'stomp',arm:'loose',head:'natural',tail:'drag'}],sneaky:['Sneaky',{body:'low',leg:'sneak',arm:'mantis',head:'look',tail:'balance',ear:'perk'}],
 bouncy:['Bouncy',{body:'bounce',leg:'spring',arm:'loose',head:'wobble',tail:'wag',ear:'flop'}],proud:['Proud',{body:'swagger',leg:'high',arm:'natural',head:'proud',tail:'high',wing:'display',ear:'perk'}],
 wild:['Wild',{body:'loose',leg:'natural',arm:'flail',head:'snake',tail:'whip',tent:'writhe',wing:'flap',jaw:'pant'}],undead:['Undead',{body:'loose',leg:'shuffle',arm:'reach',head:'wobble',tail:'drag',eye:'sleepy',jaw:'open'}],
 machine:['Machine',{body:'stiff',leg:'natural',arm:'natural',head:'lock',tail:'balance',tent:'still',ear:'still',cloth:'stiff'}],prowler:['Lizard',{body:'wave',leg:'sprawl',arm:'knuckle',head:'sniff',tail:'swim'}],ape:['Ape',{body:'natural',leg:'natural',arm:'knuckle',head:'natural'}]
};
const earKits=new Set(['earPoint','earBunny','earBear','earFin','eyeStalk']),clothKits=new Set(['cape','antenna','mohawk','hairSpike','crestFeather','leaf','flower','scarf','frill','hatWizard']);
const _eu=new T.Euler,qe=(x,y,z)=>Q().setFromEuler(_eu.set(x,y,z)),fr1=x=>x-Math.floor(x),smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)},soft=(dt,k)=>dt>0?1-Math.exp(-dt*k):1,rnd1=n=>fr1(sin(n*127.1+311.7)*43758.5453);
// holds a pose, then moves on, the way an animal looks about
function wander(t,seed,hold=2.4){let k=Math.floor(t/hold),u=smooth(fr1(t/hold)*hold/.42);return mix(rnd1(k+seed*17)*2-1,rnd1(k+1+seed*17)*2-1,u)}
function moveClass(d){if(d.cv)return null;let g=d.rg,k=d.kit;
 if(g)return {pelvis:'body',belly:'body',chest:'body',neck:'head',head:'head',uparm:'arm',forearm:'arm',thigh:'leg',shin:'leg',shank:'leg'}[g.k]||(g.k==='seg'?(d.type==='Tentacle'?'tent':'tail'):null);
 if(earKits.has(k)||d.type==='Horn'&&!k)return 'ear';if(clothKits.has(k))return 'cloth';if(k==='vines'||k==='suckers'||k==='cable')return null;if(k==='finBack')return null;if(k==='rotor')return 'gear';
 return {Leg:'leg',Foot:null,Arm:'arm',Hand:'arm',Wing:'wing',Tentacle:'tent',Tail:'tail',Head:'head',Jaw:'jaw',Eye:'eye',Body:'body'}[d.type]||null}
const mvDef={o:'natural',s:1,r:1,l:.5},mvOf=d=>d?.mv?{...mvDef,...d.mv}:mvDef;
function cleanMv(d){let m=d.mv;if(m===undefined)return;if(!m||typeof m!=='object'||Array.isArray(m)){delete d.mv;return}let o={};if(typeof m.o==='string'&&/^[a-z]{1,12}$/.test(m.o))o.o=m.o;if(typeof m.g==='string'&&/^[a-z]{1,12}$/.test(m.g))o.g=m.g;for(let k of ['s','r','l'])if(Number.isFinite(m[k]))o[k]=clamp(m[k],0,3);d.mv=o}

/* ---------- reading a body: which bones are legs, arms, tails ---------- */
function prepMotion(m){
 let L=m.list,M=m.mo={legs:[],arms:[],segs:[],necks:[],groups:[],S:null},isK=(n,...k)=>n.d.rg&&k.includes(n.d.rg.k);
 for(let n of L){n.j=V(...n.d.joint);n.o0=n.up?n.j.clone().sub(n.up.j):n.j.clone();n.kin=[];n.cl=moveClass(n.d);n.wg=null;n.gr=n;n.P=V();n.Q=Q();n.ql=Q();n.chain=null}
 for(let n of L)if(n.up)n.up.kin.push(n);
 let cx=L.length?(L.find(n=>isK(n,'pelvis'))||L[0]).j.x:0,sideOf=x=>x-cx>.02*m.dims.total?1:x-cx<-.02*m.dims.total?-1:0,tipOf=n=>{let f=frameOf(n.d);return n.d.rg?V(0,f.s[1]/2,0).applyQuaternion(f.q).add(f.o):V(f.o.x,dimensions([n.d]).bb.min.y,f.o.z)};
 let link=(n,arm)=>{let N=[n],c=n,e=null;for(;;){let q=c.kin.find(x=>x.d.rg?(arm?isK(x,'forearm','uparm'):isK(x,'shin','shank','thigh')):!c.d.rg&&x.d.type===(arm?'Arm':'Leg'));if(!q)break;N.push(q);c=q}
  e=c.kin.find(x=>x.d.rg?isK(x,'ext'):x.d.type===(arm?'Hand':'Foot'))||null;let pts=N.map(x=>x.j);pts.push(e?e.j.clone():tipOf(c));let len=0,ls=[];for(let i=0;i<N.length;i++){let v=pts[i+1].clone().sub(pts[i]);ls.push(v);len+=v.length()}
  let low=e?dimensions([e.d]).bb.min.y:pts.at(-1).y,g={N,e,pts,ls,len:max(len,.02),low,s:sideOf(pts[0].x)||sideOf(pts.at(-1).x),n,arm,lat:!!n.d.rg?.lat,foot:e?max(.01,frameOf(e.d).s[2]):.05};for(let x of [...N,e])if(x){x.chain=g;x.gr=n;x.cl=arm?'arm':'leg'}return g};
 for(let n of L){
  if(n.cl==='leg'&&!n.chain&&(isK(n,'thigh')||n.d.type==='Leg'&&!n.d.rg))M.legs.push(link(n));
  if(n.cl==='arm'&&!n.chain&&(isK(n,'uparm')||n.d.type==='Arm'&&!n.d.rg))M.arms.push(link(n,true));
  if((n.cl==='tail'||n.cl==='tent')&&!n.seg){let N=[],c=n;while(c&&!c.seg){c.seg=1;c.gr=n;c.si=N.length;N.push(c);c=c.kin.find(x=>x.cl===n.cl&&!!x.d.rg===!!n.d.rg)}for(let x of N)x.sn=N.length;M.segs.push({N,n,cl:n.cl,s:sideOf(N.at(-1).j.x)})}
  if(n.cl==='head'&&!n.nk){let N=[],c=n;while(c&&!c.nk){c.nk=1;c.gr=n;c.ni=N.length;N.push(c);c=c.kin.find(x=>isK(x,'neck','head'))}for(let x of N)x.nn=N.length;M.necks.push({N,n})}
  if(n.cl==='body')n.gr=L[0];
 }
 let ls=M.legs;M.G=ls.length?min(...ls.map(g=>g.low)):m.dims.bb.min.y;M.LL=ls.length?ls.reduce((a,g)=>a+g.len,0)/ls.length:m.dims.total*.3;
 {let b=L.filter(n=>n.cl==='body'||n.cl==='head'||n.cl==='tail'&&!n.up?.up);M.clear=b.length&&ls.length?max(0,min(...b.map(n=>dimensions([n.d]).bb.min.y))-M.G):1e9}
 for(let g of ls)g.up=g.low-M.G>.24*g.len+.03*m.dims.total;
 // rows run from the front of the body to the back
 let rows=[],left=ls.slice().sort((a,b)=>(b.pts[0].z+b.pts.at(-1).z)-(a.pts[0].z+a.pts.at(-1).z));
 while(left.length){let g=left.shift(),i=left.findIndex(q=>q.n.d.id===g.n.d.twin),t=i>=0?left.splice(i,1)[0]:null;if(!t){i=left.findIndex(q=>q.s===-g.s&&abs(q.pts[0].z-g.pts[0].z)<g.len*.2&&!left.some(z=>z.n.d.id===q.n.d.twin));if(i>=0)t=left.splice(i,1)[0]}rows.push([g,t].filter(Boolean))}
 M.rows=rows;M.pel=L.find(n=>isK(n,'pelvis'))||L.find(n=>n.d.type==='Body'&&!n.up)||L[0];
 let ax=M.pel?.d.rg?V(0,1,0).applyQuaternion(Q(...M.pel.d.q)):V(0,1,0);M.flat=ax.z>.55;M.lean=ax.z;if(!L.some(n=>isK(n,'pelvis'))&&rows.length>1)M.flat=true;M.wb=rows.length>1?rows[0][0].pts[0].z-rows.at(-1)[0].pts[0].z:0;M.drawn=!L.some(n=>n.d.rg);
 let hips=rows.at(-1);M.c=M.pel?M.pel.j.clone():m.dims.center.clone();if(hips&&M.flat){let h=hips[0].pts[0];M.c.z=h.z;M.c.y=h.y}M.c.x=cx;
 M.lat=ls.length&&ls.every(g=>g.lat);for(let n of L){n.dir=n.d.rg?V(0,1,0).applyQuaternion(Q(...n.d.q)):V(0,1,0);n.hz=n.dir.z>.5}{let b=M.pel?frameOf(M.pel.d).s:[1,1,1],sh=L.find(n=>isK(n,'chest')),w=(sh?frameOf(sh.d).s[0]:b[0])/m.dims.sz.y;M.bulk=clamp(w/.24,.5,2);M.armR=M.arms.length?M.arms.reduce((a,g)=>a+g.len,0)/M.arms.length/m.dims.sz.y:.3}
 M.fr=m.live?1.92/m.dims.total:m.factor;M.rad=ls.length?ls.reduce((a,g)=>a+HY(g.pts.at(-1).x-m.dims.center.x,g.pts.at(-1).z-m.dims.center.z),0)/ls.length:.3*m.dims.total;
 let tl=M.segs.filter(s=>s.cl==='tail').sort((a,b)=>b.N.length-a.N.length)[0];M.snake=!ls.length&&tl&&tl.N.length>=6?tl:null;if(M.snake){let N=M.snake.N,f=N.map(n=>frameOf(n.d));M.snake.coil=f.some((a,i)=>f.some((b,j)=>j>i+2&&a.o.distanceTo(b.o)<(a.s[0]+b.s[0])*.62))}M.tents=M.segs.filter(s=>s.cl==='tent');M.roll=L.some(n=>n.d.type==='Wheel');M.wing=L.some(n=>n.cl==='wing');
 // what the player can pick from
 let G=M.groups,add=(cl,label,list)=>{if(list.length)G.push({cl,label,ids:list.map(n=>n.d.id)})};
 add('body','Body',L[0]?[L[0]]:[]);rows.forEach((r,i)=>add('leg',rows.length===1?'Legs':rows.length===2?['Front legs','Back legs'][i]:i===0?'Front legs':i===rows.length-1?'Back legs':'Legs '+(i+1),r.map(g=>g.n)));
 let pairs=(cl,label,list)=>{let u=list.slice(),k=0,tot=list.filter(n=>!list.some(q=>q.d.id===n.d.twin&&list.indexOf(q)<list.indexOf(n))).length;while(u.length){let n=u.shift(),i=u.findIndex(q=>q.d.id===n.d.twin),t=i>=0?u.splice(i,1):[];k++;add(cl,tot===2&&!t.length&&cl==='arm'?(n.d.pos[0]>cx?'Left arm':'Right arm'):label+(tot>1?' '+k:''),[n,...t])}};
 armRows(M);if(M.prs>1&&M.prs<5&&M.arms.length===M.prs*2)for(let i=0;i<M.prs;i++)add('arm',rowName(i,M.prs),M.arms.filter(g=>g.pr===i).sort((a,b)=>b.s-a.s).map(g=>g.n));else pairs('arm','Arms',M.arms.map(g=>g.n));pairs('head','Head',M.necks.map(g=>g.n));pairs('tail','Tail',M.segs.filter(s=>s.cl==='tail').map(s=>s.n));pairs('tent','Tentacles',M.tents.map(s=>s.n));
 for(let cl of ['wing','ear','eye','jaw','cloth'])add(cl,MOVES[cl].n,L.filter(n=>n.cl===cl&&n.gr===n&&(cl!=='cloth'||true)));
 add('gear','Machines',L.filter(n=>n.subs.some(s=>['spin','pump'].includes(s.type))||n.cl==='gear'));for(let n of L)if(n.subs.length||n.cl==='gear')n.gear=true;
 nmMotion(m,add);
 return M}

/* ---------- when each leg lands ---------- */
const quadGaits={walk:[[0,.5],[.25,.75],.64,0,1],trot:[[0,.5],[.5,0],.47,.42,1.05],pace:[[0,.5],[.06,.56],.5,.38,1.05],canter:[[0,.33],[.33,.66],.4,.72,1.25],gallop:[[0,.1],[.5,.6],.3,1,1.5],bound:[[0,.03],[.46,.5],.31,1,1.3],pronk:[[0,0],[0,0],.34,1,.85]};
function gaitFor(M,rows,vh,g){ // -> phase for every walking leg, share of the cycle on the ground, how much it is a run
 let P=rows.length,run,b,l=1,ph=[],name=g;
 if(P===1){run=smooth((vh-.62)/.5);if(g==='walk'||g==='waddle')run*=.12;if(g==='run')run=max(.75,run);if(g==='hop'||g==='lope')run=1;b=mix(.62,.37,run);
  if(g==='hop'){b=.42;l=1.05}if(g==='lope'){b=.4;l=1.2}for(let q of rows[0])ph.push([q,g==='hop'?0:g==='lope'?(q.s>0?.24:0):rows[0].length===1?0:q.s>0?.5:0]);name=g==='auto'||!g?run>.5?'run':'walk':g}
 else if(P===2){let k=quadGaits[g]?g:M.S?.gk==='gallop'&&vh>1.55||vh>1.75?'gallop':vh>1.25?'canter':vh>.62?'trot':'walk';name=k;let [H,F,B,R,LL]=quadGaits[k];b=B;run=R;l=LL;rows.forEach((r,i)=>r.forEach(q=>ph.push([q,(i===1?H:F)[q.s>0?1:0]])))}
 else{let alt=g==='tripod'||g!=='ripple'&&g!=='bound'&&vh>.45;name=g==='bound'?g:alt?'tripod':'ripple';b=alt?.54:.72;run=alt?.15:0;l=alt?1:.8;if(g==='bound'){b=.4;run=.9;l=1.3}rows.forEach((r,i)=>{let back=P-1-i;r.forEach(q=>ph.push([q,g==='bound'?back*.12:alt?((i+(q.s>0?1:0))%2)*.5:fr1((q.s>0?.5:0)+back*(P>4?.16:.3))]))})}
 return {ph,b,run,l,name}}

/* ---------- limbs that reach for a point ---------- */
const _u=new T.Quaternion,turnTo=(a,b)=>Q().setFromUnitVectors(a,b);
function solveTwo(a,b,D,bend){ // two bones, bent the way they rest: returns the turn of each
 let la=a.length(),lb=b.length(),d=clamp(D.length(),abs(la-lb)*1.02+1e-4,(la+lb)*.9995),dir=D.clone().normalize(),r=a.clone().add(b).normalize(),q0=turnTo(r,dir),p=a.clone().addScaledVector(r,-a.dot(r)).divideScalar(la).add(bend);p.applyQuaternion(q0);p.addScaledVector(dir,-p.dot(dir));if(p.lengthSq()<1e-7)p.set(0,0,1).addScaledVector(dir,-dir.z);p.normalize();
 let c=clamp((la*la+d*d-lb*lb)/(2*la*d),-1,1),na=dir.clone().multiplyScalar(c).addScaledVector(p,Math.sqrt(1-c*c)),nb=dir.clone().multiplyScalar(d).addScaledVector(na,-la).normalize();
 let R1=turnTo(a.clone().normalize().applyQuaternion(q0),na).multiply(q0),R2=turnTo(b.clone().normalize().applyQuaternion(R1),nb).multiply(R1);return [R1,R2]}
function solveMany(ls,D){let n=ls.length,len=ls.map(v=>v.length()),tot=len.reduce((a,b)=>a+b,0),rest=V();for(let v of ls)rest.add(v);let q0=turnTo(rest.clone().normalize(),D.clone().normalize()),tgt=D.clone().clampLength(0,tot*.998),p=[V()];for(let v of ls)p.push(p.at(-1).clone().add(v.clone().applyQuaternion(q0)));
 for(let it=0;it<8;it++){p[n].copy(tgt);for(let i=n-1;i>=0;i--)p[i].sub(p[i+1]).setLength(len[i]).add(p[i+1]);p[0].set(0,0,0);for(let i=0;i<n;i++)p[i+1].sub(p[i]).setLength(len[i]).add(p[i])}
 let out=[],R=q0;for(let i=0;i<n;i++){let v=p[i+1].clone().sub(p[i]).normalize();R=turnTo(ls[i].clone().normalize().applyQuaternion(R),v).multiply(R);out.push(R)}return out}
function reachLeg(g,H,A,Qr,fold,Qf,air){ // -> world turn of every bone in the limb
 let k=g.N.length,ls=g.ls.map(v=>v.clone().applyQuaternion(Qr)),D=A.clone().sub(H),R,bend=V(0,0,g.arm?-.09:.05);
 if(k===1){let a=ls[0],R1=turnTo(a.clone().normalize(),D.clone().normalize());R=[R1];let up=abs(g.ls[0].y)/g.len>.8;g.sq=up?clamp(D.length()/a.length(),.5,1.18):1;g.slip=D.clone().sub(a.applyQuaternion(R1).multiplyScalar(g.sq)).clampLength(0,g.len*.45)}
 else if(k===2)R=solveTwo(ls[0],ls[1],D,bend.applyQuaternion(Qr));
 else{let last=qe(fold,0,0),c=ls[k-1].clone().applyQuaternion(last),B=D.clone().sub(c);R=k===3?solveTwo(ls[0],ls[1],B,bend.applyQuaternion(Qr)):solveMany(ls.slice(0,-1),B);let end=V();R.forEach((q,i)=>end.add(ls[i].clone().applyQuaternion(q)));let v=D.clone().sub(end);if(v.lengthSq()<1e-8)v.copy(c);R.push(turnTo(c.normalize(),v.normalize()).multiply(last))}
 R=R.map(q=>q.multiply(Qr));let f=g.lat?R.at(-1).clone().slerp(Qf,.4):Qf.clone();if(air)f.slerp(R.at(-1),air);R.push(f);return R}

/* ---------- soft follow-through ---------- */
function springTo(n,x,y,z,hz,zeta,dt){let s=n.sp;if(!s||!(dt>0)){n.sp={x,y,z,a:0,b:0,c:0};return n.sp}
 let w=TAU*hz,k=Math.ceil(dt/.0085),h=dt/k,g=1/(1+2*zeta*w*h+w*w*h*h);for(let i=0;i<k;i++){s.a=(s.a+w*w*h*(x-s.x))*g;s.x+=s.a*h;s.b=(s.b+w*w*h*(y-s.y))*g;s.y+=s.b*h;s.c=(s.c+w*w*h*(z-s.z))*g;s.z+=s.c*h}return s}

const exOf=n=>n.ex??=extent(n.d.p);
function moveModel(m,t,v=0,a=0,hurt=0,guard=false,which=null,style=0){
 let M=m.mo||prepMotion(m),L=m.list,S=M.S,size=m.dims.total,LL=M.LL,fr=M.fr,root=m.root,air=clamp((m.air||0)+(m.drop||0),0,1);guard=guard?1:0;
 if(m.muzzle)which=null;if(!L.length)return;
 /* how fast is it really going? */
 let P=root.position.clone(),Y=root.rotation.y;for(let q=root.parent;q&&!q.isScene;q=q.parent){P.multiply(q.scale).applyQuaternion(q.quaternion).add(q.position);Y+=q.rotation.y}
 let dt=S?(t-S.t)*(m.tk||1):0;if(!S||dt<0||dt>.7){S=M.S={t,x:P.x,z:P.z,Y,vx:0,vz:0,turn:0,ax:0,az:0,ph:0,phi:new Map,b:.6,run:0,w:0,y:0,sx:0,px:0,pz:0,py:0,cy:0,fx:0,dist:0,lag:[0,0,0,0,0,0,0,0,0,0,0,0],vy:0,air:0};dt=0}
 dt=min(dt,.05);let c=cos(Y),s=sin(Y),lx=0,lz=0,tr=0;
 if(m.pace!=null){lz=m.pace*Math.sqrt(9*LL*fr)/fr;tr=m.spin||0;let k=soft(dt,5);if(!dt){S.vz=lz}lz=mix(S.vz,lz,k)}
 else if(dt>1e-5){let dx=(P.x-S.x)/dt,dz=(P.z-S.z)/dt,d=HY(dx,dz);if(d<34){dx/=m.factor;dz/=m.factor;lx=dx*c-dz*s;lz=dx*s+dz*c}tr=clamp(Math.atan2(sin(Y-S.Y),cos(Y-S.Y))/dt,-9,9)}
 else{lx=S.vx;lz=S.vz;tr=S.turn}
 set(S,{t,x:P.x,z:P.z,Y});let k=soft(dt,15),ox=S.vx,oz=S.vz;if(dt){S.vx=mix(S.vx,lx,k);S.vz=mix(S.vz,lz,k);S.turn=mix(S.turn,tr,soft(dt,9));let u=Math.sqrt(9*LL*fr)/fr*6,q=soft(dt,7);S.ax=mix(S.ax,clamp((S.vx-ox)/dt/u,-1,1),q);S.az=mix(S.az,clamp((S.vz-oz)/dt/u,-1,1),q)}
 S.lag[0]=mix(S.lag[0],S.turn,soft(dt,9));for(let i=1;i<12;i++)S.lag[i]+=(S.lag[i-1]-S.lag[i])*soft(dt,11);
 let sp=HY(S.vx,S.vz),eff=sp+abs(S.turn)*M.rad*.55,vh=eff*fr/Math.sqrt(9*LL*fr),fwd=sp>1e-4?S.vz/sp:0;S.w=mix(S.w,smooth(vh/.2),soft(dt,10));let w=S.w*(1-air);S.dist+=S.vz*dt;
 /* choices */
 let top=mvOf(L[0].d),bo=top.o,g0=L[0].d.mv?.g||'auto',T=t*top.s,hits=!!a;
 for(let g of M.arms){g.walk=!air&&!a&&!m.dance&&mvOf(g.n.d).o==='knuckle'&&g.N[0].d.rg&&!guard;g.mv=mvOf(g.n.d)}
 let legRows=[],hold=new Set;for(let r of M.rows){let o=mvOf(r[0].n.d);for(let g of r)g.mv=mvOf(g.n.d);if(o.o==='dangle'||r.every(g=>g.up))r.forEach(g=>hold.add(g));else legRows.push(r)}
 if(!legRows.length&&M.rows.length&&!M.rows.at(-1).every(g=>g.up)){let r=M.rows.at(-1);r.forEach(g=>hold.delete(g));legRows=[r]}
 let rear=0;if(M.flat&&M.rows.length>1&&(bo==='rear'||hold.size&&legRows.length===1&&legRows[0]===M.rows.at(-1))){rear=1;for(let r of legRows.slice(0,-1))r.forEach(g=>hold.add(g));legRows=[M.rows.at(-1)]}
 let hands=M.arms.filter(g=>g.walk),kn=0;if(hands.length){let r=[...hands];legRows=[r,...legRows]}
 let G=gaitFor(M,legRows.length?legRows:[[]],vh,g0);S.gk=G.name;M.name=G.name;S.run=mix(S.run,G.run,soft(dt,6));S.b=mix(S.b,G.b,soft(dt,6));let run=S.run*w,b=S.b;
 let lead=G.ph.length?G.ph[0][0].mv||mvDef:mvDef,Lc=LL*(1+1.35*min(vh,1.9))*G.l*clamp(lead.s,.35,2.5)*(lead.o==='shuffle'?.6:lead.o==='sneak'?1.1:1);Lc=max(Lc,eff/4.6,.05*size);S.ph+=eff/Lc*dt;b=max(.13,min(b,(M.lat?.54:1.16)*LL/Lc)); // the faster it goes, the shorter each foot stays down
 let ac=m.act,au=ac?ac.u:0,aL=ac?actWind(au):0,aH=ac?actHit(au):0,env=ac?smooth(au/.25)*(1-smooth((au-.78)/.22)):0,ak=ac?ac.ids?.mv?'draw':ac.k||'':'',isA=n=>!!ac&&(ac.ids.includes(n.gr.d.id)||ac.ids.includes(n.d.id)),leap=m.leap||0,lv=m.leapV||0,up1=ac?smooth(au/.34)*(1-smooth((au-.47)/.1)):0;
 /* where every foot wants to be */
 let F=[],ctr=m.dims.center,sup=0,supN=0,crouch=LL*(.018+.045*run+.1*guard+.3*(m.kneel||0)),hz=[0,0],hn=[0,0],yawH=0,yawF=0,sway=0,rowsN=legRows.length,widest=.01;
 crouch+=LL*({low:.17,heavy:.05,wave:.1,bounce:.03}[bo]||0);
 for(let [g,ph] of G.ph){let o=g.mv||mvDef,st=o.o,cur=S.phi.get(g);if(cur==null||!dt)cur=ph;else{let d=fr1(ph-cur+.5)-.5;cur=fr1(cur+d*soft(dt,5))}S.phi.set(g,cur);
  let y=fr1(S.ph+cur),R=g.pts.at(-1),rx=R.x-ctr.x,rz=R.z-ctr.z,ux=S.vx+S.turn*rz,uz=S.vz-S.turn*rx,cap=g.len*(g.lat?.27:.6),hx=0,hy=0;if(eff>1e-4){let q=b*Lc/eff/2;hx=ux*q;hy=uz*q;let l=HY(hx,hy);if(l>cap){hx*=cap/l;hy*=cap/l}}
  let on=y<b,q,lift=0,pit=0,u=0;
  if(on){let e=y/b;q=1-2*e;pit=.62*smooth((e-.62)/.38)*(.55+.45*run)}
  else{u=(y-b)/(1-b);let h=max(-1.9,-2*(1-b)/b),u2=u*u,u3=u2*u;q=-(2*u3-3*u2+1)+(u3-2*u2+u)*h+(-2*u3+3*u2)+(u3-u2)*h;lift=Math.pow(sin(PI*Math.pow(u,.82)),1.1);pit=mix(.62*(.55+.45*run)+.35*run,-.3,smooth(u/.85))*(1-smooth((u-.93)/.07)*.6)}
  let H=g.len*(rowsN>2?.13:.085+.17*run)*o.r;if(st==='high')H=g.len*.34*o.r;if(st==='stomp'){H*=1.7;if(!on)lift=u<.7?sin(PI*.5*u/.7):cos(PI*.5*(u-.7)/.3)}if(st==='shuffle'){H*=.22;pit*=.3}if(st==='sneak')H*=1.5;if(st==='spring')H*=1.35;
  if(on!==g.was){if(on&&g.was===false&&w>.35){m.steps=(m.steps||0)+1;g.land=1}g.was=on}g.land=max(0,(g.land||0)-dt*7);
  let wide=(st==='sprawl'?1.38:1)*(rowsN===1&&legRows[0].length===2?1-.42*run*abs(fwd):1),cxr=M.c.x,x=cxr+(R.x-cxr)*wide*(G.name==='waddle'?1.15:1)+hx*q*w,z=R.z+hy*q*w,yy=R.y+(lift*H+max(0,sin(pit))*g.foot*.38)*w;
  if(g.arm){let sh=g.pts[0];x=sh.x+(sh.x-cxr)*.12+hx*q*w;z=g.kz??sh.z;z+=hy*q*w;yy=M.G+(g.e?max(.02*size,sh.y*0+frameOf(g.e.d).s[1]*.72):0)+lift*H*w}
  if(m.dance){let e=sin(t*5.2+(g.s>0?0:PI));yy+=max(0,e)*LL*.13}
  F.push({g,x,y:yy,z,on:on||w<.05,u,pit:pit*w*(sp>1e-4?fwd:0),lift:lift*w,off:hy*q*w});crouch+=LL*({sneak:.15,sprawl:.16,spring:.04,stomp:.02}[st]||0)*clamp(o.l*2,0,2)/G.ph.length+LL*.16*max(0,o.l-.5)/G.ph.length;
  if(on){let q=sin(PI*y/b);sup+=q*q}supN++;let rowI=legRows.findIndex(r=>r.includes(g)),front=rowsN>1&&rowI<rowsN/2?1:0;hz[front]+=hy*q*w;hn[front]++;let arm2=(R.x-cxr);if(front)yawF-=hy*q*w*Math.sign(arm2);else yawH-=hy*q*w*Math.sign(arm2);widest=max(widest,abs(arm2));sway+=(on?1:-.4)*(R.x-cxr)/max(1,G.ph.length)}
 // legs that kick, paw the air or tuck for a jump leave the ground
 for(let f of F){let g=f.g,one=ac&&isA(g.n),quad=rowsN>1,lead1=(ac?.side?g.s===ac.side:g.s>0)||F.length===1;f.free=0;f.ang=0;f.scl=1;
  if(one&&!g.arm){if(ak==='back'&&(quad||lead1)){f.free=env;f.ang=-.6*aL*(1-aH)+1.5*aH;f.scl=1-.3*aL}
   if(ak==='rear'){if(quad){f.free=up1;f.ang=-.8+.3*sin(au*26+g.s*1.4);f.scl=.74}else if(lead1){f.free=up1;f.ang=-1.05;f.scl=.62}}
   if(ak==='kick'&&(lead1||quad&&g.s>0)){f.free=env;f.ang=.55*aL-1.5*aH;f.scl=1-.28*aL}
   if(ak==='stomp'&&lead1){f.free=up1;f.ang=-.95;f.scl=.62}
   if(ak==='sweep'&&lead1){f.free=env;f.ang=-1.15*env;f.scl=1.02}}
  if(m.limp){f.ang=mix(f.ang,g.s>0?.16:-.14,m.limp);f.scl=mix(f.scl,.93,m.limp);f.free=max(f.free,m.limp*.98)}
  if(ak==='roll'){f.free=env;f.ang=-.5;f.scl=.55}
  if(leap>0){let ft=quad?legRows.findIndex(r=>r.includes(g))<rowsN/2:g.s>0,k=leap*(1-.0),t2=ft?-.85+.35*max(0,-lv):.75*max(0,lv)-.35*max(0,-lv);f.ang=mix(f.ang,t2,k);f.scl=mix(f.scl,.82,k);f.free=max(f.free,k*.95)}
  if(f.free>.3)f.skip=1}
 yawH/=max(1,hn[0])*LL;yawF/=max(1,hn[1])*LL;hz=hz.map((h,i)=>h/max(1,hn[i])/LL);
 /* the trunk rides on the feet */
 let R=top.r*({loose:1.7,swagger:1.9,bounce:1.3,stiff:.12,heavy:1.25,wave:1.5,low:.7}[bo]||1),twist=(m.muzzle&&'gungrind'.includes(WP[m.muzzle.d.kit]?.k)?.06:style===1?-.55:.42)*a,flat=M.flat&&!rear,biped=rowsN<=1;
 let brea=sin(T*1.9),idle=(1-w)*(1-air),shift=sin(T*.62)*idle;
 let py=clamp(yawH*(flat?.3:.34)*R,-.45,.45),cy=clamp((rowsN>1&&flat?yawF*.3:-yawH*.42)*R,-.5,.5),bx=0,bz=0;
 if(rowsN>2)S.fx=0;bx+=(biped?.05*w+.27*run:0)*fwd+S.az*(flat?-.1:.22)+.13*guard-.2*hurt+.13*a+.17*air+.22*air*min(1,vh*.5);if(bo==='low')bx+=flat?(rowsN>2?0:.05):.3;if(bo==='heavy')bx+=.07;if(bo==='swagger'&&!flat)bx-=.07;
 bz+=clamp(-S.turn*S.vz*fr*.018,-.3,.3)+(biped&&F.length>1?clamp((F.find(q=>q.g.s>0)?.lift||0)-(F.find(q=>q.g.s<0)?.lift||0),-1,1)*-.055*(1-.4*run)*R:0)-.08*hurt+(.02*shift)*R;
 if(G.name==='waddle')bz+=.2*w*sin(TAU*S.ph)*top.r;
 let flex=flat?clamp(hz[0]-hz[1],-1.1,1.1)*.34*run*R:0;
 if(ac?.lean)bx+=ac.lean*aH-.12*aL;if(rear)bx-=1.12;if(m.kneel)bx+=.16*m.kneel;
 if(hands.length){ // lean until the hands touch the ground
  let sh=hands[0],r=sh.len*.94+(sh.e?frameOf(sh.e.d).s[1]*.6:0),rel=sh.pts[0].clone().sub(M.c),want=1.35;for(let q=0;q<=1.35;q+=.05){if(M.c.y-crouch+rel.y*cos(q)-rel.z*sin(q)<=M.G+r){want=q;break}}bx+=want;for(let q of hands)q.kz=M.c.z+rel.y*sin(want)+rel.z*cos(want)+.12*sh.len}
 if(m.dance){let q=t*5.2;twist+=.3*sin(q*.5);bz+=.1*sin(q);crouch+=abs(sin(q))*LL*.09;S.sx=.09*LL*sin(q)}
 let ab=0,ay=0,lg=0,sy=0,szz=0,pvt=null;
 if(ac){let quad=M.rows.length>1&&M.flat;
  if(ak==='back'){let last=M.rows.at(-1)?.some(g=>isA(g.n));ab=quad&&last?.62*aH-.1*aL:.5*aH-.05*aL;if(quad)ay=sin(max(0,ab))*M.wb*.94}
  else if(ak==='rear'){let e=au>.47?sin(PI*clamp((au-.47)/.25,0,1)):0;ab=(quad?-.92:-.22)*up1+.13*e;ay=quad?.05*LL*up1:0;ay-=.05*LL*e}
  else if(ak==='stomp'){ab=-.1*up1+.12*aH;ay=-.06*LL*aH}
  else if(ak==='kick'){ab=(quad?-.06:-.3)*aH+.08*aL}
  else if(['punch','hook','upper','flurry','reach','lash','grab'].includes(ak)){lg=(.2*aH-.06*aL)*LL;ab=.08*aH-.05*aL;sy=(ak==='flurry'?.22*sin(au*34)*env:ak==='hook'?-.4*aL+.45*aH:-.28*aL+.34*aH)*-1}
  else if(ak==='smash'){ab=-.2*aL+.42*aH;lg=.12*LL*aH}
  else if(['butt','bite','chomp','gore','toss'].includes(ak)){lg=(.32*aH-.14*aL)*LL;ab=(quad?.1:.26)*aH-.1*aL;if(ak==='toss')ab=.18*aL-.2*aH}
  else if(ak==='ram'){ab=(quad?.1:.42)*env;ay=-.08*LL*env}
  else if(ak==='roar'){ab=-.14*env;szz=.015*sin(t*55)*env}
  else if(ak==='swing'){sy=-.3*aL+.35*aH}
  else if(ak==='drop'){ab=.2*env;let e=au>.7?sin(PI*clamp((au-.7)/.3,0,1)):au<.3?sin(PI*au/.3)*.7:0;ay=-.3*LL*e}
  else if(ak==='pounce'){let e=au>.7?sin(PI*clamp((au-.7)/.3,0,1)):au<.3?sin(PI*au/.3):0;ay=-.26*LL*e;ab=(quad?-.25:.25)*(leap>0?lv:0)}
  else if(ak==='roll'){ab=TAU*2*smooth((au-.22)/.64);pvt=ctr.clone()}
  else if(ak==='quake'||ak==='burst'){ay=(-.24*aL+.1*aH)*LL;szz=.02*sin(t*60)*aL}
  else if(ak==='gust'){ab=-.2*aL+.2*aH}
  else if(ak==='slam'||ak==='whip'){sy=ak==='whip'?-.3*aL+.4*aH:0;ab=quad?0:.12*aH}
  else if(ak==='sting'){ab=quad?.12*aH:.3*aH}
  else if(ak==='draw'){let q=mvHelp(ac,aL,aH,LL),k=quad?.5:1;ab=q.ab*k;ay=q.ay*k;sy=q.sy*k;lg=q.lg*k}
  else{ab=-.1*aH;szz=.018*sin(t*62)*aL}
  if(ac.spin){sy+=TAU*smooth((au-.3)/.42);ay-=.1*LL*env}}
 if(leap>0&&!ac&&M.flat)ab-=.3*lv*leap;
 let ks=soft(dt,16);S.px=mix(S.px,bx,ks);S.pz=mix(S.pz,bz,soft(dt,11));S.py=mix(S.py,py,ks);S.cy=mix(S.cy,cy,ks);S.fx=mix(S.fx,flex,ks);if(!m.dance)S.sx=mix(S.sx,sway*(biped?.34:.12)*w*(1-.6*run)*R+shift*.09*widest*2,soft(dt,9));
 let qb=qe(S.px-S.fx*.5+ab+(M.drawn&&M.flat?-S.fx*.7:0),S.py+twist+sy,S.pz+szz),oy=ay,ozz=0;
 if(!M.legs.length){let e=sin(S.dist/LL*2.4);if(M.snake)oy=0;else if(M.tents.length){oy=LL*(.12*w*max(0,sin(TAU*S.ph))+.03*brea)}else if(!M.roll){if(M.wing)oy=size*(.09+.03*sin(t*3.2));else{let h=fr1(S.ph);oy=LL*1.1*w*max(0,sin(PI*h/.72)*(h<.72));S.hop=h<.72?h/.72:0}}}
 oy+=(m.lift||0)*size*(1+.12*sin(t*3));if(air&&!m.drop)oy+=.02*size*sin(t*(M.wing?7:3));
 // first pass: trunk only, to learn where the hips and shoulders are
 let cc=pvt||M.c,off=m.base.position,ql=new Map,A2=(n,x,y,z)=>ql.set(n,qe(x,y,z)),bel=L.filter(n=>n.d.rg?.k==='belly'),chs=L.filter(n=>n.d.rg?.k==='chest'),stif=bo==='stiff'?.15:1;
 let nb=max(1,bel.length+chs.length),dy=S.cy-S.py,wav=bo==='wave'||flat&&M.rows.length>1?1:0;
 bel.forEach((n,i)=>A2(n,(.5*S.fx*(n.hz?1.1:flat?-.5:0)+(flat?-S.px*.4*!n.hz:.02*run-.012*brea))/max(1,bel.length)+.08*guard,dy/nb+(bo==='wave'?.2*w*sin(TAU*S.ph-1.2-i*.7)*top.r:0)-S.lag[1]*(flat?.028:.012)/nb,(biped?-S.pz*.55:0)/max(1,bel.length)+(m.dance?.1*sin(t*5.2):0)));
 chs.forEach((n,i)=>A2(n,(n.hz&&flat?.75*S.fx:flat?-.75*S.fx:.03*run)+.02*brea*stif+(rear&&i===0?.12:0),dy/nb-S.lag[2]*(flat?.03:.014)/nb+(style===1?-.45:.24)*(m.arms?.length?a:0)*(m.muzzle?.25:1),(biped?-S.pz*.6:0)+.02*sin(T*.9)*R*.5+(flat?0:.045*(M.bulk-.7)*w*sin(TAU*S.ph)*R)));
 let place=(n)=>{let l=ql.get(n);if(n.up){n.P.copy(n.o0).applyQuaternion(n.up.Q).add(n.up.P);n.Q.copy(n.up.Q);if(l)n.Q.multiply(l)}else{n.P.copy(n.j).sub(cc).applyQuaternion(qb).add(cc);n.Q.copy(qb);if(l)n.Q.multiply(l)}};
 let trunk=n=>{while(n){if(n.cl!=='body'&&n.cl!=='head')return false;n=n.up}return true};M.tk??=L.filter(n=>n.cl==='body'&&trunk(n));for(let n of M.tk)place(n);
 let need=1e9;for(let f of F){let p=f.g.n.up;f.H=p?f.g.n.o0.clone().applyQuaternion(p.Q).add(p.P):f.g.n.j.clone();f.H.x+=S.sx;if(f.skip||!f.on&&f.lift>.25)continue;let r=f.g.len*(f.g.N.length>2?.93:.988),h=HY(f.x-f.H.x,f.z-f.H.z);if(f.g.N.length>1)need=min(need,f.y+Math.sqrt(max(r*r-h*h,r*r*.2))-f.H.y)}
 let yb=0;if(F.length){let avg=b*.5*supN/max(1,supN),q=(sup/max(1,supN))/max(.12,b*.5)-1;yb=-LL*(.052+(bo==='bounce'?.06:0)+(lead.o==='spring'?.05:0))*run*clamp(q,-1,1.4)*(rowsN>2?.3:1);if(bo==='heavy'||lead.o==='stomp')for(let f of F)yb-=LL*.03*(f.g.land||0)*w;
  let want=min(-crouch-LL*.006*brea*idle,need);want=max(want,-LL*.55,-M.clear*.8)+yb;S.y=dt?mix(S.y,want,soft(dt,20)):want;if(S.y>need+LL*.012)S.y=need+LL*.012}else S.y=mix(S.y,0,ks);
 let by=S.y*(1-air)+oy;
 m.body.quaternion.copy(qb);let piv=cc.clone().add(off);m.body.position.copy(piv).sub(piv.clone().applyQuaternion(qb));m.body.position.x+=S.sx*(1-air);m.body.position.y+=by;m.body.position.z+=lg;
 let sq=S.hop!=null&&!M.legs.length&&!M.snake&&!M.tents.length&&!M.wing&&!M.roll?w*(S.hop?.1*sin(PI*S.hop):-.14*sin(PI*(fr1(S.ph)-.72)/.28)):0;m.body.scale.set(1-sq*.5,1+sq,1-sq*.5);
 let shift3=V(S.sx*(1-air),by,lg),Qi=Q();
 for(let f of F)f.g.f=f;
 /* second pass: everything, parents first */
 let strikers=which&&m.nodes[which]?.arm?[m.nodes[which].arm]:m.strike;if(M.prs>1&&strikers===m.strike&&!m.muzzle&&strikers?.length===1){if(a>.02&&!(S.a9>.02))S.n9=(S.n9??-1)+1;S.a9=a;let q=M.turnArm[(S.n9||0)%M.turnArm.length];if(q?.n.arm&&!m.list.some(n=>n.held&&n.d.type==='Weapon'))strikers=[q.n.arm]}let face=qe(0,S.py*.35,0);
 for(let n of L){let d=n.d,g=d.rg,kk=g?.k,sd=n.side,mv=mvOf(n.gr.d),o=mv.o,tt=t*mv.s,x=0,y=0,z=0,ch=n.chain,done=false,hzS=mix(8,2.4,mv.l),ze=mix(1,.38,mv.l),spr=false;
  if(n.cl==='body'){if(M.tk.includes(n)){n.P.add(shift3);n.piv.quaternion.copy(ql.get(n)||Qi);continue}}
  if(ch&&!ch.arm||ch?.walk){let gg=ch,i=gg.N.indexOf(n);
   if(i===0){let f=gg.f,pq=n.up?n.up.Q:qb,pp=n.up?n.up.P:V();gg.R=null;gg.slip=null;
    if(f&&d.axis!=='Fixed'&&(d.axis==='Auto'||g)){let Hh=n.up?n.o0.clone().applyQuaternion(pq).add(pp):n.j.clone().sub(cc).applyQuaternion(qb).add(cc).add(shift3),A=V(f.x,f.y,f.z);
     if(air){let r=gg.pts.at(-1).clone().sub(gg.pts[0]),flap=sin(t*5+gg.s*1.3+gg.pts[0].z*3)*.06,tk=r.clone().multiplyScalar(gg.lat?.8:.8).applyQuaternion(pq);tk.y+=0;tk.z-=gg.len*(.3+flap);tk.add(Hh);A.lerp(tk,air)}
     if(f.free>0){let r=gg.pts.at(-1).clone().sub(gg.pts[0]).applyQuaternion(qe(f.ang,0,0)).multiplyScalar(f.scl).applyQuaternion(pq).add(Hh);A.lerp(r,f.free)}
     let ref=Q().slerp(pq,.4);if(gg.arm)ref=Q();ref.slerp(pq,max(air,f.free));if(!g)ref=face.clone().slerp(pq,f.free)
     gg.R=reachLeg(gg,Hh,A,ref,f.pit*.75+f.lift*.35*(fwd>=0?1:-1),qe(clamp(f.pit,-.5,1.1),S.py*.2,0),max(air,f.free*.9));gg.pq=pq}
    else gg.hang=1}
   if(gg.R&&i>=0){n.ql.copy(i?gg.R[i-1]:gg.pq).invert().multiply(gg.R[i]);if(gg.slip&&i===0){n.piv.scale.y=gg.sq;if(gg.e)gg.e.piv.scale.y=1/gg.sq}if(gg.slip&&i===0)n.piv.position.copy(n.o0).add(gg.slip.clone().applyQuaternion(gg.pq.clone().invert()));done=true}
   else if(gg.R&&n===gg.e){n.ql.copy(gg.R[gg.N.length-1]).invert().multiply(gg.R[gg.N.length]);done=true}
   else if(!gg.R){let u=sin(tt*1.7+gg.pts[0].z*2+gg.s*.8),e=n===gg.e;x=(i===0?(gg.lat?0:-.55-.25*rear):e?.35:i===1?1.05:-.5)+.07*u*mv.r+(i===0?.1*w*sin(TAU*S.ph+gg.s):0);if(gg.lat){x=0;z=i===0?sd*(.5+.05*u):i===1?-sd*.5:0}spr=true}
  }
  else if(n.cl==='arm'){
   let i=ch?ch.N.indexOf(n):0,hand=ch?n===ch.e:d.type==='Hand',hit=a&&strikers?.includes(n.arm)?a:0;if(!g){hit=0}
   let leg=F.find(q=>!q.g.arm&&q.g.s===(ch?.s||sd))||null,sw=leg?leg.off/LL*1.5:sin(TAU*S.ph+(sd>0?PI:0))*w*.6,u=sin(tt*1.9+sd*.5),up=i===0&&!hand,rr=mv.r*clamp(1.32-(M.armR-.3)*1.5,.6,1.3),act=isA(n)&&ak!=='draw'&&(ac.both||ak==='roar'||(M.arms.filter(g=>isA(g.n)).length<2||(ch?.s||sd)*(ac.side||1)>0)),pr=M.prs>1?ch?.pr||0:0;if(pr){sw*=pr%2?-.72:.8;tt+=pr*1.37;u=sin(tt*(1.9+pr*.23)+sd*.5)}
   if(up){x=sw*(.62+.35*run)*rr+.03*u;z=sd*(.05+.025*u+.05*run);y=0;if(o==='sprint')x=sw*1.35*rr+.15*w;if(o==='loose'){x=sw*1.05*rr+.06*u;z=sd*(.1+.09*sin(tt*2.3+sd))*rr}if(o==='reach'){x=-1.5+.09*sin(tt*1.3+sd)*rr+sw*.12;z=sd*.04}if(o==='back'){x=.2+.75*max(w,.25)*rr+.05*u;z=sd*(.16+.1*w)}if(o==='box'){x=-.75+.07*sin(tt*4.2+sd*1.2)*rr;y=-sd*.3}if(o==='mantis'){x=-.5+.05*u*rr;z=sd*.05}if(o==='tuck'){x=.3+.03*u;z=sd*.1}if(o==='flail'){x=-2.5+.55*sin(tt*5.2+sd*1.6)*rr;z=sd*(.35+.35*sin(tt*4.1+sd))*rr}if(o==='knuckle'){x=-.35;z=sd*.1}}
   else if(hand){x=-.05+.1*w*sin(TAU*S.ph+sd)-.12*sw;if(o==='loose')x=.2*sin(tt*2.3+sd-.9)*rr;if(o==='reach')x=.35+.1*u;if(o==='mantis')x=1.15;if(o==='flail')x=.4*sin(tt*5.2+sd*1.6-1)*rr;if(!g)x*=.6}
   else{x=-(.14+.2*w+1.05*run)-.22*max(0,-sw)*w;if(o==='sprint')x=-(.35+1.35*w)-.3*max(0,-sw);if(o==='loose')x=-.16-.35*max(0,-sw)-.12*sin(tt*2.3+sd-.5)*rr;if(o==='reach')x=-.16-.06*u;if(o==='back')x=-.12;if(o==='box')x=-1.65-.12*sin(tt*4.2+sd*1.2)*rr;if(o==='mantis')x=-1.95;if(o==='tuck')x=-2.05;if(o==='flail')x=-.5+.45*sin(tt*5.2+sd*1.6-.7)*rr}
   if(guard){if(up){x=-.75+.32*pr;y=-sd*.35;z=sd*(.05+.2*(style===1)+.16*pr)}else if(!hand)x=-1.05+.2*pr;if(!g&&up){x=-.82;z=sd*.38}}
   if(air&&!hit){if(up){x+=.25*air;z+=sd*.4*air}}
   if(hit){if(up){x=mix(x,-1.95,hit);y+=(style===1?-1.2:-.15)*sd*hit}else if(!hand)x=x*(1-hit)-.12*hit+.2*hit;else x-=.1*hit}
   if(n.arm?.aim){let K=m.muzzle&&WP[m.muzzle.d.kit]?.k==='grind'?.6:0;if(up){x=x*(1-hit)-1.2*hit;y=0}else if(!hand)x=x*(1-hit);else x=x*(1-hit)+(1.2+K)*hit}
   if(act){let L=aL,H=aH,e=env,b=1-e;if(ak==='flurry'||ak==='mill'){let q=ak==='mill'?TAU*2.2*smooth((au-.2)/.65)+(sd>0?0:PI):0,j=max(0,sin(au*40+(sd>0?0:PI)))*e;if(ak==='mill'){if(up){x=x*b-q;z=sd*.2*e}else x=x*b-.1*e}else if(up){x=x*b+(.55-2.1*j)*e;y=-sd*.12*e}else if(!hand)x=x*b-(2.1-2*j)*e;else x*=b}
    else{let P={punch:[[.75,-1.62],[-2.1,-.08],[0,.05],[-.1,-.05]],reach:[[.8,-1.6],[-1.9,-.04],[0,0],[0,0]],hook:[[-1.1,-1.5],[-.7,-.25],[-1.2,1.05],[.35,.1]],upper:[[.7,-2.35],[-1.3,-.85],[0,.1],[.1,0]],smash:[[-2.95,-.95],[-.5,-.12],[0,0],[.12,-.05]],lash:[[-1,-1.4],[-.6,-.1],[-.9,.9],[.2,0]],grab:[[.5,-1.6],[-1.4,-.3],[.3,-.35],[.2,-.1]]}[ak]||[[.3,-1.5],[-1,-.3],[0,0],[.1,0]];
     if(up){x=x*b+P[0][0]*L+P[0][1]*H;y=y*b+sd*(P[2][0]*L+P[2][1]*H);z=z*b+sd*(P[3][0]*L+P[3][1]*H)}else if(!hand)x=x*b+P[1][0]*L+P[1][1]*H;else x=x*b+.25*H}}
   if(m.limp&&!hand){let q=m.limp;if(up){x=mix(x,-.12,q);y*=1-q;z=mix(z,sd*(1.0+.18*(pr||0)),q)}else x=mix(x,-.42,q)}
   if(g){let k=act&&ak==='reach'&&!up?1+1.15*aH:1;n.piv.position.copy(n.o0).multiplyScalar(k);if(up&&ch){let q=ch.len*(.045+.02*M.bulk);n.piv.position.z-=(act?-(aH*1.6-aL)*q:sw*q);n.piv.position.y+=abs(sw)*q*.5+.35*q*sin(tt*1.9)*(1-w)*.4}}else if(ak==='reach'&&act)n.piv.position.copy(n.o0).multiplyScalar(1+.6*aH);
   if(m.dance&&g){let q=t*5.2+(sd>0?0:PI)+pr*PI*.6;if(up){x=-1.5-.7*sin(q);z=sd*(.35+.25*sin(t*5.2));y=0}else if(!hand)x=-.7-.35*cos(q);else x=.3*sin(q)}
   spr=true;if(act){hzS=26;ze=1}else if(hit||guard||n.arm&&strikers?.includes(n.arm)&&a){hzS=16;ze=1}if(i>0||hand)hzS*=.86}
  else if(n.cl==='head'){ // the head keeps level while the body works
   let i=n.ni||0,left=(n.nn||1)-i,hd=kk==='head'||d.type==='Head',par=n.up?n.up.Q:qb,lk=[0,0,0],r=mv.r,seed=(d.joint[0]||0)*3+1,keep=o==='lock'?0:o==='wobble'?.35:o==='snake'?.55:.86,b2=sin(TAU*S.ph*2);
   if(o==='natural'){lk=[.03*sin(tt*1.7)+.05*wander(tt,seed+3,3.1)*idle,.2*wander(tt,seed,2.9)*(1-.6*w)+clamp(S.turn*.06,-.35,.35),.04*sin(tt*1.1)]}
   if(o==='look')lk=[.16*wander(tt,seed+5,1.5)*r,.75*wander(tt,seed,1.25)*r,.1*wander(tt,seed+8,1.7)*r];
   if(o==='bob'){lk=[.05,.25*wander(tt,seed,.9)*idle,0]}
   if(o==='nod')lk=[.24*sin(tt*3+(w?TAU*S.ph:0))*r,.05*sin(tt),0];
   if(o==='snake')lk=[.14*sin(tt*1.3-i*.6)*r,.4*sin(tt*1.7-i*.8)*r,.12*sin(tt*1.7-i*.8+1)*r];
   if(o==='sniff')lk=[.55*r+.06*sin(tt*7)*max(0,sin(tt*.9)),.35*wander(tt,seed,1.6),0];
   if(o==='proud')lk=[-.2*r+.02*sin(tt*1.4),.16*wander(tt,seed,3.4),0];
   if(o==='wobble')lk=[.16*sin(tt*3.1)*r,.1*sin(tt*2.3),.24*sin(tt*2.6+.7)*r+.1*b2*w];
   if(m.dance)lk=[0,.2*sin(t*2.6),.16*sin(t*5.2)];
   if(!g&&n.up)keep*=exOf(n).w>exOf(n.up).w*.3&&Math.min(exOf(n.up).h,exOf(n.up).w)<exOf(n.up).w*.6?.1:.62;let want=qe(lk[0]+.1*guard-.12*air+(m.kneel||0)*.4,lk[1],lk[2]),level=Q().slerp(par,1-keep),tgt=level.multiply(want),loc=par.clone().invert().multiply(tgt),sh=1/left;loc=Q().slerp(loc,hd?1:sh*.9);_eu.setFromQuaternion(loc);x=_eu.x;y=_eu.y;z=_eu.z;
   if(o==='bob'&&!hd||o==='bob'&&(n.nn||1)===1){let q=fr1(S.ph*2),e=q<.7?1-2*q/.7:-1+2*smooth((q-.7)/.3);x+=-.3*e*w*r/max(1,(n.nn||1)-1)}
   if(flat&&!hd)x+=.05*w*b2*(1-run)/max(1,n.nn-1)-.1*S.fx;if(!(m.arms?.length))x+=(hd?.45:.3)*a;if(ac){let k=1/max(1,(n.nn||1)*.6);if(['butt','bite','chomp'].includes(ak)){x+=(-.42*aL+.62*aH)*k;if(ak==='chomp')z+=.38*sin(au*44)*aH}
    else if(ak==='ram'||ak==='gore'&&aL>aH)x+=(ak==='ram'?.55*env:.5*aL)*k;else if(ak==='gore')x-=.4*aH*k;else if(ak==='toss')x+=(.6*aL-.75*aH)*k;else if(ak==='swing'){y+=(-.95*aL+1.05*aH)*k*1.2;z+=(-.2*aL+.25*aH)*k}else if(ak==='roar'||ak==='breath')x+=(ak==='roar'?-.45*env:-.35*aL+.15*aH)*k+.03*sin(t*50)*env}
   if(o==='sniff'&&!hd&&flat)x+=.18*r;if(o==='proud'&&!hd&&flat)x-=.12*r;spr=true;hzS=mix(9,3.2,mv.l);ze=mix(1,.5,mv.l);if(ac&&env>.05){hzS=20;ze=1}}
  else if(n.cl==='tail'||n.cl==='tent'){
   let i=n.si||0,N=n.sn||1,e=(i+1)/N,r=mv.r,tn=n.cl==='tent',one=N===1&&!g?1.6:N<3?1:1,ph=S.dist/size*TAU;if(d.kit==='vines'||d.kit==='suckers')r*=.4;
   if(!tn){let lag=S.lag[min(11,i+1)];
    if(M.snake&&n.gr===M.snake.n){ // uncoils to trail behind, and the wave stays still on the ground while the body slides along it
     let th=.85*r*sin(ph*1.5-i*.75)*(1-e*.25)-S.lag[min(11,i+1)]*.12*e,down=n.dir.y<-.55||i<2&&n.dir.y<-.2,go=down?n.dir.clone():V(sin(th),0,-cos(th)),R=Q().slerp(turnTo(n.dir,go),M.snake.coil?0:w).premultiply(qe(.015*sin(tt*.9-i*.5),.05*sin(tt*1.1-i*.6)*r+(M.snake.coil?.16*w*r*sin(ph*1.5-i*.6):0),0));n.ql.copy(n.up?n.up.Q:Qi).invert().multiply(R);done=true}
    else{y=(.035+.05*e)*sin(tt*1.6-i*.55)*r+(.05+.06*e)*w*sin(TAU*S.ph-i*.55)*r-lag*.055*(.5+e);x=.03*sin(tt*1.1-i*.4)*r-S.az*.12*e+.05*run*sin(TAU*S.ph*(flat?1:2)-i*.5);
     if(o==='wag'){let q=max(.35,.5+.5*sin(tt*.7));y=.24*q*sin(tt*9-i*.42)*r}
     if(o==='balance')y=-lag*.16*(1-.4*e)-S.py*.7+.02*sin(tt*1.3-i*.5)*r;
     if(o==='whip'){let q=fr1(tt*.42),k=q<.35?sin(PI*q/.35):0;y=.06*sin(tt*2-i*.5)+(k*.5*sin(tt*13-i*.75))*r}
     if(o==='high'){x=.2*r*(1-e*.4)+.02*sin(tt*1.4-i*.5);y*=.7}
     if(o==='curl'){x=.1;y=.38*r*(.5+e*.7)+.05*sin(tt*1.4-i*.4)}
     if(o==='scorpion'){x=(.34+.16*e)*r+.03*sin(tt*1.6-i*.4);y*=.4}
     if(o==='swim')y=(.1+.17*e)*sin(tt*(2+4*w)-i*.85)*r;
     if(o==='drag'){x=(i<2?-.16:.05)*r;y=-lag*.12+.02*sin(tt-i*.5)}
     if(!g)y*=2.1}}
   else{let side=n.gr.d.joint[0]<ctr.x?-1:1,k=n.gr.i*.7;x=.11*sin(tt*1.5-i*.62+k)*r;y=.1*sin(tt*1.2-i*.5+k*1.3)*r-S.lag[min(11,i)]*.05;z=.1*sin(tt*1.7-i*.55+k)*r;
    let cr=w*(o==='still'?0:1);if(cr&&!M.legs.length){let q=TAU*S.ph+k*2.2;x+=-.3*cr*sin(q-i*.5)*(1.1-e*.4);z+=.12*cr*cos(q-i*.5)*side}
    if(o==='ripple'){x=.2*sin(tt*3-i*.9+k)*r;z=.2*cos(tt*3-i*.9+k)*r}if(o==='writhe'){x=.34*sin(tt*2.6-i*1.1+k)*r;y=.28*sin(tt*3.3-i*.8+k*1.7)*r;z=.3*sin(tt*2.1-i*1.3+k)*r}
    if(o==='reach'){x=-.24*r+.08*sin(tt*1.6-i*.6+k);z=.05*sin(tt-i+k)}if(o==='curl'){x=-(.2+.45*e)*r+.05*sin(tt*1.5+k-i*.4)}if(o==='crawl'){let q=tt*2.2+k*2.2;x=.34*sin(q-i*.6)*r;z=.18*cos(q-i*.6)*side*r}if(o==='still')x=y=z=0;if(!g){x*=1.4;y=(.18*sin(t*3+n.i)+.3*w*sin(TAU*S.ph))*r}}
   if(a&&(!m.arms?.length||tn))y+=(tn?.45:.42)*a*(i%2?1:.7)*(tn?sd:1);if(isA(n)){let k=N<3?2.2:6/max(4,N),v=1-env;if(ak==='whip'||ak==='lash'){y=y*v+(tn?sd:1)*(-.34*aL+.5*aH)*k*(.6+.5*e)*(tn?1.7:1);x*=v}else if(ak==='spin'){y=y*v+.16*env*k;x*=v}else if(ak==='slam'||ak==='smash'){x=x*v+(.34*aL-.2*aH)*k}else if(ak==='sting'){x=x*v+(tn?-1:1)*(.42*aL+.56*aH)*k*(.75+.35*e);y*=v}else if(ak==='grab'){x=x*v-(tn?.42:.3)*aH*k}else if(ak!=='draw')z+=.03*sin(t*70+i)*env}
   if(m.limp>.01&&tn){let q=m.limp,E=n.gr.gN??=(M.segs.find(s=>s.n===n.gr)?.N.at(-1)||n),rx=E.j.x-ctr.x,rz=E.j.z-ctr.z,l=HY(rx,rz)||1,k=i<1?.62:i<2?.34:-.05;x=x*(1-q)-rz/l*k*q;y*=1-q;z=z*(1-q)+rx/l*k*q}
   spr=true;hzS=mix(10,3,mv.l);ze=mix(1,.42,mv.l);if(isA(n)&&env>.05){hzS=18;ze=.9}}
  else if(n.cl==='wing'&&(n.wg??(wingSet(n),n.wg))){wingPose(n,o,air,run,tt,dt,mv.r,S,isA(n),ak,aL,aH,env);done=true}
  else if(n.cl==='wing'){
   let r=mv.r,rate=air>.4||o==='flap'?1.75:.42,up=fr1(tt*rate+(o==='flutter'?tt*4.5:0)),beat=up<.38?cos(PI*up/.38):-cos(PI*(up-.38)/.62),op=air>.4?1:o==='flap'?.8:.16+.35*run; // a fast push down, a slow lift back
   if(o==='flutter'){beat=sin(tt*34);op=air>.4?.75:.4}if(o==='glide'){op=.1;beat=sin(tt*1.1)}if(o==='fold'&&air<.4){op=.05;y=sd*.75}if(o==='display'&&air<.4){op=.12;y=-sd*.2;z=sd*.28}
   if(o==='natural'&&air<.4)y=sd*(.42-.3*run);y+=sd*(beat*.16*op);z+=sd*beat*.72*op*r;x+=-.22*cos(TAU*up)*op*(air>.4?1:.4)+S.az*.1;z+=clamp(S.turn*.05,-.25,.25);if(isA(n)){if(ak==='gust'){z=z*(1-env)+sd*(1.0*aL-.95*aH);y=y*(1-env)-sd*.3*env}if(ak==='edge'){y=y*(1-env)+sd*(.7*aL-1.2*aH);z=z*(1-env)+sd*.15*env}}spr=o!=='flutter';hzS=isA(n)?20:9;ze=.8}
  else if(n.cl==='ear'){let r=mv.r,tw=rnd1(Math.floor(tt*1.1)+n.i*7.7)>.72?sin(fr1(tt*1.1)*PI*4)*Math.exp(-fr1(tt*1.1)*5):0,dro=(S.vy||0);x=.05*sin(tt*1.3)+.12*run-S.az*.25+dro;z=sd*(.04*sin(tt*1.6)+.4*tw*r);
   if(o==='perk'){x=-.12*r;z=sd*(-.1*r+.12*tw);y=sd*.2*wander(tt,n.i,1.6)}if(o==='flop'){x=.15+.25*run;z=sd*(.55*r+.1*sin(tt*1.4))+S.pz*2;hzS*=.55;ze*=.6}if(o==='back'){x=.55*r+.05*tw;z=sd*.2}if(o==='still')x=y=z=0;spr=o!=='still';if(isA(n)&&ak!=='draw'){if(ak==='gore'||ak==='toss')x+=.2*aH;else z+=.09*sin(t*72+n.i*2)*env;spr=false;n.sp=null}}
  else if(n.cl==='cloth'){let r=mv.r,k=d.kit==='cape'?1:.35,sp1=min(1.5,vh)*fwd;x=k*(.36*sp1+.05*sin(tt*1.6)+(.09*sin(tt*7.5)+.05*sin(tt*11.3))*min(1,sp1+air)+.35*air)*r-S.az*.3*k;z=k*(-S.lag[3]*.07+.05*sin(tt*1.3)*r+.06*w*sin(TAU*S.ph));if(o==='wind'){x=k*(.55+.13*sin(tt*6.1)+.08*sin(tt*9.7))*r;z=k*.12*sin(tt*3.3)*r}if(o==='stiff')x=z=0;x=max(d.kit==='cape'?-.05:-1,x);spr=true;hzS=mix(7,2,mv.l);ze=mix(1,.35,mv.l)}
  else if(n.cl==='eye'){let q=tt%4.35,bl=1;if(o==='natural'||o==='dart'){let e=q>4.16?abs(q-4.255)/.095:q>1.2&&q<1.36&&rnd1(Math.floor(tt/4.35))>.6?abs(q-1.28)/.08:1;bl=max(.07,min(1,e))}if(o==='sleepy'){bl=max(.07,.5+.12*sin(tt*.8));if(q>3.6)bl*=max(.1,abs(q-3.97)/.38)}if(o==='wide')bl=1.18*max(.85,mv.r*.5+.5);if(o==='squint')bl=.52+.03*sin(tt*2);n.piv.scale.y=bl;if(o==='dart'){y=.22*wander(tt,3,.55)*mv.r;x=.12*wander(tt,9,.7)*mv.r}}
  else if(n.cl==='jaw'){let r=mv.r;x=abs(sin(tt*2.2+n.i*.8))*.07*r+.35*a;if(o==='chew')x=.16*max(0,sin(tt*6))*r*(sin(tt*.8)>-.2);if(o==='chatter')x=.12*abs(sin(tt*19))*r;if(o==='pant')x=(.2+.07*sin(tt*11))*r;if(o==='open')x=.36*r;if(o==='still')x=.35*a;if(ac&&['bite','chomp','roar','breath'].includes(ak))x=ak==='bite'||ak==='chomp'?.75*aL-.05*aH:.6*env}
  else if(d.type==='Wheel'){let q=S.dist/max(.05,exOf(n).w/2);if(n.subs.length){let e=V(0,1,0).applyQuaternion(n.q0??=Q(...d.q));n.rolled=q*(e.x<-.3?-1:1)*(d.flip?-1:1)}else x=q}
  else if(d.type==='Shield')y=-sd*guard*.92;
  else if(d.type==='Foot'&&!g)x=0;
  if(!g&&a&&((which&&which===d.id)||(!which&&!n.held&&['Arm','Weapon','Tentacle','Jaw','Horn'].includes(d.type)))){x-=a*(style===2?.35:1.44);y+=sd*a*(style===1?1.56:.28);z+=sd*a*.35;spr=false;n.sp=null}
  if(!done){if(spr){let q=springTo(n,x,y,z,hzS,ze,dt);x=q.x;y=q.y;z=q.z}
   if(d.axis==='Fixed')x=y=z=0;else if(d.axis!=='Auto'&&!g){let l=x+y+z;if(!l&&d.parent)l=.17*sin(t*2.2+n.i*.8);x=d.axis==='X'?l:0;y=d.axis==='Y'?l:0;z=d.axis==='Z'?l:0}
   n.ql.copy(qe(x*d.swing,y*d.swing,z*d.swing))}
  n.piv.quaternion.copy(n.ql);if(n.cl==='head'&&d.bx&&n.up){/* a box standing on something tips over its edge, not through it */let v=V(0,1,0).applyQuaternion(n.ql),e=n.hw9??=extent(d.p).w/2;n.piv.position.copy(n.o0);n.piv.position.y+=abs(v.z)*d.dep*.96+abs(v.x)*e*.96}
  if(n.up){n.P.copy(n.o0).applyQuaternion(n.up.Q).add(n.up.P);n.Q.copy(n.up.Q).multiply(n.ql)}else{n.P.copy(n.j).sub(cc).applyQuaternion(qb).add(cc).add(shift3);n.Q.copy(qb).multiply(n.ql)}
  if(n.subs.length){let go=o;if(n.gear)go=mvOf(d).o;let gs=n.gear?mvOf(d).s:1;if(go==='off'&&n.gear){}else if(go==='move'&&n.gear){n.gt=(n.gt||0)+dt*(w+a+air)*gs;animSubs(n,n.gt,v,a)}else animSubs(n,t*gs,max(v,w)+air,a)}}
 for(let f of F)f.g.f=null}
function restLimbs(m){if(!m.mo)return;for(let g of m.mo.legs)if(g.N.length===1){g.n.piv.position.copy(g.n.o0);g.n.piv.scale.y=1;if(g.e)g.e.piv.scale.y=1}m.mo.S=null}
