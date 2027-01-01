/* ================================================================
   the page itself
   ================================================================ */
let pageOn=false,pageNew=false,inputKind=matchMedia?.('(pointer:coarse)').matches?'touch':'key';
const setInput=k=>{if(k!==inputKind){inputKind=k;if(run?.page)teach()}};
window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen')setInput('touch')},true);
window.addEventListener('keydown',e=>{if(run&&!e.target.matches?.('input'))setInput('key')},true);
const paperStage=()=>({...getStage(0),id:0,type:5,boss:false,paper:1,title:'The first page',danger:1});
function startPage(){pageOn=true;try{gameStart(0)}finally{pageOn=false}openPage()}
const pageGap={z:8,d:.8},pageWall=.6;
function paperPlan(){let w=world.w,L=world.l,o={pieces:[{k:'fence',x:0,z:pageWall,sd:1},{k:'row',x:0,z:pageWall,sd:1,n:3}],pits:[{x:0,z:pageGap.z,w:w+2,d:pageGap.d}],clear:[{x:0,z:pageWall,w,d:.7},{x:1.6,z:12.4,w:.8,d:.8},{x:0,z:-3.4,w:.9,d:.9},{x:0,z:-17.6,w:2,d:1.6}],w,l:L};return o}
const pageBeats=[
 {k:'walk',x:1.6,z:12.4,t:['Walk to the star'],how:{touch:'Drag the round pad, or tap the ground',key:'<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or the arrow keys',pad:'Left stick'},r:7.4},
 {k:'jump',x:-1.2,z:4.4,t:['Jump over the gap'],how:{touch:'Run at it and tap <b>Jump</b>',key:'Run at it and press <kbd>E</kbd>',pad:'Run at it and press <kbd>RB</kbd>'},btn:'jump',r:9},
 {k:'smash',x:0,z:-3.4,t:['Smash through'],how:{touch:()=>'Hold <b>'+esc($('act-attack').childNodes[1]?.nodeValue||'Strike')+'</b>',key:'Hold <kbd>J</kbd>',pad:'Hold <kbd>A</kbd>'},btn:'attack',r:9},
 {k:'fight',z:-8.6,t:['Red means it is about to hit'],how:{touch:()=>'Step out of it, or tap <b>Dash</b>. Then <b>'+esc($('act-attack').childNodes[1]?.nodeValue||'Strike')+'</b>.',key:'Step out of the red, or press <kbd>Space</kbd>. Then strike.',pad:'Step out of the red, or press <kbd>B</kbd>. Then strike.'},btn:'dash',r:9},
 {k:'power',z:-13.2,t:['Now use your own power'],btn:'pa',r:9},
 {k:'heart',x:0,z:-17.6,t:['Bring the color back'],how:{touch:'Walk into the ink',key:'Walk into the ink',pad:'Walk into the ink'},r:80}];

