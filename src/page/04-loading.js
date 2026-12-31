(()=>{
const B=window.BOOT={},root=document.getElementById('boot'),q=s=>root.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let F=null;try{F=JSON.parse(localStorage.getItem('BornOfTheLineFace'))}catch{}
if(F&&!(typeof F.i==='string'&&F.i.startsWith('data:image/')&&F.w>0&&F.h>0&&F.w<9&&F.h<9))F=null;
if(F)for(let i of root.querySelectorAll('.bF img'))i.src=F.i;else q('.bF').style.display='none';
/* where the title screen will put the feet of the character, for any shape of screen */
let W,H,L=70,W0=0,wipes=[],A=[],plan={a:0,b:0,ms:1,t:0};
const ez=t=>1-Math.pow(1-t,2.1),hw=x=>1.25*Math.sin(x*.075+.5)+.62*Math.sin(x*.151+2)+.16*Math.sin(x*.61);
function lay(){W=innerWidth;H=innerHeight;let p=W/H,wide=p>1.12,duo=F&&F.duo,s=wide?4.7:Math.max(5.3,(duo?4.35:3.55)/p),T=Math.tan(Math.PI/12),d=s/(2*T)*1.12,half=s*p/2,cx=wide?1.95-half*.4:1.95+(duo?.55:-.02),ty=wide?1.42:s*.5-1.62,a=Math.atan(.42/d),
 X=1.8-cx,Y=-ty-.42,Z=.25-d,dep=-Y*Math.sin(a)-Z*Math.cos(a),up=Y*Math.cos(a)-Z*Math.sin(a),fx=(.5+X/(dep*T*p)/2)*W,fy=(.5-up/(dep*T)/2)*H,u=H/(2*dep*T);
 L=Math.min(92,Math.max(40,fy/H*100));let k=fx/W*100;B.y=x=>(L+hw(x)-hw(k))*H/100;
 let N=96,P=Array.from({length:N+1},(_,i)=>[i/N*W,B.y(i/N*100)]),line=(o,j)=>'M'+P.map(([x,y],i)=>x.toFixed(1)+' '+(y+o+j*Math.sin(i*2.7)).toFixed(1)).join('L');
 for(let v of root.querySelectorAll('.ln'))v.innerHTML=`<path d="${line(0,.25)}" stroke-width="5"/><path d="${line(3.4,.7)}" stroke-width="1.1" opacity=".35"/>`;
 let pc=P.map(([x,y])=>(x/W*100).toFixed(2)+'% '+(y/H*100).toFixed(2)+'%');
 q('.up').style.clipPath=`polygon(0 0,100% 0,${pc.slice().reverse().join(',')})`;q('.dn').style.clipPath=`polygon(${pc.join(',')},100% 100%,0 100%)`;
 if(F){let f=q('.bF'),w=F.w*u,h=F.h*u;Object.assign(f.style,{width:w+'px',height:h+'px',left:fx-w/2+(F.x||0)*u+'px',top:fy-h+(F.y||0)*u+'px'})}
 wipes=[...root.querySelectorAll('.bw')].map(e=>{let r=e.parentElement.getBoundingClientRect();return e.dataset.full?[e,0,W]:[e,r.left-W*.02,r.right+W*.02]})}
function put(b,ms){let a=B.at(),N=16,go=(e,f)=>{let k=Array.from({length:N+1},(_,i)=>({transform:f(a+(b-a)*ez(i/N))}));e.style.transform=k[N].transform;if(ms>1){let q=e.animate(k,{duration:ms});q.startTime=document.timeline.currentTime;A.push(q)}};for(let x of A)x.cancel();A=[];
 for(let [e,x0,x1] of wipes){let v=p=>Math.min(1,Math.max(0,(p*W*1.02-x0)/(x1-x0)));go(e,p=>`translateX(${((v(p)-1)*100).toFixed(3)}%)`);go(e.firstElementChild,p=>`translateX(${((1-v(p))*100).toFixed(3)}%)`)}
 go(q('.bN'),p=>`translate(${(p*W*1.02).toFixed(1)}px,${B.y(p*102).toFixed(1)}px)`);plan={a,b,ms,t:performance.now()};}
B.at=()=>plan.a+(plan.b-plan.a)*ez(Math.min(1,(performance.now()-plan.t)/plan.ms));
B.to=(p,ms)=>put(p,still?1:ms);
B.say=(t,bad)=>{let e=document.getElementById('bootSay');if(!e)return;e.innerHTML=t;e.className='on'+(bad?' bad':'')};
/* the page parts along the line */
B.open=mark=>{if(mark){let e=q('.bM'),r=e.getBoundingClientRect(),k=mark.width/r.width;if(k>.5&&k<2&&Math.abs(mark.left-r.left)+Math.abs(mark.top-r.top)>1)e.animate([{transform:'none'},{transform:`translate(${mark.left-r.left}px,${mark.top-r.top}px) scale(${k})`}],{duration:380,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}),e.style.transformOrigin='0 0'}
 root.classList.add('open');removeEventListener('resize',again);return new Promise(ok=>setTimeout(()=>{root.remove();ok()},still?320:960))};
B.gone=()=>{removeEventListener('resize',again);root.remove()};
let again=()=>{let b=plan.b;lay();put(b,300)};addEventListener('resize',again);
addEventListener('error',e=>{if(document.getElementById('boot')&&!root.classList.contains('open')&&e.error)B.say('This page did not open.<br>Your save is safe on this device.<br><button onclick="location.reload()">Try again</button>',1)});
lay();put(.17,2600)})();
