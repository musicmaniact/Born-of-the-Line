/* ================================================================
   LOADING · nothing freezes. Work is cut into steps, the graphics
   chip gets its programs ahead of time, whatever was worked out once
   is kept on the device, and a page of the sketchbook covers every
   change of place
   ================================================================ */
const quickTrips=false,nap=ms=>new Promise(ok=>setTimeout(ok,ms));
/* one breath: the browser shows what is there, then the next piece of work may start */
const beat=()=>Promise.race([new Promise(ok=>requestAnimationFrame(()=>setTimeout(ok,0))),nap(140)]);

/* ---------- things worked out once are kept on this device ---------- */
const KEPTV='038c',kept={db:null,p:null,m:new Map,out:new Map,t:0};
const keptAsk=r=>new Promise(ok=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(undefined)});
function keptOpen(){return kept.p??=new Promise(ok=>{let t,done=v=>{clearTimeout(t);kept.db=v;ok(v)};t=setTimeout(()=>done(null),1600);
 try{let r=indexedDB.open('BornOfTheLineKept',1);r.onupgradeneeded=()=>{r.result.createObjectStore('k')};r.onerror=r.onblocked=()=>done(null);
  r.onsuccess=()=>{let d=r.result;d.onversionchange=()=>{d.close();kept.db=null};let s=d.transaction('k','readwrite').objectStore('k');keptAsk(s.get('v')).then(v=>{if(v===KEPTV)return done(d);let q=d.transaction('k','readwrite'),o=q.objectStore('k');o.clear();o.put(KEPTV,'v');q.oncomplete=()=>done(d);q.onabort=()=>done(null)})}}catch(e){done(null)}})}
async function keptRead(keys){keys=[...new Set(keys)].filter(k=>k&&!kept.m.has(k));if(!keys.length)return;let d=await keptOpen();if(!d)return;
 try{let s=d.transaction('k').objectStore('k');(await Promise.all(keys.map(k=>keptAsk(s.get(k))))).forEach((v,i)=>{if(v!==undefined)kept.m.set(keys[i],v)})}catch(e){}}
function keptPut(k,v){kept.out.set(k,v);clearTimeout(kept.t);kept.t=setTimeout(keptFlush,1400)}
function keptFlush(){let l=[...kept.out];kept.out.clear();if(!l.length)return;keptOpen().then(d=>{if(!d)return;try{let t=d.transaction('k','readwrite'),s=t.objectStore('k');for(let [k,v] of l)s.put(v,k);t.onerror=e=>e.preventDefault();keptTrim(d)}catch(e){}})}
/* bodies and portraits that nobody uses any more make room */
function keptTrim(d){if(kept.trim)return;kept.trim=1;setTimeout(()=>{try{let s=d.transaction('k').objectStore('k');keptAsk(s.getAllKeys()).then(K=>{let live=new Set;for(let h of db.team)for(let p of [h.parts,...(h.forms||[]).map(f=>f.parts)]){for(let q of p||[])if(q.hv){let g=hvSig(q.hv);live.add('hv:'+g);live.add('hm:'+g);if(q.hv.img)live.add(eySig(q.hv))}live.add('th:'+partsSig(p))}
 let old=(K||[]).filter(k=>/^(hv|hm|ey|th):/.test(k)&&![...live].some(q=>k.startsWith(q)));if(old.length<12)return;let t=d.transaction('k','readwrite').objectStore('k');for(let k of old)t.delete(k)})}catch(e){}},25000)}
const sigOf=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){let c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return (4294967296*(2097151&b)+(a>>>0)).toString(36)};
const partsSig=p=>sigOf(JSON.stringify(p,(k,v)=>typeof v==='string'&&v.length>1500?v.length+v.slice(0,90)+v.slice(v.length>>1,(v.length>>1)+90)+v.slice(-90):v));

