/* ================================================================
   CRITTERS · two creatures for every region, each with its own habits
   mv: how it travels, at: what it does to you, tr: a trait to learn
   ================================================================ */
const critters={
 bumble:{n:'Bumblebell',r:0,hp:.75,sc:1,sp:2.5,fly:.55,mv:'orbit',R:5,at:'dive',cd:2.1,say:'It dives in a line, then rests dizzy.'},
 sheep:{n:'Woolly',r:0,hp:1.25,sc:1.05,sp:1.7,mv:'walk',R:4.6,at:'ram',cd:2.3,tr:'wool',say:'The first hit only knocks its wool off.'},
 moth:{n:'Lantern moth',r:1,hp:.7,sc:1,sp:2.3,fly:.75,mv:'orbit',R:5.6,at:'dust',cd:2.4,say:'It drops glowing dust where you stand.'},
 rootling:{n:'Rootling',r:1,hp:.9,sc:1,sp:3.4,mv:'burrow',R:9,at:'pop',cd:1.7,say:'It digs under you. Move when the ground shakes.'},
 crab:{n:'Glass crab',r:2,hp:1.15,sc:1.05,sp:2.1,mv:'side',R:1.9,at:'pinch',cd:1.4,tr:'shell',say:'Its shell stops shots from the front.'},
 frog:{n:'Reed frog',r:2,hp:.85,sc:1,sp:4.6,mv:'hop',R:6.2,at:'bubble',cd:2.2,say:'Its bubbles slow you down.'},
 kite:{n:'Kite ray',r:3,hp:.75,sc:1.05,sp:3,fly:.9,mv:'orbit',R:6.4,at:'sweep',cd:2.5,say:'It swoops across in a long line.'},
 puffer:{n:'Cloud puffer',r:3,hp:1,sc:1.05,sp:1.5,fly:.4,mv:'walk',R:4.4,at:'gust',cd:2.7,say:'It swells up, then blows you away.'},
 slug:{n:'Ember slug',r:4,hp:1.1,sc:1.05,sp:1.45,mv:'walk',R:6,at:'bolt',cd:2.2,tr:'trail',say:'It leaves fire behind it.'},
 kiln:{n:'Kiln pot',r:4,hp:.9,sc:1,sp:2.2,mv:'walk',R:1.9,at:'slam',cd:1.5,tr:'boom',say:'It blows up when it breaks. Its friends burn too.'},
 cog:{n:'Cog roller',r:5,hp:.95,sc:1,sp:1.9,mv:'walk',R:7.5,at:'roll',cd:2.4,say:'It rolls straight and bounces off walls.'},
 jack:{n:'Jack-in-the-box',r:5,hp:1.05,sc:1,sp:0,mv:'still',R:9,at:'fan',cd:2.1,tr:'lid',say:'Its lid is armor. Hit it while it is open.'},
 mask:{n:'Mask mime',r:6,hp:.9,sc:1,sp:2.2,mv:'blink',R:2.6,at:'slam',cd:1.8,say:'It vanishes and steps out behind you.'},
 dancer:{n:'Paper dancer',r:6,hp:.8,sc:1,sp:2.5,mv:'orbit',R:5,at:'petals',cd:2.6,say:'It spins, and petals fly in every direction.'},
 hare:{n:'Frost hare',r:7,hp:.8,sc:1,sp:5.4,mv:'hop',R:4.6,at:'pounce',cd:2,tr:'frost',say:'It leaves ice where it lands.'},
 tome:{n:'Winged tome',r:7,hp:.9,sc:1,sp:1.9,fly:.8,mv:'orbit',R:6.6,at:'fan',cd:2.4,say:'It throws its pages in a fan.'},
 smudge:{n:'Smudge',r:8,hp:1.05,sc:1.1,sp:1.8,mv:'walk',R:2,at:'slam',cd:1.6,tr:'split',say:'Break it and it becomes two.'},
 outline:{n:'Outline',r:8,hp:.8,sc:1.05,sp:2.6,mv:'walk',R:4.4,at:'dive',cd:2.2,tr:'ghost',say:'It is only half drawn. Watch for its eyes.'},
 eraser:{n:'Eraser',r:9,hp:1.35,sc:1.1,sp:1.5,mv:'walk',R:5.4,at:'ram',cd:2.4,say:'Slow and heavy. Step aside and it slides past.'},
 scribble:{n:'Scribble',r:9,hp:.8,sc:1,sp:4.2,mv:'dash',R:2.1,at:'pinch',cd:1.2,say:'It darts about and never holds still.'}};
