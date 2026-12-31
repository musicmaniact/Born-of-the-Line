/* ================================================================
   PUZZLES · what guards a lost sketch. Any body can solve them: they
   only ask you to walk, or to strike a thing. Nothing can be spoiled,
   every position still leads to the answer, and a bell gives hints.
   ================================================================ */
const pzKinds=['lamps','stroke','chimes','beam','dials'],pzSay={
 lamps:'Strike a lamp: it flips, and so do the two beside it. Light them all.',
 stroke:'Draw one line. Step on every tile once, from the arrow to the star.',
 chimes:'Listen to the tune, then strike the chimes in the same order.',
 beam:'Strike a mirror to turn it. Lead the light to the crystal.',
 dials:'Three painted boards stand around here. Turn each pillar to match its board.'};
const pzOf=(id,k)=>pzKinds[(id*3+k)%5],pzHard=id=>min(3,Math.floor(id/12));
const pzLit=()=>flat('#ffe27a'),pzDim='#66738c';
/* four signs that differ in shape as well as color */
const pzSigns=['sun','drop','leaf','moon'],pzTex={};
function pzSign(i,dots=0){let k=i+'/'+dots;return pzTex[k]??=(()=>{let c=canvas(128,dots?160:128),g=c.getContext('2d');g.fillStyle='#fff6da';g.fillRect(0,0,128,160);g.translate(64,62);g.lineWidth=7;g.lineJoin='round';g.strokeStyle='#24364d';let P=(col,f)=>{g.fillStyle=col;g.beginPath();f();g.closePath();g.fill();g.stroke()};
 if(i===0){for(let j=0;j<8;j++){let a=j*PI/4;g.beginPath();g.moveTo(cos(a)*34,sin(a)*34);g.lineTo(cos(a)*50,sin(a)*50);g.stroke()}P('#ffb52e',()=>g.arc(0,0,25,0,TAU))}
 if(i===1)P('#4fb9ee',()=>{g.moveTo(0,-48);g.bezierCurveTo(12,-22,36,-2,34,18);g.bezierCurveTo(32,54,-32,54,-34,18);g.bezierCurveTo(-36,-2,-12,-22,0,-48)});
 if(i===2){P('#6cc75f',()=>{g.moveTo(0,-48);g.bezierCurveTo(46,-26,40,28,0,44);g.bezierCurveTo(-40,28,-46,-26,0,-48)});g.beginPath();g.moveTo(0,-24);g.lineTo(0,56);g.moveTo(0,8);g.lineTo(17,-7);g.moveTo(0,22);g.lineTo(-17,7);g.stroke()}
 if(i===3)P('#a68be8',()=>{g.arc(0,0,44,PI*.32,PI*1.45);g.bezierCurveTo(-28,-24,-22,30,24,36)});
 if(dots){g.setTransform(1,0,0,1,0,0);g.fillStyle='#e2472f';for(let j=0;j<dots;j++){g.beginPath();g.arc(64+(j-(dots-1)/2)*30,140,11,0,TAU);g.fill()}}
 let t=hookTexture(c);t.userData={keep:true};return t})()}
const pzRow=(x,z,n)=>{for(let i=0;i<n;i++)obj(sc,unitSphere,flat('#ff7a4d'),x+(i-(n-1)/2)*.24,.36,z,.075,.075,.04)};
const pzPlans=[ // where the light starts, which way it goes, the mirrors, and the way each must face (0 up, 1 right, 2 down, 3 left)
 {s:[-2,2,1],m:[[1,2,0],[1,0,3],[0,0,0]]},
 {s:[2,0,3],m:[[-2,0,2],[-2,2,1],[0,2,0]]},
 {s:[2,2,3],m:[[-1,2,0],[-1,1,1],[1,1,0],[1,-1,3]]},
 {s:[-2,0,1],m:[[-1,0,2],[-1,2,1],[2,2,0],[2,-1,3]]}];
