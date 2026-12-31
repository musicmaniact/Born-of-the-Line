/* ================================================================
   HOURS · a stage starts in the morning and ends in evening gold.
   A guardian brings its own weather, and it clears when it falls.
   ================================================================ */
const hours=[
 {sun:[-.66,.70,.27],lit:'#fff3d2',shd:null,sky:null,k:0,warm:0,ex:1},
 {sun:[-.42,.88,.24],lit:'#fff8e6',shd:null,sky:null,k:0,warm:0,ex:1.02},
 {sun:[.60,.70,.30],lit:'#ffe9bd',shd:null,sky:['#3f86d6','#a9d4ee','#fff0cf'],k:.35,warm:.18,ex:1},
 {sun:[.74,.50,.36],lit:'#ffd08a',shd:'#8b7fd2',sky:['#4a6fc8','#f0b395','#ffe0a4'],k:.62,warm:.55,ex:1.0},
 {sun:[-.58,.62,.44],lit:'#dfe3ff',shd:'#6a6cc0',sky:['#262c55','#5f6396','#c8a3b8'],k:.72,warm:-.45,ex:.95}];
function hourPaint(h,u=1){let w=world,L=lands3[w.i],soft=[4,8].includes(w.i)?.35:1,mix3=(uni,base,to,k)=>WU[uni].value.set(base).lerp(C(to),k);mix3('uLit',L.lt,h.lit,.75*soft*u);mix3('uShd',L.sh,h.shd||L.sh,.6*soft*u);let S=h.sky||L.sky,k=(h.k||0)*soft*u,U=w.sky?.U;if(U)['a','b','c'].forEach((n,i)=>U[n].value.set(L.sky[i]).lerp(C(S[i]),k));mix3('uHz',L.sky[2],S[2],k);mix3('uSk',L.sky[1],S[1],k);if(sc.fog)sc.fog.color.set(L.sky[2]).lerp(C(S[2]),k*.9);if(U)U.cs.value.set(L.cs).lerp(C(S[1]),k*.35);LN.k.warm=h.warm*soft*u;LN.k.expo=mix(1,h.ex,u)}
function hourSet(n){let w=world;if(!w)return;w.hour=n;let h=hours[n];if(h.sun)WU.uSun.value.set(...h.sun).normalize();w.shadeOld=1;hourPaint(h);w.hourTo=null}
/* slide from the weather of now to another one */
function hourGo(n,s=2.5){let w=world;if(w&&w.hour!==n)w.hourTo={n,t:0,s,a:hours[w.hour||0]}}
function hourRun(dt){let w=world,q=w?.hourTo;if(!q)return;q.t=min(1,q.t+dt/q.s);let e=q.t*q.t*(3-2*q.t),b=hours[q.n];if(e<.5)hourPaint(q.a,1-e*2);else hourPaint(b,e*2-1);if(q.t>=1){w.hour=q.n;w.hourTo=null}}
function hourOf(stage){if(stage.trek)return stage.boss||stage.lair?4:min(3,stage.trek.k);if(stage.boss)return 4;return 0}