const crittersOf=i=>Object.keys(critters).filter(k=>critters[k].r===i);

const R7=i=>(Math.sin(i*12.9898)*43758.5453%1+1)%1;

/* how each one carries itself */
function critterPose(o,t,s,a,ouch){let m=o.art,c=critters[o.cr],q=m.q,b=m.body,f=c.fly||0,w=foeWind(o),dz=o.dizzy>0;
 b.position.y=m.h+f+.05*sin(3.2*t)*(f?1.6:.6)+(o.up||0)+(f||c.mv==='hop'?0:.06*abs(sin(t*8))*s)-(dz?f*.75:0);b.rotation.set(.1*s+.3*a-.3*ouch,a*.2,(dz?.25*sin(t*9):.05*sin(t*2.6))+.16*ouch);b.scale.setScalar(1);
 m.feet.forEach((g,i)=>g.rotation.x=(o.up>.05?-.6:.7*sin(t*9+(i%2?PI:0)+(i>1?1.6:0))*s));m.arms.forEach((g,i)=>{g.rotation.x=-a*1.5+.3*sin(t*7)*s*(i%2?1:-1)});
 let fl=o.cr==='bumble'?46:o.cr==='moth'?13:o.cr==='tome'?6:o.cr==='kite'?4.5:0;m.wings.forEach((g,i)=>{let e=i%2?1:-1;if(o.cr==='tome')g.rotation.y=e*(-.45+.35*sin(t*fl)*(dz?.2:1));else if(o.cr==='hare')g.rotation.x=-.5*(o.up||0)-.12*sin(t*3);else if(fl)g.rotation.z=e*(o.cr==='kite'?.32:.55)*sin(t*fl)});
 if(q.tail)q.tail.forEach((g,i)=>g.rotation.y=.3*sin(t*3-i*.7));if(q.roll)q.roll.rotation.x+=(o.rollv||s*3)*.017*3;if(q.spin)q.spin.rotation.y=o.at==='petals'||o.cr==='scribble'?t*(o.wait>0||o.cr==='scribble'?14:1.5):0;
 if(q.puff)q.puff.scale.setScalar(1+.45*w-(o.hit>0?.25:0));if(q.mouth)q.mouth.scale.set(.1*(1+w),.07*(1+w*2),.05);if(q.fire)q.fire.scale.y=.52*(1+.25*sin(t*15))*(1+w);
 if(q.lid){let k=mix(o.lid||0,o.shut?0:1,.16);o.lid=k;q.lid.rotation.x=-2*k;q.head.scale.y=max(.05,k)*(1+.08*sin(t*9));q.head.visible=k>.1}
 if(q.jelly){let k=.07*sin(t*6)+.18*a;b.scale.set(1+k,1-k,1+k)}if(q.line){let v=o.vis=mix(o.vis??.2,o.wait>0||o.hurt||o.rush>0||o.near?.95:.14,.12);q.line.opacity=v;q.fill.opacity=v*.2}
 if(o.under>0){m.g.visible=false}else m.g.visible=true}