const pzDir=[[0,-1],[1,0],[0,1],[-1,0]];

function raisePz(q,page){let r=run,l=r.land;if(r.training)return;let id=r.stage.id,k=r.stage.trek?.k||0,kind=q.kind=pzOf(id,k),{x,z}=q,R=seed(id*131+k*17+7),h=pzHard(id),b=world.b,stone=b[7],lt='#'+C(stone).lerp(C('#ffffff'),.42).getHexString(),dk='#'+C(stone).multiplyScalar(.75).getHexString(),had=!!q.page&&((db.finds?.[id]||0)>>(q.page-1))&1,
  Z=l.pz={q,kind,x,z,items:[],open:!!had,near:0,told:0,fails:0,bells:0,last:-9,tipT:0,h},cz=z-2.0;q.o=1;q.open=!!had;q.hint=1;
 /* a small paved yard so you know a puzzle when you see one */
 {let g=grp(null);kb(4,block(g,unitBox,lt,x,-.02,z,5.7,.12,5.5));for(let e of [-1,1]){block(g,unitBox,dk,x+e*2.82,.0,z,.14,.14,5.6);block(g,unitBox,dk,x,.0,z+e*2.72,5.7,.14,.14);for(let f of [-1,1])block(g,unitGem,b[4],x+e*2.82,.16,z+f*2.72,.18,.24,.18)}bake(g)}
 let solid=(a,c,w,ht=1.2)=>{let s={x:a,z:c,w,d:w,h:ht,q};l.solids.push(s);return s},
  post=(a,c,o={})=>{let g=grp(sc,a,0,c);obj(g,unitCylinder,dk,0,.1,0,.42,.2,.42,true);let i={prop:1,kind:'pz',x:a,z:c,y:0,hp:1e9,max:1e9,scale:.8,g,wild:pzHit,n:Z.items.length,...o};i.solid=solid(a,c,.3);l.props.push(i);Z.items.push(i);return i};
 /* the cage around the sketch */
 if(!had){let g=Z.cage=grp(sc,x,0,cz);obj(g,unitCylinder,dk,0,.08,0,.92,.16,.92,true);for(let i=0;i<12;i++){let a=i*TAU/12;obj(g,unitCylinder,'#46546c',cos(a)*.78,.85,sin(a)*.78,.045,1.5,.045)}for(let y of [.55,1.55]){let t=mesh(g,new T.TorusGeometry(.78,.06,8,30),toon('#ffcb51'),0,y,0);t.rotation.x=PI/2;edge(t)}Z.wall=solid(x,cz,.74,1.75)}
 page(x,cz,.12,q);
 if(kind==='lamps'){let n=h<1?4:5;for(let i=0;i<n;i++){let a=PI/2+(i+(n%2?0:.5))*TAU/n,o=post(x+cos(a)*1.72,z+.72-sin(a)*1.55);obj(o.g,unitCylinder,lt,0,.4,0,.2,.6,.2,true);obj(o.g,unitCylinder,'#46546c',0,.72,0,.34,.12,.34,true);o.globe=obj(o.g,unitSphere,pzDim,0,1.02,0,.32,.32,.32,true);o.cap=obj(o.g,unitCone,b[4],0,1.41,0,.29,.24,.29,true);o.on=true}
  for(let i=0;i<n;i++){let a=Z.items[i],c=Z.items[(i+1)%n],g=grp(sc,a.x,.07,a.z);g.rotation.y=Math.atan2(c.x-a.x,c.z-a.z);let d=dst(a,c);obj(g,unitBox,flat('#ffb14a'),0,0,d/2,.09,.02,d)}
  if(!had){let P=[...Array(n).keys()];for(let i=0;i<(h<1?2:h<3?2:3);i++){let j=P.splice(Math.floor(R()*P.length),1)[0];pzFlip(Z,j)}if(Z.items.every(o=>o.on))pzFlip(Z,0)}pzLamps(Z)}
 if(kind==='chimes'){let n=h<2?4:5,F=[392,494,587,784,988];for(let i=0;i<n;i++){let u=i-(n-1)/2,o=post(x+u*(n>4?1.08:1.3),z+.5-abs(u)*.28);let c=['#ff7a5c','#ffd257','#5fc4ea','#8ad977','#c58bea'][i],H=1.45-i*.14;obj(o.g,unitBox,'#8a5a3c',0,1.72,0,.7,.12,.16,true);for(let e of [-1,1])obj(o.g,unitBox,'#8a5a3c',e*.31,.92,0,.08,1.6,.1);o.bar=grp(o.g,0,1.62,0);obj(o.bar,unitBox,c,0,-H/2,0,.34,H,.16,true);o.c=c;o.f=F[i];for(let j=0;j<=i;j++)ball(o.g,'#fff6da',(j-i/2)*.13,.17,.4,.05)}
  Z.seq=[];for(let i=0;i<(id<1?3:4+min(2,h));i++){let j;do j=Math.floor(R()*n);while(j===Z.seq.at(-1));Z.seq.push(j)}Z.pos=0;Z.pips=Z.seq.map((_,i)=>obj(sc,unitSphere,had?pzLit():flat(pzDim),x+(i-(Z.seq.length-1)/2)*.3,.3,cz+1.0,.1,.1,.1))}
 if(kind==='dials'){let W=[Math.floor(R()*4),Math.floor(R()*4),Math.floor(R()*4)];if(W[0]===W[1]&&W[1]===W[2])W[1]=(W[1]+1)%4;for(let i=0;i<3;i++){let o=post(x+(i-1)*1.6,z+.6);o.want=W[i];o.s=had?W[i]:(W[i]+1+Math.floor(R()*3))%4;obj(o.g,unitBox,lt,0,.4,0,.62,.6,.62,true);let c=o.cube=grp(o.g,0,1.2,0);obj(c,unitBox,'#ffcb51',0,0,0,.94,.94,.94,true);for(let j=0;j<4;j++){let f=grp(c);f.rotation.y=j*PI/2;mesh(f,new T.PlaneGeometry(.8,.8),new T.MeshBasicMaterial({map:pzSign(j)}),0,0,.48)}o.rot=o.to=-o.s*PI/2;c.rotation.y=o.rot;pzRow(o.x,o.z+.48,i+1)}
  if(!had){let L=world.l,W0=world.w,A=k===3?[[-.6,.5],[.08,.66],[-.62,-.2]]:[[-.52,.62],[.62,.05],[-.1,-.62]];A.forEach(([u,v],i)=>{let a=freeSpot(u*W0*(q.sd<0?-1:1),v*L,1.25),g=grp(sc,a.x,0,a.z);obj(g,unitCylinder,'#75454a',0,.45,0,.08,.9,.08,true);obj(g,unitBox,'#8a5a3c',0,1.35,-.04,1.12,1.36,.1,true).rotation.x=-.2;let m=mesh(g,new T.PlaneGeometry(.98,1.22),new T.MeshBasicMaterial({map:pzSign(W[i],i+1)}),0,1.36,.035);m.rotation.x=-.2;l.solids.push({x:a.x,z:a.z,w:.3,d:.15,h:1.5});l.plan.clear.push({x:a.x,z:a.z,w:.9,d:.9})})}}
 if(kind==='beam'){let P=Z.P=pzPlans[(h>0||id>8?2:0)+Math.floor(R()*2)],sx=1.12,sz=1.0,at=(a,c)=>[x+a*sx,z+.35+c*sz];let [a,c]=at(P.s[0],P.s[1]);{let g=grp(sc,a,0,c);obj(g,unitCylinder,dk,0,.1,0,.44,.2,.44,true);obj(g,unitBox,'#46546c',0,.55,0,.5,.8,.5,true);ball(g,'#ffcb51',0,.98,0,.3,.3,.3,true);let d=pzDir[P.s[2]];ball(g,'#fff6c0',d[0]*.24,.98,d[1]*.24,.16);solid(a,c,.3)}
  Z.from=[a,c,P.s[2]];{let [u,v]=at(0,-1);Z.goal=[u,v];let g=grp(sc,u,0,v);obj(g,unitCylinder,dk,0,.2,0,.3,.4,.3,true);Z.gem=obj(g,unitGem,'#7fa2c9',0,.95,0,.25,.42,.25,true);solid(u,v,.2)}
  P.m.forEach(([u,v,w],i)=>{let o=post(...at(u,v));o.want=w;o.d=had?w:(w+1+Math.floor(R()*3))%4;obj(o.g,unitCylinder,lt,0,.45,0,.18,.6,.18,true);let t=o.top=grp(o.g,0,.95,0);{let f=obj(t,unitCone,flat('#ff7548'),0,-.88,.62,.2,.42,.04);f.rotation.x=PI/2;}obj(t,unitBox,'#46546c',0,0,-.2,.62,.62,.1,true);obj(t,unitBox,'#c9f0ff',0,0,-.12,.5,.5,.08);let n=obj(t,unitCone,'#ff7548',0,.0,.34,.2,.36,.2,true);n.rotation.x=PI/2;o.rot=o.to=pzYaw(o.d);t.rotation.y=o.rot});
  Z.beams=Array.from({length:7},()=>{let g=grp(sc);obj(g,unitBox,flat('#fff3b0'),0,0,.5,.07,.07,1);let q=obj(g,unitBox,flat('#ffd257',.32),0,0,.5,.2,.2,1);return g});pzBeam(Z)}
 if(kind==='stroke'){let cols=4,rows=3,S=1.16,N=id<1?7:8+h,path=null;for(let t=0;t<4000&&!path;t++){let p=[[Math.floor(R()*cols),Math.floor(R()*rows)]];while(p.length<N){let [a,c]=p.at(-1),o=pzDir.map(d=>[a+d[0],c+d[1]]).filter(q=>q[0]>=0&&q[1]>=0&&q[0]<cols&&q[1]<rows&&!p.some(e=>e[0]===q[0]&&e[1]===q[1]));if(!o.length)break;p.push(o[Math.floor(R()*o.length)])}if(p.length===N)path=p}
  Z.tiles=path.map(([a,c],i)=>{let X=x+(a-1.5)*S,Y=z+.72+(c-1)*S,g=grp(sc,X,0,Y),m=obj(g,unitBox,'#fff6da',0,.065,0,S*.92,.07,S*.92,true);let t={x:X,z:Y,a,c,g,m,i,on:false,end:i===N-1,start:i===0};if(t.end){let s=obj(g,starGeo(),'#ffb52e',0,.12,0,.36,.36,.1);s.rotation.x=-PI/2}if(t.start){let s=obj(g,unitCone,'#ff7548',0,.12,0,.32,.62,.05);s.rotation.x=-PI/2}return t});Z.line=[];Z.way=[];if(had)for(let t of Z.tiles)pzTile(t,1)}
 /* the hint bell */
 if(!had){let o=post(x-2.35,z-2.2,{bell:1});obj(o.g,unitCylinder,'#8a5a3c',0,.6,0,.07,1,.07,true);o.cup=grp(o.g,0,1.3,0);let c=obj(o.cup,bellGeo(),'#ffc23e',0,-.3,0,.26,.3,.26,true);Z.bell=o;Z.aim=ring(x,z,.62,'#fff569',.95,.1,.07);Z.aim.visible=false;Z.tip=grp(sc,x,0,z);let t=ring(0,0,.75,'#8dffb0',.95,.12,.1);Z.tip.add(t);let ar=grp(Z.tip,0,2.45,0);obj(ar,unitCone,flat('#8dffb0'),0,0,0,.26,.5,.26).rotation.x=PI;Z.tipA=ar;Z.tip.visible=false}
 l.plan.clear.push({x,z,w:3,d:2.9})}
