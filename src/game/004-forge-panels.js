/* ================================================================
   THE FORGE · panels, gestures, thumbnails, showcase
   ================================================================ */
const isWide=()=>W/H>1.12&&W>=580;
const hasRig=()=>ed.parts.some(isRig);
paths.body='M12 2a3 3 0 1 1 0 6 3 3 0 1 1 0-6M5 10l7 0 7 0M12 9v7M12 15l-4 7M12 15l4 7';
paths.kit='M4 4h7v7H4zM13 13h7v7h-7zM16.5 3.5v7M13 7h7M7.5 13.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 1 0 0-7';
paths.dice='M4 4h16v16H4zM8.5 8.5v.1M15.5 15.5v.1M12 12v.1M15.5 8.5v.1M8.5 15.5v.1';
paths.cam='M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0';
paths.bone='M7 10a3 3 0 1 1-2-5 3 3 0 1 1 5 2l7 7a3 3 0 1 1 2 5 3 3 0 1 1-5-2Z';
paths.film='M3 5h18v14H3zM7 5v14M17 5v14M3 9.7h4M3 14.3h4M17 9.7h4M17 14.3h4';

const thumbs={},thumbQ=[];
const thumbImg=(k,alt)=>`<img alt="" data-th="${k}" ${thumbs[k]?`src="${thumbs[k]}"`:''}>`;
const thumbAsk=new Set;
/* what a portrait is a portrait of. The same drawing never has to be photographed twice */
function thumbKey(k){let [a,id]=k.split(':'),q=cfg().quality,p=a==='hero'?[...db.team,...binHeroes()].find(h=>h.id===id)?.parts:a==='form'?db.team.find(h=>h.id===id.split('-')[0])?.forms?.[+id.split('-')[1]]?.parts:null;return p?'th:'+partsSig(p)+q:a==='giant'||a==='fr'&&!myFrames().some(f=>f.id===id)?'tg:'+k+q:''}
function thumbShow(k){for(let i of document.querySelectorAll(`img[data-th="${k}"]`))i.src=thumbs[k]}
function wantThumbs(){for(let i of document.querySelectorAll('img[data-th]:not([src])')){let k=i.dataset.th;if(thumbs[k]){i.src=thumbs[k];continue}if(thumbQ.includes(k)||thumbAsk.has(k))continue;let id=quickTrips?'':thumbKey(k);if(!id){thumbQ.push(k);continue}thumbAsk.add(k);keptRead([id]).then(()=>{thumbAsk.delete(k);let v=kept.m.get(id);kept.m.delete(id);if(typeof v==='string'){thumbs[k]=v;thumbShow(k)}else if(!thumbQ.includes(k))thumbQ.push(k)})}}
function thumbKeep(k){let id=quickTrips?'':thumbKey(k);if(!id)return;let [a,i]=k.split(':'),p=a==='hero'?db.team.find(h=>h.id===i)?.parts:null;if(p&&picsOf(p).some(s=>!picOf(s).ok))return;keptPut(id,thumbs[k])}
function drawThumbs(){
 let k=thumbQ.shift();if(!k)return;let [a,id]=k.split(':'),whole=a!=='kit',S=min(a==='kit'||a==='bp'||a==='fr'?150:300,floorEven(min(cv.width,cv.height)*.9)),s=S/dpr,pk=peel;
 thumbing=true;peel=0;let scn=new T.Scene,c=new T.OrthographicCamera(-.56,.56,.56,-.56,-20,20);
 try{let m;if(whole){let parts=a==='draft'?drafts.find(d=>d.id===id)?.parts:a==='look'?ed&&lookParts(+id.split('-')[1]):a==='bp'?growBlueprint(id):a==='fr'?frameLook(id):a==='giant'?giantParts(+id):a==='evo'?(()=>{let [i,e]=id.split('-'),h=db.team.find(q=>q.id===i);return h&&evolutions[e]&&h.parts})():a==='past'?db.team.find(q=>q.id===id.split('-')[0])?.past?.[+id.split('-')[1]]:a==='form'?db.team.find(q=>q.id===id.split('-')[0])?.forms?.[+id.split('-')[1]]?.parts:(a==='hero'?[...db.team,...binHeroes()]:[db.ring?.rival,db.ring?.beat,challenger]).find(h=>h?.id===id)?.parts;if(!parts)return;m=buildModel(parts,scn,1,24);let q=m.dims;m.root.position.y=-q.sz.y*m.factor/2;m.rig&&animateModel(m,.4,0);m.root.rotation.y=-.5;c.position.set(0,.18,1);c.lookAt(0,0,0)}
 else{let t=kitTemplate(id),d=newPart(kits[id].t,kitOutline(id),[0,0,0],t.h.z,kits[id].col,null,[0,0,0],[0,0,0,1],KIT);d.kit=id;m=buildModel([d],scn,0,20);let g=grp(scn);m.root.position.set(-0,0,0);g.add(m.root);
  let md=kits[id].m;if(md==='wing')m.root.rotation.set(0,0,-.5);else if(['blades','guns'].includes(kits[id].c)&&['grip','gun'].includes(md)){m.root.rotation.set(0,md==='gun'?-PI/2:id==='chainsaw'||id==='inkBrush'?-.3:0,0);let w=grp(g);w.rotation.z=md==='gun'?-PI/2+.35:-.72;w.add(m.root)}else if(md==='thrust')m.root.rotation.set(.1,PI-.5,0);else if(md==='arm')m.root.rotation.set(PI/2-.25,0,.3);else if(kits[id].c==='hands')m.root.rotation.set(.42,id==='bladeArm'?1.2:kits[id].ext===2?-.65:0,PI);else if(md==='ridge')m.root.rotation.set(0,-1.2,0);else m.root.rotation.set(.22,-.45,0);
  g.updateMatrixWorld(true);animSubs(m.list[0],.3,0,0);let b=new T.Box3().setFromObject(g),q=b.getSize(V()),o=b.getCenter(V());let z=1/max(q.x,q.y,.01);g.scale.setScalar(z);g.position.set(-o.x*z,-o.y*z,0);c.position.set(0,0,1)}
 if(a==='fr'){c.zoom=1.2;c.updateProjectionMatrix()}c.updateMatrixWorld();edgeMat.uniforms.wh.value.set(s,s);edgeMat.uniforms.thick.value=.9;
 renderer.setViewport(0,0,s,s);renderer.setScissor(0,0,s,s);renderer.setScissorTest(true);renderer.clear();renderer.render(scn,c);
 let o=canvas(S,S);o.getContext('2d').drawImage(cv,0,cv.height-S,S,S,0,0,S,S);thumbs[k]=o.toDataURL('image/png');thumbShow(k);thumbKeep(k)}
 catch(e){console.warn('thumb',k,e);thumbs[k]='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg"/>')}
 finally{dispose(scn);renderer.setScissorTest(false);renderer.setViewport(0,0,W,H);thumbing=false;peel=pk}}
