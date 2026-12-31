/* ================================================================
   THE WILD · every region has weather and ground of its own
   Hazards warn before they hurt, treat foes the same as you,
   and answer to fire, water, stone and lightning
   ================================================================ */
const wildInfo=[
 {h:'Springbells',say:'Springbells throw you high. Aim for a ledge.'},
 {h:'Brambles',say:'Brambles slow and sting. Cut or burn them away.'},
 {h:'Pools',say:'Lightning spreads to every foe standing in a pool.'},
 {h:'Gusts and updrafts',say:'When the streaks appear, hold Guard or stand your ground. Updrafts lift you.'},
 {h:'Lava and vents',say:'Jump the lava. Water and stone cool it. A vent glows before it bursts.'},
 {h:'Belts and presses',say:'Belts carry everyone. Lure foes under the presses.'},
 {h:'Fireworks and carousels',say:'Hit a firework, then step back.'},
 {h:'Ice and icicles',say:'Ice keeps you sliding. Heavy bodies grip better, and fire melts it.'},
 {h:'Unfinished floor',say:'Pencil squares fade away. Leave before they do.'},
 {h:'The great eraser',say:'Jump over the eraser as it passes. Ink wells refill mana.'}];
const wildAir=['#fff4af','#bfffb0','#d6fffb','#ffffff','#ff9a3c','#ffdf8a','#ffc3d6','#ffffff','#b9b4ff','#ffffff'];
const isLow=q=>q===run.p?!(q.jy>.12)&&!(q.air>.2)&&!run.dive&&!run.climb&&!run.fall:q===run.ally?!q.hop&&!(q.jy>.12)&&!q.climb:!(q.up>.1)&&!(q.toss>.05)&&!(q.cr&&critters[q.cr].fly&&!(q.dizzy>0))&&!q.under;
const onFloor=q=>isLow(q)&&(q.base||0)<.12;
function everyone(foesToo=true){let r=run,l=[r.p];if(allyFoot())l.push(r.ally);if(foesToo)for(let e of r.enemies)if(!e.prop&&!e.limb&&e.hp>0)l.push(e);return l}
function wildHurt(q,f,stun=0){let r=run;if(r.ending)return;if(q===r.p)injury(r.s.life*f*(1-r.s.haz),null,true);else if(q===r.ally)woundTarget(q,q.max*f*.8,null,true);else{hurtEnemy(q,q.max*f*(q.boss?.12:1),0,false,true,true);if(q.hp>0&&stun&&!q.boss){q.stun=max(q.stun,stun);if(q.wait){q.wait=0;clearWarn(q)}}}}
const native=q=>q.cr&&critters[q.cr].r===run.stage.i;

/* ---------- building ---------- */
function raiseWild(){let r=run,l=r.land;r.wild=null;if(!l)return;let i=r.stage.i,R=seed(r.stage.id*53+17),w=world.w,L=world.l,boss=r.stage.boss,W=r.wild={i,L:[],gust:null,gt:5+R()*3,mt:4,sweep:null,told:0};
 if(world.pollen){world.pollen.o.material.color.set(wildAir[i]);world.pollen.o.material.size=[.052,.06,.05,.07,.075,.05,.1,.085,.06,.07][i];world.fall=[6,7].includes(i)}
 for(let q of l.plan.wild||[])W.L.push(makeWild(q.k,q.x,q.z,q.r,R,{yaw:q.yaw}))}
/* laid out with the stage, so grass and stones make room for it */
function planWild(pl,stage){let i=stage.i,R=seed((stage.sd??stage.id)*53+17),{w,l:L}=pl,boss=stage.boss,W=pl.wild=[],stream=[1,2,4].includes(stage.type);
 let spot=(rad,o={})=>{for(let k=0;k<90;k++){let x=(R()*2-1)*(w-rad-.6),z=(R()*2-1)*(L-rad-1.2);if(z>L-6.2&&abs(x)<4.5||stream&&abs(z)<rad+1.7||boss&&HY(x,z+1.4)<2.4)continue;if(k<70&&nearWork(pl,x,z,rad)||pl.pits.some(q=>inBox(q,x,z,rad+.7))||pl.clear.some(q=>inBox(q,x,z,rad+(o.gap??.2)))||pl.bridge&&HY(pl.bridge.x-x,pl.bridge.z-z)<rad+3)continue;if(W.some(q=>dst(q,{x,z})<q.r+rad+(o.sep??1.1)))continue;return {x,z}}return null},
 put=(k,rad,o={})=>{let q=o.at||spot(rad,o);if(q)W.push({k,x:q.x,z:q.z,r:rad,yaw:o.yaw||0})},n=boss?.55:L/19,many=(c,f)=>{for(let j=0;j<Math.round(c*n);j++)f(j)};
 /* a way up to the high ledges for bodies without wings */
 let lift=i===3?'updraft':i===0?'spring':null;if(lift)for(let q of pl.pieces)if(q.k==='perch'||q.k==='garden'&&i===0){let at={x:q.x+(q.k==='garden'?-1.2:0),z:q.z+(q.k==='garden'?4.6:2.7)};if(at.z<L-1&&!pl.clear.some(s=>s.q!==q&&inBox(s,at.x,at.z,.6))&&!pl.pits.some(s=>inBox(s,at.x,at.z,1.2))&&!(stream&&abs(at.z)<2.4))put(lift,.85,{at})}
 if(i===0)many(3,()=>put('spring',.85));
 if(i===1)many(7,()=>put('thorn',1.05+R()*.35));
 if(i===2)many(5,()=>put('pool',1.6+R()*.8));
 if(i===3)many(3,()=>put('updraft',.95));
 if(i===4){many(4,()=>put('lava',1.1+R()*.55));many(4,()=>put('vent',.95))}
 if(i===5){many(3,j=>put('belt',2.1,{yaw:[0,PI/2,PI,-PI/2][Math.floor(R()*4)]}));many(4,()=>put('press',1.05))}
 if(i===6){many(6,()=>put('rocket',.42,{sep:1.6}));many(2,()=>put('carousel',2.1))}
 if(i===7)many(6,()=>put('ice',1.5+R()*.8));
 if(i===8)many(6,()=>put('tile',1.35,{gap:.7}));
 if(i===9)many(4,()=>put('ink',.95));return pl}