const pzYaw=d=>[PI,PI/2,0,-PI/2][d];
function pzFlip(Z,i){let L=Z.items.filter(o=>!o.bell),n=L.length;for(let j of [i-1,i,i+1]){let o=L[(j+n)%n];o.on=!o.on}}
function pzLamps(Z){for(let o of Z.items)if(o.globe&&o.lit!==o.on){o.lit=o.on;o.globe.material=o.on?pzLit():toon(pzDim)}}
function pzTile(t,on){t.on=!!on;t.m.material=on?flat('#ffd257'):toon('#fff6da')}
function pzBeam(Z){let L=Z.items.filter(o=>o.top),[x,z,d]=Z.from,seen=[],n=0,win=false;for(let b of Z.beams)b.visible=false;
 while(n<Z.beams.length){let [u,v]=pzDir[d],best=null,bd=9,ahead=(a,c)=>{let t=(a-x)*u+(c-z)*v,s=abs((a-x)*v)+abs((c-z)*u);return s<.12&&t>.1?t:99};for(let o of L){let t=ahead(o.x,o.z);if(t<bd){bd=t;best=o}}let g=ahead(...Z.goal);if(g<bd){bd=g;best='goal'}let len=best?bd:1.6,b=Z.beams[n++];b.visible=true;b.position.set(x,.97,z);b.rotation.y=Math.atan2(u,v);b.scale.z=len;if(best==='goal'){win=true;break}if(!best||seen.includes(best)||best.d===(d+2)%4)break;seen.push(best);x=best.x;z=best.z;d=best.d}
 return win}
