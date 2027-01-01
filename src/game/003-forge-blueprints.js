/* ================================================================
   THE FORGE · blueprints, limb growing, smart placement
   ================================================================ */
const FR=()=>V(0,0,1),UPV=()=>V(0,1,0);
function aimQ(dir,zh=FR()){let y=dir.clone().normalize(),z=zh.clone().addScaledVector(y,-zh.dot(y));if(z.lengthSq()<.02){z=(abs(y.y)>.7?V(0,0,1):V(0,1,0));z.addScaledVector(y,-z.dot(y))}z.normalize();let x=V().crossVectors(y,z);return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))}
function faceQ(n,yh=UPV()){let z=n.clone().normalize(),y=yh.clone().addScaledVector(z,-yh.dot(z));if(y.lengthSq()<.02){y=V(0,0,z.y>0?-1:1);y.addScaledVector(z,-y.dot(z))}y.normalize();return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(y,z),y,z))}
const kindRole={pelvis:'Body',belly:'Body',chest:'Body',neck:'Body',head:'Head',uparm:'Arm',forearm:'Arm',thigh:'Leg',shin:'Leg',shank:'Leg',seg:'Tail',ext:'Hand'};
function boneOf(k,par,z,at,dir,o={}){
 let q=aimQ(V(...dir),o.zh?V(...o.zh):FR()),r=par?Q(...par.q).invert().multiply(q):q,d=newPart(o.type||kindRole[k],k==='ext'?kitOutline(o.kit):boneOutline(z[0],z[1]),[0,0,0],z[2]/2,o.col||'#e0a070',par,[0,0,0],q.toArray(),k==='ext'?KIT:FLESH);
 d.rg={k,z,at:[...at],r:r.toArray(),s:[1,1,1],...(o.rg||{})};if(o.kit)d.kit=o.kit;if(o.mat)d.mat=o.mat;if(o.ts&&k!=='ext'){d.rg.ts=o.ts;if(o.ts===3)d.tc=d.col}return d}
function extSize(kit,u){let h=kitTemplate(kit).h;return [h.x*2*u,h.y*2*u,h.z*2*u]}
function pairParts(parts,list){let map=new Map;for(let d of list){let par=map.get(d.parent)||d.parent,r=copy(d);r.id=uid();r.parent=par;r.flip=!d.flip;r.rg=mirrorRig(d.rg);map.set(d.id,r.id);connectParts(d,r,{i:0,c:0,root:''});parts.push(r)}return map}
function sortParts(a){let out=[],left=a.slice(),ids=new Set;while(left.length){let j=left.findIndex(d=>!d.parent||ids.has(d.parent));if(j<0){j=0;left[0].parent=null}let d=left.splice(j,1)[0];ids.add(d.id);out.push(d)}a.length=0;a.push(...out);return a}

/* ----- limbs that can sprout from anything: returns the new chain (one side) ----- */
const growths={
 arm:{n:'Arm',pair:1,on:'chest',at:[.46,.27,-.02],make:(p,u,s,o)=>{let a=boneOf('uparm',p,[.31*u,.66*u,.33*u],s,[.2,-1,0],o),b=boneOf('forearm',a,[.27*u,.6*u,.28*u],[0,.49,0],[.1,-1,.12],o),c=boneOf('ext',b,extSize(o.hand||'hand',u*.92),[0,.46,0],[.08,-1,.16],{...o,kit:o.hand||'hand',type:'Hand',rg:{u:u*.92}});return [a,b,c]}},
 leg:{n:'Leg',pair:1,on:'pelvis',at:[.26,-.18,0],make:(p,u,s,o)=>{let a=boneOf('thigh',p,[.42*u,.88*u,.46*u],s,[.05,-1,.04],{...o,rg:{gi:o.gi||0,fr:o.fr}}),b=boneOf('shin',a,[.33*u,.86*u,.37*u],[0,.49,0],[.02,-1,-.05],{...o,rg:{gi:o.gi||0,fr:o.fr}}),c=boneOf('ext',b,extSize(o.foot||'foot',u*1.02),[0,.47,0],[0,-1,0],{...o,kit:o.foot||'foot',type:'Foot',rg:{gi:o.gi||0,u:u*1.02}});return [a,b,c]}},
 beastLeg:{n:'Beast leg',pair:1,on:'pelvis',at:[.32,-.05,.05],make:(p,u,s,o)=>{let g={gi:o.gi||0,fr:o.fr},f=o.fr,a=boneOf('thigh',p,[(f?.32:.4)*u,.62*u,(f?.36:.5)*u],s,[.04,-1,f?-.16:.3],{...o,rg:g}),b=boneOf('shin',a,[.25*u,.56*u,.28*u],[0,.48,0],[0,-1,f?.2:-.62],{...o,rg:g}),c=boneOf('shank',b,[.18*u,.38*u,.2*u],[0,.48,0],[0,-1,f?0:.2],{...o,rg:g}),e=boneOf('ext',c,extSize(o.foot||'paw',u*.86),[0,.45,0],[0,-1,0],{...o,kit:o.foot||'paw',type:'Foot',rg:{...g,u:u*.86}});return [a,b,c,e]}},
 bugLeg:{n:'Insect leg',pair:1,on:'pelvis',at:[.42,0,0],make:(p,u,s,o)=>{let g={gi:o.gi||0,lat:1},z=(o.yaw||0),a=boneOf('thigh',p,[.17*u,.78*u,.17*u],s,[1,.75,z],{...o,rg:g}),b=boneOf('shin',a,[.13*u,1.05*u,.13*u],[0,.48,0],[.62,-1,z*.7],{...o,rg:g}),c=boneOf('ext',b,extSize('stubLeg',u*.62),[0,.44,0],[.1,-1,0],{...o,kit:o.foot||'stubLeg',type:'Foot',rg:{...g,u:u*.62}});return [a,b,c]}},
 tentacle:{n:'Tentacle',pair:1,on:'pelvis',at:[.3,-.2,.1],make:(p,u,s,o)=>{let out=[],par=p,at=s,n=5,yaw=o.yaw??.9;for(let i=0;i<n;i++){let t=i/n,w=mix(.3,.08,t)*u,a=1.35-t*.8,d=[sin(yaw)*sin(a),-cos(a)+(i>2?.1*i:0)-.2,cos(yaw)*sin(a)],b=boneOf('seg',par,[w,.42*u,w],at,d,{...o,type:'Tentacle',rg:{t:[1,.82],si:i}});out.push(b);par=b;at=[0,.46,0]}return out}},
 tail:{n:'Tail',on:'pelvis',at:[0,-.12,-.32],make:(p,u,s,o)=>{let out=[],par=p,at=s,n=o.n||6,w0=o.w||.36;for(let i=0;i<n;i++){let t=i/n,w=mix(w0,.09,Math.pow(t,.8))*u,b=boneOf('seg',par,[w,(o.l||.42)*u,w],at,[0,o.up??(-.3+t*1.05),-1],{...o,type:'Tail',rg:{t:[1,.8],si:i}});out.push(b);par=b;at=[0,.46,0]}return out}},
 head:{n:'Neck & head',on:'chest',at:[0,.46,-.04],make:(p,u,s,o)=>{let out=[],par=p,at=s,n=o.n||1,l=(o.l||.24)*u,z=o.lean??.08;for(let i=0;i<n;i++){let w=(o.w||.3)*u*mix(1.12,.92,i/max(1,n)),b=boneOf('neck',par,[w,l,w],at,[o.side||0,1,z+(n>1?.55*(1-i/n):0)],{...o,rg:{si:i,bi:1}});out.push(b);par=b;at=[0,.44,0]}let hz=(o.hz||[.62,.76,.68]).map(v=>v*u);out.push(boneOf('head',par,hz,[0,.28,.08],[(o.side||0)*.3,1,.02],{...o,rg:{f:{...(o.f||{})},bi:1}}));return out}}
};
function growLimb(parts,kind,parent,at,o={}){let g=growths[kind],u=o.u||1,chain=g.make(parent,u,at,o);chain[0].rg.gk=kind;if(!('pair' in o?o.pair:g.pair)){parts.push(...chain);return chain}parts.push(...chain);pairParts(parts,chain);return chain}

/* ----- smart placement ----- */
const kindFallback={head:['Head','Body'],chest:['Body'],belly:['Body'],pelvis:['Body'],neck:['Head','Body'],uparm:['Arm','Body'],forearm:['Arm','Body'],hand:['Hand','Arm','Body'],shin:['Leg','Foot','Body']};
function spotTarget(parts,kind,dir){
 let pick=l=>{if(!l.length)return null;let cx=parts[0].pos[0];if(l.length>1&&l.some(d=>abs(d.pos[0]-cx)>.02)){let s=dir[0]<0?-1:1,m=l.filter(d=>(d.pos[0]-cx)*s>.01);if(m.length)l=m}return l.reduce((a,d)=>a&&(kind==='head'||kind==='chest'?a.pos[1]>=d.pos[1]-.01:true)?a:d,null)};
 let l=kind==='hand'?parts.filter(d=>d.rg?.k==='ext'&&d.type==='Hand'||isKit(d)&&!d.rg&&d.type==='Hand'):parts.filter(d=>d.rg?.k===kind);
 if(!l.length&&kind==='hand')l=parts.filter(d=>d.rg?.k==='forearm');
 if(!l.length&&parts.some(d=>d.rg)){let alt={neck:'head',head:'chest',belly:'pelvis',chest:'belly',pelvis:'chest',forearm:'uparm',uparm:'chest',shin:'thigh',hand:'chest'};let k=alt[kind],n=0;while(k&&!l.length&&n++<5){l=parts.filter(d=>d.rg?.k===k);k=alt[k]}}
 if(!l.length)for(let t of kindFallback[kind]||['Body']){l=parts.filter(d=>d.type===t&&!d.rg);if(l.length)break}
 return pick(l)||parts[0]}
function worldHalf(d){let f=frameOf(d),m=new T.Matrix4().makeRotationFromQuaternion(f.q).elements;return [0,1,2].map(i=>(abs(m[i])*f.s[0]+abs(m[i+4])*f.s[1]+abs(m[i+8])*f.s[2])/2)}
function surfaceFrom(parts,d,dir){ // where a ray from outside meets this body part
 let trunk=['pelvis','belly','chest','seg'].includes(d.rg?.k),fq=Q(...d.q),c=V(...d.pos),h=trunk?frameOf(d).s.map(v=>v/2):worldHalf(d),ax=dir.findIndex(v=>abs(v)===1),o,v;
 if(ax>=0){let off=dir.map((x,i)=>i===ax?0:x*h[i]);v=V(0,0,0).setComponent(ax,-dir[ax]);o=V(...off).setComponent(ax,dir[ax]*(h[ax]*2+1));if(trunk){o.applyQuaternion(fq);v.applyQuaternion(fq)}o.add(c)}
 else{v=V(...dir.map((x,i)=>x*h[i])).normalize().negate();if(trunk)v.applyQuaternion(fq);o=c.clone().addScaledVector(v,-(max(...h)*2+1))}
 let hitAt=null;
 if(isFlesh(d)&&!tissueOf(d)){let near=new Set([d.id,d.parent,...parts.filter(p=>p.parent===d.id).map(p=>p.id)]);hitAt=skinRay(compileFlesh(parts,dnaOf(parts),p=>near.has(p.id)),o,v)}
 else{let g,live=ed&&!thumbing&&ed.model?.nodes[d.id];g=live?live.a.geometry:(d.form>=10?forgeGeo(d,dnaOf(parts)).geo:makeGeo(d,24));let m=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));m.quaternion.copy(Q(...d.q));m.position.copy(V(...d.pos));if(d.flip)m.scale.x=-1;m.updateMatrixWorld(true);let z=new T.Raycaster(o,v).intersectObject(m,false)[0];if(z)hitAt={point:z.point.clone(),normal:worldNormal(z,m),id:d.id};if(!live)g.dispose()}
 if(hitAt)hitAt.id=d.id;return hitAt||{point:c.clone().addScaledVector(v,-h[ax>=0?ax:0]*.8),normal:v.clone().negate(),id:d.id}}
function worldNormal(z,m){let n=(z.normal||z.face.normal).clone().applyMatrix3(new T.Matrix3().getNormalMatrix(m.matrixWorld)).normalize();return n}
function kitScale(parts,def,d){let s=frameOf(d).s,k=d.rg?.k;
 if(!d.rg)return clamp(dimensions(parts).total/3.4,.05,12);
 if(k==='head')return clamp(s[0]/.62,.25,6);let ch=parts.find(p=>p.rg?.k==='chest')||parts.find(p=>p.rg?.k==='pelvis'),c=ch?frameOf(ch).s:s,body=Math.pow(clamp((c[0]+c[2])/1.62,.3,6),.72);
 if(def.m==='grip'||def.m==='gun'||def.m==='float')return body;
 if(['uparm','forearm'].includes(k))return clamp((s[0]+s[2])/.6*.7+body*.3,.25,6);if(['thigh','shin'].includes(k))return clamp((s[0]+s[2])/.76,.25,6);if(k==='seg'||k==='shank')return clamp((s[0]+s[2])/.7,.25,6);return body}
function seatKit(d,parts,p,n,par,u=null){ // orient a kit on a surface point
 let def=kits[d.kit],m=def.m,t=kitTemplate(d.kit),e=extent(d.p),k=d.kt||={},f=frameOf(par),ay=UPV().applyQuaternion(f.q),q,side=(p.x-parts[0].pos[0])<-1e-3?-1:1,joint=p.clone(),flip=d.flip?-1:1;
 let sx=e.w/2/t.h.x,sy=e.h/2/t.h.y,sz=d.dep/t.h.z;
 if(n.dot(p.clone().sub(f.o))<0&&!par.rg)n=n.clone().negate();
 if(def.lean)n=n.clone().multiplyScalar(.75).add(UPV()).normalize();
 if(m==='out')q=aimQ(n,abs(n.z)>.8?UPV():FR());
 else if(m==='arm')q=aimQ(n,V(0,-1,0));
 else if(m==='face')q=faceQ(n);
 else if(m==='ridge'){let up=ay.y<-.2?ay.clone().negate():ay;q=faceQ(n,up)}
 else if(m==='thrust')q=faceQ(n.clone().negate());
 else if(m==='wing')q=aimQ(V(.92*side,.5,-.32),FR());
 else if(m==='grip'){q=aimQ(V(.1*side,.62,.78),V(side,0,0));joint=f.o.clone()}
 else if(m==='gun'){q=aimQ(V(0,.06,1),UPV());joint=f.o.clone()}
 else if(m==='float'){q=Q();joint=f.o.clone().add(V(0,0,f.s[2]*.4))}
 else if(m==='ring'){q=Q();joint=f.o.clone()}
 else if(m==='cap')q=aimQ(par.rg?.k==='head'?ay:n,FR().applyQuaternion(f.q));
 else if(m==='band'){q=aimQ(ay.y<-.2?ay.clone().negate():ay,FR());let r=n.clone(),c=p.clone().sub(f.o).dot(ay);joint=f.o.clone().addScaledVector(ay,clamp(c,-f.s[1]*.42,f.s[1]*.42))}
 if(def.ext&&!d.rg&&par.rg?.k==='ext')joint=f.o.clone();
 if(k.tw)q.multiply(Q().setFromAxisAngle(['face','thrust','ridge'].includes(m)?V(0,0,1):V(0,1,0),k.tw*flip));if(k.ti)q.multiply(Q().setFromAxisAngle(V(1,0,0),k.ti));
 if(k.sk)joint.addScaledVector(n,-k.sk);
 let old=V(...d.joint),oq=Q(...d.q),dq=q.clone().multiply(oq.invert()),kin=parts.filter(c=>c.parent===d.id);
 d.q=q.toArray();d.joint=joint.toArray();d.pos=V(t.c.x*sx*flip,t.c.y*sy,t.c.z*sz).applyQuaternion(q).add(joint).toArray();d.parent=par.id;
 let move=(c)=>{for(let key of ['pos','joint'])c[key]=V(...c[key]).sub(old).applyQuaternion(dq).add(joint).toArray();c.q=dq.clone().multiply(Q(...c.q)).toArray();parts.filter(z=>z.parent===c.id).forEach(move)};if(u!==null)kin.forEach(move);
 return d}
function hugBone(d,parts,par,y,s=1){ // belts, bracers and collars take the measure of the body
 let f=frameOf(par),i=f.q.clone().invert(),t=kitTemplate(d.kit),r=(dir)=>{let v=V(...dir).applyQuaternion(f.q),o=V(0,y*f.s[1]/2,0).applyQuaternion(f.q).add(f.o).addScaledVector(v,f.s[0]+f.s[2]+1),z=isFlesh(par)&&!tissueOf(par)&&skinRay(compileFlesh(parts,dnaOf(parts),p=>p===par||p.id===par.parent||p.parent===par.id&&!['uparm','thigh'].includes(p.rg.k)),o,v.negate());return z?z.point.sub(V(0,y*f.s[1]/2,0).applyQuaternion(f.q).add(f.o)).length():0};
 let a=max(r([1,0,0]),r([-1,0,0])),b=max(r([0,0,1]),r([0,0,-1]));if(!a||!b)return;let w=a*2.42,z=b*2.42,h=t.h.y*2*(a+b)/(t.h.x+t.h.z)*s;if(d.kit==='belt'){w=a*2.12;z=b*2.2}if(d.kit==='scarf'){w*=1.35;z*=1.35}d.p=presetPoints(3,0,0,w,h).map(p=>[p[0],p[1]]);d.dep=z/2}
function newKit(id,parts,par,u,col){let def=kits[id],t=kitTemplate(id),d=newPart(def.t,kitOutline(id,u),[0,0,0],t.h.z*u,col||def.col,par,[0,0,0],[0,0,0,1],KIT);d.kit=id;d.kt={};if(def.m==='band'&&par.rg){let s=frameOf(par).s,k=1.16,w=s[0]*k,z=s[2]*k,y=t.h.y*2*(w+z)/(t.h.x+t.h.z)/2;d.p=presetPoints(3,0,0,w,y).map(p=>[p[0],p[1]]);d.dep=z/2}return d}
function addKit(parts,id,o={}){ // smart spot, mirrored when it comes in twos
 if(forging){sortParts(parts);layout(parts)}
 let def=kits[id],[kind,dir]=def.at;if(o.dir)dir=o.dir;let par=o.on||spotTarget(parts,o.kind||kind,dir);if(def.t==='Tail'&&par.rg&&abs(V(0,1,0).applyQuaternion(Q(...par.q)).y)<.6)dir=[0,-1,-.3];
 let s=o.point?o:surfaceFrom(parts,par,dir);let d=newKit(id,parts,par,kitScale(parts,def,par)*(o.s||1),o.col);if(def.m==='band')hugBone(d,parts,par,dir[1],o.s||1);
 if(o.tw)d.kt.tw=o.tw;if(o.ti)d.kt.ti=o.ti;if(o.sk)d.kt.sk=o.sk;if(o.mat)d.mat=o.mat;
 let cx=parts[0].pos[0],mid=abs(s.point.x-cx)<frameOf(par).s[0]*.06&&!def.pair;if(mid&&!['grip','gun','float'].includes(def.m)){s.point.x=cx;s.normal.x=0;if(s.normal.lengthSq()<.01)s.normal.set(0,1,0);s.normal.normalize()}
 seatKit(d,parts,s.point,s.normal,par);parts.push(d);
 let pair=o.pair??def.pair;if(pair&&abs(d.joint[0]-cx)>.004){let t=parts.find(p=>p.id===par.twin),r=copy(d);r.id=uid();r.flip=!d.flip;r.q=mirrorQ(d.q,0);for(let k of ['pos','joint']){r[k]=[...d[k]];r[k][0]=2*cx-d[k][0]}r.parent=t&&par.ma===0?t.id:par.id;connectParts(d,r,{i:0,c:cx,root:''});parts.push(r)}
 return d}

/* ----- starter creatures ----- */
function torso(parts,o){let u=1,c=o.top||o.col,l=o.low||o.col,p=boneOf('pelvis',null,o.pel||[.8,.42,.5],[0,0,0],[0,1,0],{col:l,mat:o.mat,ts:o.ts}),b=boneOf('belly',p,o.bel||[.68,.44,.46],[0,.32,0],[0,1,0],{col:c,mat:o.mat,ts:o.ts,rg:{bi:1}}),ch=boneOf('chest',b,o.che||[1.04,.76,.6],[0,.42,0],[0,1,0],{col:c,mat:o.mat,ts:o.ts,rg:{bi:1}});parts.push(p,b,ch);p.rg.dna={...dnaDefaults,...(o.dna||{})};return [p,b,ch]}
function human(parts,o){let [p,b,c]=torso(parts,o),base={col:o.col,mat:o.mat,ts:o.ts},v={parts,p,b,c};v.head=growLimb(parts,'head',c,[0,.45,-.04],{...base,f:o.f,hz:o.hz,w:o.nw,l:o.nl,n:o.nn});
 v.arm=growLimb(parts,'arm',c,o.armAt||[.45,.27,-.02],{...base,u:o.au||1,hand:o.hand});if(!o.noLegs)v.leg=growLimb(parts,o.legs||'leg',p,o.legAt||[.26,-.16,0],{...base,col:o.low||o.col,u:o.lu||1,foot:o.foot});return v}
function tint(parts,list,col){for(let d of list)for(let t of [d,parts.find(p=>p.id===d.twin)])if(t){t.col=col;if(t.rg?.ts===3)t.tc=col}}
function quad(parts,o){ // four-legged trunk: the spine runs forward
 let down=[0,-1,0],base={col:o.col,mat:o.mat,ts:o.ts},p=boneOf('pelvis',null,o.pel||[.68,.62,.74],[0,0,0],[0,.02,1],{...base,zh:down}),b=boneOf('belly',p,o.bel||[.7,.6,.8],[0,.36,0],[0,.02,1],{...base,zh:down}),c=boneOf('chest',b,o.che||[.78,.78,.92],[0,.4,0],[0,.06,1],{...base,zh:down});parts.push(p,b,c);p.rg.dna={...dnaDefaults,...(o.dna||{})};
 let v={parts,p,b,c};v.back=growLimb(parts,o.legs||'beastLeg',p,[.3,-.08,.12],{...base,u:o.lu||1,foot:o.foot});v.fore=growLimb(parts,o.legs||'beastLeg',c,[.33,.12,.16],{...base,u:o.fu||o.lu||1,foot:o.foot,fr:1,gi:1});return v}
