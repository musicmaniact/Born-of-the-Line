/* ================================================================
   TOMORROW'S PAGES · an endless book. Every page offers three doors:
   a land, a job, a twist, and a gift that lasts for the whole book.
   db.tomo = {best, runs, turned, day, dayBest, ms, run}
   ================================================================ */
let tomoOn=false;
const twists={
 none:['Plain page','“This one is just a page. I got tired.”',''],
 rush:['Quick pencil','“I drew these really fast.”','Foes move and strike 20% faster.'],
 heavy:['Heavy ink','“I pressed too hard.”','Foes have 40% more life.'],
 swarm:['Doodle pile','“I couldn’t stop.”','Three more foes, each with less life.'],
 big:['Drawn too big','“I ran out of room.”','Every foe is huge and tough.'],
 tiny:['Drawn too small','“Look closely.”','Two more foes. All of them tiny and quick.'],
 blank:['Not colored in','“I left this one for you.”','Color only reaches as far as you do.'],
 glass:['Thin paper','“Careful. It tears.”','You and your foes both hit 45% harder.']};
const gifts={
 sharp:['Sharp pencil','Strikes do 16% more damage.','sword'],
 wet:['Wet ink','Magic does 20% more damage.','spark'],
 thick:['Thick paper','25% more life.','heart'],
 quick:['Quick hand','Move 9% faster. Stamina returns faster.','dash'],
 long:['Long line','Your strikes reach 12% farther.','target'],
 blot:['Blotting paper','Each foe you beat gives back 4% of your life.','heart'],
 spare:['Spare ink','Mana returns twice as fast.','spark'],
 keen:['Keen eye','9% more critical hits.','star'],
 cover:['Hard cover','Take 10% less damage.','shield'],
 second:['Second try','Get back up once when you fall.','undo'],
 tea:['Cup of tea','Heal 60% of your life now.','heart']};
const tomoMarks=[[3,20,'Bookmark'],[5,40,'Start every book with one gift'],[10,80,'Start every book with two gifts'],[15,120,'Dog-eared corner'],[20,200,'Page turner'],[30,300,'The whole shelf']];
const tomoData=()=>db.tomo&&typeof db.tomo==='object'?db.tomo:(db.tomo={best:0,runs:0,turned:0,ms:0});
const tomoOpen=()=>charm(0),tomoRun=()=>tomoData().run,giftN=k=>(tomoRun()?.g||[]).filter(x=>x===k).length;
const today=()=>{let d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()},dayName=n=>new Date(Math.floor(n/10000),Math.floor(n/100)%100-1,n%100).toLocaleDateString('en-US',{month:'long',day:'numeric'});
function cleanTomo(d){let t=d?.tomo;if(t===undefined)return;if(!t||typeof t!=='object'||Array.isArray(t)){delete d.tomo;return}let I0=(v,m=1e6)=>Number.isInteger(v)&&v>=0&&v<=m?v:0,o={best:I0(t.best),runs:I0(t.runs),turned:I0(t.turned),ms:I0(t.ms,99)};if(t.day){o.day=I0(t.day,1e8);o.dayBest=I0(t.dayBest)}
 let r=t.run;if(r&&typeof r==='object'&&Number.isInteger(r.seed)&&Number.isInteger(r.n)&&r.n>0&&r.n<1e4&&Array.isArray(r.g)&&r.g.length<=2e3&&r.g.every(k=>Object.hasOwn(gifts,k))&&r.hp>0&&r.hp<=1)o.run={seed:r.seed>>>0,n:r.n,g:r.g,hp:r.hp,day:I0(r.day,1e8),lv:clamp(I0(r.lv,100),1,100),used:I0(r.used,999),k:I0(r.k),h:typeof r.h==='string'?r.h.slice(0,14):''};d.tomo=o}
/* three doors, always the same three for the same book and page */
function tomoDoors(){let r=tomoRun(),R=seed(r.seed+r.n*7919),boss=r.n%5===0,out=[],usedT=[],usedG=[],usedI=[],tw=Object.keys(twists).slice(1),gk=Object.keys(gifts);
 for(let j=0;j<3;j++){let id;for(let q=0;q<40;q++){id=Math.floor(R()*60);let s=getStage(id);if(s.boss===boss&&!usedI.includes(s.i))break}let s=getStage(id);usedI.push(s.i);let ok=tw.filter(k=>!usedT.includes(k)&&(!boss||['rush','heavy','blank','glass'].includes(k))),t=r.n===1&&j===0?'none':boss&&j===2?'none':ok[Math.floor(R()*ok.length)];usedT.push(t);let gl=gk.filter(k=>!usedG.includes(k)&&(k!=='tea'||j===1)&&(k!=='second'||r.n%3===0)),g=gl[Math.floor(R()*gl.length)];usedG.push(g);out.push({id,t,g})}return out}
