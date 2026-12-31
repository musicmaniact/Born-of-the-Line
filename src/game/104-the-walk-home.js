/* ================================================================
   THE WALK HOME · ten real places, one page of the book each. You and
   your friend come through every gate, and everyone you ever drew
   walks along. Whoever was freed there stands by the road
   ================================================================ */
const ROLLT=7.6,roadX=z=>sin(z*.236+WU.uRd.value.x)*1.39,rollGuard=['copper','bramble','diver','kite','king','foreman','fold','folio'];
function roll(){let L=rollCast();rollPage(0,{D:db.line||{},L,n:L.length})}
const rollUI=()=>{ui.innerHTML=`<div id="finPad"></div><div id="rollBox" class="rollBox"></div><div id="rollNames"></div><div class="rollHint">Hold to go faster</div>${btn('rollSkip','Skip','','btn smallbtn finSkip')}`;finPad()};
function rollPage(i,S){let h=hero();if(!h)return sanctuary();if(i>9)return rollLast(S);
 scene('finale');paperHide.value=0;for(let v of inkWave.value)v.set(0,0,0,0);field({...getStage(i*6+2),noLand:1,boss:false,trek:null,type:0,W:11.5,L:15});hourSet([0,1,0,1,0,2,0,0,0,1][i]);
 set(cam,{fov:30,near:.2,far:240});let P=lineFriend(S.D),z0=-14.2,f=fin={roll:1,pg:i,t:0,rt:0,S,D:S.D,h,bits:[],cast:[],song:'curtain',k:1,z:z0,folk:[]};
 f.hero=actor(h.parts,0,z0,heroSize(h)*.9,0);f.friend=actor(P,0,z0,dimensions(P).total*.84,0);
 f.mates=S.L.filter((q,k)=>Math.floor(k*10/max(10,S.n))===i).slice(0,3).map((q,k)=>({a:actor(q.p,0,z0-3,1.42*Math.sqrt(bodySize(q.p)),0),q,ox:[-2.45,2.55,.1][k],oz:[-.7,-.9,-3.2][k]}));
 let folk=(o,x,z,s)=>{let g=grp(sc,x,.02,z),e={g,x,z,hp:1,max:1,cd:9,wait:0,stun:0,hurt:0,hit:0,up:0,seed:z*1.7+9,alert:true,happy:1,scale:s,yaw:0,...o};shadow(g,.52*s,.7);e.art=o.gk?guardArt(g,o.gk,false,i):critterArt(g,o.cr,i);e.art.g.scale.setScalar(s);f.folk.push(e)};
 /* nobody stands where the camera goes: it rides ahead of you, a little to the left of the road */
 if(rollGuard[i])folk({gk:rollGuard[i]},roadX(W<H?-10:-7)+(W<H?3:3.5),W<H?-10:-7,1.35);crittersOf(i).forEach((cr,k)=>folk({cr},roadX([-10.8,-3.6][k])+(W<H?[-2.7,-3.6]:[-4.1,-6.3])[k],[-10.8,-3.6][k],critters[cr].sc));
 if(i<9)wantFoes(i+1);rollUI();rollText(i===0?-1:i);f.seg=i===0?-1:i;rollFrame(0)}
/* the page after the last one: everything you made, all together */
function rollLast(S){let f=finBase(true),h=f.h,P=lineFriend(S.D),X=W<H?[[-1.5,-1.3],[1.5,-1.3],[0,-1.7],[-1.15,-3.1],[1.15,-3.1],[0,-4],[-1.7,-4.7],[1.7,-4.7],[0,-5.8]]:[[-2.2,.1],[2.2,.1],[-3.3,-.5],[3.3,-.5],[-1.35,-1.25],[1.35,-1.25],[-2.7,-1.7],[2.7,-1.7],[0,-1.9]];Object.assign(f,{roll:1,last:1,pg:10,rt:0,k:1,S,D:S.D,song:'curtain',folk:[],mates:[]});
 f.hero=actor(h.parts,-.85,.75,heroSize(h),.16);f.friend=actor(P,.95,.75,dimensions(P).total*.92,-.16);f.cast=S.L.slice(0,9).map((q,i)=>actor(q.p,X[i][0],X[i][1],1.4*Math.sqrt(bodySize(q.p)),-X[i][0]*.08));for(let a of [f.hero,f.friend,...f.cast])a.m.dance=true;rollUI();rollText(10);f.seg=10;rollFrame(0)}