function makeWild(k,x,z,rad,R,o={}){let b=world.b,h={k,x,z,r:rad,t:R()*4,ph:R()*6,yaw:o.yaw||0,life:o.life||0},g=h.g=grp(sc,x,0,z),disc=(c,r0,y,op=1,sides=26)=>{let m=mesh(g,new T.CircleGeometry(r0,sides),flat(c,op),0,y,0);m.rotation.x=-PI/2;return m},blob=(c,s,y,op=1,lq=-1)=>{if(lq>=0){let m=mesh(g,poolGeo(a=>rad*s*(.86+.14*sin(a*3+h.ph)+.07*cos(a*5+h.ph))),liquidMat(c,lq),0,y,0);return m}let pts=[];for(let i=0;i<18;i++){let a=i/18*TAU,q=rad*s*(.86+.14*sin(a*3+h.ph)+.07*cos(a*5+h.ph));pts.push(new T.Vector2(cos(a)*q,sin(a)*q))}let m=mesh(g,new T.ShapeGeometry(new T.Shape().setFromPoints(pts)),flat(c,op),0,y,0);m.rotation.x=-PI/2;return m},stones=(n,c)=>{let q=grp(null);for(let i=0;i<n;i++){let a=i/n*TAU+R()*.2,s=.1+R()*.1;boulder(q,x+cos(a)*rad*1.02,z+sin(a)*rad*1.02,s*1.25,R,-.03,i%3?c:C(c).multiplyScalar(.8).getHex())}h.stone=bake(q)};
 if(k==='spring'){h.a=grp(g);obj(g,unitCylinder,'#3f9a55',0,.1,0,.09,.2,.09);for(let i=0;i<7;i++){let a=i*TAU/7,m=obj(h.a,unitSphere,i%2?'#ff8fb0':'#ffb3c8',cos(a)*.48,.24,sin(a)*.48,.36,.1,.24,true);m.rotation.y=-a}obj(h.a,unitSphere,'#ffd84f',0,.3,0,.36,.16,.36,true);for(let i=0;i<4;i++){let a=i*PI/2+.4,m=obj(g,unitGem,'#58b45f',cos(a)*.7,.05,sin(a)*.7,.36,.05,.17);m.rotation.y=-a}}
 if(k==='thorn'){blob(b[1],1,.024,.55);let q=grp(null);for(let i=0;i<9;i++){let a=i*2.4,d=rad*.75*Math.sqrt((i+.5)/9),px=x+cos(a)*d,pz=z+sin(a)*d;for(let j=0;j<3;j++)block(q,unitCone,j?'#7b4b63':'#5d3650',px+(R()-.5)*.3,.18+j*.09,pz+(R()-.5)*.3,.07,.46,.07,(R()-.5)*1.6,(R()-.5)*1.6);if(i%3===0)block(q,unitGem,'#ff7f9d',px,.42,pz,.09)}h.stone=bake(q);let o={prop:1,kind:'thorn',pad:1,x,z,y:0,hp:3,scale:rad*.8,g:grp(sc),R:0,wild:(o,d,el)=>{o.hp-=el===0?9:1;for(let i=0;i<3;i++)spark(x+rnd(1)-.5,.3,z+rnd(1)-.5,el===0?'#ff8a2b':'#7b4b63',1);if(o.hp<=0)dropWild(h)}};run.land.props.push(o);h.prop=o}
 if(k==='pool'){blob(look().g[2],1.12,.018);blob(look().w[1],1.0,.028,1,0);h.a=disc('#c9fbff',.42,.036,.55,20);h.a.position.x=rad*.3;stones(11,b[7]);for(let i=0;i<3;i++){let m=disc('#4cb36b',.22+R()*.1,.04,1,12);m.position.set((R()-.5)*rad*1.1,.04,(R()-.5)*rad*1.1)}}
 if(k==='updraft'){disc('#ffffff',rad,.024,.28);h.w=[];for(let i=0;i<4;i++){let m=mesh(g,new T.TorusGeometry(rad*(.55+.1*i),.035,5,26),flat('#ffffff',.8));m.rotation.x=PI/2;h.w.push(m)}stones(7,b[7])}
 if(k==='lava'){blob('#5b2230',1.12,.02);h.a=blob('#ff6a21',1,.028,1,1);h.b=blob('#ffc13d',.10,.02);stones(13,'#6b3846')}
 if(k==='vent'){let q=grp(null);block(q,unitCone,'#6b3846',x,.14,z,rad*.95,.42,rad*.95);h.stone=bake(q);h.a=obj(g,unitCylinder,flat('#ff7a2b'),0,.33,0,.36,.06,.36);h.ring=ring(x,z,1.45,'#ff4537',0,.1,.1);h.jet=obj(g,unitCone,flat('#ffb13d',.85),0,1.5,0,.62,3,.62);h.jet.rotation.z=PI;h.jet.visible=false}
 if(k==='belt'){g.rotation.y=h.yaw;h.w=1.05;h.d=2.6;obj(g,unitBox,'#3f4d55',0,.02,0,2.3,.06,5.4);for(let e of [-1,1])obj(g,unitBox,'#f8cf66',e*1.14,.05,0,.1,.12,5.4);h.a=[];for(let i=0;i<6;i++){let q=grp(g,0,.06,0);for(let e of [-1,1]){let m=obj(q,unitBox,flat('#9fd3cf'),e*.26,0,0,.62,.012,.13);m.rotation.y=e*.7}h.a.push(q)}h.r=2.6}
 if(k==='press'){disc('#4b4238',rad*1.06,.024);disc('#8a7a58',rad*.92,.03);h.ring=ring(x,z,rad*1.05,'#ff4537',0,.09,.1);h.a=grp(g,0,3.4,0);obj(h.a,unitCylinder,'#d8a14a',0,0,0,rad*.9,.62,rad*.9,true);obj(h.a,unitCylinder,'#4e6f70',0,-.34,0,rad*.96,.12,rad*.96,true);obj(h.a,unitCylinder,'#8b949c',0,2.3,0,.17,4,.17)}
 if(k==='rocket'){let o={prop:1,kind:'rocket',x,z,y:0,hp:1,scale:.8,g,R:0,wild:o=>lightRocket(h,o)};obj(g,unitCylinder,'#7058c9',0,.45,0,.3,.8,.3,true);obj(g,unitCylinder,'#fff4a9',0,.3,0,.31,.1,.31);obj(g,unitCylinder,'#fff4a9',0,.6,0,.31,.1,.31);obj(g,unitCone,'#f0648a',0,1.06,0,.35,.42,.35,true);h.a=obj(g,unitGem,flat('#ffdf6a'),.22,.08,.22,.07,.16,.07);o.solid={x,z,w:.3,d:.3,h:.9};run.land.solids.push(o.solid);run.land.props.push(o);h.prop=o}
 if(k==='carousel'){h.a=grp(g);let m=obj(h.a,unitCylinder,'#fff1f5',0,.03,0,rad,.06,rad);for(let i=0;i<8;i++){let q=grp(h.a);q.rotation.y=i*TAU/8;if(i%2){let s=mesh(q,new T.CircleGeometry(rad*.97,8,0,TAU/8),flat('#f0a3bd'),0,.066,0);s.rotation.x=-PI/2}obj(q,unitSphere,'#ffd04a',rad*.93,.09,0,.09)}obj(h.a,unitCylinder,'#7058c9',0,.09,0,.36,.08,.36)}
 if(k==='ice'){blob('#a9dcf6',1.02,.028,1,3);}
 if(k==='tile'){h.w=h.d=rad;let S=rad*2;h.void=mesh(g,new T.PlaneGeometry(S,S),flat('#15183a'),0,.026,0);h.void.rotation.x=-PI/2;obj(g,unitBox,flat('#4a4b8e'),0,.028,-rad+.24,S,.004,.48);obj(g,unitBox,flat('#30316a'),0,.028,-rad+.6,S,.004,.24);h.a=grp(g,0,.03,0);let top=mesh(h.a,new T.PlaneGeometry(S,S),flat('#cfd0f2',.96));top.rotation.x=-PI/2;for(let i=0;i<4;i++){let e=i%2?1:-1,m=obj(h.a,unitBox,flat('#4a4b8e'),i<2?e*rad:0,.012,i<2?0:e*rad,i<2?.06:S,.01,i<2?S:.06)}for(let i=1;i<4;i++){obj(h.a,unitBox,flat('#9a9bd6'),-rad+i*S/4,.008,0,.02,.006,S);obj(h.a,unitBox,flat('#9a9bd6'),0,.008,-rad+i*S/4,S,.006,.02)}h.t=R()*6;h.pit={x,z,w:rad,d:rad,tile:1}}
 if(k==='ink'){blob('#17364a',1.05,.022);h.a=blob('#1d5f86',.96,.03,1,2);stones(9,'#f8e7c5')}
 if(k==='ember'){h.a=blob('#ff7a2b',1,.03,.9);h.b=blob('#ffd04a',.55,.037,.9)}
 return h}
