/* ================================================================
   040 · THE STICK · it comes to your thumb
   Put the thumb down anywhere on the lower left: that is the middle.
   A small still zone, an even curve, and it follows when you reach too far.
   ================================================================ */
let SK=null;
const stickEl=()=>$('stick');
function stickZone(x,y){let l=cfg().left?W-x:x;return l<W*(W>H?.44:.60)&&y>H*(W>H?.36:.56)}
function stickAt(e,own){let el=stickEl();if(!el)return;let b=el.getBoundingClientRect(),cx=b.left+b.width/2-(SK?.sx||0),cy=b.top+b.height/2-(SK?.sy||0),R=clamp(b.width*.46,40,74),fix=!!cfg().stickFix&&!own,x=e.clientX,y=e.clientY;stickId=e.pointerId;
 /* never so close to the edge of the glass that one direction runs out of room */
 let ox=fix?cx:clamp(x,R*.92,W-R*.92),oy=fix?cy:clamp(y,R,H-R*.80);SK={id:e.pointerId,ox,oy,R,x,y,x0:x,y0:y,t0:performance.now(),far:0,sx:ox-cx,sy:oy-cy,cv:!!own,el};el.style.translate=`${SK.sx}px ${SK.sy}px`;el.classList.add('live');run.route=null;stickUpdate(e)}
function stickUpdate(e){let s=SK;if(!s)return;s.x=e.clientX;s.y=e.clientY;let dx=s.x-s.ox,dy=s.y-s.oy,d=HY(dx,dy),R=s.R;s.far=max(s.far,HY(s.x-s.x0,s.y-s.y0));
 /* reach past the rim and the whole stick comes along, so turning back answers at once */
 if(!cfg().stickFix&&d>R*1.18){let k=(d-R*1.18)/d;s.ox+=dx*k;s.oy+=dy*k;s.sx+=dx*k;s.sy+=dy*k;s.el.style.translate=`${s.sx}px ${s.sy}px`;dx=s.x-s.ox;dy=s.y-s.oy;d=HY(dx,dy)}
 let q=clamp((d/R-.14)/.66,0,1),m=q>0?.34+.66*q:0,u=min(1,d/R)*R*.86;joy=d>0?{x:dx/d*m,z:dy/d*m}:{x:0,z:0};s.el.firstChild.style.transform=d>0?`translate(${dx/d*u}px,${dy/d*u}px)`:''}
function stickEnd(){let s=SK,el=stickEl();SK=null;stickId=null;joy={x:0,z:0};if(el){el.style.translate='';el.classList.remove('live');el.firstChild.style.transform=''}return s}
/* a thumb that lands just beside a button meant the button */
function nearButton(x,y){let b=null,bd=26;for(let q of ui.querySelectorAll('.playFoot [data-key]')){if(q.style.display==='none'||!q.offsetParent)continue;let r=q.getBoundingClientRect(),d=HY(x-(r.left+r.width/2),y-(r.top+r.height/2))-r.width/2;if(d<bd){bd=d;b=q}}return b}
/* where a finger on the picture goes: stick, button, or the ground */
function touchPlay(e){let x=e.clientX,y=e.clientY;if(e.pointerType!=='touch'||run.sketch||run.sgn||run.fsh||run.board||run.ending)return false;let b=nearButton(x,y);if(b){touches.set(e.pointerId,b.dataset.key);startAction(b.dataset.key);return true}if(stickId===null&&stickZone(x,y)){stickAt(e,true);return true}return false}
/* the body follows the stick with a little weight: quick to start, quick to stop, never a twitch */
/* ---------- how close the camera stands ---------- */
const camSpan=()=>[10,11.5,13.2][cfg().camera??0]*max(1,.735*H/W);
/* where you point the stick decides who you hit, not just who is nearest */
function aimed(l){let r=run,p=r.p,v=r.giant?camMove():moveInput(),L=l.filter(e=>e.hp>0&&!e.done&&!e.prop);if(v.no||L.length<2)return closest(p,L);let a=Math.atan2(v.x,v.z),b=null,bd=1e9;for(let e of L){let d=dst(p,e),s=d*(1+.75*(1-cos(az(p,e)-a)));if(d<6.5&&s<bd){bd=s;b=e}}return b||closest(p,L)}

