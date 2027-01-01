/* ================================================================
   THE POSE BOARD · the first thing you see when you make somebody:
   a spot for the front, the side, the back and the arm. Add them all
   at once or one by one, tap one to change it, and bring it to life
   ================================================================ */
const pbName={front:'Front',side:'Side',back:'Back',arm:'Arm',top:'Above',bottom:'Below'},pbArt={side:'sideT',arm:'armN',top:'topN',bottom:'botN'},pbCount=()=>allViews.filter(k=>vSlots?.[k]).length;
const pbKinds=[['auto','Auto'],['body','Living'],['obj','Object'],['any','Doodle']];
function pbBoard(){let S=vSlots??={},ob=S.kind==='obj',any=S.kind==='any',n=pbCount(),base=ob?['front','side','back','top','bottom']:any?['front']:['front','side','back','arm'],more=ob||any?[]:['top','bottom'].filter(k=>S[k]||S.more),show=[...base,...more,...allViews.filter(k=>S[k]&&!base.includes(k)&&!more.includes(k))],p=S.pick,ready=S.front||S.side&&!ob&&!any;
 let tile=k=>`<button data-do="pbT:${k}" class="pbT ${S[k]?'has':''} ${p===k?'on':''} ${p&&p!==k?'to':''}" aria-label="${pbName[k]}${S[k]?', added':', add a picture'}"><span>${S[k]?`<img alt="" src="${pbPic(S[k])}">`:ob?objSVG(k):any?I('pen',34):poseSVG(pbArt[k]||k,92)}</span><b>${S[k]?'':I('add',13)}${any?'Your doodle':pbName[k]}</b></button>`;
 return `<div class="pbHead"><b>Add your poses</b><span>${any?'Any shape at all. You say what each part is.':ob?'The front is enough. More sides make it more exact.':n?'Something in the wrong spot? Tap it.':'All at once, one sheet or a zip. I sort them. Even one is enough.'}</span></div>
 <div class="pbRow n${show.length}">${show.map(tile).join('')}</div>
 ${p?`<div class="pbFix"><b>${pbName[p]}.</b><span>Tap another spot to move it there.</span>${btn('pbNew:'+p,'Change','pic','btn smallbtn')}${btn('pbOut:'+p,'Take out','x','btn smallbtn')}</div>`:''}
 <div class="pbGo">${btn('pbAdd',n?'Add more':'Add your pictures','pic',n?'btn':'main')}${n?btn('svGo','Bring it to life','spark','main',off(!ready)):''}</div>
 <div class="pbMore"><div class="pbKind">${seg('pbKind',pbKinds,S.kind||'auto')}</div>${n?btn('pbClear','Start over','undo','btn plain'):''}${!ob&&!any&&!S.more&&!S.top&&!S.bottom?btn('pbMore','Above and below','','btn plain'):''}${navigator.clipboard?.read&&!n?btn('pbPaste','Paste','','btn plain'):''}${btn('svWords','Best layout','','btn plain')}</div>`}
const pbPics=new WeakMap;function pbPic(c){let u=pbPics.get(c);if(!u)pbPics.set(c,u=onPage(c,240));return u}
/* the board is the whole page when you start, and a card when you are already building */
function boardUI(){if(!ed)return;posesPut();if(ed.hub){close(true);studioUI()}else modal('New pictures',`<div class="pb inCard">${pbBoard()}</div>`,'It replaces the body you have')}
function surveyOpen(){vSlots??={};boardUI()}
function sheetUI(){vSlots.pick='';if(!sheetUI9)boardUI()}
/* whatever you hand over finds its own spot */
function pbTake(l,to=''){let old=vSlots||{},had=pbCount(),kind=old.kind,more=old.more;
 if(l.length===1){let c=l[0].c,v=[];if(kind!=='any')try{v=splitViews(c)}catch(e){}if(v.length>1&&(!had||to===''||v.length>2)){vSlots={...old,...sheetSort(v)};toast(v.length>2?'I see it from '+(vSlots.arm&&v.length<4?'three sides, and its arm':v.length+' sides')+'.':'I see two figures on this one.',2600)}
  else{let k=to||(nameView(l[0].name||'')||'').replace('+','');if(!allViews.includes(k)||!to&&old[k])k=(kind==='any'?['front']:['front','side','back','arm','top','bottom']).find(k=>!old[k])||'front';vSlots={...old,[k]:shrink(c,1600)}}}
 else{let keep=sheetUI9;sheetUI9=1;try{manySort(l)}finally{sheetUI9=keep}vSlots={...(had+l.length>6?{}:old),...vSlots}}
 if(kind)vSlots.kind=kind;if(more)vSlots.more=more;vSlots.pick='';sfx('coin');boardUI()}