function dropWild(h){let W=run.wild;if(!W||h.gone)return;h.gone=true;if(h.pit)run.land.pits=run.land.pits.filter(q=>q!==h.pit);dispose(h.g);if(h.stone){dispose(h.stone);world.shadeOld=1}if(h.ring)dispose(h.ring);if(h.prop){h.prop.hp=0;run.land.solids=run.land.solids.filter(s=>s!==h.prop.solid)}}
function wildTemp(k,x,z,rad,life){let W=run.wild;if(!W)return;if(k==='ember'){let e=W.L.filter(h=>h.k==='ember');if(e.length>14)dropWild(e[0])}else if(W.L.filter(h=>h.life).length>18)return;W.L.push(makeWild(k,x,z,rad,Math.random,{life}))}
function lightRocket(h,o){let r=run;o.hp=0;r.land.solids=r.land.solids.filter(s=>s!==o.solid);sfx('launch');let {x,z}=h,m=ring(x,z,2.7,'#ff4537',.85,.1,.1);floatAt(h,'Fsss…','#ffe48a',1.6,15);h.fuse=.95;r.steps.push({t:.95,do:()=>{dispose(m);dropWild(h);for(let [c,s] of [['#ff9dbb',2.8],['#ffe48a',2],['#9fd3ff',1.3]])burst(x,z,c,s,.5);for(let i=0;i<5;i++)spark(x,.8,z,one(['#ff9dbb','#ffe48a','#9fd3ff','#afdc71']),3);sfx('boom');r.camShake=max(r.camShake,.2);for(let q of everyone())if(dst(q,{x,z})<2.7){if(q===r.p||q===r.ally)wildHurt(q,.09);else hurtEnemy(q,r.s.power*2.6,.7,false,true,true)}for(let k of r.wild.L)if(k.k==='rocket'&&!k.gone&&!k.fuse&&dst(k,h)<3.2)lightRocket(k,k.prop)}})}