const blueprints=[
['hero','Hero',()=>{let parts=[],v=human(parts,{col:'#e7a978',top:'#3263c5',low:'#26305c',foot:'boot',lu:.93,hz:[.8,.82,.78],f:{jw:.95,ck:.3,br:.3,no:.8,ea:1},dna:{mus:1.05,fat:.15}});tint(parts,[v.arm[0]],'#3263c5');tint(parts,[v.leg[2]],'#7a4630');addKit(parts,'eyeInk',{s:.72,dir:[.36,.06,1]});addKit(parts,'browHeavy',{s:.75,dir:[.36,.36,1]});addKit(parts,'hairSpike',{col:'#5a3222'});addKit(parts,'mouthGrin',{s:.45,dir:[0,-.5,1]});addKit(parts,'belt');addKit(parts,'bracer');addKit(parts,'pauldron',{col:'#eab13d',s:.8});addKit(parts,'cape');addKit(parts,'sword');return parts}],
['brute','Brute',()=>{let parts=[],v=human(parts,{col:'#7da052',low:'#5b3d2c',pel:[1.0,.5,.72],bel:[1.06,.5,.78],che:[1.62,.98,.98],hz:[.62,.68,.68],nw:.44,nl:.14,au:1.38,lu:.98,hand:'fist',armAt:[.44,.22,0],f:{jw:1.6,cr:.82,br:1.1,ck:.3},dna:{mus:1.3,fat:.45}});tint(parts,[v.leg[1],v.leg[2]],'#7da052');addKit(parts,'eyeFury',{s:.85});addKit(parts,'tusks');addKit(parts,'pauldronSpike',{pair:0,s:1.1});addKit(parts,'belt',{col:'#2b2738'});addKit(parts,'earPoint',{col:'#7da052',s:.7,dir:[1,.1,-.1]});addKit(parts,'hammer');return parts}],
['sprite','Sprite',()=>{let parts=[],v=human(parts,{col:'#fff3dc',top:'#ec73a5',low:'#ec73a5',pel:[.62,.34,.5],bel:[.62,.3,.5],che:[.68,.42,.5],hz:[1.12,1.02,1.0],nw:.24,nl:.08,au:.66,lu:.56,foot:'boot',f:{jw:1.25,ck:1.3,br:.0,cr:1.02},dna:{mus:.15,fat:.6}});tint(parts,[v.leg[2]],'#8454bb');addKit(parts,'eyeInk',{s:1.05,dir:[.42,-.05,1]});addKit(parts,'earBunny',{s:.8});addKit(parts,'nose',{s:.5,col:'#ec73a5',dir:[0,-.22,1]});addKit(parts,'scarf',{col:'#1fb997'});addKit(parts,'staff',{s:.9});return parts}],
['beast','Beast',()=>{let parts=[],v=quad(parts,{col:'#c98a4b',mat:7,lu:1.05,dna:{mus:1}});v.head=growLimb(parts,'head',v.c,[0,.38,-.3],{col:'#c98a4b',mat:7,n:2,l:.28,w:.5,lean:1.0,hz:[.76,.74,.8],f:{sn:.5,sw:1.15,jw:.9,br:.5,ck:.9}});growLimb(parts,'tail',v.p,[0,-.42,-.2],{col:'#a8683f',mat:7,n:4,w:.2,up:-.35});addKit(parts,'eyeSlit',{s:.75,dir:[.5,.28,1]});addKit(parts,'earPoint',{col:'#c98a4b',s:.75,mat:7});addKit(parts,'nose',{dir:[0,-.18,1],s:1.05});addKit(parts,'spines',{col:'#6d3f2a',s:1.1});return parts}],
['raptor','Raptor',()=>{let parts=[],down=[0,-.75,.65],c='#3f9a72',p=boneOf('pelvis',null,[.66,.5,.62],[0,0,0],[0,.5,.86],{col:c,mat:9,zh:down}),b=boneOf('belly',p,[.6,.46,.6],[0,.34,0],[0,.52,.85],{col:c,mat:9,zh:down}),k=boneOf('chest',b,[.72,.62,.7],[0,.4,0],[0,.56,.83],{col:c,mat:9,zh:down});parts.push(p,b,k);p.rg.dna={...dnaDefaults,mus:1};
 growLimb(parts,'beastLeg',p,[.34,-.05,.1],{col:c,mat:9,u:1.32,foot:'talon'});growLimb(parts,'arm',k,[.34,.2,.32],{col:c,mat:9,u:.62,hand:'claw'});growLimb(parts,'head',k,[0,.4,-.12],{col:c,mat:9,n:2,l:.3,w:.34,lean:.35,hz:[.54,.62,.74],f:{sn:.75,sw:.95,jw:.8,br:.7,ck:.1,cr:.95}});growLimb(parts,'tail',p,[0,-.4,-.1],{col:c,mat:9,n:7,w:.46,l:.46,up:.1});addKit(parts,'eyeSlit',{s:.85,dir:[1,.3,.45]});addKit(parts,'crestFeather',{col:'#ff8542'});addKit(parts,'mouthFang',{s:.6,dir:[0,-.52,1]});return parts}],
['dragon','Dragon',()=>{let parts=[],c='#c23a4a',v=quad(parts,{col:c,mat:6,lu:1.08,pel:[.92,.72,.92],bel:[.96,.7,.98],che:[1.14,.92,1.18],foot:'talon',dna:{mus:1.05}});growLimb(parts,'head',v.c,[0,.36,-.32],{col:c,mat:6,n:4,l:.34,w:.5,lean:.62,hz:[.78,.74,.92],f:{sn:.7,sw:1.15,jw:1,br:1.1,ck:.2}});growLimb(parts,'tail',v.p,[0,-.42,-.15],{col:c,mat:6,n:8,w:.5,l:.44,up:-.12});addKit(parts,'wingBat',{s:1.3,col:'#6a2440'});addKit(parts,'eyeSlit',{s:.75,dir:[.62,.3,1]});addKit(parts,'hornCurl',{s:.95});addKit(parts,'spines',{kind:'pelvis',dir:[0,-.1,-1],s:.9,col:'#ffc53e'});addKit(parts,'spines',{kind:'belly',dir:[0,0,-1],s:.9,col:'#ffc53e'});addKit(parts,'mouthFang',{s:.8,dir:[0,-.5,1]});return parts}],
['centaur','Centaur',()=>{let parts=[],c='#8a5532',s='#d99a6a',v=quad(parts,{col:c,mat:7,lu:1.2,foot:'hoof'}),b=boneOf('belly',v.c,[.62,.5,.48],[0,.3,-.34],[0,1,.06],{col:s}),k=boneOf('chest',b,[1.0,.74,.6],[0,.42,0],[0,1,0],{col:s});parts.push(b,k);growLimb(parts,'arm',k,[.45,.27,-.02],{col:s});growLimb(parts,'head',k,[0,.45,-.04],{col:s,f:{jw:1.1,br:.5}});growLimb(parts,'tail',v.p,[0,-.45,-.25],{col:'#3a2620',n:4,w:.22,up:-1.1,mat:7});addKit(parts,'eyeInk');addKit(parts,'browHeavy');addKit(parts,'mohawk',{col:'#3a2620'});addKit(parts,'spear',{on:spotTarget(parts,'hand',[1,0,0])});addKit(parts,'bracer',{on:spotTarget(parts,'forearm',[1,0,0])});return parts}],
['naga','Naga',()=>{let parts=[],c='#1fb997',[p,b,k]=torso(parts,{col:c,mat:6,pel:[.68,.42,.54],dna:{mus:.7}});growLimb(parts,'arm',k,[.45,.27,-.02],{col:c,mat:6,hand:'claw',u:.95});growLimb(parts,'head',k,[0,.45,-.04],{col:c,mat:6,f:{sn:.25,jw:.8,br:.6}});let par=p,at=[0,-.3,0],path=[[0,-1,.3],[.05,-1,.2],[.25,-.75,-.45],[.75,-.12,-.8],[.55,0,-1],[-.35,0,-1],[-.95,0,-.6],[-.55,0,-1],[.5,.04,-1],[.9,.12,-.5]];path.forEach((d,i)=>{let w=mix(.58,.14,Math.pow(i/9,1.1)),z=boneOf('seg',par,[w,.52,w],at,d,{col:c,mat:6,type:'Tail',rg:{t:[1,.88],si:i*.35}});parts.push(z);par=z;at=[0,.45,0]});addKit(parts,'eyeSlit');addKit(parts,'frill',{col:'#ffc53e'});addKit(parts,'mouthFang',{s:.7});addKit(parts,'spear');return parts}],
['arachnid','Arachnid',()=>{let parts=[],c='#4a3560',down=[0,-1,0],p=boneOf('pelvis',null,[.86,.62,.62],[0,0,0],[0,0,1],{col:c,zh:down}),ab=boneOf('seg',p,[1.12,1.2,1.0],[0,-.36,-.1],[0,.35,-1],{col:c,mat:8,type:'Tail',rg:{t:[.95,.9],si:0}}),h=boneOf('head',p,[.72,.6,.62],[0,.42,-.32],[0,1,.25],{col:c,rg:{f:{sn:.1,jw:.7,ck:.2,br:0}}});parts.push(p,ab,h);p.rg.dna={...dnaDefaults,mus:.4};[[.3,.75],[.1,.28],[-.1,-.25],[-.28,-.8]].forEach(([y,z],i)=>growLimb(parts,'bugLeg',p,[.4,y,-.05],{col:i%2?'#6b4d8a':c,yaw:z,gi:i%2,u:1.1}));addKit(parts,'eyeBug',{s:.7,col:'#f0503a',dir:[.5,.2,1]});addKit(parts,'eyeInk',{s:.45,dir:[.2,.62,1],col:'#f0503a'});addKit(parts,'mandibles',{dir:[0,-.5,1]});addKit(parts,'crystal',{on:ab,dir:[.4,.1,1],s:.62});return parts}],
['kraken','Kraken',()=>{let parts=[],c='#7a4fb5',p=boneOf('pelvis',null,[1.0,.62,1.0],[0,0,0],[0,1,0],{col:c,mat:8}),h=boneOf('head',p,[1.25,1.4,1.2],[0,.12,0],[0,1,-.12],{col:c,mat:8,rg:{f:{jw:1,ck:.6,cr:1.05,br:0}}});parts.push(p,h);p.rg.dna={...dnaDefaults,mus:.5,fat:.5};[[.42,.38,.5],[.5,.12,1.2],[.5,-.15,1.95],[.36,-.4,2.6]].forEach(([x,z,y])=>growLimb(parts,'tentacle',p,[x*.8,-.25,z*.8],{col:c,mat:8,yaw:y,u:1.15}));addKit(parts,'eyeRound',{s:1.05,dir:[.45,-.2,1]});addKit(parts,'suckers',{s:.9,dir:[0,-.55,1],col:'#9a6fd0'});addKit(parts,'crown',{s:.5,ti:-.12});return parts}],
['mech','Mech',()=>{let parts=[],v=human(parts,{col:'#e8edf4',top:'#e8edf4',low:'#3263c5',ts:3,pel:[.86,.44,.6],bel:[.62,.4,.5],che:[1.3,.86,.86],hz:[.52,.56,.56],nl:.16,au:1.22,lu:1.16,armAt:[.5,.24,0],hand:'mechHand',foot:'mechFoot',dna:{mus:.6}});tint(parts,[v.arm[1],v.arm[2],v.leg[1],v.leg[2]],'#3263c5');addKit(parts,'thruster',{s:.95});addKit(parts,'cannon',{dir:[.2,1,0],col:'#3263c5'});addKit(parts,'antenna',{s:.7});addKit(parts,'saber');addKit(parts,'shieldEnergy');return parts}],
['bones','Bones',()=>{let parts=[],v=human(parts,{col:'#efe3c4',ts:2,hand:'hand',foot:'foot',hz:[.7,.86,.76],dna:{mus:.2,fat:.1}});tint(parts,[v.arm[2],v.leg[2]],'#efe3c4');addKit(parts,'crown',{s:1.0});addKit(parts,'cape',{col:'#5a49a8'});addKit(parts,'scythe');addKit(parts,'eyeInk',{col:'#4ff0e0',s:.55,sk:-.01,dir:[.4,.11,1],mat:3});addKit(parts,'shieldRound',{col:'#5a49a8'});return parts}],
['titan','Muscle titan',()=>{let parts=[],v=human(parts,{col:'#c23a35',ts:1,che:[1.36,.94,.84],bel:[.8,.5,.6],pel:[.88,.46,.62],hz:[.62,.72,.68],nw:.4,nl:.18,au:1.22,lu:1.1,hand:'claw',foot:'foot',dna:{mus:1.5,fat:.1}});addKit(parts,'spike',{s:1});addKit(parts,'spines',{col:'#efe3c4'});addKit(parts,'hornCurl',{s:.9});addKit(parts,'greatsword');return parts}],
['cyborg','Cyborg',()=>{let parts=[],v=human(parts,{col:'#d99a6a',top:'#4a5a4c',low:'#333c50',foot:'boot',f:{jw:1.2,br:.6},dna:{mus:1.05}});let r=[v.arm[0],v.arm[1]].map(d=>parts.find(p=>p.id===d.twin));for(let d of r){d.rg.ts=3;d.col='#8d9bb0'}let h=parts.find(p=>p.id===v.arm[2].twin);h.kit='mechHand';h.rg.z=extSize('mechHand',h.rg.u);h.col='#8d9bb0';let l=parts.find(p=>p.id===v.leg[1].twin);l.rg.ts=3;l.col='#8d9bb0';for(let a of [...v.arm,v.leg[1]]){let t=parts.find(p=>p.id===a.twin);delete a.twin;delete t.twin;a.solo=t.solo=true}layout(parts,true);addKit(parts,'eyeInk',{pair:0});addKit(parts,'eyeLens',{pair:0,dir:[-.36,.1,1],s:1.05,col:'#ff5a3d'});addKit(parts,'mohawk');addKit(parts,'chestplate',{col:'#5d7a55'});addKit(parts,'core',{s:.55,dir:[0,.3,1]});addKit(parts,'rifle');addKit(parts,'exhaust',{s:.8});addKit(parts,'browHeavy',{pair:0});return parts}],
['avian','Avian',()=>{let parts=[],c='#3263c5',[p,b,k]=torso(parts,{col:c,top:'#4f86e0',mat:7,pel:[.66,.44,.6],bel:[.74,.4,.68],che:[.86,.62,.72],dna:{mus:.7,fat:.4}});growLimb(parts,'beastLeg',p,[.27,-.2,0],{col:'#ffb02e',u:.92,foot:'talon'});growLimb(parts,'head',k,[0,.44,0],{col:c,mat:7,n:2,l:.2,w:.36,hz:[.62,.68,.66],f:{jw:.5,ck:.2,br:0}});addKit(parts,'wingFeather',{col:'#4f86e0'});addKit(parts,'eyeRound',{s:.85,dir:[.5,.15,1]});addKit(parts,'beak',{s:1.0});addKit(parts,'crestFeather',{col:'#ffc53e'});addKit(parts,'tailFox',{col:'#26305c',s:.9});return parts}],
['spine','Bare spine',()=>{let parts=[],[p,b,c]=torso(parts,{col:'#9ac4c0'});growLimb(parts,'head',c,[0,.45,-.04],{col:'#9ac4c0'});return parts}]
];
function growBlueprint(id){let b=blueprints.find(a=>a[0]===id),run=b[2];
 // builders place kits as they go, so bones are laid out after every growth
 forging=true;try{let parts=run();sortParts(parts);layout(parts);return parts}finally{forging=false}}
let forging=false;



