/* ================================================================
   THEY HAVE SEEN IT NOW · foes scatter from your drawing. Rivals
   stare the first time, sidestep the second, and at the end of the
   road they draw it back at you in black ink
   ================================================================ */
const drawLines={
 wick:['What in the hedge is that?','I know that one. Sidestep!','Two can draw. Observe!'],
 jack:['That is no lantern trick.','Saw it coming in the dark.','A shadow of it will do.'],
 baron:['Good heavens, what is it?','Predictable. Quite predictable.','I commissioned a copy.'],
 gale:['Unstamped parcel! Incoming!','That route is closed now!','Duplicate order, coming up!'],
 cinder:['Who forged that?','Same trick? Not in my shop.','I can cast one of those too.'],
 winder:['That is not in the manual.','Pattern stored. Stepping aside.','Copying. Copying. Done.'],
 soot:['Now that is a grand entrance!','I know how that trick ends!','And now, my version!'],
 frost:['Brrr! Who let that out?','I kept a note in this pocket.','I had one of those somewhere.'],
 owl:['Loud. Very loud.','Chapter two. I read ahead.','Let me trace that.'],
 blank:['Did you make that?','I remember the shape of it.','If I draw yours, am I you?']};
/* a line of speech that follows whoever says it */
function sayOver(e,txt,T0=2){let r=run;for(let q of r.says||[])if(q.e===e)q.t=0;let d=document.createElement('div');d.className='rsay';d.textContent=txt;fx.append(d);(r.says??=[]).push({e,d,t:T0});foeVoice(e,'ask',.2,.32)}
const openNow=e=>e.open>0||e.stun>.2||e.reel>0||!!e.jug||e.fin===1;
/* decided once, when the lines start to glow: does this one know the drawing already? */
function drawSeen(){let r=run,q=r.sgn;q.R=new Map;if(q.show)return;for(let e of r.enemies){if(e.prop||e.limb||e.fake||e.hp<=0||!(e.gk||e.rival))continue;let k=e.gk,know=(e.drawn||0)>0||isChamp(k)&&!!db.saw?.[k]&&(db.rival?.[k]||0)>0;q.R.set(e,openNow(e)?'open':know?'dodge':'awe');e.sgGot=0}}
const drawBite=e=>{let v=run.sgn?.R?.get(e);return v==='open'?1.3:v==='dodge'?.45:1};
function drawRun(was,t){let r=run,q=r.sgn,A=q.A,hit=x=>was<x&&t>=x,c=q.L[0];if(q.show)return;
 if(hit(.06))for(let e of r.enemies)if(!e.prop&&!e.limb&&e.hp>0&&!e.gk&&!e.dummy&&dst(e,r.p)<12){e.yaw=az(e,r.p);if(e.alert)floatAt(e,'!','#ffd75a',2.2*(e.scale||1),24)}
 if(hit(A+.03))for(let [e,v] of q.R||[]){if(e.hp<=0)continue;let W=drawLines[e.gk];if(v==='awe'&&W)sayOver(e,W[0],2.4);if(v==='open')floatAt(e,'No way to dodge!','#ffe84b',2.7*e.scale/1.5,22);
  if(v==='dodge'){e.mvn&&(gMoves[e.mvn.k]?.end?.(e,e.mvn),e.mvn=null);let a=az(c.b,e),s=((e.x*cos(a)-e.z*sin(a))>0?-1:1),x=clamp(e.x+cos(a)*s*3.1,-world.w+1,world.w-1),z=clamp(e.z-sin(a)*s*3.1,-world.l+1,world.l-1);if(abs(x-e.x)+abs(z-e.z)<1.2){x=clamp(e.x-cos(a)*s*3.1,-world.w+1,world.w-1);z=clamp(e.z+sin(a)*s*3.1,-world.l+1,world.l-1)}if(r.land&&wallAt(e,x,z,0,e.x,e.z)){x=e.x;z=e.z}e.hopT={t:-.12,x0:e.x,z0:e.z,x1:x,z1:z};if(W)sayOver(e,W[1],2.2);else floatAt(e,'It saw that coming!','#c9d6ea',2.7*e.scale/1.5,18)}}}
/* when the page settles again */
function drawEnd(q){let r=run,p=r.p,first=0;if(q.show)return;for(let [e,v] of q.R||[]){if(e.hp<=0||!r.enemies.includes(e))continue;e.drawn=(e.drawn||0)+1;if(isChamp(e.gk)){(db.saw??={})[e.gk]=1}if(v==='dodge'){if(!(e.sgGot>0))sgHurt(q.L[0],e,1.5);e.cd=max(e.cd||0,.9);if(!cfg().dodgeTip){cfg().dodgeTip=1;hint('It has seen your drawing before. Wait until it is open or dizzy, then let it fly.',5)}}else{e.cd=max(e.cd||0,1.5);if(!e.gk)e.stun=max(e.stun,.6)}}
 let n=0;for(let e of r.enemies){if(e.prop||e.limb||e.gk||e.boss||e.rival||e.dummy||e.fake||e.hp<=0||!e.alert||e.cr==='wall'||e.held||e.lob||dst(e,p)>13)continue;let k=(e.seed||0)*7.3%1;if(k<.62&&n<5){n++;e.flee=1.5+k;clearWarn(e);e.wait=0;e.rush=0;floatAt(e,one(['Eek!','Run!','Nope!','Waah!']),'#c9e6ff',2.2*(e.scale||1),17)}else{e.awe=.9+k*.5;clearWarn(e);e.wait=0}}if(n)foeVoice(r.enemies.find(e=>e.flee>0),'ask',.24,.4);if(r.ally?.hp>0&&q.L.length<2&&rnd()<.6)r.steps.push({t:.55,do:()=>{if(run===r&&r.ally?.hp>0)speak(temperLine(r.ally.h,['Again! Again!','You drew that?','They ran!']),true)}})}
/* running away, or rooted to the spot */
function aweRun(o,dt){let r=run,p=r.p;if(o.gk||o.hp<=0||o.leap||o.roll>0||o.under>0){o.flee=o.awe=0;return false}for(let k of ['cd','stun','hurt','hit','slow'])o[k]=max(0,(o[k]||0)-dt);if(o.awe>0){o.awe-=dt;o.v=0;o.yaw=az(o,p);return true}o.flee-=dt;o.cd=max(o.cd||0,.7);let a=az(p,o)+.5*sin(r.time*5+(o.seed||0));if(o.flee<.35){o.v=0;o.yaw=az(o,p);return true}o.yaw=a;let x=o.x,z=o.z;stepTo(o,a,dt*3.7);if(abs(o.x-x)+abs(o.z-z)<dt*.8)o.yaw=a+PI/2;o.x=clamp(o.x,-world.w+.4,world.w-.4);o.z=clamp(o.z,-world.l+.4,world.l-.4);o.v=1;o.up=0;if(rnd()<dt*7)vfDust(1,o.x,o.z,.3,.5);return true}
/* every frame, whatever else is going on */
function reactRun(dt){let r=run;if(r.says?.length){r.says=r.says.filter(q=>{q.t-=dt;let e=q.e,gone=q.t<=0||e.hp<=0;if(gone){q.d.classList.add('off');setTimeout(()=>q.d.remove(),380);return false}let v=screen(V(e.x,2.55*(e.scale||1)+.3+(e.up||0)+max(0,vfG(e.x,e.z)),e.z));q.d.style.left=clamp(v.x,100,W-100)+'px';q.d.style.top=clamp(v.y,76,H-90)+'px';return true})}
 for(let e of r.enemies){let h=e.hopT;if(!h)continue;h.t+=dt;let f=clamp(h.t/.34,0,1);if(h.t<0)continue;e.x=mix(h.x0,h.x1,smooth(f));e.z=mix(h.z0,h.z1,smooth(f));e.up=1.15*4*f*(1-f)/(e.scale||1);if(f>=1){e.hopT=null;e.up=0;vfDust(5,e.x,e.z,.8,.6);sfx('thud',e.x)}}
 let c=r.copyM;if(c&&(c.o.mvn!==c.m||c.o.hp<=0||!r.enemies.includes(c.o)))copyOff()}
function copyOff(){let c=run?.copyM;if(!c)return;if(c.pl){dispose(c.pl.a);c.pl.tx.dispose()}if(c.M){c.M.removeFromParent();c.M.traverse(q=>q.userData.ink&&q.material.dispose())}run.copyM=null}