/* ---------- a strike lands on something ---------- */
function pzHit(o,d,el,dot){let r=run,Z=r.land.pz;if(!Z||Z.open||dot||Z.foe)return;let gap=r.time-Z.last;Z.last=r.time;if(gap<.33)return;let q=Z.at&&dst(Z.at,r.p)<3?Z.at:o;if(q.bell)return pzHint(Z,q);Z.told=1;spark(q.x,1,q.z,'#ffe08a',3);
 if(Z.kind==='lamps'){pzFlip(Z,q.n);pzLamps(Z);let n=Z.items.filter(o=>o.on).length;pzNote(440+n*70,q.x,.3,.2);if(Z.items.every(o=>o.bell||o.on))pzOpen(Z)}
 if(Z.kind==='dials'){q.s=(q.s+1)%4;q.to-=PI/2;sfx('dial',q.x);if(Z.items.every(o=>o.bell||o.s===o.want))Z.soon=.45}
 if(Z.kind==='beam'){q.d=(q.d+1)%4;q.to=q.to-PI/2;sfx('dial',q.x);if(pzBeam(Z))Z.soon=.45}
 if(Z.kind==='chimes'){if(Z.play)return;pzRing(q);if(q.n===Z.seq[Z.pos]){Z.pips[Z.pos].material=pzLit();if(++Z.pos>=Z.seq.length)Z.soon=.5}else{Z.fails++;sfx('back',q.x);pzPips(Z);Z.wait=1.1;floatAt(q,'Listen again','#ffd2a8',2.2,16)}}
 Z.tipT=min(Z.tipT,.1)}
