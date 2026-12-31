/* ================================================================
   READING YOUR PICTURES · the wait is part of the magic. Your own
   pictures lie on the page, the pencil runs along under them and
   colors them in while the head, the arms and the legs are found.
   All of it moves on the graphics chip, so it stays smooth while the
   work is done. Then the page parts along the line, and there it is
   ================================================================ */
let rdU=null,rdKeep=0;const RDKEY='BornOfTheLineRead',rdBig=/^(Cutting out the|Finding|Looking|Reading|Bringing)/;
{let a=bdUI,b=pwUI,c=pwClose;bdUI=function(){a();readTick()};pwUI=function(){let r=b();readTick();return r};pwClose=function(){c();if(rdKeep)rdKeep=0;else readGone()}}
/* the picture goes on to another builder: it stays where it lies, and the pencil just carries on */
function readKeep(){let u=rdU;if(!u||u.out||u.live)return;clearTimeout(u.bye);rdKeep=u.keep=1;u.bye=setTimeout(()=>{if(rdU===u&&u.keep)readGone()},1500)}
function readGone(){let u=rdU;rdU=null;if(u){clearTimeout(u.bye);u.d.remove()}}
function readTick(){let p=pw,b=p?.busy;if(quickTrips||!p)return;
 if(b&&rdBig.test(b)){let live=/^Bringing/.test(b);if(rdU)clearTimeout(rdU.bye);if(rdU?.keep&&!live){rdU.keep=0;rdU.p=p;let c=rdU.d.querySelector('figcaption'),n=p.shots?.[0]?.[0];if(c&&n)c.textContent=n}if(!rdU||rdU.p!==p||rdU.out||live&&!rdU.live)readUp(p,live);if(rdU)rdU.d.querySelector('.rdT').textContent=b.replace('…','')}
 /* one step often follows the next at once, so wait a moment before the page opens */
 else if(rdU&&!rdU.out){let u=rdU;clearTimeout(u.bye);u.bye=setTimeout(()=>{if(rdU===u)readOff(u)},30)}}
