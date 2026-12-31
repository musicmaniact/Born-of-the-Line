/* ================================================================
   PLACES · ground with height, gaps to leap, things to break,
   and hidden sketches that ask for a particular kind of body
   solids are boxes {x,z,w,d,h} in half widths; the floor is 0
   ================================================================ */
const STEP=.42,VOID=-9,MAXHOP=1.35;
const lockKinds=['plate','dynamo','brazier','pinwheel'],
 lockSay={plate:['Weight plate','Push a block onto it, stand on it until it sinks, or hit it.'],dynamo:['Dynamo','Electricity wakes it at once. Any eight hits will crank it.'],brazier:['Brazier','Fire lights it at once. Any eight hits will strike a spark.'],pinwheel:['Pinwheel','Wind spins it at once. Any eight hits will turn it.']};
const slamActs=new Set(['stomp','drop','quake','smash','slam','rear','ram','butt','back','roll']);

/* what a body can do in the world, read from its own shape */
function bodyKeys(m,h,s){let d=m.dims,f=m.factor,M=measure(m),vol=0;for(let n of m.list)vol+=partVol(n.d);vol*=f**3;let hi=d.sz.y*f,w=min(d.sz.x,d.sz.z)*f;
 let k={small:hi<=1.55||!!M.snake||M.tents.length>2||s.size<=.8||max(d.sz.x,d.sz.z)*f<.72,heavy:vol>=.55||s.size>=1.3,fly:canFly(s),fast:M.legs.length>=4};k.rad=k.small?.3:clamp(.26+.16*s.size,.34,.56);return k}
const keyWords=k=>[k.small&&'Fits pipes',k.heavy&&'Heavy',k.fast&&'Gallops far',k.fly&&'Flies'].filter(Boolean);

/* ---------- planning: a stage always gets the same places ---------- */
function planBase(stage){
 let {id,type,i}=stage,R=seed(id*977+431),w=12+id%3,L=type===3?13:type===4?16:id===0?15:20+id%7,out={pieces:[],pits:[],clear:[],w,l:L},put=(k,x,z,o={})=>out.pieces.push({k,x,z,sd:x<0?-1:1,...o});
 if(stage.boss){for(let [x,z] of [[-7.6,-8.6],[7.6,-8.6],[-7.6,6.8],[7.6,6.8]])put('crates',x,z,{n:3});return clearLand(out)}
 let stream=[1,2,4].includes(type),gap=type===0&&id>0?(R()-.5)*2:null,rows=[],top=-L+5,bot=L-6.2,n=max(2,Math.floor((bot-top)/7.4)+1);for(let k=0;k<n;k++)rows.push(mix(top,bot,k/(n-1)));
 if(gap!==null||stream){let c=gap??0;for(let k in rows)if(abs(rows[k]-c)<4.4)rows[k]=c+(rows[k]>=c?4.5:-4.5);rows=rows.filter((z,k)=>!k||z-rows[k-1]>6.9)}
 if(gap!==null){let bx=id%2?4.1:-4.1;out.gap={z:gap,bx,d:1.5};out.pits.push({x:0,z:gap,w:w+2,d:1.5});out.bridge={x:bx,z:gap}}
 let slots=[];for(let z of rows)for(let sd of [-1,1])slots.push([sd*(w-3.5-R()*.9),z,(R()-.5)*.8]);
 for(let k=slots.length-1;k>0;k--){let j=Math.floor(R()*(k+1));[slots[k],slots[j]]=[slots[j],slots[k]]}
 /* one puzzle guards the sketch. A walled garden, a locked cage or a far island holds a chest */
 {let q=slots.pop();put('pz',q[0],q[1],stage.tomo?{gift:1}:{page:1})}
 let isle=false;if(L>=20){let sd=R()<.5?-1:1,free=z=>slots.some(q=>Math.sign(q[0])===sd&&q[1]===z),z=rows.find((z,k)=>k<rows.length-1&&free(z)&&free(rows[k+1])&&rows[k+1]-z<9.6&&(gap===null&&!stream||abs((z+rows[k+1])/2-(gap??0))>7.6));
  if(z!==undefined){let z2=rows[rows.indexOf(z)+1],zc=(z+z2)/2;slots=slots.filter(q=>!(Math.sign(q[0])===sd&&(q[1]===z||q[1]===z2)));put('isle',sd*(w-1.7),zc,{gift:1});out.pits.push({x:sd*(w-3.05),z:zc,w:4.55,d:5.4,isle:1});isle=true}}
 {let q=slots.pop();if(q)put(id%2?'garden':'lock',q[0],q[1]+q[2],{gift:1,lock:lockKinds[(id*7+i)%4]})}
 if(!isle){let q=slots.pop();if(q)put('perch',q[0],q[1]+q[2])}
 let more=type===0||type===2?['terrace','crates','terrace','perch']:['crates','terrace','crates'],k=0;while(slots.length){let q=slots.pop();let t=more[k++%more.length];put(t,q[0],q[1]+q[2],{seal:t==='terrace'&&(type===0||type===2),n:5})}
 for(let q of out.pieces)if(q.k==='terrace')for(let g of out.pits)if(abs(g.x-q.x)<g.w+1.4&&g.z<q.z+4.6&&g.z>q.z)q.z=min(q.z,g.z-g.d-4.1);
out.pages=stage.tomo?0:1;return clearLand(out)}
function clearLand(o){for(let q of o.pieces){let [w,d]={pz:[3.0,2.95],garden:[3.1,2.9],terrace:[1.7,3],lock:[1.9,2.1],perch:[1.2,1.2],isle:[1.5,1.6],crates:[1.6,1.4]}[q.k];o.clear.push({x:q.x,z:q.z,w,d,q})}return o}
const inBox=(b,x,z,m=0)=>abs(x-b.x)<b.w+m&&abs(z-b.z)<b.d+m;