function floorEven(n){return Math.floor(n/2)*2}

/* ---------- panels ---------- */
const sld=(path,label,lo,hi,val,step=.01,unit='%')=>`<label class="fs"><span>${label}<i data-out="${path}">${unit==='%'?round(val*100):round(val*180/PI)+'°'}</i></span><input type="range" data-fx="${path}" data-u="${unit}" aria-label="${label}" min="${lo}" max="${hi}" step="${step}" value="${val}"></label>`;
const seg=(act,items,on)=>`<div class="fSeg">${items.map(([k,l,i])=>btn(act+':'+k,l,i||'',k==on?'on':'')).join('')}</div>`;
function bodyPanel(){let e=ed,d=selected(),t=e.tab,rig=hasRig(),h='';
 if(t==='make')h=`<div class="fGrid">${btn('surprise','<span class="fIcon">'+I('dice',34)+'</span><span>Surprise me</span>','','card hot')}${btn('picNew','<span class="fIcon">'+I('pic',32)+'</span><span>From my drawing</span>','','card')}${!e.dirty?btn('fGuide','<span class="fIcon">'+I('wand',32)+'</span><span>Step by step</span>','','card'):''}${blueprints.map(([id,n])=>btn('bp:'+id,thumbImg('bp:'+id)+`<span>${n}</span>`,'','card '+(rootRig(e.parts)?.rg.bp===id?'on':''))).join('')}${btn('tool:0','<span class="fIcon">'+I('pen',32)+'</span><span>Draw my own</span>','','card')}</div>`;
 if(t==='build'){let a=dnaOf(e.parts);h=rig?`<h4>Body</h4><div class="fCols">${sld('dna.mus','Muscle',0,2,a.mus)}${sld('dna.fat','Mass',0,2,a.fat)}${sld('dna.bone','Bone',.4,2.2,a.bone)}${sld('dna.pose','Hunch',-1,1.6,a.pose)}</div>
 <h4>Upper</h4><div class="fCols">${sld('dna.head','Head',.45,2.2,a.head)}${sld('dna.neck','Neck',.3,3,a.neck)}${sld('dna.sh','Shoulders',.6,1.9,a.sh)}${sld('dna.chest','Chest depth',.6,1.8,a.chest)}${sld('dna.waist','Waist',.5,1.9,a.waist)}${sld('dna.torso','Torso',.6,1.8,a.torso)}${sld('dna.armL','Arm length',.4,2.2,a.armL)}${sld('dna.armW','Arm width',.5,2,a.armW)}${sld('dna.hand','Hands',.5,2.2,a.hand)}</div>
 <h4>Lower</h4><div class="fCols">${sld('dna.hip','Hips',.6,1.9,a.hip)}${sld('dna.legL','Leg length',.4,2.2,a.legL)}${sld('dna.legW','Leg width',.5,2,a.legW)}${sld('dna.foot','Feet',.5,2.2,a.foot)}${sld('dna.tail','Tail',.4,2.2,a.tail)}</div>${btn('plain','Reset proportions','undo','btn wide mt')}`:emptyRig()}
 if(t==='traits')h=e.parts.length?traitsPanel():emptyRig();
 if(t==='region'){let list=[],seen=new Set;for(let p of e.parts)if(p.rg){let k=partName(p);if(p===d||!seen.has(k)&&!(d?.rg&&partName(d)===k)){list.push(p);seen.add(k)}}
  if(!rig)h=emptyRig();else{let g=d?.rg;h=`<div class="fChips">${list.map(p=>btn('freg:'+p.id,partName(p),'','chip '+(p===d?'on':''))).join('')}</div>`;
  if(!g)h+='<p class="small muted">Tap a body part on your creature, or pick one above.</p>';
  else if(g.k==='ext')h+=`<div class="fCols">${sld('rg.all','Size',.3,3,g.s[0])}${sld('rg.s1','Length',.3,3,g.s[1])}</div>${btn('shelf:hands','Swap for another','kit','btn wide mt')}`;
  else{let mus=muscleNames[g.k]||[],f={sn:0,sw:1,jw:1,br:.5,ck:.4,cr:1,no:0,ea:0,...g.f};
   h+=seg('tissue',tissues.map((n,i)=>[i,n]),g.ts||0)+`<div class="fCols">${sld('rg.s1','Length',.25,3,g.s[1])}${sld('rg.s0','Width',.35,2.6,g.s[0])}${sld('rg.s2','Depth',.35,2.6,g.s[2])}${sld('rg.ms','Muscle',0,2.5,g.ms??1)}${sld('rg.ft','Mass',0,3,g.ft??1)}</div>
   ${g.k==='head'?`<h4>Face</h4><div class="fCols">${sld('f.sn','Snout',0,1.4,f.sn)}${sld('f.sw','Snout width',.4,1.9,f.sw)}${sld('f.jw','Jaw',.3,2.2,f.jw)}${sld('f.br','Brow',0,2,f.br)}${sld('f.ck','Cheeks',0,2,f.ck)}${sld('f.no','Nose',0,2.5,f.no)}${sld('f.ea','Ears',0,2.5,f.ea)}${sld('f.cr','Skull',.6,1.5,f.cr)}</div>`:''}
   <h4>Muscles</h4><div class="fCols">${mus.map(([k,n])=>sld('mu.'+k,n,0,2.6,g.mu?.[k]??1)).join('')}</div>`}}}
 if(t==='limbs')h=bonesPanel();if(t==='motion')h=motionPanel();
 return seg('ftab',[['limbs','Skeleton'],['build','Shape'],['motion','Moves'],['traits','Traits']],t==='region'?'build':t)+(rig&&['build','region'].includes(t)?`<div class="mt4">${seg('ftab',[['build','Whole body'],['region','One part']],t)}</div>`:'')+`<div class="fPane scroll" id="fpane">${h}</div>`}
