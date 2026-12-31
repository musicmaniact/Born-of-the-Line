/* ================================================================
   048 · EASIER TO READ · bigger words, and warnings that work
   without telling red from green
   ================================================================ */
const zoneK={value:0};
function readAids(){let c=cfg(),k=[1,1.14,1.3][c.text||0]||1;zoneK.value=c.warn?1:0;document.documentElement.dataset.text=c.text||0;
 for(let s of document.styleSheets){let L;try{L=s.cssRules}catch(e){continue}let walk=l=>{for(let q of l){if(q.cssRules?.length)walk(q.cssRules);let f=q.style?.fontSize;if(!f)continue;let o=q.fs0??=f,m=/^([\d.]+)px$/.exec(o);if(!m||/verT|padB|pad\b|act\b|abil/.test(q.selectorText))continue;let v=+m[1];if(v>19)continue;let w=k===1?o:(v*(v<13?k:1+(k-1)*.75)).toFixed(1)+'px';if(q.style.fontSize!==w)q.style.setProperty('font-size',w,q.style.getPropertyPriority('font-size'))}};walk(L)}}
/* clothe every bone that nobody drew over yet */
function coverRest(){let e=ed,P=e.parts,v=veiled(P);if(!rootRig(P))return;checkpoint();let n=0;for(let d of P)if(d.rg&&!v.has(d.id)){if(isFlesh(d)){d.rg.ts=0;d.mat=0;delete d.tc}d.col=e.col;n++}e.dirty=true;relay();rebuild();studioUI();toast(n?'The rest is covered. Undo brings the bones back.':'Every bone is covered already.',2000)}
const boneTip=()=>`<p class="easyAsk"><span>${bonesLeft()?'<b>Draw a shape over a bone.</b> Start with the head. It covers the bone and moves with it.':'<b>Every bone is covered.</b> Tap Bring to life when you like it.'}</span></p>${bonesLeft()?btn('coverRest',P0left(),'spark','btn wide mb'):''}`;
const P0left=()=>ed.parts.some(d=>Array.isArray(d.cv)&&d.cv.length)?'Cover the rest for me':'Cover them all for me';
const bonesLeft=()=>{let v=veiled(ed.parts);return ed.parts.filter(d=>d.rg&&!v.has(d.id)&&(isFlesh(d)?d.rg.ts===2:d.col==='#e2d5b2')).length};
function render(now){
requestAnimationFrame(render);let t0=performance.now();if(trip?.hold){last=now;return idleWork(t0)}if(sgb&&sgb.step===1){last=now;return}if(!trip)padPoll();let dt=clamp((now-last)*.001,0,.076);if(!trip)easeTick(now-last);fpsTick(now-last);if(trip?.still)dt=0;last=now;clock+=dt;tick++;
if(paused&&tick%5!==0&&!trip)return idleWork(t0);
safeFrame(()=>{if(mode==='title')titleFrame(dt);else if(ed)studioFrame(dt);else if(home)homeFrame(dt);else if(run)battleFrame(dt);else if(fin)finFrame(dt);
vfTick(run?VF.dt:paused?0:dt);if(thumbQ.length&&!trip?.still)drawThumbs();paintFrame()});holdPrograms();saveQuiet();lampTick();idleWork(t0)}
if(quickTrips){window.BOOT?.gone();if(needsLarge)readLarge().then(startTitle);else startTitle()}else boot().catch(e=>{console.error(e);window.BOOT?.say('This page did not open.<br>Your save is safe on this device.<br><button onclick="location.reload()">Try again</button>',1)})


})();