/* ---------- elements meet the ground ---------- */
function wildEl(x,z,el){let W=run?.wild;if(!W)return;for(let h of [...W.L]){if(h.gone||HY(h.x-x,h.z-z)>h.r+1.5)continue;
 if(el===0&&h.k==='thorn'){burst(h.x,h.z,'#ff8a2b',h.r*1.2,.5);dropWild(h)}if(el===0&&h.k==='ice'){burst(h.x,h.z,'#ffffff',h.r*1.2,.5);dropWild(h)}
 if((el===1||el===3)&&(h.k==='lava'||h.k==='ember')){if(h.k==='ember')dropWild(h);else if(!(h.cool>0)){h.cool=9;burst(h.x,h.z,'#ffffff',h.r*1.3,.5);floatAt(h,'Cooled','#e9f3ff',1.2,15)}}
 if(el===4&&h.k==='pool')shockPool(h,run.s.magic*.55)}}
function shockPool(h,d,but=null){let r=run;if(r.shocked>r.time)return;r.shocked=r.time+.3;let l=r.enemies.filter(e=>!e.prop&&!e.limb&&e!==but&&onFloor(e)&&dst(e,h)<h.r*1.02);burst(h.x,h.z,'#ffe95e',h.r,.35);for(let e of l){arcLine(V(h.x,.1,h.z),V(e.x,.8,e.z),'#ffe95e',.04);hurtEnemy(e,d,.4,false,true,true);if(!e.boss)e.stun=max(e.stun,.4)}if(l.length)sfx('zap')}
function wildShock(e,d,spell,dot){let r=run,W=r.wild;if(!W||W.i!==2||!spell||dot)return;let el=elNow>=0?elNow:r.act?.q.A.mp?r.act.q.el:r.h.aff;if(el!==4)return;let h=W.L.find(h=>h.k==='pool'&&dst(e,h)<h.r&&onFloor(e));if(h)shockPool(h,d*.6,e)}

/* ---------- each frame ---------- */
function wildPush(q,dt){let W=run.wild,x=0,z=0,fl=onFloor(q);if(!W)return [0,0];let me=q===run.p,k=me?run.keys:q.keys;
 for(let h of W.L){if(h.gone)continue;if(h.k==='belt'&&fl){let a=q.x-h.x,c=q.z-h.z,u=a*cos(h.yaw)-c*sin(h.yaw),v=a*sin(h.yaw)+c*cos(h.yaw);if(abs(u)<1.15&&abs(v)<2.75){x+=sin(h.yaw)*2.9*dt;z+=cos(h.yaw)*2.9*dt}}
  if(h.k==='carousel'&&fl){let a=q.x-h.x,c=q.z-h.z,d=HY(a,c);if(d<h.r&&d>.1){x+=c*1.5*dt;z-=a*1.5*dt}}}
 if(W.gust?.on){let f=(me&&run.guarding?0:k?.heavy?.35:1)*(isLow(q)?1:1.45)*(q.boss?.2:1)*(native(q)?.25:1);x+=W.gust.d*3.1*f*dt}return [x,z]}
