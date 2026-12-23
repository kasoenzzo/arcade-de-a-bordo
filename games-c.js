/* Juegos de tablero para uno o dos */
(()=>{
const A=ARC,{store,shuf,clamp,$,seg,segOn,chip,MODE,sfx,win,toast,settle,vs,lvl,G}=A;
const names=(mode,p,a,b)=>mode==='cpu'?(p===1?'Tú':'La máquina'):A.P(p,p===1?a:b);

/* ===== Tres en raya ===== */
G.ttt={name:'Tres en raya',d:'Rápido, contra la máquina o a dos',p:'1–2',ac:'red',cat:'dos',
  help:'Consigue tres en línea antes que el rival. Contra la máquina juegas con las equis. Quien empieza se alterna en cada ronda. En difícil la máquina no se equivoca nunca: lo mejor que puedes sacar es un empate.',
  rec:()=>{const s=store.get('tttsc',null);return s&&(s.X||s.O)?`${s.X} – ${s.O}`:''},
  mount(el){
  const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const wn=b=>{for(const l of L)if(b[l[0]]&&b[l[0]]===b[l[1]]&&b[l[0]]===b[l[2]])return{p:b[l[0]],l};return null};
  const mm=(b,p,d)=>{const w=wn(b);if(w)return w.p==='O'?10-d:d-10;if(!b.includes(''))return 0;let best=p==='O'?-99:99;
    for(let i=0;i<9;i++)if(!b[i]){b[i]=p;const v=mm(b,p==='O'?'X':'O',d+1);b[i]='';best=p==='O'?Math.max(best,v):Math.min(best,v)}return best};
  let mode=store.get('tttmode','cpu'),sc=store.get('tttsc',{X:0,O:0,E:0}),starter='X',b,turn,end,res,timer,lastI=-1;
  el.innerHTML=`<div class="head"><div class="stat" id="ch"></div></div>`+seg('mode',MODE,mode)+
    `<div class="shell pap"><div class="ttt" id="tb"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="rs">Borrar marcador</button><button class="btn pri" id="nw">Otra ronda</button></div>`;
  const lv=lvl(el,'tttlv',()=>mode,()=>{starter='X';newRound()});
  const nm=p=>names(mode,p==='X'?1:2);
  const cpuSoon=()=>{clearTimeout(timer);timer=setTimeout(cpu,450)};
  const newRound=()=>{clearTimeout(timer);b=Array(9).fill('');turn=starter;end=false;res=null;lastI=-1;draw();if(mode==='cpu'&&turn==='O')cpuSoon()};
  const cpu=()=>{if(end)return;const e=b.map((v,i)=>v?-1:i).filter(i=>i>=0);let pick=null;
    if(Math.random()<[.6,.18,0][lv()-1]){pick=e[Math.random()*e.length|0];/* hasta la fácil remata si lo tiene hecho */for(const i of e){b[i]='O';if(wn(b))pick=i;b[i]=''}}
    else{let bv=-99;for(const i of shuf(e)){b[i]='O';const v=mm(b,'X',0);b[i]='';if(v>bv){bv=v;pick=i}}}put(pick)};
  const put=i=>{if(end||b[i])return;b[i]=turn;lastI=i;sfx.tap();const w=wn(b);if(w){end=true;res=w;sc[w.p]++}else if(!b.includes('')){end=true;sc.E++}else turn=turn==='X'?'O':'X';
    draw();if(end){store.set('tttsc',sc);starter=starter==='X'?'O':'X';settle(mode,res?(res.p==='X'?1:2):0,{win:'¡Ganas la ronda!'})}else if(mode==='cpu'&&turn==='O')cpuSoon()};
  const X='<svg viewBox="0 0 100 100"><path d="M24 26L76 74"/><path d="M76 24L25 77" class="s2"/></svg>',O='<svg viewBox="0 0 100 100"><path d="M50 21a29 29 0 1 0 .1 0"/></svg>';
  const draw=()=>{$(el,'#ch').innerHTML=vs([[nm('X'),sc.X,'#e2401d'],[nm('O'),sc.O,'#2f6fdb']],turn==='X'?1:2,end)+`<div class="chip"><b>${sc.E}</b><span>Empates</span></div>`;
    $(el,'#tb').innerHTML=b.map((v,i)=>`<button data-i="${i}" class="${v}${res&&res.l.includes(i)?' w':''}${i===lastI?' nu':''}" aria-label="Casilla ${i+1}${v?', '+v:''}">${v==='X'?X:v==='O'?O:''}</button>`).join('')+(res?(()=>{const P=i=>[(i%3)*33.33+16.67,(i/3|0)*33.33+16.67],[a,,c]=res.l,[x1,y1]=P(a),[x2,y2]=P(c),dx=(x2-x1)*.16,dy=(y2-y1)*.16;return `<svg class="strike" viewBox="0 0 100 100"><path d="M${x1-dx} ${y1-dy}L${x2+dx} ${y2+dy}" pathLength="1"/></svg>`})():'');
    $(el,'#st').textContent=res?A.gn(nm(res.p)):end?'Empate':mode==='cpu'&&turn==='O'?'La máquina piensa…':A.tt(nm(turn))};
  $(el,'#tb').onclick=e=>{const x=e.target.closest('button');if(end){if(!A.carded())newRound();return}if(!x||(mode==='cpu'&&turn==='O'))return;put(+x.dataset.i)};
  $(el,'#nw').onclick=newRound;$(el,'#rs').onclick=()=>{sc={X:0,O:0,E:0};store.set('tttsc',sc);sfx.tap();draw()};
  $(el,'[data-seg=mode]').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('tttmode',mode);segOn(el,'mode',mode);sc={X:0,O:0,E:0};store.set('tttsc',sc);starter='X';newRound()});
  newRound();return()=>clearTimeout(timer)}};