/* ---------- picture bodies ---------- */
const hvSig=h=>sigOf(JSON.stringify([h.f,h.s,h.cr||0,h.j,h.who,h.l||0,h.fc||0,h.side||0,h.hr||0,h.a,h.fl||0,...(h.v9?[h.v9,h.rz||0]:[])]));
function hvSmooth(tri,nv){let nb=new Float32Array(nv*3),cnt=new Uint16Array(nv),gather=src=>{nb.fill(0);cnt.fill(0);for(let i=0;i<tri.length;i+=3)for(let e=0;e<3;e++){let a=tri[i+e],b=tri[i+(e+1)%3];nb[a*3]+=src[b*3];nb[a*3+1]+=src[b*3+1];nb[a*3+2]+=src[b*3+2];cnt[a]++}};
 return {ease:(P,w,k=null)=>{gather(P);for(let v=0;v<nv;v++)if(cnt[v]){let u=k?w*k[v]:w;for(let j=0;j<3;j++)P[v*3+j]+=u*(nb[v*3+j]/cnt[v]-P[v*3+j])}},
  normals:P=>{let n=new Float32Array(nv*3);for(let i=0;i<tri.length;i+=3){let a=tri[i]*3,b=tri[i+1]*3,c=tri[i+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(let v of [a,b,c]){n[v]+=x;n[v+1]+=y;n[v+2]+=z}}let unit=()=>{for(let v=0;v<nv;v++){let l=HY(n[v*3],n[v*3+1],n[v*3+2])||1;n[v*3]/=l;n[v*3+1]/=l;n[v*3+2]/=l}};unit();gather(n);for(let i=0;i<n.length;i++)n[i]+=nb[i]*.6;unit();return n}}}
/* the measurements of a body: joints, bones and muscles. The pictures behind them are only read again when somebody asks */
function hvGet(h){let M=hvMade.get(h.id);if(M)return M;M=hvLight(h)||hvFull(h);hvMade.set(h.id,M);if(hvMade.size>40)hvMade.delete(hvMade.keys().next().value);return M}
function hvLight(h){let k='hm:'+hvSig(h),K=kept.m.get(k);if(!K)return null;kept.m.delete(k);if(!K.J?.plan||!Array.isArray(K.B)||!Array.isArray(K.rest)||K.rest.length!==K.B.length||!K.fine?.X||!K.mus||!K.soft)return null;for(let x of K.fine.X)if(x.dir)x.dir=V(x.dir.x,x.dir.y,x.dir.z);
 let M={h,J:K.J,B:K.B,rest:K.rest,tw:K.tw,mus:K.mus,soft:K.soft,fine:K.fine,Wt:K.Wt,g:{}},full=null,F=()=>full??=hvFull(h);Object.defineProperty(M,'o',{get:()=>F().o});Object.defineProperty(M,'R',{get:()=>F().R});return M}
const eySig=h=>'ey:'+sigOf(h.img.length+h.img.slice(-160)+h.img.slice(h.img.length>>1,(h.img.length>>1)+160)+JSON.stringify([h.a,h.j?.neck]));
/* the finished shape goes to the shelf */
function hvKeep(h,res,r){try{{let M=hvMade.get(h.id);if(M&&M.fine&&M.mus&&M.soft&&!M.kept){M.kept=1;keptPut('hm:'+hvSig(h),copy2({J:M.J,B:M.B,rest:M.rest,tw:M.tw,mus:M.mus,soft:M.soft,fine:M.fine,Wt:M.o.Wt}))}}let g=r.g,at=k=>g.attributes[k].array,l=g.userData.lay;keptPut('hv:'+hvSig(h)+':'+res,{bb:r.bb.slice(),nv:l.P.length/3,P:l.P.slice(),N:at('normal').slice(),A:at('hvA').slice(),W:at('hvW').slice(),...(h.rz?{V:at('hvV').slice()}:{}),...(g.attributes.hvT?{T:at('hvT').slice()}:{}),SI:at('skinIndex').slice(),SW:at('skinWeight').slice(),I:g.index.array.slice(),mi:l.mi.slice(),mv:l.mv.slice(),fv:l.fv.slice()})}catch(e){}}
function hvThaw(M,h,res){let key='hv:'+hvSig(h)+':'+res,K=kept.m.get(key);if(!K)return null;kept.m.delete(key);let nv=K.nv;if(!(nv>0&&K.P?.length===nv*3&&K.N?.length===nv*3&&K.A?.length===nv*4&&K.W?.length===nv*3&&K.SI?.length===nv*4&&K.SW?.length===nv*4&&K.I?.length%3===0&&K.bb?.length===6))return null;
 hvFine(M);hvSoft(M);if(K.fv.length!==nv*hvSoft(M).length)return null;let g=new T.BufferGeometry,W=new Float32Array(nv*3),U=new Float32Array(nv*2),set=(n,d,c)=>g.setAttribute(n,new T.BufferAttribute(d,c)),A=K.A,p=M.J.pel;for(let k=0;k<nv;k++){for(let j=0;j<3;j++)W[k*3+j]=(K.P[k*3+j]-p[j])*HU;U[k*2]=A[k*4];U[k*2+1]=A[k*4+3]}
 set('position',W,3);set('normal',K.N,3);set('uv',U,2);set('hvA',A,4);set('hvW',K.W,3);set('hvV',K.V?.length===nv?K.V:Float32Array.from({length:nv},(_,i)=>A[i*4+3]),1);if(K.T?.length===nv*3)set('hvT',K.T,3);set('skinIndex',K.SI,4);set('skinWeight',K.SW,4);g.setIndex(new T.BufferAttribute(K.I,1));g.computeBoundingSphere();g.boundingSphere.radius*=1.6;let s=null,sm=()=>s??=hvSmooth(K.I,nv);g.userData={keep:true,tri:K.I,lay:{mi:K.mi,mv:K.mv,fv:K.fv,P:K.P,ease:(...a)=>sm().ease(...a),normals:q=>sm().normals(q)}};return {g,bb:K.bb}}
/* how fine a picture body is. The hero looks the same at home and in a fight, so it is only made once */
const hvFineness=lod=>{let q=cfg().quality;return thumbing&&lod<50?64:ed&&!thumbing||lod>28?[84,104,120][q]:[64,84,96][q]};
const copy2=o=>{try{return structuredClone(o)}catch(e){return copy(o)}};
const hullKeys=(p,lod=38)=>(p||[]).filter(d=>d.hv).flatMap(d=>{let q=hvSig(d.hv);return hvMade.get(d.hv.id)?.g[hvFineness(lod)]?[]:['hv:'+q+':'+hvFineness(lod),'hm:'+q,...(d.hv.img?[eySig(d.hv)]:[])]});
/* pictures that have to be there before a character may be seen */
const picsOf=p=>[...new Set((p||[]).flatMap(d=>[d.hv?.img,d.img,d.ib]).filter(Boolean))];
async function picsIn(l,ms=2600){let w=l.map(s=>picOf(s)).filter(p=>p&&!p.ok);if(w.length)await Promise.race([Promise.all(w.map(p=>p.decode?.().catch(()=>{}))),nap(ms)]);if(w.length)await nap(0)}

/* ---------- bodies of foes: worked out in small slices, once per device ---------- */
let clayNote=null;const clayStub=()=>shapeOf['0stub']??=(()=>{let g=new T.BoxGeometry(.1,.1,.1),n=g.attributes.position.count;g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(1),3));g.setAttribute('wk',new T.BufferAttribute(new Float32Array(n),1));g.userData={keep:true,clay:1};return g})();
function clayPack(g){let a=k=>g.attributes[k].array;return {P:Float32Array.from(a('position')),N:a('normal').slice(),C:a('color').slice(),W:Uint8Array.from(a('wk')),I:g.index.array.slice()}}
function clayOpen(id){let K=kept.m.get('cl:'+id);if(!K)return null;kept.m.delete('cl:'+id);let n=K.P?.length/3;if(!(n>0&&K.N.length===n*3&&K.C.length===n*3&&K.W.length===n&&K.I.length%3===0))return null;let g=new T.BufferGeometry,set=(k,d,c)=>g.setAttribute(k,new T.BufferAttribute(d,c));set('position',K.P,3);set('normal',K.N,3);set('color',K.C,3);set('wk',Float32Array.from(K.W),1);g.setIndex(new T.BufferAttribute(K.I,1));g.userData={keep:true,clay:1};return g}
function clay(key,list,o={}){let id='m'+cfg().quality+':'+key,g=shapeOf[id];if(g)return g;if(clayNote){clayNote.set(id,[list,o]);return clayStub()}if(g=clayOpen(id))return shapeOf[id]=g;let it=clayRun(list,o),r;do r=it.next();while(!r.done);keptPut('cl:'+id,clayPack(r.value));return shapeOf[id]=r.value}
/* everything the foes of one region are made of */
/* first a dry run that only notes which shapes are needed, then the shapes, then every body once for real so its fused form is ready too */
function* clayJob(fns){let l=new Map,was=clayNote;for(let fn of fns){clayNote=l;try{fn()}catch(e){}finally{clayNote=was}yield}let q=[...l].filter(([id])=>!shapeOf[id]),got=0;if(q.length){keptRead(q.map(([id])=>'cl:'+id)).then(()=>got=1);let t=performance.now();while(!got&&performance.now()-t<1500)yield 1;
 for(let [id,[list,o]] of q){if(shapeOf[id])continue;let g=clayOpen(id);if(!g){let it=clayRun(list,o),r;while(!(r=it.next()).done)yield;if(shapeOf[id])continue;g=r.value;keptPut('cl:'+id,clayPack(g))}shapeOf[id]=g;yield}}for(let fn of fns){try{fn()}catch(e){}yield}}