function foePose(o,t,s,a,ouch){if(o.model)return rivalPose(o,t,s,a,ouch);if(o.gk)return guardPose(o,t,s,a,ouch);if(o.cr)return (critters[o.cr].crew?crewPose:critterPose)(o,t,s,a,ouch);let m=o.art;m.body.position.y=.74+.043*sin(3.2*t)+.07*abs(sin(t*7))*s+(m.t===2?.18:0);
m.body.rotation.set(.12*s+.24*a-.33*ouch,.18*sin(2*t)+a*.3,.058*sin(t*3)+.18*ouch);
for(let i=0;i<2;i++){let k=i?1:-1;m.arms[i].rotation.x=-a*1.45+.42*sin(t*7)*s*k;m.feet[i].rotation.x=.72*sin(t*7)*s*k;if(m.wings.length)m.wings[i].rotation.y=.45*k*sin(t*7)}}
function relic(p,x,z,kind=0,c='#ffd251'){
let g=grp(p,x,0,z);shadow(g,.48,.85);
obj(g,unitCylinder,'#625975',0,.13,0,.46,.26,.46);obj(g,unitCylinder,'#e7c081',0,.274,0,.394,.07,.394);
let a=grp(g,0,.82,0);obj(a,unitGem,c,0,0,0,.252,.481,.252,true);
let ring=mesh(a,new T.TorusGeometry(.392,.026,5,28),flat('#fff6c2'));ring.rotation.y=.32;ring.rotation.x=.48;
return {g,a,x,z,kind,ring}}
const biomes=[
['#a5d85a','#4aab6a','#36875c','#ffe090','#ff7548','#72cff3','#f9f5cd','#858ca4'],
['#69bc76','#198973','#196958','#ffdf6a','#fd856d','#488a9b','#d2f4c3','#5f698b'],
['#70d4bb','#2699ae','#478e9c','#fbfbcb','#ff7d90','#75cbf2','#d6fffb','#7c89b4'],
['#b5d76b','#519671','#2e7575','#fdf1e1','#e99449','#97a7f0','#f3e9ff','#8070a4'],
['#e29a52','#af6746','#7d4650','#ffd951','#ff4421','#da716a','#ffdc84','#724458'],
['#d2b47a','#7c9772','#4e6f70','#f8cf66','#32c0ba','#71a8bf','#f4d8ac','#886f72'],
['#eea2bd','#c46fa2','#8a5c94','#fff4a9','#afdc71','#9a93e4','#ffe5b9','#736095'],
['#cfebfb','#73b7c5','#458f9b','#fdfdff','#e77455','#6590d1','#f3ffff','#879cc4'],
['#6a76c2','#434284','#262957','#6cf6eb','#ff98cb','#22265e','#aa91df','#463765'],
['#f8ebcf','#b6ab93','#5f8194','#ffaa37','#23c7bb','#5471a3','#fff9e9','#69718e']
];
function initWorld(i,title=false){const b=biomes[i];world={i,b,spins:[],drift:[],title,birds:[],dots:[],waterfalls:[]};
cv.style.background='linear-gradient('+b[5]+', '+b[6]+' 65%, '+b[5]+')';sc.fog=new T.FogExp2(b[6],title?.018:.0125);paintLook(i);return world}
const fakeMat={};function block(p,g,c,x,y,z,a=1,b=a,d=a,rot=0,tilt=0){let m=fakeMat[c];if(!m){m=fakeMat[c]=flat(c);m.userData.keep=true}let o=obj(p,g,m,x,y,z,a,b,d);o.rotation.set(tilt,0,rot);return o}
const blade=new T.BufferGeometry();blade.setAttribute('position',new T.Float32BufferAttribute([-.3,0,0,.29,0,0,.37,1,.25],3));blade.computeVertexNormals();blade.userData.keep=true;
function atmosphere(R,num=70){let g=new T.BufferGeometry(),a=[],b=[];for(let i=0;i<num;i++){a.push((R()-.5)*26,R()*9-.4,(R()-.5)*23);b.push(R(),R())}
g.setAttribute('position',new T.Float32BufferAttribute(a,3));let o=new T.Points(g,new T.PointsMaterial({size:.052,color:'#fff4af',transparent:true,opacity:.88,depthWrite:false}));sc.add(o);world.pollen={o,b};
}
function wind(t,dt){for(let w of world.spins)w.rotation.z=-t*.56;let u=world.pollen;if(u){let a=u.o.geometry.attributes.position;for(let i=0;i<a.count;i++){a.setY(i,world.fall?7.7-((u.b[2*i]*8+t*(.5+u.b[i]*.5))%8):((u.b[2*i]*8+t*(.18+u.b[i]*.24))%8)-.3)}a.needsUpdate=true;u.o.position.x=sin(t*.25)*1.65}
for(let [o,y,x] of world.drift){o.position.y=y+.22*sin(t+x);o.rotation.y=sin(t*.84+x)*.29}
for(let [o,k] of world.birds){o.position.x=(((t*.88+k*8)%42)+42)%42-21;o.position.y=4.1+sin(t*.81+k)*.65+k*.47;for(let c of o.children)c.rotation.z=(c.position.x>0?1:-1)*(.27+sin(t*4.7+k)*.41)}
}
const lands=[
['Bellspring Meadow','Clover Gate|Honeycomb Rise|The Quiet Bell|Tinpot Parade|Millrace|The Tollkeeper','Old Copper','Lio, bell mender','Every morning my bell calls the islands home. Yesterday I rang it and the hills came back without their shadows. Something has swallowed the sound.','The bell cracks open. A strip of paper falls out, signed in your handwriting. “Leave a path for the things you draw.”'],
['Hollowwood','Green Lanterns|Moth Orchard|The Far Root|A Nest of Nibs|Needle Vale|The Borrowed Antlers','Bramblehart','Mira, forester','The paths keep growing back in the wrong places. The trees remember a house was here. Their roots are still holding up its floor.','An oak unrolls a map of the vanished house. A child stands beside it. The face has been carefully rubbed away.'],
['The Glass Wetlands','Reed Mirror|Pearl Ferry|Upstream|Salt Gardens|The Blue Lock|Flood of Faces','The Glass Diver','Rue, ferryman','The water used to show your reflection. Now it shows everyone you ever forgot. Listen for a voice beneath the lock.','A child’s voice bubbles up. “I waited where you left me.” The water turns clear. You recognize the shape of your first sketch.'],
['The Hanging Country','Cloud Stair|Cloudburst|Lift Station|Courier Run|Windward|The Empty Nest','Kite Mother','Otis, postmaster','A letter for you has been trying to land for years. The wind has folded it into a bird. Bring it somewhere still.','The letter is a drawing of a door. Behind it the whole sky is white. A small hand has added a handle to the other side.'],
['Furnace Valley','The Warm Rain|Copper Bend|Ash Garden|The Ember Train|Cinder Court|Kiln Nine','The Kiln King','June, glassblower','Somebody has been firing every drawing into glass. It keeps them safe, they say. It also keeps them quite still.','The kiln doors fly apart. A thousand glass animals shake themselves free. One makes a mess of your boots, then follows you for a mile.'],
['The Clockwork Wastes','Pendulum Field|Brass Ferry|The Hour Thief|The Second Hand|Lost Minutes|Tomorrow Factory','The Foreman','Finch, clock repairer','A machine sorts our unfinished work. I put in a half-built clock. It spat out the last afternoon I spent with my father.','The machine was built by your first drawing. It has been saving every scrap you ever threw away. It thinks you are about to throw away the world.'],
['Petal Borough','Ribbon Row|Inkwell Market|The Paper Bride|Carnival Steps|Blushing Roofs|The Costumer','Madam Fold','Vi, costume maker','Everybody wears the same face now. A safe face. A finished face. Take a walk through the market and tell me what you miss.','Masks come loose in a flurry of petals. Every face underneath is a little crooked. Vi laughs until she cries.'],
['Winter Library','Frosted Index|Shelf of Stars|The Cold Reader|Snowbound|Footnotes|The Last Librarian','Folio','Ira, archivist','The book you need is checked out to a child with your name. It was due back a long time ago. I have waived the fine.','You find your old sketchbook. On the first page is the smallest creature imaginable. On the second, in your own hand, “Finish you tomorrow.”'],
['The Unfinished City','Empty Avenue|Silent Windows|Carbon Copy|The Narrow Page|Ghost Signs|The Second City','The Duplicate','Esme, sign painter','Half the town is pencil. Half is ink. The people between the two are having a terrible time crossing the street.','The city comes back in color. In an attic window you see the little creature lifting a giant eraser. It looks more frightened than angry.'],
['Beyond the Edge','White Harbor|Endpapers|First Draft|The Long Goodbye|Margin of Error|An Open Door','The First Line','A voice in the paper','“If I make the whole world blank, you might draw me again.” The paper trembles. The little creature has been waiting for tomorrow.','The eraser falls. You draw a door beside the first little creature and leave it open. “Come on,” you say. “We have plenty of room.” This time it turns the page itself.']
];
const missions=[
['Break the seals','Recover every gold seal and defeat the wardens.'],
['Light the beacons','Stand in each circle until it lights. Keep moving between attacks.'],
['Find the lost sparks','Gather the gold seals. You can slip past the wardens.'],
['Hold the crossing','Defeat three waves. Catch your breath between them.'],
['Return the ink','Collect one drop at a time and bring it back to the blue well.'],
['Guardian','Defeat the guardian. Watch its windups and dodge the marked ground.']
];
function getStage(id,trial=false){
let i=Math.floor(id/6),j=id%6,l=lands[i],boss=trial||j===5||i%2===1&&j===2;
let type=boss?5:[0,1,2,3,4][(j+i*2)%5];
return {i,j,id,trial,type,boss,title:trial?'Duel at '+l[1].split('|')[j]:l[1].split('|')[j],chief:trial||j===5?l[2]:['','The Sapling','','Storm Kite','','Gearjaw','','Snowglass','','The Negative'][i],region:l[0],danger:1+Math.floor(id*1.12)+(trial?5:0),l}}
const attributes=['Vitality','Strength','Agility','Endurance','Spirit','Focus','Fortitude','Adaptability'],attrDesc=['Maximum health','Melee damage','Move and dash speed','Stamina and recovery','Spell power and mana','Critical chance','Block and damage resistance','Field hazard resistance'];
const arts=[
['Strike','Any','A quick blow. Chain three hits for a finisher.',1,1,1],
['Crush','Leg Foot Arm Hand Body','A slow impact that breaks guard.',1.45,1.34,.92],
['Pierce','Horn Weapon Jaw','A narrow thrust with extra reach.',1.18,1.08,1.45],
['Hook','Hand Arm Tentacle','Pull the target into range and stagger it.',.86,1.09,1.44],
['Sweep','Tail Wing Tentacle','Turn through a wide circle.',1.10,1.18,1.21],
['Rush','Wheel Leg Foot','Surge into a line of enemies.',1.25,1.24,1.2],
['Riposte','Shield Arm','Brace during windup. Perfect guard strengthens the hit.',1.07,1.06,1.1],
['Snap','Jaw Head','Bite to regain a little health.',1.08,1.12,.93],
['Flurry','Wing Hand','Fast, light strikes that build focus.',.72,.69,1.12],
['Dart','Eye Horn Weapon','Fire a ranged needle in a straight line.',.83,1.12,2.8],
['Quake','Body Foot Wheel','Shake the ground and slow nearby foes.',1.34,1.5,1.31],
['Spiral','Tail Weapon Wing','A spinning blow that sends targets flying.',1.17,1.24,1.4]
];
const variants=['Quick','Wide','Driving','Brutal','Echo','Siphon'],vDesc=['Fast recovery','Larger hit arc','Forward step','High stagger','Extra delayed hit','Convert damage to life'],gates=[0,0,2,4,7,10];
const elements=[
['Ember','#ff6237','Burns for 3 seconds.'],['Current','#40c5ff','Returns some health on hit.'],['Gale','#8cf9d4','Throws enemies back.'],['Terra','#ecaa59','Grants a temporary barrier.'],['Surge','#ffdc32','Arcs to an extra enemy.'],['Bloom','#8ee462','Restores health and removes injury.'],['Lumen','#ffefa6','Replenishes stamina and staggers.'],['Veil','#c098ff','Grants brief invulnerability.']
],delivery=['Bolt','Nova','Fan','Meteor','Ward'],spellMods=['Pure','Swift','Heavy','Lingering'],manaBase=[18,25,26,32,29];
function available(h,i){return !i||h.parts.some(d=>arts[i][1].split(' ').includes(d.type))}
function mastery(h,i){return min(30,Math.floor(Math.sqrt((h.skills[i]||0)*.48)))}
function trait(h){let t0=temperOf(h.parts);if(t0)return t0.n;return h.blocks>h.hits*.27&&h.blocks>4?'Protective':h.casts>h.hits*.6&&h.casts>4?'Curious':h.wins>9?'Fearless':h.bond>9?'Devoted':h.hits>20?'Bold':'Playful'}
function tech(h){let i=h.discipline,v=h.variant,m=mastery(h,i),ar=arts[i],t=h.tempo;let loop=0,wide=0;if(h.path.length>1){for(let j=1;j<h.path.length;j++){let p=h.path[j],a=h.path[j-1];loop+=HY(p[0]-a[0],p[1]-a[1]);wide=max(wide,abs(p[0]-.5))}}
let spin=loop>1.7||[4,10,11].includes(i),kind=spin?1:[2,5,9].includes(i)?2:0;return {i,v,name:h.tech||variants[v]+' '+ar[0],cost:round(12*ar[4]*t*(v===3?1.22:1)*(spin?1.12:1)),cd:ar[4]*.56*t*(v===0?.82:1),mult:ar[3]*(1+m*.015)*(t**1.13)*[.93,.95,1.06,1.38,.86,.87][v],reach:ar[5],wide:v===1||wide>.37,spin,kind}}
function magicCost(h){return round(manaBase[h.magic]*[1,.76,1.34,1.15][h.mod]*(1-min(.55,gOf(h).cast||0)))}
const magicName=h=>h.spell||elements[h.aff][0]+' '+delivery[h.magic];
function resting(h){h.health=1;h.energy=100;h.hurt='';h.spirit=clamp(h.spirit+12,0,100)}


const chapterLines=[
['The sheep keep running to this gate at dawn. Perhaps they still hear something I can’t.','We hung a light above each hive. When the last one shines, the bees will carry the note.','If you find a seal with a bite out of it, that was me. I was six. I thought it was a coin made of chocolate.','Those are my old tin soldiers. I told them to guard the road until the bell rang. Poor things must be exhausted.','The mill wheel needs ink in its bearings. Bring it back one drop at a time.','Old Copper is a bell with feet. He runs from the sound of his own voice. Give him a reason to sing.'],
['There are a hundred keys in the canopy and precisely one lock.','The moths have taken to eating the road signs. One of them keeps flashing the word “east.”','Look closely at the sapling. That bit of blue tangled in its crown is a child’s ribbon.','Every spring the birds line their nests with old pencil stubs. This year all the stubs have hatched.','There’s a tiny house drawn inside the grain of this splinter. Someone has put a light in the window.','Bramblehart carries a whole forest on his back. See if he’ll put it down long enough to listen.'],
['Under each reed is the reflection of a house. There are no houses on this side of the river.','My ferry won’t move without a fare. I’ve waived it twice, but the boat insists.','I saw a little figure walking upstream last night, completely dry, right along the bottom.','The salt has preserved the tracks of everything that crossed here. One set ends in the middle of a step.','The key is a certain shade of blue. I know it sounds ridiculous. I’ve seen it turn.','The Diver has collected a thousand faces. Look for the one it won’t show you.'],
['We lose the bottom stair every time it rains. Watch where you land.','Every drop that falls here contains one letter of a very long apology.','The kite tied itself to this post. It’s determined to deliver a message to the ground.','A courier’s first lesson is how to find somebody who doesn’t want to be found.','The bird has dropped an envelope. It’s addressed to whoever you became.','Kite Mother took all the undelivered mail under her wing. Your letter is the oldest.'],
['Those black flecks in the rain are pieces of yesterday’s drawings.','This pipe used to carry warm air to the nursery. Put your ear against it. Hear that scratching?','The flowers were made of glass until this morning. One of them just sneezed.','The little freight train came back empty. All its cargo left footprints in the soot.','A sign on the furnace says “perfect forever.” Somebody has crossed out “perfect.”','The King is waiting at Kiln Nine with a mold exactly your size.'],
['The clock in this field loses a minute every time somebody changes their mind.','You can hear the entire ferry ticking underwater. Nobody remembers winding it.','Gearjaw has half the missing hours between its teeth. Get close when it stops to chew.','The two hands of the town clock have fallen out. Each insists the other one started it.','The machine kept the afternoon. It also kept the smell of his coat. I wasn’t ready for that.','The Foreman doesn’t know the difference between unfinished and unwanted. I’d like you to explain it.'],
['There’s a little tailor here who makes clothes for people who haven’t been drawn yet.','Listen to the crowd. A hundred people laughing at the exact same time is a terrible sound.','She folded herself a groom from a theater program. He only knows the lines from the second act.','The parade goes around this block every hour. Look at their shoes. Nobody’s dancing.','Somebody is painting freckles on the rooftops. Whoever it is, I like their work.','Madam Fold has a measuring tape long enough to wrap around the whole town. Cut the fitting short.'],
['The catalog insists you belong under F for Forgotten. I filed an objection.','These stars are bookmarks. We lend them to sailors on cloudy nights.','Snowglass reads the last page first. Surprise it.','An entire summer is trapped in this snowdrift. You can just make out the ice cream truck.','This note is written in the margin. “I was here before you learned how to spell my name.”','Folio protects every book that nobody came back for. Be gentle if you can.'],
['The houses are missing, but the street numbers are still hanging in the air.','Somebody keeps washing these windows. I think they’re waiting to see a familiar face.','Every time I draw a door, an identical one appears across the street. Only one of them opens.','The pavement ends here. Walk on the pale squares. Somebody drew them this morning.','The last sign I painted was for a shop called Second Chances. They closed before I got paid.','The Duplicate knows every stroke you’ve made. It’s never seen you change your mind.'],
['“I made the harbor myself. I thought you might arrive by boat.”','“There’s nothing after the last page. I looked.”','“I tried drawing myself again. The eyes came out wrong. You always got them right.”','“I didn’t mean to lose the hills. I only rubbed out the road so you’d have to stay.”','“You could put everything back. Even the mistakes. I liked some of those.”','“What if tomorrow comes and I’m still unfinished?”']
];
const keepsakes=[
['Bell clapper','Start each stage with a brief shield.'],
['Heartwood','Recover a little life when you defeat a warden.'],
['Glass bead','Take less damage in streams.'],
['Kite string','Dashing costs less stamina.'],
['Kiln coal','Heavy attacks cost less stamina.'],
['Brass spring','The blue bar fills faster.'],
['Silk ribbon','A perfect guard restores life.'],
['Ice bookmark','Powers cost a little less.'],
['Open sign','New friends gain five levels.'],
['First pencil','Earn double pearls on return trips.']
];
function charm(i){return db.done.includes(i*6+5)}
function beginSketch(){let r=run;if(!r||paused||r.ending)return;if(!opens(r.h,'ink'))return hint('Ground ink opens at level '+openAt.ink+'.',2.5);if(r.sketch){r.sketch=false;return}if(r.p.mp<18)return toast('Requires 18 mana.',1200);resetInput();r.sketch=true;r.line=[];r.route=null;r.focus=0;hint('Draw a line to strike, or a loop to heal inside it. Tap the pen to cancel.',6)}
function finishSketch(){
let r=run;r.sketch=false;let ar=r.line;if(ar.length<2)return;
let s=ar[0],e=ar.at(-1),perimeter=0;for(let i=1;i<ar.length;i++)perimeter+=dst(ar[i-1],ar[i]);
if(perimeter<.34)return;
r.p.mp-=18;r.stats.casts++;r.spellcd=max(r.spellcd,.58);
let circle=dst(s,e)<min(2,perimeter*.205)&&perimeter>3.4;
let c=elements[r.h.aff][1],a=ar.map(o=>V(o.x,.27,o.z));if(circle)a.push(a[0].clone());
let g=line3(sc,a.map(p=>p.toArray()),circle?'#fffbc1':c,.078,min(a.length*3,224));r.steps.push({t:.91,do:()=>dispose(g)});
if(circle){
let center=ar.reduce((v,o)=>({x:v.x+o.x/ar.length,z:v.z+o.z/ar.length}),{x:0,z:0}),rad=clamp(perimeter/TAU,.8,3.6);
burst(center.x,center.z,'#5dffb8',rad,.69);
if(dst(center,r.p)<rad+.74){heal(r.s.life*.17);r.p.shield=1.4}
else{for(let o of r.enemies)if(dst(center,o)<rad+.5)o.slow=4;floatAt(center,'Snare','#cdffbc',1.1,16)}
}else{
for(let o of [...r.enemies]){let touch=false;
for(let j=1;j<ar.length;j++){let u=ar[j-1],v=ar[j],dx=v.x-u.x,dz=v.z-u.z,t=clamp(((o.x-u.x)*dx+(o.z-u.z)*dz)/(dx*dx+dz*dz+.0001),0,1);if(HY(o.x-u.x-t*dx,o.z-u.z-t*dz)<o.scale*.6+.37){touch=true;break}}
if(touch)spellImpact(o,r.s.magic*1.16,r.h.aff)}}
sound('block',.34,1.66);hint(circle?'Loop cast':'Line cast',1)}
function showSketch(){
let a=run.line;ink.style.visibility='visible';ctx.clearRect(0,0,W,H);ctx.save();ctx.lineWidth=4;ctx.shadowColor='#183755';ctx.shadowBlur=4;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#fff6b2';ctx.beginPath();for(let u of a){let z=screen(V(u.x,0,u.z));ctx.lineTo(z.x,z.y)}ctx.stroke();ctx.restore()}


const tools=['Draw','Move','Art','Joint','Orbit','Test','Body','Parts'],toolIcons=['pen','move','paint','joint','spin','play','body','kit'],forms=['Inflate','Extrude','Lathe'];
let pointers=new Map(),stroke=null,gesture=null,hover=null,studioPrev=null;
function studio(h=null,from='title'){
scene('studio',true);let parts=copy(h?h.parts:[]);ed={h:h?copy(h):fresh('New friend',[]),parts,from,cache:new Map(),tube:25,sel:parts[0]?.id||'',type:parts.length?2:0,form:0,mode:6,over:1,tab:!parts.length?'limbs':parts.some(d=>d.rg)?'build':'limbs',shelf:'faces',kview:'shelf',scope:0,col:palette[1],size:12,depth:.35,undo:[],redo:[],yaw:0,pitch:0,target:V(),span:4,anim:1,atk:0,mirror:h?h.symmetry?.on===true||simple():true,axis:[0,1,2].includes(h?.symmetry?.axis)?h.symmetry.axis:0,pairMode:0,guides:true,snap:true,anchor:parts.find(d=>d.id===h?.symmetry?.anchor)?.id||"",suggest:true,shape:0,outward:false,dirty:false,pin:null,drawWidth:W};
peel=0;studioPrev=null;findLegacyPairs();rebuild();studioUI();fit();if(!h)ed.h.name='';}
function selected(){return ed.parts.find(d=>d.id===ed.sel)}
function snapEdit(){return JSON.stringify([ed.parts,ed.sel])}
function checkpoint(s=snapEdit()){if(ed.undo.at(-1)!==s){ed.undo.push(s);if(ed.undo.length>32)ed.undo.shift()}ed.redo=[];ed.dirty=true;ed.pin=null}
function restoreEdit(s){[ed.parts,ed.sel]=JSON.parse(s);ed.pin=null;if(!ed.parts.length){ed.type=ed.form=0;if(ed.mode!==0){ed.mode=6;ed.tab='limbs'}}rebuild();studioUI()}
function trimCache(){let cache=ed.cache;if(cache.size>ed.parts.length+8){let live=new Set;for(let z of ed.model.list){live.add(z.a.geometry);for(let q of z.subs)live.add(q.b.geometry)}for(let [k,g] of cache)if(!live.has(g.geo)){g.geo.dispose();g.subs.forEach(z=>z.geo.dispose());cache.delete(k)}}}
function rebuild(){ed.hints=null;ed.boardKey="";if(ed.model)dispose(ed.model.root);ed.model=buildModel(ed.parts,sc,0,ed.parts.length>40?38:50,true);ed.model.root.updateMatrixWorld(true);trimCache()}
function visibleBounds(){if(pw?.step===2&&$('pwU')?.firstChild){let b=pwBox();return {top:b.y,bot:b.y+b.h,mid:b.y+b.h/2,cx:b.x+b.w/2,right:b.x+b.w,w:b.w,h:b.h}}
 if(ed.show){let r=stageRect();return {top:r.y,bot:r.y+r.h,mid:H/2,cx:W/2,right:W,w:r.w,h:r.h}}
 if(isWide()){let p=$('studiofeet')?.querySelector('.paper')?.getBoundingClientRect(),q=$('studiofeet')?.querySelector('.sTools')?.getBoundingClientRect(),left=(q?.right||8)+8,right=(p?.left||W)-10,top=(document.querySelector('.peel')?.getBoundingClientRect().bottom||$('studiohead')?.getBoundingClientRect().bottom||46)+6;return {top,bot:H-8,mid:(top+H-8)/2,cx:(left+right)/2,right,w:right-left,h:H-8-top}}
 let top=(document.querySelector('.peel')?.getBoundingClientRect().bottom||$('studiohead')?.getBoundingClientRect().bottom||95)+8,bot=($('studiofeet')?.getBoundingClientRect().top||H-200)-10;return {top,bot,cx:W/2,w:W,right:W,mid:(top+bot)*.5,h:max(120,bot-top)}}
function fit(){if(ed.lesson)return lessonFitCamera();let b=visibleBounds(),m=ed.model.dims;ed.target=m.center.clone();studioCamera();let s=m.sz,r=ed.right,u=ed.up,pw=abs(r.x)*s.x+abs(r.y)*s.y+abs(r.z)*s.z,ph=abs(u.x)*s.x+abs(u.y)*s.y+abs(u.z)*s.z;ed.span=max(ph*H/(b.h*(hasRig()?.83:.92)),pw*H/(b.w*(hasRig()?.82:.86)),m.total*H/(max(b.w,b.h)*1.05),.35);studioCamera()}
function studioCamera(){let b=visibleBounds(),dir=V(sin(ed.yaw)*cos(ed.pitch),sin(ed.pitch),cos(ed.yaw)*cos(ed.pitch)),right=V(cos(ed.yaw),0,-sin(ed.yaw)),up=V().crossVectors(dir,right),ct=ed.target.clone().addScaledVector(up,(b.mid/H-.5)*ed.span).addScaledVector(right,(W*.5-b.cx)*ed.span/H);frameCamera(ed.span,ct,ct.clone().addScaledVector(dir,65));ed.dir=dir;ed.up=up;ed.right=right}
function plane(x,y,center=ed.target){return cast(x,y).ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(ed.dir,center),V())}
function hit(x,y){return cast(x,y).intersectObjects(ed.model.list.map(n=>n.a),false)[0]}
function chip(c){return `<button aria-label="${c}" data-do="col:${c}" style="background:${c}" class="${ed.col===c?'pick':''}"></button>`}
function toolsPalette(){return `<div class="palette">${palette.map(chip).join('')}<label class="picker" aria-label="Custom color"><input type=color id="customcolor" value="${ed.col}"></label></div>`}
function branch(d){let a=[d],ids=new Set([d.id]);for(let p of ed.parts)if(ids.has(p.parent)){a.push(p);ids.add(p.id)}return a}
function reorder(){let a=[],left=ed.parts.slice();while(left.length){let j=left.findIndex(d=>!d.parent||a.some(p=>p.id===d.parent));if(j<0){left[0].parent=null;j=0}a.push(left.splice(j,1)[0])}ed.parts=a}
function rangeRow(id,title,l,h,v,step=.01){return `<label class="mt"><span class="between">${esc(title)}<span id="v${id}">${Math.round(v*100)/100}</span></span><input type="range" id="${id}" min="${l}" max="${h}" step="${step}" value="${v}"></label>`}
function details(){
if(selected()?.rg){ed.mode=6;ed.tab='region';return studioUI()}if(isKit(selected())){ed.mode=7;ed.kview='tune';return studioUI()}
let d=selected(),b=extent(d.p),l=max(b.w,b.h),all=branch(d),s=snapEdit();studioPrev={snap:s,ids:all.map(o=>o.id),org:copy(all)};
modal('Part details',`<div class="grid"><label>Role<select id="pRole">${opt(roles,roleIndex(d.type))}</select></label><label>Volume<select id="pForm">${opt(forms,d.form)}</select></label><label>Material<select id="pMat">${opt(finishes,d.mat)}</select></label><label>Joint axis<select id="pAxis">${opt(['Auto','X','Y','Z','Fixed'],['Auto','X','Y','Z','Fixed'].indexOf(d.axis))}</select></label></div>
${rangeRow('pThick','Depth',.006,max(l,d.dep*1.2),d.dep,.005)}${rangeRow('pScale','Scale with children',.25,2,1)}${rangeRow('pZ','Move toward camera',-ed.span*.38,ed.span*.38,0)}${rangeRow('pAngle','Rotate in view',-180,180,0,1)}${rangeRow('pTilt','Tilt in depth',-180,180,0,1)}
${rangeRow('pTaper','Taper',-1.8,1.8,d.taper*l)}${rangeRow('pBend','Bend',-1.6,1.6,d.bend*l)}${rangeRow('pSwing','Animation range',0,2,d.swing)}
<div class="row mt">${btn('detailsCancel','Cancel')}${btn('detailsSave','Apply','ok','main')}</div>`,d.type+' • '+all.length+' linked',()=>{close(true);studioPrev=null})}
function applyDetails(){let {snap,org}=studioPrev,v=id=>+$('p'+id).value,d=selected(),b=extent(d.p),l=max(b.w,b.h),q=Q().setFromAxisAngle(ed.dir,deg(v('Angle'))).multiply(Q().setFromAxisAngle(ed.right,deg(v('Tilt')))),k=v('Scale'),z=v('Z'),o=V(...d.joint);
checkpoint(snap);for(let m of org){let a=ed.parts.find(i=>i.id===m.id);
for(let key of ['pos','joint'])a[key]=V(...m[key]).sub(o).multiplyScalar(k).applyQuaternion(q).add(o).addScaledVector(ed.dir,z).toArray();
a.q=q.clone().multiply(Q(...m.q)).toArray();a.p=m.p.map(([x,y])=>[x*k,y*k]);if(m.mods)a.mods=m.mods.map(q=>({cut:q.cut,p:q.p.map(([x,y])=>[x*k,y*k])}));a.dep=m.dep*k;a.bend=m.bend/k;a.taper=m.taper/k}
set(d,{dep:v('Thick')*k,type:roles[v('Role')],axis:['Auto','X','Y','Z','Fixed'][v('Axis')],form:v('Form'),swing:v('Swing'),mat:v('Mat'),taper:v('Taper')/(l*k),bend:v('Bend')/(l*k)});syncPairs(branch(d));studioPrev=null;close(true);rebuild();studioUI()}
function layerMenu(attach){let d=selected(),invalid=attach?pruneBranch(d):[];
modal(attach?'Attach to…':'Parts',`<div class="stack">${attach?btn('parent:root','Independent root','box'):''}${ed.parts.map((p,i)=>invalid.includes(p)?'':`<button class="layer btn ${p===d?'selected':''}" data-do="${attach?'parent':'pick'}:${p.id}"><em style="background:${p.col}"></em><span class="grow">${p.type} ${i+1}</span>${twin(p)?I("flip",16):""}<span class="small muted">${p.parent?'On '+(ed.parts.findIndex(z=>z.id===p.parent)+1):'Root'}</span>${I('next',16)}</button>`).join('')}</div>`,attach?'Keep the current pivot':'Select to edit')}
function studioAction(a,k){
if(isFirst()&&firstAction(a,k))return;if(!ed.lesson&&artAct(a,k))return;if(!ed.lesson&&soulAct(a,k))return;let e=ed,d=selected(),n=e.parts.length;
switch(a){
case 'exitStudio':if(e.lesson)return endLesson(false);return studioLeave();
case 'leave':if(ed?.h)draftDrop(ed.h.id);return leaveStudio();
case 'fGuide':return firstDraw();
case 'finish':return nameCreation();
case 'commit':return commit();case 'commitGo':commit();if(mode==='home'){if(db.ending)return atlas();return brief(nextStage())}return;
case 'layers':return layerMenu(false);
case 'attach':return layerMenu(true);
case 'studioGuide':return studioHelp();
case 'pick':if(e.mode===5)rebuild();e.pin=null;e.sel=k;e.mode=1;close(true);break;
case 'parent':{let v=k==='root'?null:k;if(ed.mirror&&twin(d)&&pruneBranch(d).some(p=>p.id===otherParent(v,mirrorSpec(d))))return toast('Choose a parent outside both branches.');if(d.rg)return toast('Slide bones with the gold diamond in Body.');checkpoint();d.parent=v;syncPairs([d],'parent')}reorder();close(true);rebuild();break;
case 'col':e.col=k;break;
case 'fit':return fit();
case 'view':e.yaw=[0,PI/2,0,PI][k];e.pitch=+k===2?1.566:0;return fit();
case 'zoom':e.span=clamp(e.span*(+k>0?.8:1.25),.18,55);return studioCamera();
case 'undo':case 'redo':{if(e.lesson)return a==='undo'?lessonBack():null;let src=e[a],dest=e[a==='undo'?'redo':'undo'];if(src.length){dest.push(snapEdit());e.dirty=true;restoreEdit(src.pop())}return}
case 'tool':if(!n&&+k&&+k!==6)return;let prev=e.mode;if(prev===+k&&!isWide()&&k>5){e.slim=!e.slim;break}e.slim=false;e.mode=+k;peel=+k===6?peel:0;if(prev===6&&+k!==6)rebuild();if(+k===5&&d?.rg)e.sel=e.sel;e.pin=null;if(prev===5){rebuild()}if(e.mode===5)fit();break;
case 'anim':e.anim=+k;break;
case 'swing':e.atk=.48;sound('block',.27,1.17);return;
case 'mirrorMode':e.mirror=!e.mirror;if(e.mirror)e.guides=true;toast(e.mirror?(twin(d)?'Mirror on · Both parts will change':'Mirror on · '+axisNames[e.axis]):'Mirror off · Edit one side',1250);break;
case 'drawDepth':return modal('Volume',`<p>Depth is a fraction of the shorter side of each new outline.</p>${rangeRow('drawSize','Depth',.04,.85,e.depth)}<p class="small muted"></p>${rangeRow('tubeWidth','Sweep brush width',5,85,e.tube,1)}<p class="small muted">The pen’s average pressure also adjusts inflation. You can change any part in Details later.</p>${btn('close','Done','ok','main wide mt')}`);
case 'duplicate':case 'mirror':cloneTree(d,a==='mirror');break;
case 'details':return details();
case 'detailsCancel':case 'detailsSave':if(a==='detailsSave')return applyDetails();close(true);studioPrev=null;break;
case 'flood':return forgeFill();case 'wipePaint':checkpoint();d.strokes=[];syncPaint(d);break;
case 'delete':return promptYes('Remove this part?',pruneBranch(d).length+' part(s) will be removed'+(e.mirror&&twin(d)?' across both sides':'')+'. You can undo this.','cut','Remove');
case 'cut':{checkpoint();let ar=pruneBranch(d);for(let p of ar)if(twin(p))detachPair(p);e.parts=e.parts.filter(p=>!ar.includes(p));e.sel=e.parts[0]?.id||'';if(!e.parts.length){e.type=e.form=0;e.mode=6;e.tab='limbs'}else if(ar.some(isRig)&&!rootRig(e.parts)){let r=e.parts.find(isRig);if(r)r.rg.dna={...dnaDefaults,...ar.find(p=>p.rg?.dna)?.rg.dna}}rebuild();close(true);break}
default:return extraStudioAction(a,k)}
studioUI()}
function leaveStudio(){if(ed.from==='home'&&hero())sanctuary();else cover()}
function nameCreation(){if(pkAsk())return;if(ed.parts.length&&!db.team.some(q=>q.id===ed.h.id))return bornStart();modal('Name your creation',`<label>Name<input class="wide mt" id="cname" type="text" maxlength="22" value="${esc(ed.h.name)}" placeholder="Puddle"></label><p class="muted">${ed.parts.length} parts · ${(ed.model.mo||prepMotion(ed.model)).legs.length||'No'} legs · ${ed.model.fly} wings</p><div class="stack mt">${btn('commitGo','Save and start the story','compass','main')}${isNew()?'':btn('commit','Save and go home','home')}</div>`,isNew()?'Step 4 of 4 · Your first character':'Name and save')}
function commitAs(nm){let h=ed.h;delete thumbs['hero:'+h.id];let index=db.team.findIndex(q=>q.id===h.id);h.name=nm||'Puddle';if(index>=0&&ed.dirty)h.past=[h.parts,...h.past].slice(0,3);h.parts=copy(ed.parts);settleNature(h);h.symmetry={on:ed.mirror,axis:ed.axis,anchor:ed.anchor};pageNew=index<0;if(index<0){if(charm(8))train(h,320);index=db.team.length;db.team.push(h)}else db.team[index]=h;db.active=index;if(!h.parts.some(d=>d.id===h.part))h.part='';if(!available(h,h.discipline))h.discipline=0;save();draftDrop(h.id);posesDone();ed.dirty=false;heldOn=0;holdOn();return h}
function commit(){let h=commitAs($('cname').value.trim());if(pageNew){pageNew=false;if(newcomer())return startPage()}sanctuary();toast('Welcome home, '+h.name+'!')}

