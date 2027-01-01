/* ================================================================
   ALWAYS SAVED · two copies of the game in two places on this device,
   the newest one wins. What is not finished yet is kept as well: the
   character you are building, and the pictures you already added
   ================================================================ */
const MIRKEY='mirror',DRKEY='drafts',POKEY='poses',STAMP='line.v1.stamp',tabId=Math.random().toString(36).slice(2,9);
let mirT=0,mirText='',myStamp='',drafts=[],drSeen='',drAt=0,posesAsked=0,poT=0;
/* the mark goes on after the save itself, so nobody reads a page that is still being written */
const stampNow=()=>{db.t=max(Date.now(),(db.t||0)+1)},stampPut=()=>{myStamp=db.t+'.'+tabId;try{localStorage.setItem(STAMP,myStamp)}catch(e){}};
function mirrorPut(text){mirText=text;clearTimeout(mirT);if(document.hidden)return mirrorFlush();mirT=setTimeout(mirrorFlush,120)}
function mirrorFlush(){clearTimeout(mirT);let text=mirText;if(!text)return;mirText='';return vaultPut(MIRKEY,text).then(()=>{savesOK=true;$('safety')?.remove()},()=>{if(!savesOK||!lsOK)localFailure()})}
let lsOK=true;
const inTime=(p,ms,v)=>Promise.race([p.catch(()=>v),new Promise(ok=>setTimeout(()=>ok(v),ms))]);
/* before the title: take the newest copy, and whatever was left unfinished */
async function readKept(){try{myStamp=localStorage.getItem(STAMP)||''}catch(e){}
 if(!largeMode&&!needsLarge){let t=await inTime(vaultGet(MIRKEY),1800,null);if(t)try{let d=JSON.parse(t);if(Array.isArray(d?.team)&&d.settings&&(d.t||0)>(db.t||0)&&(d.team.length||!db.team.length)){db=d;brokenText=''}}catch(e){}}
 let l=await inTime(vaultGet(DRKEY),1500,null);if(Array.isArray(l))drafts=l.filter(d=>{try{validateParts(d.parts);return d.h&&d.id}catch(e){return false}}).slice(0,4)}
/* another tab of the same game may have gone further than this one. Nobody writes over anybody */
function otherTab(){let s='';try{s=localStorage.getItem(STAMP)||''}catch(e){return}if(!s||s===myStamp||s.endsWith('.'+tabId)||(+s.split('.')[0]||0)<=(db.t||0))return;
 let d;try{d=JSON.parse(localStorage.getItem(storageKey))}catch(e){return}if(!Array.isArray(d?.team)||!d.settings||d.t!==+s.split('.')[0])return;myStamp=s;
 if(!run&&!ed&&!fin){let same=db.team.length===d.team.length&&db.t===d.t;db=d;mendSave();fillSettings();if(!same){if(mode==='title')cover();else if(mode==='home')hero()?sanctuary():cover()}return 'took'}
 let gone=new Set((db.bin||[]).map(h=>h.id)),act=hero()?.id;for(let h of d.team){let i=db.team.findIndex(q=>q.id===h.id);if(i<0){if(!gone.has(h.id)&&db.team.length<24)db.team.push(h)}else if(h.id!==act&&(h.xp||0)+(h.lv||0)*1e6>(db.team[i].xp||0)+(db.team[i].lv||0)*1e6)db.team[i]=h}
 db.done=[...new Set([...(db.done||[]),...(d.done||[])])];db.pearls=max(db.pearls||0,d.pearls||0);let j=db.team.findIndex(h=>h.id===act);if(j>=0)db.active=j;return 'mixed'}
window.addEventListener('storage',e=>{if(e.key===STAMP&&!run&&!ed&&!fin&&!trip)otherTab()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){draftPut();mirrorFlush()}else if(!run&&!ed&&!fin&&!trip)otherTab()});
window.addEventListener('pagehide',()=>{draftPut();mirrorFlush()});

/* ---------- the character on the table ---------- */
function draftPut(){let e=ed;if(!e||e.lesson||e.hub||e.show||!e.parts.length||!e.dirty||!e.h)return;let key=e.h.id+e.undo.length+':'+(e.undo.at(-1)?.length||0)+':'+snapEdit().length;if(key===drSeen)return;drSeen=key;let d={id:e.h.id,t:Date.now(),h:copy({...e.h,parts:[],past:[],forms:[]}),parts:copy(e.parts),old:db.team.some(h=>h.id===e.h.id)?1:0};delete thumbs['draft:'+d.id];drafts=[d,...drafts.filter(q=>q.id!==d.id)].slice(0,4);vaultPut(DRKEY,drafts).catch(()=>{})}
function draftDrop(id){if(!drafts.some(d=>d.id===id))return;drafts=drafts.filter(d=>d.id!==id);drSeen='';vaultPut(DRKEY,drafts).catch(()=>{})}
function draftTick(dt){if((drAt+=dt)<2||stroke||gesture||pw)return;drAt=0;if(ed?.dirty)draftPut()}
function draftGo(id){let d=drafts.find(q=>q.id===id);if(!d)return;let was=db.team.find(h=>h.id===id),h={...fresh('',[]),...d.h,...(was?{past:was.past,forms:was.forms}:{}),parts:d.parts};studio(h,hero()?'home':'title');ed.dirty=true;if(!was&&wantNext()&&!hasRig()&&!hasHull()){ed.mode=0;ed.want=wantNext();ed.wantAuto=1}studioUI();fit();toast('Just how you left it.',1800)}
/* leaving the table never throws anything away */
function studioLeave(){let e=ed;if(!e.dirty||!e.parts.length)return leaveStudio();draftPut();if(db.team.some(h=>h.id===e.h.id))return modal('Save your changes?',`<p>${esc(e.h.name)} looks different now.</p><div class="stack mt">${btn('leaveSave','Save them','ok','main')}${btn('leave','Throw them away','trash')}</div>`,'');leaveStudio();toast('Your character is kept. Go on with it any time.',2800)}

/* ---------- the pictures you already added ---------- */
const canBlob=c=>new Promise(ok=>c.toBlob(ok,'image/png'));
function posesPut(){clearTimeout(poT);poT=setTimeout(async()=>{let S=vSlots;if(!S||!pbCount())return vaultPut(POKEY,null).catch(()=>{});try{let o={kind:S.kind,pics:{}};for(let k of allViews)if(S[k])o.pics[k]=S[k].b9??=await canBlob(S[k]);if(vSlots===S)await vaultPut(POKEY,o)}catch(e){}},250)}
async function posesGet(){if(posesAsked)return;posesAsked=1;try{let o=await vaultGet(POKEY);if(!o?.pics||vSlots&&pbCount())return;let S={...(o.kind?{kind:o.kind}:{})};for(let k of allViews)if(o.pics[k]){let u=URL.createObjectURL(o.pics[k]),m=new Image;m.src=u;await m.decode();S[k]=shrink(m,1600);S[k].b9=o.pics[k];URL.revokeObjectURL(u)}if(vSlots&&pbCount())return;vSlots=S;if(pbCount()&&ed?.hub&&!ed.firstBones&&!paused)studioUI()}catch(e){}}
function posesDone(){vSlots=null;posesAsked=1;clearTimeout(poT);vaultPut(POKEY,null).catch(()=>{})}
function keptAct(a,k){switch(a){case 'draftGo':draftGo(k);return true;
 case 'leaveSave':commitAs(ed.h.name);leaveStudio();toast('Saved.');return true}return false}
/* a copy of the game opened as a file keeps its own saves, apart from the one on the web */
const fromFile=!/^https?:$/.test(location.protocol);
