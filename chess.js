/* Ajedrez: interfaz con arrastrar y soltar, animaciones, reloj, guardado y motor en segundo plano */
(()=>{
if(!window.ARC||!window.CHESS2)return;
const A=ARC,{store,$,sfx,win,toast,G,buzz}=A;
const E=CHESS2,PC=window.CHESS_PIECES||{};
const IMG={};for(const k in PC)IMG[k]=`url('data:image/svg+xml;utf8,${encodeURIComponent(PC[k]).replace(/'/g,'%27')}')`;
const KEY=['','P','N','B','R','Q','K'],pk=v=>v>0?KEY[v]:KEY[-v].toLowerCase();
const pimg=(k,cls)=>`<i class="${cls||'pi'}" style="background-image:${IMG[k]}"></i>`;
const LVN=['','Novato','Aficionado','Club','Experto','Maestro'],LVD=['','Comete errores a menudo','Ve las jugadas simples','Calcula un poco','Piensa bien sus jugadas','Juega en serio'];
const WHY={mate:'Jaque mate',ahogado:'Rey ahogado',material:'Material insuficiente','50':'Regla de los 50 movimientos',repeticion:'Triple repetición',tiempo:'Se acabó el tiempo',abandono:'Abandono'};
const MAT=[0,1,3,3,5,9,0];
/* problemas de mate generados con el motor y comprobados: cada uno tiene una sola primera jugada ganadora */
const PZ=[["8/8/R6p/8/1P2P2k/2K5/8/6R1 w - - 0 45",1,[16,23,0]],["8/8/8/p2k4/K1p5/8/3q4/8 b - - 1 61",1,[51,33,0]],["8/6p1/p7/1p5p/5p2/3kr3/5r2/R2K4 b - - 5 59",1,[53,61,0]],["r7/pp3Qrk/1q5p/3p2p1/3B4/5P2/1PP3PP/4RRK1 w - - 1 28",1,[13,14,0]],["4N1k1/4Q3/8/8/Pp6/6KP/6P1/8 w - - 0 77",1,[12,14,0]],["5R1B/2pB3k/6pp/2p5/8/8/PP4PP/5RK1 w - - 3 35",1,[61,13,0]],["r7/1p4p1/6p1/5p2/4kP2/P7/1r5P/3qB1K1 b - - 1 34",1,[59,60,0]],["8/5p2/1p2p3/3p2q1/3P4/5k2/7K/8 b - - 13 58",1,[30,54,0]],["r2qkb1r/pppnp3/2n1p1pp/3pP1NQ/3P4/2N5/PPP2PPP/R1B1K2R w KQkq - 0 10",1,[31,22,0]],["1Qb1k2r/r3bpp1/p6p/3P4/8/P1N3B1/1PP5/4R1K1 w - - 3 40",1,[1,2,0]],["6k1/6pp/4b3/pp6/n1Pr1B2/PK5P/6P1/6R1 b - c3 0 35",2,[35,34,0]],["5k2/1pb2ppp/8/5p2/Q1P1p3/4P1PK/1P1r1q2/6R1 b - - 1 29",1,[53,55,0]],["r3Q3/pp3p1k/1q4rp/3p2p1/3B4/5P2/1PP3PP/4RRK1 w - - 5 27",2,[4,13,0]],["5rk1/5ppp/2R1p3/3b4/3P4/2p1b3/2P3r1/1K6 b - - 3 37",1,[54,62,0]],["6kB/2pB4/5Rpp/2p5/8/8/PP4PP/5RK1 w - - 1 34",2,[21,5,0]],["2K5/8/3q4/1b6/3k4/8/8/8 b - - 9 71",1,[25,16,0]],["r2qkb1r/pppnp1p1/2n1p2p/3pP1N1/3P4/2N5/PPP2PPP/R1BQK2R w KQkq - 0 9",2,[59,31,0]],["r4k2/1R5B/6R1/p1p5/5P2/2P1P2p/P6P/4K3 w - - 0 27",1,[22,6,0]],["5k2/1pb2ppp/8/5p2/Q1P1p3/4P1P1/1P1rqPK1/6R1 b - - 2 28",2,[52,53,0]],["r2k3r/pp3ppp/2p5/3b4/1b6/5nP1/PPP1BP1P/R2N1KR1 b - - 11 20",1,[45,55,0]],["5rk1/5ppp/R3p3/8/3Pb3/2p1b3/2P3r1/1K6 b - - 1 36",2,[36,27,0]],["4Q3/7k/8/3B2B1/2K2P2/8/P6P/8 w - - 1 53",1,[4,6,0]],["3K4/8/6q1/1b6/3k4/8/8/8 b - - 7 70",2,[22,19,0]],["8/8/p3k3/1P1p2Pr/8/5p2/1r3P2/4K3 b - - 0 48",1,[31,63,0]],["r4k2/1R4RB/6r1/p1p5/5P1p/2P1P3/P6P/4K3 w - - 2 26",2,[14,22,0]],["k4b1r/2Q5/p7/6p1/3P2p1/8/PPP2PP1/R3R1K1 w - - 2 35",1,[60,4,0]],["r2k3r/pp3ppp/2p5/3b4/1b6/6P1/PPPnBP1P/R2NK1R1 b - - 9 19",2,[51,45,0]],["2kr3r/ppp2pp1/2b4p/8/8/P1PBPq1P/2PQ1P1K/R7 b - - 0 22",1,[45,54,0]],["8/4P1k1/8/3B2B1/2K2P2/8/P6P/8 w - - 1 52",2,[12,4,5]],["8/8/8/1Q3p1p/2P2PpP/2k3P1/6P1/3Q2K1 w - - 0 49",1,[25,41,0]],["5b1r/k7/p1Q5/6p1/3P2p1/8/PPP2PP1/R3R1K1 w - g6 0 34",2,[18,10,0]],["8/8/7p/6bP/4kp2/8/p6r/K7 b - - 1 70",1,[30,21,0]],["3Q4/8/8/1Q3ppp/2P2P1P/2k3P1/6P1/6K1 w - - 0 48",2,[3,59,0]],["r7/pp2QN2/1k5p/3p4/1P6/3B3P/P1P2Prq/1R1KR3 w - - 2 32",1,[12,26,0]],["8/8/7p/6bP/4kp2/p7/7r/1K6 b - - 3 69",2,[40,48,0]],["4bQ2/3N3k/6p1/5p1p/7P/3K4/8/8 w - - 11 57",1,[11,21,0]],["4b2k/3NQ3/6p1/5p1p/7P/3K4/8/8 w - - 9 56",2,[12,5,0]],["2k5/8/2KP3R/8/8/8/2P2PPP/8 w - - 5 53",1,[23,7,0]],["4Q1R1/5N2/1k4p1/1p5p/p1p4P/P7/1PP2KP1/4R3 w - - 0 47",2,[6,22,0]],["4Q3/5N2/6R1/1pk4p/p1p4P/P7/1PP2KP1/4R3 w - - 1 48",1,[4,28,0]],["1R6/3P4/k7/3KB3/8/P7/8/8 w - - 3 52",2,[11,3,5]],["rnb1k2r/p2p3p/2pQp1q1/4N1BB/8/2P5/PPP2P1P/R3K2R w KQkq - 1 17",1,[19,12,0]],["r1b3kr/pp1n1p1p/6pB/3R1p2/2B5/8/PPP2PPP/1K2R3 w - - 6 20",2,[60,4,0]],["2r4N/1pp5/pq1b1Qnk/4pbNp/1P5P/P1pP4/5PP1/2R1KB1R w - - 2 32",1,[7,13,0]],["4k3/p1Q5/8/8/4PB2/2P4P/1P4P1/6KR w - - 1 48",2,[37,19,0]],["4rk2/2rR4/5p1p/1p5P/3Pp3/4P1Q1/2P3P1/6K1 w - - 6 44",1,[46,14,0]],["6kr/1p2r3/q1p1pQ2/3pNp1p/3P4/3R3P/5PP1/1R4K1 w - - 7 37",2,[43,46,0]],["8/5pp1/6k1/3PP2r/4K3/r7/4N3/4q3 b - - 4 46",1,[31,39,0]],["4r3/1bpk1p2/6p1/4r3/3p2K1/P7/1PP1nPP1/1R4R1 b - - 5 36",2,[28,31,0]],["r1b1Rnkr/pp3p1p/6pB/3R1p2/2B5/8/PPP2PPP/1K6 w - - 8 21",1,[4,5,0]],["4bbr1/1Q2Pkpp/3R4/8/5p1P/1P6/2P2PP1/1K4R1 w - - 2 39",2,[9,27,0]],["k1r3r1/2p5/8/1Q2Pp1b/3N3p/P6P/1PP2P1K/RR6 w - - 9 35",2,[25,16,0]],["8/2k5/5Q2/2p1P3/7R/P7/1PP1K3/R7 w - - 1 53",2,[39,15,0]],["6kr/r2R2pp/pp2N3/5p2/5B2/3B4/1PP2PPP/2K1R3 w - - 0 24",2,[11,8,0]],["k3r1r1/1Rp2ppp/p1P5/3Pp3/2R2P2/8/P5PP/6K1 w - - 3 32",2,[34,32,0]],["r1k2b1N/ppp3pp/8/q1PQ1p2/3P4/8/PB3P1P/n1K2B1R w - - 1 22",2,[27,20,0]],["8/8/2r5/4k3/8/6K1/8/7q b - - 1 65",2,[18,21,0]],["8/8/4P3/2R5/7k/8/6KP/8 w - - 1 48",2,[54,45,0]],["5k2/1pR3R1/3r4/p2pN3/3P1P1P/P7/1P6/1K1b4 w - - 1 46",2,[10,13,0]],["8/1N5p/3Q1rp1/2p2k2/5P2/8/PPP3P1/R1K5 w - - 1 36",2,[19,28,0]]];window.CHESS_PZ=PZ;

/* ---- motor en un Web Worker, con alternativa en el hilo principal ---- */
let wk=null,wkBad=false,reqId=0;
const mkWorker=()=>{if(wkBad||typeof Worker==='undefined')return null;try{const src=`${CHESSENG.toString()}\nconst E=CHESSENG();onmessage=e=>{const d=e.data;postMessage({id:d.id,r:E.run(d.fen,d.moves,d.lv)})}`;
  return new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})))}catch(e){wkBad=true;return null}};