const emptyRig=()=>`<div class="fEmpty"><p>This creature has no skeleton yet. Pick a starter, or grow limbs from the drawing.</p><div class="row">${btn('ftab:make','Creatures','body','btn')}${btn('ftab:limbs','Limbs','add','btn')}</div></div>`;
function partsPanel(){let e=ed,d=selected(),k=isKit(d)?kits[d.kit]:null,ad=e.kview==='tune',h;
 if(!ad){h=`<div class="fChips">${shelves.map(([id,n,ic])=>btn('shelf:'+id,n,ic,'chip '+(e.shelf===id?'on':''))).join('')}</div><div class="fGrid">${kitIds.filter(i=>kits[i].c===e.shelf).map(i=>btn('add:'+i,thumbImg('kit:'+i)+`<span>${kits[i].n}</span>`,'','card '+(d?.kit===i?'on':''))).join('')}</div>`}
 else if(!d||isRig(d)&&!k)h='<div class="fEmpty"><p>Tap a part on your creature to adjust it.</p></div>';
 else{let q=d.kt||{};h=`<div class="fHead"><b class="grow">${esc(partName(d))}${twin(d)?` <span class="small muted">${e.mirror?'both sides':'one side'}</span>`:''}</b>${d.rg?'':ic('duplicate','clone','Copy','btn')+(twin(d)?ic('unpair','flip','Unlink the pair','btn on'):ic('mirror','flip','Mirror to the other side','btn'))+ic('delete','trash','Remove','btn')}</div>${familiesOfKit(d.kit)}${WP[d.kit]?`<div class="fTell"><b>${WP[d.kit].act}</b> · ${WP[d.kit].d}</div>`:''}<div class="fCols">${d.rg?sld('rg.all','Size',.3,3,d.rg.s[0]):`${sld('kit.s','Size',.25,3.5,q.s||1,.01)}${sld('kit.l','Stretch',.35,2.8,q.l||1)}${sld('kit.tw','Turn',-PI,PI,q.tw||0,.02,'°')}${sld('kit.ti','Tilt',-1.6,1.6,q.ti||0,.02,'°')}${sld('kit.sk','Sink',-.6,.6,q.sk||0)}`}</div>
 <div class="palette mt">${palette.map(c=>`<button aria-label="${c}" data-do="kcol:${c}" style="background:${c}" class="${d.col===c?'pick':''}"></button>`).join('')}<label class="picker" aria-label="Custom color"><input type="color" id="kitcolor" value="${d.col}"></label></div>
 <div class="flex gap4 mt"><select id="finKit" aria-label="Finish">${opt(finishes,d.mat)}</select></div>`}
 return seg('kview',[['shelf','Add parts','kit'],['tune','Adjust','gear']],e.kview)+`<div class="fPane scroll" id="fpane">${h}</div>`}
function paintExtras(){return `<div class="flex gap4 mt"><select id="fin" aria-label="Finish">${opt(finishes,selected()?.mat||0)}</select>${seg('scope',[[0,'This part'],[1,'Whole body']],ed.scope?1:0)}</div>`}
function peelBar(){return ed.mode===6&&ed.tab!=='motion'&&ed.parts.some(isFlesh)?`<div class="peel">${seg('peel',[[0,'Skin'],[1,'Muscle'],[2,'Skeleton']],peel)}</div>`:''}

