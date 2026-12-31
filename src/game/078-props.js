/* ================================================================
   PROPS · crates and jars built like real things, one shape shared
   by every copy so a yard full of them costs next to nothing
   ================================================================ */
const propOf={};
function propModel(k){let key=k+(world.i)+(cfg().quality?1:0);if(propOf[key])return propOf[key];let g=grp(null),R=seed(91),b=world.b,B=(q,geo,c,...v)=>kb(q,block(g,geo,c,...v)),sh=(c,f)=>C(c).multiplyScalar(f).getHex();
 if(k==='crate'){let w='#d9985a',d='#8f5735';B(7,unitBox,sh(w,.62),0,.47,0,.84,.86,.84);
  for(let f=0;f<4;f++){let s=sin(f*PI/2),c=cos(f*PI/2),put=(q,col,x,y,z,a,h,t)=>B(q,unitBox,col,c*x+s*z,y,-s*x+c*z,f%2?t:a,h,f%2?a:t);for(let j=0;j<3;j++)put(7,sh(w,.90+.16*R()),0,.225+j*.245,.435,.78,.225,.05);put(7,d,0,.88,.45,.98,.15,.09);put(7,d,0,.075,.45,.98,.15,.09)}
  for(let x of [-1,1])for(let z of [-1,1]){B(7,unitBox,sh(d,1.12),x*.43,.48,z*.43,.15,.90,.15);for(let y of [.09,.88])block(g,lowSphere,'#ffd98a',x*.43,y,z*.505,.032,.032,.02).userData.noInk=1}
  for(let j=-1;j<2;j++)B(7,unitBox,sh(w,.98+.08*j),j*.25,.90,0,.235,.05,.80)}
 else{let c=b[4],cr='#fff0cf',Y=(n,P)=>lathe('jar'+n,P);B(5,Y('a',[[0,.0],[.24,.0],[.30,.03],[.44,.24],[.52,.48],[.50,.68],[.38,.88],[.27,.97],[.25,1.03]]),c,0,0,0,1,1,1);B(5,Y('b',[[.50,.36],[.535,.40],[.545,.50],[.535,.60],[.50,.64]]),cr,0,0,0,1,1,1);B(5,Y('c',[[.24,.965],[.345,1.01],[.36,1.07],[.335,1.12],[.25,1.125],[.21,1.06],[.18,1.0],[0,.97]]),cr,0,0,0,1,1,1);B(5,Y('d',[[.30,.0],[.33,.03],[.33,.07],[.28,.09]]),sh(c,.7),0,0,0,1,1,1);
  for(let i=0;i<9;i++){let a=i*TAU/9;block(g,unitGem,c,sin(a)*.525,.50,cos(a)*.525,.055,.075,.055).userData.noInk=1}}
 let m=bake(g);sc.remove(m);m.traverse(o=>{if(o.geometry)o.geometry.userData.keep=true;if(o.material)o.material.userData.keep=true});delete m.userData.ink;return propOf[key]=m}
function propCopy(k,g,s){let m=propModel(k).clone();m.scale.setScalar(s);m.traverse(o=>o.raycast=()=>{});g.add(m);world.shadeOld=1;return m}