/* ---------- habits ---------- */
function crWarn(o,k,w,v){clearWarn(o);o.n++;o.wait=o.wind=w;o.attack=k;let g=grp(sc,v.x??o.x,.125,v.z??o.z);o.warn=g;o.mark={x:v.x??o.x,z:v.z??o.z};o.rad=v.rad||0;if(v.len){g.rotation.y=o.yaw;obj(g,unitBox,flat('#ff4537',.33),0,0,v.len*.5,v.w||1.2,.055,v.len)}else{let a=mesh(g,new T.CircleGeometry(v.rad,40),flat('#ff3126',.23));a.rotation.x=-PI/2;a=mesh(g,new T.RingGeometry(v.rad-.073,v.rad,42),flat('#df1f27',.9),0,.013,0);a.rotation.x=-PI/2}zoneOn(g,v,()=>1-o.wait/o.wind)}
function critterStart(o,p){let c=critters[o.cr],k=c.at;o.yaw=az(o,p);
 if(k==='dive'||k==='ram')crWarn(o,k,k==='ram'?.85:.72,{len:5.2,w:k==='ram'?1.5:1.15});else if(k==='sweep')crWarn(o,k,.85,{len:9,w:1.5});else if(k==='roll')crWarn(o,k,.8,{len:8,w:1.05});
 else if(k==='dust')crWarn(o,k,1.05,{x:p.x,z:p.z,rad:1.75});else if(k==='pop'){o.under=1;crWarn(o,k,1,{x:p.x,z:p.z,rad:1.45})}else if(k==='pounce')crWarn(o,k,.8,{x:p.x,z:p.z,rad:1.6});
 else if(k==='slam')crWarn(o,k,.72,{rad:2.1});else if(k==='pinch')crWarn(o,k,.5,{rad:1.75});else if(k==='gust')crWarn(o,k,.95,{len:4.8,w:3});else if(k==='petals')crWarn(o,k,1.05,{rad:1.5});else crWarn(o,k,.85,{len:7,w:k==='fan'?1.6:.6})}
function critterHit(o){let r=run,k=o.attack,c=critters[o.cr],p=foeAim(o),M=o.mark,near=(R,m,shot)=>{for(let q of foesOf('e'))if(dst(q,M)<R)woundTarget(q,o.atk*m,o,shot)};clearWarn(o);o.hit=.32;o.cd=(c.cd*.75+r.R()*.7)*(o.slow?1.4:1);
 if(k==='dive'||k==='ram'){o.rush=k==='ram'?.36:.3;o.rushN=k;sfx('swing')}else if(k==='sweep'){o.rush=.56;o.rushN=k;sfx('swing')}else if(k==='roll'){o.roll=2.1;sfx('saw')}
 else if(k==='dust'){near(o.rad,.95,true);burst(M.x,M.z,'#ffe373',o.rad,.45);spark(M.x,.3,M.z,'#ffe373',6)}
 else if(k==='pop'){o.under=0;o.x=M.x;o.z=M.z;o.up=.9;o.hopv=1.5;near(o.rad,1.1);burst(M.x,M.z,'#9c6a45',o.rad,.4);spark(M.x,.3,M.z,'#8a5a3c',8);sfx('thud');o.cd+=.7}
 else if(k==='pounce'){o.leap={t:0,T:.34,x0:o.x,z0:o.z,x1:M.x,z1:M.z}}
 else if(k==='slam'||k==='pinch'){near(o.rad,k==='pinch'?.85:1);burst(o.x,o.z,'#ff573a',o.rad,.34);sfx(k==='slam'?'thud':'swing')}
 else if(k==='gust'){burst(o.x+sin(o.yaw)*2,o.z+cos(o.yaw)*2,'#ffffff',2.4,.4);sfx('flap');for(let q of foesOf('e'))if(dst(q,o)<5.2&&cos(az(o,q)-o.yaw)>.55){woundTarget(q,o.atk*.45,o,true);if(q!==r.p||!r.guarding)shove(q,o.yaw,q===r.p&&r.keys?.heavy?1.5:3)}}
 else if(k==='petals'){for(let j=0;j<8;j++)critterBolt(o,j*TAU/8+r.time,.6,'#ff9dbb',4.6);sfx('swing')}
 else{let n=k==='fan'?3:1;for(let j=0;j<n;j++)critterBolt(o,o.yaw+(j-(n-1)/2)*.3,k==='bubble'?.6:k==='fan'?.72:1,{frog:'#8fe9ff',slug:'#ff8a2b',jack:'#ffd04a',tome:'#fffaf0'}[o.cr],k==='bubble'?4.6:5.7,k==='bubble'&&'wet');sfx('launch');if(o.cr==='jack')o.open=1.5}}
