/* ================================================================
   THE BAND · plays the score ahead of time and listens to the action
   ================================================================ */
let bus=null,playing=null,themeBuf=null,themeSrc=null,themeWait=null,wantSong='';
const wetOf={flute:.42,choir:.55,celesta:.5,mbox:.5,glass:.6,bell:.5,harp:.4,strings:.4,pad:.35,brass:.3,fiddle:.35,clar:.35,lead:.3,organ:.35,taiko:.28,anvil:.35,gtr:.22,toy:.3,marimba:.25,pizz:.28,snare:.12,epiano:.2,stac:.25,nylon:.25,steel:.2,reed:.2,crash:.25,tom:.2,wood:.35,wood2:.35};
const DRLV={taiko:.42,kick:.5,skick:.55,tom:.5,bodh:.55,snare:.85,anvil:.85,piston:.8};
const VEL={X:1.18,x:.92,o:.5};
function barNotes(S,l,sec,i,fn){let sc=sec==='B'&&S.scB||S.sc,ch=S.ch[sec],c=chordOf(ch[i],sc),nx=chordOf(ch[(i+1)%ch.length],sc),p=l.p[sec]||l.p['*'];if(!p)return;let bar=p[i%p.length],m=bar.length,o=(l.x.o||0)*12,low=v=>{while(v>47)v-=12;while(v<28)v+=12;return v};
 for(let j=0;j<m;j++){let k=bar[j];if(k==='.'||k==='-')continue;let h=1;while(j+h<m&&bar[j+h]==='-')h++;let at=j/m,d=h/m;
  if(l.t==='dr')fn(0,at,d,VEL[k]||.8,j,m);
  else if(l.t==='mel'){let q=k.match(/^([b#]?)(\d)([',]*)$/);if(q)fn(60+S.k+degOf(sc,+q[2])+(q[1]==='#'?1:q[1]==='b'?-1:0)+12*((q[3].match(/'/g)||[]).length-(q[3].match(/,/g)||[]).length)+o,at,d,1,j,m)}
  else if(l.t==='bass'){let up=nx.r-c.r;fn(low(36+S.k+c.r+(k==='5'?c.a[2]:k==='3'?c.a[1]:k==='8'?12:k==='a'?(up>0?up-1:up<0?up+1:0):0))+o,at,d,1,j,m)}
  else if(l.t==='arp'){let x=+k-1;fn(60+S.k+c.r+c.a[x%3]+12*Math.floor(x/3)+o-(S.k+c.r>7?12:0),at,d,.9,j,m)}
  else if(l.t==='stab5')fn(40+((S.k+c.r-4)%12+12)%12+o,at,d,1,j,m);
  else{let base=l.t==='pad'?52:55,g=(l.t==='pad'?1.3:1.04)/Math.sqrt(c.a.length);for(let a of c.a)fn(base+((S.k+c.r+a-base)%12+12)%12+o,at,d,g,j,m)}}}
const barLen=S=>60/S.bpm*S.bb;
/* writes one bar of every layer into the timeline */
function setLevel(P,lv){if(P.lv===lv)return;P.lv=lv;let t=P.B.ctx.currentTime;for(let {l,g} of P.L)g.gain.setTargetAtTime(l.l<=lv?1:0,t,l.l<=lv?.25:.7)}
/* notes the band will need, made a few at a time so nothing stutters */
/* everything a tune needs, ordered from the workshop before it starts */
const songNeeds={};function needsOf(id){let S=songs[id];if(!S)return [];if(songNeeds[id])return songNeeds[id];let seen=new Map;for(let l of S.L)for(let sec of new Set(S.form))for(let i=0;i<S.ch[sec].length;i++)barNotes(S,l,sec,i,m=>{let k=l.i+slotOf(l.i,m);if(!seen.has(k))seen.set(k,[l.i,m])});return songNeeds[id]=[...seen.values()]}
const ready=id=>needsOf(id).every(([i,m])=>bank[i+slotOf(i,m)]);
/* a whole song into a buffer, for checking it by the numbers */
async function renderSong(id,secs=40,lv=2,rate=44100){let ctx=new OfflineAudioContext(2,Math.ceil(secs*rate),rate),B=makeBus(ctx),P=startSong(B,id,.02,lv,.05);while(P.t<secs-1)playBar(P);return ctx.startRendering()}

/* ---------- choosing what to play ---------- */
const vol=k=>{let v=cfg()[k];return Number.isFinite(v)?clamp(v,0,1):.8};
const wantTheme=()=>cfg().sound&&cfg().music&&(cfg().score===1||songNow()==='title');
const THEMEG=1.5;let bandAt=0,bandWait=0,warmAt=0;
/* little pieces for endings */
function sting(k){if(!wake()||!cfg().music&&k!=='level')return;let t=ac.currentTime+.05,l={v:.5},g=ac.createGain();g.gain.value=.95;g.connect(bus.fx);let s=ac.createGain();s.gain.value=.4;g.connect(s);s.connect(bus.fv);let N=(i,m,at,d,v=.5)=>hitNote(bus,{v},g,i,m,t+at,d,1);
 if(k==='win'){let b=.15;[[67,0,1],[72,1,1],[76,2,1],[79,3,2],[77,5,1],[76,6,1],[79,7,1],[84,8,6]].forEach(([m,a,d])=>{N('brass',m-12,a*b,d*b,.5);N('celesta',m,a*b,d*b,.34)});[[48,55,64],[53,60,69],[55,62,71],[48,60,64,67]].forEach((c,i)=>c.forEach(m=>N('strings',m,[0,3,5,8][i]*b,[3,2,3,7][i]*b,.3)));for(let a of [0,3,5,8])N('taiko',0,a*b,1,.5);N('crash',0,8*b,1,.25)}
 if(k==='guard'){let b=.17;[[60,0,2],[67,2,2],[65,4,1],[64,5,1],[67,6,2],[72,8,3],[71,11,1],[74,12,2],[76,14,2],[79,16,8]].forEach(([m,a,d])=>{N('brass',m,a*b,d*b,.46);N('strings',m+12,a*b,d*b,.34);N('choir',m,a*b,d*b,.26)});[[48,60,64],[53,57,60],[55,59,62],[48,55,60,64]].forEach((c,i)=>c.forEach(m=>N('strings',m,[0,4,11,16][i]*b,[4,7,5,8][i]*b,.26)));for(let a of [0,2,4,6,8,11,12,14,15,16])N('taiko',0,a*b,1,.46);N('crash',0,16*b,1,.3);N('bell',72,16*b,3,.4)}
 if(k==='lose')[[63,0],[62,.32],[60,.64],[55,1.1]].forEach(([m,a])=>{N('clar',m,a,.5,.4);N('nylon',m-12,a,.6,.4)});
 if(k==='level')[60,64,67,72,76].forEach((m,i)=>N('celesta',m,i*.07,.5,.34));if(k==='find')[76,79,83,88].forEach((m,i)=>N('mbox',m,i*.09,.5,.4));if(k==='open')[79,84,91].forEach((m,i)=>N('glass',m,i*.05,.5,.36))}