/* ---------- edits ---------- */
function relay(full=true){sortParts(ed.parts);layout(ed.parts);rebuild()}
function limbRoots(k){return ed.parts.filter(d=>d.rg?.gk===k&&!(twin(d)&&ed.parts.indexOf(twin(d))<ed.parts.indexOf(d)))}
const limbCount=k=>limbRoots(k).length;
function growHere(kind){
 let e=ed,g=growths[kind],n=limbCount(kind),parts=e.parts,on=spotTarget(parts,g.on,[1,0,0]);if(!on)return;
 let old=limbRoots(kind).at(-1),rigBody=isRig(on),at=[...g.at],o={col:on.col,mat:on.mat||0,ts:on.rg?.ts||0},chest=parts.find(d=>d.rg?.k==='chest');
 if(old){at=[...old.rg.at];o.col=old.col;o.mat=old.mat;o.ts=old.rg.ts||0;o.u=old.rg.z[0]/({arm:.31,leg:.42,beastLeg:old.rg.fr?.32:.4,bugLeg:.17,tentacle:.3,tail:.36,head:.336}[kind]);let p=atPart(old.parent);if(p)on=p;let ext=branch(old).find(d=>d.rg?.k==='ext');if(ext){o.hand=o.foot=ext.kit}
  if(kind==='arm')at=[at[0]*.98,at[1]-.3,at[2]-.05];else if(kind==='tentacle')at=[at[0]*.8,at[1],at[2]-.25];else if(kind==='head'||kind==='tail'){at[0]+=.34*(n||1);o.pair=1;o.side=.45}else at=[at[0],at[1]-(on.rg&&abs(frameOf(on).q.y)<.1&&V(0,1,0).applyQuaternion(Q(...on.q)).z>.6?.34:0),at[2]-.3];o.gi=n%2;o.yaw=-.5*n}
 else{o.u=rigBody?clamp((frameOf(chest||on).s[0]+frameOf(chest||on).s[2])/1.64,.3,5):clamp(dimensions(parts).total/4.4,.05,12);if(!rigBody)at={arm:[.42,.12,0],leg:[.24,-.36,0],beastLeg:[.28,-.3,0],bugLeg:[.36,-.1,0],tentacle:[.28,-.3,0],tail:[0,-.25,-.36],head:[0,.44,0]}[kind];if(kind==='head'&&!rigBody&&parts.some(d=>d.type==='Head'&&!d.rg)){at=[.46,.3,0];o.pair=1;o.side=.9;o.n=2}}
 let need=(kind==='tail'?6:kind==='tentacle'?5:4)*(g.pair||o.pair?2:1);if(parts.length+need>MAXP)return toast('This creature is at its '+MAXP+'-part limit.');
 checkpoint();let c=growLimb(parts,kind,on,at,o);if(o.pair&&!g.pair)for(let d of c)if(d.rg)d.rg.gk&&(d.rg.gk=kind);if(!rootRig(parts))parts.find(isRig).rg.dna={...dnaDefaults};
 e.mirror=true;e.sel=c[0].id;relay();fit();toast(g.n+(g.pair||o.pair?' pair':'')+' added',1100)}
function ungrow(kind){let d=limbRoots(kind).at(-1);if(!d)return;checkpoint();let cut=new Set([...branch(d),...(twin(d)?branch(twin(d)):[])].map(p=>p.id)),dna=rootRig(ed.parts)?.rg.dna;ed.parts=ed.parts.filter(p=>!cut.has(p.id));for(let p of ed.parts)if(p.twin&&cut.has(p.twin))detachPair(p);let r=ed.parts.find(isRig);if(r&&!rootRig(ed.parts))r.rg.dna=dna;ed.sel=ed.parts[0]?.id||'';relay();fit()}
function useBlueprint(id,ask=true){
 let e=ed;if(ask&&e.parts.length&&!hasRig())return promptYes('Start from '+blueprints.find(b=>b[0]===id)[1]+'?','This replaces the drawing in the studio. Undo brings it back.','bpGo:'+id,'Replace');
 let mine=e.parts.filter(d=>isKit(d)&&d.kt?.me&&!(twin(d)&&e.parts.indexOf(twin(d))<e.parts.indexOf(d))),dirty=e.parts.length;checkpoint();let parts=growBlueprint(id);parts[0].rg.bp=id;
 if(mine.some(d=>['grip','gun'].includes(kits[d.kit].m)))parts=parts.filter(d=>!(isKit(d)&&!d.rg&&['grip','gun'].includes(kits[d.kit].m)));
 for(let d of mine){let n=addKit(parts,d.kit,{col:d.col,mat:d.mat});n.kt.me=1;let t=parts.find(p=>p.id===n.twin);if(t)t.kt.me=1}
 e.parts=parts;e.sel=parts[0].id;e.mirror=true;e.axis=0;e.anchor='';e.type=2;close(true);relay();studioUI();fit();if(!e.h.name&&id!=='spine')e.h.name='';}
function surprise(){checkpoint();let parts=randomParts();set(ed,{parts,sel:parts[0].id,mirror:true,axis:0,anchor:''});relay();studioUI();fit()}
function randomParts(){
 let ids=blueprints.map(b=>b[0]).filter(i=>i!=='spine'),parts;
 let id=one(ids);parts=growBlueprint(id);parts[0].rg.bp=id;let a=parts[0].rg.dna,j=(l,h)=>l+rnd(h-l);
 set(a,{mus:j(.1,1.8),fat:j(0,1.2),bone:j(.7,1.6),head:j(.75,1.5),neck:j(.7,1.8),sh:j(.8,1.45),chest:j(.8,1.4),waist:j(.7,1.4),hip:j(.8,1.4),armL:j(.75,1.4),armW:j(.75,1.4),legL:j(.7,1.4),legW:j(.8,1.4),hand:j(.8,1.5),foot:j(.8,1.4),tail:j(.8,1.5)});
 let c1=one(palette),c2=one(palette),c3=one(palette),mat=one([0,0,0,6,7,8,9,10,12,13,14,15]),ts=rnd()<.16?1+Math.floor(rnd(3)):0,base=parts[0].col;
 for(let d of parts){if(d.rg){d.col=d.col===base||d.rg.k==='head'?c1:c2;if(isFlesh(d)){d.mat=mat;if(ts&&rnd()<.45){d.rg.ts=ts;let t=parts.find(p=>p.id===d.twin);if(t)t.rg.ts=ts}}else d.mat=0}else if(rnd()<.4&&kits[d.kit]?.c!=='faces'){d.col=c3;let t=parts.find(p=>p.id===d.twin);if(t)t.col=c3}}
 let hands=kitIds.filter(i=>kits[i].ext===1&&kits[i].c==='hands'),feet=kitIds.filter(i=>kits[i].ext===2),hk=one(hands),fk=one(feet);if(rnd()<.6&&id!=='arachnid')for(let d of parts)if(d.rg?.k==='ext'){let k=d.type==='Foot'?fk:hk;d.kit=k;d.rg.z=extSize(k,d.rg.u||1)}
 forging=true;try{let has=c=>parts.some(d=>isKit(d)&&!d.rg&&kits[d.kit].c===c),pool=[['horns',.7],['wings',.45],['mech',.6],['armor',.6],['wild',.5],['guns',.4]];for(let [c,p] of pool)if(rnd()<p&&parts.length<120&&!(c==='guns'&&has('blades')))addKit(parts,one(kitIds.filter(i=>kits[i].c===c)),{col:rnd()<.5?one(palette):undefined});if(!has('blades')&&!has('guns')&&rnd()<.6)addKit(parts,one(kitIds.filter(i=>kits[i].c==='blades')))}finally{forging=false}
 // twins share a design
 for(let d of parts){let t=parts.find(p=>p.id===d.twin);if(t&&d.rg&&t.rg&&!d.flip){t.rg.ts=d.rg.ts;t.kit=d.kit;t.rg.z=[...d.rg.z];t.col=d.col;t.mat=d.mat}}
 sortParts(parts);return layout(parts)}