/* ---------- your drawing, in somebody else's hand ---------- */
function inkCopy(S,par){let M=signCopy(S,par,1);M.traverse(q=>{if(!q.isMesh)return;let m=[q.material].flat()[0];if(!m||m.isShaderMaterial)return;q.material=new T.MeshBasicMaterial({map:m.map||null,vertexColors:!!m.vertexColors,color:'#8a6cd6'});q.userData.ink=1});return M}
const copyWay=S=>{let w=sgWay(S);return ['charge','ride','beam'].includes(w)?'line':['swarm','spin','aid'].includes(w)?'ring':'drop'};
const canCopy=o=>{let r=run;return !!(r.h.sign&&isChamp(o.gk)&&!r.training&&!r.ring&&o===r.guard&&(!o.mini||o.gk==='blank'&&rivalAt(r.stage).n>0))};
Object.assign(gMoves,{copy:{T:6.1,ps:'raise',hit:1.9,s(o,m,dt,p){let r=run,S=r.h.sign,Z=2.5*clamp(o.scale/1.3,.9,1.2);if(!S){m.t=m.T;return}
 if(past(m,0)){copyOff();m.hp0=o.hp;m.need=max(4,o.max*(o.phase?.075:.06));let bold={...S,s:S.s.map(q=>({...q,w:max(66,q.w)}))},pl=sgPlane(bold,{...VE[7],b:'#22123f',k:'#150a2c',d:'#22123f'});pl.m.blending=T.NormalBlending;pl.m.color.set('#ffffff');{let g=pl.g;g.save();g.shadowBlur=0;g.fillStyle='#fff8e6';g.strokeStyle='#22123f';g.lineWidth=9;g.beginPath();g.moveTo(22,30);g.lineTo(486,16);g.lineTo(496,480);g.lineTo(30,494);g.closePath();g.fill();g.stroke();g.restore();pl.tx.needsUpdate=true}m.c=r.copyM={o,m,pl};sayOver(o,drawLines[o.gk][2],1.9);r.punch=max(r.punch||0,.9);if(!o.copied){o.copied=1;hint('It is copying your drawing. Hit it before the lines are finished!',3.4)}sfx('draw',o.x)}
 let c=m.c;if(!c||r.copyM!==c)return;let y=max(0,vfG(o.x,o.z)),side=m.side??=(o.x>p.x+.4||o.x>world.w*.45?-1:1),hx=o.x+side*(1.0*o.scale+Z*.42),hy=y+Z*.52+.35+.10*sin(m.t*5),hz=o.z+.25;
 if(c.pl){let a=c.pl.a;a.position.set(hx,hy,hz);a.scale.setScalar(Z);a.quaternion.copy(cam.quaternion);a.rotateZ(.05*sin(m.t*7)-.04);c.pl.go(clamp((m.t-.15)/1.65,0,1));if((m.dr=(m.dr||0)+dt)>.13){m.dr=0;let v=V((c.pl.x-.5)*Z,(.5-c.pl.y)*Z,0).applyQuaternion(cam.quaternion).add(a.position);spark(v.x,v.y,v.z,'#7a4fd0',2);sfx('draw',o.x)}
  if(m.hp0-o.hp>=m.need){vfSparks(26,hx,hy,hz,5,VE[7],{s:1.7});vfDim(.2,.2);copyOff();floatAt(o,'Yours is the real one!','#ffe84b',3.1*o.scale/1.5,23);openUp(o,2.9,'Ink spilled!');return}
  if(m.t>1.9){dispose(c.pl.a);c.pl.tx.dispose();c.pl=null;c.M=inkCopy(S,sc);c.M.scale.setScalar(Z);c.M.position.set(hx,hy,hz);sfx('paper',o.x);sfx('boom',o.x);inkFlash(7,.05);vfRing(o.x,o.z,3,VE[7],.45);r.camShake=max(r.camShake,.2)}else return}
 let M=c.M;if(!M)return;let w=copyWay(S),t=m.t-2.05,n=w==='ring'?2:3,gap=w==='ring'?1.75:1.15,i=Math.floor(t/gap),u=t-i*gap;
 if(t>=0&&i<n&&m.i!==i){m.i=i;m.sx=M.position.x;m.sy=M.position.y;m.sz=M.position.z;m.seen=new Set;o.yaw=az(o,p);
  if(w==='line'){let a=az(o,p),L=min(15,dst(o,p)+5.5);m.a=a;m.L=L;m.ox=o.x;m.oz=o.z;gMark(o,{x:o.x,z:o.z,len:L,w:2.1,yaw:a,T:.66,f:0,quiet:1})}
  else if(w==='drop'){m.x=inW(p.x);m.z=inL(p.z);gMark(o,{x:m.x,z:m.z,rad:2.15,T:.80,f:1.05,col:'#8a63e0',fn:()=>{r.camShake=max(r.camShake,.28);sfx('boom',m.x);vfRing(m.x,m.z,3.2,VE[7],.45);vfSparks(16,m.x,.5,m.z,5,VE[7],{s:1.5})}})}
  else for(let j=0;j<7;j++){let a=j*TAU/6+m.R+i*.5,d=j?2.9:0,x=inW(p.x+(j?cos(a)*d:0)),z=inL(p.z+(j?sin(a)*d:0));gMark(o,{x,z,rad:1.3,T:.85+(j?.3:0),f:.8,col:'#8a63e0',fn:()=>vfSparks(6,x,.4,z,4,VE[7],{s:1.2})})}}
 if(t<0||i>=n){let k=1-Math.exp(-dt*6);M.position.lerp(V(hx,hy,hz),k);M.rotation.y+=dt*1.2;if(i>=n){let e=clamp((t-n*gap)/.35,0,1);M.scale.setScalar(max(.01,Z*(1-e)));if(e>=1){copyOff();m.t=m.T;openUp(o,2.3,'Out of ink!')}}return}
 if(w==='line'){if(u<.66){let k=smooth(u/.66);M.position.set(mix(m.sx,m.ox-sin(m.a)*.6,k),mix(m.sy,y+1.25,k),mix(m.sz,m.oz-cos(m.a)*.6,k))}else{let f=clamp((u-.66)/.38,0,1),D=m.L*f,x=m.ox+sin(m.a)*D,z=m.oz+cos(m.a)*D;M.position.set(x,vfG(x,z)+1.15+.2*abs(sin(u*24)),z);if(f<1)for(let q of foesOf('e'))if(!m.seen.has(q)&&dst(q,{x,z})<1.5){m.seen.add(q);woundTarget(q,o.atk*1.05,o);if(!(q===r.p&&r.guarding))shove(q,m.a+.9,1.5)}if(rnd()<dt*40)vfDust(1,x,z,.5,.6)}sgFace(M,sin(m.a),cos(m.a),S)}
 else if(w==='drop'){let g=max(0,vfG(m.x,m.z)),top=5.2;if(u<.45){let k=smooth(u/.45);M.position.set(mix(m.sx,m.x,k),mix(m.sy,g+top,k),mix(m.sz,m.z,k))}else M.position.y=u<.8?mix(g+top,g+M.h*Z*.45,((u-.45)/.35)**2):g+M.h*Z*.45+.3*abs(sin((u-.8)*16))*Math.exp(-(u-.8)*7)}
 else{let a=u*7+i;M.position.set(mix(m.sx,p.x+cos(a)*2.6,min(1,u*2)),mix(m.sy,vfG(p.x,p.z)+2.5,min(1,u*2)),mix(m.sz,p.z+sin(a)*2.6,min(1,u*2)));M.rotation.y+=dt*8}},
 end(){copyOff()}}});
/* it goes into the list of moves of whoever can do it, never twice in a row */
function copyMix(o,l){if(!canCopy(o)||run.time-(o.copyAt??-99)<17||o.n<2)return l;return [...l,'copy']}

let keys={},held={},touches=new Map(),joy={x:0,z:0},stickId=null,routeId=null;
function clearKeys(){keys={};resetInput()}
function resetInput(){pointers.clear();stroke=gesture=hover=null;held={};keys={};touches.clear();joy={x:0,z:0};stickId=routeId=null;stickEnd();if(run){run.charge=0;run.guarding=false;run.mvE=null}document.querySelectorAll('.pressed').forEach(q=>q.classList.remove('pressed'))}
const dst=(a,b)=>HY(a.x-b.x,a.z-b.z),az=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),at=(a,d,t)=>({x:a.x+sin(t)*d,z:a.z+cos(t)*d}),ground=(x,y)=>{let v=cast(x,y).ray.intersectPlane(new T.Plane(V(0,1,0),0),V());return {x:clamp(v.x,-world.w,world.w),z:clamp(v.z,-world.l,world.l)}};
function stepTo(o,t,d){if(o.prop)return;o.x=clamp(o.x+sin(t)*d,-world.w,world.w);o.z=clamp(o.z+cos(t)*d,-world.l,world.l)}
function ring(x,z,r,c,opacity=.82,y=.071,w=.048){
let m=flat(c,opacity);m.side=T.DoubleSide;let a=mesh(sc,new T.RingGeometry(max(.001,r-w),r,44),m,x,y,z);a.rotation.x=-PI/2;return a}
function burst(x,z,c,r=1,t=.38,kind='burst',y=.19){let g=y+liftAt(x,z),A=vfMx(c,'#ffffff',.72),B=vfC(c);if(kind==='slash')return vfSlash(x,g+.12,z,run.p.yaw,r,A,B,max(.22,t),1.2,.25);
 if(y>.6){vfp(11,x,g,z,0,0,0,.17,r*.5,r*.72,A,B);vfSparks(4,x,g,z,4.2,{a:A,b:B});return}
 vfRing(x,z,r*1.04,{a:A,b:B},max(.3,t),{y:max(g-.10,vfG(x,z)+.09)});let n=vfN(clamp(round(r*3.2),3,10));for(let i=0;i<n;i++){let a=TAU*i/n+rnd(.5),v=r*vr(1.6,3);vfp(3,x+cos(a)*r*.35,g+.1,z+sin(a)*r*.35,cos(a)*v,vr(1.4,3.4),sin(a)*v,vr(.28,.5),.045,.02,A,B,{g:7,st:.4})}}
