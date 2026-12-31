/* ================================================================
   GROWTH · what you build decides what it is, what you do decides
   what it becomes. Everything ends up in one bag of numbers (mods).
   ================================================================ */
const modInfo={life:['life',1],power:['strike damage',1],magic:['magic',1],sta:['stamina',1],mp:['mana',1],re:['stamina recovery',1],speed:['speed',1],haste:['attack speed',1],range:['reach',1],armor:['armor',1],crit:['critical chance',1],critd:['critical damage',1],
 leech:['of damage returned as life',1],thorns:['of damage thrown back',1],regen:['life every second',1],burn:['chance to burn',1],arc:['chance to arc to another enemy',1],exec:['damage to weak enemies',1],ram:['of strike as dash damage',1],echo:['chance to hit twice',1],dive:['dive damage',1],
 fly:['cheaper flight',1],grip:['better grip',1],pal:['partner damage',1],kill:['stamina per defeat',0],mkill:['mana per defeat',0],wind:['Survive a fatal hit once per fight',2],dash:['cheaper dashes',1],cast:['cheaper magic',1],xp:['experience',1],shift:['faster form changes',1]};
const plainMod=new Set(['fly','dash','cast','shift','leech','thorns','regen','ram']);
const modWords=m=>Object.entries(m).filter(([k,v])=>v&&modInfo[k]).map(([k,v])=>{let [t,u]=modInfo[k];return u===2?t:(v<0?'−':plainMod.has(k)?'':'+')+(u?round(abs(v)*1000)/10+'%':abs(v))+' '+t});
const modLine=m=>modWords(m).join(' · ');
function addMods(a,b,k=1){for(let i in b)a[i]=(a[i]||0)+b[i]*k;return a}

