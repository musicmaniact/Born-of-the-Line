/* ================================================================
   THE BAND, AWAKE · a song is written once but never played the same way
   twice in a row: four arrangements, other instruments on the tune, a second
   voice, drum fills, and a rest now and then while you only walk around
   ================================================================ */
const altOf={flute:['clar','nylon'],mbox:['celesta','harp'],bell:['glass','mbox'],clar:['flute','fiddle'],fiddle:['clar','brass'],brass:['fiddle','reed'],celesta:['mbox','harp'],toy:['marimba','reed'],reed:['fiddle','clar'],lead:['glass','reed'],choir:['strings','organ'],gtr:['lead','brass'],organ:['choir','clar'],strings:['choir','clar'],nylon:['harp','steel']};
const altLay=(P,l,k)=>{let n=altOf[l.i]?.[k];if(!n)return l;let c=P.al??=new Map,key=l.i+k+(l.x.o||0);if(!c.has(key))c.set(key,{...l,i:n,v:l.v*clamp((INST[l.i]?.lv||.5)/(INST[n]?.lv||.5),.6,1.5)*(INST[n]?.s?1:1.25)});return c.get(key)};
/* one bar of one part, the way this pass wants it */
function bandBar(P,l,sec,i,n,fn){let S=P.S,v=P.ps%4,fs=S.form.length,k=P.sec%fs,last=i===n-1,cat=l.t,lay=l,again=k>0&&S.form[k-1]===sec,calm=v===2&&k===0;
 if(cat==='mel'&&v){let a=altLay(P,l,v===2?1:v===1?0:again?0:9);lay=a}
 let R=j=>R7(P.ps*57+P.sec*13+i*5+j*3+l.v*40);
 barNotes(S,l,sec,i,(m,at,d,vel,j,M)=>{
  if(cat==='dr'){if(calm&&!['shake','brush','hat','tamb','sleigh','rim'].includes(l.i))return;if(calm)vel*=.8;if(last&&at>=.5&&fillOf(P,l))return;return fn(lay,m,at,d,vel,j,M)}
  if(cat==='bass'){if(calm&&at>0)return;if(calm)d=.9;return fn(lay,m,at,d,vel,j,M)}
  if(cat==='arp'){if(v===1){let q=at+d<=1?1-at-d:at;return fn(lay,m,q,d,vel,j,M)}if(v===3&&R(j)<.24)m+=12;if(calm&&j%2)return;return fn(lay,m,at,d,vel,j,M)}
  if(cat==='mel'){let L=lay;if(L!==l&&!bank[L.i+slotOf(L.i,m)]&&P.B===bus){order(L.i,m);L=l}
   /* the second time round a phrase is sung a little differently */
   if(v&&again&&d>=.25&&R(j)<.5){let up=R(j+9)<.6?1:-1,sc=S.sc,st=noteStep(S,sec,m,up);fn(L,m,at,d*.5,vel,j,M);fn(L,st,at+d*.5,d*.25,vel*.8,j,M);fn(L,m,at+d*.75,d*.25,vel*.86,j,M)}else fn(L,m,at,d,vel,j,M);
   if(v===3&&d>=.12)fn(L,noteStep(S,sec,m,-2),at,d,vel*.5,j,M);return}
  fn(lay,m,at,d,vel,j,M)});
 if(cat==='dr'&&last&&fillOf(P,l)){let F=[[.5,.625,.75,.875],[.5,.5625,.625,.75,.8125,.875],[.625,.75,.8125,.875,.9375],[.5,.75,.875,.9375]][(P.ps*3+P.sec)%4];F.forEach((at,j)=>fn(l,0,at,.06,.55+.45*at,j,8))}}
/* the one drum that plays the fill */
const fillOf=(P,l)=>{if(P.fl===undefined||P.flv!==P.lv){let c=P.S.L.filter(q=>q.t==='dr'&&q.l<=P.lv&&['snare','tom','taiko','bodh','wood','brush','skick','rim'].includes(q.i));P.fl=c.find(q=>q.i==='tom')||c.find(q=>q.i==='snare')||c.find(q=>q.i==='taiko')||c[0]||null;P.flv=P.lv}return P.fl===l};
/* n steps up or down inside the scale */
function noteStep(S,sec,m,n){let sc=sec==='B'&&S.scB||S.sc,f=q=>60+S.k+degOf(sc,q),b=1;for(let q=-20;q<24;q++)if(abs(f(q)-m)<abs(f(b)-m))b=q;return f(b+n)}
const roams=id=>regionSong.includes(id)||id==='home';
/* a pass is over: turn to the next arrangement, get its instruments ready, and sometimes let the birds have a moment */
function passDone(P){let a=P.ps;P.ps++;if(P.B!==bus)return;P.S.go={sec:0,ps:P.ps};let nx=(P.ps+1)%4;for(let l of P.S.L)if(l.t==='mel'&&altOf[l.i]){let n=altOf[l.i][nx===2?1:0];for(let sec of new Set(P.S.form))for(let i=0;i<P.S.ch[sec].length;i++)barNotes(P.S,l,sec,i,m=>{if(!bank[n+slotOf(n,m)])order(n,m)})}
 if(roams(P.id)&&P.lv===0&&P.ps%2===0){P.t+=7+5*R7(P.ps*3.1);P.rest=P.t}}