const slowOn=q=>{let W=run?.wild;if(!W||!onFloor(q))return 1;for(let h of W.L)if(!h.gone&&(h.k==='thorn'||h.k==='pool')&&dst(q,h)<h.r*.95){if(native(q)||q===run.p&&h.k==='pool'&&(run.p.m.mo?.snake||run.p.m.mo?.tents?.length))return 1;return h.k==='thorn'?.55:.78}return 1};
function wildPlayer(dt){let r=run,W=r.wild,l=r.land;if(!l)return;shovesRun(dt);if(!W||r.climb||r.fall||r.team)return;let p=r.p,vx=(p.x-l.was[0])/dt,vz=(p.z-l.was[1])/dt,ice=onFloor(p)&&!r.dash&&!r.dive&&W.L.some(h=>h.k==='ice'&&!h.gone&&dst(p,h)<h.r*.96);
 if(p.wet>0){p.wet-=dt}let s=r.dash||r.dive?1:slowOn(p)*(p.wet>0?.62:1);if(s<1){vx*=s;vz*=s;p.x=l.was[0]+vx*dt;p.z=l.was[1]+vz*dt}
 if(ice){let k=1-Math.exp(-dt*(r.keys.heavy?3.4:1.5));W.vx=mix(W.vx||0,vx*1.12,k);W.vz=mix(W.vz||0,vz*1.12,k);p.x=l.was[0]+W.vx*dt;p.z=l.was[1]+W.vz*dt}else{W.vx=clamp(vx,-9,9);W.vz=clamp(vz,-9,9)}
 let [x,z]=wildPush(p,dt);p.x=clamp(p.x+x,-world.w,world.w);p.z=clamp(p.z+z,-world.l,world.l)}
function wildFoes(dt){let r=run,W=r.wild;if(!W)return;for(let e of r.enemies){if(e.limb||e.prop)continue;let [x,z]=wildPush(e,dt);e.x=clamp(e.x+x,-world.w,world.w);e.z=clamp(e.z+z,-world.l,world.l);let s=slowOn(e);if(s<1)e.slow=max(e.slow||0,.06);if(!e.jug&&(e.toss>0||e.tossv>0)){e.tossv-=dt*15;e.toss=max(0,(e.toss||0)+e.tossv*dt);if(e.toss<=0){e.tossv=0;burst(e.x,e.z,'#fff2d0',1,.25);if(!e.boss)wildHurt(e,.07,.35)}}}
 let a=allyFoot();if(a&&!a.hop){let ox=a.x,oz=a.z,[x,z]=wildPush(a,dt);if(x||z){a.x+=x;a.z+=z;walkLand(a,ox,oz,a.jy||0)}}}
function lob(q,v){let r=run;if(q===r.p){q.jy=max(q.jy||0,.03);q.jv=v;r.act=null}else if(q===r.ally){if(!q.hop)q.hop={t:0,T:.8,x0:q.x,z0:q.z,y0:0,x1:q.x,z1:q.z,y1:0,up:1.9}}else if(!q.boss){q.toss=max(q.toss||0,.06);q.tossv=v*.95;q.stun=max(q.stun,.7);if(q.wait){q.wait=0;clearWarn(q)}}}
function wildMark(x,z,rad,wind,style,f){let r=run;if(!r.wild)return;let g=grp(sc,x,0,z),a=mesh(g,new T.CircleGeometry(rad,34),flat('#ff3126',.2),0,.1,0);a.rotation.x=-PI/2;let e=mesh(g,new T.RingGeometry(rad-.07,rad,36),flat('#df1f27',.9),0,.11,0);e.rotation.x=-PI/2;let mk={t:wind};zoneOn(g,{rad},()=>1-mk.q.t/mk.q.T);let c={ice:'#9fe3ff',fire:'#ff8a2b',brass:'#d8a14a',ink:'#22365a',star:'#ff9dbb',water:'#6fdcee',root:'#7a4e35'}[style],o=obj(g,style==='root'?unitCone:style==='brass'?unitCylinder:unitCone,c,0,9,0,.34,style==='brass'?.5:1.1,.34,true);if(style!=='root')o.rotation.x=PI;mk.q={g,o,x,z,rad,t:wind,T:wind,style,f,c};(r.wild.marks??=[]).push(mk.q)}