function takeKit(id){
 let e=ed,def=kits[id],d=selected();if(!e.parts.length)return toast('Start a creature first.');
 if(def.c==='hands'&&e.parts.some(p=>p.rg?.k==='ext')){let foot=def.ext===2,sel=d?.rg?.k==='ext'?[d]:e.parts.filter(p=>p.rg?.k==='ext'&&(p.type==='Foot')===foot);if(!sel.length)sel=e.parts.filter(p=>p.rg?.k==='ext');
  checkpoint();for(let p of sel){for(let q of [p,e.mirror&&twin(p)]){if(!q)continue;q.kit=id;q.rg.z=extSize(id,q.rg.u||1);q.type=q.type==='Foot'?'Foot':def.t}}relay();studioUI();return toast(def.n+(sel.length>1||twin(sel[0])?' on every side':''),1000)}
 if(e.parts.length+(def.pair?2:1)>MAXP)return toast('This creature is at its '+MAXP+'-part limit.');
 checkpoint();let on=d&&!isKit(d)&&e.mode===7&&e.tapped===d.id?d:null;let n=addKit(e.parts,id,{});n.kt.me=1;let t=twin(n);if(t){t.kt.me=1;e.mirror=true}e.sel=n.id;rebuild();studioUI();toast(def.n+' added. Drag it to move it.',1300)}
function scaleKit(d,kx,ky=kx,kz=kx){let j=V(...d.joint),q=Q(...d.q),qi=q.clone().invert(),mv=v=>{let l=V(...v).sub(j).applyQuaternion(qi);return l.set(l.x*kx,l.y*ky,l.z*kz).applyQuaternion(q).add(j).toArray()};d.pos=mv(d.pos);d.p=d.p.map(([x,y])=>[x*kx,y*ky]);d.dep*=kz;for(let c of branch(d).slice(1)){c.pos=mv(c.pos);c.joint=mv(c.joint);let k=Math.cbrt(kx*ky*kz);c.p=c.p.map(([x,y])=>[x*k,y*k]);c.dep*=k}}
function turnKit(d,dq){let j=V(...d.joint);for(let c of branch(d)){for(let k of ['pos','joint'])c[k]=V(...c[k]).sub(j).applyQuaternion(dq).add(j).toArray();c.q=dq.clone().multiply(Q(...c.q)).normalize().toArray()}}
const kitAxis=d=>['face','thrust','ridge'].includes(kits[d.kit]?.m)?V(0,0,1):V(0,1,0);
function applyFx(path,v){
 let [g,k]=path.split('.'),d=selected();if(g==='size'){for(let p of ed.parts)delete p.sz;ed.parts[0].sz=v;return}
 if(g==='shape'){shapeSet(k,v);return}
 if(g==='dna'){let r=rootRig(ed.parts)||ed.parts.find(isRig);if(r)r.rg.dna={...dnaDefaults,...r.rg.dna,[k]:v};return}
 if(!d)return;if(g==='solid')return setDeep(v);
 if(g==='rg'){if(!d.rg)return;d.rg.s||=[1,1,1];if(k==='all')d.rg.s=[v,v,v];else if(k[0]==='s')d.rg.s[+k[1]]=v;else d.rg[k]=v}
 else if(g==='mu')(d.rg.mu??={})[k]=v;else if(g==='f')(d.rg.f??={})[k]=v;
 else if(g==='kit'){let t=d.kt??={},f=d.flip?-1:1,q=Q(...d.q);
  if(k==='s'){scaleKit(d,v/(t.s||1));t.s=v}else if(k==='l'){let r=v/(t.l||1),y=kitAxis(d).y;scaleKit(d,1,r,1);t.l=v}
  else if(k==='tw'){let ti=Q().setFromAxisAngle(V(1,0,0),t.ti||0),base=q.clone().multiply(ti.clone().invert()),ax=kitAxis(d).applyQuaternion(base);turnKit(d,Q().setFromAxisAngle(ax,(v-(t.tw||0))*f));t.tw=v}
  else if(k==='ti'){turnKit(d,Q().setFromAxisAngle(V(1,0,0).applyQuaternion(q),v-(t.ti||0)));t.ti=v}
  else if(k==='sk'){let m=kits[d.kit]?.m,ax=kitAxis(d).multiplyScalar(m==='thrust'?-1:1).applyQuaternion(q).multiplyScalar((t.sk||0)-v);for(let c of branch(d))for(let z of ['pos','joint'])c[z]=V(...c[z]).add(ax).toArray();t.sk=v}
  syncPairs(branch(d));return}
 syncRig(d)}
