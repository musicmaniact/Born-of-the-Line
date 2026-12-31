/* ================================================================
   REGIONS · every patch of the picture, small ones nested in big ones
   ================================================================ */
function seeMaxMin(a,w,h,r,up){let t=new Float32Array(w*h),o=new Float32Array(w*h),L=max(w,h),Q=new Int32Array(L+1),s=up?1:-1;/* one pass with a short list of candidates instead of a look at every neighbor */
 let run=(A,B,at,st,n)=>{let b=0,e=0;for(let x=0,k=0;x<n;x++){for(;k<n&&k<=x+r;k++){let u=A[at+k*st]*s;while(e>b&&A[at+Q[e-1]*st]*s<=u)e--;Q[e++]=k}while(Q[b]<x-r)b++;B[at+x*st]=A[at+Q[b]*st]}};
 for(let y=0;y<h;y++)run(a,t,y*w,1,w);for(let x=0;x<w;x++)run(t,o,x,w,h);return o}
function seeRegions(L,w,h,m){let n=w*h,l=new Float32Array(n);for(let i=0;i<n;i++)l[i]=L[i*3];let cr=max(3,round(max(w,h)*.011)),cl=seeMaxMin(seeMaxMin(l,w,h,cr,true),w,h,cr,false),line=new Uint8Array(n);for(let i=0;i<n;i++)line[i]=cl[i]-l[i]>11?1:0;
 /* a small mark standing alone, like a dot or a smile, is a thing of its own */
 let q=seeLabel(line,w,h),own=new Uint8Array(q.L.length),big=max(w,h);for(let i=1;i<q.L.length;i++){let c=q.L[i];own[i]=c.n>7&&(max(c.x1-c.x0,c.y1-c.y0)<big*.2||c.y1-c.y0<big*.14&&c.x1-c.x0<big*.34)?1:0}
 let par=new Int32Array(n),size=new Int32Array(n).fill(1),inn=new Float32Array(n);for(let i=0;i<n;i++)par[i]=i;let find=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i};
 let kind=i=>line[i]?own[q.lab[i]]?2:1:0,ed0=[],bk=Array.from({length:400},()=>[]),near=(i,j)=>{let a=kind(i),b=kind(j);if(a===1||b===1||a!==b||!!m[i]!==!!m[j])return;if(a===2){let x=find(i),y=find(j);if(x!==y){par[y]=x;size[x]+=size[y]}return}let d=HY(L[i*3]-L[j*3],L[i*3+1]-L[j*3+1],L[i*3+2]-L[j*3+2]);bk[min(399,round(d*8))].push(i,j)};
 for(let i=0;i<n;i++){let x=i%w;if(x<w-1)near(i,i+1);if(i<n-w){near(i,i+w);if(x<w-1)near(i,i+w+1);if(x)near(i,i+w-1)}}
 for(let b=0;b<400;b++){let e=b/8,l=bk[b];for(let k=0;k<l.length;k+=2){let a=find(l[k]),c=find(l[k+1]);if(a===c)continue;if(e<=min(inn[a]+70/size[a],inn[c]+70/size[c])||e<1.6){if(size[a]<size[c])[a,c]=[c,a];par[c]=a;size[a]+=size[c];inn[a]=max(inn[a],inn[c],e)}}}
 for(let b=0;b<400;b++){let l=bk[b];for(let k=0;k<l.length;k+=2){let a=find(l[k]),c=find(l[k+1]);if(a!==c&&(size[a]<16||size[c]<16)){if(size[a]<size[c])[a,c]=[c,a];par[c]=a;size[a]+=size[c]}}}
 let leaf=new Int32Array(n).fill(-1),N=[],ids=new Map,st=[];for(let i=0;i<n;i++){if(kind(i)===1)continue;let f=find(i),k=ids.get(f);if(k===undefined){k=N.length;ids.set(f,k);N.push({id:k,n:0,c:[0,0,0],x0:w,y0:h,x1:0,y1:0,up:-1,kids:null,cost:0,per:0,nb:new Map,in:m[i]?1:0})}leaf[i]=k;st.push(i)}
 /* outlines belong to whatever they surround: each side takes its half */
 for(let k=0;k<st.length;k++){let i=st[k],x=i%w;for(let j of [x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<n&&leaf[j]<0&&!!m[j]===!!m[i]){leaf[j]=leaf[i];st.push(j)}}
 for(let i=0;i<n;i++)if(leaf[i]<0){leaf[i]=N.length;let z=[i];N.push({id:leaf[i],n:0,c:[0,0,0],x0:w,y0:h,x1:0,y1:0,up:-1,kids:null,cost:0,per:0,nb:new Map,in:m[i]?1:0});while(z.length){let o=z.pop(),x=o%w;for(let j of [x?o-1:-1,x<w-1?o+1:-1,o-w,o+w])if(j>=0&&j<n&&leaf[j]<0&&!!m[j]===!!m[o]){leaf[j]=leaf[i];z.push(j)}}}
 let hard=new Float32Array(N.length);for(let i=0;i<n;i++){let a=N[leaf[i]],x=i%w,y=(i-x)/w,f=kind(i)===1?.02:1;a.n++;hard[leaf[i]]+=f;for(let c=0;c<3;c++)a.c[c]+=L[i*3+c]*f;a.x0=min(a.x0,x);a.x1=max(a.x1,x);a.y0=min(a.y0,y);a.y1=max(a.y1,y);let go=j=>{let b=leaf[j];if(b===leaf[i])return;a.per++;N[b].per++;if(N[b].in!==a.in)return;a.nb.set(b,(a.nb.get(b)||0)+1);N[b].nb.set(a.id,(N[b].nb.get(a.id)||0)+1)};if(x<w-1)go(i+1);else a.per++;if(i<n-w)go(i+w);else a.per++;if(!x)a.per++;if(!y)a.per++}
 for(let a of N)a.c=a.c.map(v=>v/max(.01,hard[a.id]));
 let H1=[],less=(a,b)=>a[0]<b[0],push=e=>{let i=H1.length;H1.push(e);while(i){let p=(i-1)>>1;if(!less(H1[i],H1[p]))break;[H1[i],H1[p]]=[H1[p],H1[i]];i=p}},pop=()=>{let t=H1[0],e=H1.pop();if(H1.length){H1[0]=e;let i=0;for(;;){let c=i*2+1;if(c>=H1.length)break;if(c+1<H1.length&&less(H1[c+1],H1[c]))c++;if(!less(H1[c],H1[i]))break;[H1[i],H1[c]]=[H1[c],H1[i]];i=c}}return t},cost=(a,b,len)=>{let d=HY((a.c[0]-b.c[0])*.8,a.c[1]-b.c[1],a.c[2]-b.c[2]);return (d+3)*Math.pow(min(a.n,b.n),.42)*(1.55-min(1,len/min(a.per,b.per)))};
 for(let a of N)for(let [b,k] of a.nb)if(b>a.id)push([cost(a,N[b],k),a.id,b]);
 while(H1.length){let [c,i,j]=pop(),a=N[i],b=N[j];if(a.up>=0||b.up>=0)continue;let k=a.nb.get(j)||0,e={id:N.length,n:a.n+b.n,c:[0,1,2].map(z=>(a.c[z]*a.n+b.c[z]*b.n)/(a.n+b.n)),x0:min(a.x0,b.x0),x1:max(a.x1,b.x1),y0:min(a.y0,b.y0),y1:max(a.y1,b.y1),up:-1,kids:[i,j],cost:max(c,a.cost,b.cost),per:a.per+b.per-2*k,nb:new Map,in:a.in};a.up=b.up=e.id;for(let s of [a,b]){for(let [z,v] of s.nb)if(z!==i&&z!==j&&N[z].up<0)e.nb.set(z,(e.nb.get(z)||0)+v);s.nb=null}N.push(e);for(let [z,v] of e.nb){let t=N[z];t.nb.delete(i);t.nb.delete(j);t.nb.set(e.id,v);push([cost(e,t,v),e.id,z])}}
 return {leaf,N,line,w,h}}
/* the patches under a point, from the smallest to the largest, and the one most people mean */
function seeUnder(R,i,top=1e9){let c=[],k=R.leaf[i],last=0;while(k>=0){let a=R.N[k];if(a.n>top)break;if(a.n>=9&&(a.n>last*1.22||!c.length)){c.push(k);last=a.n}else if(c.length)c[c.length-1]=k;k=a.up}let best=0,v=0;for(let j=0;j<c.length;j++){let a=R.N[c[j]],u=j+1<c.length?R.N[c[j+1]]:null,s=(u?(u.cost+8)/(a.cost+8):1.2)*(a.n<30?.5:1);if(s>v){v=s;best=j}}return {c,best}}
function seeLeaves(R,k,out=new Set){let st=[k];while(st.length){let a=R.N[st.pop()];if(a.kids)st.push(...a.kids);else out.add(a.id)}return out}