function wildRun(dt){let r=run,W=r.wild,p=r.p;if(!W)return;let all=everyone(),T0=r.time;
 for(let h of W.L){if(h.gone)continue;h.t+=dt;if(h.life){h.life-=dt;if(h.life<.4)h.g.scale.setScalar(max(.01,h.life/.4));if(h.life<=0){dropWild(h);continue}}
  let k=h.k,near=dst(h,p)<17;if(!near&&k!=='tile')continue;
  if(k==='spring'||k==='updraft'){if(h.a){h.sq=(h.sq||0)*Math.exp(-dt*7);h.a.scale.set(1+h.sq*.5,1-h.sq,1+h.sq*.5);h.a.rotation.y=sin(T0+h.ph)*.2}if(h.w)h.w.forEach((m,i)=>{let f=(T0*.7+i/4)%1;m.position.y=f*2.7+.1;m.material.opacity=.75*(1-f);m.scale.setScalar(.7+.5*f)});
   h.cd=max(0,(h.cd||0)-dt);for(let q of all)if(onFloor(q)&&dst(q,h)<h.r&&!(q===p&&(r.flying||r.team))&&(q.sprung||0)<T0&&!native(q)){q.sprung=T0+(q===r.ally?3:.5);let heavy=q===p&&r.keys.heavy;lob(q,k==='updraft'?(heavy?8:8.9):8.4);h.sq=.6;burst(h.x,h.z,k==='updraft'?'#ffffff':'#ffd0de',1.3,.3);sfx(k==='updraft'?'flap':'boing',h.x)}}
  if(k==='pool'){h.a.scale.setScalar(.7+.5*((T0*.5+h.ph)%1));h.a.material.opacity=.5*(1-(T0*.5+h.ph)%1)}
  if(k==='thorn')for(let q of all)if(onFloor(q)&&dst(q,h)<h.r*.95&&!native(q)&&(q.pricked||0)<T0){q.pricked=T0+.9;wildHurt(q,.035);spark(q.x,.3,q.z,'#ff7f9d',2)}
  if(k==='lava'||k==='ember'){if(h.cool>0){h.cool-=dt;h.a.material.color.set('#55484f');h.b.material.color.set('#6d5e64')}else{h.a.material.color.set('#ff6a21');h.b.material.color.set('#ffc13d');h.b.scale.setScalar(1+.12*sin(T0*2.3+h.ph));if(k==='lava'&&near&&r.R()<dt*1.2)spark(h.x+rnd(h.r)-h.r/2,.1,h.z+rnd(h.r)-h.r/2,'#ffb13d',1);for(let q of all)if(onFloor(q)&&dst(q,h)<h.r*.86&&!native(q)&&(q.burnt||0)<T0){q.burnt=T0+.75;sfx('burn',q.x);wildHurt(q,(k==='lava'?.075:.045)*(q===p&&r.h.aff===0?.4:1));spark(q.x,.4,q.z,'#ff8a2b',3)}}}
  if(k==='vent'){let c=h.t%4.8,warn=c>2.6&&c<3.7,on=c>=3.7&&c<4.4;h.ring.material.opacity=warn?.35+.55*(c-2.6)/1.1:on?.9:0;h.a.material.color.set(warn||on?'#ffe08a':'#b34a24');h.a.position.y=.33+(warn?.03*sin(T0*50):0);h.jet.visible=on;if(on){h.jet.scale.set(.62+.1*sin(T0*40),2.6+.4*sin(T0*33),.62);if(!h.hit){h.hit=1;sfx('boom');for(let q of all)if(isLow(q)&&dst(q,h)<1.45){wildHurt(q,.08,.6);lob(q,7.2)}}}else h.hit=0}
  if(k==='belt')h.a.forEach((q,i)=>{q.position.z=((T0*2.9+i*.9)%5.4)-2.7});
  if(k==='press'){let c=h.t%4.4,warn=c>2.1&&c<3.25,down=c>=3.25&&c<3.95;h.ring.material.opacity=warn?.3+.6*(c-2.1)/1.15:down?.9:0;h.a.visible=down||c>=3.95&&c<4.1||h.z-p.z<1.1;h.a.position.y=down?max(.4,3.4-(c-3.25)*38):c>=3.95?mix(.4,3.4,(c-3.95)/.45):3.4+(warn?.05*sin(T0*60):0);if(down&&c>3.33&&!h.hit){h.hit=1;burst(h.x,h.z,'#ffe0a0',1.9,.35);sfx('thud',h.x);sfx('metal',h.x);if(near)r.camShake=max(r.camShake,.14);for(let q of all)if((q!==p||(q.jy||0)<2)&&dst(q,h)<h.r*1.08)wildHurt(q,q===p||q===r.ally?.1:.3,1)}if(!down)h.hit=0}
  if(k==='rocket'){let q=.8+.4*sin(T0*8+h.ph)+(h.fuse?1.6:0);h.a.scale.set(.08*q,.17*q,.08*q)}if(k==='carousel')h.a.rotation.y+=dt*1.5;
  if(k==='tile'){let c=h.t%7,warn=c>4&&c<5.3,off=c>=5.3;h.a.visible=!off;h.a.position.y=.03+(warn?.02*sin(T0*45):0);h.a.traverse(m=>{if(m.isMesh&&m.geometry.type==='PlaneGeometry'){m.material.opacity=warn?.96-.6*(c-4)/1.3:.96;m.material.color.set(warn?'#ffd0d8':'#cfd0f2')}});if(off&&!h.off){h.off=1;run.land.pits.push(h.pit);sfx('swing');for(let e of r.enemies)if(!e.prop&&!e.boss&&onFloor(e)&&!native(e)&&inBox(h.pit,e.x,e.z,-.15)){floatAt(e,'Erased!','#ffd0d8',1.8,17);hurtEnemy(e,e.hp+1,0,false,true,true)}}if(!off&&h.off){h.off=0;run.land.pits=run.land.pits.filter(q=>q!==h.pit)}}
  if(k==='ink'){h.a.scale.setScalar(1+.05*sin(T0*2+h.ph));if(onFloor(p)&&dst(p,h)<h.r&&p.mp<r.s.mp){p.mp=min(r.s.mp,p.mp+dt*13);if((h.sp=(h.sp||0)-dt)<=0){h.sp=.4;spark(p.x,.3,p.z,'#7fc7f2',2)}}}}
 W.L=W.L.filter(h=>!h.gone);
 for(let m of W.marks||[]){m.t-=dt;let f=1-m.t/m.T;m.g.children[0].material.opacity=.15+.3*f;m.o.position.y=m.style==='root'?-1+max(0,f-.9)*18:mix(9,.6,f*f*f);if(m.t<=0){dispose(m.g);m.done=1;burst(m.x,m.z,m.c,m.rad*1.15,.36);spark(m.x,.4,m.z,m.c,5);sfx(m.style==='ice'?'ice':m.style==='water'?'splash':m.style==='fire'?'burn':'thud',m.x);for(let q of all)if((q!==p||(q.jy||0)<1.2)&&dst(q,m)<m.rad)wildHurt(q,m.f*(q===p||q===r.ally?1:1.6),.4)}}W.marks=(W.marks||[]).filter(m=>!m.done);
 for(let g of W.waves||[]){g.r+=dt*6.4;g.m.scale.setScalar(g.r);g.m.material.opacity=min(.9,(9.5-g.r)*.4);for(let q of [p,r.ally])if(q&&!g.seen.has(q)&&abs(dst(q,g)-g.r)<.4&&onFloor(q)&&(q!==r.ally||allyFoot())){g.seen.add(q);if(q===r.ally&&r.R()<.6)continue;wildHurt(q,.1);shove(q,az(g,q),1.4)}if(g.r>9.4){dispose(g.m);g.done=1}}W.waves=(W.waves||[]).filter(g=>!g.done);
 if(r.training||r.ending)return;let calmNow=r.time<4;
 if(W.i===3||W.gust){W.gt-=dt;if(!W.gust&&W.gt<=0&&!calmNow){W.gust={d:r.R()<.5?-1:1,t:0};sfx('gust');if(W.told<2){W.told++;hint(r.keys.heavy?'A gust is coming. You are heavy enough to push through.':'A gust is coming. Hold Guard to brace.',2.6)}sfx('flap')}
  if(W.gust){let g=W.gust;g.t+=dt;g.on=g.t>1.1&&g.t<2.9;if(r.R()<dt*(g.on?34:12)){let m=obj(sc,unitBox,flat('#ffffff',.7),p.x-g.d*(5+rnd(4)),.3+rnd(2.2),p.z+rnd(14)-7,1.1+rnd(1.3),.03,.03);(W.streaks??=[]).push({m,v:g.d*(g.on?19:9),t:.8})}if(g.t>2.9){W.gust=null;W.gt=6.5+r.R()*3.5}}}
 for(let s of W.streaks||[]){s.t-=dt;s.m.position.x+=s.v*dt;s.m.material.opacity=min(.7,s.t*2);if(s.t<=0)dispose(s.m)}W.streaks=(W.streaks||[]).filter(s=>s.t>0);
 if(W.i===7){W.mt-=dt;if(W.mt<=0&&!calmNow){W.mt=3.4+r.R()*2.2;let v=moveInput();wildMark(p.x+v.x*1.6+(r.R()-.5)*2,p.z+v.z*1.6+(r.R()-.5)*2,1.15,1.25,'ice',.07)}}
 if(W.i===9||W.sweep){W.mt-=dt;if(!W.sweep&&W.mt<=0&&!calmNow)startSweep()}
 if(W.sweep){let s=W.sweep;s.t+=dt;if(s.t<1.2)s.warn.material.opacity=.25+.5*s.t/1.2;else{if(s.warn){dispose(s.warn);s.warn=null;sfx('saw')}s.at+=dt*5.4;s.g.position[s.ax]=s.o+s.d*s.at;s.g.position.y=.02+.03*sin(T0*30);if(r.R()<dt*20)spark(s.ax==='z'?s.c+rnd(10)-5:s.g.position.x,.2,s.ax==='z'?s.g.position.z:s.c+rnd(10)-5,'#ffd0d8',1);
   for(let q of all){let u=s.ax==='z'?q.z:q.x,v=s.ax==='z'?q.x:q.z,ft=(q.base||0)+(q.jy||0)+(q===p?p.air*1.65:0)+(q.up||0)+(q.toss||0);if(!s.seen.has(q)&&abs(u-s.g.position[s.ax])<.55&&abs(v-s.c)<5.9&&ft<.62){s.seen.add(q);if(native(q))continue;wildHurt(q,.09,.5);shove(q,s.ax==='z'?(s.d>0?0:PI):(s.d>0?PI/2:-PI/2),1.8)}}
   if(s.at>15){dispose(s.g);W.sweep=null;W.mt=8+r.R()*4}}}
 /* say what the ground does the first time it matters */
 if((r.hint||0)<=0&&!W.said&&r.time>3&&(W.i===3||W.i===7||W.i===9||W.L.some(h=>dst(h,p)<4.5))){W.said=1;hint(wildInfo[W.i].say,4.6)}
 else if((r.hint||0)<=0&&r.time>5){let e=r.enemies.find(e=>e.cr&&e.alert&&dst(e,p)<6.5&&!metNow.has(e.cr)&&!(db.met?.[e.cr]>0));if(e){metNow.add(e.cr);hint(critters[e.cr].n+'. '+critters[e.cr].say,4)}}}
