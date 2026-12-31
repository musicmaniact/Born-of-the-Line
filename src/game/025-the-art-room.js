/* ================================================================
   THE ART ROOM · brushes, relief, glow, sculpting, pictures, looks
   stroke {col,b brush,a opacity,r relief,z made by Polish,pts:[[u,v,w]]}
     u,v on the part · w in 1/512 of the part's longer side
   part  {two front and back painted apart, ar shape of its paint sheet,
     img picture, sc sculpt strokes, bb sculpted size, look style of the whole}
   ================================================================ */
paths.shell='M4 19c0-9 4-15 8-15s8 6 8 15M8 19c0-6 1.500-10 4-10s4 4 4 10M12 19v-6M3 19h18';
paths.pic='M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9.500h.01';
paths.drop='M14 6l4 4M12.500 7.500 5 15v4h4l7.500-7.500M15 5c1.500-1.700 3.600-1.500 4.500-.5s1.200 3-.5 4.500l-2 2-4-4z';
const brushes=[['Round','Clean, even line'],['Ink','Tapers at both ends'],['Pencil','Grainy, like paper'],['Air','Soft spray'],['Marker','See-through layers'],['Fur','Hair along your stroke'],['Scales','Overlapping scales'],['Feather','Rows of feathers'],['Spray','Scattered dots'],['Hatch','Fine parallel lines'],['Shade','Darkens what is there'],['Light','Lightens what is there'],['Glow','Shines in the dark'],['Raise','Lifts the surface'],['Carve','Cuts into the surface'],['Eraser','Back to the base'],['Fade','Drag a gradient'],['Fill','Draw around an area']];
const BR=Object.fromEntries(brushes.map((b,i)=>[b[0].toLowerCase(),i])),noFx=new Set([10,11,15,16]),looks=['Toon','Soft','Clay','Vinyl','Comic','Sketch'],lineLooks=['Ink','Colored','Thin','None'];
let skinFx=null,styleNow=0,texRes=512;
const lookOf=parts=>parts?.find(d=>d.look)?.look||{s:0,l:0};

/* ---------- one stroke, drawn the same way every time ---------- */
const dotMade=new Map();
function softDot(col){let c=dotMade.get(col);if(!c){if(dotMade.size>90)dotMade.clear();c=canvas(64,64);let g=c.getContext('2d'),q=C(col),s=q.getStyle().match(/[\d.]+/g).slice(0,3).join(','),r=g.createRadialGradient(32,32,0,32,32,32);for(let i=0;i<=8;i++){let t=i/8;r.addColorStop(t,`rgba(${s},${(Math.exp(-t*t*4.2)*(1-t*t*t)).toFixed(3)})`)}g.fillStyle=r;g.fillRect(0,0,64,64);dotMade.set(col,c)}return c}
/* lights lean toward yellow and shadows toward violet, the way a painter mixes them */
const hueTone=(c,k)=>{let q=C(c),h={};q.getHSL(h);let d=(((k>0?.14:.72)-h.h+1.5)%1)-.5;if(h.s>.02)h.h=(h.h+clamp(d,-.3,.3)*min(.24,abs(k)*.26)+1)%1;return '#'+q.setHSL(h.h,clamp(h.s*(k<0?1.04:.98),0,1),clamp(k>0?h.l+(1-h.l)*k*.72:h.l*(1+k*.9),0,1)).getHexString()};
function segsOf(s,W,H,k){let out=[],cur=null;for(let p of s.pts){if(!p){cur=null;continue}if(!cur)out.push(cur=[]);cur.push([p[0]*W,p[1]*H,max(.4,p[2]*k)])}return out}
/* even steps along a stroke: x, y, width, direction, distance, share of the whole */
function walkSeg(l,step,fn){let L=0;for(let i=1;i<l.length;i++)L+=HY(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);let d=0,next=0,n=0,ang=l.length>1?Math.atan2(l[1][1]-l[0][1],l[1][0]-l[0][0]):0;if(l.length<2||L<.01){fn(l[0][0],l[0][1],l[0][2],0,0,.5,0);return 1}
 for(let i=1;i<l.length;i++){let a=l[i-1],b=l[i],m=HY(b[0]-a[0],b[1]-a[1]);if(m<1e-6)continue;let t=Math.atan2(b[1]-a[1],b[0]-a[0]);ang+=Math.atan2(sin(t-ang),cos(t-ang))*.6;while(next<=d+m&&n<9000){let u=(next-d)/m,w=mix(a[2],b[2],u);fn(mix(a[0],b[0],u),mix(a[1],b[1],u),w,ang,next,next/L,n++);next+=max(.35,typeof step==='function'?step(w):step*w)}d+=m}return n}