/* ---------- things that need saying only a few times ---------- */
function hintFew(k,t,sec=5,short=''){let d=db.told??={},n=d[k]||0;if(n>=3)return short?hint(short,min(3,sec)):0;d[k]=n+1;hint(t,sec)}
function cleanTold(d){if(!d||d.told===undefined)return;let o={};if(d.told&&typeof d.told==='object'&&!Array.isArray(d.told))for(let k of Object.keys(d.told).slice(0,260))if(/^[a-z0-9]{1,14}$/.test(k)&&Number.isInteger(d.told[k])&&d.told[k]>0&&d.told[k]<99)o[k]=d.told[k];d.told=o}
function noteUp(n){let S=[0,2,4,7,9,12,14,16,19,21,24],i=S[n%11>=0?n%11:0];pzNote(392*Math.pow(2,i/12),run.p.x,1,.16)}
/* ---------- the opening: this is what happened to the color ---------- */
plays.o_page={T:10.4,hush:0,quiet:[4.1,7.9],on(S){let p=run.p;for(let v of inkWave.value)v.set(0,0,0,0);inkWave.value[5].set(0,24,80,0);sky(1);S.z0=p.z;S.er=eraserArt(S.kit,3.2);S.er.visible=false;if(world.motes)world.motes.o.visible=true;
  let cs=crittersOf(0);for(let [x,z,i] of [[-2.6,p.z-2.4,0],[2.5,p.z-3.2,1],[-1.2,p.z-5.4,1],[3.6,p.z-6.4,0]]){let g=grp(sc,x,.03,z),k=cs[i],art=critterArt(g,k,0);art.g.scale.setScalar((critters[k].sc||1)*.8);shadow(g,.6,.7);S.L.push({g,art,x,z,cr:k,seed:x*3+z,scale:1,yaw:0,hp:1,max:1,cd:9,wait:0,stun:0,hurt:0,hit:0,up:0})}},
 go(S,t,dt){let r=run,p=r.p,H=S.hit,say=[[.5,'Somebody drew all of this. It was never quite finished.'],[4.0,'And then, one day, somebody began to rub it out.'],[7.9,'You are the newest line on the page.']];for(let [a,s] of say)if(H(a))stSay(S,s);
  let u=clamp((t-4.2)/3.1,0,1),z=mix(-20,S.z0+3,u),x=5.4*sin(u*TAU*2.4),g=S.er;if(H(.9)||H(2.4))stGlad();if(H(1.6))stHop(S,.5,.45);
  for(let [i,o] of S.L.entries())if(t<4.4){o.oy=.45*abs(sin(t*4+i*1.3));o.yaw=Math.atan2(p.x-o.x,p.z-o.z)+.5*sin(t*2+i)}else{let v=dt*(6.4+i*.7);o.yaw=(o.x<0?-.55:.55);o.x+=sin(o.yaw)*v;o.z+=cos(o.yaw)*v;o.v=1;o.oy=.5*abs(sin(t*9+i))}
  if(H(4.1)){foeVoice({gk:'first',x:0},'low',.4,1.1);r.camShake=.2}if(H(4.2)){g.visible=true;sfx('rev')}
  if(g.visible){g.position.set(x,2.0+.5*abs(sin(u*TAU*2.4)),z);g.rotation.set(-.28,.35*cos(u*TAU*2.4),.22*sin(u*TAU*2.4));if((S.q=(S.q||0)-dt)<0&&u<1){S.q=.24;sfx('erase',x);r.camShake=max(r.camShake,.13);for(let i=0;i<4;i++){let c=grp(S.kit),s=.1+rnd(.18),a=rnd(TAU),vv=2+rnd(3),X=x,Z0=z;obj(c,unitBox,i%2?'#ff8f9c':'#ffd3dc',0,0,0,s,s*.7,s);stBit(S,c,1.4,(c,q)=>{c.position.set(X+cos(a)*vv*q,max(.06,1+3*q-6*q*q),Z0+sin(a)*vv*q);c.rotation.set(q*6,q*5,a)})}}if(u>=1){g.position.y+=(t-7.3)*14;g.position.z+=(t-7.3)*10;if(t>8.2)g.visible=false}}
  inkWave.value[5].set(0,24,u<=0?80:max(0,24-z-1.5)*(1-S.u(7.0,7.5)),u>0&&u<1?1:0);sky(1-S.u(4.6,7.3));
  if(H(5.6))stGlad('ask',.4);if(H(6.7))stHop(S,.8,.5);p.yaw+=Math.atan2(sin((t<4.3?.25*sin(t*1.4):t<7.6?PI+(x-p.x)*.05:0)-p.yaw),cos((t<4.3?.25*sin(t*1.4):t<7.6?PI+(x-p.x)*.05:0)-p.yaw))*(1-Math.exp(-dt*7));p.m.root.rotation.y=p.yaw;if(H(8.4))stGlad('ask')},
 off(S){for(let v of inkWave.value)v.set(0,0,0,0);sky(0);if(world.motes)world.motes.o.visible=false;run.p.yaw=PI},
 cam:(S,t)=>{let z=S.z0;return t<4.0?{n:0,x:0,y:mix(1.4,2.3,S.u(0,3.8)),z:z-1,h:mix(4.8,8.2,S.u(.2,3.8)),w:mix(4.4,7,S.u(.2,3.8)),p:7,a:mix(-14,4,S.u(0,4)),k:9}:t<7.6?{n:1,x:0,y:3.6,z:z-3,h:11,w:9,p:10,a:0}:{n:2,x:0,y:1.7,z:z,h:mix(8,4.4,S.u(7.6,9.6)),w:mix(7,4,S.u(7.6,9.6)),p:9,a:0,k:9}}};