const metNow=new Set;
function startSweep(){let r=run,W=r.wild,p=r.p,ax=r.R()<.5?'z':'x',d=r.R()<.5?1:-1,c=ax==='z'?p.x:p.z,o=(ax==='z'?p.z:p.x)-d*7.5,g=grp(sc,ax==='z'?c:o,0,ax==='z'?o:c);if(ax==='x')g.rotation.y=PI/2;obj(g,unitBox,'#ff9aa6',0,.28,0,11.4,.5,.8,true);obj(g,unitBox,'#4d7bd1',0,.28,0,3.4,.54,.86,true);obj(g,unitBox,'#fffaf0',-1.8,.28,0,.14,.56,.88);obj(g,unitBox,'#fffaf0',1.8,.28,0,.14,.56,.88);let w=mesh(sc,new T.PlaneGeometry(ax==='z'?11.4:15,ax==='z'?15:11.4),flat('#ff4537',.3),ax==='z'?c:p.x,.09,ax==='z'?p.z:c);w.rotation.x=-PI/2;w.material.opacity=.2;W.sweep={ax,d,c,o,g,at:0,t:0,warn:w,seen:new Set};if(W.told<2){W.told++;hint('The eraser is coming. Jump over it.',2.4)}}

/* guardians call on their land */
function surge(o){let r=run,W=r.wild,p=foeAim(o),i=r.stage.i;o.n++;o.cd=1.9;o.hit=.4;sfx('rev');if(!W)return false;floatAt(o,lands[i][2]&&r.stage.j===5?lands[i][2]+' calls the '+['meadow','wood','water','wind','fire','machine','carnival','frost','blank','edge'][i]:'The land answers','#ffe48a',3.2,17);
 let around=(n,s,f,rad=1.35)=>{for(let j=0;j<n;j++){let a=j*TAU/n+r.R(),d=j?1.6+r.R()*2.2:0,q=freeSpot(clamp(p.x+cos(a)*d,-world.w+1,world.w-1),clamp(p.z+sin(a)*d,-world.l+1,world.l-1),.1);wildMark(q.x,q.z,rad,1.15+j*.22,s,f)}};
 if(i===0||i===5&&o.phase){let m=mesh(sc,new T.RingGeometry(.95,1.03,60),flat('#ffd04a',.9),o.x,.1,o.z);m.material.side=T.DoubleSide;m.rotation.x=-PI/2;(W.waves??=[]).push({m,x:o.x,z:o.z,r:1,seen:new Set});if(W.told<2){W.told++;hint('Jump over the ring.',2)}}
 else if(i===3){W.gust={d:r.R()<.5?-1:1,t:0}}else if(i===9)W.sweep||startSweep();
 else if(i===8){around(3,'ink',.08)}
 else around(o.phase?5:4,['','root','water','','fire','brass','star','ice'][i],.08);return true}

/* ---------- a book of who you have met ---------- */
function cleanMet(d){if(!d||d.met===undefined)return;let o={};if(d.met&&typeof d.met==='object'&&!Array.isArray(d.met))for(let k in critters)if(Number.isInteger(d.met[k])&&d.met[k]>0)o[k]=min(d.met[k],99999);d.met=o}
function meetCritter(o){let m=db.met??={};m[o.cr]=(m[o.cr]||0)+1}
const metList=()=>{let l=Object.keys(critters).filter(k=>db.met?.[k]);return l.length?`<div><h3>Creatures met · ${l.length} / ${Object.keys(critters).length}</h3><p>${l.map(k=>`<b>${critters[k].n}</b> ${critters[k].say}`).join('<br>')}</p></div>`:''};