/* ---------- families: read straight from the parts you use ---------- */
const families={
beast:{n:'Beast',c:'#c98a4b',i:'heart',kits:['claw','paw','hoof','mouthFang','tusks','snout','earPoint','earBear','earBunny','tailFox','antler','hornRam','mohawk','nose'],mats:[7,9],type:'Tail',t:[[3,{crit:.05,speed:.03}],[6,{leech:.05}],[9,{haste:.12,critd:.3}]]},
dragon:{n:'Dragon',c:'#c23a4a',i:'spark',kits:['wingBat','hornCurl','eyeSlit','spines','plates','talon','tailClub','frill','flameHead','claw','mouthFang'],mats:[6,13],type:'Tail',t:[[3,{power:.06}],[6,{burn:.25}],[9,{dive:.6,power:.08,fly:.2}]]},
machine:{n:'Machine',c:'#6f86a8',i:'gear',kits:['blaster','rifle','chainsaw','gearBig','thruster','piston','rotor','wheel','tread','radar','antenna','core','exhaust','buzzsaw','spring','tank','headlight','ballJoint','cable','mechHand','mechFoot','wingMech','wingRocket','eyeLens','drill','gatling','cannon','rocketPod','gauntlet'],mats:[1,11,12],ts:3,t:[[3,{armor:.04}],[6,{haste:.1,sta:.08}],[9,{echo:.18}]]},
undead:{n:'Undead',c:'#8f86a8',i:'eye',kits:['scythe','crown','eyeFury','cape','mask','flail','saber'],mats:[3],ts:2,t:[[3,{leech:.04}],[5,{wind:1}],[8,{exec:.4,leech:.04}]]},
insect:{n:'Insect',c:'#7a4fb5',i:'target',kits:['eyeBug','eyeStalk','mandibles','wingBug','tailSting','bladeArm','stubLeg','pincer','antenna','egg','shell'],mats:[8],leg:'bugLeg',t:[[3,{haste:.06}],[6,{burn:.2,re:.1}],[9,{echo:.2}]]},
deep:{n:'Deep',c:'#2f8391',i:'music',kits:['suckers','barnacle','finBack','earFin','shell','pincer','eyeCyclops','vines','bubble'],mats:[8,6],leg:'tentacle',t:[[2,{life:.06}],[4,{regen:.006}],[6,{range:.12,thorns:.3}]]},
knight:{n:'Knight',c:'#5a77b0',i:'shield',kits:['helmKnight','helmVisor','pauldron','pauldronSpike','chestplate','shin','bracer','belt','cape','shieldRound','shieldTower','shieldEnergy','sword','spear','axe','mace','hammer','greatsword','boot'],mats:[1],t:[[3,{armor:.03,life:.04}],[6,{thorns:.4}],[9,{power:.1,armor:.05}]]},
arcane:{n:'Arcane',c:'#8454bb',i:'star',kits:['staff','orb','hatWizard','halo','crystal','core','unicorn','inkBrush','crown','shieldEnergy','eyeCyclops','saber'],mats:[3,14,15,12],t:[[2,{magic:.08}],[4,{mp:.15,mkill:6}],[6,{arc:.2,cast:.15}]]},
grove:{n:'Grove',c:'#4c9a45',i:'heart',kits:['leaf','flower','mushroom','vines','egg','antler','crystal','bow','frill'],mats:[10,2],t:[[2,{life:.06}],[4,{regen:.007}],[6,{pal:.25,life:.08}]]},
titan:{n:'Brawn',c:'#c2502f',i:'bolt',kits:['fist','spike','greatsword','hammer','axe','pauldronSpike','browHeavy','gauntlet','collar'],mats:[],ts:1,mus:1,t:[[3,{power:.07}],[5,{life:.12}],[8,{ram:1,power:.08}]]},
sky:{n:'Sky',c:'#3b8fd0',i:'wing',kits:['wingFeather','beak','crestFeather','wingBug','wingBat','wingMech','wingRocket','rotor','thruster','halo','talon','finBack'],mats:[],t:[[2,{fly:.15,speed:.03}],[4,{speed:.06,dive:.4}],[6,{haste:.08,crit:.06,fly:.2}]]},
wander:{n:'Wanderer',c:'#b07a2a',i:'compass',kits:['eyeRound','mouthGrin','hairSpike','browHeavy','hand','foot','boot','scarf','belt','backpack','bracer','sword','katana','dagger','bow','blaster','cape'],mats:[],t:[[4,{xp:.1,sta:.05}],[7,{pal:.2,crit:.05}],[10,{power:.08,haste:.08}]]},
ink:{n:'Hand-drawn',c:'#2a2150',i:'pen',kits:['inkBrush','pencil','eyeInk'],mats:[],drawn:1,t:[[2,{xp:.1,mp:.08}],[4,{shift:.2,echo:.1}],[7,{power:.08,magic:.08,life:.06}]]}
};
const familyKits=Object.fromEntries(Object.keys(families).map(k=>[k,families[k].kits.filter(i=>kits[i])]));
function familyCount(parts){let own=new Set(parts.filter(isKit).map(d=>d.kit)),fl=parts.filter(isFlesh),dna=dnaOf(parts),out={};
 for(let [k,f] of Object.entries(families)){let have=familyKits[k].filter(i=>own.has(i)).map(i=>kits[i].n),n=have.length,add=(q,t)=>{if(q>0){n+=q;have.push(t+(q>1?' ×'+q:''))}};
  if(fl.length&&f.mats.length&&fl.filter(d=>f.mats.includes(d.mat)&&!(d.rg?.ts)).length>=fl.length*.4)add(1,finishes[fl.find(d=>f.mats.includes(d.mat)).mat]+' skin');
  if(f.ts!=null)add(min(4,Math.floor(fl.filter(d=>d.rg?.ts===f.ts).length/3)),tissues[f.ts]+' body');
  if(f.leg)add(min(3,parts.filter(d=>d.rg?.gk===f.leg&&!d.flip).length),growths[f.leg].n);if(f.type&&parts.some(d=>d.type===f.type))add(1,'Tail');
  if(f.drawn)add(min(7,Math.floor(parts.filter(d=>d.form<10).length/4)),'Drawn parts');
  if(f.mus&&fl.length)add(dna.mus>=1.5?2:dna.mus>=1.1?1:0,'Heavy muscle');
  let tier=f.t.filter(t=>n>=t[0]).length;out[k]={n,have,tier,next:f.t[tier]?.[0]||0}}
 return out}
