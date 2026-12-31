/* ================================================================
   GOING PLACES · a page slides over the screen, shows where you are
   going, and slides on when that place is ready to be played
   ================================================================ */
let trip=null;
/* the pencil, drawn once and used on every page that waits */
const pencilArt=()=>`<svg class="tPen" viewBox="0 0 172 172" aria-hidden="true"><g transform="translate(8 164) rotate(-47)"><g stroke="#14324d" stroke-width="6" stroke-linejoin="round"><path d="M0 0 L36 -14 L36 14Z" fill="#f6dcae"/><path d="M36 -14 H150 V14 H36Z" fill="#ffcb5b"/><path d="M150 -14 H172 V14 H150Z" fill="#c9d6de"/><path d="M172 -14 H184 C194 -14 198 -8 198 0 C198 8 194 14 184 14 H172Z" fill="#ff8f7a"/></g><path d="M0 0 L13 -5 L13 5Z" fill="#14324d"/><path d="M40 0 H149" stroke="#d98f1f" stroke-width="3" fill="none"/></g></svg>`;
const wavy=(()=>{let l=[];for(let i=0;i<=24;i++)l.push([21+9*sin(i*.62+.4)+5*sin(i*1.31+2),i*1000/24]);return 'M'+l.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')})();
const sheetEdge=s=>`<svg class="tE ${s}" viewBox="0 0 44 1000" preserveAspectRatio="none" aria-hidden="true"><path class="f" d="${wavy}L${s==='a'?'44 1000L44 0Z':'0 1000L0 0Z'}"/><path class="s" d="${wavy}"/></svg>`;
/* something worth knowing, picked for who is going and where */
function tripTip(i,last){let h=hero(),r=[],s=h&&stats(h),add=(...t)=>r.push(...t);if(i!=null)add(wildInfo[i].say,wildInfo[i].say);if(last)add('A guardian changes its fight at half life. Watch how it winds up.');
 if(s?.wing)add('Press Fly in the air to glide. Attack on the way down to dive.');if(buddyOf())add('Tap your partner’s picture to change what it does in a fight.','Fill the team bar, then fight together with one move.');if(h?.sign)add('Your signature move fills up faster when your hits come from different parts.');
 add('Guard just before a hit lands to counter it.','Hold Heavy a little longer for a bigger hit.','Dash through an attack at the last moment and time slows down.','Every area hides one lost sketch. Listen for a soft chime near it.','Color comes back wherever you win.','Big bodies hit harder. Small bodies move faster.','Three different parts in a row make a better combo.','You can redraw your character any time. It keeps its level.','Give each part its own job under Action in the studio.','Watch the red marks on the ground. That is where it lands.');
 let n=(tripTip.n=(tripTip.n||0)+1);return r[(n*7+(tripTip.s??=Math.floor(rnd(60))))%r.length]}
/* what the page says for a stage */
function wayStage(id,k=0,b=0,o={}){let s=getStage(id,!!o.trial),l=!o.trial&&isTrek(s)?trekList(id,b):null,a=l?.[k];return {art:s.i,small:s.region,big:s.title,sub:a&&a[1]!==s.title?a[1]:s.boss?s.chief:'',n:l?.length||0,k,tip:tripTip(s.i,s.boss&&(!l||k===l.length-1)),min:k?760:1050,foes:s.i,...o}}
/* which taps lead to another place */
function wayOf(a,k){let n=+k,h=hero();switch(a){
 case 'go':return h&&wayStage(n);case 'goTrial':return h&&wayStage(n,0,0,{trial:1,small:'Guardian duel'});
 case 'trekOn':{let d=db.trek;return d&&d.id===n?wayStage(n,d.k,d.b||0):wayStage(n)}
 case 'trekTo':{let [id,x,b]=String(k).split('.').map(Number);return Number.isInteger(id)&&isTrek(getStage(id))&&canReach(id,x)?wayStage(id,x,b):null}
 case 'retry':return !run?null:run.page||run.ring||run.training||run.stage.tomo?{}:run.trek&&!run.stars?wayStage(run.id,run.trek.k,run.trek.b||0,{min:500}):wayStage(run.id,0,0,{trial:run.trial,min:600});
 case 'practice':return h?{}:null;case 'begin':return {};case 'home':return run||fin?{back:1}:null;case 'title':return run?{back:1}:null;
 case 'ringGo':{let a=ringData(),lad=k==='ladder',f=lad?a.rival:k==='guest'?challenger:db.team.find(q=>q.id===k);if(!f)return null;ringStart.k=lad?a.tier:db.team.length+Math.floor(rnd(9));return {art:ringStage(ringStart.k).i,small:lad?'The Ring · bout '+(a.tier+1):'The Ring · friendly bout',big:(h?h.name+' and ':'')+f.name,tip:tripTip(),min:700}}
 case 'hunt':{let own=db.team.find(f=>f.id===k),g=giants[n];return own||g?{art:ringStage(own?3:n).i,small:'Giants',big:own?'Giant '+own.name:g[0],sub:own?'':g[2],tip:'Hit its feet to make it stumble, then climb. Rest on level places.',min:900}:null}
 case 'tomoDoor':{let r=tomoRun(),d=r&&tomoDoors()[n];return d?{...wayStage(d.id),small:'Tomorrow’s Pages · Page '+r.n,sub:'',n:0,min:760}:null}
 case 'finale':return h?{}:null}
 return null}
/* ---------- the page itself ---------- */
function sheetUp(t){let o=t.o,d=document.createElement('div'),art=o.art!=null,n=o.n||0,at=i=>i<0?0:.13+.87*i/max(1,n-1);d.id='trip';d.className=(o.back?'back ':'')+(art?'art ':'')+(o.big?'':'bare ');
 d.innerHTML=`<div class="tS">${sheetEdge('a')}<div class="tC">${art?`<div class="tP"><img src="${postcards[o.art]}" alt=""></div><div class="tV"></div>`:''}</div>${sheetEdge('b')}
 <div class="tT"><div class="tL"><i class="tr"></i>${Array.from({length:n>1?n:0},(_,i)=>`<b class="${i<o.k?'ok':i===o.k?'on':''}" style="left:${at(i)*100}%"></b>`).join('')}<div class="tW"><div><i></i></div></div><div class="tN">${pencilArt()}</div></div>${o.big?`<small>${esc(o.small||'')}</small><h2>${esc(o.big)}</h2>${o.sub?`<p>${esc(o.sub)}</p>`:''}`:''}</div>${o.tip?`<p class="tH">${I('spark',17)}<span>${esc(o.tip)}</span></p>`:''}</div>`;
 document.body.append(d);t.el=d;let S=d.querySelector('.tS'),from=o.back?'translate3d(calc(-100% - 2px),0,0)':'translate3d(calc(100% + 2px),0,0)',line=d.querySelector('.tL'),p0=n>1?at(o.k-1):0,p1=n>1?at(o.k):1;t.at=0;
 t.line=(q,ms)=>{let a=mix(p0,p1,t.at),b=mix(p0,p1,q),w=line.clientWidth,e='cubic-bezier(.2,.6,.4,1)',go=(z,f)=>{z.style.transform=f(b);z.animate([{transform:f(a)},{transform:f(b)}],{duration:ms,easing:e})};t.at=q;go(d.querySelector('.tW'),p=>`translateX(${(p-1)*100}%)`);go(d.querySelector('.tW>div'),p=>`translateX(${(1-p)*100}%)`);go(d.querySelector('.tN'),p=>`translateX(${p*w}px)`)};t.line(0,1);
 let soft=stillness(),an=S.animate(soft?[{opacity:0},{opacity:1}]:[{transform:from},{transform:'translate3d(0,0,0)'}],{duration:soft?180:330,easing:'cubic-bezier(.22,.7,.25,1)',fill:'backwards'});if(art&&!soft)d.querySelector('.tP img').animate([{transform:'scale(1.09) translateX(1.2%)'},{transform:'scale(1.02) translateX(-1.2%)'}],{duration:7000,easing:'ease-out',fill:'forwards'});
 return Promise.race([an.finished.catch(()=>{}),nap(soft?320:560)])}
async function sheetOff(t){let d=t.el,S=d.querySelector('.tS'),soft=stillness(),to=t.o.back?'translate3d(calc(100% + 2px),0,0)':'translate3d(calc(-100% - 2px),0,0)',an=S.animate(soft?[{opacity:1},{opacity:0}]:[{transform:'translate3d(0,0,0)'},{transform:to}],{duration:soft?200:420,easing:'cubic-bezier(.6,0,.3,1)',fill:'forwards'});d.style.pointerEvents='none';sfx('page2');
 await Promise.race([an.finished.catch(()=>{}),nap(soft?360:700)]);d.remove()}
/* go somewhere: cover, bring what is needed, build, let the chip finish, look, open */
async function travel(fn,o={}){if(trip)return;if(quickTrips||document.hidden||!renderer){fn();return}
 let t=trip={o,hold:0,still:0,t0:performance.now()};clearKeys();sfx('page');
 try{let up=sheetUp(t);let need=keptRead(tripBodies(o));await up;t.hold=1;t.line(.45,520);await beat();await need;if(o.foes!=null)await rush(clayJob(foesOfPlace(o.foes,o.k&&o.k>=o.n-1)),3000);
  t.line(.8,620);await beat();fn();await beat();await warmed();t.still=1;t.hold=0;await seen(3);
  t.line(1,o.big?240:140);await nap(max(o.big?240:110,(o.min||0)-(performance.now()-t.t0)))}
 catch(e){console.error('travel',e);t.hold=0;t.err=e}
 t.still=0;t.hold=0;last=performance.now();trip=null;await sheetOff(t);if(t.err)tornPage(t.err)}
function tripBodies(o){let h=hero();if(!h)return [];let q=[h,buddyOf()].filter(Boolean),l=q.flatMap(z=>hullKeys(z.parts));if(o.back||!run&&!ed&&o.art==null)l.push(...db.team.filter(g=>g!==h).slice(-5).flatMap(z=>hullKeys(z.parts,23)));if(o.art!=null)for(let f of h.forms||[])l.push(...hullKeys(f.parts,29));return l}
/* ---------- quicker changes: the old picture is pulled away like a page ---------- */
function peelOld(kind){if(quickTrips||trip||!sc||!cam||!mode||document.hidden||!renderer||sgb)return;let c;try{if(!(ed&&ed.hub)){paintFrame();let k=min(1,1500/max(cv.width,cv.height));c=canvas(max(2,round(cv.width*k)),max(2,round(cv.height*k)));c.getContext('2d').drawImage(cv,0,0,c.width,c.height)}}catch(e){return}
 let d=document.createElement('div'),back=kind==='home'&&mode!=='title'||kind==='title';d.id='peel';d.className=back?'back':'';if(c)d.append(c);d.insertAdjacentHTML('beforeend',sheetEdge(back?'a':'b'));document.body.append(d);
 let t=trip={o:{},hold:1,peel:1};Promise.resolve().then(async()=>{try{await warmed();t.still=1;t.hold=0;await seen(2,400)}catch(e){console.warn('peel',e)}
  t.still=0;t.hold=0;last=performance.now();if(trip===t)trip=null;let soft=stillness(),an=d.animate(soft?[{opacity:1},{opacity:0}]:[{transform:'none'},{transform:back?'translate3d(106%,0,0) rotate(1.6deg)':'translate3d(-106%,0,0) rotate(-1.6deg)'}],{duration:soft?160:400,easing:'cubic-bezier(.55,.05,.3,1)',fill:'forwards'});d.style.pointerEvents='none';sfx('page2');await Promise.race([an.finished.catch(()=>{}),nap(700)]);d.remove()})}
function action(cmd,el){if(trip)return;let [a,k]=cmd.split(':'),w=quickTrips?null:wayOf(a,k);if(w)return void travel(()=>actionNow(cmd,el),w);actionNow(cmd,el)}

/* ---------- if something breaks, the player keeps the save and a way out ---------- */
let torn=0,tornAt=0;
function tornPage(e){console.error(e);if($('tornP'))return;let d=document.createElement('div');d.id='tornP';d.innerHTML=`<div class="paper"><h2>This page tore</h2><p>Something went wrong here. Everything you made is saved.</p><div class="stack"><button class="btn main" id="tornGo">Back to a safe page</button><button class="btn" id="tornRe">Start the game again</button></div></div>`;document.body.append(d);
 $('tornRe').onclick=()=>location.reload();$('tornGo').onclick=()=>{d.remove();torn=0;try{trip=null;$('trip')?.remove();run=ed=home=fin=null;paused=false;hero()?sanctuary():cover()}catch(x){location.reload()}}}
/* one bad frame is let go, a run of them is not */
function safeFrame(fn){try{fn();if(torn&&performance.now()-tornAt>900)torn=0}catch(e){let n=performance.now();if(!torn)console.error(e);tornAt=n;if(++torn===30)tornPage(e)}}
