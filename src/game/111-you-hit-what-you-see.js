/* ================================================================
   040 · YOU HIT WHAT YOU SEE
   Every body is measured once from its real shape. Blows, shots and
   shoving all use that width instead of one number for everybody.
   ================================================================ */
function seenR(g){let H=hullOf(g),b=hullBox(H),h=b.y1-b.y0,L=[],v=V(),X=g.position.x,Z=g.position.z;for(let {m,p} of H)for(let i=0;i<p.length;i+=3){v.set(p[i],p[i+1],p[i+2]).applyMatrix4(m.matrixWorld);let u=(v.y-b.y0)/(h||1);if(u>.12&&u<.72)L.push(HY(v.x-X,v.z-Z))}if(L.length<6)return 0;L.sort((a,b)=>a-b);return min(L[Math.floor(L.length*.7)],Math.sqrt((b.x1-b.x0)*(b.z1-b.z0))*.5+.06)}
const hrKeep={};
function hr(e){if(e.br)return e.br;let s=e.scale||1,base=.36*s;if(e.limb)return base;if(!e.g||e.prop||e.born||e.under>0)return base;let k=(e.cr||e.gk||(e.model?'':'w'+(e.art?.t??'')))+(e.phase||0);if(k&&hrKeep[k])return e.br=hrKeep[k]*s;let old=e.g.scale.x;if(old<.98&&!e.model)return base;let q=seenR(e.g);if(!q)return e.br=base;q=clamp(q*.94,.34*s,1.05*s);if(k.length>1)hrKeep[k]=q/s;return e.br=q}
/* a giant's leg is as thick as it looks, and sits where it looks */
function limbSize(o){let H=o.hull0??=hullOf(o.m.root);for(let e of run.enemies)if(e.limb&&!e.lc){let L=H.filter(h=>{let n=h.m;while(n&&n!==e.n.piv)n=n.parent;return n===e.n.piv});if(!L.length){e.lc=1;continue}let b=hullBox(L),s=.25*(b.x1-b.x0+b.z1-b.z0);e.br=clamp(s,.6,1.7);e.lc=V((b.x0+b.x1)/2,b.y0,(b.z0+b.z1)/2).applyMatrix4(e.n.piv.matrixWorld.clone().invert())}}
function limbStep(e){let v=e.lc?.isVector3?e.lc.clone().applyMatrix4(e.n.piv.matrixWorld):e.n.a.getWorldPosition(V());e.x=clamp(v.x,-world.w,world.w);e.z=clamp(v.z,-world.l,world.l)}
/* solid giants: you slide along a foot instead of standing in it */