function rollFrame(dt){let f=fin,T0=f.last?9.5:ROLLT+(f.pg===0?2.6:0),port=W<H;f.k=mix(f.k||1,f.fast?3.2:1,1-Math.exp(-dt*7));let d=dt*f.k;f.rt+=d;let t=f.rt,u=min(1,t/T0),D=f.last?(port?15.5:9.6+.42*f.cast.length):port?15.5:9.6,vh=2*D*Math.tan(PI/12),half=vh*W/H/2,sx=port?0:half*.30,x,a,ly;
 if(f.last){for(let q of [f.hero,f.friend,...f.cast]){q.m.root.position.set(q.x,0,q.z);q.s.position.set(q.x,.03,q.z);animateModel(q.m,t+q.x,0,0)}x=0;a=.05*sin(t*.4);ly=port?2.3:1.22;f.z=0}
 else{wind(t,d);if(f.pg===0&&f.seg<0&&t>2.6){f.seg=0;rollText(0)}let z1=port?-1.7:2.8;f.z=mix(-14.2,z1,u);
  let mv=(q,ox,oz,run)=>{let z=f.z+(port&&oz<-.5?oz-1.7:oz),X=roadX(z)+ox*(port?abs(ox)>2?.66:.92:1);q.x=X;q.z=z;q.m.walk+=d*7.2;q.m.root.rotation.y=Math.atan2(roadX(z+.4)-roadX(z-.4),.8);q.m.root.position.set(X,0,z);q.s.position.set(X,.03,z);animateModel(q.m,t,run)};
  mv(f.hero,-.82,0,.62);mv(f.friend,.92,-.15,.62);
  for(let q of f.mates){mv(q.a,q.ox,q.oz,.66);if(!q.el){q.el=document.createElement('div');q.el.className='rollName';q.el.innerHTML=`<b>${esc(q.q.n)}</b>${esc(q.q.s)}`;$('rollNames').append(q.el)}}
  for(let e of f.folk){let k=(t*.42+e.seed)%1,dx=roadX(f.z)-e.x,dz=f.z-e.z;e.up=k<.22?.34*abs(sin(k/.22*TAU)):0;e.yaw=Math.atan2(dx,dz);e.g.rotation.y=e.yaw;try{livePose(e,t+e.seed,0,0,0)}catch(x){}}
  x=roadX(f.z);x=f.cx=mix(f.cx??x,x,1-Math.exp(-d*2.4));a=mix(-.20,.15,u*u*(3-2*u))*(port?.4:1);ly=port?1.25:1.34}
 cam.position.set(x-sx+sin(a)*D,f.last?port?6.2:2.65:port?4.5:2.15,f.z+cos(a)*D);cam.lookAt(x-sx,ly,f.z);cam.updateProjectionMatrix();cam.updateMatrixWorld();f.cv=[x,0,0];f.cz=f.z-1.1;
 for(let q of f.mates||[]){let s=screen(V(q.a.x,q.a.m.dims.sz.y*q.a.m.root.scale.y+.14,q.a.z));q.el.style.transform=`translate(${clamp(s.x,64,W-64).toFixed(1)}px,${s.y.toFixed(1)}px) translate(-50%,-100%)`;q.el.style.opacity=clamp((t-1.1)*2.4,0,1)*clamp((T0-t)*2.4,0,1)}
 if(u>=1&&!f.over){f.over=1;let n=f.pg+1,S=f.S;f.last?turnPage(signPage):travel(()=>rollPage(n,S),{foes:n<10?n:null})}}