function sweepPoints(points,w){
let a=[],b=[],c=[];for(let p of points)if(!c.length||HY(p[0]-c.at(-1)[0],p[1]-c.at(-1)[1])>3)c.push(p);if(c.length<2)return [];
for(let i=0;i<c.length;i++){let [x,y,z]=c[i],[u,v]=c[max(0,i-1)],[s,t]=c[min(c.length-1,i+1)],ang=Math.atan2(t-v,s-u)+PI/2,r=w*(.31+.41*z);a.push([x+cos(ang)*r,y+sin(ang)*r,.5]);b.unshift([x-cos(ang)*r,y-sin(ang)*r,.5]);if(i===c.length-1)for(let j=1;j<=7;j++)a.push([x+cos(ang-PI*j/8)*r,y+sin(ang-PI*j/8)*r,.5])}
let ang=Math.atan2(c[1][1]-c[0][1],c[1][0]-c[0][0])-PI/2,r=w*(.31+.41*c[0][2]);for(let j=1;j<=7;j++)b.push([c[0][0]+cos(ang-PI*j/8)*r,c[0][1]+sin(ang-PI*j/8)*r,.5]);
return a.concat(b)}
function booleanStroke(pts,cut){
let d=selected();if(!d||pts.length<3)return;if(d.form>=10)return toast('Cut and Fuse work on drawn parts. Draw a shape on this one first.');let q=Q(...d.q),v=V(0,0,1).applyQuaternion(q),pos=V(...d.pos);
if(abs(v.dot(ed.dir))<.3)return toast('Rotate to face the selected part.');
if((d.mods?.length||0)>=12)return toast('This part has 12 edits. Add a separate part.');
let pl=new T.Plane().setFromNormalAndCoplanarPoint(v,pos),inv=q.invert();
let next=pts.filter((p,i)=>i%Math.ceil(pts.length/80)===0).map(([x,y])=>{let z=cast(x,y).ray.intersectPlane(pl,V()).sub(pos).applyQuaternion(inv),a=1+d.taper*z.y;return [((d.flip?-z.x:z.x)-d.bend*z.y*z.y)/(abs(a)<.1?.1:a),z.y]});
let old=extent(outlinePoints(d)),b=extent(next);
if(b.c<old.a||b.a>old.c||b.d<old.b||b.b>old.d)return toast('Overlap the selected part with your loop.');
let a=copy(d);a.form=0;(a.mods??=[]).push({p:next,cut});
if(ed.mirror&&!twin(d)){
 let spec=mirrorSpec(),loc=Q(...d.q),sg=d.flip?-1:1;
 let second=next.map(([x,y])=>{let w=V(sg*(x*(1+d.taper*y)+d.bend*y*y),y,0).applyQuaternion(loc).add(pos),z=reflectV(w,spec).sub(pos).applyQuaternion(inv),f=1+d.taper*z.y;return [(sg*z.x-d.bend*z.y*z.y)/(abs(f)<.1?.1:f),z.y]});
 let r=extent(second);if(r.c>=old.a&&r.a<=old.c&&r.d>=old.b&&r.b<=old.d&&abs(r.x-b.x)+abs(r.y-b.y)>.0001){if(a.mods.length>=12)return toast('A mirrored cut needs two free edits.');a.mods.push({p:second,cut})}
}
let geo=inflate(contours(a),a.dep,49,modPoints(a));if(!geo)return toast('That would erase the whole part.');geo.dispose();
checkpoint();d.mods=a.mods;d.form=0;syncPairs([d]);rebuild();studioUI();toast(cut?'Opening cut':'Shapes joined',1200)}



// A stored reflection is a world-space plane plus a local X flip. The latter keeps
// the part's mesh, paint UVs, taper and Boolean history in a single coordinate frame.
const axisNames=['Left / right','Up / down','Front / back'],axisLetters='XYZ';
function atPart(id){return id&&ed.parts.find(p=>p.id===id)}
function twin(d){let t=atPart(d?.twin);return t&&t!==d&&t.twin===d.id?t:null}
function focusCenter(){return atPart(ed.anchor)||ed.parts[0]}
function originOf(d){return d?V(...d.pos):V()}
function mirrorSpec(d=null){
 let f=d&&twin(d),idx=f?d.ma:ed.axis,i=Number.isInteger(idx)&&idx>=0&&idx<=2?idx:0;
 let a=f?atPart(d.maRoot):focusCenter(),v=originOf(a);
 if(!f&&!ed.anchor&&twin(a)&&a.ma===i){v.setComponent(i,(a.pos[i]+twin(a).pos[i])*.5);a=null}
 if(f&&!a)v.setComponent(i,Number.isFinite(d.mc)?d.mc:(d.pos[i]+f.pos[i])/2);
 return {i,c:v.getComponent(i),v,root:a?.id||''}
}
function reflectV(v,spec){let v2=v.clone();return v2.setComponent(spec.i,2*spec.c-v.getComponent(spec.i))}
function mirrorQ(q,i){let v=Q(q[0],-q[1],-q[2],q[3]);
 if(i===1)v.premultiply(Q(0,0,1,0));if(i===2)v.premultiply(Q(0,1,0,0));return v.normalize().toArray()}
function mirrorPos(a,spec){let r=a.slice();r[spec.i]=2*spec.c-r[spec.i];return r}
function detachPair(d){let k=twin(d);for(let a of k?[k,d]:[d]){delete a.twin;delete a.ma;delete a.maRoot;delete a.mc;a.solo=true}}
function connectParts(d,r,spec){for(let x of [d,r]){x.twin=x===d?r.id:d.id;x.ma=spec.i;x.mc=spec.c;x.maRoot=[d.id,r.id].includes(spec.root)?'':spec.root;delete x.solo}}
function otherParent(parent,spec){
 let p=atPart(parent),t=twin(p);
 if(t&&p.ma===spec.i&&abs(mirrorSpec(p).c-spec.c)<.0001)return t.id;
 return parent||null
}
function mirroredData(d,id,spec,parent=otherParent(d.parent,spec)){
 let r=copy(d);set(r,{id,parent,flip:!d.flip,q:mirrorQ(d.q,spec.i),pos:mirrorPos(d.pos,spec),joint:mirrorPos(d.joint,spec)});
 connectParts(d,r,spec);if(d.rg)r.rg=mirrorRig(d.rg);return r
}
function findLegacyPairs(){
 // Recognize older mirrored saves, without changing their volumes or artwork.
 let p=ed.parts;if(p.length<3)return;
 let spec={i:0,c:p[0].pos[0],root:p[0].id},tol=max(.00005,dimensions(p).total*.00004);
 for(let d of p){if(d.solo||twin(d)||abs(d.pos[0]-spec.c)<tol)continue;
 let r=p.find(x=>x!==d&&!twin(x)&&!x.solo&&d.type===x.type&&d.p.length===x.p.length&&abs(d.dep-x.dep)<tol&&
 x.pos.every((c,i)=>abs(c-(i?d.pos[i]:2*spec.c-d.pos[i]))<tol)&&
 abs(extent(x.p).w-extent(d.p).w)+abs(extent(x.p).h-extent(d.p).h)<tol);
 if(r){connectParts(d,r,spec);if(d.parent===r.parent&&twin(atPart(d.parent))){let par=atPart(d.parent);(abs(d.pos[0]-par.pos[0])<abs(r.pos[0]-par.pos[0])?r:d).parent=par.twin}}
 }
 reorder()
}
function syncPairs(parts,kind='all'){
 if(!ed.mirror)return;
 let ids=new Set(parts.map(p=>p.id)),others=[];
 for(let d of parts){let t=twin(d);if(!t||ids.has(t.id))continue;
 let spec=mirrorSpec(d);
 if(kind==='shift'||kind==='pivot'){
   t.joint=mirrorPos(d.joint,spec);if(kind==='shift')t.pos=mirrorPos(d.pos,spec)
 }else if(kind==='parent'){t.parent=otherParent(d.parent,spec)}
 else if(kind==='role')t.type=d.type;
 else if(kind==='ink'){t.col=d.col;t.strokes=copy(d.strokes);for(let k of ['two','ar'])if(d[k]===undefined)delete t[k];else t[k]=d[k]}
 else {let pa=t.parent;Object.assign(t,mirroredData(d,t.id,spec,pa))}
 others.push(t)
 }
 return others
}
function updatePoses(){for(let {a,piv,d} of ed.model.list){let p=atPart(d.parent);piv.position.copy(V(...d.joint));if(p)piv.position.sub(V(...p.joint));a.position.copy(V(...d.pos).sub(V(...d.joint)))}ed.model.root.updateMatrixWorld(true);ed.hints=null}
function syncPaint(d){refreshPart(d);let t=twin(d);if(ed.mirror&&t){if(d.flip!==t.flip){syncPairs([d],'ink');refreshPart(t)}else{syncPairs([d]);rebuild()}}}
function pruneBranch(d){let arr=branch(d);if(ed.mirror&&twin(d))arr=[...new Set([...arr,...branch(twin(d))])];return arr}
function cloneTree(d,reflect){
 let ar=branch(d),map=new Map(ar.map(p=>[p.id,uid()])),spec=ar.some(isRig)?mirrorSpec({ma:0}):mirrorSpec();if(ar.some(isRig)){spec.i=0;spec.c=ed.parts[0].pos[0]}
 if(ed.parts.length+ar.length>MAXP)return toast('A creation holds up to '+MAXP+' parts.');
 if(reflect&&ar.some(p=>twin(p)))return toast('This branch already has a pair. Use Mirror to edit both sides.');
 checkpoint();
 for(let orig of ar){
 let parent=map.get(orig.parent)||(reflect?otherParent(orig.parent,spec):orig.parent)||null;
 let r;
 if(reflect)r=mirroredData(orig,map.get(orig.id),spec,parent);
 else {
  r=copy(orig);set(r,{id:map.get(orig.id),parent,twin:map.get(orig.twin)||null,maRoot:map.get(orig.maRoot)||''});
  let off=ed.right.clone().multiplyScalar(ed.span*.065);
  for(let key of ['pos','joint'])r[key]=V(...r[key]).add(off).toArray();
  if(Number.isFinite(r.mc))r.mc+=off.getComponent(r.ma);
  if(!r.twin)r.solo=true
 }
 ed.parts.push(r)
 }
 {let top=atPart(map.get(d.id));if(top.rg){capture(top,ed.parts);layout(ed.parts)}}
 ed.sel=map.get(d.id);if(reflect){ed.mirror=true;toast(simple()?'On both sides.':'Linked across '+axisNames[spec.i].toLowerCase(),1400)}
 rebuild()
}
function guideSpec(){return ([1,2,3].includes(ed.mode)||ed.mode===0&&ed.form>=4)&&ed.mirror&&twin(selected())?mirrorSpec(selected()):mirrorSpec()}
function planeGuide(spec,ref){
 // Projection of the intersection between the mirror plane and the drawing plane.
 let a=ed.right.getComponent(spec.i),b=-ed.up.getComponent(spec.i),len=HY(a,b),v=spec.v.clone(),c=screen(v);
 if(ref&&len>.001){
 let delta=ref.clone().sub(v).dot(ed.dir),adj=ed.dir.clone().multiplyScalar(delta);
 adj.addScaledVector(ed.right,-a*adj.getComponent(spec.i)/(len*len));
 let dd=delta*ed.dir.getComponent(spec.i);
 adj.addScaledVector(ed.up,b*dd/(len*len));c=screen(v.add(adj))
 }
 return {x:c.x,y:c.y,u:len>.001?a/len:1,v:len>.001?b/len:0,len,spec}
}
function axisDist(p,g){return (p[0]-g.x)*g.u+(p[1]-g.y)*g.v}
function flipPixel(p,g){let a=2*axisDist(p,g);return [p[0]-a*g.u,p[1]-a*g.v,p[2]]}
function mirrorOutline(points,g){
 let values=points.map(p=>axisDist(p,g)),s=max(...values)>=-min(...values)?1:-1,keep=[];
 // Join the two ends of the chosen half along the mirror plane.
 let prev=points[points.length-1],a=s*axisDist(prev,g);
 for(let p of points){let b=s*axisDist(p,g);
 if((a<0)!==(b<0)){let t=a/(a-b);keep.push([mix(prev[0],p[0],t),mix(prev[1],p[1],t),p[2]])}
 if(b>=0)keep.push(p);prev=p;a=b}
 if(keep.length<2)return points;
 let f=0,score=Infinity;
 for(let i=0;i<keep.length;i++){
 let p=keep[i],q=keep[(i+1)%keep.length],k=(abs(axisDist(p,g))+abs(axisDist(q,g))+.1)/(HY(q[0]-p[0],q[1]-p[1])+.01);
 if(k<score){score=k;f=i+1}}
 let a1=keep.slice(f).concat(keep.slice(0,f));return a1.concat(a1.slice().reverse().map(p=>flipPixel(p,g))).filter((p,i,a)=>{let q=a[(i+1)%a.length];return HY(q[0]-p[0],q[1]-p[1])>.02})
}
function guideMenu(){
 let e=ed,d=selected(),o=focusCenter(),n=e.parts.length;
 let togg=(a,title,yes)=>btn(a,title,yes?'ok':'','btn '+(yes?'on':''));
 modal('Symmetry & guides',`<div class="stack guideForm">
 <div class="row">${togg('gopt:guides','Axes',e.guides)}${togg('gopt:snap','Snap',e.snap)}${togg('gopt:suggest','Pins',e.suggest)}</div>
 <label>Mirror plane<select id="planeMode">${opt(axisNames,ed.axis)}</select></label>
 <div><b>Center</b><div class="row mt">${togg('center:body','Body',!e.anchor)}${btn('center:part',d?'Use '+d.type+' '+(e.parts.indexOf(d)+1):'Selected part','target','btn '+(d&&o===d&&e.anchor?'on':''),off(!n))}</div>
 <p class="small muted">${e.anchor&&o?'The guide follows '+o.type+' '+(e.parts.indexOf(o)+1)+'.':'The crosshair marks the first body’s center.'} Snap pulls nearby shapes to the axes. Blue pins suggest attachment points.</p></div>
 <label>When Mirror is on<select id="pairMode">${opt(['Auto','Linked pair','One centered piece'],e.pairMode)}</select></label>
 <div class="small muted">Auto joins a shape that crosses the axis. For a freehand half, start and end at the line. Draw to one side for a pair. View the plane straight on to join halves.</div>
 <div class="small muted">Linked parts remember their original plane. Switch Mirror off to make independent edits. Turning it back on applies future edits to both.</div>
 ${btn('close','Done','ok','main wide')}</div>`,'Drawing board')
}