function floatAt(o,label,color='#ffe279',ht=1.64,sz=19){
let n=document.createElement('span');n.className='float';n.textContent=label;n.style.color=color;n.style.fontSize=sz+'px';$('floats').appendChild(n);run.floats.push({n,x:o.x,y:ht+(o.gy||0),z:o.z,t:.86})}
function actionBtn(key,label,i,x,y,cl=''){return `<button data-key="${key}" style="--x:${x};--y:${y}" id="act-${key}" class="${cl}">${I(i,26)}${label}<i class="cd"></i></button>`}
function battleHud(){
let h=hero(),r=run;ui.classList.remove('koOut');
ui.innerHTML=`<div id="bars" class="pass"></div><div id="floats" class="pass"></div><div id="glow" class="pass"></div><div id="objectiveArrow" class="pass"><svg width="29" height="29" viewBox="0 0 24 24" fill="currentColor" stroke="#573d28" stroke-width="1.5"><path d="m12 2 9 19-9-5-9 5Z"/></svg></div>
<div class="playHead pass"><div class="flex pass"><div class="glass lifePanel"><div class="between"><b class="snapname">${esc(h.name)} · <span id="hudLv">${h.lv}</span></b><span class="num" id="hpnum"></span></div>${bar(1,1,'#ff705e','hpbar')}<div class="row">${bar(1,1,'#67e3a0','stabar')}${bar(1,1,'#78cfff','mpbar')}</div><div class="bar xp"><i id="xpbar"></i></div></div>${formsOf(h).length?`<button class="circle" id="shiftBtn" data-do="shift" aria-label="Change form" title="Change form">${I('spin')}</button>`:''}${ic('sketch','pen','Draw a spell')}${ic('pause','pause','Pause')}</div><div id="goal" class="objective"></div></div>
<div id="focusLabel" class="pass">Focus · tap a target or a destination</div>
<div class="playFoot pass ${cfg().left?'left':''}"><div id="stick"><i></i></div>
${actionBtn('attack','Strike','sword',.05,.16,'big')}${actionBtn('dash','Dash','dash',1.6,0.33)}${actionBtn('guard','Guard','shield',1.16,1.31)}${actionBtn('charge','Heavy','bolt',0.175,1.705)}${actionBtn('cast','Magic','spark',0.225,2.835,'magic')}${r.arms.length||formsOf(h).length?actionBtn('swap','Swap','swap',2.72,0.42):''}${r.ring?.giant?actionBtn('climb','Climb','next',1.375,3.555):''}${actionBtn('jump','Jump','jump',2.51,1.35)}${actionBtn('team','Team','team',0.175,3.735,'tm')}${actionBtn('pa','Power','bolt',1.16,2.65,'pw')}${actionBtn('pb','Power','star',1.96,2.13,'pw')}
<button data-key="sign" id="act-sign" style="display:none" aria-label="Signature move"></button></div><div id="combo" class="pass"></div>${btn('bridge','Bridge · 15','pen','btn smallbtn','id="bridgeBtn"')}
<div id="playHint" class="pass"></div>`;
for(let o of r.enemies)mobBar(o);
$('playHint').style.display='none'}
function mobBar(o){let div=document.createElement('div');div.className='mob'+(o.boss?' chief':'')+(isCrew(o)?' crew':'');div.innerHTML='<i></i>'+(isCrew(o)?`<em>${crewIco[o.cr]}</em>`:'');$('bars').append(div);o.bar=div}
function gameStart(id,trial=false,training=false,ringer=null){
scene('battle',true);let stage=getStage(training?0:id,trial);if(trekOn)stage=trekStage(id,trekOn.k,trekOn.b);if(training)stage.title='Practice grove';if(pageOn)stage=paperStage();if(tomoOn)stage=tomoStage(id);if(ringer)stage={...ringStage(ringer.k),noLand:1,chief:ringer.foe.name,giant:!!ringer.giant};
field(stage);let h=hero(),s=stats(h),R=seed(id+2359),m=buildModel(h.parts,sc,2.13*s.size,29),p={x:0,z:world.l-3,yaw:PI,m,sh:shadow(sc,.84,.77),hp:s.life,air:0,st:s.sta,mp:s.mp,inv:0,hurt:0,shield:charm(0)?3:0,walk:0};
let r=run={tl:{},use:{},fi:0,body:null,giant:null,climb:null,fall:null,ring:ringer,shots:[],sparks:[],pools:[],arms:armsOf(h),arm:'',tick:0,spin:0,ally:null,id,trial,training,stage,h,s,move:tech(h),p,enemies:[],pickups:[],bolts:[],vfx:[],floats:[],marks:[],wave:1,n:0,objective:0,time:0,delay:0,cd:0,spellcd:0,dashcd:0,dash:0,combo:0,charge:0,windup:0,strike:0,guardtime:0,stun:0,focus:0,aim:null,route:null,lock:null,steps:[],attacked:0,mpflash:0,kills:0,bonus:0,ending:0,score:0,lastHit:0,cam:V(0,0,p.z),camShake:0,focusCd:0,bridge:null,fired:0,respawn:0,stats:{hits:0,blocks:0,casts:0},R};
battleHud();takeArm(r.arms.includes(h.arm)?h.arm:h.arm==='-'?'':r.arms[0]||'',true);readPowers();padButtons();padOpen();xpBar();callBuddy();r.sel=ring(0,0,1.06,'#fff569',.9,.12,.085);r.sel.visible=false;r.dest=ring(0,0,.42,'#fffce7',.9,.09);r.dest.visible=false;r.barrier=ring(0,0,1.08,'#93e9ff',1,.22,.12);r.barrier.visible=false;
raiseLand();raiseTrek();raiseRoad();raiseMore();warmFoes();signArm();if(run.land){raiseWork();if(run.land.pzq)raisePz(run.land.pzq,run.land.mkPage)}dryStart();let ty=stage.type,GO=world.plan?.goals,count=GO?GO.length:ty===1?3:ty===4?2+Number(stage.i>3):ty===1?3+Math.floor(stage.i/5):stage.id===0?3:5+min(3,Math.floor(stage.i/2));
if(!training&&[0,1,2,4].includes(ty)){
let sign=id%2?1:-1;
for(let j=0;j<count;j++){let a=ty===4?[-6,6,0][j]:(j===count-1?0:(j%2?-1:1)*(3.3+R()*(world.w-5.45))*sign),z=ty===4?-7-j*1.68:mix(world.l-5,-world.l+3.7,j/(count-1));if(abs(z)<2)z=-2.68;
let spot=GO?GO[j]:placeGoal(a,z,ty,j);a=spot.x;z=spot.z;let k=relic(sc,a,z,ty,ty===4?'#2bb5fb':ty===1?'#fb7e38':'#ffcf31');k.entry=ring(a,z,ty===1?1.64:1.12,'#ffef98',.85,.088,.052);k.progress=0;k.y=spot.y;k.path=spot.path;if(k.y){k.g.position.y=k.y;k.entry.position.y+=k.y}r.pickups.push(k)}
r.total=count+(r.land?.anchors?.length||0);if(ty===4){r.well=relic(sc,0,p.z,4,'#1976ff');r.well.entry=ring(0,p.z,1.65,'#76edff',1,.091,.12)}
}
if(!stage.paper)raiseWild();if(stage.paper)raisePage();else if(training){p.z=3;r.cam.z=3;spawn(0,-.6,0,false,true);hint('Practice freely. Pause to change skills or return home.',5)}
else if(ringer?.giant){p.z=9;p.yaw=PI;if(r.ally){r.ally.z=9.6}r.giant=wakeGiant(ringer.giant);if(r.ally){r.ord='split';palMarks()}hint(ringer.giant.line+' Run to a leg and tap Climb.',5)}
else if(ringer){p.z=5;r.cam.z=2;spawnRival(ringer.foe,0,-4,ringer);if(r.ally)r.ally.z=5.4;hint(ringer.foe.name+' enters the Ring. Watch the red marks, then strike.',2.8)}
else{wave();if(id===0)hint(db.first?'Follow the gold arrow. Wake every seal, then clear the wardens.':'Drag to move. Hold Strike to approach a warden. Follow the gold arrow.',7);else if(world.stream)hint(s.wing?'Your wings carry you over the current.':'Cross on wooden planks or spend 15 mana to build a bridge.',5);}
cameraGame(1);battleFrame(0)}
function spawn(x,z,type,boss=false,dummy=false,cr='',gk=''){
let r=run,h=r.stage,l=h.danger,g=grp(sc),art=gk?guardArt(g,gk,!isChamp(gk)&&miniGuard(h),h.i):cr?critterArt(g,cr,h.i):foeArt(g,type,boss,h.i),scale=gk?guards[gk].sc*(!isChamp(gk)&&miniGuard(h)?.8:1):boss?1.8:dummy?1.18:cr?critters[cr].sc:1+type*.054;
art.g.scale.setScalar(scale);let sh=shadow(g,scale*.72,.72);g.position.set(x,.02,z);
let hard=cfg().difficulty??1;let hp=round((boss?535:66+type*6)*(1+.063*l)*(1+.015*l)*(1+.012*max(0,l-8))*(h.trial?1.21:1)*[.72,1,1.34][hard]*curveAt(boss?gdCurve:[[0,1]],l)*curveAt(hpCurve,l)*(hard===2?1:easeOf()));if(dummy)hp=550;if(cr)hp=round(hp*critters[cr].hp);if(gk)hp=round(hp*guards[gk].hp*1.25*(!isChamp(gk)&&miniGuard(h)?.72:1));
let o={cr,gk,x,z,g,art,scale,sh,hp,max:hp,alert:false,type,boss,dummy,yaw:0,cd:r.R()*.65+.44,wait:0,stun:0,hurt:0,hit:0,phase:0,v:0,burn:0,slow:0,dot:0,n:0,seed:r.R()*12,atk:round((boss?16:9+type*.88)*(1+.045*l)*(l<14?.80+.014*l:1)*[.52,1,1.23][hard]*curveAt(atCurve,l)*(gk==='diver'?.43:h.i===1&&gk?.88:gk==='foreman'?.88:gk==='first'?.9:1)*(gk||boss?1:[1,.85,1.3,1.2,1.1,.9,1.12,1.25,1.85,1.2][h.i]??1)*(gk?curveAt(gaCurve,l):1)*(hard===2?1:easeOf())),origin:{x,z}};
tomoFoe(o);mobBar(o);r.enemies.push(o);return o}
function wave(){let r=run,s=r.stage,R=r.R,n=s.type===3?min(5,r.wave+1):s.type===2?5:s.type===4?4:(s.id?4:2)+min(4,Math.floor(s.id/7));if(s.boss){raiseGuard();return}if(trekWave())return;
n+=tomoMore();for(let j=0;j<n;j++){
let x=(j%2?1:-1)*(1.03+R()*(s.type===3?4.6:5.36)),z=s.type===3?clamp(r.p.z-(4+R()*4),-world.l+2,world.l-2):mix(world.l-7,-world.l+3,j/max(1,n-1));
if(!r.id&&j===0){x=-.9;z=r.p.z-4.2}let cs=crittersOf(s.i),jj=j+(s.type===3?r.wave:0)+s.j,o=spawn(x,z,(j+s.i+(s.type===3?r.wave:0))%5,false,false,!r.id&&j===0||r.training?'':jj%5===4?'':cs[(jj+(jj>>2))%2]);if(s.type===3)o.alert=true;if(r.id>0&&r.id<9&&!o.boss){o.hp=o.max=round(o.max*.86);o.atk=max(1,round(o.atk*.84))}}}
function cameraGame(dt){
if(run.giant)return giantCam(dt);if(run.tour)return tourCam(dt);if(run.fin?.region)return regionCam(dt);
let r=run,p=r.p,CS=camSpan(),span=CS*(r.stage.boss?1.09:1)*(r.finZ||1)*(1-.17*smooth(min(1,(r.punch||0)*1.6))),w=W/H*span;
let side=H<=600?0:.015,ld=r.lead??={x:0,z:0},mvI=moveInput(),lk=1-Math.exp(-dt*1.7),fz=min(1,CS/13.2);ld.x=mix(ld.x,mvI.no?0:mvI.x*1.25,lk);ld.z=mix(ld.z,mvI.no?-.35:mvI.z*(mvI.z<0?1.7:1.0),lk);let centerZ=clamp(p.z+span*side+ld.z,-world.l+1.6,world.l-(W<H?5.2:5.6)*fz);
if(r.guard&&!(r.intro>0)&&r.guard.hp>0)return guardCam(dt);
if(r.ring){let o=r.enemies[0]||p,dx=abs(o.x-p.x),dz=abs(o.z-p.z),want=clamp(max(7.6,dz*.98+5.7,(dx+4.4)*H/W),7.6,W>H?17:26);span=r.zoom=r.zoom?mix(r.zoom,want,1-Math.exp(-dt*2.6)):want;let mx=mix(p.x,o.x,.42),mz=mix(p.z,o.z,.42)-.5,q=r.cam,j=1-Math.exp(-dt*5);q.x=mix(q.x,mx,j);q.z=mix(q.z,mz,j);let t=q.clone().add(V((rnd()-.5)*r.camShake*shakeK(),.75,(rnd()-.5)*r.camShake*shakeK()));trailCam(span,t,{p:W<H?33:26,up:.03});r.camShake=max(0,r.camShake-dt*2);return}
if(r.fin&&r.land?.work){let q=r.cam,j=1-Math.exp(-dt*2.2),b=r.land.work;q.x=mix(q.x,-.7,j);q.z=mix(q.z,b.z+2.6,j);q.y=mix(q.y,1.75,j);r.finP=mix(r.finP??29,W<H?20:13,j);r.finS=mix(r.finS??span,W<H?15:10.6,j);trailCam(r.finS,q.clone().add(V((rnd()-.5)*r.camShake*shakeK(),0,(rnd()-.5)*r.camShake*shakeK())),{p:r.finP});r.camShake=max(0,r.camShake-dt*2);return}
let c=r.cam,k=1-Math.exp(-dt*9);if(r.flee&&r.flee.t<(r.flee.last?4:2.7)&&!r.fin){let o=r.flee,ps=W<H;k=1-Math.exp(-dt*4);c.x=mix(c.x,mix(p.x,o.x,.6),k);c.z=mix(c.z,mix(p.z,o.z,.6)+span*.02,k);trailCam(span*(ps?1:.72),c.clone(),{p:24,up:.05});return}if(r.guard&&r.guard.hp>0&&r.intro>0)return guardIntroCam(dt);c.x=mix(c.x,clamp(p.x+ld.x,-max(0,world.w-w*.19),max(0,world.w-w*.19)),k);c.z=mix(c.z,centerZ,k);{let fy=max(0,(p.jy||0)-1.0)*.78;c.y=mix(c.y,max(0,p.base||0)*.6+fy,fy>.05||c.y>max(0,p.base||0)*.6+.4?min(1,k*1.9):k*.6)}let target=c.clone().add(V((rnd()-.5)*r.camShake*shakeK(),0,(rnd()-.5)*r.camShake*shakeK()));
trailCam(span,target);r.camShake=max(0,r.camShake-dt*2)}
function closest(src,ar){let o=null,b=1e6;for(let e of ar){if(e.hp<=0||e.done||e.prop)continue;let d=dst(src,e);if(d<b){b=d;o=e}}return o}
function target(){let r=run,o=r.lock?.hp>0?r.lock:aimed(r.enemies.filter(e=>!e.held&&!e.lob));if(o&&o!==r.lock&&gateCut(r.p,o)){let d=r.land.door,q=closest(r.p,r.enemies.filter(e=>!e.prop&&!gateCut(r.p,e)&&dst(e,r.p)<11));o=q&&dst(q,r.p)<dst(d,r.p)+1?q:dst(d,r.p)<4.6?d:q}if(r.land&&o&&o!==r.lock&&wayCut(r.p,o)){let q=closest(r.p,r.enemies.filter(e=>!e.prop&&dst(e,r.p)<8&&!wayCut(r.p,e)));if(q)o=q}if(r.land){let q=nearProp(r.p);if(q&&(!o||dst(o,r.p)>max(o.alert&&!['crate','pot','crack','door'].includes(q.kind)?5.5:3.3,dst(q,r.p)+.8)||dst(q,r.p)<1.6&&dst(o,r.p)>dst(q,r.p)+.7&&cos(az(r.p,o)-az(r.p,q))>.6))return q}return o}
function command(x,y){
let r=run,a=ground(x,y),o=null,dist=50;for(let e of r.enemies){let s=screen(V(e.x,.85*e.scale,e.z)),d=HY(s.x-x,s.y-y);if(d<dist&&d<31*e.scale+9){dist=d;o=e}}
r.lock=o;r.route=o?null:a;if(o){r.p.yaw=az(r.p,o);r.lockTime=5}r.focus=0}
function bridgeCast(){let r=run,x=r.p.x;if(!world.stream||r.p.mp<15||abs(r.p.z)>4)return;
if(r.bridge)dispose(r.bridge.o);let o=grp(sc,x,0,0);for(let j=-6;j<=6;j++)obj(o,unitBox,'#fff0ab',0,.076,j*.246,2.64,.14,.22);r.bridge={o,x};r.p.mp-=15;burst(x,0,'#91f3ff',1.4)}
function pressNow(k){if(run?.scn)return void stSkip();if(!run||paused||trip||run.ending||run.sketch||run.board)return;held[k]=true;$('act-'+k)?.classList.add('pressed');let r=run,p=r.p;if(k==='sign')return void startSign();if(r.sgn||r.fsh)return;if((k==='jump'||k==='dash')&&r.act&&!r.act.q.A.mp&&r.act.u>.54){r.act=null;p.m.act=null;r.cd=0}if(k==='attack'&&finPress())return;
if(k==='dash'){if(r.dashcd||p.st<dashCost())return;let v=r.giant?camMove():moveInput();p.st-=dashCost();r.dash=.235;r.dashAt=r.time;r.dropS=0;r.dashDir=v.no?p.yaw+PI:Math.atan2(v.x,v.z);p.inv=.34;r.dashcd=.56;r.route=null;r.stun=0;r.charge=0;r.windup=0;burst(p.x,p.z,'#fff9d1',1.1,.24)}
if(k==='team')return startTeam();if(r.team)return;if(k==='jump')return jump();if(k==='pa'||k==='pb')return pressPower(k[1]);if(k==='shift')return shiftForm();if(k==='climb')return r.climb?letGo(2.4):grab();if(r.climb&&k==='dash'){if(r.climb.leap||p.st<10||r.giant.shake)return;p.st-=10;r.climb.leap=.24;sfx('swing');return}if(r.fall)return;if(r.climb&&k==='fly'){letGo(3);return}
if(k==='swap')return swapArm();if(k==='fly')return toggleFly();if(r.dive)return;if(k==='guard'){r.guardtime=0;r.flying=false}if(k==='cast')castSpell();
if(k==='attack'){if(airStrike(1))return;r.tap=.42}
if(k==='charge'&&opens(r.h,'h')&&!r.cd&&!r.dash)r.charge=.001}
function endAction(k){delete held[k];$('act-'+k)?.classList.remove('pressed');if(!run||paused)return;if(k==='charge'&&run.charge){let t=run.charge;run.charge=0;beginSwing(clamp(t/.92,.3,1))}}
function moveInput(){if(run?.scn)return run.scn.mv||{x:0,z:0,no:true};if(run?.team||run?.sgn||run?.fsh||run?.board)return {x:0,z:0,no:true};let x=joy.x+Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft)),z=joy.z+Number(!!(keys.KeyS||keys.ArrowDown))-Number(!!(keys.KeyW||keys.ArrowUp)),l=HY(x,z);return {x:x/max(1,l),z:z/max(1,l),no:l<.07}}
function beginSwing(power=0){
if(run.climb)return climbHit(power);if(run.fall)return;
let r=run,{p,move:f}=r;if(!power&&airStrike(0))return;if(r.cd>0||r.stun||r.dash||r.windup||r.dive||r.act||r.team||r.sgn||r.fsh)return;let own=power?r.pw?.h||(!r.arm&&r.pw?.s):!r.arm&&r.pw?.s,bite=power?null:dashBite();if(own&&p.air<=.4){if(!power){r.combo=bite?2:r.lastHit&&r.time-r.lastHit<1.5?(r.combo+1)%3:0;r.lastHit=r.time;if(r.chain)own=r.chain[r.combo]}if(usePower(own,power)&&bite){r.act.lunge=1;r.act.lk=1.25;r.act.o=bite;r.act.T*=.86;p.yaw=r.act.yaw=az(p,bite);vfDash(p,p.yaw,.05,1);moveDone('dash')}return}if(p.air>.4&&f.w?.k!=='gun'){if(r.flying)diveNow();return}
let cost=round((f.w?.hold?13:f.cost)*(1+power*(charm(4)?.66:.99)));if(p.st<cost){if(power)floatAt(p,'Low stamina','#ffd899',1.74,14);return}
r.route=null;r.tap=0;r.combo=bite?2:r.time-r.lastHit<1.22?(r.combo+1)%3:0;r.lastHit=r.time;
r.cd=(f.w?.hold?.8:f.cd)*(1+power*.58);r.windup=r.cd*(power?.2:.28);r.power=power;r.strike=r.cd*.84;r.attacked=r.strike;p.st-=cost;
let o=target();if(o)p.yaw=az(p,o);if(bite){stepTo(p,p.yaw,clamp(dst(p,bite)-1.1,0,2.6));vfDash(p,p.yaw,.05,1);moveDone('dash')}
if(f.i===5||f.v===2&&f.w?.k!=='gun'||f.w?.lunge)stepTo(p,p.yaw,min(f.w?.lunge||1.26,o?max(0,dst(p,o)-1):.71))}
function swing(){
if(run.move.w)return armSwing(run.move);
let r=run,{p,move:f,h,s}=r,o=target(),power=r.power,bonus=(1+power*1.8)*(r.combo===2?1.29:1)*(r.counter>0?1.62:1);
let dmg=s.power*f.mult*bonus,len=s.range*f.reach+.28*power;
if(f.i===9){bolt(p,p.yaw,dmg,false,-1,12);return}
burst(p.x,p.z,power?'#ffca55':'#fff6d5',len,.23,f.spin?'burst':'slash',.69);
if(power>.45)r.camShake=.13;
for(let e of [...r.enemies]){
let d=dst(p,e),t=az(p,e);if(d>len+hr(e)||!f.spin&&Math.cos(t-p.yaw)<(f.wide?-.48:.05))continue;
let crit=r.R()<s.crit,hit=dmg*(crit?1.62:1);
hurtEnemy(e,hit,power>.35||f.i===1||f.v===3?.59:.135,crit);
if(f.i===3)stepTo(e,t,-min(1.27,d-.6));if(f.i===11)stepTo(e,t,1.8);
if(f.i===7||f.v===5)heal(hit*.14);
if(f.i===8)p.mp=min(s.mp,p.mp+4);
if(f.i===10)e.slow=2.6;
if(f.v===4)r.steps.push({t:.2,do:()=>{if(e.hp>0)hurtEnemy(e,hit*.48,.08)}});
}r.counter=0}
function heal(a){if(rk(run.h,'life')>=10)a*=1.8;if(a>run.s.life*.03)sfx('heal');let p=run.p,before=p.hp;p.hp=min(run.s.life,p.hp+a);if(p.hp>before+1)floatAt(p,'+'+round(p.hp-before),'#9effaf',2.24,16)}
function hurtEnemy(e,dmg,stun,crit=false,spell=false,dot=false){
let r=run;if(e.hp<=0)return;if(e.prop)return hitProp(e,dmg,spell,dot);if(e.under>0&&!dot||e.held||e.lob)return;if(e.gk){dmg=guardGuard(e,dmg,spell,dot);if(!dmg)return}else if(e.dupe)dmg=dupeGuard(e,dmg,stun,spell,dot);if(e.cr){dmg=critterGuard(e,dmg,spell,dot,stun);if(!dmg){e.alert=true;return}}if(!e.limb)wildShock(e,dmg,spell,dot);if(e.hp<=0)return;dmg=hitUp(e,dmg,crit);if(e.limb){hitDone(e,dmg,spell,dot);return limbHit(e,dmg,crit)}dmg=max(1,round(dmg));if(e.gk&&finHold(e,dmg))return;e.hp-=dmg;if(e.gk||e.dupe)actGate(e);hitDone(e,dmg,spell,dot);if(e.hp<=0&&!r.enemies.includes(e))return;e.hurt=.22;e.alert=true;r.score+=dmg;addSync(dmg/(max(r.s.power,8)*(r.pal?17:27)));
if(!dot){styleHit(e,dmg,spell);if(!spell){r.stats.hits++;r.p.mp=min(r.s.mp,r.p.mp+3)}foeStruck(e,dmg,stun,dot,r.pal&&r.ally||r.p);if(!e.wait&&!e.mvs&&!e.hopB&&!(r.camp>2.6&&r.id>3&&stun<=.48&&!e.gk)||stun>.48&&!e.boss&&!(r.camp>2.6&&r.id>5&&(e.mvs||e.wait))){if(e.mvs)mvsOff(e);if(stun>.48)e.hopB=null;e.stun=e.dupe?0:max(e.stun,e.boss?stun*.18:stun);if(e.wait){e.wait=0;e.under=0;clearWarn(e);e.cd=.57}}
if(VF.own)VF.own=0;else if(spell)vfSparks(6,e.x,vfG(e.x,e.z)+.9*e.scale,e.z,4,VE[elNow>=0?elNow:r.h.aff]);else vfPunch(e.x,vfG(e.x,e.z)+.9*e.scale+(e.jug?e.toss:0),e.z,crit?1.15:.8);r.R();if(spell)sfx('hit',e.x,{v:.5,r:1.2});else hitSnd(e,dmg,stun,crit);if(e.hp>0&&rnd()<.3)foeVoice(e,'hurt',.13,.16)}
floatAt(e,(crit?'✦ ':'')+dmg,crit?'#ffe84b':spell?'#a2f9ff':'#fffbea',1.7*e.scale,crit?26:19);
if(e.hp<=0){if(e.dummy){e.hp=e.max;r.kills++;return}
foeGasp(e);r.kills++;if(r.s.g?.mkill)r.p.mp=min(r.s.mp,r.p.mp+r.s.g.mkill);gainXp((e.gk?60:e.boss?34:e.cr&&e.minion?3:7)+r.stage.danger*(e.boss?3:.8),e);if(!e.gk)foeVoice(e,'low',.22,.3);clearWarn(e);burst(e.x,e.z,'#fff1a8',1.7,.49);e.bar.remove();if(isChamp(e.gk))dispose(e.g);else{fallUp(e);if(!e.minion)vfStop(.045);lastDown(e)}
if(r.lock===e)r.lock=null;r.enemies=r.enemies.filter(a=>a!==e);if(e.cr){if(!e.minion)meetCritter(e);critterFell(e)}if(e.gk||e.dupe)guardFell(e);r.p.mp=min(r.s.mp,r.p.mp+4);if(charm(1))heal(r.s.life*.035);if(r.stage.tomo&&giftN('blot'))heal(r.s.life*.04*giftN('blot'));if(r.stage.type===3)heal(r.s.life*.055)}
}
function injury(dmg,o,shot=false){
let r=run,p=r.p;if((p.air>.5||p.jy>.6||p.base>.7)&&!shot)return;if(p.inv>0||r.training||r.ending){if(p.inv>0&&!r.training)nearMiss(o);return}
dmg=shareHurt(dmg,o,shot);let guard=r.guarding||r.move.i===6&&r.windup;
if(guard&&(r.guarding?r.guardtime<.22+(rk(r.h,'tough')>=3?.13:0):r.windup<.2)){p.inv=.42;r.counter=1.65;moveDone('counter');sgFill(.05);r.stats.blocks++;track('core',4);if(charm(6))heal(r.s.life*.061);p.st=min(r.s.sta,p.st+17);floatAt(p,'Counter!','#ffdc65',2.2);burst(p.x,p.z,'#75f4ff',1.74);sound('block',.76);if(o?.hp>0&&dst(o,p)<3.8)hurtEnemy(o,r.s.power*.82,.82);return}
if(guard&&p.st>5){guardFx();p.st=max(0,p.st-9);r.stats.blocks++;track('core',2.5);dmg*=1-(rk(r.h,'tough')>=10?.95:r.s.guard);sound('block',.55,.92)}
else{r.stun=.12;r.camShake=.203;buzz(32);sfx('hurt',p.x);speakAs((r.body||r.h).parts,'hurt',.2,.26,p.x,420);p.hurt=.28;if(o)stepTo(p,az(o,p),.34)}
p.inv=.55;let amount=round(dmg*(1-r.s.armor)*(p.shield>0?.45:1));p.hp=max(0,p.hp-amount);floatAt(p,'−'+amount,'#ffaaa1',1.85);styleHurt();hurtBack(amount,o);foeCheer(o);
}
function castSpell(){return pressPower('m')}
function spellImpact(o,d,i){elNow=i;try{return spellHit(o,d,i)}finally{elNow=-1}}
function spellHit(o,d,i){let r=run;wildEl(o.x,o.z,i);vfHit(i,o.x,vfG(o.x,o.z)+.92*(o.scale||1),o.z,clamp(.8+.2*(o.scale||1),.8,1.6),r.shotTint);if(i===4)o.zp=VF.t+1.1;if(i===1)o.wt=VF.t+2.4;VF.own=1;hurtEnemy(o,d,i===6?.76:.28,false,true);if(i===0){o.burn=3;o.dot=.4}if(i===1)heal(d*.23);if(i===2)stepTo(o,az(r.p,o),2.4);if(i===4){let e=closest(o,r.enemies.filter(a=>a!==o));if(e&&dst(e,o)<6)hurtEnemy(e,d*.68,.24,false,true)}
if(r.h.mod===3)r.steps.push({t:.64,do:()=>{if(o.hp>0)hurtEnemy(o,d*.48,.08,false,true)}})}
function bolt(o,yaw,d,enemy,i=0,speed=6){
let r=run,c=enemy?'#ff573e':i<0?'#ffffcc':elements[i][1],g=grp(sc);
if(i<0&&!enemy){obj(g,unitGem,flat(c),0,0,0,.228,.228,.435);obj(g,unitGem,flat('#fffddd'),0,0,.08,.139,.139,.391)}g.rotation.y=yaw;g.position.set(o.x,.81,o.z);
r.bolts.push({o,g,x:o.x,z:o.z,up:max(0,run.p.base||0),enemy,yaw,d,speed,t:enemy?2.45:1.33,i})}
function bullets(dt){let r=run;
r.bolts=r.bolts.filter(a=>{a.t-=dt;a.x+=sin(a.yaw)*a.speed*dt;a.z+=cos(a.yaw)*a.speed*dt;a.up=max(0,a.up-(a.enemy?0:dt*2.6));a.g.position.set(a.x,.88+a.up,a.z);a.g.rotation.z+=dt*7;if(a.enemy&&a.tag==='wet')a.E??=VE[1];vfShot(a,dt);
if(a.enemy){let p0inv=r.p.inv;if(dst(a,r.p)<.66){injury(a.d,a.o,true);if(a.tag==='wet'&&!(p0inv>0)){r.p.wet=2.2;floatAt(r.p,'Soaked','#8fe9ff',2.1,14)}a.t=0}else if(allyFoot()&&dst(a,r.ally)<.8){woundTarget(r.ally,a.d,a.o,true);a.t=0}}else for(let e of r.enemies){if(!e.under&&dst(a,e)<.46+hr(e)){r.shotNow=1;r.shotTint=a.tint;if(a.i===-1)hurtEnemy(e,a.d,.11);else spellImpact(e,a.d,a.i);r.shotTint=null;r.shotNow=0;a.t=0;break}}
if(a.t>0&&shotStops(a.x,a.z,.88+a.up)){a.t=0;spark(a.x,.88+a.up,a.z,'#fff2d0',2)}
if(a.t<=0){a.dead=1;if(a.enemy)vfHitFoe(a);dispose(a.g);return false}return true})}
function vfHitFoe(a){let E=a.E||VF_FOE,y=.88+(a.up||0);vfStar(a.x,y,a.z,.5,E.a,E.b,.15);vfSparks(6,a.x,y,a.z,4,E)}