function curve(g,l){g.beginPath();g.moveTo(l[0][0],l[0][1]);if(l.length===2)g.lineTo(l[1][0],l[1][1]);else{for(let i=1;i<l.length-1;i++)g.quadraticCurveTo(l[i][0],l[i][1],(l[i][0]+l[i+1][0])/2,(l[i][1]+l[i+1][1])/2);g.lineTo(l.at(-1)[0],l.at(-1)[1])}}
function plainLine(g,l,taper){if(l.length<2){g.beginPath();g.arc(l[0][0],l[0][1],l[0][2]/2,0,TAU);g.fill();return}
 let same=!taper&&l.every(p=>abs(p[2]-l[0][2])<.02*l[0][2]);if(same){g.lineWidth=l[0][2];curve(g,l);g.stroke();return}
 let P=[];walkSeg(l,w=>max(.8,w*.12),(x,y,w,a,d,u)=>{P.push([x,y,w*(taper?Math.pow(max(0,sin(PI*clamp(u*.96+.02,0,1))),.55):1)/2,a])});if(P.length<2)return;
 g.beginPath();P.forEach(([x,y,r,a],i)=>g[i?'lineTo':'moveTo'](x+sin(a)*r,y-cos(a)*r));for(let i=P.length-1;i>=0;i--){let [x,y,r,a]=P[i];g.lineTo(x-sin(a)*r,y+cos(a)*r)}g.closePath();g.fill('nonzero');for(let q of [P[0],P.at(-1)]){g.beginPath();g.arc(q[0],q[1],q[2],0,TAU);g.fill()}
 if(!taper)for(let i=0;i<P.length;i+=2){g.beginPath();g.arc(P[i][0],P[i][1],P[i][2],0,TAU);g.fill()}}