let sheetUI9=0;
function pbAct(a,k){if(!ed)return false;let S=vSlots??={};switch(a){
 case 'hubPic':case 'picNew':if(!simple())return false;if(ed.hub)askPictures(l=>pbTake(l));else boardUI();return true;
 case 'pbAdd':askPictures(l=>pbTake(l));return true;
 case 'pbNew':askPictures(l=>{delete S[k];pbTake(l,k)});return true;
 case 'pbT':if(S.pick===k)S.pick='';else if(S.pick){[S[k],S[S.pick]]=[S[S.pick],S[k]];for(let q of [k,S.pick])if(!S[q])delete S[q];S.pick='';sfx('click')}else if(S[k])S.pick=k;else{askPictures(l=>pbTake(l,k));return true}boardUI();return true;
 case 'pbOut':delete S[k];S.pick='';sfx('back');boardUI();return true;
 case 'pbClear':vSlots=S.kind?{kind:S.kind}:{};boardUI();return true;
 case 'pbMore':S.more=1;boardUI();return true;
 case 'pbKind':S.kind=k==='auto'?undefined:k;S.pick='';boardUI();return true;
 case 'pbPaste':pbPaste();return true}return false}
async function pbPaste(){try{for(let it of await navigator.clipboard.read()){let t=it.types.find(t=>t.startsWith('image/'));if(!t)continue;let u=URL.createObjectURL(await it.getType(t)),m=new Image;m.src=u;await m.decode();let c=shrink(m,2600);URL.revokeObjectURL(u);return pbTake([{name:'',c}])}toast('There is no picture to paste. Copy one first.')}catch(e){toast('I could not read a copied picture here.')}}

/* ---------- where everybody begins ---------- */
function easyHub(){let e=ed,big=(a,i,t,s,c='')=>btn(a,`<span class="hubI">${I(i,30)}</span><span><b>${t}</b><small>${s}</small></span>`,'','hubBig '+c);ink.style.visibility='hidden';posesGet();
 if(e.firstBones){let mine=myFrames(),all=mine.length?`<h4>My skeletons</h4><div class="fGrid">${mine.map(f=>skelCard(f.id,f.n)).join('')}</div>`:'';all+=e.moreBodies?skelKinds.map(([t,l])=>`<h4>${t}</h4><div class="fGrid">${l.map(([id,n])=>skelCard(id,n)).join('')}</div>`).join(''):`<div class="fGrid">${easyBodies.map(([id,n])=>skelCard(id,n)).join('')}</div>${btn('easyMore','More bodies','add','btn wide mt')}`;
  ui.innerHTML=`<div class="hub pass easyHub boneHub"><div class="hubTop"><div class="flex">${ic('firstMain','back','Back','circle light')}<h1 class="grow">Pick a skeleton</h1></div></div><div class="hubBody scroll active"><section class="hubBones"><p>Pick the closest one. You draw your own character over its bones.</p>${all}</section></div></div>`;wantThumbs();return}
 let order=[...db.team.keys()].sort((a,b)=>(b===db.active)-(a===db.active)),dr=drafts.filter(d=>d.parts?.length),go=dr.length||order.length?`<h3>Keep working on</h3><div class="hubMine">${dr.map(d=>btn('draftGo:'+d.id,thumbImg('draft:'+d.id)+`<span>${esc(d.h.name||'New one')}<small>Not finished</small></span>`,'','card draftC')).join('')}${order.map(i=>{let h=db.team[i];return btn('hubEdit:'+h.id,thumbImg('hero:'+h.id)+`<span>${esc(h.name)}</span>`,'','card')}).join('')}</div>`:'';
 ui.innerHTML=`<div class="hub pass easyHub poseHub"><div class="hubTop"><div class="flex">${ic('leave','back','Back','circle light')}<h1 class="grow">${isNew()?'Make your character':'New character'}</h1>${isNew()?'':ic('allTools','gear','All tools','btn')}</div></div><div class="hubBody scroll active"><section class="pb">${pbBoard()}</section><section class="pbOr">${go}<h3>Or start without a picture</h3><div class="hubStart">${big('hubBlank','pen','Draw it here','One part at a time. I show you where.')}${big('firstBones','bone','Start with a skeleton','Draw over its bones.')}${tubesCard()}</div></section></div></div>`;wantThumbs()}