document.addEventListener('input',ev=>{let a=ev.target,p=a.dataset?.fx;if(!ed)return;
 if(p==='vo.p'){ed.fxSnap??=snapEdit();ed.parts[0].vo={...ed.parts[0].vo,p:+a.value};ed.dirty=true;let o=document.querySelector('[data-out="vo.p"]');if(o)o.textContent=round(+a.value*100);voCache.delete(ed.parts);speakAs(ed.parts,'hey',.24,.34,undefined,170);return}
 if(p?.startsWith('mv.')){ed.fxSnap??=snapEdit();let g=ed.model.mo?.groups[ed.mg];if(g)mvSet(g.ids,{[p.slice(3)]:+a.value});let o=document.querySelector(`[data-out="${p}"]`);if(o)o.textContent=round(+a.value*100);return}
 if(p){let v=+a.value;if(!ed.fxSnap)ed.fxSnap=snapEdit();applyFx(p,v);let o=document.querySelector(`[data-out="${p}"]`);if(o)o.textContent=a.dataset.u==='%'?round(v*100):round(v*180/PI)+'°';ed.fast=true;ed.needs=true}
 if(a.id==='kitcolor'){ed.fxSnap??=snapEdit();setCol(a.value)}});
document.addEventListener('change',ev=>{let a=ev.target;if(!ed)return;
 if(a.dataset?.fx==='vo.p'||a.dataset?.fx?.startsWith('mv.')){let s=ed.fxSnap;ed.fxSnap=null;if(s&&s!==snapEdit())checkpoint(s);return}
 if(a.dataset?.fx||a.id==='kitcolor'){let s=ed.fxSnap;ed.fxSnap=null;ed.fast=ed.needs=false;if(s&&s!==snapEdit())checkpoint(s);relay();studioUI()}
 if(a.id==='fin'||a.id==='finKit'){checkpoint();for(let d of a.id==='fin'&&ed.scope?ed.parts.filter(isRig):[selected()])for(let q of [d,ed.mirror&&twin(d)])if(q)q.mat=+a.value;rebuild();studioUI()}});
function setCol(c){let d=selected();for(let q of [d,ed.mirror&&twin(d)])if(q){q.col=c;refreshPart(q)}}
function forgeFill(){checkpoint();let d=selected();for(let p of ed.scope?ed.parts.filter(isRig):[d])for(let q of [p,ed.mirror&&twin(p)])if(q){if(isFlesh(q)&&q.rg.ts)q.tc=ed.col;else q.col=ed.col}rebuild();studioUI()}
function forgeAction(a,k){let e=ed,d=selected();if(powerAction(a,k)||boneAction(a,k))return;
 switch(a){
 case 'ftab':if(e.tab==='motion'&&k!=='motion'){rebuild();if(e.sideOn){e.sideOn=0;e.yaw=0;e.pitch=0;e.refit=1}}if(k==='motion'&&e.tab!==k&&abs(e.yaw)<.25){e.yaw=.95;e.pitch=.16;e.sideOn=1;e.refit=1}e.tab=k;e.slim=false;if(k==='region'&&!d?.rg){let c=e.parts.find(p=>p.rg?.k==='chest')||e.parts.find(isRig);if(c)e.sel=c.id}break;
 case 'kview':e.kview=k;break;case 'shelf':e.shelf=k;e.kview='shelf';e.mode=7;e.newPane=true;break;
 case 'bp':return useBlueprint(k);case 'bpGo':return useBlueprint(k,false);case 'surprise':return surprise();
 case 'freg':e.sel=k;break;case 'grow':growHere(k);break;case 'ungrow':ungrow(k);break;
 case 'plain':{let r=rootRig(e.parts);if(r){checkpoint();r.rg.dna={...dnaDefaults};relay();fit()}break}
 case 'tissue':checkpoint();d.rg.ts=+k;delete d.tc;syncRig(d);peel=0;rebuild();break;
 case 'peel':peel=+k;rebuild();break;
 case 'add':{let t=e.mode===6&&e.tab==='traits',q=takeKit(k);if(t){e.mode=6;e.tab='traits';studioUI()}return q}
 case 'kcol':checkpoint();setCol(k);break;
 case 'scope':e.scope=!!+k;break;
 case 'show':return showcase();case 'showEnd':return endShow();case 'photo':return photo();case 'showAct':e.anim=+k;return showUI();
 default:return}
 studioUI()}

/* ---------- gestures ---------- */
function bodyDots(){let out=[],e=ed;if(!hasRig())return out;
 for(let d of e.parts){let g=d.rg;if(!g||g.k==='ext')continue;let f=frameOf(d),tip=V(0,f.s[1]/2,0).applyQuaternion(f.q).add(f.o),p=atPart(d.parent),on=d.id===e.sel;
  if(g.k!=='pelvis'&&!(g.k==='seg'&&e.parts.length>70&&(g.si%2)))out.push({...screen(tip),d,tip,k:'tip',on});
  if(p&&['uparm','thigh'].includes(g.k)||p&&['seg','neck'].includes(g.k)&&p.rg?.k!==g.k)out.push({...screen(V(...d.joint)),d,k:'root',on})}
 return out}
function forgeDown(ev,m,h,s){let e=ed,x=s.x,y=s.y,near=ev.pointerType==='touch'?20:13;
 s.m=62;s.hit=h?.object.userData.id||null;
 if(m===6&&e.tab!=='make'&&e.tab!=='motion'){let best=null;for(let p of bodyDots()){let r=HY(p.x-x,p.y-y)-(p.on?5:0)-(p.k==='root'?3:0);if(r<near){best=p;near=r}}
  if(best){s.m=best.k==='tip'?60:61;s.d=best.d;s.snap=snapEdit();s.tip=best.tip;let d=best.d,q=Q(...d.q);s.q=q;s.pre=q.clone().multiply(Q(...d.rg.r).invert());s.len=frameOf(d).s[1];s.sy=d.rg.s[1];e.sel=d.id;return}}
 if(m===7&&h){let d=atPart(s.hit);if(d&&!isRig(d)){s.m=70;s.d=d;s.snap=snapEdit();s.skip=new Set([...branch(d),...(twin(d)?branch(twin(d)):[])].map(p=>p.id));e.sel=d.id;e.boardKey=''}}}