/* ===== Conecta 4 ===== */
G.c4={name:'Cuatro en línea',d:'Cuatro fichas en línea gana',p:'1–2',ac:'sun',cat:'dos',
  help:'Toca una columna para dejar caer tu ficha; si mantienes el dedo ves dónde va a caer. Gana quien alinee cuatro en horizontal, vertical o diagonal. Quien empieza se alterna.',
  rec:()=>{const s=store.get('c4sc',null);return s&&(s[1]||s[2])?`${s[1]} – ${s[2]}`:''},
  mount(el){
  const R=6,C=7,D=[[0,1],[1,0],[1,1],[1,-1]],K=['','#ff5b3a','#ffc53d'];
  const low=(b,c)=>{for(let r=R-1;r>=0;r--)if(!b[r*C+c])return r;return -1};
  const line=(b,i,p)=>{const r0=i/C|0,c0=i%C;for(const[dr,dc]of D){const cells=[i];for(const s of[1,-1]){let r=r0+dr*s,c=c0+dc*s;while(r>=0&&r<R&&c>=0&&c<C&&b[r*C+c]===p){cells.push(r*C+c);r+=dr*s;c+=dc*s}}if(cells.length>=4)return cells}return null};
  const wins=(b,c,p)=>{const r=low(b,c);if(r<0)return false;b[r*C+c]=p;const w=line(b,r*C+c,p);b[r*C+c]=0;return !!w};
  let mode=store.get('c4mode','cpu'),sc=store.get('c4sc',{1:0,2:0,E:0}),starter=1,b,turn,end,res,timer,lastI=-1,hist=[],pre=-1;
  const legal=()=>[...Array(C).keys()].filter(c=>low(b,c)>=0);
  /* máquina: busca varias jugadas por delante con poda alfa-beta y valora las líneas abiertas */
  const WIN=[];for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(const[dr,dc]of D){const cells=[];for(let k=0;k<4;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||rr>=R||cc<0||cc>=C)break;cells.push(rr*C+cc)}if(cells.length===4)WIN.push(cells)}
  const heur=bd=>{let v=0;for(const w of WIN){let a=0,h=0;for(const i of w){if(bd[i]===2)a++;else if(bd[i]===1)h++}if(a&&h)continue;v+=a===3?50:a===2?6:a===1?1:0;v-=h===3?55:h===2?6:h===1?1:0}for(let r=0;r<R;r++){if(bd[r*C+3]===2)v+=4;else if(bd[r*C+3]===1)v-=4}return v};
  const ORD=[3,2,4,1,5,0,6];
  const ab=(bd,d,a,bt,p)=>{let any=false,best=p===2?-1e9:1e9;for(const c of ORD){const r=low(bd,c);if(r<0)continue;any=true;const i=r*C+c;bd[i]=p;let v;
      if(line(bd,i,p))v=(p===2?1:-1)*(10000+d);else if(d<=1)v=heur(bd);else v=ab(bd,d-1,a,bt,3-p);bd[i]=0;
      if(p===2){if(v>best)best=v;if(v>a)a=v}else{if(v<best)best=v;if(v<bt)bt=v}if(a>=bt)break}return any?best:0};
  el.innerHTML=`<div class="head"><div class="stat" id="ch"></div></div>`+seg('mode',MODE,mode)+
    `<div class="shell"><div class="c4" id="cb"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn pri" id="nw">Otra ronda</button></div>`;
  const lv=lvl(el,'c4lv',()=>mode,()=>{});
  const cpu=()=>{if(end)return;const l=lv(),L=legal();let pick=L.find(c=>wins(b,c,2));if(pick==null&&(l>1||Math.random()<.5))pick=L.find(c=>wins(b,c,1));
    if(pick==null){let bv=-1e9;const bd=b.slice();for(const c of ORD){const r=low(bd,c);if(r<0)continue;const i=r*C+c;bd[i]=2;const v=ab(bd,[1,4,7][l-1],-1e9,1e9,1)+Math.random()*(l===1?40:3);bd[i]=0;if(v>bv){bv=v;pick=c}}}
    if(pick==null)pick=L[0];put(pick)};
  const cpuSoon=()=>{clearTimeout(timer);timer=setTimeout(cpu,520)},nm=p=>names(mode,p,'Rojo','Amarillo');
  const put=c=>{const r=low(b,c);if(end||r<0)return;hist.push({b:b.slice(),turn});const i=r*C+c;b[i]=turn;lastI=i;pre=-1;sfx.move();setTimeout(()=>sfx.note(150,.09),90+r*45);const w=line(b,i,turn);
    if(w){end=true;res=w;sc[turn]++}else if(!b.includes(0)){end=true;sc.E++}else turn=3-turn;
    draw();if(end){store.set('c4sc',sc);starter=3-starter;settle(mode,res?turn:0)}else if(mode==='cpu'&&turn===2)cpuSoon()};
  const newRound=()=>{clearTimeout(timer);b=Array(R*C).fill(0);turn=starter;end=false;res=null;lastI=-1;hist=[];pre=-1;draw();if(mode==='cpu'&&turn===2)cpuSoon()};
  const mine=()=>!end&&!(mode==='cpu'&&turn===2);
  const draw=()=>{const pr=pre>=0&&mine()?low(b,pre):-1;$(el,'#ch').innerHTML=vs([[nm(1),sc[1],K[1]],[nm(2),sc[2],K[2]]],turn,end)+`<div class="chip"><b>${sc.E}</b><span>Empates</span></div>`;
    $(el,'#cb').innerHTML=b.map((v,i)=>`<button data-c="${i%C}" class="${i%C===pre&&pr>=0?'hv ':''}${res&&res.includes(i)?'w':''}" aria-label="Columna ${i%C+1}">${v?`<i class="p${v}${i===lastI?' drop':''}" style="--h:${(i/C|0)+1}"></i>`:pr>=0&&i===pr*C+pre?`<i class="gh p${turn}"></i>`:''}</button>`).join('');
    $(el,'#un').disabled=!hist.length||end;$(el,'#st').textContent=res?A.gn(nm(turn)):end?'Empate':mode==='cpu'&&turn===2?'La máquina piensa…':A.tt(nm(turn))};
  const cb=$(el,'#cb'),colAt=e=>{const r=cb.getBoundingClientRect();return e.clientY<r.top-30||e.clientY>r.bottom+30?-1:clamp((e.clientX-r.left)/r.width*C|0,0,C-1)};
  cb.addEventListener('pointerdown',e=>{if(end){if(!A.carded())newRound();return}if(!mine())return;e.preventDefault();try{cb.setPointerCapture(e.pointerId)}catch(_){}pre=colAt(e);lastI=-1;draw()});
  cb.addEventListener('pointermove',e=>{if(pre<0)return;const c=colAt(e);if(c!==pre&&c>=0){pre=c;draw()}});
  cb.addEventListener('pointerup',e=>{if(pre<0)return;const c=colAt(e);pre=-1;if(c>=0&&low(b,c)>=0)put(c);else draw()});cb.addEventListener('pointercancel',()=>{pre=-1;draw()});
  $(el,'#nw').onclick=newRound;$(el,'#un').onclick=()=>{clearTimeout(timer);let h=hist.pop();if(mode==='cpu')while(h&&h.turn===2&&hist.length)h=hist.pop();if(!h)return;b=h.b;turn=h.turn;lastI=-1;sfx.tap();draw();if(mode==='cpu'&&turn===2)cpuSoon()};
  $(el,'[data-seg=mode]').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('c4mode',mode);segOn(el,'mode',mode);sc={1:0,2:0,E:0};store.set('c4sc',sc);starter=1;newRound()});
  A.keyH=e=>{if(/^[1-7]$/.test(e.key)&&mine())put(+e.key-1)};
  newRound();return()=>clearTimeout(timer)}};

