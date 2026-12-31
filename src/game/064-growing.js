/* ================================================================
   GROWING · one clear road. Fights give experience, a level gives one
   star, and a star makes one thing you already use stronger. Attacks
   open one at a time, so every new one is an event
   ================================================================ */
const openAt={h:2,a:1,ink:3,b:5,fly:7,form:8,m:10,form2:22};
const opens=(h,k)=>!!h&&h.lv>=(openAt[k]||1);
const openSay={h:['Heavy strike','Hold Heavy, then let go.','bolt'],a:['Power 1','Your first power. It uses the blue bar.','fire'],ink:['Ground ink','Tap the pencil and draw on the ground.','pen'],b:['Power 2','A second power for another part.','star'],fly:['Flight','Jump, then jump again to fly. It needs wings.','wing'],form:['Second form','Change into another body in a fight.','spin'],m:['Special','The biggest attack you have.','spark'],form2:['Third form','One more body to change into.','spin']};
/* what a star can go into. d = what each star gives, m = what waits on the third, sixth and tenth */
const tracks={
 s:{n:'Strike',i:'sword',d:'+12% damage',m:['The third hit sends out a wave','Strikes come faster','Every strike sends a wave']},
 a:{n:'Power 1',i:'bolt',d:'+14% damage, and bigger',m:['Costs a quarter less','Hits a second time','Reaches much farther']},
 b:{n:'Power 2',i:'star',d:'+14% damage, and bigger',m:['Costs a quarter less','Hits a second time','Reaches much farther']},
 m:{n:'Special',i:'spark',d:'+14% damage, and bigger',m:['Costs a quarter less','Hits a second time','Reaches much farther']},
 life:{n:'Life',i:'heart',d:'+12% life',m:['Wounds close slowly','Gets back up once in every fight','Healing works twice as well']},
 quick:{n:'Speed',i:'dash',d:'+3% speed, +7% stamina',m:['Dashing costs a third less','Dashing into foes hurts them','Attacks come faster']},
 tough:{n:'Defense',i:'shield',d:'+3% armor',m:['Counters are easier to time','Foes are hurt when they hit you','Guarding stops almost everything']},
 sig:{n:'Signature',i:'sign',d:'+14% damage, and bigger',m:['It charges a quarter faster','','The biggest it can be']},
 mind:{n:'Energy',i:'spark',d:'+10% blue bar',m:['Every foe beaten refills some','It fills faster','Powers cost less']}};
