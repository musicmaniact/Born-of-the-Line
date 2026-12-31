/* ================================================================
   NAMES · a doodle can be anything. Circle a part, say what it is, and
   it moves and fights like that thing. Bodies, animals, machines,
   furniture, weather, or a word of your own
   ================================================================ */
const nmGroups=[['body','Body'],['beast','Animal'],['mech','Machine'],['thing','Object'],['wild','Nature'],['gear','Gear']];
/* id | what it says | kind of part | how it moves | what it does in a fight | element. Kinds that already know how to move have no way of moving here */
const nmText={
body:`body|Body|Body
head|Head|Head
neck|Neck|Decoration|still
arm|Arm|Arm
hand|Hand|Hand
leg|Leg|Leg
foot|Foot|Foot
eye|Eye|Eye
mouth|Mouth|Jaw
nose|Nose|Decoration|still
ear|Ear|Ear
hair|Hair|Decoration|sway
beard|Beard|Decoration|sway
brow|Eyebrow|Decoration|still
teeth|Teeth|Decoration|still
tongue|Tongue|Tentacle
belly|Belly|Decoration|bounce
bone|Bone|Decoration|still`,
beast:`tail|Tail|Tail
wing|Wing|Wing
horn|Horn|Horn
antler|Antlers|Horn
beak|Beak|Jaw
snout|Snout|Decoration|still
trunk|Trunk (nose)|Tentacle
claw|Claw|Hand
paw|Paw|Foot
hoof|Hoof|Foot
fin|Fin|Decoration|sway
shell|Shell|Decoration|still
spikes|Spikes|Decoration|still|burst|3
tentacle|Tentacle|Tentacle
feeler|Feeler|Horn
stinger|Stinger|Tail
mane|Mane|Decoration|sway
fang|Fang|Decoration|still
feather|Feathers|Decoration|sway|gust|2
web|Web|Decoration|still|grab|5
egg|Egg|Decoration|shake`,
mech:`wheel|Wheel|Wheel|roll
tread|Tank track|Decoration|shake|quake|3
propel|Propeller|Decoration|spin|gust|2
fan|Fan|Decoration|spin|gust|2
cog|Gear or cog|Decoration|turn
engine|Engine|Decoration|shake|quake|3
rocket|Rocket|Decoration|glow|bolt|0
jet|Jet|Decoration|glow|breath|0
pipe|Exhaust pipe|Decoration|shake|breath|7
piston|Piston|Decoration|pump|punch
spring|Spring|Decoration|bounce|punch
rarm|Robot arm|Arm
rleg|Robot leg|Leg
grab|Grabber|Hand
crane|Crane|Arm
antenna|Antenna|Horn
dish|Dish|Decoration|look|beam|4
screen|Screen|Decoration|glow|beam|6
light|Light|Decoration|glow|beam|6
button|Button|Decoration|still
dial|Dial|Decoration|turn
cannon|Cannon|Decoration|look|bolt|0
laser|Laser|Decoration|look|beam|6
drill|Drill|Decoration|drill|punch
saw|Saw|Decoration|spin|hook
magnet|Magnet|Decoration|shake|grab|4
battery|Battery|Decoration|glow|zap|4
cable|Cable|Tentacle
speaker|Speaker|Decoration|bounce|quake
hatch|Hatch|Decoration|open|bolt|4
motor|Motor|Decoration|shake|zap|4
steer|Steering wheel|Decoration|turn
seat|Seat|Decoration|still
window|Window|Decoration|glow|beam|6
wheelb|Handlebar|Decoration|look`,
thing:`top|Main part|Body
tleg|Table leg|Leg
lid|Lid|Decoration|open|smash
door|Door|Decoration|open|smash
drawer|Drawer|Decoration|pump|punch
handle|Handle|Decoration|still
knob|Knob|Decoration|turn
shelf|Shelf|Decoration|still
cushion|Cushion|Decoration|bounce
wheelt|Caster wheel|Wheel|roll
rope|Rope|Tail
chain|Chain|Tail
flag|Flag|Decoration|wave|gust|2
sail|Sail|Decoration|wave|gust|2
cloth|Cloth|Decoration|wave
bell|Bell|Decoration|swing|quake|6
clock|Clock hand|Decoration|turn
pendulum|Pendulum|Decoration|swing|hook
tap|Tap or faucet|Decoration|still|breath|1
bottle|Bottle|Decoration|shake|breath|1
cup|Cup|Decoration|still|breath|1
book|Book|Decoration|open|burst|7
lamp|Lamp|Decoration|glow|beam|6
candle|Candle|Decoration|glow|breath|0
ball|Ball|Decoration|turn|smash
box|Box|Decoration|still|smash
balloon|Balloon|Decoration|float
wood|Plank or stick|Decoration|still|smash
nail|Nail or screw|Decoration|still
key|Key|Decoration|turn
sign|Sign|Decoration|swing
roof|Roof|Decoration|still
chimney|Chimney|Decoration|still|breath|0`,
wild:`leaf|Leaf|Decoration|sway
branch|Branch|Arm
stem|Trunk or stem|Body
root|Root|Leg
flower|Flower|Decoration|sway|burst|5
petal|Petals|Decoration|turn|burst|5
thorn|Thorns|Decoration|still|bolt|5
vine|Vine|Tentacle
cap|Mushroom cap|Decoration|bounce|burst|5
fruit|Fruit|Decoration|swing|bolt|5
rock|Rock|Decoration|still|bolt|3
crystal|Crystal|Decoration|glow|beam|6
flame|Flame|Decoration|flicker|breath|0
smoke|Smoke|Decoration|float|breath|7
cloud|Cloud|Decoration|float|zap|4
rain|Rain or drop|Decoration|float|bolt|1
wavew|Wave|Decoration|wave|breath|1
snow|Snow or ice|Decoration|turn|burst|1
bolt|Lightning|Decoration|shake|zap|4
star|Star|Decoration|turn|bolt|6
moon|Moon|Decoration|float|beam|7
sun|Sun|Decoration|turn|burst|0
planet|Planet|Decoration|turn|smash
ghost|Ghostly part|Decoration|float|burst|7
goo|Goo or slime|Decoration|bounce|burst|5
bubble|Bubble|Decoration|float|bolt|1`,
gear:`sword|Sword or blade|Weapon
axe|Axe|Weapon
hammer|Hammer|Weapon
spear|Spear|Weapon
whip|Whip|Tail
gun|Blaster|Decoration|look|bolt|4
bow|Bow|Decoration|look|bolt|2
wand|Wand or staff|Weapon
bomb|Bomb|Decoration|shake|burst|0
shield|Shield|Shield
hat|Hat|Decoration|still
helmet|Helmet|Decoration|still|smash
crown|Crown|Decoration|still
glasses|Glasses|Decoration|still|beam|6
mask|Mask|Decoration|still
cape|Cape|Decoration|wave
scarf|Scarf|Decoration|wave
belt|Belt|Decoration|still
pack|Backpack|Decoration|bounce
armor|Armor|Decoration|still
boot|Boot|Foot
glove|Glove|Hand
gem|Jewel|Decoration|glow|beam|6
tool|Tool|Weapon
instr|Instrument|Decoration|bounce|quake|6
skate|Skate or board|Wheel|roll`};
const LBX={own:{id:'own',n:'Your own',type:'Decoration',jb:'sway',g:''}};for(let g in nmText)for(let l of nmText[g].split('\n')){let [id,n,type,jb,o,e]=l.split('|');LBX[id]={id,n,type,jb:jb||'',o:o||'',e:e?+e:undefined,g}}
const JOBS={'':'Like a living part',still:'Stays still',spin:'Spins fast',rotor:'Spins like a rotor',turn:'Turns slowly',roll:'Rolls along',swing:'Swings',sway:'Sways',wave:'Waves like cloth',shake:'Shakes',open:'Opens and shuts',pump:'Pushes in and out',bounce:'Springs',look:'Aims around',glow:'Pulses',flicker:'Flickers',float:'Floats',drill:'Drills'};
const nmCenter=new Set(['spin','rotor','turn','roll','drill']);
/* a name you made up: letters, numbers and a few marks */
const nmClean=s=>String(s||'').replace(/[^\p{L}\p{N} '&!?.-]/gu,'').replace(/\s+/g,' ').trim().slice(0,20);
function cleanLb(d){if(d.lb!==undefined&&!(typeof d.lb==='string'&&Object.hasOwn(LBX,d.lb)))delete d.lb;if(d.jb!==undefined&&!(typeof d.jb==='string'&&d.jb&&Object.hasOwn(JOBS,d.jb)))delete d.jb;if(d.nm!==undefined){let s=typeof d.nm==='string'?nmClean(d.nm):'';if(s)d.nm=s;else delete d.nm}}
const nmOf=d=>d.nm||(d.lb&&d.lb!=='own'&&LBX[d.lb]?.n)||'';
/* the parts a player can fight with, by the name they were given */
function nmMotion(m,add){let by=new Map;for(let n of m.list){let q=n.d.lb&&LBX[n.d.lb];if(!q?.o)continue;let k=nmOf(n.d);(by.get(k)||by.set(k,[]).get(k)).push(n)}for(let [k,l] of by){let was=m.mo.groups.length;add('gear',k,l);let g=m.mo.groups[was];if(g)g.lb=l[0].d.lb}}
function nmLikely(M,put,aff){for(let g of M.groups){let q=g.lb&&LBX[g.lb];if(!q)continue;put(g,q.o,ACTS[q.o]?.mp?8.4:7.4,q.e??aff)}}
/* ---------- how named things move ---------- */
function jobSet(m){let l=[];for(let n of m.list){let j=n.d.jb;if(!j||n.d.rg||n.d.vs!=null)continue;let q=Q(...n.d.q),e=extent(n.d.p),N=V(0,0,1).applyQuaternion(q),U=V(0,1,0).applyQuaternion(q),R=V(1,0,0).applyQuaternion(q),c=V(...n.d.pos).sub(V(...n.d.joint));l.push({n,j,N,U,R,L:e.h>=e.w?U:R,len:max(e.w,e.h),rad:min(e.w,e.h)/2||.05,c,round:e.w/e.h>.72&&e.w/e.h<1.38,far:c.length()>.15*max(e.w,e.h),p0:n.piv.position.clone(),i:n.i*1.7})}return l.length?l:null}
function jobMove(m,t,v=0){let ac=m.act?.ids?.mv?null:m.act,u=ac?ac.u:0,w=ac?actWind(u):0,h=ac?actHit(u):0;for(let q of m.jobs){let {n,j,N,U,R,L}=q,me=ac&&(ac.ids.includes(n.d.id)||ac.ids.includes(n.gr?.d.id)),H=me?h:0,Wd=me?w:0,A=me?1:0,p=n.piv,rot=(a,x)=>p.quaternion.setFromAxisAngle(a,x),T0=t+q.i;p.position.copy(q.p0);p.scale.set(1,1,1);
 switch(j){case 'still':p.quaternion.identity();break;
 case 'spin':q.a=(q.a||0)+clamp(t-(q.t??t),0,.1)*(9+16*A);rot(N,q.a);break;
 case 'rotor':q.a=(q.a||0)+clamp(t-(q.t??t),0,.1)*(10+16*A);rot(L===U?R:U,q.a);break;
 case 'turn':q.a=(q.a||0)+clamp(t-(q.t??t),0,.1)*(.9+9*A);rot(N,q.a);break;
 case 'drill':q.a=(q.a||0)+clamp(t-(q.t??t),0,.1)*(3+22*A);rot(L,q.a);break;
 case 'roll':{let d=m.mo?.S?.dist??m.walk*.1,x=abs(N.x)>.45,o=x||q.round;rot(o?N:V(1,0,0),d/q.rad*(x?N.x<0?-1:1:o?-1:1)+TAU*H);break}
 case 'swing':rot(N,.42*sin(t*2.5+q.i)*(1-A)-1.2*Wd+1.5*H);break;
 case 'sway':rot(N,.10*sin(T0*1.6)+.05*sin(T0*2.7)).multiply(_fq.setFromAxisAngle(R,.09*sin(T0*1.3)+.16*v));break;
 case 'wave':rot(U,.34*sin(t*4.4+q.i)+.12*sin(t*7.1)).multiply(_fq.setFromAxisAngle(R,.10*sin(t*3.2)+.30*v));break;
 case 'shake':rot(N,.025*sin(t*41+q.i)*(1+2*A));p.position.addScaledVector(U,.006*sin(t*53+q.i)*(1+3*A));break;
 case 'open':{let k=fr1(t*.22+q.i*.3),o=k<.12?smooth(k/.12):k<.34?1:k<.42?1-smooth((k-.34)/.08):0;o=A?Wd*1.2:o*.8;let a=q.c.clone().addScaledVector(N,-q.c.dot(N));if(a.lengthSq()<1e-5)a.copy(U);a.normalize();rot(V().crossVectors(N,a).negate(),1.1*o);break}
 case 'pump':p.quaternion.identity();p.position.addScaledVector(q.far?q.c.clone().normalize():L,q.len*(A?-.25*Wd+.8*H:.12*sin(t*5+q.i)));break;
 case 'bounce':{let s=1+.07*sin(t*5+q.i)+.10*v*abs(sin(t*8))-.3*Wd+.5*H;p.quaternion.identity();p.scale.set(mix(1,s,abs(L.x))*(1+(1-s)*.4*(1-abs(L.x))),mix(1,s,abs(L.y))*(1+(1-s)*.4*(1-abs(L.y))),mix(1,s,abs(L.z))*(1+(1-s)*.4*(1-abs(L.z))));break}
 case 'look':p.quaternion.copy(qe(-.12*wander(t,q.i,2.2)-.25*Wd,A?0:.5*wander(t,q.i+3,2),0));if(H)p.position.addScaledVector(V(0,0,1),-.10*q.len*H);break;
 case 'glow':{let s=1+.045*sin(t*3.2+q.i)+.22*Wd;p.quaternion.identity();p.scale.setScalar(s);break}
 case 'flicker':{let s=.10*sin(t*11+q.i)+.06*sin(t*23);rot(N,.07*sin(t*7+q.i));p.scale.set(1-s*.5+.25*Wd,1+s+.4*Wd,1-s*.5+.25*Wd);break}
 case 'float':p.position.addScaledVector(V(0,1,0),.05*q.len*sin(T0*1.7)+.02);rot(N,.05*sin(T0*1.1));break}
 q.t=t}}