const rdWave=x=>1.9*sin(x*.075+.5)+1*sin(x*.151+2)+.3*sin(x*.61);
/* the figure alone, without its paper: from the finished plate, or cut along the mask of a single picture. Then where it is inside that canvas */
function readCut(p){try{if(p.body)return p.src?.width>8&&p.bd?.k?[p.src,p.bd.gx/p.w,p.bd.y/p.h,p.bd.gw/p.w,p.bd.k/p.h]:null;let w=p.w,h=p.h,m=p.m,x0=1e9,y0=1e9,x1=-1,y1=-1;if(!m||m.length!==w*h)return null;let mc=canvas(w,h),mg=mc.getContext('2d'),I=mg.createImageData(w,h);for(let i=0;i<m.length;i++)if(m[i]){let x=i%w,y=(i-x)/w;I.data[i*4+3]=255;x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}if(x1<0||(x1-x0+1)*(y1-y0+1)<60)return null;mg.putImageData(I,0,0);
  let a=x1-x0+1,b=y1-y0+1,k=clamp(p.src.width/w,1,900/b),c=canvas(max(2,round(a*k)),max(2,round(b*k))),g=c.getContext('2d'),q=p.src.width/w;g.imageSmoothingQuality='high';g.drawImage(p.src,x0*q,y0*q,a*q,b*q,0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(mc,x0,y0,a,b,0,0,c.width,c.height);return [c,0,0,1,1]}catch(e){return null}}
function readUp(p,live){readGone();let cut=live&&readCut(p),S=cut?[['',cut[0]]]:(p.shots||[['',p.src]]).filter(q=>q[1]?.width>8);if(!S.length&&p.body?.sheet?.c)S=[['',p.body.sheet.c]];if(!S.length)return;
 let bx;try{bx=pwBox()}catch(e){bx={x:0,y:50,w:W,h:H-80}}let L=round(clamp(bx.y+.86*bx.h,H*.5,H*.86)),d=document.createElement('div'),gap=min(26,W*.03),y=x=>L+rdWave(x/W*100);
 let boxes;if(cut){let [c,x,y,w,h]=cut,k=min(.72*bx.h/(h*c.height),bx.w*.86/(w*c.width),(L-30)/((y+h)*c.height)),cw=c.width*k,ch=c.height*k;boxes=[[bx.x+bx.w/2-(x+w/2)*cw,L-(y+h)*ch+2,cw,ch]]}
 else if(H>W&&S.length===3){/* upright: the front stands on the line, the other two hang above it */let ar=q=>q[1].width/q[1].height,h=min(H*.36,W*.8/ar(S[0])),h2=min(H*.22,(W*.84-gap)/(ar(S[1])+ar(S[2]))),w1=ar(S[1])*h2,w2=ar(S[2])*h2,y0=L-h-40,x=(W-w1-w2-gap)/2;boxes=[[(W-ar(S[0])*h)/2,y0,ar(S[0])*h,h],[x,y0-h2-54,w1,h2],[x+w1+gap,y0-h2-54,w2,h2]]}
 else{let ar=S.reduce((a,q)=>a+q[1].width/q[1].height,0),h=min(L-(W>H?66:120),(W*.88-gap*(S.length-1)-S.length*12)/ar,W>H?330:420),tw=ar*h+gap*(S.length-1),x=(W-tw)/2;boxes=S.map(q=>{let w=q[1].width/q[1].height*h,b=[x,L-h-(S.length>1?40:22),w,h];x+=w+gap;return b})}
 let N=72,P=Array.from({length:N+1},(_,i)=>[i/N*W,y(i/N*W)]),line=(o,j)=>'M'+P.map(([x,q],i)=>x.toFixed(1)+' '+(q+o+j*sin(i*2.7)).toFixed(1)).join('L'),pc=P.map(([x,q])=>(x/W*100).toFixed(2)+'% '+(q/H*100).toFixed(2)+'%');
 d.id='read';d.innerHTML=`<i class="rp up" style="clip-path:polygon(0 0,100% 0,${pc.slice().reverse().join(',')})"></i><i class="rp dn" style="clip-path:polygon(${pc.join(',')},100% 100%,0 100%)"></i>
 <div class="bw full"><div><svg><path d="${line(0,.25)}" stroke-width="5"/><path d="${line(3.4,.7)}" stroke-width="1.1" opacity=".35"/></svg></div></div>
 ${S.map((q,i)=>`<figure class="${cut?'cut':q[0]?'pic nm':'pic'}" style="left:${boxes[i][0].toFixed(1)}px;top:${boxes[i][1].toFixed(1)}px;width:${boxes[i][2].toFixed(1)}px;height:${boxes[i][3].toFixed(1)}px;--r:${cut?0:[-1.4,1.1,-.8][i%3]}deg;--i:${i}"><div class="rI"><canvas class="g"></canvas><div class="bw"><div><canvas></canvas></div></div></div>${q[0]?`<figcaption>${q[0]}</figcaption>`:''}</figure>`).join('')}
 <div class="rN"><i>${pencilArt()}</i></div><p class="rdT"></p>`;
 [...d.querySelectorAll('figure')].forEach((f,i)=>{let s=S[i][1],k=min(1,boxes[i][3]*min(2,window.devicePixelRatio||1)/s.height),w=max(1,round(s.width*k)),h=max(1,round(s.height*k));for(let c of f.querySelectorAll('canvas')){c.width=w;c.height=h;let g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s,0,0,w,h)}});
 document.body.append(d);let soft=stillness(),est=900;try{est=clamp(+localStorage.getItem(RDKEY+(live?'L':'R'))||(live?900:1500),350,9000)}catch(e){}
 let u=rdU={p,d,live,cut,L,boxes,t0:performance.now(),out:0,A:[],plan:{a:0,b:0,ms:1,t:0}},ez=t=>1-Math.pow(1-t,1.9),full=d.querySelector('.bw.full'),wipes=[[full,0,W],...[...d.querySelectorAll('.rI .bw')].map((e,i)=>[e,boxes[i][0]-W*.01,boxes[i][0]+boxes[i][2]+W*.01])];
 u.at=()=>{let q=u.plan;return q.a+(q.b-q.a)*ez(min(1,(performance.now()-q.t)/q.ms))};
 u.to=(b,ms)=>{let a=u.at(),K=14,go=(e,f)=>{let k=Array.from({length:K+1},(_,i)=>({transform:f(a+(b-a)*ez(i/K))}));e.style.transform=k[K].transform;if(ms>1&&!soft){let q=e.animate(k,{duration:ms});q.startTime=document.timeline.currentTime;u.A.push(q)}};for(let q of u.A)q.cancel();u.A=[];
  for(let [e,x0,x1] of wipes){let v=q=>clamp((q*W*1.02-x0)/(x1-x0),0,1);go(e,q=>`translateX(${((v(q)-1)*100).toFixed(2)}%)`);go(e.firstElementChild,q=>`translateX(${((1-v(q))*100).toFixed(2)}%)`)}
  go(d.querySelector('.rN'),q=>`translate(${(q*W*1.02).toFixed(1)}px,${y(q*W*1.02).toFixed(1)}px)`);u.plan={a,b,ms:max(1,ms),t:performance.now()}};
 u.to(.9,est*1.1);sfx('draw')}