/* the ground itself, cut around the gaps */
function groundSlabs(p,col,stone,w,L,pits){
 let X=[-w-.42,w+.42],Z=[-L-.43,L+.43];for(let q of pits){X.push(q.x-q.w,q.x+q.w);Z.push(q.z-q.d,q.z+q.d)}
 let cut=(a,lo,hi)=>[...new Set(a.map(v=>clamp(v,lo,hi)))].sort((x,y)=>x-y);X=cut(X,-w-.42,w+.42);Z=cut(Z,-L-.43,L+.43);
 for(let j=0;j<Z.length-1;j++){let z=(Z[j]+Z[j+1])/2,run0=null;for(let i=0;i<X.length;i++){let ok=i<X.length-1&&!pits.some(q=>inBox(q,(X[i]+X[i+1])/2,z));if(ok&&run0===null)run0=X[i];if(!ok&&run0!==null){let a=run0,b=X[i],ww=b-a,d=Z[j+1]-Z[j];set(block(p,unitBox,col,(a+b)/2,-.36,z,ww,.69,d).userData,{keepIt:1,k:2});set(block(p,unitBox,stone,(a+b)/2,-1.26,z,ww-.06,1.22,d-.06).userData,{keepIt:1,k:3});run0=null}}}}
function cullLand(p){let pl=world.plan;if(!pl)return;for(let o of [...p.children]){let {x,y,z}=o.position,m=o.isMesh?.12:.7;if(y<-1.7&&!pl.pits.some(q=>inBox(q,x,z,.5)))continue;if(o.userData.keepIt)continue;
 if(pl.pits.some(q=>inBox(q,x,z,o.isMesh&&o.geometry!==unitCylinder?m:max(m,o.scale.x*.6)))||y<1.2&&(pl.clear.some(q=>inBox(q,x,z,m))||(pl.wild||[]).some(q=>HY(q.x-x,q.z-z)<q.r*(q.k==='tile'?1.3:1)+(o.isMesh?.1:.75)&&!(o.geometry===unitCylinder&&o.scale.y<.05))))dispose(o)}}