const foesOfPlace=(i,big)=>{let g=()=>grp(null),l=[];for(let t=0;t<5;t++)l.push(()=>foeArt(g(),t,false,i));for(let k of [...crittersOf(i),...new Set(crewWay[i])])l.push(()=>critterArt(g(),k,i));if(!big)return l;l.push(()=>guardArt(g(),champs[i],false,i));for(let j of [2,5]){let s=getStage(i*6+j);if(s.boss)l.push(()=>guardArt(g(),guardOf(s),miniGuard(s),i))}return l};
const foesDone=new Set;
function wantFoes(i){if(!(i>=0&&i<10)||foesDone.has(i+'/'+cfg().quality))return;foesDone.add(i+'/'+cfg().quality);idleQ.unshift(clayJob(foesOfPlace(i,1)))}

/* ---------- spare time: only what fits between two frames ---------- */
const idleQ=[];let idleNow=null;
let idleAt=0;function idleWork(t0){let gap=min(400,t0-idleAt);idleAt=t0;if(run&&!paused&&!trip||pointers.size||stroke||gesture)return;let used=performance.now()-t0,room=paused||trip?10:clamp(max(8.5,gap*.36)-used,1.6,gap>90?16:4.5);let end=performance.now()+room;try{do{idleNow??=idleQ.shift();if(!idleNow)return;let r=idleNow.next();if(r.done)idleNow=null;else if(r.value)return}while(performance.now()<end)}catch(e){console.warn('idle',e);idleNow=null}}
/* finish the work that a place needs right now, a few frames long at a time */
async function rush(job,ms){let end=performance.now()+ms;try{for(;;){let t=performance.now()+22,r;do{r=job.next();if(r.done)return;if(r.value)break}while(performance.now()<t);if(performance.now()>end)return;await nap(0)}}catch(e){console.warn('rush',e)}}
/* the order of things after the first screen is up */
function settleIn(){if(settleIn.on)return;settleIn.on=1;let i=Math.floor(nextStage()/6);wantFoes(i);idleQ.unshift(faceJob(),(function*(){let t=clock+1.5;while(clock<t)yield 1;keepEarlier()})());for(let j=0;j<10;j++)idleQ.push((function*(){let k=(i+1+j)%10,t=clock+2;while(clock<t)yield 1;if(!foesDone.has(k+'/'+cfg().quality)){foesDone.add(k+'/'+cfg().quality);yield* clayJob(foesOfPlace(k,1))}})())}