function forgeMove(s,x,y){let e=ed,far=HY(s.dx,s.dy);
 if(s.m===62){if(far>5||s.go){s.go=true;e.yaw=s.yaw-s.dx*.012;e.pitch=clamp(s.pitch+s.dy*.011,-1.56,1.56);studioCamera()}return}
 if(far<4&&!s.go)return;s.go=true;let d=s.d;
 if(s.m===60){let t=plane(x,y,s.tip);if(!t)return;let j=V(...d.joint),cx=e.parts[0].pos[0];if(!twin(d)&&e.mirror&&abs(s.tip.x-cx)<.03)t.x=cx;let v=t.sub(j),l=clamp(v.length(),s.len*.2,s.len*5);if(l<.01)return;v.normalize();
  let q=Q().setFromUnitVectors(V(0,1,0).applyQuaternion(s.q),v).multiply(s.q);d.rg.r=s.pre.clone().invert().multiply(q).normalize().toArray();d.rg.s[1]=clamp(s.sy*l/s.len,.15,5);syncRig(d);e.fast=e.needs=true}
 else{let skip=s.skip||=new Set([...branch(d),...(twin(d)?branch(twin(d)):[])].map(p=>p.id)),z=cast(x,y).intersectObjects(e.model.list.filter(n=>!skip.has(n.d.id)).map(n=>n.a),false)[0];if(!z)return;
  let par=atPart(z.object.userData.id);if(par.cv&&d.rg)par=atPart(par.parent)||par;let n=worldNormal(z,z.object),p=z.point.clone(),cx=e.parts[0].pos[0],mid=!twin(d)&&e.snap&&abs(p.x-cx)<.07*frameOf(par).s[0]+.02;if(n.dot(e.dir)<0)n.negate();if(mid){p.x=cx;n.x=0;n.normalize()}
  if(s.m===61){let f=frameOf(par),i=f.q.clone().invert(),w=frameOf(d).s;p.addScaledVector(n,-min(w[0],w[2])*.3);d.parent=par.id;d.rg.at=p.sub(f.o).applyQuaternion(i).toArray().map((v,n)=>v/f.s[n]);d.rg.r=i.multiply(s.q).toArray();syncRig(d);let t=e.mirror&&twin(d);if(t)t.parent=twin(par)?.id||par.id;e.fast=e.needs=true}
  else if(isKit(d)){let q=d.kt||{};seatKit(d,e.parts,p,n,par,1);if(e.mirror&&twin(d)){syncPairs(branch(d));twin(d).parent=twin(par)?.id||par.id}e.needs=true}
  else{let o=V(...d.joint),v=p.clone().sub(o);for(let c of branch(d))for(let k of ['pos','joint'])c[k]=V(...c[k]).add(v).toArray();d.parent=par.id;syncPairs(branch(d),'shift');e.needs=true}}}
function forgeUp(s){let e=ed;e.fast=e.needs=false;
 if(!s.go){if(s.m===62&&actionTap(s.sx,s.sy))return;if(s.m===62&&s.hit){e.sel=s.hit;e.tapped=s.hit;let d=atPart(s.hit);if(e.mode===6&&d.cv&&atPart(d.parent)){d=atPart(d.parent);e.sel=d.id}if(e.mode===6&&e.tab==='motion'){let n=e.model.nodes[d.id],g=e.model.mo?.groups||[],i=g.findIndex(z=>z.ids.includes(n?.gr?.d.id)||z.ids.includes(d.id)||z.ids.includes(d.parent));if(i>=0)e.mg=i}else if(e.mode===6&&isRig(d)&&e.tab!=='limbs')e.tab='region';if(e.mode===7&&(isKit(d)||!isRig(d)))e.kview='tune'}if(s.m===70)e.kview='tune';if(s.m===60||s.m===61)e.tab=e.tab==='limbs'?'limbs':'region';return studioUI()}
 if(s.m===62)return;if(s.snap!==snapEdit()){checkpoint(s.snap);relay()}studioUI()}
function forgeOverlay(){let e=ed;if(e.mode===7){let d=selected();if(d&&!isRig(d)){let b=meshBox(d);ctx.beginPath();ctx.roundRect(b.a-7,b.b-7,b.w+14,b.h+14,9);ctx.lineWidth=2;ctx.strokeStyle=tealInk;ctx.setLineDash([6,5]);ctx.stroke();ctx.setLineDash([]);boardTag(partName(d),b.x,b.b-22,tealInk)}return}
 if(e.mode!==6||e.tab==='make'||e.tab==='motion')return;let dots=bodyDots(),d=selected();
 for(let p of e.parts)if(p.rg&&p.rg.k!=='ext'){let f=frameOf(p),h=V(0,f.s[1]/2,0).applyQuaternion(f.q),a=screen(f.o.clone().sub(h)),b=screen(f.o.clone().add(h)),on=p.id===e.sel||e.mirror&&twin(p)?.id===e.sel;boardPath([a,b],on?'#fff6d0':'#fff6d06b',on?5:3);boardPath([a,b],on?'#e08a12':'#142f457a',on?2.6:1.3)}
 for(let p of dots){if(p.k==='tip')boardCircle(p,p.on?8:4.6,p.on?honey:chalk,navyInk,p.on?2:1.4);else{let r=p.on?9.5:6.5;boardPath([[p.x,p.y-r],[p.x+r,p.y],[p.x,p.y+r],[p.x-r,p.y]],navyInk,1.6,p.on?honey:'#ffcc45d0',[],true)}}
 if(d?.rg&&!stroke){let p=screen(V(...d.pos)),b=visibleBounds();if(e.tab==='region')boardTag(partName(d),p.x+(p.x<b.cx?-58:58),p.y)}}
