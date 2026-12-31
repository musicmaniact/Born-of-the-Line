/* ================================================================
   BALANCE · foes are measured against the body you really have by then
   ================================================================ */
const curveAt=(P,l)=>{if(l<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(l<=P[i][0]){let [a,u]=P[i-1],[b,v]=P[i];return u+(v-u)*(l-a)/(b-a)}return P.at(-1)[1]},
 hpCurve=[[1,1],[2,.84],[3,.92],[4,1.1],[6,1.25],[9,1.55],[12,1.5],[15,1.26],[18,1.14],[23,1.14],[34,.94],[45,.86],[57,.74],[67,.62]],
 atCurve=[[1,.86],[2,.80],[3,.92],[6,1.14],[12,1.2],[15,1.48],[23,1.68],[34,2.12],[45,2.16],[67,2.22]],
 gdCurve=[[1,1.45],[6,1.5],[15,1.8],[34,2.35],[67,2.6]],
 gaCurve=[[1,.74],[6,.75],[12,.84],[20,.94],[34,1],[67,1]];
/* each time you fall in a place, it eases a little */
const easeOf=()=>1-min(.4,(.10)*(trekOn?.again||run?.trek?.again||0));
/* a guardian's fight has three acts */
const actAt=o=>o.mini?[.5]:[.68,.32];
function actGate(o){let r=run;if(!(o.gk||o.dupe)||o.fake||o!==r.guard)return;let a=actAt(o)[o.phase||0];if(a&&o.hp<o.max*(a-.10))o.hp=max(1,round(o.max*(a-.10)))}
function actTurn(o){let r=run,n=o.phase||0,a=actAt(o)[n];if(!a||o.hp>o.max*a||o.hp<=0||o.open>0||o.mvn)return;if(o.dupe)return dupeTurn(o);if(n===0)guardHalf(o);else{o.phase=2;o.cd=.7;o.next=greatOf(o);r.camShake=.5;vfStop(.1);burst(o.x,o.z,'#ff5f4a',4.2,.7);burst(o.x,o.z,'#ffffff',2.4,.4);vfRing(o.x,o.z,6,VE[0],.8);sfx('boom');foeVoice(o,'roar',.34,.5);hint(guards[o.gk].n+' makes a last stand.',2.6);if(o.gk==='bramble'||o.gk==='kite')surge(o)}
 for(let m of r.gm||[])dispose(m.g);r.gm=[];let p=r.p,v=round(r.s.life*.16);r.steps.push({t:.55,do:()=>{heal(v);p.st=r.s.sta;p.mp=min(r.s.mp,p.mp+r.s.mp*.3);vfGlow(p.x,1,p.z,2.4,VE[0].b,.6);floatAt(p,'Second wind','#9effaf',2.6,17)}});
 /* it reels for a moment, so the turn is yours to take */
 o.reel=1.25;o.cd=max(o.cd,1.3)}
