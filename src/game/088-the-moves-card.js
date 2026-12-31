/* ================================================================
   THE MOVES CARD · what this creature can do, and what you have done
   ================================================================ */
const mvLog=()=>{let g=db.log??={};return g.mv&&typeof g.mv==='object'&&!Array.isArray(g.mv)?g.mv:(g.mv={})};
const inputSay=()=>{let i=typeof inputKind==='string'?inputKind:'';return i};
const mvAll=[
 ['chain','Three-hit chain','Strike three times in a row. Each hit comes from a different part.','sword',()=>true],
 ['launch','Launch','Hold Heavy and let go. The foe flies up.','bolt',h=>opens(h,'h')],
 ['drop','Drop strike','Jump, then Strike on the way.','jump',()=>true],
 ['air','Air strikes','Jump next to a foe that is in the air and Strike.','wing',h=>opens(h,'h')],
 ['slam','Slam','Three air strikes in a row. The last one throws it into the ground.','flag',h=>opens(h,'h')],
 ['dash','Dash strike','Dash, then Strike right away.','dash',()=>true],
 ['dodge','Perfect dodge','Dash just as a hit lands. The foes slow down.','spark',()=>true],
 ['counter','Counter','Guard just before a hit.','shield',()=>true],
 ['sign','Signature move','Fight until your drawing glows, then tap it.','sign',h=>!!h.sign],
 ['finish','Finishing blow','Beat a rival or a guardian down to nothing, then Strike.','star',()=>db.done.length>0],
 ['assist','Partner follow-up','Launch a foe while your partner is close.','heart',()=>!!buddyOf()],
 ['duo','Two signatures','Give your partner a drawing too, then pick Two drawings as your team move.','team',h=>!!h.sign&&!!buddyOf()?.sign]];
function moveDone(k){let r=run;if(!r||r.training||r.board)return;let g=mvLog();if(g[k])return void g[k]++;g[k]=1;let q=mvAll.find(z=>z[0]===k);if(!q)return;db.pearls+=3;(r.mvQ??=[]).push(q);sfx('coin');save(true)}
function mvBadge(dt){let r=run;if($("trekEnd")||r.fin){$("mvGot")?.remove();r.mvT=0;return}if(r.mvT>0){r.mvT-=dt;return}let q=r.mvQ?.shift(),b=$('mvGot');if(!q){if(b)b.remove();return}r.mvT=1.9;b?.remove();b=document.createElement('div');b.id='mvGot';b.className='pass';b.innerHTML=`${I(paths[q[3]]?q[3]:'star',19)}<span><small>New move</small><b>${esc(q[1])}</b></span><em>+3 ${I('gem',13)}</em>`;ui.append(b)}
function movesCard(back){let h=run?.h||hero(),g=mvLog(),L=mvAll.filter(q=>q[4](h)),m=run?.p.m,C=run?.chain;modal('Moves',`${C?`<div class="mvChain">${C.map((q,i)=>`<span><small>Hit ${i+1}</small><b>${esc(q.A.n)}</b></span>`).join(I('next',16))}</div>`:''}<div class="mvList">${L.map(([k,n,t,i])=>`<div class="${g[k]?'ok':''}"><span>${I(paths[i]?i:'star',20)}</span><p><b>${n}</b><small>${t}</small></p>${g[k]?I('ok',18):''}</div>`).join('')}</div><p class="small muted mt">${L.filter(q=>g[q[0]]).length} of ${L.length} done. The first time you do one you earn 3 pearls.</p>`,esc(h.name),back)}
/* one reminder per area, only while there is something to try it on */
function mvTip(dt){let r=run;if(!r.trek||r.tipD||r.ending||r.training||r.guard||!cfg().guide||r.hint>0||r.sgn)return;if(!r.enemies.some(e=>!e.prop&&e.alert&&e.hp>0&&dst(e,r.p)<8))return;r.tipT=(r.tipT||0)+dt;if(r.tipT<3.5)return;r.tipD=1;let g=mvLog(),q=mvAll.find(z=>!g[z[0]]&&z[4](r.h)&&!['finish','sign','duo','assist','slam'].includes(z[0]));if(q&&!(r.id===0&&(r.stage.trek?.k||0)<1))hint(q[1]+': '+q[2],5)}