function critterBolt(o,yaw,m,col,sp,tag){bolt(o,yaw,o.atk*m,true,0,sp);let b=run.bolts.at(-1);b.tag=tag;if(col)b.E=vfFoeE(col)}
/* a push that walls and edges can stop */
function shove(q,yaw,d){(run.shoves??=[]).push({q,yaw,d,t:.22})}
function shovesRun(dt){let r=run;if(!r.shoves?.length)return;r.shoves=r.shoves.filter(s=>{let k=min(dt,s.t)/.22;stepTo(s.q,s.yaw,s.d*k);s.t-=dt;return s.t>0})}

function critterThink(o,dt,p,d){if(critters[o.cr].crew)return crewThink(o,dt,p,d);let r=run,c=critters[o.cr],sp=c.sp*(1+min(.4,r.id*.006))*(o.slow?.46:1);
 if(o.dizzy>0){o.dizzy-=dt;return true}if(o.open>0)o.open-=dt;if(o.cr==='jack')o.shut=!(o.wait>0||o.open>0);o.near=d<2.6;
 if(o.hopv!==undefined&&(o.up>0||o.hopv>0)){o.hopv-=dt*13;o.up=max(0,(o.up||0)+o.hopv*dt);if(!o.up)o.hopv=0}
 if(o.leap){let q=o.leap;q.t+=dt;let f=min(1,q.t/q.T);o.x=mix(q.x0,q.x1,f);o.z=mix(q.z0,q.z1,f);o.up=1.3*4*f*(1-f);if(f>=1){o.leap=null;o.up=0;for(let q of foesOf('e'))if(dst(q,o)<1.6)woundTarget(q,o.atk,o);burst(o.x,o.z,'#bdefff',1.6,.36);sfx('thud');if(c.tr==='frost')wildTemp('ice',o.x,o.z,1.5,5)}return true}
 if(o.roll>0){o.roll-=dt;o.rollv=11;let x=o.x,z=o.z;stepTo(o,o.yaw,dt*7.2);let nx=x+sin(o.yaw)*dt*7.2,nz=z+cos(o.yaw)*dt*7.2,hx=abs(nx)>world.w-.1||r.land&&wallAt(o,nx,z,0,x,z),hz=abs(nz)>world.l-.1||r.land&&(wallAt(o,x,nz,0,x,z)||edgeAt(x,nz));if(hx||r.land&&edgeAt(nx,z)){o.yaw=-o.yaw;o.x=x;spark(o.x,.6,o.z,'#ffe08a',3)}if(hz){o.yaw=PI-o.yaw;o.z=z;spark(o.x,.6,o.z,'#ffe08a',3)}
  for(let q of foesOf('e'))if(dst(q,o)<.95)woundTarget(q,o.atk*.95,o);o.v=1;if(o.roll<=0){o.rollv=0;o.dizzy=.9}return true}
 if(o.rush>0){o.rush-=dt;stepTo(o,o.yaw,dt*(o.rushN==='sweep'?15.5:14.5));for(let q of foesOf('e'))if(dst(q,o)<1.2)woundTarget(q,o.atk*(o.rushN==='ram'?1.2:1),o,o.rushN==='sweep'&&!(q.jy>.8));o.v=1;if(o.rush<=0&&o.rushN!=='sweep')o.dizzy=o.rushN==='ram'?.7:.95;return true}
 if(o.wait>0){o.wait=max(0,o.wait-dt);let m=o.warn?.children[0]?.material;if(m)m.opacity=.15+.26*(1-o.wait/o.wind);if(o.under){o.x=mix(o.x,o.mark.x,dt*5);o.z=mix(o.z,o.mark.z,dt*5);if(r.R()<dt*16)spark(o.x,.1,o.z,'#8a5a3c',1)}if(!o.wait)critterHit(o);return true}
 if(!o.alert)return false;o.yaw=az(o,p);o.at=c.at;
 if(d<=c.R&&!o.cd){critterStart(o,p);return true}
 let go=(t,k=1)=>{stepTo(o,t,sp*k*dt);o.v=1};
 if(c.mv==='orbit'){let want=c.R*.72,t=o.yaw+(d>want+1?0:d<want-1?PI:PI/2*(o.seed%2>1?1:-1));go(t,d>want+1?1:.7)}
 else if(c.mv==='side'){if(d>c.R*.8)go(o.yaw+.9*sin(r.time*1.7+o.seed));else go(o.yaw+PI/2*Math.sign(sin(r.time+o.seed)),.4)}
 else if(c.mv==='hop'){o.rest=(o.rest||0)-dt;if(o.up>0)go(o.hopYaw,1);else if(o.rest<=0&&d>c.R*.55){o.hopYaw=o.yaw+(r.R()-.5)*.9;o.hopv=3.3;o.up=.01;o.rest=.75+r.R()*.35}}
 else if(c.mv==='burrow'){if(d>c.R*.7)go(o.yaw,.6);else if(d<3.5&&o.cd>.3)go(o.yaw+PI,.4)}
 else if(c.mv==='blink'){if(d>5.5&&(o.bl=(o.bl||0)-dt)<=0){o.bl=2.6;burst(o.x,o.z,'#c9a8ff',1.1,.3);let q=freeSpot(p.x+sin(p.yaw+PI)*2.1,p.z+cos(p.yaw+PI)*2.1,.6);if(dst(q,p)<4.5){o.x=q.x;o.z=q.z;o.warp=1}o.cd=max(o.cd,.65);burst(o.x,o.z,'#c9a8ff',1.1,.3)}else if(d>c.R*.7)go(o.yaw)}
 else if(c.mv==='dash'){o.rest=(o.rest||0)-dt;if(o.rest<=0){o.rest=.5+r.R()*.4;o.hopYaw=d<3&&o.cd>.4?o.yaw+PI+(r.R()-.5)*2:o.yaw+(r.R()-.5)*1.5}if(o.rest>.22)go(o.hopYaw,1.25)}
 else if(c.mv==='walk'&&d>c.R*.72)go(o.yaw+.15*sin(r.time*2+o.seed));
 if(c.tr==='trail'&&o.v){o.tr=(o.tr||0)-dt;if(o.tr<=0){o.tr=.85;wildTemp('ember',o.x,o.z,.7,3.2)}}return true}