/* pass 0 paints color, pass 1 writes height (red up, blue down) and glow (green) */
function drawInk(g,s,W,H,k,back,fx){let b=s.b||0,a=s.a??1,R=seed(((s.pts[0]?.[0]||.3)*7919+(s.pts[0]?.[1]||.2)*104729+b*31)*97|0),rel=s.r||0,segs=segsOf(s,W,H,k);if(!segs.length)return;
 let col=s.col;if(fx){if(b===12){rel=0;col='#00ff00'}else{if(b===13)rel=rel||.8;if(b===14)rel=-(abs(rel)||.8);if(b===15)col='#000000';else{if(!rel||noFx.has(b))return;let v=round(clamp(abs(rel),0,1)*255);col=rel>0?`rgb(${v},0,0)`:`rgb(0,0,${v})`}}}else if(b===13||b===14){if(a<.05)return;a*=.16;col=b===13?hueTone(back||s.col,.22):hueTone(back||s.col,-.4)}
 g.save();g.lineCap=g.lineJoin='round';g.globalAlpha=fx?1:a;let hex=c=>fx?col:c;g.fillStyle=g.strokeStyle=b===15&&!fx?(s.erase||col):col;
 if(b===15&&!fx&&!s.erase)g.globalCompositeOperation='destination-out';if(fx&&b!==15)g.globalCompositeOperation='lighten';
 let dot=softDot(fx?'#'+C(col).getHexString():b===10?'#3a2c66':b===11?'#fff3c9':col);
 for(let l of segs)switch(b){
 case 1:plainLine(g,l,true);break;
 case 2:{let al=g.globalAlpha;walkSeg(l,w=>max(.7,w*.16),(x,y,w)=>{let n=fx?1:min(16,2+w*.9);for(let i=0;i<n;i++){let r=w*.5*Math.sqrt(R()),t=R()*TAU,q=.5+R()*max(.7,w*.05);g.globalAlpha=al*(.18+.5*R());g.fillRect(x+cos(t)*r,y+sin(t)*r,q,q)}});g.globalAlpha=al;break}
 case 3:case 10:case 11:case 12:case 13:case 14:{let al=g.globalAlpha,fl=b===3?.17:b===10?.085:b===11?.1:b===12?.3:.42;if(!fx&&b===10)g.globalCompositeOperation='multiply';if(!fx&&b===11)g.globalCompositeOperation='soft-light';
  if(b===12){if(!fx){g.globalAlpha=al;plainLine(g,l.map(p=>[p[0],p[1],p[2]*.62]));g.globalAlpha=al}fl=fx?.8:.1}
  g.globalAlpha=al*fl;walkSeg(l,w=>max(.7,w*.09),(x,y,w)=>{let q=w*1.16;g.drawImage(dot,x-q/2,y-q/2,q,q)});if(!fx&&b===11){g.globalCompositeOperation='source-over';g.globalAlpha=al*.022;walkSeg(l,w=>max(.7,w*.12),(x,y,w)=>g.drawImage(dot,x-w/2,y-w/2,w,w))}g.globalAlpha=al;break}
 case 4:{let w=l.reduce((n,p)=>n+p[2],0)/l.length;if(!fx){g.globalCompositeOperation='multiply';g.globalAlpha*=.62}g.lineCap='butt';g.lineWidth=w;if(l.length<2)plainLine(g,l);else{curve(g,l);g.stroke()}break}
 case 5:{let tones=[-.3,-.14,0,.12,.26].map(v=>hex(hueTone(s.col,v)));if(!fx){let al=g.globalAlpha;g.globalAlpha=al*.3;walkSeg(l,w=>w*.12,(x,y,w)=>g.drawImage(softDot(hueTone(s.col,-.3)),x-w*.55,y-w*.55,w*1.1,w*1.1));g.globalAlpha=al}walkSeg(l,w=>max(1,w*.05),(x,y,w,t,d,u)=>{for(let i=0;i<4;i++){let o=(R()-.5)*w,L=w*(.34+.5*R()),q=t+(R()-.5)*.75+(o/w)*.7,px=x-sin(t)*o,py=y+cos(t)*o,ex=px+cos(q)*L,ey=py+sin(q)*L,m=(R()-.5)*L*.35;g.strokeStyle=tones[Math.floor(R()*5)];g.lineWidth=max(.6,w*(.022+.034*R()));g.beginPath();g.moveTo(px,py);g.quadraticCurveTo((px+ex)/2-sin(q)*m,(py+ey)/2+cos(q)*m,ex,ey);g.stroke()}});break}
 case 6:{let dk=hex(hueTone(s.col,-.42)),lt=hex(hueTone(s.col,.28)),n=0;let one=(x,y,r,t)=>{g.save();g.translate(x,y);g.rotate(t-PI/2);g.beginPath();g.moveTo(-r,-r*.55);g.bezierCurveTo(-r*1.02,r*.55,-r*.35,r*.98,0,r*1.08);g.bezierCurveTo(r*.35,r*.98,r*1.02,r*.55,r,-r*.55);g.closePath();g.fillStyle=hex(s.col);if(fx){let v=g.createLinearGradient(0,-r*.6,0,r);v.addColorStop(0,'#000');v.addColorStop(1,col);g.fillStyle=v}g.fill();if(!fx){g.lineWidth=max(.7,r*.13);g.strokeStyle=dk;g.stroke();g.strokeStyle=lt;g.lineWidth=max(.6,r*.1);g.beginPath();g.arc(-r*.18,-r*.1,r*.55,PI*.95,PI*1.45);g.stroke()}g.restore()};
  walkSeg(l,w=>{let m=max(1,round(w/(26*k)));return w/m*.5},(x,y,w,t,d,u,i)=>{let m=max(1,round(w/(26*k))),r=w/m*.56;for(let j=0;j<m+(i%2);j++){let o=(j-(m-1+(i%2))/2)*w/m;one(x-sin(t)*o,y+cos(t)*o,r,t)}});break}
 case 7:{let dk=hex(hueTone(s.col,-.38)),lt=hex(hueTone(s.col,.2)),one=(x,y,r,t,v)=>{g.save();g.translate(x,y);g.rotate(t);g.beginPath();g.moveTo(-r*.3,0);g.quadraticCurveTo(r*.5,-r*.62,r*1.7,-r*.1);g.quadraticCurveTo(r*1.85,0,r*1.7,r*.1);g.quadraticCurveTo(r*.5,r*.62,-r*.3,0);g.fillStyle=hex(hueTone(s.col,v));g.fill();if(!fx){g.strokeStyle=dk;g.lineWidth=max(.6,r*.07);g.stroke();g.beginPath();g.moveTo(-r*.2,0);g.lineTo(r*1.6,0);g.stroke();g.strokeStyle=lt;g.lineWidth=max(.5,r*.045);for(let i=0;i<5;i++){let q=r*(.15+i*.27);g.beginPath();g.moveTo(q,0);g.lineTo(q+r*.3,-r*.27*(1-i*.13));g.moveTo(q,0);g.lineTo(q+r*.3,r*.27*(1-i*.13));g.stroke()}}g.restore()};
  walkSeg(l,w=>w*.34,(x,y,w,t,d,u,i)=>{let m=max(1,round(w/(34*k)));for(let j=0;j<m+(i%2);j++){let o=(j-(m-1+(i%2))/2)*w/m;one(x-sin(t)*o,y+cos(t)*o,w/m*.62,t+(R()-.5)*.2,(R()-.5)*.2)}});break}
 case 8:walkSeg(l,w=>w*.22,(x,y,w)=>{for(let i=0;i<4;i++){let r=w*.62*Math.sqrt(R()),t=R()*TAU;g.beginPath();g.arc(x+cos(t)*r,y+sin(t)*r,max(.5,w*(.015+.05*R()*R())),0,TAU);g.fill()}});break;
 case 9:{let t0=-.72;walkSeg(l,w=>max(2.2*k,w*.11),(x,y,w)=>{let L=w*(.44+.1*R()),j=(R()-.5)*w*.05;g.lineWidth=max(.7,w*.022);g.beginPath();g.moveTo(x-cos(t0)*L,y-sin(t0)*L+j);g.lineTo(x+cos(t0)*L,y+sin(t0)*L-j);g.stroke()});break}
 case 16:{let p=l[0],q=l.at(-1),d=HY(q[0]-p[0],q[1]-p[1]);if(d<2)break;let v=g.createLinearGradient(p[0],p[1],q[0],q[1]),z='rgba('+C(col).getStyle().match(/[\d.]+/g).slice(0,3).join(',')+',0)';v.addColorStop(0,col);v.addColorStop(1,z);g.fillStyle=v;g.fillRect(s.lo?s.lo*W:0,0,(s.hi?s.hi-(s.lo||0):1)*W,H);break}
 case 17:if(l.length>2){curve(g,l);g.closePath();g.fill('nonzero')}break;
 default:plainLine(g,l,false)}
 g.restore()}