/* the figure on this page and the living one belong together: the drawing moves to where the body stands and gives way to it */
function readSpot(u){try{if(u.live&&ed?.model){let B=new T.Box3().setFromObject(ed.model.root),x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;if(B.isEmpty())return null;for(let i=0;i<8;i++){let q=V(i&1?B.max.x:B.min.x,i&2?B.max.y:B.min.y,i&4?B.max.z:B.min.z).project(cam),X=(1+q.x)*W/2,Y=(1-q.y)*H/2;x0=min(x0,X);x1=max(x1,X);y0=min(y0,Y);y1=max(y1,Y)}return [x0,y0,x1-x0,y1-y0]}let p=u.p;if(p.t&&p.w>8&&p===pw)return [p.t.x,p.t.y,p.w*p.t.s,p.h*p.t.s]}catch(e){}return null}
async function readOff(u){u.out=1;let ms=performance.now()-u.t0,rest=max(u.live?240:200,(u.live?760:820)-ms);try{localStorage.setItem(RDKEY+(u.live?'L':'R'),round(ms))}catch(e){}
 u.to(1,rest);await nap(rest+30);if(rdU!==u)return;let d=u.d,soft=stillness(),f=d.querySelector('figure'),b=u.boxes[0],s=readSpot(u),p=u.p;d.classList.add('open');d.style.pointerEvents='none';
 if(!u.live&&p.body&&p===pw){p.tagT=performance.now()+260;bdDraw()}
 if(s&&f&&!soft){let c=u.cut,k=c?s[3]/(c[4]*b[3]):s[3]/b[3],fx=b[0]+(c?c[1]+c[3]/2:.5)*b[2],fy=b[1]+(c?c[2]+c[4]:.5)*b[3],tx=s[0]+s[2]/2,ty=u.cut?s[1]+s[3]:s[1]+s[3]/2;k=clamp(k,.35,2.6);f.style.transformOrigin=`${fx-b[0]}px ${fy-b[1]}px`;
  f.animate([{transform:u.cut?'none':'rotate(-1.4deg)',opacity:1},{opacity:1,offset:u.cut?.35:.55},{transform:`translate(${tx-fx}px,${ty-fy}px) scale(${k})`,opacity:0}],{duration:u.cut?460:520,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'})}
 sfx(u.live?'win':'page2');await nap(soft?260:760);if(rdU===u)rdU=null;d.remove()}
/* nobody drew the back: the back of a head is what its outline is made of, row by row. Goggles, a headband or a few loose dots are not hair */
function headRim(fh,hair,ny,Hk){let {W,H,m,L,d}=fh,D=seeDist(m,W,H),lim=max(4,Hk*fh.k*.10),c=[0,1,2].map(j=>med(hair.map(i=>L[i*3+j]))),row=[],all=0,like=0,/* pen lines are not a color, black hair is */dk9=(()=>{let r=max(1.6,Hk*fh.k*.022),t=new Uint8Array(W*H);for(let i=0;i<t.length;i++)t[i]=m[i]&&L[i*3]<30?1:0;return seeGrow(seeThin(t,W,H,r),W,H,r+.7)})(),main=l=>{let B=new Map;for(let i of l){let k=L[i*3]<24?'d':[L[i*3]/9,L[i*3+1]/7,L[i*3+2]/7].map(Math.round).join(),q=B.get(k);q?q.push(i):B.set(k,[i])}let b=[...B.values()].sort((x,y)=>y.length-x.length)[0];if(!b)return null;let s=[0,1,2].map(j=>med(b.map(i=>L[i*3+j]))),n=l.filter(i=>hvFar(L,i,s)<11);return n.length?[0,1,2].map(j=>med(n.map(i=>d[i*4+j]))):null};
 for(let y=0;y<H;y++){let Y=fh.Y(y);if(Y<ny-.015)break;let a=-1,b=-1,l=[];for(let x=0;x<W;x++)if(m[y*W+x]){if(a<0)a=x;b=x}if(a>=0)for(let [s,e] of [[a,1],[b,-1]])for(let t=0,x=s;t<lim*1.6&&x>=0&&x<W&&m[y*W+x];t++,x+=e){let i=y*W+x;if(D[i]>2&&D[i]<lim&&(L[i*3]>=30||dk9[i]))l.push(i)}row.push(l);if(Y>ny+Hk*.45&&Y<ny+Hk)for(let i of l){all++;if(hvFar(L,i,c)<16)like++}}
 if(!all||like>all*.42)return null;let n=max(2,round(Hk*fh.k*.04)),o=row.map((_,y)=>{let l=[];for(let e=-n;e<=n;e++)if(row[y+e])l.push(...row[y+e]);return l.length>5?main(l):null});for(let y=o.length-2;y>=0;y--)o[y]??=o[y+1];if(!o[0])return null;let N=round((1-ny)*500);return Array.from({length:N+1},(_,i)=>o[clamp(fh.py(1-i/500),0,o.length-1)]||o[0])}
