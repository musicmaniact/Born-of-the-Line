/* ================================================================
   FEEL · warnings you can read, entrances, defeats, and arrows for
   what is about to hit you from outside the picture
   ================================================================ */
const zoneGeo=new T.PlaneGeometry(1,1);zoneGeo.userData.keep=true;
function zoneOn(g,v,get){let len=v.len||0,R=v.rad||0;for(let c of g.children)if(c.isMesh)c.visible=false;let m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uF:{value:0},uT:{value:0},uA:{value:0},uK:zoneK,uZ:{value:new T.Vector4(len||R,len?v.w||1.2:v.hole||0,len?1:0,0)}},vertexShader:`uniform vec4 uZ;varying vec2 vP;void main(){vec2 q=uZ.z>.5?vec2(position.x*(uZ.y+.1),(position.y+.5)*uZ.x):position.xy*(uZ.x*2.+.1);vP=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(q.x,0.,q.y,1.);}`,
 fragmentShader:`uniform float uF,uT,uA,uK;uniform vec4 uZ;varying vec2 vP;void main(){float a=0.,d,u,st;vec3 c=vec3(1.,.16,.10);
 if(uZ.z<.5){float r=length(vP);if(r>uZ.x||r<uZ.y)discard;d=min(uZ.x-r,uZ.y>0.?r-uZ.y:9.);u=(r-uZ.y)/(uZ.x-uZ.y);st=step(.5,fract((vP.x+vP.y)*.95+uT*.22));}
 else{float x=abs(vP.x),w=uZ.y*.5;if(x>w||vP.y<0.||vP.y>uZ.x)discard;d=min(w-x,min(vP.y,uZ.x-vP.y));u=vP.y/uZ.x;st=step(.5,fract(vP.y*.62+x*.62/max(.6,w)-uT*1.5));}
 float L=uZ.z>.5?uZ.x:uZ.x-uZ.y,on=step(u,uF),fr=(1.-smoothstep(.0,.13,abs(u-uF)*L))*step(.03,uF)*step(uF,.985);
 a=.13+.17*on+(.05+.12*on)*st+.12*(1.-smoothstep(0.,.45,d));float e=1.-smoothstep(.05,.085,d);a=max(a,e*.95);a=max(a,fr*.9);
 float hot=smoothstep(.80,1.,uF);c=mix(c,vec3(1.,.52,.18),on*.35);c=mix(c,vec3(1.,.93,.72),max(fr*.75,hot*(.30+.35*on)));a=mix(a,min(1.,a*1.35),hot);if(uK>.5){float b=step(.5,st);c=mix(vec3(.02,.03,.08),vec3(1.,.97,.35),b);a=max(on*.78,.34+.2*b);if(e>.5){c=vec3(1.);a=1.;}if(fr>.4){c=vec3(1.);a=1.;}}gl_FragColor=vec4(c,a*uA);}`});
 let o=new T.Mesh(zoneGeo,m);o.frustumCulled=false;o.raycast=()=>{};o.renderOrder=3;o.position.y=.015;g.add(o);(run.zones??=[]).push({g,m,get,t:0});return o}
function zoneRun(dt){let r=run;if(!r.zones?.length)return;r.zones=r.zones.filter(z=>{if(!z.g.parent)return false;z.t+=dt;let u=z.m.uniforms;u.uF.value=clamp(z.get(),0,1);u.uT.value=r.time;u.uA.value=min(1,z.t*9);return true})}

/* ---------- entrances ---------- */
function bornUp(o,wait=0,big=0){if(!o)return;o.born={t:-wait,big};o.g.scale.setScalar(.001);if(o.bar)o.bar.style.opacity=0}
function bornRun(o,dt){let q=o.born,T0=q.big?.75:.5;if(q.t<0&&q.t+dt>=0){vfRing(o.x,o.z,q.big?3.4:1.6,VE[6]||VE[0],.5);vfDust(q.big?12:5,o.x,o.z,q.big?1.6:.8);sfx(q.big?'boom':'click',o.x);burst(o.x,o.z,'#22344c',q.big?3:1.4,.4)}q.t+=dt;let u=clamp(q.t/T0,0,1),e=u<1?1+2.4*Math.pow(u-1,3)+1.4*Math.pow(u-1,2):1,w=u*(1-u)*1.1;o.g.scale.set(max(.001,e*(1-w*.5)),max(.001,e*(1+w)),max(.001,e*(1-w*.5)));o.g.position.set(o.x,.04,o.z);o.yaw=az(o,foeAim(o));o.g.rotation.y=o.yaw;o.hit=q.t>0?.2:0;livePose(o,run.time+o.seed,0,-.8*(1-u),0);o.hit=0;if(u>=1){o.g.scale.setScalar(1);o.born=null;if(o.bar)o.bar.style.opacity='';o.cd=max(o.cd,.55)}return true}

/* ---------- defeats: knocked away, then back into colour ---------- */
/* ---------- what is coming from outside the picture ---------- */
function edgeRun(){let r=run,E=edgeRun.E??=[],n=0;if(!r.ending&&!r.tour&&!r.giant)for(let o of r.enemies){if(n>2)break;if(o.prop||o.limb||o.hp<=0||!(o.wait>0||o.mvs&&o.mvs.t<.7||o.mvn&&o.mvn.t<.7))continue;let v=screen(V(o.x,.9,o.z));if(v.x>8&&v.x<W-8&&v.y>8&&v.y<H-8)continue;let cx=W/2,cy=H/2,dx=v.x-cx,dy=v.y-cy,k=min((W/2-34)/max(1,abs(dx)),(H/2-34)/max(1,abs(dy))),e=E[n]??=(()=>{let d=document.createElement('div');d.className='edgeA';d.innerHTML='<i></i>';return d})();if(!e.isConnected)fx.append(e);e.style.transform=`translate(${cx+dx*k}px,${cy+dy*k}px) rotate(${Math.atan2(dy,dx)}rad)`;e.style.opacity=.55+.45*abs(sin(r.time*11));n++}for(let i=n;i<E.length;i++)E[i].style.opacity=0}
/* builds what this place will need while the page is still turning, so nothing hitches mid-fight */
function warmFoes(){let r=run,t=r.stage.trek;let g=grp(sc,0,-6,0);zoneOn(g,{rad:.02},()=>0);if(!t||t.kind!=='last')return;let i=r.stage.i;guardArt(grp(null),champs[i],false,i);for(let k of new Set([1,2,3].flatMap(w=>crewPick(r.id,3,w)).concat(crewWay[i][0])))critterArt(grp(null),k,i)}