const bodySize=parts=>clamp(parts.find(d=>d.sz)?.sz||1,.5,1.8);
function sizeMods(k){let q=k-1;return {life:.34*q,power:.22*q,speed:-.17*q,range:.35*q}}

/* ---------- evolutions: a perk and a change to the body ---------- */
const evoAt=[5,12,20,30,42,55];
const chestOf=P=>P.find(d=>d.rg?.k==='chest')||P.find(d=>d.type==='Body')||P[0];
function dnaUp(P,o){let r=P.find(d=>d.rg?.dna)||P.find(d=>d.rg);if(r){let a=r.rg.dna={...dnaDefaults,...r.rg.dna};for(let k in o)a[k]=clamp(a[k]+o[k],.1,2.2)}else if(o.mus||o.fat)P[0].sz=clamp((P[0].sz||1)+.08,.6,1.6)}
function limbUp(P,kind,at,o={}){let on=kind==='tentacle'?P.find(d=>d.rg?.k==='pelvis')||chestOf(P):chestOf(P),f=frameOf(on),old=P.find(d=>d.rg?.gk===kind),u=old?.rg.z[0]/.31||(on.rg?clamp((f.s[0]+f.s[2])/1.64,.3,5):clamp(dimensions(P).total/4.4,.05,12));if(P.length>MAXP-12)return;growLimb(P,kind,on,on.rg?at:[.44,kind==='arm'?.2:-.2,0],{col:old?.col||on.col,mat:old?.mat??on.mat??0,ts:old?.rg.ts||on.rg?.ts||0,u:kind==='arm'?u*.92:clamp((f.s[0]+f.s[2])/1.64,.3,5)*.8,...o})}
const kitUp=(P,id,o={})=>{if(P.length<MAXP-4&&!P.some(d=>d.kit===id))addKit(P,id,o)};
const evolutions={
hide:['Thick hide',{life:.1,armor:.05},'Hard to hurt.','shield'],giant:['Titan blood',{power:.08,life:.06},'It grows bigger, and hits like it.','body'],arms:['Echo',{echo:.2},'One hit in five lands twice.','swap'],horns:['Battering run',{ram:1,power:.03},'Dash into foes to hurt them.','dash'],
wings:['High air',{fly:.3,dive:.4},'Flying costs less and dives land harder.','wing'],ember:['Ember heart',{burn:.3,power:.04},'Embers rise from it. Hits set foes alight.','fire'],prism:['Deep magic',{magic:.14,mp:.1},'Powers hit harder.','star'],iron:['Iron bones',{armor:.05,thorns:.35},'Whoever hits it gets hurt.','bone'],
stride:['Long stride',{speed:.08,sta:.08},'Covers more ground.','spin'],hunter:["Hunter's eye",{crit:.09,critd:.25},'Finds the weak spot.','target'],venom:['Venom',{burn:.15,haste:.04},'Hits keep hurting.','leaf'],bloom:['Regrowth',{regen:.007,life:.04},'Petals follow it. Wounds close by themselves.','leaf'],
spines:['Bristles',{thorns:.6},'Throws damage back.','bolt'],lungs:['Deep lungs',{sta:.16,re:.12},'Never out of breath.','wind'],ghost:['Ghost step',{dash:.35,speed:.05},'Shadows trail behind it. Dashes cost less.','next'],fang:['Blood drinker',{leech:.06},'Every hit gives a little life back.','heart'],
storm:['Storm skin',{arc:.22},'Lightning runs over it and jumps to others.','bolt'],great:['Great heart',{wind:1,life:.08},'Gets back up once in every fight.','heart'],reach:['Long reach',{range:.12,grip:.25},'Hits from farther away.','expand'],bond:['Pack bond',{pal:.35,xp:.08},'Its partner hits harder.','flag']};
const evoIds=Object.keys(evolutions),evosOf=h=>Array.isArray(h.evo)?h.evo:(h.evo=[]);
const evoReady=h=>evoAt.filter(l=>h.lv>=l).length>evosOf(h).length;
function evoOffer(h){let n=evosOf(h).length,q=0;for(let c of h.id)q=(q*31+c.charCodeAt(0))>>>0;let R=seed(q+n*977+(h.evoRoll||0)*131);for(let i=0;i<4;i++)R();let pool=evoIds.filter(i=>!h.evo.includes(i)&&(i!=='wings'||h.parts.some(d=>d.type==='Wing'))),out=[];while(out.length<3&&pool.length)out.push(pool.splice(Math.floor(R()*pool.length),1)[0]);return out}
function evolve(h,id){evosOf(h).push(id);if(id==='giant'){h.parts=copy(h.parts);h.parts[0].sz=clamp(bodySize(h.parts)+.14,.5,1.6)}delete thumbs['hero:'+h.id];return h}

