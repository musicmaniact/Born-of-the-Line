/* ==========================================================================
   ONE THING AT A TIME · cards wait for each other and tips wait for cards.
   Nothing you were reading is thrown away, it comes back afterwards
   ========================================================================== */
const cardUp=()=>!!run?.scn||!!fx.querySelector('.gcard:not(.out)');
function hintShow(t,d){let r=run,b=$('playHint');r.hint=r.hintD=d;b.textContent=t;b.style.display='block'}
function hintLater(t,d,was){let r=run,q=r.hq??=[];if(q.some(h=>h.t===t))return;q.push({t,d,till:r.time+(was?14:11)});if(q.length>2)q.shift()}
/* a card is coming up: put the tip away and keep it for afterwards */
function hintPark(){let r=run,b=$('playHint');if(r&&r.hint>.7&&b.style.display==='block'&&b.textContent)hintLater(b.textContent,max(2.6,r.hint),1);if(r)r.hint=0;b.style.display='none'}
function lvShow(h,q){let r=run;if(!r)return;let c=$('trekCard');if(c&&!c.classList.contains('out')||r.scn||fx.querySelector('.gcard')){r.lvQ=[h,q];return}hintPark();let d=$('lvCard')||document.createElement('div');d.id='lvCard';d.className='pass';d.innerHTML=`<small>Level ${h}</small>${q.length?`<b>${q.map(z=>z[0]).join(' and ')}</b><i>${q[0][1]}</i>`:`<b>You grew</b><i>One star to spend</i>`}`;ui.append(d);clearTimeout(levelUp.t);levelUp.t=setTimeout(()=>d.remove(),q.length?3000:1700)}
function tellRun(){let r=run;if(!r||r.fin||r.ending)return;if(r.lvQ&&!cardUp()){let q=r.lvQ;r.lvQ=null;lvShow(...q);return}if(!r.hq?.length||r.hint>0||cardUp())return;let q=r.hq.shift();if(r.time<q.till)hintShow(q.t,q.d)}