/* ---------- building it ---------- */
function raiseLand(){let r=run,pl=world.plan;r.land=null;if(!pl||r.ring||r.giant)return;
 let b=world.b,l=r.land={solids:[],pits:pl.pits,props:[],pages:[],pads:[],locks:[],bits:[],hot:null,plan:pl,seen:0,got:0},R=seed(r.stage.id*31+5),stone=b[7],dk=C(stone).multiplyScalar(.8).getHex(),lt=C(stone).lerp(C('#ffffff'),.22).getHex(),grass=C(b[0]).lerp(C('#fffbe0'),.3).getHex(),gold='#ffcb51';
 r.keys=bodyKeys(r.p.m,r.h,r.s);if(r.ally)r.ally.keys=bodyKeys(r.ally.m,r.ally.h,r.ally.s);for(let q of [r.p,r.ally])if(q){q.jy=q.jv=0;q.base=0;q.sm=0;q.gy=0;q.safe={x:q.x,z:q.z}}
 let solid=(x,z,w,d,h,o={})=>{let s={x,z,w,d,h,...o};l.solids.push(s);return s};
 let finish=(g,q)=>{let m=bake(g);if(q&&m){q.mesh=m;m.material.transparent=false}return m};
 let slab=(g,x,z,w,d,h0,h,cap=grass)=>{kb(4,block(g,unitBox,lt,x,(h0+h-.1)/2,z,w*2,h-h0-.1,d*2));block(g,unitBox,dk,x,h0+.06,z,w*2+.10,.14,d*2+.10);if(cap!==grass)return void block(g,unitBox,cap,x,h-.05,z,w*2+.12,.15,d*2+.12);kb(2,block(g,unitBox,stone,x,h-.09,z,w*2+.12,.18,d*2+.12));for(let i=0;i<w*3.4;i++){let u=-w+.2+i/3.4*2;if(u<w)kb(1,block(g,leafBall(i%4,2),look().g[i%2+1],x+u,h-.07,z+d+.03,.26+R()*.10,.11+R()*.05,.11)).userData.noInk=0}};
 let crate=(x,z,s,pot,y=0)=>{let g=grp(sc,x,y,z);g.rotation.y=(R()-.5)*.5;propCopy(pot?'pot':'crate',g,s);
  let o={prop:1,kind:pot?'pot':'crate',x,z,y,hp:1,scale:s,g,R:R()};o.solid=solid(x,z,s*.42,s*.42,y+s*.94);l.props.push(o);return o};
 let page=(x,z,y,q)=>{if(r.training)return;if(!q.page){(l.gifts??=[]).push({x,z,y,q});return}let id=r.stage.id,had=((db.finds?.[id]||0)>>(q.page-1))&1,g=grp(sc,x,y,z),a=grp(g,0,.78,0);let pm=[obj(a,unitBox,had?'#c9c4b2':'#fff8e2',0,0,0,.62,.76,.03,true)];if(!had){for(let [u,v,w] of [[-.08,.16,.3],[.05,.02,.36],[-.04,-.12,.26]]){obj(a,unitBox,'#1d4766',u,v,.024,w,.035,.012).rotation.z=u*2;}obj(a,unitGem,gold,.17,-.23,.04,.07,.07,.03);let c=ring(x,z,.6,'#ffe88d',.9,y+.07,.06);l.pages.push({g,a,ring:c,x,z,y,n:q.page,q})}else l.pages.push({g,a,x,z,y,n:q.page,q,done:true,had:true})};
 for(let q of pl.pieces){let {x,z,k}=q,g=grp(null);q.mesh=null;q.open=false;q.hint=0;
  if(k==='terrace'){let hs=[.8,1.6,2.4];hs.forEach((h,i)=>{let zz=z+1.85-i*1.75;slab(g,x,zz,1.45-i*.08,.875,0,h);solid(x,zz,1.45-i*.08,.875,h,{q});for(let e of [-1,1])block(g,unitBox,gold,x+e*.32,h-.36,zz+.9,.44,.09,.05,-e*.55)});q.top={x,z:z-1.65,y:2.4};q.path=[{x,z:z+3.5,y:0},{x,z:z+1.85,y:.8},{x,z:z+.1,y:1.6},{x,z:z-1.65,y:2.4}];for(let e of [-1,1]){block(g,unitCylinder,lt,x+e*1.2,2.72,z-2.3,.1,.7,.1);block(g,unitGem,b[4],x+e*1.2,3.2,z-2.3,.17,.25,.17)}finish(g,q);if(q.page)page(x,q.top.z,2.4,q)}
  if(k==='perch'){let h=2.02;kb(4,block(g,unitCylinder,lt,x,h/2,z,.84,h,.84));block(g,unitCylinder,dk,x,.12,z,1.02,.24,1.02);block(g,unitCylinder,lt,x,h-.18,z,1.06,.13,1.06);kb(2,block(g,unitCylinder,stone,x,h-.05,z,1.02,.15,1.02));for(let i=0;i<4;i++){let a=i*TAU/4+.6;boulder(g,x+cos(a)*.92,z+sin(a)*.92,.24,R)}solid(x,z,.86,.86,h,{q});finish(g,q);q.top={x,z,y:h};if(q.page)page(x,z,h,q);else if(!q.bare){crate(x,z,.7,true,h)}}
  if(k==='crates'){let n=q.n||5,P=[[-.75,.1],[.45,.25],[-.15,-.95],[1.2,-.7],[-1.35,-.8]];for(let i=0;i<n;i++)crate(x+P[i][0]*1.05,z+P[i][1]*1.05,.78+R()*.2,(i+r.stage.id)%3===0)}
  if(k==='row')for(let i=0;i<q.n;i++)crate(x+(i-(q.n-1)/2)*1.02,z,.98,false);
  if(k==='fence'){let W=(world.w-1.35)/2;for(let e of [-1,1]){let fx=e*(1.55+W);slab(g,fx,z,W,.34,0,2.5,lt);solid(fx,z,W,.34,2.5,{q})}finish(g,q)}
  if(k==='garden'){let W=2.75,D=2.55,h=1.78,t=.28,wall=(x0,z0,w,d,o)=>{slab(g,x0,z0,w,d,0,h,lt);return solid(x0,z0,w,d,h,{q,...o})};
   wall(x,z-D+t,W,t);wall(x-W+t,z,t,D);wall(x+W-t,z,t,D);let fz=z+D-t;wall(x-2.18,fz,.6,t);wall(x+.12,fz,.3,t);wall(x+2.2,fz,.6,t);
   /* the pipe: a hole only low or bendy bodies fit */
   let px=x+1.01;block(g,unitBox,stone,px,1.44,fz,1.2,.56,t*2);block(g,unitBox,lt,px,h-.05,fz,1.3,.13,t*2+.1);block(g,unitBox,'#1a2638',px,.55,fz-.08,1.18,1.1,.3);for(let i=0;i<9;i++){let a=PI*i/8;block(g,unitGem,b[3],px+cos(a)*.56,.5+sin(a)*.58,fz+t+.03,.13,.13,.1,a)}solid(px,fz,.6,t,h,{q,pipe:1});
   for(let i=0;i<5;i++)tuft(g,x-1.6+R()*3.2,.02,z-1.6+R()*2.6,1.1,R,true);finish(g,q);
   /* the cracked stretch */
   let cx=x-.88,c=grp(sc,cx,0,fz);obj(c,unitBox,C(stone).lerp(C('#c79a6a'),.4).getHex(),0,h*.47,0,1.38,h*.94,t*1.7);let cr=[];for(let [a,v,ln,an] of [[-.2,1.15,.7,.5],[.12,.8,.6,-.7],[-.1,.45,.6,.35],[.35,1.25,.45,1],[-.4,.7,.5,-1.1],[.3,.35,.4,.9]])cr.push(obj(c,unitBox,'#26334a',a,v,t*.9,.06,ln,.03));cr.forEach((m,i)=>{m.rotation.z=[.5,-.7,.35,1,-1.1,.9][i];m.visible=i<3});
   let o={prop:1,kind:'crack',x:cx,z:fz,y:0,hp:9,max:9,scale:1.2,g:c,cr,q};o.solid=solid(cx,fz,.7,t,h,{q});l.props.push(o);page(x,z-.75,0,q);q.inside={x,z,w:W-.55,d:D-.55}}
  if(k==='pz'){l.pzq=q;l.mkPage=page}
  if(k==='isle'){slab(g,x,z,1.3,1.4,-1.9,.02);block(g,unitCone,stone,x,-2.7,z,1.3,1.8,1.3,PI);tree(g,x+.8*q.sd,z-.8,.02,.62,R,1);solid(x,z,1.35,1.45,.02,{q,ground:1});finish(g,q);page(x-.25*q.sd,z+.2,.02,q)}
  if(k==='lock'){let kind=q.lock,cz=z-.95;block(g,unitBox,dk,x,.06,cz,1.9,.12,1.9);block(g,unitBox,lt,x,.13,cz,1.7,.08,1.7);finish(g,q);let cage=grp(sc,x,.1,cz);for(let i=0;i<16;i++){let s=Math.floor(i/4),u=-.75+(i%4)*.5,[a,c]=[[u,-.75],[.75,u],[-u,.75],[-.75,-u]][s];obj(cage,unitCylinder,'#4b5a74',a,.75,c,.045,1.5,.045)}for(let y of [.1,1.5])for(let [a,c,w,d] of [[0,-.75,1.6,.1],[0,.75,1.6,.1],[-.75,0,.1,1.6],[.75,0,.1,1.6]])obj(cage,unitBox,y>1?gold:'#4b5a74',a,y,c,w,.09,d);
   let cs=solid(x,cz,.8,.8,1.75,{q}),kz=z+1.35,s=grp(sc,x,0,kz),o={prop:1,kind,x,z:kz,y:0,hp:1,scale:.8,g:s,q,lock:1,cage,cs};q.o=o;
   if(kind==='plate'){obj(s,unitCylinder,'#4b5a74',0,.05,0,1.02,.1,1.02,true);o.disc=obj(s,unitCylinder,gold,0,.13,0,.82,.12,.82,true);obj(o.disc,unitGem,'#4b5a74',0,.6,0,.4,.5,.4);o.pad=1}
   else{obj(s,unitCylinder,'#4b5a74',0,.12,0,.5,.24,.5,true);if(kind==='dynamo'){o.disc=obj(s,unitSphere,'#5b6b86',0,.88,0,.36,.36,.36,true);for(let i=0;i<4;i++)obj(s,unitCylinder,i%2?'#d2824c':'#e8a165',0,.3+i*.09,0,.27,.07,.27)}
    if(kind==='brazier'){obj(s,unitCylinder,'#4b5a74',0,.5,0,.1,.6,.1);obj(s,unitCylinder,'#6f5b52',0,.86,0,.46,.2,.46,true);o.disc=obj(s,unitCone,'#574a4a',0,1.08,0,.3,.34,.3)}
    if(kind==='pinwheel'){obj(s,unitCylinder,'#4b5a74',0,.6,0,.07,1.1,.07);o.disc=grp(s,0,1.22,.12);for(let i=0;i<4;i++){let v=grp(o.disc);v.rotation.z=i*PI/2;obj(v,unitBox,i%2?'#fff5d8':b[4],.17,.3,0,.3,.42,.05,true)}ball(o.disc,gold,0,0,.05,.1)}
    o.solid=solid(x,kz,.4,.4,1.2,{q})}
   l.props.push(o);l.locks.push(o);page(x,cz,.17,q)}
 }
 if(pl.bridge){let g=grp(null),{x,z}=pl.bridge;for(let j=-7;j<=7;j++)block(g,unitBox,j%2?'#c9864d':'#db9e55',x,.03,z+j*.235,2.3,.13,.215);for(let a of [-1,1])for(let c of [-1,1]){block(g,unitCylinder,'#75454a',x+1.15*a,.3,z+c*1.55,.12,.85,.12);block(g,unitBox,'#e8c98f',x+1.15*a,.52,z,.05,.05,3.1)}finish(g);solid(x,z,1.15,1.75,.03,{ground:1})}
 {let g=grp(null);for(let q of pl.pits)for(let i=0;i<30;i++){let e=i%4,u=R()*2-1,x=q.x+(e<2?u*q.w:(e===2?-1:1)*(q.w+.1)),z=q.z+(e<2?(e?-1:1)*(q.d+.1):u*q.d);if(abs(x)>world.w+.3||abs(z)>world.l||l.solids.some(s=>inBox(s,x,z,.25)))continue;block(g,unitGem,i%3?lt:stone,x,.02,z,.22+R()*.16,.12+R()*.08,.2+R()*.12)}if(g.children.length)finish(g)}}