/* ---------- pictures kept inside a part ---------- */
const pics=new Map();
function picOf(src){let p=pics.get(src);if(!p){p=new Image;p.onload=()=>{p.ok=true;picReady(src);hvReady(src)};p.src=src;pics.set(src,p)}return p}
function picReady(src){for(let h of db.team)if(h.parts?.some(d=>d.img===src||d.ib===src))delete thumbs['hero:'+h.id];if(!sc)return;sc.traverse(o=>{let m=o.material;for(let q of m?[m].flat():[]){let a=q.userData?.art;if(a&&(a.d.img===src||a.d.ib===src)){let s=sheet(a.d,a.clear,a.size,a.d.col);let g=q.map.image.getContext('2d');if(q.map.image!==s.c){g.clearRect(0,0,s.c.width,s.c.height);g.drawImage(s.c,0,0)}q.map.needsUpdate=true}}});if(ed)ed.boardKey=''}

/* ---------- the paint sheet of a part ---------- */
function artAspect(d){if(d.ar)return clamp(d.ar,.2,5);if(d.form>2)return 1;let e=extent(outlinePoints(d));return clamp((d.form===2?e.w*PI:e.w)/max(1e-4,e.h),.2,5)}
const sheets=new WeakMap();
function plainBack(g,pic,x,w,h,bk){if(bk){g.fillStyle=bk;g.fillRect(x,0,w,h);return}let c=canvas(5,5),q=c.getContext('2d');q.imageSmoothingQuality='high';let a=canvas(40,40),b=a.getContext('2d');b.imageSmoothingQuality='high';b.drawImage(pic,0,0,40,40);q.drawImage(a,0,0,5,5);g.save();g.beginPath();g.rect(x,0,w,h);g.clip();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(c,.5,.5,4,4,x,0,w,h);g.restore()}
function sheet(d,clear,size,base,live=null){let ar=artAspect(d),W=max(48,round(size*min(1,ar))),H=max(48,round(size*min(1,1/ar)));if(d.two)W*=2;let pic=d.img&&picOf(d.img),bpic=d.two&&d.ib&&picOf(d.ib),key=[W,H,clear,base,bpic?(bpic.ok?'B':'b')+d.ib.length+d.ib.slice(-16):'',d.pb||0,d.inkd||0,d.bk||'',d.img?d.img.length+(pic.ok?'k':'w')+d.img.slice(-24):''].join(),l=d.strokes,E=sheets.get(l)?.find(e=>e.key===key),n=l.length;
 if(live)n=l.indexOf(live)<0?n:l.indexOf(live);
 if(E&&(E.refs.length>n||E.refs.some((s,i)=>s!==l[i])))E=null;
 let ink=(E,s)=>{let k=size/512;if(s.b===undefined){E.g.save();if(d.two||ar!==1||W!==512)E.g.scale(W/512,H/512);oldInk(E.g,s);E.g.restore()}else{if(s.b===15&&!clear){s={...s,erase:E.pat??=E.g.createPattern(E.back,'no-repeat')}}drawInk(E.g,s,W,H,k,base,false)}
  if(s.b!==undefined&&(s.r||s.b>=12&&s.b<=15)&&(E.fx||s.b!==15)){if(!E.fx){E.fx=canvas(W,H);E.f=E.fx.getContext('2d');E.f.fillStyle='#000';E.f.fillRect(0,0,W,H)}drawInk(E.f,s,W,H,k,base,true)}};
 if(!E){let c=canvas(W,H),g=c.getContext('2d');E={key,refs:[],c,g,fx:null};if(!clear){g.fillStyle=base;g.fillRect(0,0,W,H)}if(pic?.ok){for(let i=0;i<(d.two?2:1);i++)if(i&&d.pb)plainBack(g,pic,W/2,W/2,H,d.bk);else g.drawImage(i&&bpic?.ok?bpic:pic,i*W/2,0,d.two?W/2:W,H)}if(d.inkd&&pic?.ok)inkSheet(c,g);if(l.some(s=>s.b===15)&&!clear){E.back=canvas(W,H);E.back.getContext('2d').drawImage(c,0,0)}let a=(sheets.get(l)||[]).filter(e=>e.key!==key).slice(-2);a.push(E);sheets.set(l,a)}
 if(!clear&&!E.back&&l.some(s=>s.b===15)){let t=canvas(W,H),q={key:'',refs:[],c:t,g:t.getContext('2d')};q.g.fillStyle=base;q.g.fillRect(0,0,W,H);if(pic?.ok)for(let i=0;i<(d.two?2:1);i++)q.g.drawImage(i&&bpic?.ok?bpic:pic,i*W/2,0,d.two?W/2:W,H);E.back=t}
 for(let i=E.refs.length;i<n;i++){ink(E,l[i]);E.refs.push(l[i])}
 if(!live)return E;
 let O=E.out??={c:canvas(W,H)};O.g??=O.c.getContext('2d');O.g.globalCompositeOperation='copy';O.g.drawImage(E.c,0,0);O.g.globalCompositeOperation='source-over';O.back=E.back;O.pat=null;
 let needs=live.r||live.b>=12&&live.b<=14||E.fx;if(needs){if(!O.fx){O.fx=canvas(W,H);O.f=O.fx.getContext('2d')}if(E.fx)O.f.drawImage(E.fx,0,0);else{O.f.fillStyle='#000';O.f.fillRect(0,0,W,H)}}else O.fx=null;ink(O,live);return O}