/* returns the damage that gets through */
function critterGuard(o,d,spell,dot,stun){let c=critters[o.cr];if(c.crew)return crewGuard(o,d,spell,dot);if(c.tr==='wool'&&!o.bald&&!dot){o.bald=1;dispose(o.art.q.wool);for(let i=0;i<6;i++)spark(o.x,1,o.z,'#fff8e6',2);floatAt(o,'Shorn!','#fff8e6',1.8,16);sfx('swing');o.stun=max(o.stun,.35);return 0}
 if(c.tr==='lid'&&o.shut&&!dot){let k=hardHit(d)?.6:.2;if(k<.5&&run.time-(o.tink||-9)>1){o.tink=run.time;floatAt(o,'Closed','#d7e6ff',1.6,14)}return d*k}
 if(c.tr==='shell'&&run.shotNow&&cos(az(o,run.p)-o.yaw)>.3){if(run.time-(o.tink||-9)>1){o.tink=run.time;floatAt(o,'Blocked','#c9fbff',1.6,14)}return d*.25}return d}
function critterFell(o){let c=critters[o.cr],r=run;if(c.crew)return crewFell(o);if(c.tr==='boom'){let x=o.x,z=o.z,d=o.atk;let g=ring(x,z,2.4,'#ff8a2b',.9,.12,.1);r.steps.push({t:.7,do:()=>{dispose(g);burst(x,z,'#ff8a2b',2.5,.45);burst(x,z,'#ffe08a',1.5,.3);sfx('boom');r.camShake=max(r.camShake,.18);for(let q of foesOf('e'))if(dst(q,{x,z})<2.3)woundTarget(q,d*.9,null,true);for(let e of [...r.enemies])if(!e.prop&&dst(e,{x,z})<2.6)hurtEnemy(e,d*3.2,.5,false,true,true)}})}
 if(c.tr==='split'&&!o.half)for(let s of [-1,1]){let q=freeSpot(o.x+s*.8,o.z,.4),e=spawn(q.x,q.z,0,false,false,'smudge');e.half=1;e.set=1;e.hp=e.max=max(1,round(o.max*.36));e.atk=round(o.atk*.7);e.scale*=.66;e.art.g.scale.setScalar(e.scale);e.alert=true;e.cd=.8}}