/* ---------- height ---------- */
function topAt(x,z,y=99,m=0){let l=run?.land,h=0;if(!l)return 0;for(let q of l.pits)if(inBox(q,x,z,-.22)){h=VOID;break}for(let s of l.solids)if(s.h<=y&&s.h>h&&inBox(s,x,z,m))h=s.h;return h}
const landY=(x,z)=>max(0,topAt(x,z));
function wallAt(o,x,z,feet,ox,oz){let l=run.land,m=(o===run.p?run.keys:o.keys)?.rad||.4;for(let s of l.solids){if(s.h<=feet+STEP||s.pipe&&(o===run.p?run.keys:o.keys)?.small||!inBox(s,x,z,m))continue;if(inBox(s,ox,oz,m)){let a=min(s.w+m-abs(x-s.x),s.d+m-abs(z-s.z)),b=min(s.w+m-abs(ox-s.x),s.d+m-abs(oz-s.z));if(a<=b+1e-6)continue}return s}return null}
function edgeAt(x,z){return topAt(x,z,.3,.05)<-1}
/* everything that moved this frame is walked along its path and stopped where it should be */
function walkLand(o,ox,oz,up){let l=run.land,dx=o.x-ox,dz=o.z-oz,n=max(1,Math.ceil(HY(dx,dz)/.2)),x=ox,z=oz,hit=null,free=up>.02;if(HY(dx,dz)>9){return null}
 let feet=(o.base||0)+up,ok=(a,b)=>{let s=wallAt(o,a,b,feet,x,z);if(s){hit=s;return false}if(!free&&!edgeAt(x,z)&&edgeAt(a,b)){hit='edge';return false}return true};
 for(let i=0;i<n;i++){let a=x+dx/n,b=z+dz/n;if(ok(a,b)){x=a;z=b}else if(ok(a,z))x=a;else if(ok(x,b))z=b;else break}if(hit&&hit.w&&!hit.box&&!hit.b&&!(o.rush>0)){let L=HY(dx,dz),q=HY(x-ox,z-oz);if(L>.004&&q<L*.45){let m=(o===run.p?run.keys:o.keys)?.rad||.4,s=hit,fx=abs(dx)>abs(dz),c=fx?z-s.z:x-s.x,ov=(fx?s.d:s.w)+m-abs(c);if(ov>0&&ov<m*.95+.1){let h9=hit,g=(Math.sign(c)||1)*min(L*.9,ov+.02);if(fx?ok(x,z+g):ok(x+g,z)){fx?z+=g:x+=g}hit=h9}}}o.x=x;o.z=z;return hit}