const tomoLevel=()=>{let r=tomoRun();return max(1,round((r.lv-6)*.86+(r.n-1)*2.1+(r.n>12?(r.n-12)*1.6:0)))};
function tomoStage(id){let r=tomoRun(),d=tomoDoors()[r.door||0];return {...getStage(id),danger:tomoLevel(),title:'Page '+r.n+' · '+getStage(id).title,tomo:{n:r.n,t:d.t,g:d.g}}}
function tomoNew(day){let t=tomoData(),h=hero();if(t.run&&!t.run.asked){t.run.asked=1;return promptYes('Start a new book?','You are on page '+t.run.n+' of another one. Starting over closes it.','tomoNew:'+(day?1:0),'Start over',tomoMenu)}
 let d=today();t.run={seed:(day?d*2654435761:Math.floor(rnd(2**31)))>>>0,n:1,g:[],hp:1,day:day?d:0,lv:h.lv,used:0,k:0,h:h.id};t.runs++;let R=seed(t.run.seed+5),free=Object.keys(gifts).filter(k=>k!=='tea');for(let i=0;i<(t.best>=10?2:t.best>=5?1:0);i++)t.run.g.push(free[Math.floor(R()*free.length)]);save(true);tomoPick()}
function giftRow(){let r=tomoRun(),c={};for(let k of r.g)c[k]=(c[k]||0)+1;let l=Object.entries(c);return l.length?`<div class="giftRow">${l.map(([k,n])=>`<span title="${esc(gifts[k][1])}">${I(gifts[k][2],14)}${gifts[k][0]}${n>1?' ×'+n:''}</span>`).join('')}</div>`:''}
function tomoStart(){let r=tomoRun();if(!r)return tomoMenu();tomoOn=true;try{gameStart(tomoDoors()[r.door||0].id)}finally{tomoOn=false}let q=run,s=q.stage.tomo;q.p.hp=max(1,q.s.life*r.hp);if(s.t==='blank'&&!q.giant)blankPage();if(!q.guard)hint(twists[s.t][1]+' '+twists[s.t][2],5)}
/* the twist and the gifts */
function gifted(s,h){let r=db.tomo?.run,me=hero();if(!r||!(tomoOn||run?.stage.tomo)||!me||h.id!==me.id)return s;let n=k=>giftN(k),tw=run?.stage.tomo?.t||(tomoOn?tomoDoors()[r.door||0].t:'');
 s.power=round(s.power*1.16**n('sharp')*(tw==='glass'?1.45:1)*10)/10;s.magic=round(s.magic*1.2**n('wet')*(tw==='glass'?1.45:1)*10)/10;s.life=round(s.life*(1+.25*n('thick')));s.speed=min(9,s.speed*1.09**min(4,n('quick')));s.re*=1.25**n('quick');s.range*=1.12**min(4,n('long'));s.crit=min(.75,s.crit+.09*n('keen'));s.armor=min(.75,1-(1-s.armor)*.9**n('cover'));return s}
function tomoFoe(o){let t=run.stage.tomo?.t;if(!t||o.dummy)return;let k=(hp,at=1,fast=1,sc=1)=>{o.hp=o.max=round(o.max*hp);o.atk=round(o.atk*at);if(fast!==1)o.fast=fast;if(sc!==1&&!o.gk&&!o.boss){o.scale*=sc;o.art.g.scale.multiplyScalar(sc);o.sh.scale.multiplyScalar(sc)}};
 ({rush:()=>k(1,1,1.2),heavy:()=>k(1.4),swarm:()=>k(.68),big:()=>k(1.45,1.15,.92,1.4),tiny:()=>k(.62,.85,1.18,.68),glass:()=>k(1,1.45)})[t]?.()}