/* ---------- weapon mastery ---------- */

/* ---------- everything together ---------- */
function grownStats(o,h){let {m,z}=growth(h),g={};for(let k in modInfo)g[k]=m[k]||0;o.life=round(o.life*(1+g.life));o.sta=round(o.sta*(1+g.sta));o.mp=round(o.mp*(1+g.mp));o.re*=1+g.re;o.power=round(o.power*(1+g.power)*10)/10;o.magic=round(o.magic*(1+g.magic)*10)/10;o.speed=clamp(o.speed*(1+g.speed),3,8.6);o.range*=1+g.range;o.armor=min(.62,o.armor+g.armor);o.crit=min(.62,o.crit+g.crit);
 g.haste=min(.4,g.haste);g.echo=min(.5,g.echo);g.leech=min(.2,g.leech);g.fly=min(.65,g.fly);g.dash=min(.7,g.dash);g.cast=min(.55,g.cast);g.grip=min(.65,g.grip);g.shift=min(.6,g.shift);o.g=g;o.size=z;return o}
const gOf=h=>run&&run.h===h?run.s.g:growth(h).m;

/* ---------- in the fight ---------- */
const dashCost=()=>round((charm(3)?13:18)*(1-(run?.s.g.dash||0)));
function track(k,v){let t=run?.tl;if(t&&Number.isFinite(v))t[k]=(t[k]||0)+v}
function hitUp(e,d,crit){let r=run,g=r.s.g;if(!g||r.pal)return d;if(crit)d*=1+g.critd/1.62;if(!e.limb&&e.hp<e.max*.3)d*=1+g.exec;return d}
function quietHeal(v){let p=run.p;p.hp=min(run.s.life,p.hp+v)}
function hitDone(e,d,spell,dot){let r=run,g=r.s.g;if(!g||r.pal||r.proc)return;let id=r.arm,unit=d/r.s.power;if(!spell||dot){if(id)r.use[id]=(r.use[id]||0)+unit*(dot?.8:1);track(id&&WP[id].k==='gun'?'mind':'arms',unit)}else track('mind',unit*.7);
 if(g.leech)quietHeal(min(d,e.limb?d:e.max)*g.leech*.6);if(e.hp<=0||e.limb||dot&&r.R()>.12)return;r.proc=1;try{
 if(r.R()<g.burn){e.burn=max(e.burn,2.4);e.dot=min(e.dot||.4,.4)}if(g.arc&&r.R()<g.arc){let o=closest(e,r.enemies.filter(a=>a!==e&&!a.limb));if(o&&dst(o,e)<5){beamFx(V(e.x,.9,e.z),V(o.x,.9,o.z),'#8ff2ff',.05,.14);hurtEnemy(o,d*.5,.1,false,true)}else hurtEnemy(e,d*.25,0,false,true,true)}
 if(!spell&&e.hp>0&&r.R()<g.echo)r.steps.push({t:.12,do:()=>{if(e.hp>0){r.proc=1;hurtEnemy(e,d*.5,.05);r.proc=0}}});
 let gem=r.h.gem?.[id];if(gem!=null&&e.hp>0&&r.R()<.34)gemHit(e,gem,d)}finally{r.proc=0}}