function standLand(o,dt,air){let r=run,l=r.land,was=o.base||0,feet=was+(o.jy||0)+air*1.65,m=(o.keys||r.keys).rad*.45,b=topAt(o.x,o.z,feet+STEP,m);
 if(b<-1&&(r.flying&&o===r.p||air>.12||o.carried))b=0;
 if(b!==was){if(b<was){o.jy=(o.jy||0)+was-b;if((o.jv??0)>0&&o.jy<.03)o.jv=0;o.jv??=0}else{let j=(o.jy||0)-(b-was);if(j<=0){o.sm=(o.sm||0)+(was+(o.jy||0)-b)*(was<-1?0:1);if(o.jy>.05)spark(o.x,b+.05,o.z,'#fff2d0',2);o.jy=0;o.jv=0}else o.jy=j}o.base=b}
 o.sm=(o.sm||0)*Math.exp(-dt*11);o.gy=o.base+o.sm;
 if(o.base>=0&&!(o.jy>0)&&air<.05&&!r.wild?.L.some(h=>h.k==='tile'&&dst(o,h)<h.r*1.6)&&!l.pits.some(q=>inBox(q,o.x,o.z,.5)))o.safe={x:o.x,z:o.z};
 if(o.base<-1&&o.base+o.jy<-3.2)fellLand(o)}
function fellLand(o){let r=run,me=o===r.p,s=o.safe||{x:0,z:world.l-3};o.x=s.x;o.z=s.z;o.jy=o.jv=0;o.base=0;o.sm=1.4;o.base=topAt(o.x,o.z,99);if(o.base<0)o.base=0;burst(o.x,o.z,'#fff9d1',1.2,.35);
 if(me){r.act=null;r.dash=0;r.dive=null;r.route=null;let n=round(r.s.life*.05);if(!r.training&&r.p.hp>n+1){r.p.hp-=n;floatAt(o,'−'+n,'#ffc7a1',2,17)}r.p.inv=max(r.p.inv,1.1);sfx('swing');r.falls=(r.falls||0)+1;if(r.falls<3)hint('Run, then jump. Dash in the air to go farther.',3.5)}}
function freeSpot(x,z,m=.95){let l=run?.land;if(!l)return {x,z};let bad=(a,b)=>abs(a)>world.w-.6||abs(b)>world.l-.6||l.pits.some(q=>inBox(q,a,b,.7))||l.solids.some(s=>!s.ground&&inBox(s,a,b,m))||l.plan.pieces.some(q=>q.inside&&inBox(q.inside,a,b,.6))||l.props.some(q=>q.hp>0&&q.pad&&dst(q,{x:a,z:b})<1.6)||m>1.2&&(l.plan.wild||[]).some(q=>HY(q.x-a,q.z-b)<q.r+1.3)||world.stream&&abs(b)<1.3+m*.6;if(!bad(x,z))return {x,z};for(let k=1;k<90;k++){let a=k*2.4,q=.3+k*.12,u=x+cos(a)*q,v=z+sin(a)*q;if(!bad(u,v))return {x:u,z:v}}return {x:0,z:world.l-4}}
/* goals move onto high ground where there is some */
function placeGoal(x,z,ty,j){let l=run.land;if(!l)return {x,z,y:0};if(ty===0||ty===2){let q=l.plan.pieces.filter(q=>q.seal&&!q.used).sort((a,b)=>abs(a.z-z)-abs(b.z-z))[0];if(q&&j%2===0){q.used=true;return {...q.top,path:q.path}}}return {...freeSpot(x,z,1.5),y:0}}

/* ---------- things that break or open ---------- */
let elNow=-1;
const canHit=o=>o.hp>0&&!o.pad&&!(o.kind==='dare'&&o.on)&&!(o.kind==='winch'&&o.q.open)&&!(o.lock&&o.q.open);
function nearProp(p,reach=2.7){let l=run?.land,best=null,d=reach;if(!l)return null;if(l.pz?.at&&!l.pz.open&&reach===2.7&&dst(l.pz.at,p)<2.7)return l.pz.at;for(let o of l.props){if(!canHit(o)||o.kind==='pz')continue;let q=dst(o,p)-(o.kind==='crack'||o.kind==='door'?.5:o.scale*.3),R=o.lock?(run.r2||reach+1.4):reach;if(abs((p.base||0)-(o.y||0))>1.3||q>R)continue;if(cos(az(p,o)-p.yaw)<(q<1?-.6:.35))continue;if(q<d||o.lock&&!best){d=q;best=o}}return best}
function propsIn(){let r=run;if(r.land&&!r.pin){r.pin=1;r.enemies=r.enemies.concat(r.land.props.filter(o=>o.hp>0&&!(o.lock&&o.q.open)))}}
function propsOut(){let r=run;if(r.pin){r.pin=0;r.enemies=r.enemies.filter(e=>!e.prop)}}
function hardHit(d){let r=run,a=r.act?.q;return !!(a&&(slamActs.has(a.o)||mvSlams(a)||a.g.mass>.24)||r.power>.45||r.dive||r.move.w&&['smash','grind'].includes(r.move.w.k)&&!a||d>r.s.power*2.1)}
function hitProp(o,d,spell,dot){let r=run,l=r.land;if(!l||o.hp<=0)return;if(o.wild)return o.wild(o,d,elNow>=0?elNow:r.act?.q.A.mp?r.act.q.el:spell?r.h.aff:-1,dot);let a=r.act?.q,mv=r.pal?r.ally?.f:r.move,el=elNow>=0?elNow:a?.A.mp?a.el:spell?r.h.aff:a?.A.sh==='gust'?2:-1;if(el<0&&mv?.w&&!a){if(mv.w.burn)el=0;if(mv.w.wind)el=2;if(mv.w.chain)el=4}
 if(o.lock){if(o.q.open)return;let k=o.kind,ok=k==='plate'?!dot&&hardHit(d)&&!(r.act?.q.A.mp):k==='dynamo'?el===4:k==='brazier'?el===0:el===2;if(ok)return openLock(o);if(!dot){let need=k==='plate'?6:8;o.turn=(o.turn||0)+(hardHit(d)?2:1);if(o.turn>=need)return openLock(o);sfx('metal',o.x);spark(o.x,k==='plate'?.3:1,o.z,'#ffe08a',3);floatAt(o,o.turn+' / '+need,'#ffe792',2,16)}if(k!=='plate'&&r.time-(o.told||-9)>2.5){o.told=r.time;floatAt(o,lockSay[k][0],'#fff2c2',2,15);hint(lockSay[k][1],3)}return}
 if(o.kind==='crack'||o.kind==='door'){let u=d/max(6,r.s.power)*(hardHit(d)&&!dot?2.6:1);u=min(u,7);if(o.q?.inside&&inBox(o.q.inside,r.p.x,r.p.z,.3))u*=3;o.hp-=u;spark(o.x,.9,o.z+.3,'#d9c3a0',dot?1:4);if(!dot)sfx('crack',o.x);o.g.position.x=o.x+(rnd()-.5)*.09;o.cr.forEach((m,i)=>m.visible=o.kind==='door'?o.hp<o.max*(1-i*.15):i<3||o.hp<o.max*(1-(i-2)*.25));if(o.hp>0){if(!dot&&r.time-(o.told||-9)>1.2){o.told=r.time;floatAt(o,round(100*o.hp/o.max)+'%','#ffe0b0',2.1,15)}return}}
 o.hp=0;breakProp(o)}
