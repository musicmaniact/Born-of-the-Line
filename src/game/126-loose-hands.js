/* ================================================================
   047 · LOOSE HANDS · the body does what the thumb says, when it says it
   Full speed almost at once, you can keep moving and turning while you hit,
   you can leave a hit as soon as it has landed, and a button pressed a moment
   too early is remembered instead of thrown away
   ================================================================ */
function easeMove(v,dt){let r=run,m=r.mvE??={x:0,z:0},l=HY(m.x,m.z);
 if(v.no){let k=Math.exp(-dt*30);m.x*=k;m.z*=k;if(l*k<.22){m.x=m.z=0;return {x:0,z:0,no:true}}return {x:m.x,z:m.z,no:false}}
 if(l<.08){m.x=v.x*.55;m.z=v.z*.55}else if(m.x*v.x+m.z*v.z<0){m.x=v.x*.4;m.z=v.z*.4}let k=1-Math.exp(-dt*34);m.x+=(v.x-m.x)*k;m.z+=(v.z-m.z)*k;return {x:m.x,z:m.z,no:HY(m.x,m.z)<.05}}
/* how fast you may walk while the body is busy hitting */
const actPace=(r,a)=>{let A=a.q.A;if(A.sh==='rush'||A.sh==='leap')return .25;if(A.sh==='breath')return .7;if(A.mp)return .5;return a.power?.45:a.q.slot==='s'?(a.u<.5?.62:.85):.5};
/* the moment after which a hit has done its work and may be left */
const actDone=a=>{let A=a.q.A;if(A.sh==='breath')return .78;if(A.hits)return .74;if(A.sh==='rush'||A.sh==='leap')return .86;return a.q.mv?.68:.54};
function looseHands(dt,v){let r=run,p=r.p,a=r.act;r.atkH=held.attack?(r.atkH||0)+dt:0;if(!((p.jy||0)>.02))r.groundT=r.time;
 if(a&&!a.air&&!r.stun){/* turn with the stick, unless it is already going for somebody */
  if(!v.no&&a.u<.46&&!(a.o?.hp>0)){let w=Math.atan2(v.x,v.z),d=Math.atan2(sin(w-a.yaw),cos(w-a.yaw));a.yaw+=clamp(d,-dt*13,dt*13);p.yaw=a.yaw}
  if(a.u>actDone(a)){if(r.tap>0&&a.q.slot==='s'&&!a.power&&a.u>.84){r.act=null;p.m.act=null;r.cd=0}else if(!v.no&&!held.attack&&!(r.tap>0)){r.act=null;p.m.act=null;r.cd=min(r.cd,.05)}}}
 if(r.dash&&!v.no&&r.dash>.06){let w=Math.atan2(v.x,v.z),d=Math.atan2(sin(w-r.dashDir),cos(w-r.dashDir));if(abs(d)<2)r.dashDir+=clamp(d,-dt*6,dt*6)}
 let b=r.buf;if(b){b.t-=dt;if(b.t<=0||r.climb||r.fall||r.sgn||r.fsh)r.buf=null;else if(!blocked(b.k)){r.buf=null;let h=held[b.k];pressNow(b.k);if(!h)endAction(b.k)}}}
/* pressed a moment too early? Then it happens a moment later */
function blocked(k){let r=run,p=r.p;if(r.climb||r.fall)return false;if(k==='dash')return r.dashcd>0||r.dash>0;if(k==='jump')return (p.jy||0)>.02&&!canFly(r.s)&&!coyote()||r.dash>0||r.stun>0;if(['pa','pb','cast'].includes(k))return !!r.act&&r.act.u>.3||r.pcd>0||r.dash>0||r.stun>0;return false}
const coyote=()=>{let r=run,p=r.p;return (p.jv||0)<=0&&r.time-(r.groundT??-9)<.13};
function startAction(k){let r=run;if(r&&!r.scn&&!paused&&!trip&&!r.ending&&!r.sketch&&!r.board&&['dash','jump','pa','pb','cast'].includes(k)&&blocked(k)){held[k]=true;$('act-'+k)?.classList.add('pressed');r.buf={k,t:k==='jump'?.2:.3};return}return pressNow(k)}