const trackMax=10,grOf=h=>h.gr&&typeof h.gr==='object'?h.gr:(h.gr={}),rk=(h,k)=>h?.gr?.[k]||0;
const starsAll=h=>h.lv-1+(h.bs||0)+(db.crests?.length||0),starsLeft=h=>max(0,starsAll(h)-Object.keys(tracks).reduce((n,k)=>n+rk(h,k),0));
const starPrice=h=>40+25*(h.bs||0);
const trackOpen=(h,k)=>k==='sig'?!!h.sign:!['a','b','m'].includes(k)||opens(h,k);
const canStar=(h,k)=>starsLeft(h)>0&&trackOpen(h,k)&&rk(h,k)<trackMax;
const trackNext=k=>n=>k==='sig'?(n<3?[3,tracks.sig.m[0]]:n<10?[10,tracks.sig.m[2]]:null):n<3?[3,tracks[k].m[0]]:n<6?[6,tracks[k].m[1]]:n<10?[10,tracks[k].m[2]]:null;
/* ---------- what a body is worth. Its shape bends the numbers a little, its level and stars do the rest ---------- */
function stats(h){let dims=dimensions(h.parts.filter(d=>d.type!=='Decoration')),ct={},bulk=0,reach=0,lift=0;for(let d of h.parts){if(d.type==='Decoration')continue;let v=extent(d.p),a=poly(d.p)/dims.total**2;ct[d.type]=(ct[d.type]||0)+1;bulk+=a*(d.dep/dims.total)*5;if(['Arm','Weapon','Horn','Tentacle','Tail','Leg','Wing','Jaw'].includes(d.type))reach=max(reach,max(v.w,v.h)/dims.total);if(d.type==='Wing')lift+=a}
 let N1=(...k)=>k.reduce((n,i)=>n+(ct[i]||0),0),b=clamp(bulk,0,1.25),legs=min(4,N1('Leg','Foot','Wheel')),l=h.lv,fb=forgeStats(h.parts),fm=fb.n?min(1.6,fb.mus):0,ff=fb.n?min(1.6,fb.fat):0,up=1+(l-1)*.07,job=k=>min(3,h.parts.filter(d=>d.us===k).length);
 let o={life:(74+b*12+ff*6)*(1+(l-1)*.05),sta:88+min(24,l*.6),re:17+min(5,l*.1),mp:52+min(48,l*1.5),speed:clamp(4.5+legs*.12-b*.35+min(.3,lift)+fm*.12-ff*.25+job('move')*.18+.32,4.3,7),power:(8.3+b*.7+fm*.9+min(2,fb.w)*.4)*up,magic:14*up,range:2.07+reach*1.03,armor:min(.24,fb.armor*.012+fb.mech*.03+N1('Shield')*.03+b*.03+job('guard')*.03),guard:.74,crit:.05,wing:N1('Wing'),haz:min(.83,lift*.47+N1('Wing')*.14),mass:b,legs,ct,aff:h.aff,thrust:fb.thrust};
 return gifted(grownStats(o,h),h)}
function growth(h){let m={},g=k=>rk(h,k),z=bodySize(h.parts),add=(q,n=1)=>addMods(m,q,n);add({power:.12},g('s'));add({life:.12},g('life'));add({speed:.03,sta:.07},g('quick'));add({armor:.03},g('tough'));add({mp:.10},g('mind'));
 if(g('s')>=6)add({haste:.12});if(g('life')>=3)add({regen:.006});if(g('life')>=6)add({wind:1});if(g('quick')>=3)add({dash:.33});if(g('quick')>=6)add({ram:.9});if(g('quick')>=10)add({haste:.12});if(g('tough')>=6)add({thorns:.5});if(g('mind')>=3)add({mkill:6});if(g('mind')>=10)add({cast:.2});
 for(let id of h.evo||[])if(evolutions[id])addMods(m,evolutions[id][1]);if(z!==1)addMods(m,sizeMods(z));return {m,fam:{},z}}
const need=h=>30+h.lv*24;
function train(h,n){let up=0;h.xp+=round(n*(1+(growth(h).m.xp||0)));while(h.lv<100&&h.xp>=need(h)){h.xp-=need(h);h.lv++;up++}if(h.lv===100)h.xp=0;return up}
const growBadge=h=>starsLeft(h)+(evoReady(h)?1:0);
/* ---------- in the fight ---------- */
function gainXp(n,at){let r=run,h=hero();if(!r||r.training||r.ring||n<=0)return;r.xpGot=(r.xpGot||0)+n;let up=train(h,n);if(at)floatAt(at,'+'+round(n)+' xp','#d9c8ff',2.35,13);if(up)levelUp(up);xpBar()}
function xpBar(){let b=$('xpbar'),h=hero();if(b)b.style.width=pct(h.xp,need(h));let l=$('hudLv');if(l)l.textContent=h.lv}
function levelUp(up){let r=run,h=hero(),p=r.p,k=p.hp/r.s.life,news=Object.keys(openAt).filter(q=>openAt[q]<=h.lv&&openAt[q]>h.lv-up&&(q!=='fly'||r.s.wing||r.s.thrust>=.5));r.ups=(r.ups||0)+up;r.s=stats(r.body||h);p.hp=min(r.s.life,r.s.life*k+r.s.life*.3);p.st=r.s.sta;p.mp=min(r.s.mp,p.mp+r.s.mp*.4);readPowers();padOpen(news);
 vfRing(p.x,p.z,3.4,VE[6],.8);vfGlow(p.x,1.1,p.z,3,VE[6].b,.6);vfSparks(26,p.x,1,p.z,6,VE[6],{s:1.6,l:1.1});r.steps.push({t:.12,do:()=>vfRing(p.x,p.z,5,VE[4],.7)});vfLamp(p.x,1.4,p.z,VE[6].l,5,.6);for(let e of r.enemies)if(!e.prop&&!e.limb&&!e.boss&&dst(e,p)<3)stepTo(e,az(p,e),1.2);sfx('win');speakAs((r.body||h).parts,'glad',.35,.3,p.x,0);
 lvShow(h.lv,news.map(z=>openSay[z]));save(true)}
