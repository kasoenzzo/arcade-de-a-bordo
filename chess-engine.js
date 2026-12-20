/* Motor de ajedrez: reglas completas, búsqueda alfa-beta con quiescencia, tabla de transposición y profundización iterativa.
   La función se serializa para ejecutarse también dentro de un Web Worker. */
function CHESSENG(){
'use strict';
const EP=1,CS=2,DB=4;
const KNJ=[],KGJ=[],RAY=[];
const DIR=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
for(let s=0;s<64;s++){const r=s>>3,c=s&7;KNJ[s]=[];KGJ[s]=[];RAY[s]=[];
  for(const[dr,dc]of[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8)KNJ[s].push(rr*8+cc)}
  for(const[dr,dc]of DIR){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8)KGJ[s].push(rr*8+cc)}
  for(const[dr,dc]of DIR){const ray=[];let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){ray.push(rr*8+cc);rr+=dr;cc+=dc}RAY[s].push(ray)}}
/* Zobrist con generador determinista: el hilo principal y el worker calculan las mismas claves */
let seed=0x9e3779b9;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return(t^t>>>14)>>>0};
const ZP=[];for(let i=0;i<12;i++){ZP.push(new Uint32Array(64));for(let s=0;s<64;s++)ZP[i][s]=rnd()}
const ZC=new Uint32Array(16);for(let i=0;i<16;i++)ZC[i]=rnd();const ZE=new Uint32Array(8);for(let i=0;i<8;i++)ZE[i]=rnd();const ZS=rnd();
const zi=p=>p>0?p-1:5-p;
const CRM=new Uint8Array(64).fill(15);CRM[60]=12;CRM[63]=14;CRM[56]=13;CRM[4]=3;CRM[7]=11;CRM[0]=7;
const FENP={P:1,N:2,B:3,R:4,Q:5,K:6,p:-1,n:-2,b:-3,r:-4,q:-5,k:-6};const PCH=' PNBRQK';

const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const hashOf=p=>{let h=0;for(let s=0;s<64;s++)if(p.b[s])h^=ZP[zi(p.b[s])][s];h^=ZC[p.cr];if(p.ep>=0)h^=ZE[p.ep&7];if(p.side<0)h^=ZS;return h>>>0};
const fromFEN=f=>{const[bd,sd,cr,ep,hm,fm]=f.trim().split(/\s+/),p={b:new Int8Array(64),side:sd==='b'?-1:1,cr:0,ep:-1,hm:+hm||0,fm:+fm||1,h:0,kw:-1,kb:-1,st:[],keys:[]};
  let s=0;for(const ch of bd){if(ch==='/')continue;if(/\d/.test(ch))s+=+ch;else{p.b[s]=FENP[ch];if(ch==='K')p.kw=s;if(ch==='k')p.kb=s;s++}}
  if(cr&&cr!=='-'){if(cr.includes('K'))p.cr|=1;if(cr.includes('Q'))p.cr|=2;if(cr.includes('k'))p.cr|=4;if(cr.includes('q'))p.cr|=8}
  if(ep&&ep!=='-')p.ep=(8-(+ep[1]))*8+'abcdefgh'.indexOf(ep[0]);p.h=hashOf(p);p.keys.push(p.h);return p};
const toFEN=p=>{let o='';for(let r=0;r<8;r++){let e=0;for(let c=0;c<8;c++){const v=p.b[r*8+c];if(!v){e++;continue}if(e){o+=e;e=0}const ch=PCH[Math.abs(v)];o+=v>0?ch:ch.toLowerCase()}if(e)o+=e;if(r<7)o+='/'}
  const cr=(p.cr&1?'K':'')+(p.cr&2?'Q':'')+(p.cr&4?'k':'')+(p.cr&8?'q':'')||'-';
  return `${o} ${p.side>0?'w':'b'} ${cr} ${p.ep>=0?'abcdefgh'[p.ep&7]+(8-(p.ep>>3)):'-'} ${p.hm} ${p.fm}`};
const clone=p=>({b:p.b.slice(),side:p.side,cr:p.cr,ep:p.ep,hm:p.hm,fm:p.fm,h:p.h,kw:p.kw,kb:p.kb,st:[],keys:p.keys.slice()});