const presetNames=['Freehand','Oval','Rectangle','Rounded','Triangle','Diamond','Star','Circle','Square','Capsule','Shield','Drop','Heart','Leaf','Crescent','Bolt','Hexagon','Cross','Cloud','Wing'];
function presetPoints(kind,x,y,w,h){
 let ar=[],dot=(nx,ny)=>ar.push([nx,ny]),steps=(n,f)=>{for(let i=0;i<n;i++)f(i*TAU/n,i)},rect=(a,b)=>[[-a,-b],[a,-b],[a,b],[-a,b]];
 switch(kind){
 case 1:case 7:steps(64,t=>dot(cos(t),sin(t)));break;
 case 2:case 8:ar=rect(1,1);break;
 case 3:case 9:{let r=min(w,h)*(kind===3?.26:.5),a=2*r/w,b=2*r/h;
 for(let i=0;i<4;i++)for(let j=0;j<=12;j++){let t=(i+j/12)*PI*.5;dot((i===0||i===3?1:-1)*(1-a)+a*cos(t),(i<=1?1:-1)*(1-b)+b*sin(t))}break}
 case 4:ar=[[0,-1],[1,1],[-1,1]];break;
 case 5:ar=[[0,-1],[1,0],[0,1],[-1,0]];break;
 case 6:steps(10,(t,i)=>dot(sin(t)*(i%2?.48:1),-cos(t)*(i%2?.48:1)));break;
 case 10:ar=smoothPath([[0,-1],[.46,-.81],[1,-.77],[.92,.32],[.54,.74],[0,1.07],[-.54,.74],[-.92,.32],[-1,-.77],[-.46,-.81]],1);break;
 case 11:steps(64,t=>dot(sin(t)*Math.pow(max(0,1-cos(t)),.53),-cos(t)));break;
 case 12:steps(72,t=>dot(sin(t)**3,-(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))));break;
 case 13:steps(50,t=>dot(sin(t)*abs(sin(t))**.6,-cos(t)));break;
 case 14:for(let i=0;i<=32;i++){let t=PI*i/32;dot(-sin(t)+.55*abs(cos(t)),-cos(t))}for(let i=1;i<32;i++){let t=PI*i/32;dot(.55-.82*sin(t),cos(t))}break;
 case 15:ar=[[.13,-1],[.86,-1],[.12,-.14],[1,-.14],[-.65,1],[-.16,.16],[-1,.16]];break;
 case 16:steps(6,t=>dot(cos(t),sin(t)));break;
 case 17:ar=[[-.38,-1],[.38,-1],[.38,-.38],[1,-.38],[1,.38],[.38,.38],[.38,1],[-.38,1],[-.38,.38],[-1,.38],[-1,-.38],[-.38,-.38]];break;
 case 18:ar=smoothPath([[-1,.43],[-1,-.15],[-.7,-.46],[-.445,-.29],[-.44,-.72],[0,-1.2],[.44,-.72],[.445,-.29],[.7,-.46],[1,-.15],[1,.43],[.85,.77],[-.85,.77]],3);break;
 case 19:ar=smoothPath([[-1,.69],[-.67,-.3],[-.03,-.61],[1,-1],[.81,-.32],[.42,-.13],[.94,-.24],[.51,.42],[.12,.4],[.55,.5],[.14,.96],[-.54,1]],1);break;
 default:return []
 }
 let b=extent(ar);return ar.map(([u,v])=>[x+(u-b.x)*w/b.w,y+(v-b.y)*h/b.h,.5])
}
function shapeIcon(i){
 if(i===0)return I('pen',22);
 let points=presetPoints(i,12,12,20,i===1?14:i===2?15:i===3?16:i===9?10:20);
 return `<svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><path d="M${points.map(p=>p.slice(0,2).map(z=>z.toFixed(2)).join(' ')).join('L')}Z" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" fill="currentColor" fill-opacity=".09"/></svg>`
}
function shapeBtn(i,small=false){let name=presetNames[i];
 return btn('shape:'+i,shapeIcon(i)+(small?'':'<span>'+name+'</span>'),'','shapeKey '+(ed.shape===i?'chosen':''),`aria-label="${name}" title="${name}" aria-pressed="${ed.shape===i}"`)}
function tray(){let e=ed,ids=[0,1,2,3,4,6];if(!ids.includes(e.shape))ids[5]=e.shape;
 return `<div class="tray">${ids.map(i=>shapeBtn(i,true)).join('')}${btn('shapeMenu','Shapes','add','moreShape')}</div>`}
function shapeMenu(){modal('Drawing shapes',`<div class="grid shapes">${presetNames.map((s,i)=>shapeBtn(i)).join('')}</div>
 <div class="row mt">${btn('outward:0','Corner to corner','','btn '+(!ed.outward?'on':''))}${btn('outward:1','Center out','target','btn '+(ed.outward?'on':''))}</div>
 <p class="muted small">Drag in any direction to fit the box. Circle and Square keep equal sides. Use Move to stretch, resize or rotate after drawing. Sweep uses Freehand.</p>`,'Drag to fit')}
function shapeBounds(s,g){
 let e=ed,x=s.x,y=s.y,a=s.sx-x,b=s.sy-y,k=e.outward?2:1,kind=e.shape;
 if(kind===7||kind===8){let l=max(abs(a),abs(b));a=(Math.sign(a)||1)*l;b=(Math.sign(b)||1)*l}
 let cx=x+(e.outward?0:a*.5),cy=y+(e.outward?0:b*.5),w=max(.01,abs(a)*k),h=max(.01,abs(b)*k);
 if(e.snap&&e.form<4&&g.len>.999){
 let t=axisDist([cx,cy],g),u=(cx-g.x)*-g.v+(cy-g.y)*g.u;
 if(abs(t)<7){cx-=g.u*t;cy-=g.v*t}
 if(abs(u)<7){cx+=g.v*u;cy-=g.u*u}
 }
 return {cx,cy,w,h}
}
function pinsForRole(role){
 switch(role){
 case 'Arm':return [['Body',.16,.29,'Shoulder'],['Body',.84,.29,'Shoulder']];
 case 'Leg':return [['Body',.29,.84,'Hip'],['Body',.71,.84,'Hip']];
 case 'Foot':return [['Leg',.5,.84,'Ankle']];
 case 'Hand':case 'Weapon':case 'Shield':return (role==='Hand'?[]:[['Hand',.5,.6,'Grip']]).concat([['Arm',.5,.85,'Wrist']]);
 case 'Head':return [['Body',.5,.1,'Neck']];
 case 'Eye':return [['Head',.30,.43,'Eye'],['Head',.70,.43,'Eye']];
 case 'Horn':return [['Head',.27,.18,'Crown'],['Head',.73,.18,'Crown'],['Head',.5,.09,'Crown']];
 case 'Jaw':return [['Head',.5,.77,'Jaw']];
 case 'Wing':return [['Body',.17,.33,'Wing'],['Body',.83,.33,'Wing']];
 case 'Tail':return [['Body',.5,.83,'Tail'],['Body',.13,.68,'Tail'],['Body',.87,.68,'Tail']];
 case 'Wheel':return [['Body',.22,.81,'Axle'],['Body',.78,.81,'Axle']];
 case 'Tentacle':return [['Body',.2,.74,'Base'],['Body',.5,.85,'Base'],['Body',.8,.74,'Base']];
 default:return [['Selected',.5,.16,'Top'],['Selected',.2,.5,'Side'],['Selected',.8,.5,'Side'],['Selected',.5,.84,'Base'],['Selected',.5,.5,'Center']]
 }
}
function meshBox(d){
 let a=ed.model.nodes[d.id].a,src=a.geometry.attributes.position,pt=V(),pos=[];
 for(let i=0;i<src.count;i+=max(1,Math.floor(src.count/900))){pt.fromBufferAttribute(src,i).applyMatrix4(a.matrixWorld).project(cam);pos.push([(1+pt.x)*W*.5,(1-pt.y)*H*.5])}
 return extent(pos)
}
function hitPart(d,x,y){return cast(x,y).intersectObject(ed.model.nodes[d.id].a,false)[0]}
function suggestions(){
 let e=ed;if(!e.parts.length||!e.suggest||simple()||e.form>=4||e.mode!==0||e.lesson||e.over&&hasRig())return [];
 let key=[e.type,e.sel,e.yaw,e.pitch,e.span,...e.target.toArray(),W,H,visibleBounds().mid].join('|');
 if(e.hints?.key===key)return e.hints.items;
 let items=[],bounds={},role=roles[e.type],pref=pinsForRole(role),sel=selected();
 for(let [type,rx,ry,name] of pref){
 let parents=type==='Selected'?[sel]:e.parts.filter(p=>p.type===type);
 if(!parents.length)parents=[e.parts.find(p=>p.type==='Body')||sel];
 if(parents.includes(sel))parents=[sel,...parents.filter(a=>a!==sel)];
 for(let p of parents.slice(0,4)){
 if(!p)continue;let b=bounds[p.id]??=meshBox(p);
 let ax=b.a+b.w*rx,ay=b.b+b.h*ry;
 if(['Ankle','Wrist'].includes(name)){
  let j=screen(V(...p.joint)),dx=b.x-j.x,dy=b.y-j.y,t=.4/max(abs(dx)/max(1,b.w),abs(dy)/max(1,b.h),.01);
  if(HY(dx,dy)>1){ax=b.x+t*dx;ay=b.y+t*dy}
 }
 for(let k of [1,.82,.58,.32,0]){
 let x=mix(b.x,ax,k),y=mix(b.y,ay,k);if(items.some(p=>HY(p.x-x,p.y-y)<17))break;
 let h=hitPart(p,x,y);if(!h)continue;
 items.push({x,y,id:p.id,point:h.point.clone(),name});break}
 if(items.length===6)break
 }
 if(items.length===6)break
 }
 e.hints={key,items};return items
}
function nearPin(x,y,limit=16){
 let best=null;for(let p of suggestions()){let d=HY(p.x-x,p.y-y);if(d<limit){best=p;limit=d}}return best
}
function surfaceRef(x,y){let h=hit(x,y);return h?{id:h.object.userData.id,point:h.point.clone()}:null}
function refForShape(s,pts){
 if(s.origin)return s.origin;
 if(!ed.parts.length)return null;
 let b=extent(pts),list=[[b.x,b.y],...pts.filter((_,i)=>i%Math.ceil(pts.length/12)===0)];
 for(let [x,y] of list){let p=surfaceRef(x,y);if(p)return p}
 return null
}
function sketchPlan(s,final=false){
 let e=ed,preset=e.shape&&e.form!==3,ref=s.origin,spec=guideSpec(),g=planeGuide(spec,ref?.point||e.target);
 let pts=s.pts,box;
 if(preset){box=shapeBounds(s,g);pts=presetPoints(e.shape,box.cx,box.cy,box.w,box.h)}
 else if(e.form===3)pts=sweepPoints(pts,e.tube);
 if(!pts.length)return null;
 if(!ref&&e.parts.length&&e.form<4&&preset)ref=refForShape(s,pts);
 let base=ref?.point||e.target;
 g=planeGuide(spec,base);
 let pair=false,joined=false,ghost=null;
 if(e.mirror&&e.want==='Head'&&e.parts.length&&easyOn())pts=headHome(pts,g);
 if(e.mirror&&e.form<4&&pts.length>=2&&!(e.parts.length&&easyOn()&&(wantOne(e.want)||looseFace(e.want,g)))){
 let distances=pts.map(p=>axisDist(p,g)),l=min(...distances),r=max(...distances),mid=(l+r)/2;
 let joins=l<=1&&r>=-1||(!preset&&(q=>abs(distances[0])<q&&abs(distances.at(-1))<q)(min(11,(r-l)*.3)));
 joined=g.len>.9999&&e.pairMode!==1&&(e.pairMode===2||joins||!e.parts.length);if(joined&&overOn()){let q=coverPlan(pts);if(q.length&&q.every(z=>twin(z.host)))joined=false}
 if(g.len<.0001&&!e.parts.length&&e.pairMode!==1)return {pts,pair:false,spec,joined:false,ghost:null,ref,base,g,box};
 if(joined){
 let horiz=abs(g.u)>.9999||abs(g.v)>.9999,ok=abs(g.u)>.9999?![14,15,19].includes(e.shape):[1,2,3,5,7,8,9,14,16,17].includes(e.shape);
 if(preset){pts=pts.map(([x,y,z])=>[x-mid*g.u,y-mid*g.v,z]);if(!horiz||!ok)pts=mirrorOutline(pts,g)}
 else if(l*r>0&&min(abs(l),abs(r))>10&&(e.pairMode===2||!e.parts.length)){
   pts=pts.map(([x,y,z])=>[x-mid*g.u,y-mid*g.v,z]);pts=mirrorOutline(pts,g)
 }else if(pts.length>=3)pts=mirrorOutline(pts,g)
 }else{
 pair=true;
 if(!final){let step=Math.ceil(pts.length/200),b=extent(pts),dep=depthFor(b,s);
 let v=base.clone().addScaledVector(e.dir,ref?-dep*.28:0);
 ghost=pts.filter((p,i)=>i%step===0).map(([x,y])=>{let d=screen(reflectV(plane(x,y,v),spec));return [d.x,d.y]})}
 }
 }
 return {pts,pair,spec,joined,ghost,ref,base,g,box}
}
function depthFor(b,s,thin=1e9){return max(.009,min(b.w,b.h,thin)*ed.span/H*ed.depth*clamp(.78+.44*s.pts.reduce((a,v)=>a+(v[2]||.5),0)/s.pts.length,.72,1.25))}
function finishShape(s){
 let e=ed,n=e.parts.length;
 if(e.lesson)return drawLesson(s);
 let r=extent(s.pts);
 if(max(r.w,r.h)<6&&simple()&&!e.lesson){e.pin=null;if(!(e.want==='Eye'&&n&&!hasHull()&&tapEye(s)))return;r=extent(s.pts)}
 if(max(r.w,r.h)<6){if(e.form>=4)return;
 let h=nearPin(s.x,s.y,21)||surfaceRef(s.x,s.y);
 if(e.pin&&HY(screen(e.pin.point).x-s.x,screen(e.pin.point).y-s.y)<12)h=null;
 e.pin=h;if(h)e.sel=h.id;studioUI();return}
 let plan=sketchPlan(s,true);if(!plan)return;
 if(overOn()){let c=coverPlan(plan.pts);if(c.length)return layCover(c,plan,s);if(!plan.ref){plan.ref=nearBone(plan.pts);if(plan.ref)plan.base=plan.ref.point}}
 if(easyOn()&&n&&!overOn()&&!wantSeat(plan)){easyHost(plan);easySeat(plan)}let {pts,pair,spec,ref,base,joined}=plan,b=extent(pts);
 if(min(b.w,b.h)<3||pts.length<3)return toast('Drag a little wider to make a solid shape.');
 if(e.form>=4&&n)return booleanStroke(pts,e.form===4);
 if(n+(pair?2:1)>MAXP)return toast('A creation holds up to '+MAXP+' parts.');
 let p=pts.filter((p,i)=>i%Math.ceil(pts.length/144)===0).map(([x,y])=>[(x-b.x)*e.span/H,(b.y-y)*e.span/H]);
 if(p.length<3||poly(p)<b.w*b.h*.012*(e.span/H)**2)return toast('Try closing the shape.');
 if((!e.shape||e.form===3)&&p.length>9)p=smoothPath(p,1);
 let per=0;for(let i=0;i<pts.length;i++)per+=HY(pts[i][0]-pts[(i+1)%pts.length][0],pts[i][1]-pts[(i+1)%pts.length][1]);let dep=depthFor(b,s,e.shape?1e9:max(4,3.2*poly(pts)/max(1,per))),pos=plane(b.x,b.y,base);
 if(ref&&!plan.mid)pos.addScaledVector(e.dir,-dep*.28);
 if(joined)pos.setComponent(spec.i,spec.c);
 let parent=ref?.id||e.parts[0]?.id||null,joint=ref?ref.point.clone():!n?pos.clone():plane(pts[0][0],pts[0][1],pos);
 if(joined)joint.setComponent(spec.i,spec.c);
 if(easyOn()&&n)e.type=roles.indexOf(e.want&&!overOn()?e.want==='Ear'?'Horn':e.want:easyRole(p,pos,parent));
 {let P=n&&atPart(parent);if(P&&!P.rg&&!plan.fixed){let B=dimensions([P]),c=[];for(let x of [B.bb.min.x,B.bb.max.x])for(let y of [B.bb.min.y,B.bb.max.y])for(let z of [B.bb.min.z,B.bb.max.z])c.push(screen(V(x,y,z)));let x0=min(...c.map(v=>v.x)),x1=max(...c.map(v=>v.x)),y0=min(...c.map(v=>v.y)),y1=max(...c.map(v=>v.y)),inn=pts.filter(q=>q[0]>x0&&q[0]<x1&&q[1]>y0&&q[1]<y1).length/pts.length;if(inn<(['Eye','Jaw','Decoration'].includes(roles[e.type])?.12:.55))for(let v of [pos,joint])v.addScaledVector(e.dir,B.center.clone().sub(v).dot(e.dir))}}
 if(n)layPartTop(pts,dep,pos,overOn()?'Decoration':roles[e.type]);
 if(easyOn()&&n&&!e.want&&joined&&roles[e.type]==='Horn'&&extent(p).w>extent(p).h*.8)e.type=roles.indexOf('Decoration');
 let d=newPart(!n?'Body':overOn()?'Decoration':roles[e.type],p,pos.toArray(),dep,e.col,parent,joint.toArray(),cam.quaternion.toArray(),e.form===3?0:e.form);
 if(easyOn()&&n)easyTint(d);if(e.want==='Ear'&&d.type==='Horn')d.ear=1;let geo=makeGeo(d,25);if(geo.attributes.position.count<3){geo.dispose();toast('Try a simpler outline.');return}geo.dispose();
 checkpoint();e.parts.push(d);e.sel=d.id;e.fresh=d.id;
 if(pair){let r=mirroredData(d,uid(),spec);e.parts.push(r)}
 if(!n){e.type=2;toast(simple()?'That is the body. Now draw a head, arms or legs.':'Body ready. Choose a role or tap a blue pin.',1800)}
 rebuild();let wasFace=['Eye','Jaw'].includes(e.want);if(simple()&&!e.lesson)grewPart();studioUI();sound('click',.75,1.25);if(simple()){if(e.want&&n&&!overOn()||e.faceZ&&wasFace)wantLook(e.want);else if(!e.tv)glide(()=>easyRoom(!n))}
}