/* only the buttons that do something are on the screen */
function padOpen(fresh1=[]){let r=run,h=r.h,on=(k,v)=>{let b=$('act-'+k);if(b)b.style.display=v?'':'none'};on('charge',opens(h,'h'));on('cast',!!r.pw?.m);on('pa',!!r.pw?.a);on('pb',!!r.pw?.b);let pen=ui.querySelector('[data-do=sketch]');if(pen)pen.style.display=opens(h,'ink')?'':'none';for(let k of fresh1){let b=k==='ink'?pen:$('act-'+({h:'charge',a:'pa',b:'pb',m:'cast'}[k]||''));if(b){b.classList.remove('opened');void b.offsetWidth;b.classList.add('opened')}}}
/* a level that opens a slot keeps the rest shut */
function gatePowers(P,h){for(let k of ['h','a','b','m'])if(!opens(h,k))delete P[k];for(let k in P){P[k].slot=k;P[k].rk=rk(h,k);if(k==='s')P[k].cost=round(P[k].cost*.45);if(P[k].mp){P[k].mp=round(P[k].mp*(P[k].rk>=3?.75:1)*(1-min(.5,growth(h).m.cast||0))*(charm(7)?.9:1));if(P[k].rk>=10)P[k].R*=1.3}}return P}
const rankMul=q=>q?.slot&&'abm'.includes(q.slot)?(1+.14*(q.rk||0))*(q.slot==='a'&&(run?.h?.lv||9)<3?.8:1):1;
const rankSize=q=>q?.slot&&'abm'.includes(q.slot)&&!run?.pal?.66+.075*(q.rk||0):1;
/* the third hit of a chain, and powers that land twice */
function rankSwing(a){let r=run,q=a.q,p=r.p,n=rk(r.h,'s');if(r.pal||q.slot!=='s'||n<3)return;if(n<10&&r.combo!==2)return;let R=2.2+.12*n,x=p.x+sin(a.yaw)*.9,z=p.z+cos(a.yaw)*.9;vfRing(x,z,R,{a:'#fff8dc',b:'#ffcf5a'},.4);vfDust(5,x,z,R*.5);sfx('thud');for(let e of [...r.enemies])if(!a.waved?.has(e)&&HY(e.x-x,e.z-z)<R+.3*e.scale)hurtEnemy(e,r.s.power*.4,.2)}
function rankEcho(a,e,d,yaw){let r=run,q=a.q;if(r.pal||r.proc||!q.slot||!'abm'.includes(q.slot)||q.rk<6||e.hp<=0||a.echo?.has(e))return;(a.echo??=new Set).add(e);r.steps.push({t:.26,do:()=>{if(e.hp>0&&run===r){r.proc=1;try{if(q.mp)vfHit(q.el,e.x,vfG(e.x,e.z)+.92*(e.scale||1),e.z,.8,q.c);hurtEnemy(e,d*.45,.1,false,!!q.mp)}finally{r.proc=0}}}})}
/* ---------- choosing ---------- */
function starCards(h,back){let left=starsLeft(h);return `<div class="stars9" data-n="${Object.keys(tracks).filter(k=>back!=='quick'||trackOpen(h,k)).length}">${Object.entries(tracks).filter(([k])=>back!=='quick'||trackOpen(h,k)).map(([k,t])=>{let n=rk(h,k),op=trackOpen(h,k),nx=trackNext(k)(n),q=h===hero()&&['s','a','b','m'].includes(k)?slotName(h,k):'';return `<button data-do="star:${k}" class="st9 ${op?'':'shut'} ${canStar(h,k)?'can':''}" ${off(!canStar(h,k))}><span class="st9i">${I(op?t.i:'lock',20)}</span><span class="grow"><b>${t.n}${q&&op?` <small>${esc(q)}</small>`:''}</b><span class="pips9">${Array.from({length:trackMax},(_,i)=>`<i class="${i<n?'on':''} ${[2,5,9].includes(i)?'big':''}"></i>`).join('')}</span><small>${op?n>=trackMax?'As strong as it gets':t.d:k==='sig'?'Draw your signature move first':'Opens at level '+openAt[k]}</small>${op&&nx?`<small class="nx9">Star ${nx[0]}: ${nx[1]}</small>`:''}</span></button>`}).join('')}</div>`}
let slotMemo={k:'',v:{}};
function slotName(h,k){let key=h.id+h.parts.length+JSON.stringify(h.parts.map(d=>d.at||0));if(slotMemo.k!==key){slotMemo={k:key,v:{}};let m=null;try{m=buildModel(h.parts,new T.Group,1.9,7);let P=magicFor(m,h,powersOf(m,h.aff,armsOf(h).length>0));for(let q in P)slotMemo.v[q]=(P[q].mp?powName(P[q]):P[q].A.n)}catch(e){}finally{if(m)dispose(m.root)}}return slotMemo.v[k]||''}
function growRoad(h){let l=Object.entries(openAt).filter(([k])=>k!=='fly'||stats(h).wing).map(([k,v])=>[v,openSay[k][0],openSay[k][2]]).concat(evoAt.slice(0,3).map(v=>[v,'Change','leaf'])).sort((a,b)=>a[0]-b[0]);let nx=l.find(q=>q[0]>h.lv);return `<div class="road9">${l.filter(q=>q[0]<=max(12,(nx?.[0]||0))).map(q=>`<span class="${q[0]<=h.lv?'ok':q===nx?'on':''}"><i>${q[0]<=h.lv?I('ok',12):q[0]}</i>${q[1]}</span>`).join('')}</div>`}
let growTab='grow';
function growthMenu(tab=growTab){if(!['grow','evo','forms','deeds'].includes(tab))tab='grow';growTab=tab;let h=hero(),s=stats(h),ev=evoReady(h),dr=deedsReady(),left=starsLeft(h),tabs=[['grow','Stars',left],['evo','Changes',ev?'!':0],['forms','Forms',0],['deeds','Goals',dr]].filter(q=>q[0]!=='forms'||opens(h,'form')||formsOf(h).length),old=dlg.querySelector('.growPane')?.scrollTop||0,same=dlg.querySelector('.grow2')?.dataset.t===tab,body=tab==='grow'?`<div class="between mb"><h3>${left?left+(left===1?' star':' stars')+' to spend':'No stars left'}</h3>${btn('starBuy','A star · '+starPrice(h),'gem','btn smallbtn',off(db.pearls<starPrice(h)))}</div>${starCards(h)}<div class="between mt"><small class="muted">Every level gives one star. Pearls buy more.</small>${btn('starBack','Take them back','undo','btn smallbtn',off(starsAll(h)===left))}</div>`:tab==='evo'?growEvo(h):tab==='forms'?growForms(h):growDeeds()+keepsakeList();
 modal(esc(h.name),`<div class="grow2" data-t="${tab}"><aside>${thumbImg('hero:'+h.id)}<div class="grow"><div class="between"><b>Level ${h.lv}</b><small>${h.lv<100?h.xp+' / '+need(h):'Top level'}</small></div>${bar(h.xp,need(h),'#a58bff')}<div class="mini9">${[['Life',s.life],['Strike',round(s.power)],['Power',round(s.magic)],['Speed',s.speed.toFixed(1)]].map(([a,b])=>`<div>${a}<b>${b}</b></div>`).join('')}</div></div></aside><section><div class="growTabs">${tabs.map(([k,n,d])=>btn('grow_:'+k,`<span>${n}</span>${d?`<em>${d}</em>`:''}`,'',k===tab?'on':'')).join('')}</div><div class="growPane scroll">${tab==='grow'?growRoad(h):''}${body}</div></section></div>`,'',null);
 dlg.querySelector('.sheet').classList.add('growSheet');if(same)dlg.querySelector('.growPane').scrollTop=old}