function gemHit(e,i,d){let r=run,p=r.p,c=elements[i][1];spark(e.x,1,e.z,c,4);if(i===0){e.burn=max(e.burn,2.5);e.dot=min(e.dot||.4,.4)}if(i===1)quietHeal(d*.3);if(i===2)stepTo(e,az(p,e),1.3);if(i===3)p.shield=max(p.shield,1.4);if(i===4){let o=closest(e,r.enemies.filter(a=>a!==e&&!a.limb));if(o&&dst(o,e)<6){beamFx(V(e.x,.9,e.z),V(o.x,.9,o.z),c,.05,.14);hurtEnemy(o,d*.55,.1,false,true)}else e.stun=max(e.stun,.25)}if(i===5)quietHeal(r.s.life*.02);if(i===6)p.st=min(r.s.sta,p.st+7);if(i===7)p.inv=max(p.inv,.35)}
function hurtBack(d,o){let r=run,g=r.s.g,p=r.p;track('core',2+d/r.s.life*20);if(g.thorns&&o?.hp>0&&!o.limb&&dst(o,p)<4.5){r.proc=1;hurtEnemy(o,d*g.thorns*1.6,.05,false,true);r.proc=0}
 if(p.hp<=0&&g.wind&&!r.winded){r.winded=1;p.hp=r.s.life*.35;p.inv=1.8;burst(p.x,p.z,'#fff2b0',2.6,.6);sfx('win');floatAt(p,'Not yet!','#ffe27a',2.3,22)}}
function growTick(dt,speed){jobFx(dt);let r=run,g=r.s.g,p=r.p;if(!g)return;if(g.regen&&p.hp>0)quietHeal(r.s.life*g.regen*dt);if(speed)track('legs',speed*dt*.1);if(p.air>.3)track('wings',dt*1.6);r.shiftCd=max(0,(r.shiftCd||0)-dt);
 if(r.dash&&g.ram&&p.air<.5){r.rammed??=new Set;for(let e of [...r.enemies])if(!r.rammed.has(e)&&dst(e,p)<.95+hr(e)){r.rammed.add(e);hurtEnemy(e,r.s.power*g.ram,.35);if(!e.limb)stepTo(e,az(p,e),.8)}}else if(!r.dash)r.rammed=null;
 let b=$('shiftBtn');if(b)b.style.opacity=r.shiftCd||r.climb||r.fall?.45:1}

/* ---------- forms: another body, ready to wear ---------- */
const formAt=[8,22],formsOf=h=>Array.isArray(h.forms)?h.forms:(h.forms=[]),formSlots=h=>formAt.filter(l=>h.lv>=l).length;
function shiftForm(){let r=run,{p,h}=r,l=[h.parts,...formsOf(h).map(f=>f.parts)];if(l.length<2||r.shiftCd||r.climb||r.fall||r.dive||r.stun||r.ending)return;r.fi=((r.fi||0)+1)%l.length;let parts=l[r.fi],body=r.body=r.fi?{...h,parts}:null,s=stats(body||h),k=p.hp/r.s.life,yaw=p.m.root.rotation.y;
 dispose(p.m.root);p.m=buildModel(parts,sc,2.13*s.size,29);p.m.root.position.set(p.x,.057,p.z);p.m.root.rotation.y=yaw;p.hp=max(1,k*s.life);p.st=min(s.sta,p.st+s.sta*.2);p.mp=min(s.mp,p.mp);r.s=s;r.arms=armsOf(body||h);r.flying=false;r.windup=r.charge=0;r.shiftCd=7*(1-s.g.shift);p.inv=max(p.inv,.6);
 takeArm(r.fi?r.arms[0]||'':r.arms.includes(h.arm)?h.arm:r.arms[0]||'',true);padButtons();
 burst(p.x,p.z,'#2a2150',2.6,.45);burst(p.x,p.z,elements[h.aff][1],1.9,.4,'burst',.6);for(let i=0;i<3;i++)spark(p.x,1,p.z,['#2a2150','#ffffff',elements[h.aff][1]][i],6);sfx('launch');sfx('swap');r.camShake=max(r.camShake,.15);floatAt(p,r.fi?formsOf(h)[r.fi-1].n:h.name,'#ffe279',2.3,18);
 for(let e of [...r.enemies])if(dst(e,p)<2.4+hr(e))hurtEnemy(e,s.power*1.1,.4);let g=db.log??={};g.shift=(g.shift||0)+1}
function padButtons(){let r=run,a=$('act-swap'),b=$('act-jump');if(a)a.style.display=r.arms.length?'':'none';if(b)b.childNodes[1].nodeValue='Jump'}