function oldInk(g,s){g.strokeStyle=g.fillStyle=s.col;g.lineCap='round';g.lineJoin='round';let last=null;for(let p of s.pts){if(!p){last=null;continue}let [x,y,w]=p;if(!last){g.beginPath();g.arc(x*512,y*512,w*.5,0,TAU);g.fill()}else{g.lineWidth=w;g.beginPath();g.moveTo(last[0]*512,last[1]*512);g.lineTo(x*512,y*512);g.stroke()}last=p}}
function artSize(){return ed&&!thumbing&&!texForce?[768,1024,1536][cfg().quality]:texRes}
let texForce=0;
function skin(d){let has=d.strokes.length||d.img,kit=isKit(d),fl=isFlesh(d),t=fl&&tissueOf(d),crease=fl&&!t&&!kit,live=ed&&stroke?.m===2&&stroke.live?.get(d.id)||null;
 let mat=kit?d.mat:t?(t===1?FIBRE:t===2?BONEMAT:(d.mat||1)):d.mat,base=fl?tissueColor(d):d.col,clear=!!(kit||t);if(t&&ed&&peel)has=false;
 if(!has)return kit||t?toon(base,null,mat,true):toon(base,null,mat,false,false,crease);
 let size=texForce||artSize(),S=sheet(d,clear,size,base,live),tx=artTexture(S.c),fx=S.fx?artTexture(S.fx,true):null;skinFx=fx;let m;try{m=kit||t?toon(base,tx,mat,true):toon('#ffffff',tx,mat,false,false,crease)}finally{skinFx=null}
 m.userData.art={d,clear,size};return m}