/* ---------- saving never interrupts a fight: it waits for a quiet moment ---------- */
let saveDue=0;
function saveLater(){if(quickTrips||!run||paused||trip||document.hidden||run.ending)return false;saveDue||=performance.now();return true}
function saveQuiet(){if(!saveDue)return;let t=performance.now()-saveDue,r=run;if(r&&!paused&&!trip&&t<15000&&(t<1200||moodNow()>0||p0busy(r)))return;saveDue=0;save(false)}
const p0busy=r=>r.dash||r.windup||r.act||r.team||r.sgn||r.fsh||(r.p.jy||0)>.05;
for(let k of ['pagehide','beforeunload'])window.addEventListener(k,()=>{if(saveDue){saveDue=0;save(false)}});

/* ---------- the graphics chip ---------- */
const progs=new Set;let progList=null;
/* a finished program is never thrown away, so no place has to wait for it twice */
function holdPrograms(){let l=renderer?.info.programs;if(!l)return;if(progList!==l){progList=l;progs.clear();stages.clear()}if(l.length===progs.size)return;keepStages();for(let p of l)if(!progs.has(p)){progs.add(p);p.usedTimes++}}
/* the chip also forgets hand-written programs when the last thing wearing one is gone. A spare of each stays behind */
const stages=new Map;
function keepStages(){if(!sc||!cam)return;let add=[];sc.traverse(o=>{let l=o.material;if(!l)return;for(let m of Array.isArray(l)?l:[l]){if(!m.isShaderMaterial||m.userData.keep)continue;let f=stages.get(m.vertexShader);if(!f)stages.set(m.vertexShader,f=new Set);if(f.has(m.fragmentShader))continue;f.add(m.fragmentShader);try{let k=m.clone();k.userData={keep:true};add.push(o.isInstancedMesh?new T.InstancedMesh(o.geometry,k,1):o.isPoints?new T.Points(o.geometry,k):new T.Mesh(o.geometry,k))}catch(e){}}});
 if(add.length){let s=new T.Scene,t=renderer.getRenderTarget();s.add(...add);try{renderer.setRenderTarget(null);renderer.compile(s,cam,sc)}catch(e){console.warn('stages',e)}finally{renderer.setRenderTarget(t)}}}