function pzPips(Z){Z.pos=0;for(let p of Z.pips)p.material=flat(pzDim)}
function pzRing(o){o.sw=1;pzNote(o.f,o.x,.75,.3);vfGlow(o.x,1.1,o.z+.3,1.5,vfC(o.c),.35);vfRing(o.x,o.z,1.2,VE[6],.4)}
function pzOpen(Z){let r=run,l=r.land,q=Z.q;if(Z.open)return;Z.open=true;q.open=true;Z.going=.9;l.solids=l.solids.filter(s=>s!==Z.wall);Z.aim.visible=Z.tip.visible=false;sting('find');sfx('gate',Z.x);r.camShake=max(r.camShake,.14);let c=Z.cage.position;burst(c.x,c.z,'#ffe792',2.6,.6);vfStar(c.x,1.4,c.z+.4,1.8,VE[6].a,VE[6].b,.3);landWake(Z.x,Z.z,6);if(Z.gem)Z.gem.material=pzLit();hint(q.page?'Solved. The sketch is yours.':'Solved. The chest is yours.',3);db.log??={};db.log.puzzle=(db.log.puzzle||0)+1}
/* ---------- the bell shows the next right move ---------- */
function pzHint(Z,b){let r=run;b.sw=1;pzNote(1047,b.x,.6,.22);Z.bells++;let t=pzNext(Z);if(!t)return;Z.tip.position.set(t.x,0,t.z);Z.tipT=6;Z.tip.visible=true;hint(t.say,4.5)}
function pzNext(Z){let L=Z.items.filter(o=>!o.bell);
 if(Z.kind==='lamps'){let n=L.length,best=null;for(let m=1;m<1<<n;m++){let s=L.map(o=>o.on),c=0;for(let i=0;i<n;i++)if(m>>i&1){c++;for(let j of [i-1,i,i+1])s[(j+n)%n]=!s[(j+n)%n]}if(s.every(Boolean)&&(!best||c<best[1]))best=[m,c]}let i=L.findIndex((_,i)=>best[0]>>i&1);return {x:L[i].x,z:L[i].z,say:best[1]===1?'Strike this lamp and you have it.':'Strike this lamp. '+best[1]+' strikes will do it.'}}
 if(Z.kind==='dials'){let o=L.find(o=>o.s!==o.want);return o&&{x:o.x,z:o.z,say:'This pillar has to show the '+pzSigns[o.want]+'.'}}
 if(Z.kind==='beam'){let o=L.find(o=>o.d!==o.want);return o&&{x:o.x,z:o.z,say:'This mirror has to point '+['up','right','down','left'][o.want]+'.'}}
 if(Z.kind==='chimes'){if(!Z.play&&(!Z.pos||Z.bells%2))pzPlay(Z);let o=L[Z.seq[Z.pos]];return {x:o.x,z:o.z,say:Z.pos?'This chime comes next.':'Here is the tune again. It starts with this one.'}}
 if(Z.kind==='stroke'){let p=Z.way,go=p.length?pzFind(Z,p):null;if(p.length&&!go){pzClear(Z);p=Z.way}let t=p.length?go[p.length]:Z.tiles[0];return {x:t.x,z:t.z,say:p.length?'Step here next.':'Start on this tile.'}}}
