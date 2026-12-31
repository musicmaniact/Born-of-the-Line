/* ================================================================
   SAFE HANDS · a save is looked over before it is used, the screen
   stays awake, sound comes back after a call
   ================================================================ */
/* nothing here throws and nothing is deleted: a character that cannot be opened is set aside inside the save, so a backup file still holds it */
function mendHero(h){if(!h||typeof h!=='object'||Array.isArray(h)||!Array.isArray(h.parts)||!h.parts.length)return false;let f=fresh('Friend',[]),N=Number.isFinite;
 if(typeof h.id!=='string'||!/^[a-z0-9]{1,14}$/.test(h.id))h.id=uid();
 for(let k in f){if(k==='parts'||k==='id')continue;let a=f[k],b=h[k];if(Array.isArray(a)?!Array.isArray(b)||a.length&&(b.length!==a.length||!b.every(N)):typeof a==='number'?!N(b):typeof a!==typeof b)h[k]=a}
 h.name=h.name.slice(0,40)||'Friend';h.lv=clamp(round(h.lv),1,100);h.xp=max(0,h.xp);h.points=max(0,round(h.points));
 for(let [k,l] of [['discipline',arts],['variant',variants],['aff',elements],['magic',delivery],['mod',spellMods]])if(!l[h[k]])h[k]=0;
 if(h.styles&&!Array.isArray(h.styles))delete h.styles;
 try{cleanGrowth(h)}catch(e){return false}
 h.past=h.past.filter(p=>{try{validateParts(p);return true}catch(e){return false}}).slice(0,3);
 try{validateParts(h.parts);return true}catch(e){}
 /* the strict check says no. If it can still stand up, it stays */
 try{let s=new T.Scene;buildModel(h.parts,s,1,20);dispose(s);return true}catch(e){return false}}
const blankSave=()=>({team:[],active:0,done:[],trials:[],pearls:24,food:3,rank:1,cxp:0,buildings:[0,0,0,0],settings:{sound:true,music:true,pen:false,quality:1,left:false,guide:true,difficulty:1},records:{},ending:false});
function mendSave(){let B=blankSave(),was=db,d,obj=v=>v&&typeof v==='object'&&!Array.isArray(v),I0=Number.isInteger,N=Number.isFinite;d=db=obj(db)?db:B;
 if(!obj(d.settings))d.settings=B.settings;{let c=d.settings;for(let k of ['quality','difficulty'])if(![0,1,2].includes(c[k]))c[k]=1;for(let k of ['mvol','svol'])if(c[k]!==undefined&&!N(c[k]))delete c[k];for(let k of ['sound','music'])if(typeof c[k]!=='boolean')c[k]=true}
 for(let k of ['pearls','food','rank','cxp'])if(!N(d[k])||d[k]<0)d[k]=B[k];
 for(let k of ['done','trials'])d[k]=Array.isArray(d[k])?d[k].filter(v=>I0(v)&&v>=0&&v<60):[];
 if(!Array.isArray(d.buildings)||d.buildings.length!==4||!d.buildings.every(v=>I0(v)&&v>=0&&v<=4))d.buildings=B.buildings;
 if(!obj(d.records))d.records={};for(let k in d.records)if(!N(d.records[k]))delete d.records[k];
 for(let k of ['log','rival','met','stars','ways','signs','saw','pairs','cards','finds'])if(d[k]!==undefined&&!obj(d[k]))delete d[k];if(d.log)for(let k in d.log)if(!N(d.log[k]))delete d.log[k];if(d.stars)for(let k in d.stars)if(!I0(d.stars[k]))delete d.stars[k];
 for(let k of ['deeds','giants'])if(d[k]!==undefined)d[k]=Array.isArray(d[k])?d[k].filter(I0):[];if(d.crests!==undefined)d.crests=Array.isArray(d.crests)?d.crests.filter(k=>typeof k==='string'):[];if(d.frames!==undefined&&!Array.isArray(d.frames))delete d.frames;
 if(d.ring!==undefined&&!(obj(d.ring)&&I0(d.ring.tier)&&d.ring.tier>=0))delete d.ring;else if(d.ring){for(let k of ['best','wins'])if(!N(d.ring[k]))d.ring[k]=0;if(d.ring.rival&&!mendHero(d.ring.rival))d.ring.rival=null}
 let me=Array.isArray(d.team)?d.team[d.active]:null,out=[];let ids=new Set;d.team=(Array.isArray(d.team)?d.team:[]).filter(h=>{if(mendHero(h)){if(ids.has(h.id))h.id=uid();ids.add(h.id);return true}if(obj(h))out.push(h);return false});
 d.active=max(0,d.team.indexOf(me));if(out.length){d.aside=[...(Array.isArray(d.aside)?d.aside:[]),...out].slice(-24);setTimeout(()=>toast(out.length===1?'One character could not be opened. It is kept safe in your save file.':out.length+' characters could not be opened. They are kept safe in your save file.',6000),4000)}
 if(d.buddy!==undefined&&!d.team.some(h=>h.id===d.buddy))d.buddy='';
 for(let f of [()=>cleanFrames(),()=>cleanPairs(d),()=>cleanFinds(d),()=>cleanTrek(d),()=>cleanMet(d),()=>cleanLine(d),()=>cleanScn(d),()=>cleanTold(d),()=>cleanBin(d),()=>cleanTomo(d)])try{f()}catch(e){console.warn('mend',e)}
 return was===d}