/* ---------- after the fight ---------- */
const deeds=[
['First steps','Clear a stage',()=>db.done.length>=1,10,0],['Region restored','Clear a whole region',()=>db.done.filter(i=>i%6===5).length>=1,20,1],['Halfway home','Clear 30 stages',()=>db.done.length>=30,40,2],
['In the Ring','Win a bout',()=>(db.ring?.wins||0)>=1,10,0],['Contender','Reach bout 5',()=>(db.ring?.best||0)>=5,20,1],['Champion','Reach bout 12',()=>(db.ring?.best||0)>=12,40,2],
['Hill walker','Fell a giant',()=>huntLog().length>=1,20,1],['Giant friend','Fell all six giants',()=>huntLog().length>=6,60,3],
['Full house','Have five friends',()=>db.team.length>=5,15,1],['Better together','Choose a partner',()=>!!buddyOf(),10,0],
['Changed','Evolve a creature',()=>db.team.some(h=>evosOf(h).length>=1),15,1],['Transformed','Evolve one creature three times',()=>db.team.some(h=>evosOf(h).length>=3),30,2],
['Shapeshifter','Change form in a fight',()=>(db.log?.shift||0)>=1,15,1],['','',()=>false,0,0],
['','',()=>false,0,0],['','',()=>false,0,0],
['','',()=>false,0,0],['','',()=>false,0,0],
['','',()=>false,0,0],['Hundred down','Defeat 100 foes',()=>(db.log?.kills||0)>=100,20,1],['Side by side','Use a team move',()=>(db.log?.duo||0)>=1,15,1],['Lifted','Help a fallen partner up',()=>(db.log?.help||0)>=1,15,0],['Inseparable','Reach the top friendship',()=>Object.values(db.pairs||{}).some(v=>v>=32),40,2]];
const deedsReady=()=>deeds.filter((d,i)=>d[0]&&!(db.deeds||[]).includes(i)&&d[2]()).length;