const tomoMore=()=>({swarm:3,tiny:2})[run?.stage.tomo?.t]||0;
function blankPage(){let r=run,skip=new Set([r.p.m.root,r.p.sh,r.ally?.m.root,r.guard?.g,...r.enemies.map(e=>e.g)]);for(let v of inkWave.value)v.set(0,0,0,0);paperHide.value=0;let go=o=>{if(skip.has(o))return;if(o.isMesh&&o.material.isMeshBasicMaterial&&!(o.material.map))o.material=paperMat(o.material);for(let c of o.children)go(c)};go(sc);sky(.12);r.blank=.1}
function tomoTick(dt){let r=run;if(r.blank){r.blank=min(r.victory?40:4.6,r.blank+dt*(r.victory?16:5));inkWave.value[0].set(r.p.x,r.p.z,r.blank,.35);if(r.victory)sky(clamp(r.blank/16,.12,1))}}
function tomoSave(){let r=run,q=tomoRun();if(!r.stage.tomo||!q||giftN('second')<=q.used)return false;q.used++;r.p.hp=round(r.s.life*.6);r.p.inv=2.6;r.stun=.2;burst(r.p.x,r.p.z,'#ffe792',3,.6);for(let e of r.enemies)if(!e.prop&&!e.limb&&!e.boss&&dst(e,r.p)<4)stepTo(e,az(r.p,e),2);floatAt(r.p,'Second try!','#ffe792',2.5,20);sfx('win');return true}
function tomoDone(){let grown=settleGrowth(),r=run,h=hero(),t=tomoData(),q=t.run,win=r.victory,d=r.stage.tomo;h.hits+=r.stats.hits;h.casts+=r.stats.casts;h.blocks+=r.stats.blocks;
 if(!q)return sanctuary();
 if(win){h.wins++;h.bond+=1;t.turned++;q.k+=r.kills;let xp=round((60+r.stage.danger*6)*.7),pearls=4+Math.floor(d.n/2)+(r.stage.boss?8:0),up=train(h,xp);db.pearls+=pearls;let hp=clamp(r.p.hp/r.s.life,.05,1);q.g.push(d.g);hp=min(1,hp+.14+(r.stage.boss?.2:0)+(d.g==='tea'?.6:0));if(d.g==='tea')q.g.pop();q.hp=round(hp*1e3)/1e3;let done=q.n++;delete q.door;delete q.asked;
  let old=t.best;t.best=max(t.best,done);if(q.day===today()){if(t.day!==q.day){t.day=q.day;t.dayBest=0}t.dayBest=max(t.dayBest,done)}
  let mk=tomoMarks.filter((m,i)=>done>=m[0]&&!(t.ms>>i&1));for(let m of mk){t.ms|=1<<tomoMarks.indexOf(m);db.pearls+=m[1]}save();
  sanctuary();return tomoPick(`<div class="sect dark hudstats"><div>Pearls<b>+${pearls}</b></div><div>Experience<b>+${xp}</b></div><div>Gift<b class="giftIn">${gifts[d.g][0]}</b></div></div>${up?`<p class="small"><b>${esc(h.name)} reached level ${h.lv}.</b></p>`:''}${done>old&&old>0?'<p class="small"><b>A new best.</b></p>':''}${mk.map(m=>`<p class="small"><b>Page ${m[0]}: ${m[2]}.</b> +${m[1]} pearls</p>`).join('')}`)}
 let n=q.n-1,pearls=n*3;db.pearls+=pearls;t.last={n,day:q.day,k:q.k,g:q.g.length,h:h.name};let best=n>=t.best&&n>0;delete t.run;save();return bookDone({q,n,pearls,grown,best,h,r})}
function tomoShare(){let l=tomoData().last;if(!l)return;let s=`Born of the Line · ${l.day?dayName(l.day)+'’s book':'Tomorrow’s Pages'}\n${l.h} turned ${l.n} ${l.n===1?'page':'pages'} and beat ${l.k} foes. Can you get further?`;(navigator.clipboard?.writeText(s)||Promise.reject()).then(()=>toast('Copied. Paste it to your family.'),()=>modal('Your result',`<textarea class="codeBox" readonly>${esc(s)}</textarea>`))}
function tomoAct(a,k){switch(a){case 'tomo':tomoMenu();return true;case 'tomoNew':tomoNew(+k);return true;case 'tomoGo':tomoPick();return true;case 'tomoDoor':{let r=tomoRun();if(!r)return true;r.door=+k;close(true);tomoStart();return true}case 'tomoShare':tomoShare();return true}return false}