function clearWarn(o){if(o.warn)dispose(o.warn);o.warn=null;if(o.mvs)mvsOff(o)}
function foeStart(o,kind){let r=run,p=foeAim(o);o.attack=kind;o.n++;o.yaw=az(o,p);o.wait=o.wind=kind===3?1.1:o.boss?.94:kind===1?.92:.69;
let rad=kind===3?2.45:o.boss?3.3:2.14;o.rad=rad;o.mark=kind===3?{x:p.x,z:p.z}:{x:o.x,z:o.z};
let g=grp(sc,o.mark.x,.125,o.mark.z);o.warn=g;
if(kind===1||kind===2){let len=kind===2?5.1:8.3;g.rotation.y=o.yaw;obj(g,unitBox,flat('#ff4537',.33),0,0,len*.5,kind===2?1.75:.67,.055,len)}
else{let a=mesh(g,new T.CircleGeometry(rad,42),flat('#ff3126',.23));a.rotation.x=-PI/2;a=mesh(g,new T.RingGeometry(rad-.073,rad,44),flat('#df1f27',.9),0,.013,0);a.rotation.x=-PI/2}
zoneOn(g,kind===1||kind===2?{len:kind===2?5.1:8.3,w:kind===2?1.75:.67}:{rad},()=>1-o.wait/o.wind)}
function foeHit(o){let r=run,p=r.p,t=o.attack;
if(o.rival&&t===3){o.x=clamp(o.mark.x,-world.w,world.w);o.z=clamp(o.mark.z,-world.l,world.l)}if(t===1&&o.rival)rivalShoot(o);else if(t===1){let spray=o.boss?(o.phase?[-.56,-.28,0,.28,.56]:[-.25,0,.25]):[0];for(let j of spray)bolt(o,o.yaw+j,o.atk,true,0,o.boss?6.91:5.67)}
else if(t===2){o.rush=.32}
else{for(let q of foesOf('e'))if(dst(q,o.mark)<o.rad)woundTarget(q,o.atk*(t===3?1.22:1),o,t===3&&!(q.jy>.6||q.air>.5));if(o.rival)sfx(t===3?'thud':'swing');burst(o.mark.x,o.mark.z,'#ff573a',o.rad,.34)}
o.hit=.32;o.cd=(o.rival?(o.phase?.62:1.05)+r.R()*.4:o.boss?(o.phase?.61:1.16):1.28+r.R()*.85)*(o.slow?1.4:1);clearWarn(o)}
function foes(dt0){
let r=run,p=r.p;
takeTurns();for(let o of [...r.enemies]){if(o.limb)continue;if(o.mvs&&(o.stun>0||o.flee>0||o.awe>0||o.held||o.lob||o.jug))mvsOff(o);if(o.born&&bornRun(o,dt0))continue;if(o.jug){jugRun(o,r.sgn||r.fsh?r.dtNow*.8:dt0);continue}if(o.held||o.lob){heldRun(o,dt0);continue}if((o.flee>0||o.awe>0)&&aweRun(o,dt0))continue;let dt=dt0*(o.fast||1);let p=foeAim(o);if(o.rival&&!o.stun&&!o.dupe)rivalThink(o,dt);
for(let k of ['cd','stun','hurt','hit','slow'])o[k]=max(0,o[k]-dt);
if(o.burn>0){o.dot-=dt;o.burn-=dt;if(o.dot<=0){o.dot=.63;hurtEnemy(o,r.s.magic*.126,0,false,true,true);if(o.hp<=0)continue}}
let d=dst(o,p);o.v=0;
if((o.gk||o.dupe)&&!o.fake&&actAt(o)[o.phase||0]&&o.hp<=o.max*actAt(o)[o.phase||0]&&o.hp>0)actTurn(o);else if(o.boss&&!o.gk&&!o.phase&&o.hp<=o.max*.5){
o.phase=1;hint(o.type%2?'The guardian splits its shots!':'The guardian calls for help!',2.6);burst(o.x,o.z,'#ffae48',3.6);
if(o.type%2===0){let add=spawn(min(world.w-1,o.x+2.4),o.z,2);add.alert=true;add.hp=add.max=round(add.hp*.67)}}
if(!o.dummy&&!o.stun){
if(!o.alert&&d<(o.boss?13:7.5)){o.alert=true;if(!o.gk&&!o.dummy&&rnd()<.75)foeVoice(o,'hey',.17)}
if(!o.gk&&!o.dupe&&!o.boss&&!o.rival&&foeMore(o,dt,p,d)){}else if(o.gk||o.dupe?inCtx(o.mvn?SNDMAP[o.mvn.k]?o.mvn.k:'g':'g',()=>guardThink(o,dt,p,d)):o.cr&&inCtx('c_'+o.cr,()=>critterThink(o,dt,p,d))){}else
if(o.rush>0){o.rush-=dt;stepTo(o,o.yaw,dt*15.5);if(dst(o,p)<1.23)woundTarget(p,o.atk*1.18,o)}
else if(o.wait>0){o.wait=max(0,o.wait-dt);o.warn.children[0].material.opacity=.15+.26*(1-o.wait/o.wind);if(!o.wait)foeHit(o)}
else if(o.alert){
let kind=o.rival?rivalKind(o):o.boss?[0,1,2,3,0,3,1][(o.n+r.stage.i)%7]:[0,0,2,3,1][o.type],range=kind===1?7.45:kind===2?4.53:kind===3?6.4:o.boss?2.89:1.64;
o.yaw=az(o,p);
if(d<=range&&!o.cd){if(!(o.boss&&!o.rival&&r.wild&&o.n%5===3&&surge(o)))foeStart(o,kind)}
else if(d>range*.79){let speed=(o.rival?o.s.speed*.56:o.boss?2.23:1.69+o.type*.085)*(1+min(.43,r.id*.007))*(o.slow?.46:1);
stepTo(o,o.yaw+.17*sin(r.time*2+o.seed),speed*dt);o.v=1}
else if(o.cd>.36&&d<1.46)stepTo(o,o.yaw,-dt*.92)
}else{let a=at(o.origin,1.46,r.time*.52+o.seed);o.yaw=az(o,a);stepTo(o,o.yaw,dt*.65);o.v=.46}
}
for(let e of r.enemies)if(o!==e&&dst(o,e)<.56*(o.scale+e.scale)&&!o.wait&&!o.mvs&&!o.hopB)stepTo(o,az(e,o),dt*1.55);
o.g.rotation.y=o.yaw;o.g.position.set(o.x,.04+o.hurt*.48+(o.toss||0),o.z);livePose(o,r.time+o.seed,o.v,o.wait?-.49*(1-o.wait/o.wind):o.hit*3,o.hurt*4)
}}
function control(dt){let r=run,{p,s,h,move:f}=r;
for(let k of ['cd','tap','spellcd','dashcd','stun','counter','strike','fired','focusCd'])r[k]=max(0,(r[k]||0)-dt);
for(let k of ['inv','hurt','shield'])p[k]=max(0,p[k]-dt);
if(r.windup){r.windup=max(0,r.windup-dt);if(!r.windup)swing()}
if(r.climb)return climbRun(dt);if(r.fall)return fallRun(dt);if(p.m.climb){p.m.climb=0;p.m.root.rotation.set(0,p.yaw,0)}if(r.giant&&!p.sh.visible)p.sh.visible=true;
let v=easeMove(r.giant?camMove():moveInput(),dt),a=0,speed=0,o=target(),auto=(held.attack||r.tap>0)&&!r.team&&!r.sgn&&!r.fsh&&!r.board;looseHands(dt,v);if(auto&&r.guard?.fin===1){finPress();auto=false}
r.guarding=!!held.guard&&p.st>0&&!r.dash&&!r.stun;if(r.guarding)r.guardtime+=dt;
if(r.charge)r.charge=min(1.25,r.charge+dt);
if(r.dash){speed=14.7;a=r.dashDir;r.dash=max(0,r.dash-dt);if(!r.dash)r.dashEnd=r.time}
else if(!r.stun){
if(!v.no){r.route=null;a=Math.atan2(v.x,v.z);speed=HY(v.x,v.z)*s.speed}
else if(r.route){let d=dst(p,r.route);a=az(p,r.route);speed=min(s.speed,d/max(.001,dt));if(d<.16){r.route=null;speed=0}}
if(auto&&!r.guarding&&!r.charge){let len=reachOf(r);
if(o&&dst(o,p)-hr(o)+.36*(o.scale||1)>len+.1&&v.no&&r.atkH>.24&&dst(o,p)<7&&!gateCut(p,o)){r.route=null;speed=s.speed;a=wayRound(o,az(p,o))}
else if(f.w?.hold&&!(p.air>.4&&f.w.k==='grind'))armHold(dt,o);else if(!r.cd)beginSwing()}
if(r.act&&!r.dash)speed*=actPace(r,r.act);if(r.guarding)speed*=.48;if(r.charge)speed*=.55;if(r.windup)speed*=.6;if(!r.dash&&!r.act&&!v.no){let q=r.time-(r.dashEnd??-9);if(q<.3)speed*=1+.32*(1-q/.3)}if(f.w?.hold&&r.strike)speed*=.6;if(r.flying)speed*=1.24;if(r.land&&(p.jy||0)>.05&&r.keys.fast)speed*=1.22;if(r.dive){speed=0;r.route=null}
if(speed&&!r.windup&&!r.act&&!r.guarding&&!(f.w?.hold&&r.strike&&o))p.yaw=a;
else if((r.guarding||r.charge)&&o&&!r.act)p.yaw=az(p,o)
}
let water=world.stream&&abs(p.z)<1.23&&abs(p.x-world.bridge)>1.15&&(!r.bridge||abs(p.x-r.bridge.x)>1.34)&&p.air<.4&&!(p.jy>.25);
if(water&&!s.wing){speed*=.71;p.st=max(0,p.st-dt*21);if(!r.dash)p.hp=max(0,p.hp-s.life*(charm(2)?.029:.07)*(1-s.haz)*dt)}
growTick(dt,speed);if(speed){stepTo(p,a,speed*dt);p.m.walk+=dt*speed*1.82}
for(let e of r.enemies){let d=dst(e,p);if(!r.dash&&!r.dive&&p.air<.5&&d<.36+hr(e)*1.02)stepTo(p,az(e,p),min(dt*5,.36+hr(e)*1.02-d))}
if(r.act?.q.slot==='s'&&!r.act.power)p.st=min(s.sta,p.st+dt*s.re*.55);if(!r.charge&&r.cd<.15&&!r.guarding&&!r.dash&&!water&&!r.flying&&!(f.w?.hold&&r.strike))p.st=min(s.sta,p.st+dt*s.re*(auto?.98:1.51));p.mp=min(s.mp,p.mp+dt*(charm(5)?2.2:1.4)*(rk(h,'mind')>=6?1.6:1)*(r.stage.tomo?1+giftN('spare'):1));
if(r.training){p.st=min(s.sta,p.st+dt*34);p.mp=min(s.mp,p.mp+dt*16)}
p.m.root.position.set(p.x,.057+(water&&s.wing?.43:0)+(r.dash?.17:0)+p.air*1.65+(p.jy||0)+(p.gy||0),p.z);p.sh.position.set(p.x,p.base<-1?-60:.075+(p.base||0),p.z);p.sh.scale.set(1-.35*p.air,.6*(1-.35*p.air),1);{let b=$('act-jump');if(b){b.classList.toggle('lit',!!r.flying);let l=r.flying?'Land':canFly(s)&&(p.jy>.02||p.air>.2)?'Fly':'Jump';if(b.childNodes[1].nodeValue!==l)b.childNodes[1].nodeValue=l}}
let a1=1-Math.exp(-dt*(r.act?18:27));p.m.root.rotation.y+=Math.atan2(sin(p.yaw-p.m.root.rotation.y),cos(p.yaw-p.m.root.rotation.y))*a1;
let ss=r.strike?sin(PI*r.strike/r.attacked):0;if(h.path.length&&r.strike){let a=h.path[Math.floor((1-r.strike/r.attacked)*(h.path.length-1))];p.m.root.rotation.y+=.4*(a[0]-.5)*ss}
animateModel(p.m,r.time,min(1,speed/4),ss+(r.fired>0?r.fired*.95:0)-min(.35,r.charge),p.hurt*3,!!r.guarding,h.part,f.kind);
r.barrier.visible=!!(r.guarding||p.shield||r.charge);r.barrier.position.set(p.x,.31,p.z);r.barrier.material.color.set(r.charge?'#ffca38':p.shield?'#61dcff':'#fffad5');r.barrier.scale.setScalar(1+r.charge*.32)
}
function goals(dt){let r=run,p=r.p,s=r.stage,ty=s.type;if(r.sgn||r.fsh)return;
if(r.giant)return;if(r.page)return pageRun(dt);
if(r.training)return;
lastRun(dt);evRun(dt);if(ty===3&&!r.lpOn&&!r.enemies.length&&r.wave<3){if(r.respawn<=0){r.respawn=2;landWake(p.x,p.z,9);hint('Wave cleared. Reinforcements approaching.',2)}r.respawn-=dt;if(r.respawn<=0){r.wave++;wave()}}
for(let k of r.pickups){
if(k.done)continue;k.a.rotation.y=r.time*1.8;k.a.position.y=.98+.125*sin(r.time*3+k.x);
let lv=q=>!r.land||abs((q.base||0)+(q.jy||0)-(k.y||0))<1.2,inside=dst(p,k)<(ty===1?1.66:1.25)&&lv(p)||ty<3&&r.ord==='split'&&allyFoot()&&dst(r.ally,k)<(ty===1?1.66:1.25)&&lv(r.ally);
if(ty===1){if(inside)k.progress+=dt*.5;k.entry.scale.setScalar(max(.15,1-k.progress*.82));inside=k.progress>=1}
if(inside&&!(ty===4&&r.carry)){
k.done=true;dispose(k.g);dispose(k.entry);landWake(k.x,k.z,7.5);burst(k.x,k.z,'#ffea89',1.6,.56);r.steps.push({t:.01,do:()=>sealSnd(k)});p.mp=min(r.s.mp,p.mp+8);gainXp(6+s.danger*.6,k);
if(ty===4){r.carry=true;floatAt(p,'Return to well','#ffe389',2.1,14)}else r.n++;if(r.trek)heal(r.s.life*.1);
}}
if(ty===4){r.well.a.rotation.y=r.time*2;if(r.carry&&dst(r.well,p)<1.62){r.carry=false;r.n++;landWake(0,r.well.z,9);burst(0,r.well.z,'#58e8ff',2);heal(r.s.life*.14)}}
let win=[r.n===r.total&&!r.enemies.length,r.n===r.total,r.n===r.total,!r.enemies.length&&r.wave===3&&!r.lpOn,r.n===r.total,!r.enemies.length][ty];
if(win&&!(r.trek&&trekWin(dt))){r.ending=r.trekEnd||(r.ring||s.boss?2.6:1.5);r.victory=true;landWake(p.x,p.z,70);sfx('win');r.steps.push({t:.4,do:()=>speakAs((r.body||r.h).parts,'glad',.36,.3,p.x,0)});burst(p.x,p.z,'#ffe792',3,.67)}
}
function hud(dt){
partnerHud();for(let k of ['a','b']){let b=$('act-p'+k),q=run.pw?.[k];if(b&&q){b.classList.toggle('dim',q.mp?run.p.mp<q.mp:run.p.st<q.cost);b.lastChild.style.height=pct(run.pcd||0,1)}}
let r=run,{p,s,stage}=r,t=stage.type,o=target(),q=closest(p,r.pickups),dest=r.way?r.way:r.lpOn&&r.lpAt?r.lpAt:r.part?r.part:r.carry?r.well:q||(o?.prop?closest(p,r.enemies):o);
r.sel.visible=!!o;if(o){r.sel.position.set(o.x,.135,o.z);r.sel.scale.setScalar(o.scale*.88)}
r.dest.visible=!!r.route;if(r.route)r.dest.position.set(r.route.x,.15,r.route.z);
for(let e of r.enemies){let v=screen(V(e.x,e.scale*(e.boss?2.09:1.86)+(e.jug?e.toss:0),e.z)),b=e.bar;b.style.left=v.x+'px';b.style.top=v.y+'px';b.style.visibility=v.x<0||v.x>W||v.y<0||v.y>H?'hidden':'visible';b.classList.toggle('locked',r.lock===e);b.firstChild.style.width=pct(e.hp,e.max)}
let ar=$('objectiveArrow');ar.style.display='none';
if(dest&&dst(dest,p)>2.3&&!r.training&&!r.ring&&!(r.guard&&dest===r.guard)){let v=screen(V(dest.x,1.08,dest.z)),a=screen(V(p.x,1,p.z)),dx=v.x-a.x,dy=v.y-a.y,d=HY(dx,dy),k=min(d-18,min(H*.205,W*.32))/max(.1,d);
if(d>30){ar.style.display='grid';ar.style.transform=`translate(${a.x+dx*k-12}px,${a.y+dy*k-12}px) rotate(${Math.atan2(dy,dx)+PI/2}rad)`}}
let desc=r.training?'Practice · '+r.score+' damage':[`Seals ${r.n} / ${r.total}  ·  Wardens ${r.enemies.length}`,`Beacons ${r.n} / ${r.total}`,`Seals ${r.n} / ${r.total}`,`Wave ${r.wave} / 3  ·  Wardens ${r.enemies.length}`,`Ink ${r.n} / ${r.total}  ·  ${r.carry?'Return to well':'Find a drop'}`,stage.chief+' · '+(r.ring?'Bout':r.enemies.find(e=>e.boss)?'Guardian':'Defeat the escort')][t];
let label=esc(desc)+'<small>'+esc(r.charge?'Charge '+min(100,round(r.charge*109))+'%':r.counter?'Counter ready':stage.title)+(r.land?.plan.pages&&!r.training?' · Sketches '+sketchCount(stage.id)+' / '+r.land.plan.pages:'')+'</small>';
if(r.giant)label=giantHud();else if(r.page)label=pageLabel();else if(r.guard)label=guardBar();else if(r.trek)label=trekLabel()||label;if(r.label!==label){$('goal').innerHTML=label;r.label=label}
$('hpnum').textContent=Math.ceil(p.hp)+' / '+s.life;for(let [k,a,b] of [['hp',p.hp,s.life],['sta',p.st,s.sta],['mp',p.mp,s.mp]])$(k+'bar').style.width=pct(a,b);
for(let [k,cd,dim] of [['dash',r.dashcd/.76,p.st<dashCost()],['attack',r.cd/r.move.cd,p.st<r.move.cost],['cast',r.spellcd/1.12,p.mp<magicCost(r.h)],['charge',0,p.st<1.4*r.move.cost]]){let b=$('act-'+k);b.classList.toggle('dim',dim);b.lastChild.style.height=pct(cd,1)}
$('glow').style.boxShadow=p.hurt?`inset 0 0 68px rgba(245,49,61,${p.hurt*2})`:r.focus?'inset 0 0 64px #8243ff80':'none';
$('focusLabel').style.display=r.focus?'block':'none';
$('bridgeBtn').style.display=world.stream&&abs(p.z)<4&&!s.wing&&p.mp>=15?'flex':'none';
r.sel.visible=r.sel.visible&&!r.climb&&!r.fall;tellRun();if(r.hint>0&&(r.hint-=dt)<=0)$('playHint').style.display='none';
ink.style.visibility=(r.fired&&r.h.sigil.length||r.strike&&r.h.path.length)?'visible':'hidden';ctx.clearRect(0,0,W,H);if(r.fired&&r.h.sigil.length||r.strike&&r.h.path.length){let a=screen(V(p.x,1,p.z)),sz=min(W,H)*.3;ctx.save();ctx.strokeStyle=r.fired?elements[r.h.aff][1]:'#ffed9f';ctx.globalAlpha=r.fired?min(1,r.fired*3):min(1,r.strike*4);ctx.shadowColor='#fff';ctx.shadowBlur=6;ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();for(let [x,y] of r.fired?r.h.sigil:r.h.path)ctx.lineTo(a.x+(x-.5)*sz,a.y+(y-.5)*sz*.58-(r.fired?45:0));ctx.stroke();ctx.restore()}
}
function effects(dt){
let r=run;vfAuras(dt);r.floats=r.floats.filter(a=>{a.t-=dt;if(a.t<=0){a.n.remove();return false}let v=screen(V(a.x,a.y+(.9-a.t)*1.26,a.z));a.n.style.left=v.x+'px';a.n.style.top=v.y+'px';a.n.style.opacity=min(1,a.t*2.9);return true});
r.vfx=r.vfx.filter(a=>{a.t-=dt;if(a.t<=0){dispose(a.o);return false}let f=1-a.t/a.l;a.o.scale.setScalar(a.r*(.3+.7*Math.sqrt(f)));a.m.opacity=1-f*f;if(a.kind==='slash')a.o.rotation.y=(f-.5)*1.8;for(let o of a.ar){o.position.y+=dt*(2-3*f);o.rotation.z+=dt*7}return true})}
function battleFrame(delta){let r=run,real0=delta;VF.dt=0;if(paused)return;if(VF.stop>0){VF.stop-=delta;delta*=.07}
let penBtn=ui.querySelector('[data-do=sketch]');if(penBtn)penBtn.classList.toggle('light',!!r.sketch);
if(r.sketch){showSketch();$('focusLabel').style.display='block';$('focusLabel').textContent='Draw on the ground · 18 mana';return}
$('focusLabel').textContent='Focus · tap a target or a destination';
dryRun(delta);hourRun(delta);r.focus=max(0,r.focus-delta);let dt=delta*(r.focus?.24:r.palOpen?.3:r.slowT>0?.32:1);if(r.slowT>0)r.slowT-=delta;r.time+=dt;VF.dt=dt;wind(r.time,dt);if(r.stage.tomo)tomoTick(dt);
r.dtNow=dt;inkTick(real0);if(r.foeSlow>0)r.foeSlow-=dt;if(r.born)return bornFrame(dt);boardRun(dt);tryRun(dt);reactRun(dt);
if(!r.ending){
landBefore();propsIn();r.steps=r.steps.filter(v=>{v.t-=dt;if(v.t<=0){v.do();return false}return true});
powerRun(dt);jumpRun(dt);teamRun(dt);airRun(dt);signRun(dt);finRun(dt);control(dt);stepsRun(dt);if(!r.climb&&!r.fall)flight(dt);if(!r.scn)wildPlayer(dt);landPlayer(dt);propsOut();landFoes(1);foes(dt*foeRate());wildFoes(dt);landFoes(0);giantRun(dt);propsIn();allyRun(dt);bullets(dt*(r.sgn||r.fsh||r.foeSlow>0?foeRate():1));shots(dt);sparksRun(dt);propsOut();landRun(dt);if(!r.scn)wildRun(dt);guardRun(dt);crewRun(dt);duelRun(dt);zoneRun(dt);edgeRun();
if(r.p.hp<=0&&!r.training&&!r.giant?.dead&&!pageSave()&&!tomoSave()&&!rescue()){r.victory=false;r.ending=2.5;sting('lose');koStart()}else goals(dt)}
else{if(r.ko)koRun(dt);if(r.sgn)signRun(dt);if(r.fsh)finRun(dt);zoneRun(dt);if(r.fallen?.length)fallenRun(dt);if(r.flee)fleeRun(dt);if(r.giant)giantRun(dt);if(r.page)pageInk(dt);if(r.fin)r.fin.region?regionParty(dt):trekParty(dt);if(r.exit)trekExit(dt);else if(r.victory){let m=r.p.m,go=r.fin?.walk>0;m.climb=0;m.dance=!go;m.air=0;r.p.air=max(0,r.p.air-dt*3);m.root.position.y=.057+r.p.air*1.65+max(0,r.p.gy||0);animateModel(m,r.time,go?1:0,0)}if((r.ending-=dt)<=0){complete();return}}
if(!stRun(dt)&&!showCam(dt))cameraGame(dt);camEase(dt);effects(dt);hud(dt);signHud();styleRun(dt);mvTip(dt);mvBadge(dt);if(r.punch>0)r.punch=max(0,r.punch-dt*1.1)}
function complete(){
ui.classList.remove('fin','koOut');if(run.exit)return trekNext();
if(run.giant)return giantDone();
if(run.ring)return ringDone();if(run.page)return pageDone();if(run.stage.tomo)return tomoDone();
let grown=settleGrowth();let r=run,h=hero(),s=r.stage,win=r.victory,b=win?1:0,arr=s.trial?db.trials:db.done,first=!arr.includes(s.id),tm=Math.ceil(r.time);
if(!win){save();losePage({r,s,h,grown});return}
if(r.trek){r.time+=r.trek.t;tm=Math.ceil(r.time);r.trek.stars=r.stars=trekStars(r);delete db.trek}let xp=round((34+s.id*6+(s.boss?40:0))*(first?1:.4*(4-(r.trek?.from||0))/4)),pearls=(first?13:5)+s.i+(s.boss?10:0)+(r.trek?6+4*Number(!r.trek.ko):0);
if(charm(9)&&!first)pearls*=2;let was=h.lv,x0=h.xp/need(h);train(h,xp);let levels=h.lv-was;xp+=round(r.xpGot||0);db.pearls+=pearls;h.wins++;h.bond+=2;h.hits+=r.stats.hits;h.casts+=r.stats.casts;h.blocks+=r.stats.blocks;for(let f of db.team)if(f!==h)train(f,round(xp*.35));if(first)arr.push(s.id);if(!s.trial)db.records[s.id]=min(tm,db.records[s.id]||1e6);
let final=s.id===59&&!s.trial;if(final)db.ending=true;
save();let txt=final?'The open door':s.j===5&&!s.trial?'Region restored':s.trial?'Duel won':r.trek?s.title+' restored':'Page restored';
winPage({r,s,h,txt,xp,pearls,was,x0,final,grown,tm})}