function openPage(){if(!stSeen('o_page')&&stOn('o_page',null)){$('goal')?.classList.add('off')}}

/* ---------- the ending: everyone you let go comes through the door ---------- */
function doorstop(){let f=fin,g=f.stop=eraserArt(sc,.34),q=f.D.d?extent(f.D.d):{a:-.6,w:1.2};g.position.set((q.a||-.6)+.34,3.6,-.5);g.rotation.y=1.1;f.stopT=0;sfx('swing')}
function guardsIn(){let f=fin,L=['copper','bramble','diver','kite','king','foreman','fold','folio'].filter((k,i)=>db.done.includes(i*6+5)||db.ending),P=[[-5.6,-2.3],[5.7,-2.4],[-4.2,-3.1],[4.3,-3.2],[-2.7,-3.7],[2.8,-3.8],[-7,-3.4],[7.1,-3.5]];f.gu=L.map((k,i)=>{let g=grp(sc,0,-9,-1.3),a=guardArt(g,k,false,i);a.g.scale.setScalar(.92);shadow(g,.7,.7);return {art:a,g,gk:k,x:0,z:-1.3,to:P[i],t:-2.6-i*.42,scale:.92,yaw:0,hp:1,max:1,cd:9,wait:0,stun:0,hurt:0,hit:0,up:0,open:0,phase:0,seed:i*2.3,alert:true,v:0,big:1}})}
function guardsRun(dt){let f=fin;if(f.stop&&f.stopT<1){f.stopT=min(1,f.stopT+dt*2.2);let u=f.stopT;f.stop.position.y=u<.6?mix(3.6,.18,(u/.6)**2):.18+.3*stHump(u,.6,1);if(u>=.6&&!f.sT){f.sT=1;sfx('thud');puff(f.stop.position.x,.2,-.4,'#ffd3dc',6)}}
 for(let e of f.gu||[]){let w=e.t;e.t+=dt;if(e.t<0)continue;let u=clamp(e.t/1.5,0,1),h=(u*3)%1;if(w<0){puff(0,.9,-.9,'#fff1a8',6);sfx('pop')}e.x=mix(0,e.to[0],u);e.z=mix(-1.3,e.to[1],u);e.yaw=u<1?Math.atan2(e.to[0],e.to[1]+1.3)*(1-u*.7):-e.x*.09;let y=u<1?.8*4*h*(1-h):.16*abs(sin(f.t*4.2+e.seed)),s=min(1,e.t*3);e.g.scale.setScalar(max(.001,s));e.g.position.set(e.x,.03+y,e.z);e.g.rotation.y=e.yaw;livePose(e,f.t+e.seed,0,0,0);let U=e.art.mat?.live;if(U)U.uEy.value.w=-.42}}