/* between two areas: spend the star while the fight is still in your hands */
function growAct2(a,k){let h=hero();switch(a){
 case 'star':{if(!canStar(h,k))return true;let g=grOf(h);g[k]=(g[k]||0)+1;save(true);if(run&&run.p&&!run.exit&&!run.settled){let r=run,q=r.p.hp/r.s.life;r.s=stats(r.body||h);r.p.hp=r.s.life*q;readPowers();padOpen()}sfx([3,6,10].includes(g[k])?'win':'coin');if(starStop.go){if(starsLeft(h))starStop(starStop.go);else{let f=starStop.go;starStop.go=null;close(true);f()}}else growthMenu('grow');if([3,6,10].includes(g[k]))toast(tracks[k].n+': '+tracks[k].m[[3,6,10].indexOf(g[k])]+'.',2600);return true}
 case 'starNow':starStop(()=>{});return true;
 case 'starGo':{let f=starStop.go;starStop.go=null;close(true);f?.();return true}
 case 'starBuy':if(db.pearls>=starPrice(h)){db.pearls-=starPrice(h);h.bs=(h.bs||0)+1;save(true);sfx('coin')}growthMenu('grow');return true;
 case 'starBack':h.gr={};save(true);growthMenu('grow');return true}return false}
function settleGrowth(){let r=run,h=hero();if(!r||r.settled||r.training)return [];r.settled=1;let g=db.log??={};g.kills=(g.kills||0)+r.kills;return pairGain(r.victory)}
function growNews(list){let h=hero(),n=starsLeft(h);return (list||[]).length||n||evoReady(h)?`<div class="news">${(list||[]).map(([a,b])=>`<div>${I('star',15)}<b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}${evoReady(h)?btn('grow_:evo','Ready to change','spark','btn wide'):''}${n?btn('grow_:grow',n+(n===1?' star':' stars')+' to spend','star','btn wide'):''}</div>`:''}
function cleanGr(h){let g={};if(h.gr&&typeof h.gr==='object')for(let k in tracks){let v=h.gr[k];if(Number.isInteger(v)&&v>0)g[k]=min(trackMax,v)}h.gr=g;h.bs=Number.isInteger(h.bs)&&h.bs>0?min(60,h.bs):0;if(Object.values(g).reduce((a,b)=>a+b,0)>starsAll(h)+10)h.gr={};delete h.web;delete h.tr;delete h.wx;delete h.gem;h.hurt='';h.health=1;h.energy=100;h.hunger=100;h.xp=clamp(+h.xp||0,0,need(h)-1)}

/* what every restored region left you */
function keepsakeList(){let got=keepsakes.map((k,i)=>[k,i]).filter(q=>charm(q[1]));return `${db.ending?`<h3 class="mt mb">The ending</h3><div class="row">${btn('finale','The last scene','play','btn')}${btn('rollOnly','The walk home','music','btn')}</div>`:''}<h3 class="mt mb">Keepsakes</h3>${got.length?`<div class="stack">${got.map(([[t,d]])=>`<div class="sect flex selected">${I('star')}<div class="grow"><b>${t}</b><div class="small">${d}</div></div></div>`).join('')}</div>`:'<p class="small muted">Restore a whole region to get one. Each helps every friend for good.</p>'}`}