function breakProp(o){let r=run,l=r.land,big=o.kind==='crack'||o.kind==='door';l.solids=l.solids.filter(s=>s!==o.solid);dispose(o.g);world.shadeOld=1;o.hp=0;sfx(big?'crack':o.kind==='pot'?'ice':'wood',o.x);if(big)sfx('boom',o.x);r.camShake=max(r.camShake,big?.3:.07);r.broke=(r.broke||0)+1;
 let c=big?[world.b[7],'#cdb089']:o.kind==='pot'?[world.b[4],'#fff0c9']:['#d99a55','#8d5636'];for(let i=0;i<(big?14:7);i++){let s=(big?.2:.13)*(.6+rnd(.8)),m=obj(sc,i%2?unitGem:unitBox,flat(c[i%2]),o.x+rnd(big?1.2:.4)-(big?.6:.2),(o.y||0)+.3+rnd(big?1.2:.5),o.z,s,s,s);l.bits.push({m,x:rnd(4)-2,y:2.4+rnd(3),z:rnd(4)-1.4,f:max(0,topAt(o.x,o.z,(o.y||0)+.3)),t:.9+rnd(.4)})}
 if(big){burst(o.x,o.z,'#ffe6b0',1.9,.45);o.q.open=true;hint(o.kind==='door'?'The gate is down.':'The wall is down.',2);return}
 let g=db.log??={};g.smash=(g.smash||0)+1;if(r.training)return;let k=o.R;if(k<.34){db.pearls++;sfx('coin',o.x);floatAt(o,'+1 pearl','#c9f2ff',1.3,15)}else if(k<.6&&r.p.hp<r.s.life){heal(r.s.life*.07)}else if(k<.8){r.p.mp=min(r.s.mp,r.p.mp+14);floatAt(o,'+ mana','#9fdcff',1.3,14)}else{r.p.st=min(r.s.sta,r.p.st+20);floatAt(o,'+ stamina','#d7ffb0',1.3,14)}}
function openLock(o){let r=run,l=r.land;if(o.q.open)return;o.q.open=true;l.solids=l.solids.filter(s=>s!==o.cs);o.going=.7;burst(o.x,o.z,'#ffe792',1.6,.45);burst(o.x,o.q.z-.95,'#ffffff',1.5,.4);sting('open');sfx('metal',o.x);r.camShake=max(r.camShake,.12);
 if(o.kind==='dynamo')o.disc.material=flat('#ffe95e');if(o.kind==='brazier'){o.disc.material=flat('#ff8a2b');o.disc.scale.set(.36,.8,.36);o.disc.position.y=1.32}if(o.kind==='plate')o.disc.position.y=.07;floatAt(o,'Open!','#ffe792',2.2,20)}
function takePage(k){let r=run,id=r.stage.id,l=r.land;k.done=true;dispose(k.g);dispose(k.ring);let f=db.finds??={},had=foundIn();f[id]=(f[id]||0)|1<<(k.n-1);l.got++;db.pearls+=4;burst(k.x,k.z,'#fff3b0',2,.6);burst(k.x,k.z,'#ffffff',1.2,.4);sting('find');sfx('paper',k.x);let n=sketchCount(id),now=foundIn();floatAt(r.p,'Lost sketch '+n+' / '+l.plan.pages,'#fff1a8',2.4,20);if(Math.floor(now/9)>Math.floor(had/9)){db.pearls+=40;hint('Nine lost sketches found. Forty pearls!',5)}else hint(n>=trekPages(id)?'Every sketch of this stage is found.':'+4 pearls. Every nine sketches earn an evolution stone.',3.5);save()}
const sketchCount=id=>{let v=db.finds?.[id]||0,n=0;while(v){n+=v&1;v>>=1}return n},foundIn=()=>Object.keys(db.finds||{}).reduce((a,k)=>a+sketchCount(k),0);
function cleanFinds(d){if(!d||d.finds===undefined)return;let o={};if(d.finds&&typeof d.finds==='object'&&!Array.isArray(d.finds))for(let [k,v] of Object.entries(d.finds))if(/^\d{1,2}$/.test(k)&&+k<60&&Number.isInteger(v)&&v>0&&v<16)o[k]=v;d.finds=o}