function artTexture(c,data=false){let tx=new T.CanvasTexture(c);tx.colorSpace=data?T.NoColorSpace:T.SRGBColorSpace;tx.anisotropy=ed?4:2;return tx}
/* while a stroke is moving, only its own sheet is redrawn */
function liveInk(d,s){let n=ed.model.nodes[d.id],m=n?.a.material,a=m?.userData.art;if(!a||!m.map){styleNow=lookOf(ed.parts).s;try{refreshPart(d)}finally{styleNow=0}return}let S=sheet(d,a.clear,a.size,isFlesh(d)?tissueColor(d):d.col,s);if(!!S.fx!==!!m.userData.fx||m.map.image.width!==S.c.width||m.map.image.height!==S.c.height){styleNow=lookOf(ed.parts).s;try{refreshPart(d)}finally{styleNow=0}return}m.map.image=S.c;m.map.needsUpdate=true;if(S.fx){m.userData.fx.image=S.fx;m.userData.fx.needsUpdate=true}}

/* ---------- shading: relief, glow and six looks ---------- */
const bumpGL=`{vec2 e=dFdx(vMapUv),h=dFdy(vMapUv);vec3 P1=dFdx(vView),P2=dFdy(vView);vec4 f0=texture2D(uFx,vMapUv);float z0=f0.r-f0.b,sc=clamp(length(P1)/max(length(e),1e-6),0.,1e3)*.085;vec2 dz=vec2(texture2D(uFx,vMapUv+e).r-texture2D(uFx,vMapUv+e).b-z0,texture2D(uFx,vMapUv+h).r-texture2D(uFx,vMapUv+h).b-z0)*sc;vec3 Ra=cross(P2,N),Rb=cross(N,P1);float dt=dot(P1,Ra);vec3 M=abs(dt)*N-sign(dt)*(dz.x*Ra+dz.y*Rb);if(length(M)>1e-9)N=normalize(M);glowA=f0.g;hgt=z0;}`;
const lookGL=['',
 `{float w=smoothstep(-.55,.85,l);vec3 q=mix(vec3(.47,.44,.62),vec3(.86,.84,.88),smoothstep(0.,.5,w));q=mix(q,vec3(1.05,1.02,.96),smoothstep(.45,1.,w));tint=q;c=0.;outgoingLight+=vec3(.10,.09,.07)*pow(max(dot(N,normalize(vec3(-.35,.62,.70))),0.),18.);}`,
 `{float w=.5+.5*l;float g=n3(vLocal*34.)*.5+n3(vLocal*9.)*.5;tint=mix(vec3(.50,.43,.50),vec3(1.04,1.0,.95),smoothstep(.12,.95,w+(g-.5)*.16));tint*=.93+.14*g;tint*=mix(.78,1.,smoothstep(.0,.55,abs(N.z)));c=0.;}`,
 `{float w=smoothstep(-.4,.7,l);tint=mix(vec3(.48,.47,.62),vec3(1.,.99,.97),w);c=0.;float s=pow(max(dot(N,normalize(vec3(-.36,.60,.72))),0.),70.);float win=smoothstep(.55,.62,dot(N,normalize(vec3(-.42,.66,.62))))*smoothstep(1.,.9,dot(N,normalize(vec3(-.42,.66,.62))))*.6;outgoingLight+=vec3(.75)*smoothstep(.35,.6,s)+vec3(.045)*win+vec3(.14,.18,.24)*pow(1.-abs(N.z),3.);}`,
 `{vec2 q=mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/7.;float d=length(fract(q)-.5),k=smoothstep(.62,-.35,l);tint=mix(vec3(1.02,1.,.97),vec3(.60,.52,.70),1.-smoothstep(k*.72-.09,k*.72+.02,d));tint*=mix(vec3(1.),vec3(.62,.58,.76),1.-smoothstep(-.42,-.34,l));}`,
 `{vec2 q=gl_FragCoord.xy;float ln=0.;float g=n3(vLocal*11.)*.6+n3(vLocal*31.)*.4;vec2 w=q+3.*g;ln=max(ln,(1.-smoothstep(.12,.3,abs(fract((w.x+w.y)/7.)-.5)))*step(l,.42));ln=max(ln,(1.-smoothstep(.12,.3,abs(fract((w.x-w.y)/7.)-.5)))*step(l,.0));ln=max(ln,(1.-smoothstep(.12,.3,abs(fract(w.x/6.)-.5)))*step(l,-.35));float L=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=mix(vec3(.96,.92,.82),outgoingLight,.74+.16*(g-.5));outgoingLight=mix(outgoingLight,vec3(.10,.12,.20),ln*.62);tint=vec3(1.);c=0.;}`];
const lineMats=new Map();
function lineMat(kind,d,look){let l=look.l||0;if(l===0)return kind==='skin'?edgeSkin:kind==='hard'?edgeHard:edgeMat;let col=l===1?'#'+C(isFlesh(d)?tissueColor(d):d.col).lerp(C('#1b1430'),.72).getHexString():'#1b2438',id=kind+col+(l===2),m=lineMats.get(id);if(m)return m;let b=kind==='skin'?edgeSkin:kind==='hard'?edgeHard:edgeMat;
 m=new T.ShaderMaterial({side:T.BackSide,uniforms:{wh:edgeMat.uniforms.wh,thick:edgeMat.uniforms.thick,ink:{value:C(col)}},vertexShader:b.vertexShader.replace('*2.*thick/wh',l===2?'*1.05*thick/wh':'*2.*thick/wh'),fragmentShader:edgeMat.fragmentShader.replace('void main','uniform vec3 ink;void main').replace('vec4(.009,.016,.037,1.)','vec4(ink,1.)')});m.userData.keep=true;if(lineMats.size>400){lineMats.clear()}lineMats.set(id,m);return m}