const attacked=(b,s,by)=>{const r=s>>3,c=s&7;
  if(by>0){if(r<7){if(c>0&&b[s+7]===1)return true;if(c<7&&b[s+9]===1)return true}}
  else{if(r>0){if(c>0&&b[s-9]===-1)return true;if(c<7&&b[s-7]===-1)return true}}
  const n=2*by,k=6*by,rk=4*by,bs=3*by,q=5*by;
  for(const t of KNJ[s])if(b[t]===n)return true;for(const t of KGJ[s])if(b[t]===k)return true;
  const R=RAY[s];for(let d=0;d<8;d++){const ray=R[d],a=d<4?rk:bs;for(let i=0;i<ray.length;i++){const v=b[ray[i]];if(v){if(v===a||v===q)return true;break}}}
  return false};
const inCheck=p=>attacked(p.b,p.side>0?p.kw:p.kb,-p.side);

/* movimientos pseudo-legales; caps=true solo capturas y coronaciones */
const gen=(p,caps)=>{const b=p.b,s=p.side,M=[];
  const add=(f,t,pc,fl,pr)=>M.push({f,t,pc,cap:b[t],fl:fl||0,pr:pr||0,sc:0});
  for(let f=0;f<64;f++){const pc=b[f];if(!pc||(pc>0)!==(s>0))continue;const a=pc*s;
    if(a===1){const r=f>>3,c=f&7,d=s>0?-8:8,t=f+d,last=s>0?r===1:r===6,stt=s>0?r===6:r===1;
      if(!b[t]){if(last)for(const pr of[5,4,3,2])add(f,t,pc,0,pr);else if(!caps){add(f,t,pc);if(stt&&!b[t+d])add(f,t+d,pc,DB)}}
      for(const dc of[-1,1]){if(c+dc<0||c+dc>7)continue;const x=t+dc;if(b[x]&&(b[x]>0)!==(s>0)){if(last)for(const pr of[5,4,3,2])add(f,x,pc,0,pr);else add(f,x,pc)}else if(x===p.ep&&!b[x])M.push({f,t:x,pc,cap:-s,fl:EP,pr:0,sc:0})}}
    else if(a===2||a===6){for(const t of(a===2?KNJ:KGJ)[f]){const v=b[t];if(v?(v>0)!==(s>0):!caps)add(f,t,pc)}
      if(a===6&&!caps){if(s>0&&f===60){if(p.cr&1&&!b[61]&&!b[62]&&b[63]===4&&!attacked(b,60,-1)&&!attacked(b,61,-1)&&!attacked(b,62,-1))add(60,62,pc,CS);if(p.cr&2&&!b[59]&&!b[58]&&!b[57]&&b[56]===4&&!attacked(b,60,-1)&&!attacked(b,59,-1)&&!attacked(b,58,-1))add(60,58,pc,CS)}
        if(s<0&&f===4){if(p.cr&4&&!b[5]&&!b[6]&&b[7]===-4&&!attacked(b,4,1)&&!attacked(b,5,1)&&!attacked(b,6,1))add(4,6,pc,CS);if(p.cr&8&&!b[3]&&!b[2]&&!b[1]&&b[0]===-4&&!attacked(b,4,1)&&!attacked(b,3,1)&&!attacked(b,2,1))add(4,2,pc,CS)}}}
    else{const R=RAY[f],d0=a===4?0:4,d1=a===3?8:a===4?4:8;for(let d=a===5?0:d0;d<d1;d++){const ray=R[d];for(let i=0;i<ray.length;i++){const t=ray[i],v=b[t];if(v){if((v>0)!==(s>0))add(f,t,pc);break}if(!caps)add(f,t,pc)}}}}
  return M};

