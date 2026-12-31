/* ================================================================
   LIFE · who it is. One tap sets how it stands, walks and sounds,
   and what it calls out when you fight together
   ================================================================ */
const tempers={
 brave:{n:'Brave',m:'proud',p:1,say:'glad',i:'flag',l:['Follow me!','I am not afraid!','Stand tall!']},
 kind:{n:'Kind',m:'natural',p:1.12,say:'hey',i:'heart',l:['I am here!','Let me help!','Careful, friend!']},
 goofy:{n:'Goofy',m:'bouncy',p:1.32,say:'glad',i:'music',l:['Boing!','Catch this!','Wheee!']},
 fierce:{n:'Fierce',m:'wild',p:.80,say:'roar',i:'flame',l:['Out of my way!','Raaah!','More!']},
 sneaky:{n:'Sneaky',m:'sneaky',p:1.06,say:'ask',i:'eye',l:['Behind you.','Too slow.','Shh.']},
 mighty:{n:'Mighty',m:'heavy',p:.68,say:'low',i:'shield',l:['Hold still.','Down you go.','Heavy, am I?']},
 spooky:{n:'Spooky',m:'undead',p:.9,say:'low',i:'moon',l:['Boo.','I heard a noise.','It is so dark.']},
 robotic:{n:'Robotic',m:'machine',p:1,say:'hey',i:'gear',l:['Target found.','Helping.','Beep.']}};
paths.flame??='M12 21a6.500 6.500 0 0 1-6.500-6.500c0-3.500 2.500-5 3.500-8 1.500 1 2 2.300 2 3.500 1.200-1.300 1.700-4 .800-7 3.800 1.700 6.700 6.300 6.700 11.200A6.500 6.500 0 0 1 12 21z';
paths.moon??='M19 14.500A8 8 0 0 1 9.500 5 8 8 0 1 0 19 14.500z';
const temperOf=P=>tempers[P?.[0]?.pe]||null;
/* works on any list of parts, in the studio or outside it */
function setTemper(P,m,k){let T=tempers[k];if(!T)return;let M=m.mo||prepMotion(m),set1=manners[T.m][1],by=new Map(P.map(d=>[d.id,d]));for(let g of M.groups){let o=set1[g.cl]&&MOVES[g.cl]?.o[set1[g.cl]]?set1[g.cl]:'natural';for(let id of g.ids){let d=by.get(id);if(!d)continue;for(let q of [d,by.get(d.twin)])if(q)q.mv={...(q.mv||{}),o,s:1,r:1,l:.5}}}P[0].pe=k;P[0].vo={...P[0].vo,p:T.p};voCache.delete(P)}
function sayAs(P,mood,v=.32,len=.3){usedSound=true;voAt=0;speakAs(P,mood,len,v)}
function temperGrid(P,act){let k=P[0]?.pe;return `<div class="temps">${Object.entries(tempers).map(([id,t])=>`<button data-do="${act}:${id}" class="${k===id?'on':''}" aria-pressed="${k===id}"><span>${I(paths[t.i]?t.i:'heart',20)}</span><b>${t.n}</b></button>`).join('')}</div>`}
function voiceRow(P,act){let q=voicePick(P),K=Object.keys(voiceKinds),i=K.indexOf(q.k);return `<div class="voRow">${ic(act+':'+K[(i+K.length-1)%K.length],'back','The voice before','circle light')}<button data-do="${act}Go" class="voNow">${I('sound',19)}<span><small>Voice</small><b>${voiceKinds[q.k].n}</b></span></button>${ic(act+':'+K[(i+1)%K.length],'next','The next voice','circle light')}</div>`}
function lifePane(){let e=ed;return `${temperGrid(e.parts,'temper')}${voiceRow(e.parts,'vox')}<label class="fs voP"><span>Deep to high<i></i></span><input type="range" data-fx="vo.p" data-u="%" aria-label="Deep to high" min=".45" max="2" step=".01" value="${e.parts[0].vo?.p??1}"></label><div class="easyTry">${btn('anim:0','Idle','',e.anim===0?'btn on':'btn')}${btn('anim:1','Run','',e.anim===1?'btn on':'btn')}${btn('swing','Strike','sword')}${btn('anim:4','Dance','music',e.anim===4?'btn on':'btn')}</div>${hasHull()?`<div class="row easyRow">${btn('eyeTap',e.eyeTap?'Now tap one of its eyes':eyeOf(e.parts.find(d=>d.hv).hv)?'Set the eyelids':'Let its eyes blink','eye',e.eyeTap?'btn on':'btn')}${e.eyeTap&&eyeOf(e.parts.find(d=>d.hv).hv)?btn('eyeOff','No blinking'):''}</div>`:''}<div class="row easyRow">${btn('photo','Photo','cam')}${btn('show','Showcase','film')}</div>`}
/* the partner speaks the way it is */
const temperLine=(h,l)=>{let t=temperOf(h?.parts);return t?one(t.l):one(l)};