function actionNow(cmd,el){
let [a,k]=cmd.split(':'),h=hero(),n=Number(k),c=cfg();
if(a==='mvOpen')return movesCard(run?pauseMenu:null);if(menuAct(a,k)||mapAct(a,k)||bornAct(a,k)||signAct(a,k)||trekAct(a,k)||pageAct(a)||finAct(a,k)||tomoAct(a,k)||buildAct(a,k))return;
switch(a){
case 'close':return close();
case 'title':return cover();
case 'help':return guide();
case 'begin':return introduction();
case 'drawNow':return buildHub('title');
case 'adopt':return tubesTake();
case 'remix':if(db.team.length>=24)return toast('Sanctuary full.');return studio(fresh(),h?'home':'title');
case 'new':return newArt();
case 'home':return sanctuary();
case 'edit':return studio(h,'home');case 'fgNew':return fgNew();
case 'settings':return settings();
case 'expand':if(!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>toast('Use your browser’s fullscreen option.'));else if(document.fullscreenElement)document.exitFullscreen();else toast('Use your browser’s fullscreen option.');return;
case 'sound':case 'toggle':{let b=k||'sound';c[b]=!c[b];if(b==='warn')readAids();save(true);soundStart();applyVol();if(a==='sound')el.innerHTML=I(c.sound?'sound':'mute');else settings();if(run){document.querySelector('.playFoot').classList.toggle('left',c.left)}return}
case 'backup':return download({kind:'LineJourney',data:db},'Born_of_the_Line_Save');
case 'share':return download({kind:'LineFriend',parts:h.parts,name:h.name},'Line_Friend_'+h.name.replace(/[^a-z0-9_-]/gi,'_'));
case 'import':case 'importC':return loadJSON(a);
case 'restore':if(incoming){preventOverwrite=false;db=incoming;incoming=null;fillSettings();save();applyVol();resize();sanctuary()}return;
case 'map':return atlas();
case 'page':return switchPage(k);
case 'mission':if(run)sanctuary();return brief(n);
case 'duel':return brief(n,true);
case 'go':return trekGo(n);case 'goTrial':return gameStart(n,true);
case 'practice':return gameStart(0,false,true);
case 'onward':{let x=run.id+1;sanctuary();mapV.fresh=x-1;return brief(x)}
case 'retry':if(run.page)return startPage();if(run.stage.tomo)return tomoStart();if(run.trek&&!run.stars){if(run.victory===false)resting(h);return trekRetry()}if(run.trek)return trekGo(run.id);if(run.victory===false)resting(h);return gameStart(run.id,run.trial,run.training,run.ring);
case 'pause':return pauseMenu();
case 'battleGuide':guide();modalBack=pauseMenu;return;
case 'bridge':return bridgeCast();
case 'sketch':return beginSketch();
case 'team':return teamMenu();
case 'active':db.active=n;save();return sanctuary();
case 'retire':return promptYes('Retire '+esc(h.name)+'?', 'This permanently removes this friend and their drawing history from the current sanctuary.','removeFriend','Retire',teamMenu);
case 'removeFriend':if(db.team.length>1){db.team.splice(db.active,1);db.active=0;save();sanctuary()}return;
case 'history':return historyMenu();
case 'version':{let v=copy(h);let p=copy(h.past[n]);studio(v,'home');ed.parts=p;findLegacyPairs();ed.sel=p[0].id;ed.dirty=true;rebuild();studioUI();fit();return}
case 'stats':return growthMenu(evoReady(h)&&!starsLeft(h)?'evo':'grow');
default:if(partnerAction(a,k)||growAction(a,k)||fightAction(a,k))return;if(ed)studioAction(a,k)
}}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-do]');if(!b||b.disabled)return;sound();action(b.dataset.do,b)});
document.addEventListener('input',ev=>{
let a=ev.target,v=+a.value,h=hero();if($('v'+a.id))$('v'+a.id).textContent=Math.round(v*100)/100;
if(a.id==='customcolor'){ed.col=a.value;document.querySelectorAll('.palette button').forEach(b=>b.classList.remove('pick'))}
if(a.id==='pull')ed.pull=v;if(a.id==='brush')ed.size=v;if(a.id==='drawSize')ed.depth=v;if(a.id==='tubeWidth')ed.tube=v;
});
document.addEventListener('change',e=>{
let a=e.target,v=+a.value,h=hero();
if(a.dataset.task){db.team[+a.dataset.task].task=v;save();return}
switch(a.id){
case 'difficulty':cfg().difficulty=v;save();break;
case 'quality':cfg().quality=v;save();resize();break;
case 'score':cfg().score=v;save();break;
case 'region':atlas(v);break;
case 'planeMode':ed.axis=v;ed.guides=true;ed.pin=null;studioUI();break;
case 'pairMode':ed.pairMode=v;studioUI();break;
case 'drawType':ed.type=v;ed.hints=null;studioUI();break;
case 'drawForm':ed.form=v;if(v===3)ed.shape=0;ed.pin=null;studioUI();break;
case 'assign':if(selected().rg){toast('Bones keep their own role.');studioUI();break}checkpoint();selected().type=roles[v];syncPairs([selected()],'role');rebuild();studioUI();break;
}
});
let penActive=false,pressHome=null;
document.addEventListener('pointerdown',e=>{
let t=e.target,x=e.clientX,y=e.clientY,id=e.pointerId;
if(paused)return;
if(t===cv){
e.preventDefault();if(e.pointerType==='touch'&&penActive)return;
if(e.pointerType==='pen'){penActive=true;if(gesture||stroke&&pointers.get(stroke.id)?.kind==='touch'){pointers.clear();if(stroke?.snap)restoreEdit(stroke.snap);stroke=null;gesture=null}}
cv.setPointerCapture(id);pointers.set(id,{x,y,kind:e.pointerType});
if(ed){if(!mvDown(e))studioDown(e)}
else if(home)pressHome={x,y,yaw:home.yaw};
else if(run&&touchPlay(e))0;else if(run){routeId=id;if(run.sketch)run.line=[ground(x,y)];else command(x,y)}
return}
if(run){
let b=t.closest('[data-key]');if(b){e.preventDefault();b.setPointerCapture(id);touches.set(id,b.dataset.key);startAction(b.dataset.key)}
else if(t.id==='stick'&&stickId===null){t.setPointerCapture(id);stickAt(e)}}
});
cv.addEventListener('pointerleave',()=>{hover=null});document.addEventListener('pointermove',e=>{
let id=e.pointerId;if(paused)return;if(ed&&ed.mode===2&&e.pointerType==='mouse')hover=e.target===cv?[e.clientX,e.clientY]:null;
if(id===stickId&&run){stickUpdate(e);return}
if(pointers.has(id))pointers.set(id,{x:e.clientX,y:e.clientY,kind:e.pointerType});
if(ed&&(pointers.has(id)||e.pointerType==='pen'&&!e.buttons&&e.target===cv)){if(!mvMove(e))studioMove(e)}
if(home&&pressHome&&pointers.has(id))home.yaw=pressHome.yaw+(e.clientX-pressHome.x)*.012;
if(run?.sketch&&id===routeId){let v=ground(e.clientX,e.clientY);if(run.line.length<256&&dst(run.line.at(-1),v)>.044)run.line.push(v);return}if(run&&id===routeId&&!run.lock&&pointers.has(id))run.route=ground(e.clientX,e.clientY)
});
function pointerEnd(e,cancel){
let id=e.pointerId;if(e.pointerType==='pen')penActive=false;

if(id===stickId){let q=stickEnd();/* a quick tap on the grass is still a tap on the grass */if(q?.cv&&!cancel&&run&&q.far<9&&performance.now()-q.t0<230)command(e.clientX,e.clientY)}
if(id===routeId){if(run?.sketch&&!cancel)finishSketch();routeId=null;}
if(touches.has(id)){endAction(touches.get(id));touches.delete(id)}
if(!pointers.has(id))return;
pointers.delete(id);
if(ed&&!mvUp(e,cancel))studioUp(e,cancel);
if(home&&pressHome){if(!cancel&&HY(e.clientX-pressHome.x,e.clientY-pressHome.y)<9)pet();pressHome=null}}
document.addEventListener('pointerup',e=>pointerEnd(e,false));document.addEventListener('pointercancel',e=>pointerEnd(e,true));
cv.oncontextmenu=e=>e.preventDefault();cv.addEventListener('wheel',e=>{if(ed&&!paused){e.preventDefault();ed.span=clamp(ed.span*Math.exp(e.deltaY*.001),.18,55);studioCamera()}},{passive:false});
let keymap={KeyJ:'attack',KeyK:'charge',KeyL:'cast',Space:'dash',KeyE:'jump',KeyV:'jump',KeyU:'pa',KeyI:'pb',KeyT:'team',KeyG:'sign',KeyH:'fly',KeyQ:'swap',KeyC:'climb',KeyR:'shift',ShiftLeft:'guard',ShiftRight:'guard'};
window.addEventListener('keydown',e=>{
if(e.target.id==='bname'&&e.key==='Enter'){e.target.blur();return}if(e.target.matches('input,select'))return;if(trip)return;if(e.code==='Escape'){if(paused){if(dlg.querySelector('[data-do=close]'))close()}else if(run)pauseMenu();else if(ed)studioAction('exitStudio');return}if(paused)return;
if(ed&&(e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();studioAction(e.shiftKey?'redo':'undo');return}
keys[e.code]=true;if(!run||e.repeat)return;if(/^Digit[1-4]$/.test(e.code))giveOrder(Object.keys(orders)[+e.code[5]-1]);if(keymap[e.code]){e.preventDefault();startAction(keymap[e.code])}});
window.addEventListener('keyup',e=>{delete keys[e.code];if(keymap[e.code])endAction(keymap[e.code])});
window.addEventListener('blur',()=>{clearKeys();penActive=false});
document.addEventListener('input',e=>{let k=e.target.dataset?.vol;if(!k)return;cfg()[k]=+e.target.value;soundStart();applyVol();save(true);if(k==='svol')sfx('coin')});
document.addEventListener('visibilitychange',()=>{if(document.hidden){ac?.suspend();if(run&&!paused)pauseMenu();save(true)}else if(usedSound)soundStart()});
window.addEventListener('resize',()=>{resize();if(ed){if(ed.show)showUI();else{studioUI();fit()}}if(run)cameraGame(1)});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();toast('Graphics paused. Waiting for the display to recover.',6000);if(run&&!paused)pauseMenu()});