function pzFind(Z,p){let n=Z.tiles.length,go=a=>{if(a.length===n)return a.at(-1).end?a:null;let t=a.at(-1);if(t.end)return null;for(let q of Z.tiles)if(!a.includes(q)&&max(abs(q.a-t.a),abs(q.c-t.c))===1){let r=go([...a,q]);if(r)return r}return null};return go(p)}
function pzPlay(Z){pzPips(Z);Z.play={i:0,t:.35}}
function pzClear(Z,bad){for(let t of Z.way)pzTile(t,0);for(let o of Z.line)dispose(o);Z.line=[];Z.way=[];if(bad){Z.fails++;sfx('back',Z.x);floatAt({x:bad.x,z:bad.z,scale:1},'Start again','#ffd2a8',1.6,16)}}
/* ---------- each frame ---------- */
function pzRun(dt){let r=run,Z=r.land?.pz;if(!Z)return;let p=r.p,L=Z.items;
 for(let o of L){if(o.cube||o.top){o.rot=mix(o.rot,o.to,1-Math.exp(-dt*13));(o.cube||o.top).rotation.y=o.rot}if(o.sw>0){o.sw=max(0,o.sw-dt*1.1);let a=.45*o.sw*sin(r.time*17);if(o.bar)o.bar.rotation.z=a;if(o.cup)o.cup.rotation.z=a}}
 if(Z.cage&&Z.going>0){Z.going-=dt;Z.cage.position.y-=dt*2.3;if(Z.going<=0){dispose(Z.cage);Z.cage=null}}if(Z.open){for(let b of Z.beams||[])b.children[1].scale.x=b.children[1].scale.y=.2+.05*sin(r.time*9);return}
 if(Z.soon>0&&(Z.soon-=dt)<=0)return pzOpen(Z);
 let foe=r.enemies.some(e=>!e.prop&&e.hp>0&&e.alert&&dst(e,p)<6),close=abs(p.x-Z.x)<4&&abs(p.z-Z.z)<4,low=(p.base||0)<.3;Z.foe=foe;
 if(close&&!foe){Z.near+=dt;if(!Z.told&&(r.hint||0)<=0){Z.told=1;hint(pzSay[Z.kind],6);if(Z.kind==='chimes')Z.wait=.8}else if(Z.near>38&&!Z.bells&&(r.hint||0)<=0&&!Z.offer){Z.offer=1;hint('Stuck? Strike the small bell for a hint.',4)}}
 /* a ring marks what your next strike will turn */
 let best=null,bs=2.75;if(close&&!foe&&low)for(let o of L){let d=dst(o,p),s=d+(1-cos(az(p,o)-p.yaw))*1.1-(o===Z.at?.22:0);if(d<2.6&&s<bs){bs=s;best=o}}Z.at=best;Z.aim.visible=!!best;if(best)Z.aim.position.set(best.x,.1,best.z);
 if(Z.tipT>0){Z.tipT-=dt;Z.tipA.position.y=2.45+.16*sin(r.time*7);if(Z.tipT<=0)Z.tip.visible=false}
 if(Z.kind==='chimes'){if(Z.wait>0&&(Z.wait-=dt)<=0)pzPlay(Z);let q=Z.play;if(q&&(q.t-=dt)<=0){let i=Z.seq[q.i++];if(i===undefined)Z.play=null;else{pzRing(L[i]);q.t=.62}}}
 if(Z.kind==='stroke'&&!foe){let air=(p.jy||0)>.12||p.air>.15||r.flying;if(r.flying&&low&&(Z.up9=(Z.up9||0)+dt)>.7&&!Z.fly9&&Z.tiles.some(t=>abs(t.x-p.x)<.5&&abs(t.z-p.z)<.5)){Z.fly9=1;hint('This line is walked, not flown. Tap Land first.',4.5)}let t=!air&&low?Z.tiles.find(t=>abs(t.x-p.x)<.44&&abs(t.z-p.z)<.44):null,W=Z.way;if(t&&(t!==Z.cur||t.start&&!W.length)){let q=W.at(-1);if(!W.length){if(t.start){W.push(t);pzTile(t,1);pzNote(440,t.x,.25,.2)}else if(!Z.say0){Z.say0=1;floatAt({x:t.x,z:t.z,scale:1},'Start at the arrow','#ffe792',1.6,16)}}
   else if(t.on||max(abs(t.a-q.a),abs(t.c-q.c))>1||t.end&&W.length<Z.tiles.length-1)pzClear(Z,t);
   else{W.push(t);pzTile(t,1);pzNote(440*Math.pow(1.0595,W.length*1.5),t.x,.25,.2);let a=grp(sc,q.x,.13,q.z);a.rotation.y=Math.atan2(t.x-q.x,t.z-q.z);let n=HY(t.x-q.x,t.z-q.z);obj(a,unitBox,flat('#24364d'),0,0,n/2,.13,.03,n+.13);Z.line.push(a);Z.tipT=min(Z.tipT,.1);if(W.length===Z.tiles.length)Z.soon=.3}
   if(t.start&&!W.length){W.push(t);pzTile(t,1)}}
  Z.cur=t||(Z.cur&&dst(Z.cur,p)<.7?Z.cur:null);if(W.length&&W.length<Z.tiles.length&&(abs(p.x-Z.x)>3.6||abs(p.z-Z.z)>3.9))pzClear(Z)}}
