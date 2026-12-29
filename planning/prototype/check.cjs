const fs=require("fs");const src=fs.readFileSync(process.argv[2],"utf8").split("/*CORE*/")[1].split("/*END*/")[0];
const {LV,world,begin,tick}=new Function(src+";return{LV,world,begin,tick}")();
const N=8,DL=[[0,0],[-1,0],[1,0],[0,-1],[0,1]];
function search(v,light,ms){const w=world(v),B=[],seen=new Set(),t0=Date.now();let best=1e9;
 const pts=(v.s||[]);
 const h=s=>{let c=0,d=0,x=s.x,y=s.y;pts.forEach((p,k)=>{if(!(s.got>>k&1)){c++;d=d?Math.min(d,Math.hypot(p[0]-x,p[1]-y)):Math.hypot(p[0]-x,p[1]-y)}});return c?c*900+d:Math.hypot(v.d[0]-x,v.d[1]-y)};
 const put=(n)=>{const b=Math.floor((h(n.s)*1.0+n.c*4)/10);(B[b]=B[b]||[]).push(n)};
 put({s:begin(v),c:0,p:null});let cnt=0;
 for(let b=0;b<B.length;b++){while(B[b]&&B[b].length){const n=B[b].pop();if(++cnt%512==0&&Date.now()-t0>ms)return{r:"Zeit um",cnt};
  for(const m of[1,0,-1])for(const j of[false,true]){if(j&&n.s.on<0)continue;for(const[a,c]of light?DL:[[0,0]]){let s=n.s;
   for(let i=0;i<N&&!s.dead&&!s.won;i++)s=tick(w,s,{m,j:j&&i==0,tx:s.lx+a*40,ty:s.ly+c*40});
   if(s.dead)continue;const q={s,c:n.c+1,p:n,a:[m,j,a,c]};if(s.won){return{r:"lösbar",sek:(q.c*N/60).toFixed(1),cnt}}
   const k=[s.x/14|0,s.y/14|0,s.vy/180|0,s.on,s.lx/30|0,s.ly/30|0,s.got].join();if(seen.has(k))continue;seen.add(k);put(q);
   const nb=Math.floor((h(s)+q.c*4)/10);if(nb<b)b=nb}}
  }}
 return{r:"unlösbar",cnt}}
LV.forEach((v,i)=>console.log(i+1,v.n,"| Lampe beweglich:",JSON.stringify(search(v,true,14000)),"| Lampe fest:",JSON.stringify(search(v,false,3000))));