/* ---------- drawing it yourself: a faint outline shows where the next part goes ---------- */
function gdShapes(k){let e=ed,b=visibleBounds(),el=(x,y,rx,ry,o=1)=>`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" opacity="${o}"/>`,say=(x,y,t)=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}">${t}</text>`;
 if(!e.parts.length){let c=screen(V(0,0,0)),r=min(b.h*.24,b.w*.2);return el(c.x,c.y,r*.8,r)+say(c.x,c.y-r*.45,'Body')}
 if(abs(sin(e.yaw))>.25||cos(e.yaw)<0||abs(e.pitch)>.25)return '';let P=e.parts,B=P.find(d=>d.type==='Body')||P[0],hd=P.find(d=>d.type==='Head'),on=['Eye','Jaw','Ear','Horn','Nose'].includes(k)&&hd||B,D=dimensions([on]),c=D.center,z=D.sz,at=(x,y)=>screen(V(c.x+x*z.x,c.y+y*z.y,c.z)),u=at(0,0),px=HY(at(.5,0).x-u.x,at(.5,0).y-u.y)*2,py=HY(at(0,.5).x-u.x,at(0,.5).y-u.y)*2;
 let pill=(x0,y0,x1,y1,w,o=1)=>{let p=at(x0,y0),q=at(x1,y1),l=HY(q.x-p.x,q.y-p.y),a=Math.atan2(q.y-p.y,q.x-p.x)*180/PI;return `<rect x="${(-w/2).toFixed(1)}" y="${(-w/2).toFixed(1)}" width="${(l+w).toFixed(1)}" height="${w.toFixed(1)}" rx="${(w/2).toFixed(1)}" opacity="${o}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${a.toFixed(1)})"/>`};
 switch(k){case 'Head':{let r=min(px,py)*.42,p=at(0,.5);return el(p.x,p.y-r*.82,r,r)+say(p.x,p.y-r*.72,'Head')}
  case 'Eye':{let r=max(6,min(px,py)*.09),p=at(-.2,.08),q=at(.2,.08);return el(p.x,p.y,r,r*1.15)+el(q.x,q.y,r,r*1.15,.45)}
  case 'Jaw':{let p=at(0,-.24);return el(p.x,p.y,max(10,px*.16),max(4,py*.05))}
  case 'Arm':return pill(.44,.24,1.0,-.08,px*.2)+pill(-.44,.24,-1.0,-.08,px*.2,.4);
  case 'Leg':return pill(.24,-.42,.28,-.98,px*.22)+pill(-.24,-.42,-.28,-.98,px*.22,.4);
  case 'Ear':case 'Horn':return pill(.3,.42,.42,.78,px*.18)+pill(-.3,.42,-.42,.78,px*.18,.4);
  case 'Wing':{let p=at(1,.35),q=at(-1,.35);return el(p.x,p.y,px*.55,py*.34)+el(q.x,q.y,px*.55,py*.34,.4)}}return ''}
function gdTick(){let e=ed,s=$('gdS'),k=e&&easyOn()&&!e.hub&&!pw&&!paused&&e.mode===0&&!stroke&&!gesture&&!e.camTo&&!hasHull()&&!hasRig()?e.parts.length?e.want:'Body':'',h=k?gdShapes(k):'';if(!h){s?.remove();return}
 if(!s){s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.id='gdS';s.setAttribute('aria-hidden','true');document.body.append(s)}if(s.h9!==h){s.h9=h;s.innerHTML=h}}

/* ---------- the last thing before the name: how does it fight? ---------- */
function fightPane(){let e=ed,P=powSet(),s=P.s,a=P.a,el=pkNow(),g=fgRec('s')?.g;e.pslot='s';
 return `<div class="fgTop"><h3 class="fgH">How does it attack?</h3>${btn('fgShow:s',esc(s?.A.n||'Strike'),'play','btn smallbtn','aria-label="Watch its attack"')}</div><button data-do="fgDraw" class="fgBig ${g?'done':''}"><span class="fgI">${g?I('ok',26):`<svg viewBox="0 0 44 44" width="40" height="40" aria-hidden="true"><path d="M7 35C10 22 20 27 24 18S34 8 38 9" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 7"/><circle cx="7" cy="35" r="4.500" fill="currentColor"/><path d="M33 4l7 4-5 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`}</span><span><b>${g?'Your own attack: '+esc(s.A.n):'Draw its attack'}</b><small>${g?'Tap to change it.':'Swipe, uppercut, kick, tail whip. Tap a part, draw one line.'}</small></span></button>
 <p class="fgQ">What is it made of?</p><div class="fWrap powEls pkEls">${elName.map((t,i)=>btn('pkEl:'+i,elDotOf(i)+elNm(i),'','chip '+(el===i?'on':''))).join('')}</div>
 <div class="fgNow"><span>First power: <b>${esc(a?a.mp?powName(a):a.A.n:'Nothing yet')}</b></span>${a?btn('fgShow:a','Watch','play','btn smallbtn'):''}</div>
 <div class="row pwGo">${btn('tryOut','Try it out','sword')}${btn('pkDone','Name it','ok','main')}</div><div class="fgMore">${btn('mview:parts','What each part does','','btn plain')}${btn('mview:move','How it runs','','btn plain')}</div>`}
const fgRec=s=>ed.parts.flatMap(d=>d.at||[]).find(z=>z.s===s);
/* straight to the drawing table for the first strike, from anywhere */
function fgNew(){studio(hero(),'home');let e=ed;e.mode=6;e.tab='motion';e.mview='pow';e.pslot='s';studioUI();fit();mvOpen()}
function fgAct(a,k){let e=ed;if(!e||!a.startsWith('fg'))return false;switch(a){
 case 'fgDraw':e.pslot='s';mvOpen();return true;
 case 'fgShow':{let z=powSet()[k];if(z)playAct(z);return true}}return false}