/* ---------- the screen stays on while you play, also with a controller or during a scene ---------- */
let lamp=null,lampAt=0;
async function lampTick(){let t=performance.now();if(t-lampAt<1500||!navigator.wakeLock)return;lampAt=t;let on=!document.hidden&&!!(run&&!paused||fin);
 try{if(on&&!lamp){lamp=1;let l=await navigator.wakeLock.request('screen');lamp=l;l.addEventListener('release',()=>{if(lamp===l)lamp=null})}else if(!on&&lamp?.release){let l=lamp;lamp=null;await l.release()}}catch(e){lamp=null;lampAt=t+60000}}
/* ask the browser not to clear the save when the phone is low on space. Firefox would show a question, so it is left alone */
let heldOn=0;function holdOn(){if(heldOn||!db.team.length||/firefox/i.test(navigator.userAgent))return;heldOn=1;try{navigator.storage?.persist?.().catch(()=>{})}catch(e){}}
/* a tap wakes the sound when the finger lifts: phones do not count the finger landing. A phone call leaves it asleep too */
for(let k of ['pointerup','touchend','click'])document.addEventListener(k,()=>{if(!ac||ac.state!=='running')soundStart()},{capture:true,passive:true});

/* ---------- earlier saves: a copy from each of the last days you played, so a slip never costs a drawing ---------- */
const OLDKEY='BornOfTheLineEarlier';let oldList=[],heldDay='';
async function vaultGet(k){let d=await openVault();return new Promise((ok,no)=>{let q=d.transaction('saves').objectStore('saves').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})}
async function vaultPut(k,v){let d=await openVault();return new Promise((ok,no)=>{let t=d.transaction('saves','readwrite');t.objectStore('saves').put(v,k);t.oncomplete=()=>ok();t.onabort=()=>no(t.error)})}
async function keepEarlier(force){let day=new Date().toDateString();if(!db.team.length||preventOverwrite||!force&&heldDay===day)return;heldDay=day;
 try{let l=await vaultGet(OLDKEY);if(!Array.isArray(l))l=[];if(!force&&l[0]?.day===day)return;let h=hero(),text=JSON.stringify(db);if(l[0]?.text===text)return;l.unshift({t:Date.now(),day,n:db.team.length,done:db.done.length,who:String(h?.name||''),lv:h?.lv|0,text});await vaultPut(OLDKEY,l.slice(0,5))}catch(e){}}
const oldWhen=t=>{let a=new Date(t),b=new Date,d=round((new Date(b.toDateString())-new Date(a.toDateString()))/864e5),h=a.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});return (d<=0?'Today':d===1?'Yesterday':d<7?a.toLocaleDateString([],{weekday:'long'}):a.toLocaleDateString([],{month:'long',day:'numeric'}))+', '+h};
async function oldSaves(){try{oldList=await vaultGet(OLDKEY)||[]}catch(e){oldList=[]}
 panel('Earlier saves',oldList.length?`<p class="small muted" style="margin:0 0 10px">One copy from each of the last days you played.</p><div class="opts">${oldList.map((o,i)=>`<div class="opt"><span class="grow"><b>${esc(oldWhen(o.t))}</b><small>${esc(o.who)}, level ${o.lv|0}. ${o.n} ${o.n===1?'character':'characters'}, ${o.done} of 60 places</small></span>${btn('oldAsk:'+i,'Go back','undo','btn smallbtn')}</div>`).join('')}</div>`:`<div class="savBox"><div><b>Nothing here yet</b><small>The first copy is made the next time you open the game.</small></div></div>`,{key:'oldSaves',cls:'mid',back:()=>settings('saves')})}
async function oldGo(i){let o=oldList[i],d;try{d=JSON.parse(o.text);if(!d?.team?.length)throw 0}catch(e){return toast('That copy could not be read.')}await keepEarlier(true);preventOverwrite=false;db=d;mendSave();fillSettings();healTeam();save();applyVol();resize();sanctuary();toast('You are back at '+oldWhen(o.t)+'.',3600)}
function safeAct(a,k){switch(a){
 case 'oldSaves':oldSaves();return true;
 case 'oldAsk':{let o=oldList[+k];if(o)promptYes('Go back to this save?','Your game returns to '+esc(oldWhen(o.t))+'. What you have now is kept in this list too.','oldGo:'+(+k),'Go back',oldSaves);return true}
 case 'oldGo':oldGo(+k);return true}return false}
/* the save itself could not be read: keep it, and offer the last good copy */
async function brokenSave(){if(!brokenText)return;let t=brokenText;brokenText='';try{await vaultPut('broken',t);oldList=await vaultGet(OLDKEY)||[]}catch(e){oldList=[]}if(oldList.length&&!db.team.length)promptYes('Your save could not be read','There is a good copy from '+esc(oldWhen(oldList[0].t))+'. Open that one?','oldGo:0','Open the copy')}