function editBox(d){
 let a=ed.model.nodes[d.id].a,b=a.geometry.boundingBox,z=0;
 let corners=[[b.min.x,b.max.y],[b.max.x,b.max.y],[b.max.x,b.min.y],[b.min.x,b.min.y]];
 let pts=corners.map(([x,y])=>screen(a.localToWorld(V(x,y,z)))),x=(pts[0].x+pts[1].x)/2,y=(pts[0].y+pts[1].y)/2;
 let mid=screen(a.localToWorld(b.getCenter(V()))),k=29/max(1,HY(x-mid.x,y-mid.y)),rot={x:x+(x-mid.x)*k,y:y+(y-mid.y)*k};
 let area=poly(pts.map(p=>[p.x,p.y]));return {pts,corners,mid,rot,x,y,ok:area>460&&abs(V(0,0,1).applyQuaternion(a.quaternion).dot(ed.dir))>.25}
}
function grabHandle(d,x,y){
 let b=editBox(d);if(!b.ok)return null;
 let i=-1,dist=14;
 for(let [j,p] of [...b.pts,b.rot].entries()){let r=HY(p.x-x,p.y-y);if(r<dist){i=j;dist=r}}
 if(i<0)return null;
 let q=Q(...d.q),n=V(0,0,1).applyQuaternion(q),pl=new T.Plane().setFromNormalAndCoplanarPoint(n,V(...d.pos)),o=screen(V(...d.joint));
 return {i,b,pl,q,o,original:copy(branch(d)),sx:1,sy:1,ang:0}
}
function changeHandle(s,finish=false){
 let h=s.handle,{i,b,pl,q,o}=h,x=s.x+s.dx,y=s.y+s.dy,d=s.d;
 if(i===4){
 let z=h.ang=Math.atan2(y-o.y,x-o.x)-Math.atan2(s.y-o.y,s.x-o.x);
 if(ed.snap&&abs(z-PI/12*round(z*12/PI))<.04)z=h.ang=PI/12*round(z*12/PI);
 let diff=Q().setFromAxisAngle(ed.dir,-z),pivot=V(...h.original[0].joint);
 h.wire=outlineWorld(d).map(v=>v.sub(pivot).applyQuaternion(diff).add(pivot));
 h.preview=b.pts.map(p=>({x:o.x+cos(z)*(p.x-o.x)-sin(z)*(p.y-o.y),y:o.y+sin(z)*(p.x-o.x)+cos(z)*(p.y-o.y)}));
 if(finish)for(let [j,a] of s.branch.entries()){
   let src=h.original[j];for(let k of ['pos','joint'])a[k]=V(...src[k]).sub(pivot).applyQuaternion(diff).add(pivot).toArray();
   a.q=diff.clone().multiply(Q(...src.q)).toArray()
 }
 }else{
 let a=ed.model.nodes[d.id].a,p=a.worldToLocal(cast(x,y).ray.intersectPlane(pl,V())),[ox,oy]=b.corners[(i+2)%4],[cx,cy]=b.corners[i];
 let k=h.sx=clamp((p.x-ox)/(cx-ox),.08,6),l=h.sy=clamp((p.y-oy)/(cy-oy),.08,6);
 if(ed.snap&&abs(k-l)<.055)h.sy=l=k;
 let sx=ox*(1-k),sy=oy*(1-l);
 h.wire=outlineWorld(d).map(v=>{let p=a.worldToLocal(v);return a.localToWorld(V(sx+k*p.x,sy+l*p.y,p.z))});
 h.preview=b.corners.map(([x,y])=>screen(a.localToWorld(V(sx+k*x,sy+l*y,0))));
 if(finish){
 let transform=pos=>{let w=a.worldToLocal(V(...pos));return a.localToWorld(V(sx+w.x*k,sy+w.y*l,w.z)).toArray()};
 for(let z of s.branch)for(let key of ['pos','joint'])z[key]=transform(z[key]);
 let scale=pts=>pts.map(([x,y])=>[x*k,y*l]);
 d.p=scale(d.p);for(let m of d.mods||[])m.p=scale(m.p);
 d.taper/=l;d.bend*=k/(l*l)
 }
 }
 if(finish)syncPairs(s.branch)
}
function studioDown(ev){
 if(ed.camTo)camSnap();let e=ed,{clientX:x,clientY:y}=ev;
 if(pointers.size>1){
 if(stroke?.snap)restoreEdit(stroke.snap);stroke=null;let [a,b]=[...pointers.values()];gesture={span:e.span,d:HY(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2,c:e.target.clone(),start:performance.now(),m:0};return}
 let m=(ev.pointerType==='pen'&&(ev.buttons&2))||ev.button===2||ev.pointerType==='touch'&&cfg().pen?4:e.mode;
 if(m===2&&simple()&&!e.lesson&&(e.cview||'idea')!=='paint')m=4;if(e.lesson&&m!==5&&m!==0)return;if(e.eyeTap&&e.mode===5){eyeTapAt(x,y);return}
 let h=hit(x,y),s=stroke={m,x,y,sx:x,sy:y,dx:0,dy:0,pts:[],yaw:e.yaw,pitch:e.pitch,id:ev.pointerId};
 if(m===4&&moldOn()&&moldDown(s,x,y,h))return;
 if(m>=6)return forgeDown(ev,m,h,s);
 if(m===3){if(e.linking){stroke=null;if(h)pinLink(h.object.userData.id);return}let d=pinAt(x,y);if(d){e.sel=d.id;studioUI()}else{s.m=4;if(h&&!atPart(h.object.userData.id)?.rg&&e.sel!==h.object.userData.id){e.sel=h.object.userData.id;studioUI()}return}}if(m===3&&(atPart(h?.object.userData.id)||selected())?.rg){s.m=4;if(h)toast('Bones bend at their own joints. Shape them in Body.',1500);return}
 if(m===0){
 let pin=e.form>=4?null:nearPin(x,y,ev.pointerType==='pen'?13:18);
 s.pts.push([x,y,ev.pointerType==='pen'?ev.pressure:.5]);s.origin=e.pin||pin||(h?{point:h.point.clone(),id:h.object.userData.id}:null);
 if(e.outward&&e.shape&&e.snap&&!e.lesson){let g=planeGuide(mirrorSpec(),s.origin?.point||e.target),a=axisDist([x,y],g),u=(x-g.x)*-g.v+(y-g.y)*g.u;
 if(abs(a)<10&&g.len>.99){s.x-=g.u*a;s.y-=g.v*a}if(abs(u)<10){s.x+=g.v*u;s.y-=g.u*u}}
 }
 if(m===2){let t=e.art||'paint';if(e.drop){stroke=null;return dropper(x,y)}if(t==='pic'){if(e.cutting){s.cut=[[x,y]];return}if(!h){s.m=4;return}m=s.m=1}else if(t==='look'){s.m=4;return}else if(!h){s.m=4;return}else if(t==='sculpt'){if(!sculptDown(s,ev,h))stroke=null;return}}
 if([1,2,3].includes(m)){
 let d=selected()||h&&atPart(h.object.userData.id);if(!d||m===2&&h&&atPart(h.object.userData.id)?.vs!=null){s.m=4;return}let onJoint=m===3;
 if(m===1&&e.reshape){
 s.m=6;if(!grabContour(d,x,y,s))stroke=null;return
 }
 if(m===1)s.handle=grabHandle(d,x,y);
 if(!s.handle&&!onJoint&&h){e.sel=h.object.userData.id;d=selected()}else if(!s.handle&&!onJoint&&!h&&m!==3){s.m=4;return}
 s.d=d;s.snap=snapEdit();s.branch=branch(d);s.original=s.branch.map(p=>({pos:[...p.pos],joint:[...p.joint]}));
 if(m===2){
 paintDown(s,ev);
 }
 }
}
function studioMove(ev){
 let e=ed,x=ev.clientX,y=ev.clientY,s=stroke;if(ev.pointerType==='pen')hover=[x,y];
 if(gesture&&pointers.size>1){if(e.lesson)return;
 let g=gesture,[a,b]=[...pointers.values()],d=HY(a.x-b.x,a.y-b.y),dx=(a.x+b.x)/2-g.x,dy=(a.y+b.y)/2-g.y;g.m=max(g.m,abs(d-g.d)+abs(dx)+abs(dy));e.span=clamp(g.span*max(g.d,8)/max(d,8),.18,55);e.target.copy(g.c).addScaledVector(e.right,-dx*e.span/H).addScaledVector(e.up,dy*e.span/H);studioCamera();return}
 if(!s||s.id!==ev.pointerId)return;
 s.dx=x-s.x;s.dy=y-s.y;if(s.m>=60)return forgeMove(s,x,y);
 if(s.m===0){let events=ev.getCoalescedEvents?.();for(let v of (events?.length?events:[ev])){
 if(HY(s.sx-v.clientX,s.sy-v.clientY)>.9){s.sx=v.clientX;s.sy=v.clientY;s.pts.push([s.sx,s.sy,v.pointerType==='pen'?v.pressure:.5]);if(!s.origin&&!e.shape&&e.parts.length&&e.form<4)s.origin=surfaceRef(s.sx,s.sy)}}}
 else if([4,5].includes(s.m)){e.yaw=s.yaw-s.dx*.012;e.pitch=clamp(s.pitch+s.dy*.011,-1.56,1.56);studioCamera()}
 else if(s.m===6)dragContour(s,x,y);
 else if(s.handle)changeHandle(s);
 else if(s.m===1||s.m===3){
 let v=e.right.clone().multiplyScalar(s.dx*e.span/H).addScaledVector(e.up,-s.dy*e.span/H);
 if(s.m===1){
 s.branch.forEach((d,i)=>{for(let k of ['pos','joint'])d[k]=V(...s.original[i][k]).add(v).toArray()});
 syncPairs(s.branch,'shift');updatePoses()
 }else{
 s.d.joint=V(...s.original[0].joint).add(v).toArray();
 syncPairs([s.d],'pivot');updatePoses()
 }}
 else if(s.m===2){s.lx=x;s.ly=y;if(s.cut){s.cut.push([x,y]);return}if(s.sc)return sculptMove(s,ev);let evs=ev.getCoalescedEvents?.();for(let a of (evs?.length?evs:[ev]))brushPoint(s,a);s.r=true}
}
function studioUp(ev,cancel=false){
 let s=stroke;hover=null;
 if(gesture){if(!pointers.size){if(gesture.m<16&&performance.now()-gesture.start<300&&!ed.lesson)studioAction('undo');gesture=null}return}
 if(!s||s.id!==ev.pointerId)return;
 if(!cancel&&s.m===0&&HY(ev.clientX-s.sx,ev.clientY-s.sy)>1){
 s.sx=ev.clientX;s.sy=ev.clientY;s.pts.push([s.sx,s.sy,s.pts.at(-1)?.[2]||.5])}
 stroke=null;if(s.cut){if(!cancel&&s.cut.length>6)cutPiece(s.cut);else{ed.cutting=false;studioUI()}return}if(s.sc)return sculptUp(s,cancel);
 if(cancel){if(s.snap)restoreEdit(s.snap);return}
 if(s.m>=60)return forgeUp(s);
 if(s.m===0)return finishShape(s);
 if(s.m===6)return endContour(s);
 if([1,2,3].includes(s.m)){
 if(s.handle&&HY(s.dx,s.dy)>1)changeHandle(s,true);
 if(s.m===1&&s.d?.rg&&(s.dx||s.dy)){capture(s.d,ed.parts);let t=ed.mirror&&twin(s.d);if(t)syncRig(s.d);layout(ed.parts)}
 if(s.m===2)paintUp(s);
 if(s.snap!==snapEdit())checkpoint(s.snap);if(s.m!==2&&(s.dx||s.dy))rebuild();studioUI()}
}



const chalk='#fff9df',tealInk='#087b7e',navyInk='#142f45',honey='#ffcc45';
function boardPath(pts,line,w=1,fill='',dash=[],closed=false){
 if(!pts.length)return;ctx.setLineDash(dash);ctx.beginPath();for(let p of pts)ctx.lineTo(p.x??p[0],p.y??p[1]);if(closed)ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(line){ctx.strokeStyle=line;ctx.lineWidth=w;ctx.stroke()}ctx.setLineDash([])
}
function boardCircle(p,r,fill,edge='',w=1.6){
 ctx.beginPath();ctx.arc(p.x,p.y,r,0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill()}if(edge){ctx.lineWidth=w;ctx.strokeStyle=edge;ctx.stroke()}
}
function boardTag(txt,x,y,bg=navyInk,col=chalk){
 ctx.font='700 11px DM, sans-serif';let w=ctx.measureText(txt).width+17;let b=visibleBounds(),p=clamp(x,w*.5+4,b.right-w*.5-4);y=clamp(y,b.top+11,b.bot-11);
 ctx.beginPath();ctx.roundRect(p-w*.5,y-10,w,21,9);ctx.fillStyle=bg;ctx.fill();ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,p,y+.5)
}
function renderGrid(g,b){
 let e=ed,{x,y,u,v,len,spec}=g,r=H+W,col=e.mirror?'#007d78':'#206579',label=axisLetters[spec.i];
 let l=[{x:x+v*r,y:y-u*r},{x:x-v*r,y:y+u*r}],z=[{x:x+u*r,y:y+v*r},{x:x-u*r,y:y-v*r}];
 if(len<.04){
 boardCircle(g,10,'',tealInk,1.5);boardCircle(g,3,tealInk);boardTag(simple()?'Side view':'Depth · '+label,x,b.top+15,tealInk);return
 }
 boardPath(z,'#ffffeab5',3);boardPath(z,'#875635ad',1.1,'',[2,5]);
 boardPath(l,'#ffffeac9',3.8);boardPath(l,col,e.mirror?1.9:1.45,'',e.mirror?[10,4]:[6,5]);
 let step=H/e.span;while(step>55)step/=2;while(step<30)step*=2;
 for(let i=1;i<r/step;i++)for(let sign of [-1,1]){
 let t=i*sign*step,k=i%4?2.6:5.5;
 boardPath([[x-t*v-k*u,y+t*u-k*v],[x-t*v+k*u,y+t*u+k*v]],col,1.05)
 }
 boardCircle(g,8,'#fffdecd9',navyInk,1.3);boardCircle(g,3.3,e.mirror?tealInk:honey,navyInk,1.2);
 if(!stroke&&e.mode===0&&!e.lesson){
 let name=spec.root?atPart(spec.root)?.type||'Center':'Center';
 if(abs(u)>.7){
 let tx=x-v*(b.top+15-y)/u;
 if(tx>=5&&tx<=W-5)boardTag(e.mirror?simple()?'Mirror':label+'  ·  Mirror':name+'  ·  '+label,tx,b.top+15,col)
 }else{
 let ty=y-u*(45-x)/v;
 if(ty>b.top&&ty<b.bot)boardTag(e.mirror?simple()?'Mirror':label+'  ·  Mirror':name+'  ·  '+label,46,ty,col)
 }
 }
}
function boardPin(p,hot=false,small=false){
 boardCircle(p,small?5:hot?8:6.3,hot?honey:'#196e93',hot?navyInk:'#fff9ed',hot?2:1.8);
 if(hot)boardCircle(p,2.6,navyInk);
 else {boardPath([[p.x-2.3,p.y],[p.x+2.3,p.y]],'#fff9ed',1.6);boardPath([[p.x,p.y-2.3],[p.x,p.y+2.3]],'#fff9ed',1.6)}
}
function paintPlan(s,plan){
 if(!plan||!plan.pts.length)return;
 let e=ed,cut=e.form===4,col=cut?'#db3634':e.col,b=extent(plan.pts);
 if(plan.ghost)boardPath(plan.ghost,'#046963',2,col+'55',[5,3],true);
 if(e.mirror&&e.form>=4&&selected()){
 let g=planeGuide(mirrorSpec(selected()),V(...selected().pos));
 if(g.len>.999)boardPath(plan.pts.map(p=>flipPixel(p,g)),tealInk,2,col+'42',[5,3],true)
 }
 if(e.shape&&plan.pts.length>2){
 let pts=[[b.a,b.b],[b.c,b.b],[b.c,b.d],[b.a,b.d]];
 boardPath(pts,navyInk+'8c',1,'',[4,4],true);
 for(let [x,y] of pts)boardCircle({x,y},3.4,chalk,navyInk,1.3)
 }
 boardPath(plan.pts,navyInk+'b7',3.8,col+'61',[],!!(e.shape||plan.joined||e.form===3));
 boardPath(plan.pts,col,2,'',[],!!(e.shape||plan.joined||e.form===3));
 if(!e.shape&&!plan.joined&&e.form!==3)boardPath([plan.pts[0],plan.pts.at(-1)],navyInk,1.2,'',[4,5]);
 if(max(b.w,b.h)>12&&(e.shape||e.mirror)){
 let units=`${round(b.w)} × ${round(b.h)}`,prefix=plan.pair?'Pair  ·  ':plan.joined?'One piece  ·  ':'';
 boardTag(prefix+units,b.x,b.b-22,plan.pair||plan.joined?tealInk:navyInk)
 }
}
function drawHandles(d,s){
 let box=editBox(d),pts=s?.handle?.preview||box.pts;
 if(!box.ok)return;
 if(s?.handle?.wire){
 let wire=s.handle.wire,sp=mirrorSpec(d);
 boardPath(wire.map(screen),navyInk,1.6,d.col+'8c',[],true);
 if(ed.mirror&&twin(d))boardPath(wire.map(v=>screen(reflectV(v,sp))),tealInk,1.5,d.col+'6c',[4,3],true)
 }else if(ed.mirror&&twin(d)){
 let peer=editBox(twin(d));boardPath(peer.pts,tealInk,1.5,'',[4,3],true)
 }
 boardPath(pts,'#fff8dba8',3,'',[],true);boardPath(pts,navyInk,1.3,'',[4,3],true);
 for(let p of pts)boardCircle(p,5.9,chalk,navyInk,1.8);
 if(!s?.handle?.preview){
 boardPath([[box.x,box.y],box.rot],navyInk,1.6);boardCircle(box.rot,7.4,'#3dd8b4',navyInk,1.7);
 ctx.beginPath();ctx.arc(box.rot.x,box.rot.y,3.5,0,PI*1.63);ctx.strokeStyle=navyInk;ctx.lineWidth=1.5;ctx.stroke()
 }else{
 let h=s.handle;boardTag(h.i===4?round(-h.ang*180/PI)+'°':round(h.sx*100)+'% × '+round(h.sy*100)+'%',box.mid.x,min(...pts.map(p=>p.y))-25)
 }
}
function studioFrame(dt){soPops();frontTick();pinTick();mvTick(dt);gdTick();draftTick(dt);if(ed.hub)return;if(isFirst())firstCam(dt);
 let e=ed;if(e.needs){e.needs=false;sortParts(e.parts);layout(e.parts);rebuild()}
 camRun(dt);popRun(dt);if(e.mode!==5&&e.mode!==6)idleFace();
 let m=e.model,s=stroke;if(e.refit){e.refit=0;fit()}if(e.show&&!s)e.yaw+=dt*.42;studioCamera();
 if(e.mode===5){m.walk+=dt*8;e.atk=max(0,e.atk-dt);let f=e.atk?sin(PI*e.atk/.48):0;m.air=e.anim===3?1:0;m.lift=e.anim===3?.14:0;m.dance=e.anim===4;m.pace=e.anim===1?(pw?.solid?2.6:1.75):e.anim===5?.42:0;animateModel(m,clock,e.anim===1?1:0,f,0,e.anim===2,selected()?.id);ink.style.visibility='hidden';return}
 if(e.mode===6&&e.tab==='motion'&&e.parts.length){studioMotion(dt);ink.style.visibility='hidden';e.boardKey='';return}
 refTick();if(s?.sc)sculptTick(s);if(s?.r&&s.m===2){paintTick(s);s.r=false}
 let b=visibleBounds(),d=selected(),plan=s?.m===0&&!e.lesson?sketchPlan(s):null;
 let key=[W,H,dpr,e.mode,e.type,e.form,e.shape,e.reshape,e.pull,e.sel,e.axis,e.anchor,e.guides,e.suggest,e.snap,e.mirror,e.yaw,e.pitch,e.span,...e.target.toArray(),b.top,b.bot,e.pin?.point.toArray(),e.lesson?.step,e.lesson?.pinned,hover,e.tab,e.kview,peel].join('/');
 if(!s&&!e.lesson&&key===e.boardKey&&ink.style.visibility==='visible')return;
 e.boardKey=s?'':key;ink.style.visibility='visible';ctx.clearRect(0,0,W,H);ctx.save();ctx.lineJoin=ctx.lineCap='round';
 ctx.beginPath();ctx.rect(0,b.top-2,b.right,b.bot-b.top+4);ctx.clip();if(e.mode===2&&!e.lesson){artRing();ctx.restore();return}
 let sp=guideSpec(),g=plan?.g||planeGuide(sp,e.pin?.point);
 if(e.guides&&e.mode<4)renderGrid(g,b);
 if(e.mode===4&&stroke?.sc){moldRing();ctx.restore();return}
 if(e.mode>=6){forgeOverlay();ctx.restore();return}
 if(e.lesson){lessonOverlay(s);ctx.restore();return}
 let coverN=e.mode===0?boneBoard(plan):'';
 if(!s&&e.mode===0){
 let closePin=hover?nearPin(...hover,24):null;
 for(let p of suggestions())boardPin(p,p===closePin);
 if(closePin)boardTag(closePin.name,closePin.x,closePin.y-24);
 else if(hover){
 let [x,y]=hover,ret={x,y};
 if(e.mirror&&e.form<4){let v=plane(x,y,e.pin?.point||e.target),p=screen(reflectV(v,sp));
 boardPath([ret,p],tealInk+'85',1.1,'',[3,5]);boardCircle(p,5,e.col+'5c',tealInk,1.5)}
 boardCircle(ret,5,e.col,navyInk,1.5);
 for(let k of [-1,1]){boardPath([[x+7*k,y],[x+11*k,y]],navyInk,1.5);boardPath([[x,y+7*k],[x,y+11*k]],navyInk,1.5)}
 }
 }
 if(plan){paintPlan(s,plan);if(coverN){let b=extent(plan.pts);boardTag(coverN,b.x,b.d+20,navyInk)}}
 if(e.mode===1&&d){if(e.reshape)renderContour(d,s);else drawHandles(d,s)}
 if(hover&&e.mode===2){
 let p={x:hover[0],y:hover[1]};boardCircle(p,max(2,e.size*.35),'',navyInk,1.3);
 if(e.mirror&&g.len>.999){let [x,y]=flipPixel(hover,g);boardCircle({x,y},max(2,e.size*.35),'',tealInk,1.4)}
 }
 if(e.mode===3)pinsDraw();let pin=(e.form<4&&s?.m===0?plan?.ref:null)||e.pin;
 if(pin||e.mode===1&&d&&!e.reshape){
 let v=pin?pin.point:V(...d.joint),j=screen(v);
 if(e.mode===3&&d.parent)boardPath([j,screen(V(...atPart(d.parent).joint))],'#eb8d16',2,'',[4,4]);
 if(e.mirror&&(pin||twin(d))){let other=screen(reflectV(v,sp));if(HY(other.x-j.x,other.y-j.y)>8)boardPin(other,true,true)}
 boardPin(j,true);
 if(pin&&!s&&pin.name)boardTag(pin.name,j.x,j.y-25)
 }
 artRing();ctx.restore()
}