/* ---------- each frame ---------- */
function landBefore(){let r=run,l=r.land;if(!l)return;if(l.model!==r.p.m){l.model=r.p.m;r.keys=bodyKeys(r.p.m,r.h,r.s)}l.was=[r.p.x,r.p.z];l.ews=r.enemies.map(e=>[e,e.x,e.z])}
function landPlayer(dt){let r=run,l=r.land,p=r.p;if(!l)return;if(r.sgn||r.fsh){l.was=[p.x,p.z];return}if(r.climb||r.fall||r.team){p.base=0;return}
 let up=max(p.jy||0,r.dive?.5:0,p.air>.15?p.air*1.65:0),mx=p.x-l.was[0],mz=p.z-l.was[1],hit=walkLand(p,l.was[0],l.was[1],up);if(hit&&hit!=='edge'&&!hit.box&&!r.dash&&!r.dive&&!r.act&&!moveInput().no)slipRound(p,hit,mx,mz,up,dt);else if(!hit)p.slipO=null;if(l.boxes?.length)pushBox(mx,mz,dt);if(hit&&r.dive&&hit!=='edge'&&hit.h>1){r.dive.ax=p.x;r.dive.az=p.z}standLand(p,dt,r.dive?max(.3,p.air):p.air||0);
 if(hit?.q?.k==='garden'&&r.keys.small){let q=l.solids.find(s=>s.pipe&&s.q===hit.q);if(q&&abs(p.x-q.x)<.95&&abs(p.z-q.z)<1.3)p.x=mix(p.x,q.x,min(1,dt*14))}
 {let q=r.keys.small&&l.solids.some(s=>s.pipe&&inBox(s,p.x,p.z,.45)),to=q?.6:1;l.sq=mix(l.sq??1,to,1-Math.exp(-dt*12));p.m.root.scale.setScalar(p.m.factor*l.sq)}
 if(hit==='edge'&&!r.edgeTold&&moveInput().no===false){r.edgeTold=1;hint(r.keys.fast?'A gap. Run and jump: four legs carry you far.':'A gap. Run and jump, or find the bridge.',4)}}
function landFoes(pushed){let r=run,l=r.land;if(!l)return;for(let [e,x,z] of l.ews||[]){if(e.hp<=0||e.limb||e.held||e.lob)continue;let far=pushed&&HY(e.x-x,e.z-z)>.34&&!(e.rush>0);if(far&&!e.boss&&edgeAt(e.x,e.z)){let w=wallAt(e,e.x,e.z,0,x,z);if(!w){floatAt(e,'Down it goes!','#ffe48a',1.8,18);spark(e.x,.3,e.z,'#fff2d0',6);hurtEnemy(e,e.hp+1,0,false,true,true);continue}}
  if(e.x!==x||e.z!==z){walkLand(e,x,z,0);e.g.position.x=e.x;e.g.position.z=e.z}}
 for(let e of r.enemies)if(!l.ews?.some(q=>q[0]===e)&&!e.limb&&!e.set){e.set=1;let q=freeSpot(e.x,e.z);e.x=q.x;e.z=q.z;e.origin={...q};e.g.position.set(e.x,.02,e.z)}l.ews=r.enemies.map(e=>[e,e.x,e.z])}
function landRun(dt){let r=run,l=r.land,p=r.p,a=r.ally;if(!l)return;pzRun(dt);workRun(dt);careRun(dt);roadRun(dt);trailRun34(dt);if(l.boxes)boxesRun(dt);
 for(let b of l.bits){b.t-=dt;b.y-=dt*13;b.m.position.x+=b.x*dt;b.m.position.z+=b.z*dt;b.m.position.y=max(b.f+.05,b.m.position.y+b.y*dt);if(b.m.position.y<=b.f+.06){b.y*=-.35;b.x*=.7;b.z*=.7}b.m.rotation.x+=b.x*dt*4;if(b.t<.25)b.m.scale.multiplyScalar(.86);if(b.t<=0)dispose(b.m)}l.bits=l.bits.filter(b=>b.t>0);
 for(let k of l.pages){if(!k.g||k.done&&!k.had)continue;k.a.rotation.y=sin(r.time*1.4+k.n)*.7;k.a.position.y=.78+.09*sin(r.time*2.2+k.n);if(k.done)continue;let on=q=>{let h9=q?(q.base||0)+(q.jy||0)-k.y:9;return q&&dst(q,k)<.95&&(abs(h9+(q===p?p.air*1.65:0))<1.1||q===p&&r.flying&&abs(h9)<1.1)};/* hovering right over a sketch picks it up as well, like seals and chests */if((on(p)||a?.hp>0&&on(a))&&!(k.q.o&&!k.q.open))takePage(k)}
 for(let o of l.locks){if(o.going>0){o.going-=dt;o.cage.position.y-=dt*2.6;if(o.going<=0){dispose(o.cage)}}if(o.kind==='pinwheel')o.disc.rotation.z-=dt*(o.q.open?9:.25);if(o.kind==='dynamo'&&o.q.open){o.t2=(o.t2||0)-dt;if(o.t2<=0){o.t2=.5+rnd(.8);arcLine(V(o.x-.3,.9,o.z),V(o.x+.4,1.2+rnd(.3),o.z),'#ffe95e',.03)}}if(o.kind==='brazier'&&o.q.open)o.disc.scale.y=.8+.12*sin(r.time*13);
  if(o.pad&&!o.q.open){let on=q=>q&&dst(q,o)<1.05&&(q.jy||0)<.1&&!(q===p&&p.air>.2),me=on(p),him=a?.hp>0&&on(a),blk=l.boxes?.some(b=>!b.set&&b.y<.2&&dst(b,o)<.98),ok=blk||me&&(r.keys.heavy||him)||him&&a.keys?.heavy||(o.press=me||him?(o.press||0)+dt:0)>2.6;o.disc.position.y=mix(o.disc.position.y,me||him?.13-.03*min(2.6,o.press||0):.13,.3);if(ok)openLock(o);else if(me&&!o.told){o.told=1;hint('It sinks slowly. Stay on it, or push a block here.',3)}}}
 /* say what a place wants the first time you come near */
 for(let q of l.plan.pieces)if(q.k==='garden'&&q.inside&&!q.open&&!q.inTip&&!r.keys.small&&inBox(q.inside,p.x,p.z)&&(p.base||0)<.3){q.inTip=1;hint('The cracked wall breaks fast from in here.',2.6)}if((r.hint||0)<=0)for(let q of l.plan.pieces)if(q.gift&&!q.hint&&!q.open&&dst(q,p)<4.6&&!l.pages.find(k=>k.q===q)?.done){q.hint=1;let k=r.keys,t=q.k==='garden'?(k.small?'You fit through the pipe.':k.fly?'Fly over the wall, or crack it with hard hits.':'Too big for the pipe. Crack the split wall with hard hits.'):q.k==='lock'?lockSay[q.lock][1]:q.k==='isle'?(k.fast?'A long gap. Gallop and jump.':k.fly?'A long gap. Fly across, or jump and dash.':'A long gap. Run, jump, then dash in the air.'):'';hint(t,4.2);break}
 /* walls in front of you turn to glass */
 for(let q of l.plan.pieces){let m=q.mesh?.material;if(!m)continue;let hide=!cam.isPerspectiveCamera&&l.solids.some(s=>s.q===q&&s.h>1.1&&s.h>(p.base||0)+.5&&abs(p.x-s.x)<s.w+.45&&s.z-p.z>-.1&&s.z+s.d-p.z<s.h*1.2+.55),o=mix(m.opacity,hide?.34:1,1-Math.exp(-dt*9));if(abs(o-m.opacity)>.002||m.transparent){m.opacity=o>.985?1:o;let t=m.opacity<1;if(m.transparent!==t){m.transparent=t;m.needsUpdate=true}}}}