const make=(p,m)=>{const b=p.b,s=p.side;let h=p.h;p.st.push({cr:p.cr,ep:p.ep,hm:p.hm,h,kw:p.kw,kb:p.kb});
  h^=ZP[zi(m.pc)][m.f];
  if(m.fl&EP){const cs=m.t+(s>0?8:-8);h^=ZP[zi(b[cs])][cs];b[cs]=0}else if(b[m.t])h^=ZP[zi(b[m.t])][m.t];
  const np=m.pr?m.pr*s:m.pc;b[m.f]=0;b[m.t]=np;h^=ZP[zi(np)][m.t];
  if(m.fl&CS){const rf=m.t===62?63:m.t===58?56:m.t===6?7:0,rt=m.t===62?61:m.t===58?59:m.t===6?5:3,rp=b[rf];b[rt]=rp;b[rf]=0;h^=ZP[zi(rp)][rf]^ZP[zi(rp)][rt]}
  if(m.pc===6)p.kw=m.t;else if(m.pc===-6)p.kb=m.t;
  h^=ZC[p.cr];p.cr&=CRM[m.f]&CRM[m.t];h^=ZC[p.cr];
  if(p.ep>=0)h^=ZE[p.ep&7];p.ep=m.fl&DB?(m.f+m.t)>>1:-1;if(p.ep>=0)h^=ZE[p.ep&7];
  p.hm=(m.pc===1||m.pc===-1||m.cap)?0:p.hm+1;if(s<0)p.fm++;p.side=-s;h^=ZS;p.h=h>>>0;p.keys.push(p.h)};
const unmake=(p,m)=>{const b=p.b,u=p.st.pop();p.keys.pop();p.side=-p.side;const s=p.side;
  b[m.f]=m.pc;if(m.fl&EP){b[m.t]=0;b[m.t+(s>0?8:-8)]=m.cap}else b[m.t]=m.cap;
  if(m.fl&CS){const rf=m.t===62?63:m.t===58?56:m.t===6?7:0,rt=m.t===62?61:m.t===58?59:m.t===6?5:3;b[rf]=b[rt];b[rt]=0}
  p.cr=u.cr;p.ep=u.ep;p.hm=u.hm;p.h=u.h;p.kw=u.kw;p.kb=u.kb;if(s<0)p.fm--};
const leaves=(p,m)=>{make(p,m);const ok=!attacked(p.b,p.side>0?p.kb:p.kw,p.side);unmake(p,m);return ok};
const legal=p=>gen(p,false).filter(m=>leaves(p,m));
const perft=(p,d)=>{if(!d)return 1;let n=0;for(const m of gen(p,false)){make(p,m);if(!attacked(p.b,p.side>0?p.kb:p.kw,p.side))n+=perft(p,d-1);unmake(p,m)}return n};

/* tablas y repetición */
const repCount=p=>{let n=0;const k=p.keys,L=k.length-1;for(let i=L;i>=0&&i>=L-p.hm;i-=2)if(k[i]===p.h)n++;return n};
const insufficient=b=>{let minor=0,bw=[],other=0;for(let s=0;s<64;s++){const a=Math.abs(b[s]);if(!a||a===6)continue;if(a===2||a===3){minor++;if(a===3)bw.push((s>>3)+(s&7)&1)}else other++}
  if(other)return false;if(minor<=1)return true;if(minor===bw.length&&bw.every(x=>x===bw[0]))return true;return false};
const status=p=>{const ms=legal(p),chk=inCheck(p);if(!ms.length)return chk?{over:1,res:-p.side,why:'mate'}:{over:1,res:0,why:'ahogado'};
  if(insufficient(p.b))return{over:1,res:0,why:'material'};if(p.hm>=100)return{over:1,res:0,why:'50'};if(repCount(p)>=3)return{over:1,res:0,why:'repeticion'};return{over:0,chk,ms}};