/* ask for everything the next picture needs, without waiting for it */
function sendPrograms(){if(!sc||!cam)return;let back=renderer.getRenderTarget();try{if(run)vfHost();if(lensTier()&&!LN.sent){LN.sent=1;lnMake();let s=new T.Scene,z=new T.Scene,x=new T.Scene,g=new T.PlaneGeometry(1,1),rt=new T.WebGLRenderTarget(4,4);for(let k of ['aux','soft','half','down','up','blur4'])s.add(new T.Mesh(g,LN[k]));let px=artTexture(canvas(2,2));for(let bl of [T.AdditiveBlending,T.NormalBlending]){let m=new T.MeshBasicMaterial({map:px,transparent:true,depthWrite:false,blending:bl});m.userData.keep=true;x.add(new T.Mesh(g,m))}z.add(new T.Mesh(g,LN.main));renderer.setRenderTarget(rt);renderer.compile(s,cam);renderer.setRenderTarget(null);renderer.compile(z,cam);renderer.compile(x,cam,sc);rt.dispose();g.dispose()}
  renderer.setRenderTarget(null);renderer.compile(sc,cam)}catch(e){console.warn('programs',e)}finally{renderer.setRenderTarget(back)}}
async function linked(ms=9000){let t=performance.now();for(;;){let n=0;for(let p of renderer.info.programs||[])if(!p.isReady())n++;if(!n||performance.now()-t>ms){holdPrograms();return n}await nap(8)}}
async function warmed(){sendPrograms();await linked()}
/* wait until the picture has really been drawn a few times. A slow machine gets away with one */
async function seen(n=3,ms=700){let f=tick,t=performance.now();while(tick<f+n&&(tick===f?performance.now()-t<6000:performance.now()-t<ms))await beat()}

/* ---------- the first seconds ---------- */
async function boot(){let B=window.BOOT;if(quickTrips||!B){B?.gone();return startTitle()}
 let t0=performance.now(),k=1;try{k=clamp((+localStorage.getItem('BornOfTheLineBoot')||1500)/1500,.35,6)}catch(e){}
 await beat();B.to(.34,520*k);let saved=needsLarge?readLarge():null;keptOpen();await beat();
 if(!init())return;await saved;await readKept();mendSave();fillSettings();healTeam();holdOn();if(preventOverwrite)localFailure();
 let h=hero(),pal=h&&buddyOf(),cast=[h,pal].filter(Boolean);B.to(.52,600*k);let pics=picsIn(cast.flatMap(q=>picsOf(q.parts)));await keptRead(cast.flatMap(q=>hullKeys(q.parts)));await beat();
 noiseSheet();await beat();await pics;B.to(.82,900*k);await beat();
 trip={hold:1,o:{},boot:1};cover();requestAnimationFrame(render);await beat();B.to(.93,1500*k);await beat();await beat();let t1=performance.now();await warmed();trip.hold=0;trip.still=1;
 await seen(3);
 let ms=performance.now()-t0;try{localStorage.setItem('BornOfTheLineBoot',round(ms))}catch(e){}
 B.to(1,max(260,min(520,900-ms)));await nap(max(260,min(520,900-ms)));
 let m=ui.querySelector('.lockup .mark')?.getBoundingClientRect();ui.querySelector('.lockup')?.classList.add('go');trip=null;world.t0=clock;document.querySelector('meta[name=theme-color]')?.setAttribute('content','#132d43');
 await B.open(m);brokenSave();setTimeout(settleIn,500)}