function tip(){let e=ed,d=selected(),n=e.parts.length;if(e.mode>=6)return forgeTip();
 if(e.mode===1&&e.reshape)return 'Pull an edge or a dot. Tap a straight edge to add a dot.';
 if(e.mode===0){if(overOn())return coverTip();
 if(e.form>=4)return (e.form===4?'Cut out of ':'Fuse onto ')+d.type+' '+(e.parts.indexOf(d)+1)+' · Draw over the part.';
 if(e.pin)return 'Gold pin set. Draw a part or tap the pin to release.';
 if(e.form===3)return 'Draw an open line. Pressure shapes its width.';
 if(!n)return e.shape?'Drag a '+presetNames[e.shape].toLowerCase()+' for the body.':'Outline a body or choose a shape below.';
 if(e.mirror&&planeGuide(mirrorSpec()).len<.98)return 'Pairs reflect in 3D. Face the axis to join halves.';
 if(e.suggest)return 'Tap a blue pin or any surface, then draw.';
 return e.shape?'Drag to fit. Use Move to reshape.':'Tap to pin a joint or draw straight on the model.'
 }
 return ['','Drag a part, pull a corner or turn the green handle.',({paint:e.brush===16?'Drag across a part to fade the color.':e.brush===17?'Draw around an area to fill it.':'Paint on the creature. Drag outside it to turn it.',sculpt:'Sculpt the creature. Drag outside it to turn it.',pic:e.cutting?'Draw a loop around one limb.':'Drag outside to turn it.',look:'Drag to turn it.'})[e.art||'paint'],'Tap a part, then drag its gold joint.','Drag to rotate. Pinch to zoom and pan.','Drag to orbit the moving model.'][e.mode]
}
function backBtn(d){return d&&!d.rg&&['Leg','Foot','Arm','Wheel','Wing','Horn'].includes(d.type)&&atPart(d.parent)?`<div class="row mt4">${btn('backCopy',d.type==='Leg'||d.type==='Foot'?'Copy legs to the back':'Copy to the back','clone','btn')}</div>`:''}
function studioUI(){studioUI0();faceHud()}
function studioUI0(){
 let e=ed,d=selected(),m=e.mode,n=e.parts.length,l=n?'':'disabled',s='';
 if(m!==1)e.reshape=false;
 if(!d&&n){e.sel=e.parts[0].id;d=selected()}
 if(e.anchor&&!atPart(e.anchor))e.anchor='';
 e.boardKey='';e.hints=null;
 if(e.hub)return simple()?easyHub():hubUI();if(e.lesson)return lessonUI();if(e.show)return showUI();if(simple())return easyUI();
 let old=$('fpane'),keep=e.paneKey===m+e.tab+e.kview+e.shelf?old?.scrollTop||0:0,chips=ui.querySelector('.fChips')?.scrollLeft||0;e.paneKey=m+e.tab+e.kview+e.shelf;
 if(m===6)s=bodyPanel();if(m===7)s=partsPanel();
 let ov=m===0&&hasRig()&&e.over&&e.form<4;if(m===0){s=`${overRow()}${tray()}<div class="flex gap4">
 <select id="drawType" aria-label="Part role" ${l} ${ov?'hidden':''}>${opt(roles.map(r=>r==='Horn'?'Horn / antenna':r),n?e.type:0)}</select><select id="drawForm" aria-label="Volume">${opt([...forms,'Sweep',...(n?['Cut out','Fuse']:[])],e.form)}</select>${ic('drawDepth','box','Volume settings','btn')}
 ${ic('guides','target','Symmetry and guides','btn '+(e.guides?'axisBtn':''))}</div>${toolsPalette()}${ov?bareRow():deepRow(d)+backBtn(d)}`}
 if(m===1&&!e.reshape)s=`<div class="row gap4">${btn('reshape','Reshape','pen')}${btn('duplicate','Copy','clone')}${twin(d)?btn('unpair','Unlink','flip'):btn('mirror','Pair','flip')}${ic('delete','trash','Remove part','btn')}</div>${deepRow(d)}${backBtn(d)}`;
 if(m===1&&e.reshape)s=`<div class="flex pullTray"><b class="small">Pull</b><input aria-label="Pull radius" id="pull" type="range" min="0" max="105" value="${e.pull??32}">${btn('roundEdges','Smooth')}${btn('reshape','Done','ok','main')}</div>`;
 if(m===2)s=artPanel();
 if(m===3)s=`<div class="flex"><select id="assign" aria-label="Assign role">${opt(roles,roleIndex(d.type))}</select>${btn('attach','Parent','joint')}${btn('details','Details')}</div>`;
 if(m===4)s=`<div class="row">${['Front','Side','Top','Back'].map((x,i)=>btn('view:'+i,x)).join('')}</div>`;
 if(m===5)s=`${reportChip()}<div class="row gap4">${btn('anim:0','Idle','',e.anim===0?'btn on':'btn')}${btn('anim:1','Run','',e.anim===1?'btn on':'btn')}${btn('anim:2','Guard','',e.anim===2?'btn on':'btn')}${btn('swing','Strike','')}</div><div class="row gap4 mt">${canFly(stats(draftHero()))?btn('anim:3','Fly','wing',e.anim===3?'btn on':'btn'):''}${btn('anim:4','Dance','music',e.anim===4?'btn on':'btn')}</div><div class="row gap4 mt">${btn('show','Showcase 16:9','film')}${btn('photo','Photo','cam')}</div>`;
 ui.innerHTML=`<div class="sHead pass" id="studiohead"><div class="flex">${ic('exitStudio','back','Leave studio','circle light')}<div class="serif grow">Studio</div>${btn('undo','','undo','btn',off(!e.undo.length)+' aria-label="Undo"')}${btn('redo','','redo','btn',off(!e.redo.length)+' aria-label="Redo"')}${btn('finish','Save','ok','main',l)}</div>
 <div class="sSub">${n?btn('layers',n+'','layers','btn','aria-label="Parts list"'):btn('tutorial','Tutorial','book','btn tutBtn')}${d?btn('details',esc(d.rg||d.kit?partName(d):d.type+' '+(e.parts.indexOf(d)+1)),twin(d)?'flip':'','btn selected partName'):''}<div class="grow"></div>
 ${btn('mirrorMode','Mirror','flip','btn mirrorBtn '+(e.mirror?'on':''),'aria-pressed="'+e.mirror+'" title="Mirror both sides"')}${m!==0?ic('guides','target','Symmetry and guides','btn'):''}${btn('allTools','Simple','','btn','title="Back to the simple view"')}${ic('studioGuide','help','Drawing guide and tutorial','btn')}${ic('settings','gear','Settings','btn')}</div>${buildSteps()}</div>
 <div class="sSide">${ic('zoom:1','add','Zoom in','circle light')}${ic('zoom:-1','minus','Zoom out','circle light')}${ic('fit','expand','Fit to screen','circle light')}${ic('tool:4','spin','Turn the view','circle light'+(m===4?' on':''))}</div>${peelBar()}
 <div id="studiofeet" class="sFeet pass ${e.slim?'slim':''}"><div class="sTip pass">${tip()}</div><div class="paper active">${s}</div><div class="sTools active">${[6,7,0,1,2,3,5].map(i=>btn('tool:'+i,tools[i],toolIcons[i],m===i?'on':'',i&&i!==6?l:'')).join('')}</div></div>`;
 if($('fpane'))$('fpane').scrollTop=keep;let ch=ui.querySelector('.fChips');if(ch){ch.scrollLeft=chips;let on=ch.querySelector('.on');if(on&&(on.offsetLeft<ch.scrollLeft||on.offsetLeft+on.offsetWidth>ch.scrollLeft+ch.clientWidth))ch.scrollLeft=on.offsetLeft-60}
 wantThumbs();studioCamera()
}
function studioHelp(){
 modal('Drawing guide',`<div class="stack">
 ${btn('tutorial','Make a character together','book','main wide')}
 <div><h3>Draw over the bones</h3><p>Start with a skeleton, then draw around a bone. Your shape hides that bone and moves with it. Circle a whole arm or leg in one stroke and it splits at the joints, so it still bends. Bones you leave bare can show, fill in or hide. Choose Add a part for eyes, horns, weapons and extra limbs. Then pick a way to run and a way to fight.</p></div>
 <div><h3>Shape the skeleton</h3><p>In Body, you can change every bone. Shape sets muscle, mass, bone and proportions for the whole creature. Region works on one body part, down to single muscles, and can turn it to muscle, bone or machine. Drag a dot on the creature to stretch or pose that bone. Limbs adds arms, legs, tentacles, tails and heads. Drag a gold diamond to move a limb.</p></div>
 <div><h3>Add parts</h3><p>In Parts, tap a sword, engine, horn or eye and it finds its place on the body. Drag it along the surface to move it. Adjust sets size, turn, tilt, depth, color and finish. Weapons raise Strike, armor raises Armor and jets raise Speed. You can still draw your own parts on top of any body.</p></div>
 <div><h3>Skeletons and movement</h3><p>In Body, open Skeleton to put any skeleton inside your creature, or to add joints, bones and limbs of your own. Open Moves to choose a gait and how each part moves. Two, four, six and eight legs all walk in their own way.</p></div>
 <div><h3>Attacks and powers</h3><p>Every part can attack in its own way. In Body, open Moves, then Attacks. Pick a button, pick a part, and choose what it does. Long parts reach farther, and heavy parts hit harder but slower. Anything you draw works too: give it a body part when you draw it, and it moves and fights like that part. If you choose nothing, the game suggests the powers that suit the body. Everyone can jump.</p></div>
 <div><h3>Traits</h3><p>In Body, Traits shows the families your parts belong to and sets the size of the creature. Three matching parts light the first power, and more parts light stronger ones.</p></div>
 <div><h3>Weapons and flight</h3><p>Each weapon fights its own way. Guns shoot, saws and drills grind while you hold Strike, hammers send out shockwaves and the ink brush paints the ground. Carry several and tap Swap in battle. Wings, rotors and jets add a Fly button.</p></div>
 <div><h3>Show it off</h3><p>In Test, Showcase clears the screen to a 16:9 stage for recording. Photo saves a 1080p picture.</p></div>
 <div><h3>Start at the crosshair</h3><p>The solid dot marks the center. The long teal dashes mark the mirror plane. Use the target button to choose a new plane, move the center to a part or turn snapping off.</p>${btn('guides','Symmetry & guides','target','btn wide')}</div>
 <div><h3>Drag a shape</h3><p>Tap Shapes for the full tray. Drag diagonally to fit a box or switch to Center out. In Move, pull a white corner to stretch and drag the green handle to rotate. Tap Reshape to pull the outline itself. A short Pull radius moves a single point. A wider radius moves its neighbors. Smooth rounds the corners. For tiny parts, zoom in or tap the part name for Details.</p></div>
 <div><h3>Mirror both sides</h3><p>Turn on Mirror. In Auto, draw the first body at the crosshair. Draw to one side for linked parts. For one piece, start at the line, draw half the outline and return to the line. Make a single centered shape facing the plane squarely. At an angle, the preview shows two shapes in 3D.</p>
 <p>Linked parts share movement, joints, paint, cuts, edits and removal with Mirror on. Editing either side copies its design to the other. Turn it off for a one-sided change. Move → Pair adds a reflected copy of a branch. Unlink separates a pair and its children.</p></div>
 <div><h3>Attach a part</h3><p>Choose a role. Tap a blue pin or any point on the parent surface. The gold pin holds the hinge while you draw. Tap again to release. In Joint, drag the hinge or choose Parent to change what it follows. In Test, check the motion and tap the stats for a build report. It shows which parts open new combat arts.</p></div>
 <div><h3>Shape in 3D</h3><p>Orbit, then draw at any angle. Inflate rounds the outline. Extrude makes a plate. Lathe spins its vertical profile. Sweep makes an open line into a cord. Use the cube button for depth and width.</p><p>Select a part in Layers, return to Draw, then Cut out or Fuse over its face. Both round the result. A wider outline stretches existing paint.</p></div>
 <div><h3>Art</h3><p>Paint has eighteen brushes. The ring shows the true size, so zoom in for fine detail. Relief lifts or carves whatever you paint. Sculpt pulls and presses the parts you draw. Picture takes a photo, a drawing or art from any app. It finds the figure, clips it, and finds its parts. Tap a part to name it, tap Find to pick out an eye or a hat, outline anything it missed, or slice a part in two. Outline lets you trace by hand: lift your finger, zoom in and carry on, then drag the dots to fix the edge. Look has one-tap Polish, six kinds of shading and four outlines. Pen pressure sets the width.</p>
 <p>Pinch to zoom and pan. Tap with two fingers to undo. In Settings, turn on pen-only drawing to orbit with a finger.</p></div></div>`,'Studio')
}
function extraStudioAction(a,k){
 let e=ed,d=selected();
 switch(a){
 case 'reshape':if(d.form>=10)return toast(d.rg?'Shape bones in Body.':'Adjust this part in Parts.');if(!e.reshape&&!contourPlane(d))return toast('Orbit until you can see the face of this part.');e.reshape=!e.reshape;break;
 case 'roundEdges':return smoothOutline();
 case 'buildReport':return buildReport();
 case 'artPart':close(true);e.type=+k;e.form=0;e.pin=null;studioAction('tool','0');fit();toast('Draw a '+roles[e.type].toLowerCase()+'.',1100);return;
 case 'tutorial':return startLesson();
 case 'lessonGo':return startLesson(true);
 case 'lessonBack':return lessonBack();
 case 'lessonFit':return fitLesson();
 case 'lessonExit':return endLesson(false);
 case 'lessonDone':return endLesson(true);
 case 'lessonSave':endLesson(true);return nameCreation();
 case 'guides':return guideMenu();
 case 'gopt':e[k]=!e[k];studioUI();return guideMenu();
 case 'center':e.anchor=k==='part'?d.id:'';e.guides=true;e.pin=null;studioUI();return guideMenu();
 case 'shapeMenu':return shapeMenu();
 case 'outward':e.outward=!!+k;return shapeMenu();
 case 'shape':e.shape=+k;if(e.shape&&e.form===3)e.form=0;close(true);break;
 case 'unpair':checkpoint();for(let p of branch(d))if(twin(p))detachPair(p);toast('Branch unlinked.',1100);break;
 default:return forgeAction(a,k)
 }
 studioUI()
}


function draftHero(){return {...ed.h,parts:ed.parts}}
function reportChip(){
 let h=draftHero(),s=stats(h);
 return btn('buildReport',`<span>Life <b>${s.life}</b></span> <span>Strike <b>${s.power}</b></span> ${I('next',16)}`,'','reportChip wide','aria-label="Build report"')
}
function buildReport(){
 let h=draftHero(),s=stats(h),saved=db.team.find(v=>v.id===h.id),other=saved||{...h,parts:h.parts.slice(0,1)},old=stats(other);
 let tiles=[['Life','life'],['Stamina','sta'],['Mana','mp'],['Strike','power'],['Magic','magic'],['Armor','armor',100],['Speed','speed',1,2],['Reach','range',1,2],['Guard','guard',100]];
 let changes=tiles.map(([title,k,f=1,n=0])=>{
 let show=(s[k]*f).toFixed(n),diff=+(+show-Number((old[k]*f).toFixed(n))).toFixed(n);
 return `<div>${title}<b>${show}${f===100?'%':''} ${diff?`<small style="color:${diff>0?'#06675a':'#a94123'}">${diff>0?'+':''}${diff}</small>`:''}</b></div>`}).join('');
 let n=arts.filter((a,i)=>available(h,i)).length;
 modal('Build report',`<div class="sect hudstats">${changes}</div><div class="small muted mt">Changes compare this design with ${saved?'the last save':'the first part alone'} at level ${h.lv}. Muscle and weapons add strike. Mass adds life and slows you down. Metal, machine parts and armor add armor. Glow adds mana. Decorations leave combat stats unchanged.</div>
 ${armsOf(h).length?`<h3 class="mt mb">Weapons</h3><div class="stack">${armsOf(h).map(k=>`<div class="sect"><b>${kits[k].n}</b><p class="small">${WP[k].d}</p></div>`).join('')}</div>`:''}${canFly(s)?'<p class="small mt"><b>Can fly.</b> Ground attacks miss it in the air. Strike to dive.</p>':''}
 <div class="between mt"><h3>Combat arts</h3><b>${n} / ${arts.length}</b></div><p class="small">Choose an available art after saving. To unlock another, tap one of its listed parts to draw it.</p>
 <div class="stack">${arts.map(([title,req,desc],i)=>{
 let list=req.split(' '),ok=available(h,i),why=i?list.filter(a=>s.ct[a]).join(' · '):'Any part';
 return `<div class="sect"><div class="flex">${I(ok?'ok':'lock',16)} <b class="grow">${title}</b><span class="small muted">${ok?why:''}</span></div><p class="small">${desc}</p>${ok?'':'<div class="flex wrap gap4">'+list.map(a=>btn('artPart:'+roles.indexOf(a),a,'add','btn smallbtn')).join('')+'</div>'}</div>`
 }).join('')}</div>`,`${h.parts.length} ${h.parts.length===1?'part':'parts'} · Studio test`)
}



// Contour edits are calculated on the original drawing plane, even after a 3D rotation.
function outlineWorld(d,src=d.p){
 let a=ed.model.nodes[d.id].a;
 return src.map(([x,y])=>a.localToWorld(V(x*(1+d.taper*y)+d.bend*y*y,y,0)))
}
function contourPlane(d){
 let n=V(0,0,1).applyQuaternion(Q(...d.q));
 return abs(n.dot(ed.dir))<.23?null:new T.Plane().setFromNormalAndCoplanarPoint(n,V(...d.pos))
}
function rawOutline(d,points){
 let a=ed.model.nodes[d.id].a;
 return points.map(p=>{let t=a.worldToLocal(p.clone()),f=1+d.taper*t.y;
 return [(t.x-d.bend*t.y*t.y)/(abs(f)<.025?Math.sign(f||1)*.025:f),t.y]})
}
function grabContour(d,x,y,s){
 let pl=contourPlane(d);if(!pl){toast('Orbit until you can see the face of this part.');return}
 let pts=outlineWorld(d),pixels=pts.map(screen),idx=-1,dist=14;
 pixels.forEach((p,i)=>{let a=HY(x-p.x,y-p.y);if(a<dist){dist=a;idx=i}});
 let sp=mirrorSpec(d),sym=ed.mirror&&!twin(d)&&abs(pl.normal.getComponent(sp.i))<.001;
 function insertAt(x,y){
 let index=-1,l=20,center=null;
 for(let i=0;i<pts.length;i++){
 let q=(i+1)%pts.length,a=pixels[i],b=pixels[q],u=b.x-a.x,v=b.y-a.y;
 let t=clamp(((x-a.x)*u+(y-a.y)*v)/max(.00001,u*u+v*v),0,1);
 let r=HY(x-a.x-t*u,y-a.y-t*v);
 if(r<l){center=pts[i].clone().lerp(pts[q],t);index=i+1;l=r}
 }
 if(index<0||pts.length>=500)return null;
 pts.splice(index,0,center);pixels.splice(index,0,screen(center));return center
 }
 let center=idx<0?insertAt(x,y):pts[idx];
 if(!center)return;
 if(idx<0&&sym){
 let pp=screen(reflectV(center,sp));
 if(pixels.every(p=>HY(p.x-pp.x,p.y-pp.y)>2))insertAt(pp.x,pp.y)
 }
 let pick=cast(x,y).ray.intersectPlane(pl,V());
 s.d=d;s.snap=snapEdit();s.contour={pl,pts,pick,center,sp,sym,added:idx<0,preview:pts};return true
}
function dragContour(s,x,y){
 let c=s.contour;if(!c)return;
 let {pl,pts,pick,center,sp,sym}=c,delta=cast(x,y).ray.intersectPlane(pl,V()).sub(pick);
 let other=reflectV(center,sp),reverse=delta.clone().setComponent(sp.i,-delta.getComponent(sp.i));
 let radius=(ed.pull??32)*ed.span/H;
 let weight=r=>r<.000001?1:radius<=0?0:Math.max(0,1-(r/radius)**2)**2;
 c.preview=pts.map(v=>{
 let a=weight(v.distanceTo(center)),b=sym?weight(v.distanceTo(other)):0,z=v.clone();
 if(a+b>1){let k=a+b;a/=k;b/=k}
 return z.addScaledVector(delta,a).addScaledVector(reverse,b)
 })
}
function endContour(s){
 let c=s.contour;if(!c||(!c.added&&HY(s.dx,s.dy)<1))return;
 let p=rawOutline(s.d,c.preview),b=extent(p);
 if(!p.every(v=>v.every(Number.isFinite))||poly(p)<max(.0000001,b.w*b.h*.012)||b.w+b.h>30*ed.span)return toast('Try a smaller pull to keep the outline solid.');
 checkpoint(s.snap);s.d.p=p;syncPairs([s.d]);rebuild();studioUI()
}
function renderContour(d,s){
 let pts=s?.contour?.preview||outlineWorld(d),p=pts.map(screen);
 if(ed.mirror&&twin(d)){let sp=mirrorSpec(d);boardPath(pts.map(v=>screen(reflectV(v,sp))),tealInk,1.8,tealInk+'21',[5,3],true)}
 boardPath(p,chalk,4,'',[],true);boardPath(p,navyInk,1.8,s?.contour?'#19ada538':'',[],true);
 let dots=[];for(let a of p)if(dots.every(q=>HY(a.x-q.x,a.y-q.y)>15)){dots.push(a);boardCircle(a,4,chalk,navyInk,1.3)}
 let u=s?.contour?{x:s.x+s.dx,y:s.y+s.dy}:hover?{x:hover[0],y:hover[1]}:null;
 if(u){boardCircle(u,ed.pull??32,'#138b8030','#008a82bd',1.2);boardCircle(u,4.5,honey,navyInk)}
}
function smoothOutline(){
 let d=selected();
 if(d.p.length>250)return toast('This outline already has many points. Try a wider pull.');
 checkpoint();d.p=smoothPath(d.p,1);syncPairs([d]);rebuild();studioUI()
}