const engine=(fen,moves,lv)=>new Promise(res=>{const id=++reqId,local=()=>setTimeout(()=>{if(id===reqId)res(E.run(fen,moves,lv))},30);
  if(!wk)wk=mkWorker();if(!wk){local();return}
  wk.onmessage=e=>{if(e.data.id===id)res(e.data.r)};wk.onerror=()=>{wkBad=true;try{wk.terminate()}catch(_){}wk=null;local()};wk.postMessage({id,fen,moves,lv})});
const cancelEngine=()=>{reqId++;if(wk){try{wk.terminate()}catch(e){}wk=null}};

G.chess={name:'Ajedrez',d:'Cinco niveles, reloj y partidas a dos',p:'1–2',ac:'sun',cat:'estrategia',
  help:'En «Problemas» hay 60 mates en 1 y en 2 jugadas para resolver. Arrastra una pieza o tócala y toca la casilla de destino. Los puntos marcan sus movimientos. Hay enroque, captura al paso, coronación a elegir y tablas por ahogado, triple repetición, 50 movimientos y material insuficiente. La partida se guarda sola: puedes salir y seguir luego.',
  rec:()=>{const s=store.get('chstats',{});let w=0;for(const k in s)w+=s[k].w||0;return w?w+(w===1?' victoria':' victorias'):''},
  mount(el){
  let cfg=Object.assign({mode:'cpu',color:'w',lv:3,clock:0,rot:false},store.get('chcfg',{}));
  let view=store.get('chview','game'),pz=null,gm=null,p=null,ms=[],sel=-1,over=null,thinking=false,flipMan=false,hint=null,clk=null,lastTick=0,els=new Array(64).fill(null),dead=false,pendingPromo=null;
  el.innerHTML=`${A.seg('view',[['game','Partida'],['pz','Problemas']],view)}<div class="chx">
    <div class="pbar" id="pt"></div>
    <div class="cbw"><div class="cbd" id="bd"><div class="sqs" id="sq"></div><div class="pcs" id="pc"></div><svg class="arw" id="ar" viewBox="0 0 8 8" aria-hidden="true"></svg><div class="promo" id="pr" hidden></div><div class="endc" id="ec" hidden></div></div></div>
    <div class="pbar me" id="pb"></div>
    <div class="mvl" id="ml" aria-label="Jugadas"></div>
    <div class="ctr4"><button id="un"><svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>Deshacer</button><button id="hi"><svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>Pista</button><button id="fl"><svg viewBox="0 0 24 24"><path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/></svg>Girar</button><button id="nw" class="pri"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Nueva</button></div>
    <div class="ctr4" id="pzc" hidden><button id="pp"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>Anterior</button><button id="ph"><svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>Pista</button><button id="ps"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>Solución</button><button id="pn" class="pri"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>Siguiente</button></div>
    </div>`;
  const shEl=document.createElement('div');shEl.className='chsheet';shEl.hidden=true;document.body.appendChild(shEl);
  const bd=$(el,'#bd'),SQ=$(el,'#sq'),PCS=$(el,'#pc');
  SQ.innerHTML=Array.from({length:64},(_,i)=>`<i data-v="${i}"></i>`).join('');
  const cells=[...SQ.children];

  /* ---- orientación ---- */
  const humanSide=()=>cfg.mode==='cpu'?(gm.human==='w'?1:-1):0;
  const flipped=()=>{if(pz)return flipMan?pz.side>0:pz.side<0;let f=cfg.mode==='cpu'?gm.human==='b':(cfg.rot&&p.side<0);return flipMan?!f:f};
  const toView=s=>flipped()?63-s:s,fromView=v=>flipped()?63-v:v;
  const place=(node,s)=>{const v=toView(s);node.style.transform=`translate(${(v&7)*100}%,${(v>>3)*100}%)`};
  const isHumanTurn=()=>pz?(!pz.busy&&!pz.done&&p.side===pz.side):!over&&!thinking&&(cfg.mode==='2p'||p.side===humanSide());

  /* ---- piezas ---- */
  const mkPiece=(s,v)=>{const n=document.createElement('i');n.className='pz';n.dataset.k=pk(v);n.style.backgroundImage=IMG[pk(v)];place(n,s);PCS.appendChild(n);return n};
  const fullRender=()=>{PCS.innerHTML='';els=new Array(64).fill(null);for(let s=0;s<64;s++)if(p.b[s])els[s]=mkPiece(s,p.b[s])};
  const syncPieces=()=>{for(let s=0;s<64;s++){const v=p.b[s],n=els[s];if(!v&&n){n.remove();els[s]=null}else if(v&&(!n||n.dataset.k!==pk(v))){if(n)n.remove();els[s]=mkPiece(s,v)}else if(n)place(n,s)}};
  const animate=(m,dragged)=>{const n=els[m.f];
    const capSq=m.fl&1?m.t+(m.pc>0?8:-8):m.t;const cn=els[capSq];if(cn&&cn!==n){els[capSq]=null;cn.classList.add('gone');setTimeout(()=>cn.remove(),260)}
    if(n){els[m.f]=null;els[m.t]=n;if(dragged){n.classList.add('nt');place(n,m.t);requestAnimationFrame(()=>requestAnimationFrame(()=>n.classList.remove('nt')))}else place(n,m.t)}
    if(m.fl&2){const rf=m.t===62?63:m.t===58?56:m.t===6?7:0,rt=m.t===62?61:m.t===58?59:m.t===6?5:3,r=els[rf];if(r){els[rf]=null;els[rt]=r;place(r,rt)}}
    if(m.pr&&n)setTimeout(()=>{n.dataset.k=pk(m.pr*(m.pc>0?1:-1));n.style.backgroundImage=IMG[n.dataset.k]},170);
    setTimeout(()=>{if(!dead)syncPieces()},280)};

  /* ---- casillas y marcas ---- */
  const kingSq=()=>p.side>0?p.kw:p.kb;
  const drawSquares=()=>{const tg=new Map();if(sel>=0)ms.filter(m=>m.f===sel).forEach(m=>tg.set(m.t,m));const lm=gm.last,chk=!over&&E.inCheck(p)?kingSq():over&&over.why==='mate'?kingSq():-1,fl=flipped();
    for(let v=0;v<64;v++){const s=fromView(v),r=v>>3,c=v&7,cl=[(r+c)%2?'d':'l'];
      if(lm&&(s===lm[0]||s===lm[1]))cl.push('lm');if(s===sel)cl.push('sl');if(tg.has(s))cl.push(p.b[s]||(tg.get(s).fl&1)?'tc':'tg');if(s===chk)cl.push('ck');
      const n=cells[v];n.className=cl.join(' ');n.innerHTML=(c===0?`<b class="rk">${fl?r+1:8-r}</b>`:'')+(r===7?`<b class="fi">${'abcdefgh'[fl?7-c:c]}</b>`:'')}};
  const drawArrow=()=>{const a=$(el,'#ar');if(!hint){a.innerHTML='';return}const f=toView(hint.f),t=toView(hint.t),x1=(f&7)+.5,y1=(f>>3)+.5,x2=(t&7)+.5,y2=(t>>3)+.5,L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L,ex=x2-ux*.32,ey=y2-uy*.32;
    a.innerHTML=`<defs><marker id="ah" viewBox="0 0 10 10" refX="3" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2fbf71"/></marker></defs><line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="#2fbf71" stroke-width=".2" stroke-linecap="round" marker-end="url(#ah)" opacity=".9"/>`};

  /* ---- barras de jugador ---- */
  const capturedBy=side=>{const cnt={};for(let s=0;s<64;s++){const v=p.b[s];if(v)cnt[v]=(cnt[v]||0)+1}const init={1:8,2:2,3:2,4:2,5:1};const out=[];let mat=0;
    for(const t of[5,4,3,2,1]){const v=-side*t,miss=Math.max(0,init[t]-(cnt[v]||0));for(let i=0;i<miss;i++)out.push(pk(v))}
    for(let s=0;s<64;s++){const v=p.b[s];if(v)mat+=(v>0?1:-1)*MAT[Math.abs(v)]}return{out,adv:side>0?mat:-mat}};
  const fmtClk=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return s>=60?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:`0:${String(s).padStart(2,'0')}`};
  const barHTML=side=>{const cpu=cfg.mode==='cpu',isCpu=cpu&&side!==humanSide(),name=cpu?(isCpu?'Máquina':'Tú'):(side>0?'Blancas':'Negras'),sub=cpu?(isCpu?`Nivel ${cfg.lv} · ${LVN[cfg.lv]}`:(side>0?'Blancas':'Negras')):(p.side===side&&!over?'Le toca':'');
    const{out,adv}=capturedBy(side),on=!over&&p.side===side,c=gm.clocks;
    return `<span class="av ${side>0?'w':'b'}">${pimg(side>0?'K':'k')}</span><div class="pn"><b>${name}</b><small>${isCpu&&thinking?'<span class="think">Pensando<i>.</i><i>.</i><i>.</i></span>':sub}</small></div><div class="capt">${out.map(k=>pimg(k,'cp')).join('')}${adv>0?`<em>+${adv}</em>`:''}</div>${c?`<div class="clk${on?' on':''}${c[side>0?0:1]<20000?' low':''}" data-s="${side}">${fmtClk(c[side>0?0:1])}</div>`:''}`};
  const drawBars=()=>{if(pz){const st=store.get('chpz',{done:[]}),sv=pz.side;$(el,'#pt').innerHTML=`<span class="av pzn">${pz.i+1}</span><div class="pn"><b>Problema ${pz.i+1} de ${PZ.length}</b><small>${st.done.length} resueltos</small></div><div class="pzm">Mate en ${pz.n}</div>`;
    $(el,'#pb').innerHTML=`<span class="av ${sv>0?'w':'b'}">${pimg(sv>0?'K':'k')}</span><div class="pn"><b>Juegan ${sv>0?'blancas':'negras'}</b><small>${pz.done?'¡Resuelto!':pz.busy?'El rival responde…':pz.stage?'Ahora, el mate':'Encuentra la mejor jugada'}</small></div>${st.done.includes(pz.i)?'<div class="pzok">Resuelto</div>':''}`;$(el,'#pt').classList.remove('on');$(el,'#pb').classList.toggle('on',!pz.done);return}
  const top=flipped()?1:-1;const pt=$(el,'#pt'),pb=$(el,'#pb');pt.innerHTML=barHTML(top);pb.innerHTML=barHTML(-top);pt.classList.toggle('on',!over&&p.side===top);pb.classList.toggle('on',!over&&p.side===-top)};
  const drawMoves=()=>{const ml=$(el,'#ml');if(pz){ml.innerHTML=pz.msg?`<span class="cmv0 pzmsg ${pz.cls||''}">${pz.msg}</span>`:`<span class="cmv0">${pz.sans.join(' · ')||'Tu jugada'}</span>`;return}const S=gm.sans;if(!S.length){ml.innerHTML='<span class="cmv0">Las jugadas aparecerán aquí</span>';return}
    const st=gm.startBlack?1:0;let h='';for(let i=0;i<S.length;i++){const ply=i+st;if(ply%2===0||i===0)h+=`<span class="cmn">${Math.floor(ply/2)+1}.${ply%2?'..':''}</span>`;h+=`<span class="cmv${i===S.length-1?' on':''}">${S[i]}</span>`}
    if(over)h+=`<span class="cres">${over.res>0?'1-0':over.res<0?'0-1':'½-½'}</span>`;ml.innerHTML=h;ml.scrollLeft=ml.scrollWidth};
  const draw=()=>{drawSquares();drawBars();drawMoves();drawArrow();$(el,'.ctr4:not(#pzc)').hidden=!!pz;$(el,'#pzc').hidden=!pz;if(pz){$(el,'#pp').disabled=pz.i===0;$(el,'#ph').disabled=pz.done||pz.busy;$(el,'#ps').disabled=pz.done||pz.busy;return}$(el,'#un').disabled=!gm.moves.length;$(el,'#hi').disabled=cfg.mode!=='cpu'||!isHumanTurn();$(el,'#hi').hidden=cfg.mode!=='cpu'};

  /* ---- partida ---- */
  const save=()=>store.set('chgame',{cfg,moves:gm.moves,sans:gm.sans,human:gm.human,clocks:gm.clocks,over,hints:gm.hints,last:gm.last});
  const replay=moves=>{p=E.fromFEN(E.START);for(const[f,t,pr]of moves){const m=E.legal(p).find(x=>x.f===f&&x.t===t&&x.pr===(pr||0));if(!m)break;E.make(p,m)}ms=E.legal(p)};
  const startGame=(resume)=>{cancelEngine();thinking=false;hint=null;sel=-1;flipMan=false;over=null;pendingPromo=null;$(el,'#ec').hidden=true;$(el,'#pr').hidden=true;
    if(resume){gm={moves:resume.moves||[],sans:resume.sans||[],human:resume.human||'w',clocks:resume.clocks||null,hints:resume.hints||0,last:resume.last||null};replay(gm.moves);over=resume.over||null}
    else{const human=cfg.mode==='cpu'?(cfg.color==='r'?(Math.random()<.5?'w':'b'):cfg.color):'w';gm={moves:[],sans:[],human,clocks:cfg.clock?[cfg.clock*60000,cfg.clock*60000]:null,hints:0,last:null};replay([])}
    fullRender();draw();save();startClock();if(over)showEnd();else maybeEngine()};
  const finish=(res,why)=>{over={res,why};stopClock();sel=-1;hint=null;draw();save();
    const st=store.get('chstats',{}),k=cfg.mode==='cpu'?'l'+cfg.lv:'p2',o=st[k]||{w:0,d:0,l:0};
    if(cfg.mode==='cpu'){const me=humanSide();if(res===me){o.w++;win('¡Has ganado!')}else if(res===0){o.d++;sfx.good();toast('Tablas')}else{o.l++;sfx.lose()}}
    else{o[res===0?'d':'w']++;if(res)win(res>0?'¡Ganan las blancas!':'¡Ganan las negras!');else{sfx.good();toast('Tablas')}}
    st[k]=o;store.set('chstats',st);setTimeout(()=>{if(!dead&&over)showEnd()},res===0?500:900)};
  const showEnd=()=>{const me=humanSide(),cpu=cfg.mode==='cpu';
    const t=over.res===0?'Tablas':cpu?(over.res===me?'¡Victoria!':'Derrota'):(over.res>0?'Ganan blancas':'Ganan negras');
    const st=store.get('chstats',{})[cpu?'l'+cfg.lv:'p2']||{w:0,d:0,l:0};
    const ec=$(el,'#ec');ec.hidden=false;ec.className='endc '+(over.res===0?'dr':cpu&&over.res!==me?'ls':'wn');
    ec.innerHTML=`<div class="ecard"><span class="eic">${pimg(over.res===0?(me<0?'k':'K'):over.res>0?'K':'k')}</span><small>${WHY[over.why]||''}</small><b>${t}</b>${cpu?`<p>Contra ${LVN[cfg.lv]}: ${st.w} ganadas · ${st.d} tablas · ${st.l} perdidas</p>`:''}<div class="eb"><button class="btn" id="vw">Ver tablero</button><button class="btn pri" id="rv">Revancha</button></div></div>`;
    $(ec,'#vw').onclick=()=>{ec.hidden=true};$(ec,'#rv').onclick=()=>{if(cfg.mode==='cpu'&&cfg.color!=='r')cfg.color=gm.human==='w'?'b':'w';store.set('chcfg',cfg);startGame()}};
  const afterMove=(m,dragged)=>{const san=E.san(p,m,ms);E.make(p,m);gm.moves.push([m.f,m.t,m.pr]);gm.sans.push(san);gm.last=[m.f,m.t];ms=E.legal(p);sel=-1;hint=null;
    animate(m,dragged);const st=E.status(p);
    if(m.fl&2){sfx.move();setTimeout(()=>sfx.move(),90)}else if(m.cap)sfx.pop();else sfx.move();buzz(8);
    if(st.over){finish(st.res,st.why);return}if(st.chk)setTimeout(()=>sfx.check(),60);
    if(gm.clocks&&!clk)startClock();draw();save();maybeEngine()};
  const tryMove=(f,t,dragged)=>{const cand=ms.filter(m=>m.f===f&&m.t===t);if(!cand.length)return false;if(pz&&cand.length===1){pzMove(cand[0],dragged);return true}
    if(cand.length>1){openPromo(f,t,cand,dragged);return true}afterMove(cand[0],dragged);return true};
  const maybeEngine=()=>{if(over||cfg.mode!=='cpu'||p.side===humanSide())return;thinking=true;drawBars();$(el,'#hi').disabled=true;const t0=Date.now(),snap=gm.moves.length;
    engine(E.START,gm.moves,cfg.lv).then(r=>{if(dead||over||gm.moves.length!==snap)return;const wait=Math.max(0,420-(Date.now()-t0));
      setTimeout(()=>{if(dead||over||gm.moves.length!==snap)return;thinking=false;const m=r&&ms.find(x=>x.f===r.f&&x.t===r.t&&x.pr===(r.pr||0));if(m)afterMove(m);else draw()},wait)})};

  /* ---- coronación ---- */
  const openPromo=(f,t,cand,dragged)=>{const pr=$(el,'#pr'),v=toView(t),side=p.side,top=(v>>3)===0;pendingPromo={f,t};
    pr.hidden=false;pr.style.left=(v&7)*12.5+'%';pr.className='promo '+(top?'tp':'bt');
    pr.innerHTML=[5,4,3,2].map(x=>`<button data-p="${x}" aria-label="${['','','Caballo','Alfil','Torre','Dama'][x]}">${pimg(pk(x*side))}</button>`).join('');
    pr.onclick=e=>{e.stopPropagation();const b=e.target.closest('button');pr.hidden=true;pendingPromo=null;if(!b){syncPieces();return}const m=cand.find(x=>x.pr===+b.dataset.p);if(m){sfx.good();pz?pzMove(m,dragged):afterMove(m,dragged)}}};

  /* ---- reloj ---- */
  const stopClock=()=>{clearInterval(clk);clk=null};
  const startClock=()=>{stopClock();if(!gm.clocks||over||gm.moves.length<1)return;lastTick=Date.now();
    clk=setInterval(()=>{if(dead||over){stopClock();return}const now=Date.now(),dt=now-lastTick;lastTick=now;const i=p.side>0?0:1;gm.clocks[i]-=dt;
      const n=el.querySelector(`.clk[data-s="${p.side}"]`);if(n){n.textContent=fmtClk(gm.clocks[i]);n.classList.toggle('low',gm.clocks[i]<20000)}
      if(gm.clocks[i]<=0){gm.clocks[i]=0;cancelEngine();thinking=false;const b=p.b,oth=[];for(let s=0;s<64;s++)if(b[s]&&(b[s]>0)!==(p.side>0)&&Math.abs(b[s])!==6)oth.push(Math.abs(b[s]));
        finish(!oth.length||(oth.length===1&&(oth[0]===2||oth[0]===3))?0:-p.side,'tiempo')}},200)};

  /* ---- toques y arrastre ---- */
  const sqAt=(x,y)=>{const r=bd.getBoundingClientRect(),c=Math.floor((x-r.left)/r.width*8),w=Math.floor((y-r.top)/r.height*8);if(c<0||c>7||w<0||w>7)return -1;return fromView(w*8+c)};
  let drag=null;
  const own=s=>p.b[s]&&(p.b[s]>0)===(p.side>0);
  bd.addEventListener('pointerdown',e=>{if(e.target.closest('.promo,.endc'))return;if(!isHumanTurn()||pendingPromo)return;const s=sqAt(e.clientX,e.clientY);if(s<0)return;
    if(sel>=0&&s!==sel&&ms.some(m=>m.f===sel&&m.t===s)){drag={tap:s,x:e.clientX,y:e.clientY};return}
    if(own(s)){const was=sel===s;sel=s;hint=null;drawSquares();drawArrow();if(!was)sfx.tap();drag={s,was,x:e.clientX,y:e.clientY,on:false,id:e.pointerId};try{bd.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()}
    else{sel=-1;drawSquares()}});
  bd.addEventListener('pointermove',e=>{if(!drag||drag.tap!=null)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.on&&Math.hypot(dx,dy)>6){drag.on=true;const n=els[drag.s];if(n)n.classList.add('drg')}
    if(drag.on){const n=els[drag.s],r=bd.getBoundingClientRect(),w=r.width/8;if(n){n.style.transform=`translate(${e.clientX-r.left-w/2}px,${e.clientY-r.top-w*.75}px) scale(1.25)`}
      const h=sqAt(e.clientX,e.clientY);cells.forEach((c,v)=>c.classList.toggle('hv',fromView(v)===h&&ms.some(m=>m.f===drag.s&&m.t===h)))}});
  const endDrag=e=>{if(!drag)return;const d=drag;drag=null;cells.forEach(c=>c.classList.remove('hv'));
    if(d.tap!=null){if(sqAt(e.clientX,e.clientY)===d.tap)tryMove(sel,d.tap,false);return}
    const n=els[d.s];if(n)n.classList.remove('drg');
    if(d.on){const t=sqAt(e.clientX,e.clientY);if(t>=0&&t!==d.s&&tryMove(d.s,t,true))return;if(n){n.classList.add('nt');place(n,d.s);requestAnimationFrame(()=>requestAnimationFrame(()=>n.classList.remove('nt')))}if(t!==d.s){sel=-1;drawSquares()}return}
    if(d.was){sel=-1;drawSquares()}};
  bd.addEventListener('pointerup',endDrag);bd.addEventListener('pointercancel',e=>{if(drag&&drag.s!=null){const n=els[drag.s];if(n){n.classList.remove('drg');place(n,drag.s)}}drag=null});
  bd.addEventListener('touchmove',e=>{if(drag&&drag.on)e.preventDefault()},{passive:false});

  /* ---- botones ---- */
  $(el,'#un').onclick=()=>{if(!gm.moves.length)return;cancelEngine();thinking=false;let n=1;
    if(cfg.mode==='cpu'){const me=humanSide();n=0;const M=gm.moves.length;/* deshace hasta que vuelva a tocarte y quita tu última jugada */
      for(let k=1;k<=M;k++){const sideToMoveAfter=((M-k)%2===0)?1:-1;if(sideToMoveAfter===me){n=k;break}}if(!n)n=M}
    gm.moves.splice(-n);gm.sans.splice(-n);const L=gm.moves[gm.moves.length-1];gm.last=L?[L[0],L[1]]:null;over=null;$(el,'#ec').hidden=true;replay(gm.moves);sel=-1;hint=null;fullRender();draw();save();startClock();sfx.tap();maybeEngine()};
  $(el,'#hi').onclick=()=>{if(!isHumanTurn()||cfg.mode!=='cpu')return;const b=$(el,'#hi');b.disabled=true;b.classList.add('busy');const snap=gm.moves.length;
    engine(E.START,gm.moves,{ms:900}).then(r=>{if(dead)return;b.classList.remove('busy');if(gm.moves.length!==snap||!r){draw();return}hint=r;gm.hints++;save();drawArrow();sfx.good();b.disabled=false})};
  $(el,'#fl').onclick=()=>{flipMan=!flipMan;sfx.whoosh&&sfx.whoosh();bd.classList.remove('spin');void bd.offsetWidth;bd.classList.add('spin');setTimeout(()=>{fullRender();draw()},180)};
  $(el,'#nw').onclick=()=>openSheet(true);

  /* ---- problemas ---- */
  const mateNow=()=>{const st=E.status(p);return st.over&&st.why==='mate'};
  const loadPz=i=>{cancelEngine();thinking=false;stopClock();i=Math.max(0,Math.min(PZ.length-1,i));const[fen,n]=PZ[i];p=E.fromFEN(fen);ms=E.legal(p);
    pz={i,n,side:p.side,stage:0,done:false,busy:false,sans:[],msg:'',fails:0,last:null};gm={moves:[],sans:[],human:'w',clocks:null,hints:0,last:null};over=null;sel=-1;hint=null;flipMan=false;
    $(el,'#ec').hidden=true;$(el,'#pr').hidden=true;const st=store.get('chpz',{done:[]});st.i=i;store.set('chpz',st);fullRender();draw()};
  const pzSay=(m,c)=>{pz.msg=m;pz.cls=c||'';drawMoves()};
  const pzSolved=()=>{pz.done=true;const st=store.get('chpz',{done:[]});const first=!st.done.includes(pz.i);if(first)st.done.push(pz.i);store.set('chpz',st);
    pzSay(pz.fails?'¡Resuelto!':'¡Resuelto a la primera!','ok');draw();if(first)win(st.done.length===PZ.length?'¡Todos los problemas resueltos!':'¡Mate!');else{sfx.good()}};
  const pzMove=(m,dragged)=>{const ok1=()=>{if(pz.stage>0||pz.n===1){E.make(p,m);const k=mateNow();E.unmake(p,m);return k}
      if(m.f===PZ[pz.i][2][0]&&m.t===PZ[pz.i][2][1]&&m.pr===(PZ[pz.i][2][2]||0))return true;return false};
    if(!ok1()){pz.fails++;sel=-1;hint=null;sfx.bad();A.buzz(60);bd.classList.remove('nope');void bd.offsetWidth;bd.classList.add('nope');const n=els[m.f];if(n){n.classList.add('nt');place(n,m.f);requestAnimationFrame(()=>requestAnimationFrame(()=>n.classList.remove('nt')))}
      pzSay(pz.fails>2?'No es esa. Prueba la pista.':'No es esa jugada. Inténtalo otra vez.','no');drawSquares();return}
    const san=E.san(p,m,ms);E.make(p,m);pz.sans.push(san);gm.last=[m.f,m.t];ms=E.legal(p);sel=-1;hint=null;animate(m,dragged);m.cap?sfx.pop():sfx.move();
    if(mateNow()){draw();setTimeout(pzSolved,250);return}
    pz.stage++;pz.busy=true;pzSay('¡Bien! Ahora responde el rival…','ok');draw();
    engine(E.toFEN(p),[],{depth:3}).then(r=>{if(dead||!pz)return;setTimeout(()=>{if(dead||!pz)return;const rm=r&&ms.find(x=>x.f===r.f&&x.t===r.t&&x.pr===(r.pr||0))||ms[0];const s2=E.san(p,rm,ms);E.make(p,rm);pz.sans.push(s2);gm.last=[rm.f,rm.t];ms=E.legal(p);animate(rm);rm.cap?sfx.pop():sfx.move();pz.busy=false;pzSay('Da jaque mate','');draw()},450)})};
  $(el,'#pp').onclick=()=>{sfx.tap();loadPz(pz.i-1)};
  $(el,'#pn').onclick=()=>{sfx.tap();const st=store.get('chpz',{done:[]});let j=pz.i+1;for(let k=1;k<=PZ.length;k++){const c=(pz.i+k)%PZ.length;if(!st.done.includes(c)){j=c;break}}loadPz(j)};
  $(el,'#ph').onclick=()=>{if(pz.done||pz.busy)return;pz.fails++;engine(E.toFEN(p),[],pz.stage||pz.n===1?{depth:2}:{depth:4}).then(r=>{if(dead||!pz||!r)return;
    const f=pz.stage===0&&pz.n===2?PZ[pz.i][2][0]:r.f;sel=f;drawSquares();sfx.good();pzSay('Mueve la pieza marcada','')})};
  $(el,'#ps').onclick=()=>{if(pz.done||pz.busy)return;pz.fails+=3;engine(E.toFEN(p),[],pz.stage===0&&pz.n===2?{depth:1}:{depth:2}).then(r=>{if(dead||!pz)return;
    hint=pz.stage===0&&pz.n===2?{f:PZ[pz.i][2][0],t:PZ[pz.i][2][1]}:r;drawArrow();pzSay('Esta es la jugada: hazla tú','')})};
  $(el,'[data-seg=view]').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.v===view)return;view=b.dataset.v;store.set('chview',view);A.segOn(el,'view',view);sfx.pop();
    if(view==='pz'){loadPz(store.get('chpz',{done:[]}).i||0)}else{pz=null;const sv=store.get('chgame',null);if(sv&&sv.moves&&sv.moves.length&&!sv.over){cfg=Object.assign(cfg,sv.cfg||{});startGame(sv)}else{gm={moves:[],sans:[],human:cfg.mode==='cpu'?(cfg.color==='b'?'b':'w'):'w',clocks:null,hints:0,last:null};replay([]);fullRender();draw();openSheet(false)}}};

  /* ---- hoja de nueva partida ---- */
  const openSheet=(cancelable)=>{const sh=shEl;let c=Object.assign({},cfg);
    const opt=(k,v,l,sub)=>`<button data-k="${k}" data-v="${v}" class="${String(c[k])===String(v)?'on':''}">${l}${sub?`<small>${sub}</small>`:''}</button>`;
    const render=()=>{sh.innerHTML=`<div class="chs-in"><h3>Nueva partida</h3>
      <label>Rival</label><div class="opts o2">${opt('mode','cpu','La máquina')}${opt('mode','2p','Dos personas')}</div>
      ${c.mode==='cpu'?`<label>Juegas con</label><div class="opts o3">${opt('color','w',pimg('K')+'Blancas')}${opt('color','b',pimg('k')+'Negras')}${opt('color','r','<span class="rnd">?</span>Al azar')}</div>
      <label>Nivel</label><div class="opts lvs">${[1,2,3,4,5].map(n=>{const s=store.get('chstats',{})['l'+n];return opt('lv',n,`<span class="ln">${n}</span>${LVN[n]}`,s&&s.w?`${s.w} ${s.w===1?'victoria':'victorias'}`:LVD[n])}).join('')}</div>`
      :`<label>Tablero</label><div class="opts o2">${opt('rot',false,'Fijo','Uno frente al otro')}${opt('rot',true,'Gira en cada turno','Para pasaros el móvil')}</div>`}
      <label>Reloj</label><div class="opts o4">${opt('clock',0,'Sin reloj')}${opt('clock',3,'3 min')}${opt('clock',5,'5 min')}${opt('clock',10,'10 min')}</div>
      <div class="sb">${cancelable?'<button class="btn" id="cx">Cancelar</button>':''}<button class="btn pri" id="go">Empezar</button></div></div>`};
    render();sh.hidden=false;requestAnimationFrame(()=>sh.classList.add('open'));
    const close=()=>{sh.classList.remove('open');setTimeout(()=>{sh.hidden=true},220)};
    sh.onclick=e=>{const b=e.target.closest('button');if(!b){if(e.target===sh&&cancelable)close();return}
      if(b.id==='cx'){close();return}if(b.id==='go'){cfg=c;store.set('chcfg',cfg);close();startGame();sfx.pop();return}
      const k=b.dataset.k;if(k){let v=b.dataset.v;v=v==='true'?true:v==='false'?false:/^\d+$/.test(v)?+v:v;c[k]=v;sfx.tap();render()}}};

  const saved=store.get('chgame',null);
  if(view==='pz')loadPz(store.get('chpz',{done:[]}).i||0);
  else if(saved&&saved.moves&&!saved.over&&saved.moves.length){cfg=Object.assign(cfg,saved.cfg||{});startGame(saved);toast('Partida recuperada')}
  else{gm={moves:[],sans:[],human:cfg.mode==='cpu'?(cfg.color==='b'?'b':'w'):'w',clocks:null,hints:0,last:null};replay([]);fullRender();draw();openSheet(false)}
  A.keyH=e=>{if(e.key==='Escape'){sel=-1;drawSquares()}};
  return()=>{dead=true;stopClock();cancelEngine();shEl.remove()}}};
})();
