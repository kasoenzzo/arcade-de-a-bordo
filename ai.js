/* Rivales de Molino, Hex, Infección y Tres en raya total. Nivel 1 fácil, 2 normal, 3 difícil. */
(()=>{
const now=()=>performance.now(),rnd=n=>Math.random()*n|0;
const AI={};

/* ---- Tres en raya total: Montecarlo con selección UCB ---- */
const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const line=(a,o)=>{for(const[x,y,z]of L){const v=a[o+x];if(v&&v!==3&&v===a[o+y]&&v===a[o+z])return v}for(let i=0;i<9;i++)if(!a[o+i])return 0;return 3};
const uLegal=s=>{const o=[];for(let B=0;B<9;B++){if(s.w[B]||(s.f>=0&&s.f!==B))continue;for(let k=0;k<9;k++)if(!s.c[B*9+k])o.push(B*9+k)}return o};
const uPlay=(s,m,p)=>{s.c[m]=p;const B=m/9|0;s.w[B]=line(s.c,B*9);s.f=s.w[m%9]?-1:m%9;s.W=line(s.w,0)};
const uClone=s=>({c:s.c.slice(),w:s.w.slice(),f:s.f,W:s.W||0});
AI.uttt=(S,lv,ms)=>{const root={s:uClone(S),p:2,k:null,n:0,q:0,m:-1};const cap=lv===1?35:1e9,T=ms||(lv===3?900:200),t0=now();let it=0;
  const lg=uLegal(root.s);if(lv>1)for(const m of lg){const s=uClone(S);uPlay(s,m,2);if(s.W===2)return m}
  while(it<cap&&(it%16||now()-t0<T)){it++;const path=[root];let nd=root;
    while(!nd.s.W){if(!nd.k)nd.k=uLegal(nd.s).map(m=>({m,p:3-nd.p,k:null,n:0,q:0,s:null}));if(!nd.k.length)break;
      let b=null,bv=-1e9;for(const c of nd.k){const v=c.n?c.q/c.n+1.1*Math.sqrt(Math.log(nd.n+1)/c.n):1e6+Math.random();if(v>bv){bv=v;b=c}}
      if(!b.s){b.s=uClone(nd.s);uPlay(b.s,b.m,nd.p);path.push(b);nd=b;break}path.push(b);nd=b;if(lv===1)break}
    let w=nd.s.W;if(!w){const s=uClone(nd.s);let p=nd.p;while(!s.W){const l=uLegal(s);if(!l.length)break;uPlay(s,l[rnd(l.length)],p);p=3-p}w=s.W}
    for(const x of path){x.n++;x.q+=w===3||!w?0:w===3-x.p?1:-1}}
  let b=root.k[0];for(const c of root.k)if(c.n>b.n||(c.n===b.n&&c.q>b.q))b=c;return b.m};

/* ---- Infección 7×7: búsqueda alfa-beta con tiempo ---- */
const N=7,NEAR=[],FAR=[];for(let i=0;i<49;i++){const r=i/N|0,c=i%N;NEAR[i]=[];FAR[i]=[];for(let a=-2;a<=2;a++)for(let d=-2;d<=2;d++){if(!a&&!d)continue;const y=r+a,x=c+d;if(y<0||x<0||y>6||x>6)continue;(Math.max(Math.abs(a),Math.abs(d))===1?NEAR:FAR)[i].push(y*N+x)}}
const aMoves=(b,p)=>{const o=[],seen=new Uint8Array(49);for(let i=0;i<49;i++){if(b[i]!==p)continue;for(const j of NEAR[i])if(!b[j]&&!seen[j]){seen[j]=1;o.push([i,j,true])}for(const j of FAR[i])if(!b[j])o.push([i,j,false])}return o};
const aApply=(b,m,p)=>{const n=b.slice();if(!m[2])n[m[0]]=0;n[m[1]]=p;for(const j of NEAR[m[1]])if(n[j]===3-p)n[j]=p;return n};
const aEval=(b,p)=>{let v=0;for(let i=0;i<49;i++)v+=b[i]===p?1:b[i]===3-p?-1:0;return v};
AI.ataxx=(b,lv,T)=>{const gain=(m,p)=>{let g=m[2]?1:0;for(const j of NEAR[m[1]])if(b[j]===3-p)g+=2;return g};
  const ms=aMoves(b,2);if(!ms.length)return null;
  if(lv===1){ms.sort((x,y)=>gain(y,2)+Math.random()*5-gain(x,2)-Math.random()*5);return ms[0]}
  const t0=now(),lim=T||(lv===3?700:120),maxD=lv===3?8:1;let best=ms[0],stop=false;
  const ab=(bd,p,d,al,be)=>{if(now()-t0>lim){stop=true;return 0}if(d<=0)return aEval(bd,p);const l=aMoves(bd,p);if(!l.length){const e=aEval(bd,p);if(!aMoves(bd,3-p).length)return e*100;return -ab(bd,3-p,d-1,-be,-al)}
    for(const m of l){let g=m[2]?1:0;for(const j of NEAR[m[1]])if(bd[j]===3-p)g+=2;m[3]=g}l.sort((x,y)=>y[3]-x[3]);
    for(const m of l){const v=-ab(aApply(bd,m,p),3-p,d-1,-be,-al);if(stop)return 0;if(v>al){al=v;if(al>=be)break}}return al};
  ms.forEach(m=>m[3]=gain(m,2)+Math.random()*.5);ms.sort((x,y)=>y[3]-x[3]);
  for(let d=1;d<=maxD&&!stop;d++){let al=-1e9,bm=null;for(const m of ms){const v=-ab(aApply(b,m,2),1,d-1,-1e9,-al);if(stop)break;if(v>al){al=v;bm=m}}if(bm&&!stop){best=bm;ms.splice(ms.indexOf(bm),1);ms.unshift(bm)}}
  return best};

/* ---- Hex: distancias entre lados contando los puentes, en tableros de cualquier tamaño ---- */
const HX={},hx=n=>HX[n]||(HX[n]=(()=>{const at=(r,c)=>r>=0&&r<n&&c>=0&&c<n?r*n+c:-1,NB=[],BR=[];
  for(let i=0;i<n*n;i++){const r=i/n|0,c=i%n;NB[i]=[at(r-1,c),at(r-1,c+1),at(r,c-1),at(r,c+1),at(r+1,c-1),at(r+1,c)].filter(x=>x>=0);
    /* puente: casilla a dos pasos y las dos libres que la conectan */BR[i]=[[r-2,c+1,r-1,c,r-1,c+1],[r-1,c+2,r-1,c+1,r,c+1],[r+1,c+1,r,c+1,r+1,c],[r+2,c-1,r+1,c,r+1,c-1],[r+1,c-2,r+1,c-1,r,c-1],[r-1,c-1,r,c-1,r-1,c]].map(q=>[at(q[0],q[1]),at(q[2],q[3]),at(q[4],q[5])]).filter(q=>q[0]>=0&&q[1]>=0&&q[2]>=0)}
  return{NB,BR}})());
/* distancias desde un lado; f=0 inicio, 1 final; con pu se cuentan los puentes */
const hD=(b,n,p,f,pu)=>{const{NB,BR}=hx(n),D=new Int16Array(n*n).fill(999);let cur=[],nx=[];const push=(i,d)=>{if(b[i]===3-p)return;const nd=d+(b[i]===p?0:1);if(nd<D[i]){D[i]=nd;(b[i]===p?cur:nx).push(i)}},cel=(l,k)=>p===1?(f?(n-1-l)*n+k:l*n+k):(f?k*n+n-1-l:k*n+l);
  for(let k=0;k<n;k++)push(cel(0,k),0);
  /* en la segunda línea, con los dos huecos del borde libres, ya se está unido */
  if(pu)for(let k=0;k<n;k++){const k2=f?k-1:k+1;if(k2>=0&&k2<n&&!b[cel(0,k)]&&!b[cel(0,k2)])push(cel(1,k),0)}
  let d=0;while(cur.length||nx.length){while(cur.length){const i=cur.pop();if(D[i]>d)continue;for(const j of NB[i])push(j,D[i]);if(pu)for(const q of BR[i])if(!b[q[1]]&&!b[q[2]])push(q[0],D[i])}cur=nx;nx=[];d++}return D};
AI.hexDist=(b,p)=>{const n=Math.round(Math.sqrt(b.length)),D=hD(b,n,p,0);let m=999;for(let k=0;k<n;k++)m=Math.min(m,D[p===1?(n-1)*n+k:k*n+n-1]);return m};
/* longitud del camino más corto y cuántas casillas distintas lo mantienen */
const hVal=(b,n,p)=>{const A=hD(b,n,p,0,1),B=hD(b,n,p,1,1);let m=999,c=0;for(let i=0;i<b.length;i++){if(b[i]===3-p)continue;const t=A[i]+B[i]-(b[i]===p?0:1);if(t<m){m=t;c=1}else if(t===m&&!b[i])c++}return m>=900?99:m-Math.min(c,24)*.03};
AI.hex=(b,lv)=>{b=b.slice();const n=Math.round(Math.sqrt(b.length)),NB=hx(n).NB,md=(n-1)/2,free=[];for(let i=0;i<b.length;i++)if(!b[i])free.push(i);
  const ev=t=>hVal(b,n,1)-hVal(b,n,2)+(t?-.45:.45);const sc=[];
  for(const i of free){b[i]=2;if(AI.hexDist(b,2)===0)return i;let v=hVal(b,n,1)-hVal(b,n,2);b[i]=1;v+=.9*hVal(b,n,2)-.9*hVal(b,n,1);b[i]=0;v-=(Math.abs((i/n|0)-md)+Math.abs(i%n-md))*.03;sc.push([v+Math.random()*(lv===1?2.6:.15),i])}
  sc.sort((x,y)=>y[0]-x[0]);if(lv<3||free.length<3)return sc[0][1];
  /* difícil: comprueba las mejores respuestas del rival y mi réplica */
  let best=sc[0][1],bv=-1e9;const t0=now();for(const[,i]of sc.slice(0,22)){if(now()-t0>900)break;b[i]=2;let worst=1e9;const rep=[];
    for(const j of free){if(j===i)continue;b[j]=1;const e=ev(1);b[j]=0;rep.push([e,j])}rep.sort((x,y)=>x[0]-y[0]);
    for(const[,j]of rep.slice(0,7)){b[j]=1;let mine=-1e9;if(AI.hexDist(b,1)===0)mine=-1e6;else for(const k of sc.slice(0,18).map(x=>x[1]).concat(NB[j])){if(b[k])continue;b[k]=2;const e=ev(0);b[k]=0;if(e>mine)mine=e}b[j]=0;if(mine<worst)worst=mine;if(worst<bv)break}
    b[i]=0;if(worst>bv){bv=worst;best=i}}return best};

/* ---- Molino: alfa-beta con tiempo ---- */
const ADJ=Array.from({length:24},(_,i)=>{const r=i>>3,k=i&7,o=[r*8+(k+1)%8,r*8+(k+7)%8];if(k&1){if(r>0)o.push(i-8);if(r<2)o.push(i+8)}return o});
const MI=[];for(let r=0;r<3;r++)for(const k of[0,2,4,6])MI.push([r*8+k,r*8+k+1,r*8+(k+2)%8]);for(const k of[1,3,5,7])MI.push([k,8+k,16+k]);
const MO=Array.from({length:24},(_,i)=>MI.filter(m=>m.includes(i)).map(m=>m.filter(x=>x!==i)));
const mill=(b,i,p)=>MO[i].some(([x,y])=>b[x]===p&&b[y]===p);
const mC=(b,p)=>{let n=0;for(let i=0;i<24;i++)if(b[i]===p)n++;return n};
const mRem=(b,p)=>{const o=[],f=[];for(let i=0;i<24;i++)if(b[i]===p){o.push(i);if(!mill(b,i,p))f.push(i)}return f.length?f:o};
const mMoves=(b,h,p)=>{const o=[],add=(f,t)=>{if(f>=0)b[f]=0;const ml=mill(b,t,p);if(f>=0)b[f]=p;if(ml)for(const r of mRem(b,3-p))o.push([f,t,r]);else o.push([f,t,-1])};
  if(h[p]>0){for(let t=0;t<24;t++)if(!b[t])add(-1,t);return o}const fly=mC(b,p)===3;for(let f=0;f<24;f++){if(b[f]!==p)continue;if(fly){for(let t=0;t<24;t++)if(!b[t])add(f,t)}else for(const t of ADJ[f])if(!b[t])add(f,t)}return o};
const mDo=(b,h,m,p)=>{if(m[0]>=0)b[m[0]]=0;else h[p]--;b[m[1]]=p;if(m[2]>=0)b[m[2]]=0},mUn=(b,h,m,p)=>{b[m[1]]=0;if(m[0]>=0)b[m[0]]=p;else h[p]++;if(m[2]>=0)b[m[2]]=3-p};
const mEv=(b,h,p)=>{let v=0;for(const q of[p,3-p]){const s=q===p?1:-1;let n=h[q],mo=0;for(let i=0;i<24;i++)if(b[i]===q){n++;mo+=.3;for(const j of ADJ[i])if(!b[j])mo+=1}let t=0;for(const m of MI){let a=0,o=0;for(const i of m){if(b[i]===q)a++;else if(b[i])o++}if(a===3)t+=1.4;else if(a===2&&!o)t+=1}v+=s*(n*9+mo*.6+t*2.2)}return v};
AI.mill=(b0,h0,lv,T)=>{const b=b0.slice(),h={1:h0[1],2:h0[2]};let ms=mMoves(b,h,2);if(!ms.length)return null;
  if(lv===1){const k=ms.filter(m=>m[2]>=0);if(k.length&&Math.random()<.7)return k[rnd(k.length)];return ms[rnd(ms.length)]}
  const t0=now(),lim=T||(lv===3?800:150),maxD=lv===3?14:2;let stop=false,cnt=0;
  const ab=(p,d,al,be)=>{if(!(++cnt&63)&&now()-t0>lim)stop=true;if(stop)return 0;if(!h[p]&&mC(b,p)<3)return-1000-d;const l=mMoves(b,h,p);if(!l.length)return-1000-d;if(d<=0)return mEv(b,h,p);
    l.sort((x,y)=>(y[2]>=0)-(x[2]>=0));for(const m of l){mDo(b,h,m,p);const v=-ab(3-p,d-1,-be,-al);mUn(b,h,m,p);if(stop)return 0;if(v>al){al=v;if(al>=be)break}}return al};
  ms.sort(()=>Math.random()-.5);ms.sort((x,y)=>(y[2]>=0)-(x[2]>=0));let best=ms[0];
  for(let d=1;d<=maxD&&!stop;d++){let al=-1e9,bm=null;for(const m of ms){mDo(b,h,m,2);const v=-ab(1,d-1,-1e9,-al);mUn(b,h,m,2);if(stop)break;if(v>al){al=v;bm=m}}if(bm&&!stop){best=bm;ms.splice(ms.indexOf(bm),1);ms.unshift(bm);if(al>900)break}}
  return best};
AI._t={uLegal,uPlay,aMoves,aApply,aEval,mMoves,mDo,mC};
window.ARCAI=AI})();
