/* ================================================================
   047 · A CLEAR VIEW · nothing is written across the middle of the
   screen while you play. Tips are one thin line between the thumbs,
   names live in the corner, and a tip you know by heart stays away
   ================================================================ */
const tipKey=t=>{let n=7;for(let c of t.replace(/\d+/g,'#'))n=(n*31+c.charCodeAt(0))>>>0;return 'h'+n.toString(36)},tipTime=(t,d)=>clamp(.8+t.length*.034,1.3,min(max(1.3,d),3.1));
/* one stage says a thing once, not again in every area */
const tipOn={id:-1,S:{}};
function hint(t,d=4){let r=run;if(!r||!cfg().guide)return;let b=$('playHint'),on=r.hint>0&&b.style.display==='block',k=tipKey(t),long=t.length>30,S=r.tipS??={},T=db.told??={};if(tipOn.id!==r.id)Object.assign(tipOn,{id:r.id,S:{}});let st=tipOn.S;
 if(on&&b.textContent===t)return;if(S[k]!==undefined&&r.time-S[k]<(long?75:6))return;if(long&&!r.training&&!r.page&&!r.guard&&!r.giant&&st[k]!==undefined&&clock-st[k]<240)return;
 if(long&&!r.page&&!r.training){if((T[k]||0)>=4)return}d=tipTime(t,d);if(cardUp())return hintLater(t,d);
 if(on&&!r.guard&&!r.giant&&r.hintD-r.hint<1.3&&r.hintD>1.2)return hintLater(t,d);S[k]=r.time;st[k]=clock;if(long)T[k]=(T[k]||0)+1;hintShow(t,d)}
/* ---------- deleting a character, and changing your mind ---------- */
function delAsk(id){let h=db.team.find(q=>q.id===id);if(!h)return;let one=db.team.length<2;promptYes('Delete '+esc(h.name)+'?',`${esc(h.name)} is level ${h.lv}. ${one?'This is your only character, so you will make a new one next. Your progress on the map stays.':'Your progress on the map stays.'} You can bring ${esc(h.name)} back from Recently deleted. The last three are kept there.`,'palGone:'+id,'Delete',teamMenu)}
function delGo(id){let i=db.team.findIndex(q=>q.id===id);if(i<0)return;let h=db.team[i],me=hero();db.bin=[h,...(db.bin||[]).filter(q=>q.id!==h.id)].slice(0,3);db.team.splice(i,1);db.active=max(0,db.team.indexOf(me));if(db.buddy===id)db.buddy='';palSel='';save();
 if(!db.team.length){close(true);cover();toast(h.name+' is in Recently deleted.',3200);return}sanctuary();teamMenu();toast(h.name+' was deleted.',2200)}
function binBack(id){let i=(db.bin||[]).findIndex(q=>q.id===id);if(i<0)return;if(db.team.length>=24)return toast('There is only room for 24 characters.');let h=db.bin[i];if(!mendHero(h))return toast('This one could not be opened.');db.bin.splice(i,1);if(db.team.some(q=>q.id===h.id))h.id=uid();db.team.push(h);if(db.team.length<2)db.active=0;palSel=h.id;save();sanctuary();teamMenu();toast(h.name+' is back.',2200)}
const binRow=()=>db.bin?.length?`<h4>Recently deleted</h4><div class="pals sm bin">${db.bin.map(q=>`<button class="palC" data-do="binBack:${q.id}" aria-label="Bring ${esc(q.name)} back">${thumbImg('hero:'+q.id,'')}<b>${esc(q.name)}</b><small>Bring back</small></button>`).join('')}</div>`:'';
function cleanBin(d){if(d?.bin===undefined)return;let ids=new Set(d.team.map(h=>h.id));d.bin=(Array.isArray(d.bin)?d.bin:[]).filter(h=>{if(!mendHero(h)||ids.has(h.id))return false;ids.add(h.id);return true}).slice(0,3)}
const binHeroes=()=>db.bin||[];
