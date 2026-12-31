function render(now){
requestAnimationFrame(render);let t0=performance.now();if(trip?.hold){last=now;return idleWork(t0)}if(sgb&&sgb.step===1){last=now;return}if(!trip)padPoll();let dt=clamp((now-last)*.001,0,.076);if(!trip)easeTick(now-last);fpsTick(now-last);if(trip?.still)dt=0;last=now;clock+=dt;tick++;
if(paused&&tick%5!==0&&!trip)return idleWork(t0);
safeFrame(()=>{if(mode==='title')titleFrame(dt);else if(ed)studioFrame(dt);else if(home)homeFrame(dt);else if(run)battleFrame(dt);else if(fin)finFrame(dt);
vfTick(run?VF.dt:paused?0:dt);if(thumbQ.length&&!trip?.still)drawThumbs();paintFrame()});holdPrograms();saveQuiet();lampTick();idleWork(t0)}
if(quickTrips){window.BOOT?.gone();if(needsLarge)readLarge().then(startTitle);else startTitle()}else boot().catch(e=>{console.error(e);window.BOOT?.say('This page did not open.<br>Your save is safe on this device.<br><button onclick="location.reload()">Try again</button>',1)})


})();