/* colour runs out from every place that wakes */
const inkWave={value:Array.from({length:6},()=>new T.Vector4(0,0,0,0))},paperMats=new WeakSet,paperHide={value:0};
function paperMat(m){if(paperMats.has(m))return m;if(m.userData.keep){m=m.clone();m.userData={...m.userData,keep:false}}paperMats.add(m);let old=m.onBeforeCompile,key=m.customProgramCacheKey?.bind(m),k0='';try{k0=key?.()||''}catch{}
 m.onBeforeCompile=(s,r)=>{old?.call(m,s,r);s.uniforms.uWave=inkWave;s.uniforms.uHide=paperHide;
  s.vertexShader='varying vec3 vPw;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vPw=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 vPw;uniform vec4 uWave[6];uniform float uHide;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{
  vec2 q=vPw.xz;float wob=.42*sin(q.x*2.1+q.y*1.3)+.3*sin(q.y*3.7-q.x*1.9)+.16*sin(q.x*7.+q.y*6.),k=0.,rim=0.;
  for(int i=0;i<6;i++){float R=uWave[i].z,d=distance(q,uWave[i].xy)+wob+vPw.y*.3;if(R>.05){float a=1.-smoothstep(R-.12,R+.02,d);k=max(k,a);rim=max(rim,uWave[i].w*(1.-smoothstep(.0,.55,abs(d-R))));}}
  if(uHide>.5&&k<.5&&rim<.03)discard;
  float L=dot(outgoingLight,vec3(.3,.59,.11));
  vec3 pap=mix(vec3(.50,.47,.40),vec3(.93,.885,.76),smoothstep(.03,.55,L));
  if(vPw.y<.09)pap=mix(pap,vec3(.42,.62,.75),.34*(1.-smoothstep(.02,.045,abs(fract(vPw.z*.9)-.5))));
  outgoingLight=mix(pap,outgoingLight,k)+vec3(1.,.93,.62)*rim*.55;}
  #include <opaque_fragment>`)};m.customProgramCacheKey=()=>k0+'|paper';m.needsUpdate=true;return m}
function raisePage(){let r=run,skip=r.p.m.root;for(let v of inkWave.value)v.set(0,0,0,0);paperHide.value=0;
 let go=o=>{if(o===skip||o===r.p.sh)return;if(o.isMesh&&o.material.isMeshBasicMaterial)o.material=paperMat(o.material);for(let c of o.children)go(c)};go(sc);
 if(world.motes)world.motes.o.visible=false;r.page={i:-1,waves:[],trail:[],tone:0,falls:0,moved:0};r.p.hp=r.s.life;r.sel.visible=false;sky(0);
 /* the inkwell at the end of the page */
 let g=grp(sc,0,0,-17.6);obj(g,unitCylinder,'#1d2f4a',0,.1,0,1.5,.2,1.5,true);r.page.ink=obj(g,unitCylinder,'#ffb52e',0,.17,0,1.24,.12,1.24);r.page.well=g;pageStep()}
function sky(k){if(world?.sky){world.sky.U.pap.value=1-k;world.sky.show(true)}let a=(c,d)=>'#'+C(c).lerp(C(d),k).getHexString();cv.style.background=`linear-gradient(${a('#f4ecd6','#61c6f0')},${a('#fbf5e4','#fff1b4')})`}
function ownPower(){let r=run,P=r.pw||{},c=['b','a'].filter(k=>P[k]),k=c.sort((x,y)=>P[y].R*(P[y].mp?2:1)-P[x].R*(P[x].mp?2:1))[0];return k?{k:'p'+k,q:P[k]}:null}
function teach(){let r=run,g=r.page,b=pageBeats[g.i],el=$('teach');if(!b){el?.remove();return}
 let how=b.how?.[inputKind];if(typeof how==='function')how=how();let t=b.t[0],bt=b.btn;if(b.k==='power'){let q=ownPower();if(q){let K=q.k==='pa'?{touch:'<b>'+esc($('act-pa').childNodes[1]?.nodeValue||'Power')+'</b>',key:'<kbd>U</kbd>',pad:'<kbd>Select</kbd>'}:{touch:'<b>'+esc($('act-pb').childNodes[1]?.nodeValue||'Power')+'</b>',key:'<kbd>I</kbd>',pad:'<kbd>D-pad right</kbd>'};t=powName(q.q)+' is your power';how=(inputKind==='touch'?'Tap ':'Press ')+K[inputKind]+' when it comes close';bt=q.k}else{t='A bigger one';bt='attack';how={touch:'Keep hitting. <b>Dash</b> out of the red',key:'Keep hitting. <kbd>Shift</kbd> dashes out of the red',pad:'Keep hitting. Dash out of the red'}[inputKind]}}
 if(!el){el=document.createElement('div');el.id='teach';ui.append(el)}el.innerHTML=`<div><b>${esc(t)}</b><span>${how}</span></div>${btn('pageSkip','Skip','','btn smallbtn')}`;el.classList.remove('in');void el.offsetWidth;el.classList.add('in');
 for(let x of ui.querySelectorAll('.playFoot .want'))x.classList.remove('want');if(bt)$('act-'+bt)?.classList.add('want');
 $('goal').classList.add('off');ui.querySelector('.playHead .flex').classList.add('learnH');let f=ui.querySelector('.playFoot');f.classList.add('learn');for(let j=0;j<6;j++)f.classList.toggle('l'+j,g.i>=j);$('stick').classList.toggle('want',b.k==='walk'&&inputKind==='touch')}
function inkTrail(x,z){let r=run,p=r.p,g=r.page;for(let q of g.trail)if(!q.gone)q.gone=.01;let n=max(3,Math.floor(HY(x-p.x,z-p.z)/.62)),a=az(p,{x,z});for(let i=1;i<n;i++){let t=i/n,o=sin(t*PI*2)*.35*min(1,n/8),u=mix(p.x,x,t)+cos(a)*o,v=mix(p.z,z,t)-sin(a)*o;if(abs(v-pageGap.z)<pageGap.d+.2)continue;let m=obj(sc,unitBox,flat('#22344c'),u,.05,v,.1,.03,.32);m.rotation.y=a+.3*cos(t*PI*2);m.scale.setScalar(.001);g.trail.push({m,x:u,z:v,t:-i*.055})}}
function pageStep(){let r=run,g=r.page,b=pageBeats[++g.i],p=r.p;g.t=0;if(!b)return;
 if(b.x!==undefined&&b.k!=='heart'){let k=relic(sc,b.x,b.z,0,'#ffcf31');k.entry=ring(b.x,b.z,1.02,'#ffef98',.9,.09,.055);k.progress=0;k.y=0;r.pickups=[k];g.star=k}
 if(b.k==='fight')for(let x of [-1.7,1.7]){let o=spawn(x,b.z-abs(x)*.2+(x>0?-1.1:0),0,false);o.hp=o.max=round(r.s.power*(x<0?2.6:3.4));o.atk=round(r.s.life*.07);o.cd=1.1;o.origin={x,z:b.z};burst(x,b.z,'#22344c',1.8,.5)}
 if(b.k==='power'){let o=spawn(0,b.z,3,false);o.scale*=1.45;o.art.g.scale.multiplyScalar(1.45);o.sh.scale.multiplyScalar(1.4);o.hp=o.max=round(r.s.power*7);o.atk=round(r.s.life*.09);o.alert=true;o.cd=1.5;burst(0,b.z,'#22344c',3,.6);foeVoice(o,'roar',.3,.35)}
 if(b.k==='heart'){r.pickups=[{x:0,z:b.z,hp:1,g:grp(sc),a:grp(sc),done:false}]}
 inkTrail(b.x??0,b.z);teach()}
function wakeInk(x,z,R){let g=run.page,i=g.waves.length;if(i>5)return;g.waves.push({x,z,R,r:0});burst(x,z,'#ffe792',2.4,.6);spark(x,.6,z,'#ffd54a',10);sting(R>20?'win':'find')}
function beatDone(){let r=run,g=r.page,b=pageBeats[g.i],k=g.star;if(k&&!k.done){k.done=true;dispose(k.g);dispose(k.entry)}g.star=null;r.pickups=[];wakeInk(b.x??r.p.x,b.z,b.r);heal(r.s.life*.25);r.p.mp=r.s.mp;r.p.st=r.s.sta;if(r.p.hp>0&&g.i%2===1)speakAs(r.h.parts,'glad',.22,.26,r.p.x,0);
 if(b.k==='heart'){db.first=1;save(true);g.done=1;$('teach')?.remove();if(world.motes)world.motes.o.visible=true;r.victory=true;r.ending=4.2;r.steps.push({t:.5,do:()=>speakAs(r.h.parts,'glad',.42,.36,r.p.x,0)});burst(r.p.x,r.p.z,'#ffe792',4,.8);return}
 pageStep()}
function pageRun(dt){let r=run,g=r.page,p=r.p,b=pageBeats[g.i];pageInk(dt);if(!b||g.done)return;g.t+=dt;p.st=max(p.st,r.s.sta*.35);
 let k=g.star;if(k&&!k.done){k.a.rotation.y=r.time*1.8;k.a.position.y=.98+.125*sin(r.time*3)}
 if(b.k==='power'&&g.t>.5){let q=ownPower();if(q&&p.mp<(q.q.mp||0)+2)p.mp=r.s.mp;if(r.pcd>1.4)r.pcd=1.4}
 if(b.k==='jump'&&(r.falls||0)>=2&&!g.plank){g.plank=1;let q=grp(sc);for(let j=-4;j<=4;j++)obj(q,unitBox,j%2?'#c9864d':'#db9e55',0,.03,pageGap.z+j*.24,2.2,.12,.215,true);r.land.solids.push({x:0,z:pageGap.z,w:1.1,d:1.1,h:.03,ground:1});burst(0,pageGap.z,'#ffe792',2,.5);sfx('wood');hint('A bridge, in case you want one. You can practice the jump later.',4)}
 let foes=r.enemies.filter(e=>!e.prop),ok=b.k==='fight'||b.k==='power'?g.t>.3&&!foes.length:b.k==='heart'?dst(p,b)<1.7:dst(p,b)<1.35;
 if(!ok&&b.x!==undefined&&b.k!=='heart'&&p.z<b.z-2.6)ok=true;
 if(ok)beatDone()}
function pageInk(dt){let r=run,g=r.page;g.waves.forEach((w,i)=>{w.r=min(w.R,w.r+dt*(w.R>20?13:7)*(.35+.65*min(1,w.r/2+.2)));inkWave.value[i].set(w.x,w.z,w.r,w.r<w.R?1:max(0,inkWave.value[i].w-dt*2.5))});
 let big=g.waves.find(w=>w.R>20),want=big?clamp(big.r/18,0,1):g.waves.length*.05;if(abs(want-g.tone)>.002){g.tone=want;sky(want)}
 if(g.ink){g.ink.position.y=.17+.02*sin(r.time*3)}
 g.trail=g.trail.filter(q=>{q.t+=dt;if(!q.gone&&dst(q,r.p)<.75)q.gone=.01;if(q.gone){q.gone+=dt*4;if(q.gone>=1){dispose(q.m);return false}}let v=clamp(q.t*6,0,1)*(q.gone?1-q.gone:1)*(1+.12*sin(r.time*5-q.z));q.m.scale.set(.1*v+.0001,.03,.32*v+.0001);return true})}
/* nobody loses on the first page */
function pageSave(){let r=run,p=r.p;if(!r.page)return false;p.hp=round(r.s.life*.7);p.inv=2.6;r.stun=.2;burst(p.x,p.z,'#9effaf',3,.6);for(let e of r.enemies)if(!e.prop&&dst(e,p)<5){stepTo(e,az(p,e),2.4);e.cd=max(e.cd||0,1.6)}hint('Up you get. Watch for the red, then step away.',3);speakAs(r.h.parts,'ask',.2,.3,p.x,0);return true}
const pageLabel=()=>`The first page<small>${['Walk','Jump','Smash','Fight','Power','Color'][min(5,run.page.i)]} · ${min(6,run.page.waves.length)} / 6 awake</small>`;

function pageAct(a){switch(a){
 case 'first':firstDraw();return true;
 case 'firstPage':if(!hero())return firstDraw(),true;startPage();return true;
 case 'pageSkip':db.first=1;save(true);sanctuary();toast('You can play the first page again from Help.',3000);return true;
 case 'pageNext':{let n=nextStage();sanctuary();brief(n);return true}}return false}
/* ---------- the walk home: the same motif, this time all the way up and all the way back ---------- */
song('curtain',{bpm:108,k:0,form:'AABA',ch:{A:'1 5 6 4 1 4 5 1',B:'4 5 3 6 2 5 1 5'},L:[
 ['flute','mel',{A:"1-5-4-3-|2---5---|6-1'-7-6-|4---6---|5-1'-7-5-|6-4-1'-6-|5-7-2'-7-|1'-------",B:"6-1'-6-4-|7-2'-7-5-|5-7-3'-7-|1'---6---|4-6-2'-6-|5-7-2'-7-|3'-1'-5-3-|2---5---"},.4,.12,0,{o:1}],
 ['strings','mel',{B:"4-------|5-------|3-------|6-------|4-------|5-------|5-------|5-------"},.2,-.1,0,{o:0}],
 ['nylon','arp','1.3.5.3.|1.5.3.5.',.34,-.25],['harp','arp',{A:'....5.4.|......5.',B:'1.3.5.3.|1.5.3.5.'},.2,.3,0,{o:1}],['bass','bass','1---5---|1---5-a-',.5],['strings','pad','x-------',.18,-.1],
 ['brass','stab',{A:'........|........',B:'x..x..x.|x..x....'},.16,.2,0,{o:-1}],['bell','mel',{A:'1-------|........|........|........|5,-------|........|........|........',B:'........'},.16,.35,0,{o:1}],
 ['bodh','dr','x...o.x.|x..xo.x.',.42,0],['shake','dr','oxxxoxxx',.13,.3],['tamb','dr',{A:'........',B:'..x...x.'},.16,-.3]]});
songs.curtain.gn=1;