const shotStops=(x,z,y)=>{let l=run.land;if(!l)return false;for(let s of l.solids)if(s.h>y+.12&&!(s.pipe&&y<1)&&inBox(s,x,z,.02))return true;return false};

/* a partner finds its own way: if something is in the way, it leaps */
function landAlly(dt,ox,oz){let r=run,l=r.land,a=r.ally;if(!l||!a)return;if(a.climb||a.fall||r.team){a.base=0;return}
 if(a.hop){let q=a.hop;q.t+=dt;let f=min(1,q.t/q.T),y=mix(q.y0,q.y1,f)+q.up*4*f*(1-f);a.x=mix(q.x0,q.x1,f);a.z=mix(q.z0,q.z1,f);a.base=0;a.jv=0;a.jy=0;a.gy=y;a.sm=0;a.m.leap=sin(PI*f);a.m.leapV=1-2*f;if(f>=1){a.hop=null;a.m.leap=0;a.base=topAt(a.x,a.z,q.y1+.2);if(a.base<0)a.base=0;a.gy=a.base;burst(a.x,a.z,'#fff2d0',.8,.22)}return}
 let hit=walkLand(a,ox,oz,a.jy||0);standLand(a,dt,0);let to=a.goalAt;if(!to||a.hp<=0||a.ract)return void(a.stuck=0);
 let ty=to===r.p?r.p.base||0:to.y||0,far=dst(a,to),need=far>1.1&&hit||far<2.4&&abs(ty-(a.base||0))>STEP&&ty>=0;a.stuck=need?(a.stuck||0)+dt:0;if(a.stuck<.28)return;a.stuck=0;
 let best=null,F=canFly(a.s),lift=F?2.4:MAXHOP+.35;for(let d=.7;d<=(F?8:6.4);d+=.35)for(let t of [0,.5,-.5,1,-1,1.6,-1.6]){let q=at(a,d,az(a,to)+t);if(abs(q.x)>world.w-.4||abs(q.z)>world.l-.4)continue;let y=topAt(q.x,q.z,99,.25);if(y<0||y-(a.base||0)>lift||l.solids.some(s=>s.h>y+.05&&inBox(s,q.x,q.z,.3))||l.props.some(o=>o.lock&&!o.q.open&&dst(o,q)<.8))continue;let pen=l.plan.pieces.some(z=>z.inside&&!z.open&&!F&&!a.keys?.small&&inBox(z.inside,q.x,q.z,.4));if(pen)continue;let c=HY(q.x-to.x,q.z-to.z)+abs(y-ty)*1.5+d*.15;if(!best||c<best.c)best={...q,y,c,d}}
 if(best&&best.c<far+abs(ty-(a.base||0))*1.5-.3)a.hop={t:0,T:.34+best.d*.07,x0:a.x,z0:a.z,y0:a.base||0,x1:best.x,z1:best.z,y1:best.y,up:.55+.09*best.d}}
const liftAt=(x,z)=>run?.land?min(landY(x,z),max(0,run.p.base||0)):0;
/* what a partner can fetch or open on its own */
function landWants(a){let l=run.land;if(!l)return [];return l.pages.filter(k=>!k.done&&(k.q.k==='garden'?k.q.open||a.keys?.small||canFly(a.s):k.q.o?k.q.open:true))}
function landKey(a){let r=run,l=r.land;if(!l)return null;return l.locks.find(o=>!o.q.open&&!o.pad&&dst(o,r.p)<7&&a.pw?.some(q=>q.A.mp&&q.el==={dynamo:4,brazier:0,pinwheel:2}[o.kind]))||null}
/* a sketch of what this body can do here, shown before you set out */