function forgeTip(){let e=ed;if(e.mode===7)return !e.parts.length?'Start with a skeleton or a drawing first.':e.kview==='tune'?'Drag the part to slide it. Drag empty space to turn.':'Tap to add a part, then drag it along the body.';
 return {build:'Drag dots to stretch and pose the bones.',region:'Tap any body part. Drag its gold dot to reshape it.',limbs:'Tap a bone, then drag its gold dot. Slide diamonds to move limbs.',motion:'Tap a part to choose how it moves. Drag to turn the view.',traits:'What you build decides what it is good at.'}[e.tab]}

/* ---------- showcase: a clean 16:9 stage for recording ---------- */
function stageRect(){let w=min(W,H*16/9),h=w*9/16;return {x:(W-w)/2,y:(H-h)/2,w,h}}
function showcase(){let e=ed;if(!e.parts.length)return;peel=0;e.show={t:0,yaw:-.5};e.mode=5;e.anim=0;rebuild();showUI()}
function showUI(){let r=stageRect(),e=ed;ink.style.visibility='hidden';document.body.classList.add('showing');
 ui.innerHTML=`<div class="bars" style="--by:${r.y}px;--bx:${r.x}px"></div><div class="showName" style="left:${r.x+r.w*.045}px;bottom:${r.y+r.h*.07}px;font-size:${r.h*.085}px">${esc(e.h.name||'New creature')}</div>
 <div class="showBtns">${ic('showEnd','x','Close showcase')}${btn('showAct:0','Idle','',e.anim===0?'btn on':'btn')}${btn('showAct:5','Walk','',e.anim===5?'btn on':'btn')}${btn('showAct:1','Run','',e.anim===1?'btn on':'btn')}${btn('swing','Strike','','btn')}${canFly(stats(draftHero()))?btn('showAct:3','Fly','',e.anim===3?'btn on':'btn'):''}${btn('showAct:4','Dance','',e.anim===4?'btn on':'btn')}${btn('photo','Photo','cam','btn')}</div>`;
 let m=e.model.dims;e.target=m.center.clone();let wd=HY(m.sz.x,m.sz.z);e.span=max(m.sz.y*1.3,wd*.66)*H/r.h*(e.anim===3?1.34:1)}
function endShow(){let e=ed;e.show=null;document.body.classList.remove('showing');e.mode=5;rebuild();studioUI();fit()}
function photo(){let e=ed,pw=1920,ph=1080,o=canvas(pw,ph),g=o.getContext('2d');
 let a=g.createRadialGradient(pw/2,ph*.42,60,pw/2,ph*.42,pw*.62);a.addColorStop(0,'#4a7b9b');a.addColorStop(1,'#12253b');g.fillStyle=a;g.fillRect(0,0,pw,ph);g.save();g.translate(pw/2,ph*.9);g.scale(1,.17);let b=g.createRadialGradient(0,0,10,0,0,620);b.addColorStop(0,'#ffdf9a70');b.addColorStop(1,'#ffdf9a00');g.fillStyle=b;g.fillRect(-700,-700,1400,1400);g.restore();
 renderer.setPixelRatio(1);renderer.setSize(pw,ph,false);let m=e.model.dims,c=new T.OrthographicCamera(),h=max(m.sz.y*1.3,HY(m.sz.x,m.sz.z)*.64)/2;set(c,{left:-h*16/9,right:h*16/9,top:h,bottom:-h,near:.05,far:260});c.position.copy(m.center).addScaledVector(e.dir,65);c.lookAt(m.center);c.updateProjectionMatrix();c.updateMatrixWorld();edgeMat.uniforms.wh.value.set(pw,ph);edgeMat.uniforms.thick.value=2.4;renderer.render(sc,c);g.drawImage(cv,0,0);resize();
 g.font='700 92px Fr, serif';g.fillStyle='#fff7de';g.shadowColor='#0009';g.shadowBlur=14;g.fillText(e.h.name||'New creature',86,ph-84);
 o.toBlob(z=>{let u=URL.createObjectURL(z),l=document.createElement('a');l.href=u;l.download=(e.h.name||'Creature').replace(/[^a-z0-9_-]/gi,'_')+'_1080p.png';document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),8000)},'image/png');toast('1080p photo saved.')}

function validForge(d){cleanSoul(d);cleanCv(d);cleanVo(d);cleanArt(d);cleanMv(d);cleanAt(d);cleanLb(d);cleanUse(d);if(d.sz!=null&&!(d.sz>=.4&&d.sz<=2))return false;if(d.form!==FLESH&&d.form!==KIT)return !d.rg;if(d.form===KIT&&!Object.hasOwn(kits,d.kit))return false;if(d.form===FLESH&&!d.rg)return false;let g=d.rg;if(!g)return true;
 let nums=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite),vals=o=>!o||typeof o==='object'&&Object.values(o).every(Number.isFinite);
 return validRig(g)&&(!d.tc||/^#[a-fA-F0-9]{6}$/.test(d.tc))}
function familiesOfKit(k){let l=Object.keys(families).filter(f=>families[f].kits.includes(k));return l.length?`<div class="famRow">${l.map(f=>`<span style="--c:${families[f].c}">${families[f].n}</span>`).join('')}</div>`:''}
function validRig(g){let nums=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite),vals=o=>!o||typeof o==='object'&&Object.values(o).every(Number.isFinite);
 return typeof g==='object'&&Object.hasOwn(kindNames,g.k)&&nums(g.z,3)&&nums(g.at,3)&&nums(g.r,4)&&nums(g.s,3)&&(!g.o||nums(g.o,3))&&(!g.t||nums(g.t,2))&&vals(g.mu)&&vals(g.f)&&vals(g.dna)&&[g.ms??1,g.ft??1,g.ts??0,g.si??0,g.gi??0,g.u??1,g.tr??0].every(Number.isFinite)&&!(g.tr>1)&&!(g.tr<0)}