const pollenSteps=[
 ['Center the body','Start on the crosshair and drag out to the gold dot. The oval grows equally on both sides.',1,0,0,1.54,1.62,0,'#ffbd31',false],
 ['Set a shoulder','Tap the blue pin. A pin fixes the hinge, so the wing can flap while its base stays put.',0,-.576,.125,0,0,0,'#187a98',false],
 ['Mirror the wings','Drag between the dots on the left. Mirror makes a linked wing on the other side of the body.',11,-.912,.217,.52,1.01,3.97,'#1cbdab',true],
 ['Add a pair of legs','Drag the small rectangle diagonally. The feet will attach at the ankles and follow the legs.',3,-.314,-.804,.311,.506,0,'#323051',true],
 ['Place the eyes','Drag inside the left guide. The eyes sit on the curved surface and get matching highlights.',1,-.285,.128,.182,.253,0,'#211f36',true],
 ['Make a beak','Drag across the centerline. This diamond becomes one piece in the middle of the face.',5,0,-.042,.292,.184,0,'#e85b29',false],
 ['Grow a sprout','Drag the last leaf. Each leaf is a separate part that you can resize or paint in the studio.',13,-.194,.944,.317,.619,.836,'#71ce54',true],
 ['Meet Pollen','Drag to turn Pollen around. Try a run or a strike, then make the design your own.',0,0,0,0,0,0,'#ffc031',false]
];
function startLesson(){
 let e=ed;if(e.lesson)return;
 close(true);resetInput();let before={...e};delete before.model;delete before.cache;
 let practice=!!e.parts.length||!!e.h.parts?.length||e.dirty;
 set(e,{lesson:{step:0,before,history:[],practice},parts:[],sel:'',h:fresh('Pollen',[]),undo:[],redo:[],axis:0,anchor:'',mirror:false,mode:0,anim:1,form:0,yaw:0,pitch:0,target:V(),pin:null,dirty:false,outward:false,shape:1,guides:true});
 rebuild();lessonUI()
}
function lessonFitCamera(){if(isFirst())return firstFit();
 let e=ed,b=visibleBounds();e.target=V(0,.024,0);e.span=H/min((b.w||W)/3.42,b.h/3.18);studioCamera()
}
function lessonUI(){if(isFirst())return firstUI();
 let e=ed,l=e.lesson,i=l.step,[title,txt,kind,x,y,w,h,a,col,pair]=pollenSteps[i],last=i===7;
 e.mirror=pair;e.shape=kind;e.mode=last?5:0;e.col=col;
 let actions=last?`<div class="row gap4">${btn('anim:0','Idle','',e.anim===0?'btn on':'btn')}${btn('anim:1','Run','',e.anim===1?'btn on':'btn')}${btn('swing','Strike','sword')}</div>
 <div class="row mt">${l.practice?btn('lessonExit','Return to my drawing','back','main'):btn('lessonDone','Customize','pen')+btn('lessonSave','Save & play','ok','main')}</div>`:
 `<div class="row">${btn('lessonBack','Back','back','btn',off(!i))}${btn('lessonFit',i===1?'Set pin':'Fit guide',i===1?'joint':'target','main')}</div>`;
 ui.innerHTML=`<div class="sHead pass" id="studiohead"><div class="flex">${ic('lessonExit','x','Leave tutorial','circle light')}<div class="serif grow">${l.practice?'Practice':'Make Pollen'}</div><span class="lessonStep">${i+1} / 8</span></div>
 <div class="lessonDots">${pollenSteps.map((_,j)=>'<i class="'+(i>j?'past':i===j?'now':'')+'"></i>').join('')}</div></div>
 <div id="studiofeet" class="sFeet pass"><div class="paper active lessonPaper"><div class="flex"><h3 class="grow">${title}</h3>${last?'':`<span class="lessonColor" style="background:${col}"></span>${kind?shapeIcon(kind):I('joint')}${pair?I('flip'):''}`}</div><p>${l.practice&&last?'Test the movement here, then return to your original drawing.':txt}</p>${actions}</div></div>`;
 lessonFitCamera()
}
function lessonTarget(i=ed.lesson.step){
 let [title,txt,kind,x,y,w,h,a,col,pair]=pollenSteps[i],p=screen(V(x,y,0)),k=H/ed.span;
 let outline=kind?presetPoints(kind,0,0,w*k,h*k).map(([u,v])=>[p.x+u*cos(a)+v*sin(a),p.y-u*sin(a)+v*cos(a)]):[];
 let box=outline.length?extent(outline):null;
 return {p,outline,col,pair,box,from:box&&i?{x:box.a,y:box.b}:p,to:box?{x:box.c,y:box.d}:p}
}
function lessonOverlay(s){if(isFirst())return firstOverlay(s);
 let i=ed.lesson.step,t=lessonTarget(),{outline,col,box,pair,from,to}=t;
 if(i===1){boardCircle(from,16+2*sin(clock*4),'#228cb438','#166081',1.4);boardPin(from);boardTag('Tap',from.x,from.y-34);return}
 if(i===2)boardPin(lessonTarget(1).p,true);
 let line=(pts,ghost=false)=>{
 boardPath(pts,chalk,4,'',[],true);boardPath(pts,ghost?tealInk:navyInk,1.9,col+(ghost?'29':'4f'),[5,4],true)};
 line(outline);if(pair)line(outline.map(([x,y])=>[2*screen(V()).x-x,y]),true);
 let rect=[[box.a,box.b],[box.c,box.b],[box.c,box.d],[box.a,box.d]];
 boardPath(rect,'#17334996',1.1,'',[3,3],true);
 if(s?.m===0){
 let sx=s.sx,sy=s.sy,sw=abs(sx-s.x)*(i?1:2),sh=abs(sy-s.y)*(i?1:2),tx=i?(sx+s.x)/2:s.x,ty=i?(sy+s.y)/2:s.y;
 let shape=outline.map(([x,y])=>[tx+(x-box.x)*sw/box.w,ty+(y-box.y)*sh/box.h]);
 boardPath(shape,navyInk,1.9,col+'b0',[],true);
 if(pair)boardPath(shape.map(([x,y])=>[2*screen(V()).x-x,y]),tealInk,1.8,col+'70',[],true)
 }else{
 boardPath([from,to],'#173449ad',1.25,'',[3,3]);
 boardCircle(from,8,tealInk,chalk,2);boardCircle(from,2.6,chalk);
 boardCircle(to,8,honey,navyInk,2);boardCircle(to,2,navyInk);
 let z=(clock*.54)%1;boardCircle({x:mix(from.x,to.x,z),y:mix(from.y,to.y,z)},3.2,'white',tealInk,1.3);
 boardTag('Start',from.x,from.y-22)
 }
}
function drawLesson(s){if(isFirst())return firstStroke(s);
 let i=ed.lesson.step,t=lessonTarget(),p=t.from,r=t.to;
 let dist=(x,y,p)=>HY(x-p.x,y-p.y);
 if(i===1){if(dist(s.x,s.y,p)<35)return fitLesson();return toast('Tap the blue shoulder pin.',1300)}
 let k=max(24,min(t.box.w,t.box.h)*.42),f=dist(s.x,s.y,p)<k&&dist(s.sx,s.sy,r)<k*1.58,
 rev=i&&dist(s.x,s.y,r)<k&&dist(s.sx,s.sy,p)<k*1.58;
 if((!f&&!rev)||HY(s.sx-s.x,s.sy-s.y)<min(10,t.box.w*.4))return toast('Drag from teal to gold, or tap Fit guide.',1500);
 let scale=(u,v)=>clamp(mix(1,abs(u)*(i?1:2)/v,.54),.84,1.16);
 return fitLesson(scale(s.sx-s.x,t.box.w),scale(s.sy-s.y,t.box.h))
}
function fitLesson(kx=1,ky=1){
 let e=ed,l=e.lesson,i=l.step;if(i===7)return;
 let [title,txt,shape,x,y,w,h,angle,col,pair]=pollenSteps[i],body=e.parts[0];
 l.history.push(snapEdit());
 let surface=(x,y)=>{let p=screen(V(x,y,0));return hitPart(body,p.x,p.y)?.point.z||.39};
 function add(type,kind,x,y,z,w,h,dep,col,angle=0,parent=body,joint=null,reflect=pair){
 let outline=presetPoints(kind,0,0,w,h).map(([x,y])=>[x,-y]);
 let pos=[x,y,z],d=newPart(type,outline,pos,dep,col,parent||null,joint||pos,Q().setFromAxisAngle(V(0,0,1),angle).toArray());
 e.parts.push(d);if(reflect)e.parts.push(mirroredData(d,uid(),mirrorSpec()));return d
 }
 if(i===0){body=add('Body',shape,0,0,0,w*clamp(kx,.94,1.08),h*clamp(ky,.94,1.08),.589,col)}
 if(i===2){
 let wing=add('Wing',shape,x,y,-.084,w*kx,h*ky,.139,col,angle,body,[-.576,.125,-.043]);
 add('Decoration',11,-.831,-.099,-.104,.33,.71,.102,'#107f94',2.89+1.96,wing,[-.565,.031,-.064]);
 add('Decoration',1,-1.04,.348,.036,.135,.255,.04,'#b8ffe2',.81,wing)
 }
 if(i===3){let leg=add('Leg',shape,x,y,.01,w*kx,h*ky,.169,col,0,body,[x,-.572,0]);add('Foot',1,x,-.994,.096,.455,.312,.279,'#f56d35',0,leg,[x,-.937,.03])}
 if(i===4){
 let z=surface(x,y),eye=add('Eye',shape,x,y,z-.006,w*kx,h*ky,.068,col);
 add('Decoration',7,x+.021,y+.046,z+.055,.068,.068,.021,'#fffdf2',0,eye);
 add('Decoration',1,-.414,-.033,surface(-.414,-.033)-.007,.185,.092,.036,'#ff7651');
 add('Decoration',1,-.282,.338,surface(-.282,.338)-.008,.15,.055,.041,'#864138',.127)
 }
 if(i===5){
 let z=surface(0,y);add('Jaw',shape,0,y,z+.012,w*kx,h*ky,.139,col,0,body,[0,y+.046,z]);
 let yb=-.441,zb=surface(0,yb)-.055;add('Decoration',1,0,yb,zb,.79,.568,.125,'#fff0a6');
 add('Decoration',6,0,yb+.012,zb+.127,.276,.271,.036,'#ff9742')
 }
 if(i===6){
 let leaf=add('Horn',shape,x,y,-.021,w*kx,h*ky,.109,col,angle,body,[-.035,.727,-.012]);
 add('Decoration',13,x+.041,y-.037,.074,.049,.349,.025,'#1f8e62',angle,leaf)
 }
 e.sel=body.id;l.step++;e.yaw=e.pitch=0;rebuild();lessonUI();sound('click',.65,1.16)
}
function lessonBack(){
 let e=ed,l=e.lesson;if(!l?.step)return;
 [e.parts,e.sel]=JSON.parse(l.history.pop());l.step--;e.yaw=e.pitch=0;rebuild();lessonUI()
}
function endLesson(keep){
 let e=ed,l=e.lesson;close(true);resetInput();if(!l)return;
 if(!keep||l.practice){Object.assign(e,l.before);e.lesson=null;rebuild();studioUI()}
 else{
 let before=l.before;set(e,{lesson:null,mode:0,type:2,col:palette[5],shape:1,mirror:true,dirty:true,undo:l.history.filter((s,i)=>i!==1),redo:[],yaw:0,pitch:0});
 rebuild();studioUI();fit()
 }
}


function introduction(){
if(hero())return sanctuary();
buildHub('title')}
function newArt(){if(db.team.length>=24)return toast('Your sanctuary has 24 residents. Export a backup before retiring one.');buildHub(hero()?'home':'title')}
function sanctuary(){
if(!hero())return cover();scene('home');field(getStage(0),true);
let h=hero(),m=buildModel(h.parts,sc,2.35*Math.sqrt(bodySize(h.parts)),38);if(H>W){let q=m.dims.sz,k=min(1,.60*q.y/max(.01,min(q.x,q.z)));if(k<.97)m.root.scale.multiplyScalar(max(.7,k))}
home={m,other:[],yaw:-.27,pet:0,at:0,rub:0,look:null};
m.root.position.set(0,0,1);let s=shadow(sc,.927);s.position.z=1;
let friends=db.team.filter(g=>g!==h).slice(-5);
for(let i=0;i<friends.length;i++){let f=friends[i],model=buildModel(f.parts,sc,1.25*bodySize(f.parts),23);let sh=shadow(sc,.51);home.other.push({f,m:model,sh,k:i*2.73})}
homeGuests();homeUI();homeFrame(0);
if(!savesOK)toast('Use Settings → Export backup to keep your progress.',4000)}
function nextStage(){let k=0;while(db.done.includes(k)&&k<59)k++;return k}
function resources(){return `<span class="glass flex topCoin">${I('gem',17)} ${db.pearls}</span>`}
function homeUI(){let h=hero(),next=getStage(nextStage()),st=stats(h);
ui.innerHTML=`<div class="homeHead pass"><div class="between">${ic('title','home','Title screen','circle light')}${resources()}<div class="flex">${ic('help','help','Guide','circle light')}${ic('settings','gear','Settings','circle light')}</div></div>
<h1 class="homeTitle center mt">The Sanctuary</h1></div><div id="talk" class="homeTalk"></div>
<div class="homeFoot pass"><div class="paper active">
<div class="flex"><div class="grow"><div class="kicker">Level ${h.lv}</div><h2 class="snapname">${esc(h.name)}</h2></div>${btn('stats','Grow'+(growBadge(h)?' <em class="n9">'+growBadge(h)+'</em>':''),'star','btn smallbtn'+(growBadge(h)?' main':''))}</div>
<div class="between small" style="margin:7px 0 3px"><span>${h.lv<100?need(h)-h.xp+' experience to level '+(h.lv+1):'Top level'}</span></div>${bar(h.xp,need(h),'#a58bff')}</div>
${db.ending&&!db.line?.done?btn('finale','Finish the story','next','main wide'):tomoOpen()?`<div class="goRow">${btn('map',db.ending?'World atlas':esc(next.title),'compass','main')}${btn('tomo','Tomorrow','book','midnight')}</div>`:btn('map',db.ending?'World atlas':'Travel to '+esc(next.title),'compass','main wide')}
${signOpen()?signCard(h):''}<div class="glass homenav active">${[['maker','Build','pen'],['stats','Grow','star'],['team','Characters','heart'],['arena','Ring','sword']].map(a=>btn(...a,'')).join('')}</div></div>`;if(home)home.low=document.querySelector('.homeFoot')?.getBoundingClientRect().top||0}
function homeFrame(dt){let t=clock,h=home,m=h.m,wide=H<=610&&W>H,tallv=W>H&&!wide,dist=wide?6.22:tallv?9.1:max(7.45,4.28*H/W),shift=wide?dist*.17*W/H:0;cam.position.set(shift,dist*.39+1.23,dist*.92);cam.lookAt(shift,wide?1.18:tallv?-.12:.81,1);cam.updateMatrixWorld();if(!wide&&!tallv&&h.low){/* the feet stand above the panel */let r=m.dims.sz.z*m.root.scale.y*.42,y=(1-V(0,0,1+r).project(cam).y)/2*H,over=min(H*.16,y+16-h.low);if(over>0){cam.lookAt(shift,.81-over*2*cam.position.distanceTo(V(0,0,1))*Math.tan(cam.fov*PI/360)/H*1.12,1);cam.updateMatrixWorld()}}
wind(t,dt);h.pet=max(0,h.pet-dt);let bounce=sin(h.pet*PI)**2;m.root.position.y=.36*bounce;m.root.rotation.y=h.yaw+.2*sin(t*.74)+h.pet*TAU;animateModel(m,t,.03,bounce*.33);
guestsRun(t,dt);for(let o of h.other){let a=o.k+t*(o.f.task?.34:.18),x=sin(a*1.3)*3.43,z=-.23+cos(a*1.6)*1.36;
o.m.root.position.set(x,0,z);o.sh.position.set(x,.03,z);o.m.root.rotation.y=Math.atan2(cos(1.3*a)*3.43,-sin(a*1.6)*1.36);o.m.walk+=dt*7;animateModel(o.m,t,.74)}
if(h.at&&t>h.at){$('talk').textContent='';h.at=0}}
function pet(){if(!home||home.pet>0)return;let h=hero();h.spirit=min(100,h.spirit+4);home.pet=1;home.at=clock+3.1;
$('talk').textContent=one([escName(h)+' leans into your hand.','A little hop of delight!',escName(h)+' wants to race you to the mill.',...(temperOf(h.parts)?.l||[]).map(q=>'“'+q+'”')]);voAt=0;speakAs(h.parts,'glad',.34,.36);save(true)}
const escName=h=>h.name;
const facilities=['Orchard','Hearth','Spring','Workshop'],benefits=['extra fruit after each trip','maximum life','mana capacity','extra pearls per trip'],jobs=['Rest','Forage','Study'];
function download(data,name){let url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),8000)}
let incoming=null;
function loadJSON(kind){$('importer').value='';$('importer').onchange=async ev=>{try{
let file=ev.target.files[0];if(!file)return;if(file.size>128000000)throw Error();if(kind==='importC'||/png$/i.test(file.type||file.name))return await openCard(file);let a=JSON.parse(await file.text());
if(a.kind!=='LineJourney'||!a.data||!Array.isArray(a.data.team)||!a.data.team.length||a.data.team.length>24)throw Error();let data=a.data;if(!Number.isInteger(data.active)||!data.team[data.active]||!data.settings)throw Error();
if(!Array.isArray(data.giants)||!data.giants.every(Number.isInteger))delete data.giants;if(data.ring){try{if(!Number.isInteger(data.ring.tier)||!Number.isInteger(data.ring.best))throw 0;data.ring={tier:data.ring.tier,best:data.ring.best,wins:data.ring.wins|0,rival:null}}catch{delete data.ring}}
for(let h of data.team){if(!/^[a-z0-9]{1,14}$/.test(h.id))h.id=uid();if(typeof h.arm!=='string')delete h.arm;cleanGrowth(h);validateParts(h.parts);h.past.forEach(validateParts);if(!Array.isArray(h.past)||h.past.length>3)throw Error();if(!Array.isArray(h.stats)||!Array.isArray(h.skills)||h.stats.length!==8||h.skills.length!==20)throw Error();for(let [k,v] of Object.entries(fresh('',[])))if(typeof h[k]!==typeof v)throw Error();if(![h.points,h.lv,h.xp,h.wins,h.energy,h.health,h.hunger,h.bond,h.task,...h.stats,...h.skills].every(Number.isFinite)||!Number.isInteger(h.lv)||h.lv<1||h.lv>100||!Array.isArray(h.path)||!Array.isArray(h.sigil))throw Error();
if(h.styles&&(!Array.isArray(h.styles)||h.styles.length>12||!h.styles.every(a=>Number.isInteger(a.discipline)&&arts[a.discipline]&&Number.isInteger(a.variant)&&variants[a.variant]&&elements[a.aff]&&delivery[a.magic]&&spellMods[a.mod]&&Number.isFinite(a.tempo)&&Array.isArray(a.path)&&Array.isArray(a.sigil))))throw Error();
if(!arts[h.discipline]||!variants[h.variant]||!elements[h.aff]||!delivery[h.magic]||!spellMods[h.mod])throw Error()}
if(![data.done,data.trials,data.buildings].every(a=>Array.isArray(a)&&a.every(Number.isInteger))||data.buildings.length!==4||data.buildings.some(x=>x>4||x<0)||![data.food,data.pearls,data.rank,data.cxp].every(Number.isFinite))throw Error();
if(!data.records||Object.values(data.records).some(x=>!Number.isFinite(x))||![0,1,2].includes(data.settings.quality)||![0,1,2].includes(data.settings.difficulty??1))throw Error();
for(let k of ['stones'])if(!Number.isFinite(data[k])||data[k]<0)data[k]=0;data.deeds=Array.isArray(data.deeds)?data.deeds.filter(Number.isInteger):[];if(!data.log||typeof data.log!=='object')data.log={};{let o=db;db=data;try{cleanFrames();cleanPairs(db);cleanFinds(db);cleanTrek(db);cleanMet(db);cleanLine(db);cleanTomo(db);for(let k of ['first','firstGift'])if(data[k]!==undefined)data[k]=data[k]?1:0}finally{db=o}}incoming=data;promptYes('Restore journey?','This backup will replace your current local journey, including your sanctuary.','restore','Restore',settings)}catch{toast('Could not read that save. Check the file and available space.',3800)}};$('importer').click()}
function validateParts(parts){if(!Array.isArray(parts)||!parts.length||parts.length>MAXP)throw Error();
let ids=new Set();for(let d of parts){if(!validForge(d)||d.mods&&(!Array.isArray(d.mods)||d.mods.length>12||!d.mods.every(z=>Array.isArray(z.p)&&z.p.length>2&&z.p.length<=100&&z.p.every(q=>q.length===2&&q.every(Number.isFinite))))||!roles.includes(d.type)||!/^#[a-fA-F0-9]{6}$/.test(d.col)||!Array.isArray(d.p)||d.p.length>500||d.p.length<3||!d.p.every(q=>q.length===2&&q.every(Number.isFinite))||typeof d.id!=='string'||!/^[a-z0-9]{1,14}$/.test(d.id)||ids.has(d.id)||d.id in Object.prototype||d.parent&&!ids.has(d.parent)||![...d.joint,...d.pos,...d.q,d.dep,d.mat,d.swing,d.bend,d.taper].every(Number.isFinite)||!Array.isArray(d.strokes)||!d.strokes.every(x=>/^#[a-fA-F0-9]{6}$/.test(x.col)&&Array.isArray(x.pts)&&x.pts.every(p=>p===null||Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))))throw Error();ids.add(d.id)}}