/* evaluación: material y tablas de posición con fase de juego */
const VAL=[0,100,320,330,500,900,0];
const T=[[],
 [0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
 [-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
 [-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
 [0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
 [-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
 [-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]];
const KE=[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50];
const PH=[0,0,1,1,2,4,0];
const evaluate=p=>{const b=p.b;let mg=0,eg=0,ph=0,bw=0,bb=0,matW=0,matB=0,pw=0,pb=0;
  for(let s=0;s<64;s++){const v=b[s];if(!v)continue;const a=v>0?v:-v,w=v>0,i=w?s:((7-(s>>3))<<3)|(s&7);ph+=PH[a];
    if(a===6){const m=T[6][i],e=KE[i];if(w){mg+=m;eg+=e}else{mg-=m;eg-=e}continue}
    let x=VAL[a]+T[a][i],xe=x;if(a===1){xe=VAL[1]+T[1][i]*1.6+((w?7-(s>>3):(s>>3))-1)*6}
    if(w){mg+=x;eg+=xe;matW+=VAL[a];if(a===3)bw++;if(a===1)pw++}else{mg-=x;eg-=xe;matB+=VAL[a];if(a===3)bb++;if(a===1)pb++}}
  if(bw>1){mg+=30;eg+=40}if(bb>1){mg-=30;eg-=40}
  if(ph>24)ph=24;let e=(mg*ph+eg*(24-ph))/24;
  /* remate: lleva al rey sin apoyos al borde y acerca el propio */
  const diff=matW-matB;if(Math.abs(diff)>=400&&ph<=10){const win=diff>0,lk=win?p.kb:p.kw,wk=win?p.kw:p.kb;
    const cd=Math.max(3-(lk>>3),(lk>>3)-4)+Math.max(3-(lk&7),(lk&7)-4),kd=Math.abs((lk>>3)-(wk>>3))+Math.abs((lk&7)-(wk&7));const mop=cd*12+(14-kd)*5;e+=win?mop:-mop;
}
  return Math.round(p.side>0?e:-e)};

/* búsqueda */
const MATE=100000;let TT=new Map(),nodes=0,stop=false,deadline=0,killers=[];
const score=(m,tm,ply)=>{if(tm&&m.f===tm.f&&m.t===tm.t&&m.pr===tm.pr)return 1e6;if(m.cap)return 1e5+VAL[Math.abs(m.cap)]*10-VAL[Math.abs(m.pc)]/10;if(m.pr)return 9e4+m.pr;
  const k=killers[ply];if(k){if(k[0]&&k[0].f===m.f&&k[0].t===m.t)return 8e4;if(k[1]&&k[1].f===m.f&&k[1].t===m.t)return 7e4}return 0};
const order=(ms,tm,ply)=>{for(const m of ms)m.sc=score(m,tm,ply);ms.sort((a,b)=>b.sc-a.sc);return ms};
const qs=(p,a,bt,ply)=>{if((++nodes&2047)===0&&Date.now()>deadline)stop=true;if(stop)return 0;
  const sp=evaluate(p);if(sp>=bt)return sp;if(sp>a)a=sp;if(ply>40)return sp;
  const ms=order(gen(p,true),null,ply);for(const m of ms){if(!m.pr&&sp+VAL[Math.abs(m.cap)]+200<a)continue;make(p,m);
    if(attacked(p.b,p.side>0?p.kb:p.kw,p.side)){unmake(p,m);continue}const v=-qs(p,-bt,-a,ply+1);unmake(p,m);if(stop)return 0;if(v>=bt)return v;if(v>a)a=v}return a};
const search=(p,d,a,bt,ply)=>{if((++nodes&2047)===0&&Date.now()>deadline)stop=true;if(stop)return 0;
  if(ply&&(p.hm>=100||repCount(p)>=2))return 0;
  const chk=attacked(p.b,p.side>0?p.kw:p.kb,-p.side);if(chk)d++;if(d<=0)return qs(p,a,bt,ply);
  const a0=a,te=TT.get(p.h);let tm=null;
  if(te){tm=te.m;if(ply&&te.d>=d){const tv=te.v>MATE-1000?te.v-ply:te.v<-MATE+1000?te.v+ply:te.v;if(te.f===0)return tv;if(te.f===1&&tv>=bt)return tv;if(te.f===2&&tv<=a)return tv}}
  const ms=order(gen(p,false),tm,ply);let best=-MATE-1,bm=null,n=0;
  for(const m of ms){make(p,m);if(attacked(p.b,p.side>0?p.kb:p.kw,p.side)){unmake(p,m);continue}n++;
    let v;if(n===1)v=-search(p,d-1,-bt,-a,ply+1);else{v=-search(p,d-1,-a-1,-a,ply+1);if(v>a&&v<bt)v=-search(p,d-1,-bt,-a,ply+1)}
    unmake(p,m);if(stop)return 0;
    if(v>best){best=v;bm=m}if(v>a)a=v;if(a>=bt){if(!m.cap){const k=killers[ply]||(killers[ply]=[null,null]);if(!k[0]||k[0].f!==m.f||k[0].t!==m.t){k[1]=k[0];k[0]=m}}break}}
  if(!n)return chk?-MATE+ply:0;
  if(TT.size>400000)TT.clear();TT.set(p.h,{d,v:best>MATE-1000?best+ply:best<-MATE+1000?best-ply:best,f:best<=a0?2:best>=bt?1:0,m:bm?{f:bm.f,t:bm.t,pr:bm.pr}:null});return best};
/* nivel: {depth, ms, noise} */
const think=(p,o)=>{nodes=0;stop=false;killers=[];deadline=Date.now()+(o.ms||1e9);const root=legal(p);if(!root.length)return null;if(root.length===1)return{m:root[0],v:0,d:0};
  let best=root[0],bestV=0,dd=0;const noise=o.noise||0;for(const m of root)m.nz=noise?(Math.random()*2-1)*noise:0;
  for(let d=1;d<=(o.depth||64);d++){let a=-MATE-1,bm=null,bv=-MATE-1;const te=TT.get(p.h);order(root,te&&te.m||(best?{f:best.f,t:best.t,pr:best.pr}:null),0);
    for(let i=0;i<root.length;i++){const m=root[i];make(p,m);let v=-search(p,d-1,-MATE-1,-a+(noise?noise*2:0),1);unmake(p,m);if(stop)break;
      const vn=v+m.nz;if(vn>bv){bv=vn;bm=m}if(vn>a)a=vn}
    if(stop&&!bm)break;if(bm){best=bm;bestV=bv;dd=d}if(stop)break;if(Math.abs(bestV)>MATE-200)break;if(Date.now()>deadline-(o.ms||0)*.45&&o.ms)break}
  TT.set(p.h,{d:0,v:bestV,f:0,m:{f:best.f,t:best.t,pr:best.pr}});return{m:best,v:bestV,d:dd,n:nodes}};
const LEVELS={1:{depth:1,noise:220},2:{depth:2,noise:70},3:{depth:3,ms:500,noise:18},4:{ms:1100,noise:4},5:{ms:2600}};

/* notación en español: R rey, D dama, T torre, A alfil, C caballo */
const LET=['','','C','A','T','D','R'];
const sq=s=>'abcdefgh'[s&7]+(8-(s>>3));
const san=(p,m,ms)=>{let o;const a=Math.abs(m.pc);
  if(m.fl&CS)o=(m.t&7)===6?'O-O':'O-O-O';
  else{o=LET[a];if(a===1){if(m.cap)o='abcdefgh'[m.f&7]}else{const amb=ms.filter(x=>x!==m&&Math.abs(x.pc)===a&&x.t===m.t&&x.f!==m.f);
      if(amb.length){const sf=amb.some(x=>(x.f&7)===(m.f&7)),sr=amb.some(x=>(x.f>>3)===(m.f>>3));o+=!sf?'abcdefgh'[m.f&7]:!sr?String(8-(m.f>>3)):sq(m.f)}}
    if(m.cap)o+='x';o+=sq(m.t);if(m.pr)o+='='+LET[m.pr]}
  make(p,m);const st=status(p),ck=inCheck(p);unmake(p,m);if(st.over&&st.why==='mate')o+='#';else if(ck)o+='+';return o};

const run=(fen,moves,lv)=>{const p=fromFEN(fen);for(const[f,t,pr]of moves){const m=legal(p).find(x=>x.f===f&&x.t===t&&x.pr===(pr||0));if(m)make(p,m)}
  const r=think(p,typeof lv==='object'?lv:LEVELS[lv]||LEVELS[3]);return r?{f:r.m.f,t:r.m.t,pr:r.m.pr,v:r.v,d:r.d,n:r.n}:null};
return{START,fromFEN,toFEN,clone,legal,make,unmake,inCheck,status,evaluate,think,perft,san,sq,run,LEVELS,insufficient,repCount}}
window.CHESS2=CHESSENG();