/* ===== Reversi ===== */
G.rev={name:'Reversi',d:'Encierra fichas rivales para darles la vuelta',p:'1–2',ac:'jade',cat:'estrategia',
  help:'Coloca una ficha de modo que encierres fichas rivales en línea recta: se vuelven tuyas. Los puntos marcan dónde puedes jugar. Si alguien no puede mover, pasa. Gana quien tenga más fichas al final. Las esquinas valen oro: nadie te las puede quitar.',
  rec:()=>{const n=store.get('rvwins',0);return n?n+' ganadas':''},
  mount(el){
  const W=[100,-20,10,5,5,10,-20,100,-20,-50,-2,-2,-2,-2,-50,-20,10,-2,1,1,1,1,-2,10,5,-2,1,0,0,1,-2,5,5,-2,1,0,0,1,-2,5,10,-2,1,1,1,1,-2,10,-20,-50,-2,-2,-2,-2,-50,-20,100,-20,10,5,5,10,-20,100];
  const DIRS=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  let mode=store.get('rvmode','cpu'),b,turn,end,msg,timer,hist=[],lastI=-1,flipped=[];
  const fl2=(bd,i,p)=>{if(bd[i])return[];const r0=i>>3,c0=i&7,out=[];for(const[dr,dc]of DIRS){const t=[];let r=r0+dr,c=c0+dc;while(r>=0&&r<8&&c>=0&&c<8&&bd[r*8+c]===3-p){t.push(r*8+c);r+=dr;c+=dc}if(t.length&&r>=0&&r<8&&c>=0&&c<8&&bd[r*8+c]===p)out.push(...t)}return out};
  const mv2=(bd,p)=>{const m=[];for(let i=0;i<64;i++)if(!bd[i]&&fl2(bd,i,p).length)m.push(i);return m};
  /* máquina: mira varias jugadas por delante (posición, movilidad y esquinas) */
  const ev2=bd=>{let v=0,n=0;for(let i=0;i<64;i++){if(bd[i]===2)v+=W[i];else if(bd[i]===1)v-=W[i];if(bd[i])n++}if(n>54){let d=0;for(const x of bd)d+=x===2?1:x===1?-1:0;v+=d*12}return v+(mv2(bd,2).length-mv2(bd,1).length)*6};
  const ng=(bd,d,a,bt,p)=>{const m=mv2(bd,p);if(!d)return(p===2?1:-1)*ev2(bd);if(!m.length){if(!mv2(bd,3-p).length){let x=0;for(const k of bd)x+=k===2?1:k===1?-1:0;return(p===2?1:-1)*x*1000}return -ng(bd,d-1,-bt,-a,3-p)}
    let best=-1e9;for(const i of m){const f=fl2(bd,i,p),nb=bd.slice();nb[i]=p;f.forEach(k=>nb[k]=p);const v=-ng(nb,d-1,-bt,-a,3-p);if(v>best)best=v;if(v>a)a=v;if(a>=bt)break}return best};
  el.innerHTML=`<div class="head"><div class="stat" id="ch"></div></div>`+seg('mode',MODE,mode)+`<div class="shell"><div class="rv" id="rv"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const lv=lvl(el,'rvlv',()=>mode,()=>{});
  const nm=p=>names(mode,p,'Negras','Blancas'),count=p=>b.filter(x=>x===p).length;
  const newGame=()=>{clearTimeout(timer);b=Array(64).fill(0);b[27]=b[36]=2;b[28]=b[35]=1;turn=1;end=false;msg='';hist=[];lastI=-1;flipped=[];draw()};
  const cpuSoon=()=>{clearTimeout(timer);timer=setTimeout(cpu,650)};
  const put=i=>{const f=fl2(b,i,turn);if(end||!f.length)return;hist.push({b:b.slice(),turn});b[i]=turn;f.forEach(k=>b[k]=turn);msg='';lastI=i;flipped=f;sfx.pop();
    const o=3-turn;if(mv2(b,o).length)turn=o;else if(mv2(b,turn).length)msg=mode==='cpu'?(o===1?'No puedes mover: pasas. ':'La máquina no puede mover y pasa. '):`${nm(o)} no puede mover y pasa. `;else end=true;
    draw();if(end){const c1=count(1),c2=count(2);if(mode==='cpu'&&c1>c2)store.set('rvwins',store.get('rvwins',0)+1);settle(mode,c1===c2?0:c1>c2?1:2,{win:`¡Ganas ${c1} a ${c2}!`})}else if(mode==='cpu'&&turn===2)cpuSoon()};
  const cpu=()=>{const m=mv2(b,2),l=lv();if(!m.length||end)return;let bi=m[0],bv=-1e9;for(const i of m){const f=fl2(b,i,2),nb=b.slice();nb[i]=2;f.forEach(k=>nb[k]=2);const v=(l===1?W[i]+f.length:-ng(nb,l===2?3:5,-1e9,1e9,1))+Math.random()*(l===1?30:2);if(v>bv){bv=v;bi=i}}put(bi)};
  const draw=()=>{store.set('sv_rv',end?null:{b,turn,mode});const human=!(mode==='cpu'&&turn===2),hint=new Set(end||!human?[]:mv2(b,turn)),dist=i=>Math.max(Math.abs((i>>3)-(lastI>>3)),Math.abs((i&7)-(lastI&7)));
    $(el,'#ch').innerHTML=vs([[nm(1),count(1),'#17120a'],[nm(2),count(2),'#fff']],turn,end);
    $(el,'#rv').innerHTML=b.map((v,i)=>{const f=flipped.includes(i);return `<button data-i="${i}" class="${hint.has(i)?'hint':''}${i===lastI?' lst':''}" aria-label="Casilla ${i+1}${v?v===1?', negra':', blanca':''}">${v?`<i class="b${v}${f?' fl2':i===lastI?' nu':''}" style="--d:${f?dist(i):0}"></i>`:hint.has(i)?'<i class="h"></i>':''}</button>`}).join('');flipped=[];
    $(el,'#un').disabled=!hist.length||end;const c1=count(1),c2=count(2);
    $(el,'#st').textContent=end?(c1===c2?'Empate':`${A.gn(nm(c1>c2?1:2))} ${Math.max(c1,c2)} a ${Math.min(c1,c2)}`):msg+(human?A.tt(nm(turn)):'La máquina piensa…')};
  $(el,'#rv').onclick=e=>{const x=e.target.closest('button');if(!x||(mode==='cpu'&&turn===2))return;put(+x.dataset.i)};
  $(el,'#nw').onclick=()=>{sfx.tap();newGame()};$(el,'#un').onclick=()=>{clearTimeout(timer);let h=hist.pop();if(mode==='cpu')while(h&&h.turn===2&&hist.length)h=hist.pop();if(!h)return;b=h.b;turn=h.turn;msg='';lastI=-1;sfx.tap();draw();if(mode==='cpu'&&turn===2)cpuSoon()};
  $(el,'[data-seg=mode]').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('rvmode',mode);segOn(el,'mode',mode);newGame()});
  const v=store.get('sv_rv',null);if(v&&v.b&&v.mode===mode&&v.b.filter(Boolean).length>4){b=v.b;turn=v.turn;end=false;msg='';draw();if(mode==='cpu'&&turn===2)cpuSoon()}else newGame();return()=>clearTimeout(timer)}};

/* ===== Puntos y cajas ===== */
G.dots={name:'Puntos y cajas',d:'Cierra más cuadrados que tu rival',p:'1–2',ac:'sky',cat:'dos',
  help:'Por turnos, toca cerca del hueco entre dos puntos para trazar una línea. Si cierras un cuadrado es tuyo y vuelves a jugar. Gana quien tenga más. Truco: evita poner la tercera línea de un cuadrado.',
  rec:()=>{const n=store.get('dbwins',0);return n?n+' ganadas':''},
  mount(el){
  let n=store.get('dbn',4),mode=store.get('dbmode','cpu'),h,v,o,turn,sc,end,timer,last=null;const K=['','#e2401d','#2f6fdb'];
  el.innerHTML=`<div class="head"><div class="stat" id="ch"></div></div>`+seg('mode',MODE,mode)+seg('n',[['3','3 × 3'],['4','4 × 4'],['5','5 × 5'],['6','6 × 6']],String(n))+`<div class="shell pap"><svg class="dbs" id="db" viewBox="0 0 100 100"></svg></div>
    <div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const lv=lvl(el,'dblv',()=>mode,()=>{});
  const nm=p=>names(mode,p,'Rojo','Azul');
  /* estado como dos matrices de líneas; clonar es barato */
  const sd=(H,V,r,c)=>(H[r][c]?1:0)+(H[r+1][c]?1:0)+(V[r][c]?1:0)+(V[r][c+1]?1:0);
  const adj=(t,r,c)=>(t==='h'?[[r-1,c],[r,c]]:[[r,c-1],[r,c]]).filter(([y,x])=>y>=0&&y<n&&x>=0&&x<n);
  const lines=(H,V)=>{const L=[];for(let r=0;r<=n;r++)for(let c=0;c<n;c++)if(!H[r][c])L.push(['h',r,c]);for(let r=0;r<n;r++)for(let c=0;c<=n;c++)if(!V[r][c])L.push(['v',r,c]);return L};
  const cl=()=>[h.map(r=>r.slice()),v.map(r=>r.slice())],put1=(H,V,m)=>{(m[0]==='h'?H:V)[m[1]][m[2]]=1};
  /* cuántas cajas se lleva seguidas quien juega ahora si coge todo lo que puede (modifica H y V) */
  const greedy=(H,V)=>{let g=0,go=true;while(go){go=false;for(let r=0;r<n&&!go;r++)for(let c=0;c<n&&!go;c++)if(sd(H,V,r,c)===3){if(!H[r][c])H[r][c]=1;else if(!H[r+1][c])H[r+1][c]=1;else if(!V[r][c])V[r][c]=1;else V[r][c+1]=1;g++;go=true}}return g};
  const full=(H,V)=>{let k=0;for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(sd(H,V,r,c)===4)k++;return k};
  const gift=(H,V,m)=>{const a=H.map(r=>r.slice()),b=V.map(r=>r.slice());put1(a,b,m);const f=full(a,b);greedy(a,b);return full(a,b)-f};
  const newGame=()=>{clearTimeout(timer);last=null;h=Array.from({length:n+1},()=>Array(n).fill(0));v=Array.from({length:n},()=>Array(n+1).fill(0));o=Array.from({length:n},()=>Array(n).fill(0));turn=1;sc={1:0,2:0};end=false;draw()};
  const put=(t,r,c)=>{const Ar=t==='h'?h:v;if(end||Ar[r][c])return;Ar[r][c]=turn;last=t+r+','+c;let got=false;for(const[y,x]of adj(t,r,c))if(sd(h,v,y,x)===4&&!o[y][x]){o[y][x]=turn;sc[turn]++;got=true}
    got?sfx.good():sfx.tap();if(sc[1]+sc[2]===n*n)end=true;else if(!got)turn=3-turn;draw();
    if(end){if(mode==='cpu'&&sc[1]>sc[2])store.set('dbwins',store.get('dbwins',0)+1);settle(mode,sc[1]===sc[2]?0:sc[1]>sc[2]?1:2,{win:`¡Ganas ${sc[1]} a ${sc[2]}!`})}else if(mode==='cpu'&&turn===2){clearTimeout(timer);timer=setTimeout(cpu,got?330:480)}};
  const cpu=()=>{const L=shuf(lines(h,v)),l=lv(),take=L.find(m=>adj(...m).some(([y,x])=>sd(h,v,y,x)===3)),safe=L.filter(m=>adj(...m).every(([y,x])=>sd(h,v,y,x)<2));let pick=null;
    if(l===1&&Math.random()<.35)pick=L[0];
    /* difícil: regala las dos últimas cajas de una cadena para que el rival tenga que abrir la siguiente */
    if(!pick&&take&&l===3&&!safe.length){const[H,V]=cl(),g=greedy(H,V),rest=lines(H,V);if(g===2&&rest.length){const cost=Math.min(...rest.map(m=>gift(H,V,m)));if(cost>=3)pick=L.find(m=>!adj(...m).some(([y,x])=>sd(h,v,y,x)===3)&&gift(h,v,m)===2)||null}}
    if(!pick)pick=take||(safe.length?safe[0]:null);
    if(!pick){let bn=1e9;for(const m of L){const g=gift(h,v,m);if(g<bn){bn=g;pick=m}}}
    if(pick)put(...pick)};
  const M=7,U=()=>(100-2*M)/n;
  const draw=()=>{const u=U(),X=i=>M+i*u;let x='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(o[r][c])x+=`<rect class="bxs" x="${X(c)+1.5}" y="${X(r)+1.5}" width="${u-3}" height="${u-3}" rx="3" fill="${K[o[r][c]]}"/>`;
    const seg1=(t,r,c,p)=>t==='h'?`M${X(c)+2.6} ${X(r)}H${X(c+1)-2.6}`:`M${X(c)} ${X(r)+2.6}V${X(r+1)-2.6}`;
    for(let r=0;r<=n;r++)for(let c=0;c<n;c++)x+=`<path class="${h[r][c]?'ln':'gl'}${last==='h'+r+','+c?' nu':''}" d="${seg1('h',r,c)}" ${h[r][c]?`stroke="${K[h[r][c]]}"`:''} pathLength="1"/>`;for(let r=0;r<n;r++)for(let c=0;c<=n;c++)x+=`<path class="${v[r][c]?'ln':'gl'}${last==='v'+r+','+c?' nu':''}" d="${seg1('v',r,c)}" ${v[r][c]?`stroke="${K[v[r][c]]}"`:''} pathLength="1"/>`;
    for(let r=0;r<=n;r++)for(let c=0;c<=n;c++)x+=`<circle cx="${X(c)}" cy="${X(r)}" r="2.1" fill="#17120a"/>`;
    $(el,'#db').innerHTML=x;$(el,'#ch').innerHTML=vs([[nm(1),sc[1],K[1]],[nm(2),sc[2],K[2]]],turn,end);
    $(el,'#st').textContent=end?(sc[1]===sc[2]?'Empate':A.gn(nm(sc[1]>sc[2]?1:2))):mode==='cpu'&&turn===2?'La máquina piensa…':sc[1]+sc[2]?A.tt(nm(turn)):`${A.tt(nm(turn),1)}: toca entre dos puntos`};
  $(el,'[data-seg=n]').onclick=e=>{const x=e.target.closest('button');if(!x)return;n=+x.dataset.v;store.set('dbn',n);segOn(el,'n',x.dataset.v);newGame()};
  /* se traza la línea libre más cercana al dedo */
  $(el,'#db').addEventListener('pointerdown',e=>{if(end||(mode==='cpu'&&turn===2))return;const q=$(el,'#db').getBoundingClientRect(),px=(e.clientX-q.left)/q.width*100,py=(e.clientY-q.top)/q.height*100,u=U();let bd=u*.55,bm=null;for(const m of lines(h,v)){const mx=M+(m[2]+(m[0]==='h'?.5:0))*u,my=M+(m[1]+(m[0]==='v'?.5:0))*u,d=m[0]==='h'?Math.hypot((px-mx)*.75,(py-my)*1.15):Math.hypot((px-mx)*1.15,(py-my)*.75);if(d<bd){bd=d;bm=m}}if(bm){e.preventDefault();put(...bm)}});
  $(el,'#nw').onclick=()=>{sfx.tap();newGame()};
  $(el,'[data-seg=mode]').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('dbmode',mode);segOn(el,'mode',mode);newGame()});
  newGame();return()=>clearTimeout(timer)}};
})();