/* the drawing that waits on the first page: the character just as the title screen will show it */
const FACEKEY='BornOfTheLineFace';
function* faceJob(){let h=hero();if(!h||quickTrips)return;let sig=partsSig(h.parts)+(buddyOf()?1:0);try{if(JSON.parse(localStorage.getItem(FACEKEY)||'0')?.k===sig)return}catch(e){}
 let t=clock+.8;while(clock<t||mode!=='title'&&mode!=='home'||trip)yield 1;if(picsOf(h.parts).some(s=>!picOf(s).ok))return;yield 1;let o=faceTake(h);if(!o)return;yield 1;
 let {S,c,sz}=o,D=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,S,S).data,a=S,b=S,e=-1,f=-1;for(let y=0;y<S;y+=2)for(let x=0;x<S;x+=2)if(D[(y*S+x)*4+3]>20){a=min(a,x);e=max(e,x);b=min(b,y);f=max(f,y)}if(e<0)return;yield 1;
 a=max(0,a-4);b=max(0,b-4);e=min(S-1,e+5);f=min(S-1,f+5);let w=e-a,q=f-b,k=min(1,420/q),z=canvas(max(1,round(w*k)),max(1,round(q*k))),g=z.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,a,b,w,q,0,0,z.width,z.height);let px=sz/S,done=0;
 z.toBlob(async v=>{try{let r=new FileReader;r.onload=()=>{if(r.result.length<170000)try{localStorage.setItem(FACEKEY,JSON.stringify({k:sig,i:r.result,w:+(w*px).toFixed(3),h:+(q*px).toFixed(3),x:+(((a+e)/2-S/2)*px).toFixed(3),y:+((f-S)*px+.08).toFixed(3),duo:buddyOf()?1:0}))}catch(x){}};r.readAsDataURL(v)}catch(x){}},'image/webp',.86)}
function faceTake(h){let S=min(512,floorEven(min(cv.width,cv.height)*.94)),scn=new T.Scene;try{let m=buildModel(h.parts,scn,2.2,52),d=m.dims.sz,k=min(2.15/d.y,2.75/(HY(d.x,d.z)*.84));m.root.scale.setScalar(k);animateModel(m,1.2,0,0);m.root.rotation.y=-.3;let hi=d.y*k,wd=max(d.x,d.z)*k*1.35+.2,sz=max(hi*1.16,wd),c=new T.PerspectiveCamera(30,1,.3,60),far=9.8;c.fov=2*Math.atan(sz/2/far)*180/PI;c.position.set(0,sz*.5-.08,far);c.lookAt(0,sz*.5-.08,0);c.updateProjectionMatrix();c.updateMatrixWorld();
  edgeMat.uniforms.wh.value.set(S/dpr,S/dpr);edgeMat.uniforms.thick.value=1.2;renderer.setRenderTarget(null);renderer.setViewport(0,0,S/dpr,S/dpr);renderer.setScissor(0,0,S/dpr,S/dpr);renderer.setScissorTest(true);renderer.clear();renderer.render(scn,c);let o=canvas(S,S);o.getContext('2d',{willReadFrequently:true}).drawImage(cv,0,cv.height-S,S,S,0,0,S,S);return {S,c:o,sz}}
 catch(e){console.warn('face',e);return null}finally{dispose(scn);renderer.setScissorTest(false);renderer.setViewport(0,0,W,H)}}
const faceOld=()=>{try{localStorage.removeItem(FACEKEY)}catch(e){}idleQ.push(faceJob())};
/* one picture of every region, painted by the game itself */
const postcards=["data:image/webp;base64,{{postcard-01.webp}}", "data:image/webp;base64,{{postcard-02.webp}}", "data:image/webp;base64,{{postcard-03.webp}}", "data:image/webp;base64,{{postcard-04.webp}}", "data:image/webp;base64,{{postcard-05.webp}}", "data:image/webp;base64,{{postcard-06.webp}}", "data:image/webp;base64,{{postcard-07.webp}}", "data:image/webp;base64,{{postcard-08.webp}}", "data:image/webp;base64,{{postcard-09.webp}}", "data:image/webp;base64,{{postcard-10.webp}}"];
