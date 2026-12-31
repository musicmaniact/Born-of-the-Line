/* ================================================================
   POWERS YOU PICK · say what it is made of while you build it. The
   strike carries it from the first fight, the powers follow it, and
   you see which one comes at which level before you ever start
   ================================================================ */
const pkSlots=[['s','Strike'],['a','Power 1'],['b','Power 2'],['m','Special']],elNm=i=>i===4?'Electric':elName[i],pkNow=()=>natureNow();
function pkPane(){let e=ed,h=e.h,P=powSet(),el=pkNow(),lv=h.lv||1,sl=['a','b','m'].includes(e.pslot)?e.pslot:'a';e.pslot=sl;let m=e.model,from=q=>{let n=q?.ids.pin&&m.nodes[q.ids.pin.w];return n?useName(m,n):q?.g.label||''};
 return `<p class="pwTip big"><b>What is it made of?</b> ${h.pe?'Its strikes and powers follow this.':`It looks like <b>${elNm(el)}</b> to me. Tap another one to change it.`}</p><div class="fWrap powEls pkEls">${elName.map((t,i)=>btn('pkEl:'+i,elDotOf(i)+elNm(i),'','chip '+(el===i?'on':''))).join('')}</div>
 <h4>What it can do, and when</h4><div class="pkList">${pkSlots.map(([k,t])=>{let q=P[k],need1=openAt[k]||1,on=k===sl,nm=k==='s'?(q?q.A.n:'Strike'):q?(q.mp?powName(q):q.A.n):'Nothing yet';return `<div class="pkRow ${on?'on':''}"><button data-do="pkRow:${k}" ${k==='s'?'disabled':''} aria-expanded="${on}"><em>${need1<=1?'Start':'Level '+need1}</em><span><small>${t}</small><b>${q?.mp||k==='s'?elDotOf(k==='s'?el:q.el,k==='s'?null:q.c):''}${esc(nm)}</b></span><small>${k==='s'?elNm(el)+' sparks':esc(from(q))}</small></button>${on?`<div class="pkMore"><p>Tap your character where it should come from.</p><div class="fWrap">${powWays.map(([w,n])=>btn('pkWay:'+w,n,'','chip '+(q?.o===w?'on':''))).join('')}</div><div class="pkDots" role="group" aria-label="Made of">${elName.map((n,i)=>`<button data-do="pkE:${i}" class="${q?.mp&&q.el===i?'on':''}" aria-label="${elNm(i)}" title="${elNm(i)}">${elDotOf(i)}</button>`).join('')}</div><div class="row easyRow">${btn('powPlay','Show it','play')}${btn('tryOut','Try it out','sword')}</div></div>`:''}</div>`}).join('')}</div>${e.askP?`<div class="row pwGo">${btn('pkDone','That is right. Name it','ok','main wide')}</div>`:''}`}
function pkAct(a,k){let e=ed;if(!e)return false;if(a==='tryOut'){tryOut();return true}if(!a.startsWith('pk'))return false;let P=powSet(),q=P[e.pslot],g=q?.g?.root?q.g:measure(e.model).groups.find(g=>g.root),show=()=>{let z=powSet()[e.pslot];if(z)playAct(z)};switch(a){
 case 'pkEl':{checkpoint();e.h.pe=1;e.h.aff=+k;e.h.an=undefined;delete e.h.an;let was=e.pslot,own=s=>e.parts.some(d=>d.at?.some(z=>z.s===s));/* the hits stay what they were */for(let s of ['s','b'])if(P[s]&&!P[s].mp&&!own(s)&&P[s].g.root)setPower(s,P[s].g,P[s].o);for(let s of ['a','b','m']){let z=P[s];if(z?.mp&&z.g.root){e.pslot=s;pkPut(z.g,z.o,+k)}}e.pslot=was;e.pinM=null;e.dirty=true;sfx('coin');if(!powSet()[was]?.mp)e.pslot='a';show();studioUI();return true}
 case 'pkRow':e.pslot=k;sfx('click');show();studioUI();return true;
 case 'pkWay':if(g)atkPut(g,k,q?.mp?q.el:pkNow());return true;
 case 'pkE':if(g)atkPut(g,q?.mp?q.o:wayFor(g.cl),+k);return true;
 case 'pkDone':if(!e.h.pe){e.h.aff=pkNow();e.h.pe=1;delete e.h.an}e.askP=0;nameCreation();return true}return false}
/* change what one power is made of and leave the rest of it alone */
function pkPut(g,o,el){let e=ed,sl=e.pslot,w=e.parts.flatMap(d=>d.at||[]).find(z=>z.s===sl);if(w){w.e=el;delete w.c}else setPower(sl,g,o,el)}
/* a new character is asked once, right before it gets its name */
function pkAsk(){let e=ed;if(!e?.parts.length||e.powSeen||e.lesson||!simple()||db.team.some(q=>q.id===e.h.id))return false;e.powSeen=1;e.askP=1;e.ask=0;e.mode=6;e.mview='pick';e.pslot='a';studioUI();let z=powSet().a;if(z)playAct(z);return true}
/* a strike with a little of its power in it */
const pkEl=h=>h?.pe?h.aff||0:-1;
function pkTouch(a,e,k){let r=run,el=pkEl(r.h);if(el<0||a.q.slot!=='s'||r.proc)return;let E=vfE(el),y=vfG(e.x,e.z)+.92*(e.scale||1),last=r.combo===2;vfSparks(last?12:6,e.x,y,e.z,last?6:4,E);vfStar(e.x,y,e.z,last?.8:.5,E.a,E.b,.14);if(el===4)e.zp=VF.t+(last?.8:.35);if(el===1)e.wt=VF.t+1.2;if(!last||e.hp<=0||e.prop)return;if(el===0){e.burn=max(e.burn||0,1.2);e.dot=.4}if(el===6)e.slow=max(e.slow||0,.8);if(k)vfSay(el,'hit',e.x)}
function pkTrail(){let el=pkEl(run?run.h:ed?.h);if(el<0)return ['#fffbe6','#ffc24a'];let E=vfE(el);return [E.a,E.b]}