/* ---------- the growth book ---------- */
function growEvo(h){let own=evosOf(h),n=evoAt[own.length],ready=evoReady(h),got=own.map(i=>evolutions[i]).filter(Boolean),ic1=i=>`<span class="st9i big9">${I(paths[evolutions[i][3]]?evolutions[i][3]:'spark',34)}</span>`;return `${ready?`<h3>What does it become?</h3><p class="small">Pick one. It stays for good.</p><div class="evos">${evoOffer(h).map(i=>{let e=evolutions[i];return `<div class="evoCard">${ic1(i)}<b>${e[0]}</b><p class="small">${e[2]}</p>${btn('evolve:'+i,'Become this','spark','main')}</div>`}).join('')}</div><div class="row mt">${btn('evoRoll','Other choices · 15','gem','btn',off(db.pearls<15))}${btn('edit','Draw something new on it','pen','btn')}</div>`:n?`<div class="sect"><h3>Next change at level ${n}</h3>${bar(h.lv,n,'#7a55c8')}</div>`:'<p>Fully grown.</p>'}${got.length?`<h3 class="mt mb">What it has become</h3><div class="stack">${got.map((e,i)=>`<div class="sect"><b>${e[0]}</b> <small class="muted">Level ${evoAt[i]}</small><p class="small">${e[2]}</p></div>`).join('')}</div>`:''}`}
function growForms(h){let l=formsOf(h),n=formSlots(h);return `<p>Save other bodies as forms and change between them in the middle of a fight. Changing also knocks enemies back a step.</p><div class="evos forms"><div class="evoCard"><div class="kicker">Now wearing</div>${thumbImg('hero:'+h.id)}<b>${esc(h.name)}</b>${btn('edit','Edit body','pen','btn')}</div>${formAt.map((lv,i)=>{let f=l[i];return `<div class="evoCard"><div class="kicker">Form ${i+1}</div>${f?thumbImg('form:'+h.id+'-'+i)+`<b>${esc(f.n)}</b><div class="row">${btn('formWear:'+i,'Wear','spin','btn')}${btn('formEdit:'+i,'Edit','pen','btn')}</div>${btn('formDrop:'+i,'Remove','trash','btn')}`:i<n&&i<=l.length?`<div class="empty">${I('add',30)}</div>${btn('formSave','Copy this body','clone','main')}${btn('formRoll','Surprise body','dice','btn')}`:`<div class="empty">${I('lock',30)}</div><small class="muted">${i<n?'Fill form 1 first':'Opens at level '+lv}</small>`}</div>`}).join('')}</div>`}
function growDeeds(){let l=db.deeds??=[];return `<div class="between mb"><b>The whole journey</b><b>${wholePct()}%</b></div>${bar(wholePct(),100,'#ffb52e')}<p class="small muted mb">Stages, sketches, areas without a fall and duels all count. You can go back for any of them.</p><div class="between"><p>Small goals with rewards.</p><span class="ribbon">${l.filter(i=>deeds[i]?.[0]).length} / ${deeds.filter(d=>d[0]).length}</span></div><div class="stack">${deeds.map((d,i)=>[d,i,l.includes(i),!l.includes(i)&&d[2]()]).filter(q=>q[0][0]).sort((a,b)=>b[3]-a[3]||a[2]-b[2]).map(([d,i,got,ok])=>`<div class="sect flex ${got?'gone':''}">${I(got?'ok':ok?'star':'flag',18)}<div class="grow"><b>${d[0]}</b><div class="mini">${d[1]} · ${d[3]} pearls</div></div>${ok?btn('deed:'+i,'Collect','gem','main'):''}</div>`).join('')}</div>`}
function growAction(a,k){let h=hero();if(growAct2(a,k))return true;switch(a){
 case 'grow_':growthMenu(k);return true;
 case 'evolve':if(!evoReady(h)||!evoOffer(h).includes(k))return true;evolve(h,k);h.evoRoll=0;save();usedSound=true;sfx('win');if(!run){sanctuary();home.pet=1}growthMenu('evo');toast(h.name+': '+evolutions[k][0]+'. '+evolutions[k][2],2600);return true;
 case 'evoRoll':if(db.pearls>=15){db.pearls-=15;h.evoRoll=(h.evoRoll||0)+1;save(true)}growthMenu('evo');return true;
 case 'formSave':case 'formRoll':{let l=formsOf(h);if(l.length>=formSlots(h))return true;let parts=a==='formRoll'?randomParts():copy(h.parts);l.push({n:a==='formRoll'?rivalName():'Form '+(l.length+1),parts});for(let i=0;i<2;i++)delete thumbs['form:'+h.id+'-'+i];save();growthMenu('forms');return true}
 case 'formWear':case 'formEdit':{let f=formsOf(h)[+k];if(!f)return true;let p=h.parts;h.parts=f.parts;f.parts=p;h.part='';for(let i of ['hero:'+h.id,'form:'+h.id+'-'+k])delete thumbs[i];save();if(a==='formEdit'){close(true);studio(h,'home');return true}sanctuary();growthMenu('forms');return true}
 case 'formDrop':formsOf(h).splice(+k,1);for(let i=0;i<2;i++)delete thumbs['form:'+h.id+'-'+i];save();growthMenu('forms');return true;
 case 'deed':{let i=+k,l=db.deeds??=[];if(!l.includes(i)&&deeds[i]?.[2]()){l.push(i);db.pearls+=deeds[i][3];save(true);sfx('win')}growthMenu('deeds');return true}
 case 'shift':if(run)shiftForm();return true}return false}
function traitsPanel(){let e=ed,z=bodySize(e.parts);return `<h4>Size</h4>${sld('size','Tiny to huge',.6,1.6,z)}<p class="mini">${z===1?'Bigger bodies hit harder and last longer. Smaller ones are quicker.':modLine(sizeMods(z))}</p>`}
function cleanGrowth(h){h.evo=Array.isArray(h.evo)?h.evo.filter(i=>typeof i==='string'&&Object.hasOwn(evolutions,i)).slice(0,6):[];h.forms=Array.isArray(h.forms)?h.forms.filter(f=>{try{validateParts(f.parts);f.n=String(f.n).slice(0,22);return true}catch{return false}}).slice(0,2):[];h.evoRoll=Number.isInteger(h.evoRoll)?h.evoRoll:0;cleanGr(h);return h}

