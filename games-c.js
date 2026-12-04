/* Juegos de tablero para uno o dos */
(()=>{
const A=ARC,{store,shuf,$,seg,segOn,chip,head,MODE,sfx,win,G}=A;
const result=(mode,human,msg)=>{if(mode==='cpu'&&!human){sfx.lose();A.toast(msg)}else win(msg)};

/* ===== Tres en raya ===== */
G.ttt={name:'Tres en raya',d:'Rápido, contra la máquina o a dos',p:'1–2',ac:'red',cat:'dos',
  help:'Consigue tres en línea antes que el rival. Contra la máquina juegas con X. Quien empieza se alterna cada ronda.',
  rec:()=>{const s=store.get('tttsc',null);return s&&(s.X||s.O)?`${s.X} – ${s.O}`:''},
  mount(el){
  const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const wn=b=>{for(const l of L)if(b[l[0]]&&b[l[0]]===b[l[1]]&&b[l[0]]===b[l[2]])return{p:b[l[0]],l};return null};
  const mm=(b,p)=>{const w=wn(b);if(w)return w.p==='O'?1:-1;if(!b.includes(''))return 0;let best=p==='O'?-2:2;
    for(let i=0;i<9;i++)if(!b[i]){b[i]=p;const v=mm(b,p==='O'?'X':'O');b[i]='';best=p==='O'?Math.max(best,v):Math.min(best,v)}return best};
  let mode=store.get('tttmode','cpu'),sc=store.get('tttsc',{X:0,O:0,E:0}),starter='X',b,turn,end,res,timer,lastI=-1;
  const cpuSoon=()=>{clearTimeout(timer);timer=setTimeout(cpu,420)};
  const newRound=()=>{b=Array(9).fill('');turn=starter;end=false;res=null;lastI=-1;draw();if(mode==='cpu'&&turn==='O')cpuSoon()};
  const cpu=()=>{if(end)return;const e=b.map((v,i)=>v?-1:i).filter(i=>i>=0);let pick;
    if(Math.random()<.2)pick=e[Math.random()*e.length|0];else{let bv=-3;for(const i of shuf(e)){b[i]='O';const v=mm(b,'X');b[i]='';if(v>bv){bv=v;pick=i}}}play(pick)};
  const nm=p=>mode==='cpu'?(p==='X'?'Tú':'La máquina'):'Jugador '+p;
  const play=i=>{if(end||b[i])return;b[i]=turn;lastI=i;sfx.tap();const w=wn(b);
    if(w){end=true;res=w;sc[w.p]++}else if(!b.includes('')){end=true;sc.E++}else turn=turn==='X'?'O':'X';
    if(end){store.set('tttsc',sc);starter=starter==='X'?'O':'X';if(res)result(mode,res.p==='X'||mode==='2p',mode==='cpu'?(res.p==='X'?'¡Ganas la ronda!':'Gana la máquina'):`¡Gana ${nm(res.p)}!`);else sfx.move()}
    draw();if(!end&&mode==='cpu'&&turn==='O')cpuSoon()};
  el.innerHTML=head('',chip('sx','X',0)+chip('se','Empates',0)+chip('so','O',0))+seg('mode',MODE,mode)+
    `<div class="shell"><div class="ttt" id="tb"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="rs">Borrar marcador</button><button class="btn pri" id="nw">Otra ronda</button></div>`;
  const draw=()=>{$(el,'#tb').innerHTML=b.map((v,i)=>`<button data-i="${i}" class="${v}${res&&res.l.includes(i)?' w':''}${i===lastI?' pop':''}" aria-label="Casilla ${i+1}">${v}</button>`).join('');
    $(el,'#sx').textContent=sc.X;$(el,'#so').textContent=sc.O;$(el,'#se').textContent=sc.E;
    $(el,'#st').textContent=res?`${nm(res.p)} ${mode==='cpu'&&res.p==='X'?'ganas':'gana'} la ronda`:end?'Empate':mode==='cpu'&&turn==='O'?'La máquina piensa…':`Turno: ${nm(turn)} (${turn})`};
  $(el,'#tb').onclick=e=>{const x=e.target.closest('button');if(!x||(mode==='cpu'&&turn==='O'))return;play(+x.dataset.i)};
  $(el,'#nw').onclick=newRound;$(el,'#rs').onclick=()=>{sc={X:0,O:0,E:0};store.set('tttsc',sc);draw()};
  $(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('tttmode',mode);segOn(el,'mode',mode);sc={X:0,O:0,E:0};store.set('tttsc',sc);starter='X';newRound()};
  newRound();return()=>clearTimeout(timer)}};

/* ===== Conecta 4 ===== */
G.c4={name:'Conecta 4',d:'Cuatro fichas en línea gana',p:'1–2',ac:'sun',cat:'dos',
  help:'Toca una columna para dejar caer tu ficha. Gana quien alinee cuatro en horizontal, vertical o diagonal.',
  rec:()=>{const s=store.get('c4sc',null);return s&&(s[1]||s[2])?`${s[1]} – ${s[2]}`:''},
  mount(el){
  const R=6,C=7,D=[[0,1],[1,0],[1,1],[1,-1]];
  const low=(b,c)=>{for(let r=R-1;r>=0;r--)if(!b[r*C+c])return r;return -1};
  const line=(b,i,p)=>{const r0=i/C|0,c0=i%C;for(const[dr,dc]of D){const cells=[i];for(const s of[1,-1]){let r=r0+dr*s,c=c0+dc*s;while(r>=0&&r<R&&c>=0&&c<C&&b[r*C+c]===p){cells.push(r*C+c);r+=dr*s;c+=dc*s}}if(cells.length>=4)return cells}return null};
  const wins=(b,c,p)=>{const r=low(b,c);if(r<0)return false;b[r*C+c]=p;const w=line(b,r*C+c,p);b[r*C+c]=0;return !!w};
  let mode=store.get('c4mode','cpu'),sc=store.get('c4sc',{1:0,2:0,E:0}),starter=1,b,turn,end,res,timer,lastI=-1;
  const legal=()=>[...Array(C).keys()].filter(c=>low(b,c)>=0);
  const cpu=()=>{if(end)return;const L=legal();let pick=L.find(c=>wins(b,c,2));if(pick==null)pick=L.find(c=>wins(b,c,1));
    if(pick==null){const safe=[3,2,4,1,5,0,6].filter(c=>{const r=low(b,c);if(r<0)return false;b[r*C+c]=2;const bad=wins(b,c,1);b[r*C+c]=0;return !bad});
      const pool=safe.length?safe:L;pick=Math.random()<.65?pool[0]:pool[Math.random()*pool.length|0]}play(pick)};
  const cpuSoon=()=>{clearTimeout(timer);timer=setTimeout(cpu,480)};
  const nm=p=>mode==='cpu'?(p===1?'Tú':'La máquina'):(p===1?'Rojo':'Amarillo');
  const play=c=>{if(end)return;const r=low(b,c);if(r<0)return;const i=r*C+c;b[i]=turn;lastI=i;sfx.move();const w=line(b,i,turn);
    if(w){end=true;res=w;sc[turn]++}else if(!b.includes(0)){end=true;sc.E++}else turn=3-turn;
    if(end){store.set('c4sc',sc);starter=3-starter;if(res)setTimeout(()=>result(mode,turn===1||mode==='2p',mode==='cpu'?(turn===1?'¡Ganas!':'Gana la máquina'):`¡Gana ${nm(turn)}!`),300)}
    draw();if(!end&&mode==='cpu'&&turn===2)cpuSoon()};
  const newRound=()=>{b=Array(R*C).fill(0);turn=starter;end=false;res=null;lastI=-1;draw();if(mode==='cpu'&&turn===2)cpuSoon()};
  const dot=p=>`<i class="dot" style="background:var(--${p===1?'red':'sun'})"></i>`;
  el.innerHTML=head('',chip('s1','Rojo',0)+chip('se','Empates',0)+chip('s2','Amarillo',0))+seg('mode',MODE,mode)+
    `<div class="shell"><div class="c4" id="cb"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="rs">Borrar marcador</button><button class="btn pri" id="nw">Otra ronda</button></div>`;
  const draw=()=>{$(el,'#cb').innerHTML=b.map((v,i)=>`<button data-c="${i%C}" class="${v?'p'+v:''}${res&&res.includes(i)?' w':''}${i===lastI?' drop':''}" style="--h:${(i/C|0)+1}" aria-label="Columna ${i%C+1}"></button>`).join('');
    $(el,'#s1').textContent=sc[1];$(el,'#s2').textContent=sc[2];$(el,'#se').textContent=sc.E;
    $(el,'#st').innerHTML=res?`${dot(turn)} ${nm(turn)} ${mode==='cpu'&&turn===1?'ganas':'gana'}`:end?'Empate':mode==='cpu'&&turn===2?`${dot(2)} La máquina piensa…`:`${dot(turn)} Turno: ${nm(turn)}`};
  $(el,'#cb').onclick=e=>{const x=e.target.closest('button');if(!x||(mode==='cpu'&&turn===2))return;play(+x.dataset.c)};
  $(el,'#nw').onclick=newRound;$(el,'#rs').onclick=()=>{sc={1:0,2:0,E:0};store.set('c4sc',sc);draw()};
  $(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('c4mode',mode);segOn(el,'mode',mode);sc={1:0,2:0,E:0};store.set('c4sc',sc);starter=1;newRound()};
  A.keyH=e=>{if(/^[1-7]$/.test(e.key)&&!(mode==='cpu'&&turn===2))play(+e.key-1)};
  newRound();return()=>clearTimeout(timer)}};

/* ===== Reversi ===== */
G.rev={name:'Reversi',d:'Encierra fichas rivales para darles la vuelta',p:'1–2',ac:'jade',cat:'estrategia',
  help:'Coloca una ficha de modo que encierres fichas rivales en línea recta: se vuelven tuyas. Los puntos marcan dónde puedes jugar. Gana quien tenga más fichas al final.',
  rec:()=>{const n=store.get('rvwins',0);return n?n+' ganadas':''},
  mount(el){
  const W=[100,-20,10,5,5,10,-20,100,-20,-50,-2,-2,-2,-2,-50,-20,10,-2,1,1,1,1,-2,10,5,-2,1,0,0,1,-2,5,5,-2,1,0,0,1,-2,5,10,-2,1,1,1,1,-2,10,-20,-50,-2,-2,-2,-2,-50,-20,100,-20,10,5,5,10,-20,100];
  const DIRS=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  let mode=store.get('rvmode','cpu'),b,turn,end,msg,timer;
  const flips=(i,p)=>{if(b[i])return[];const r0=i>>3,c0=i&7,out=[];for(const[dr,dc]of DIRS){const t=[];let r=r0+dr,c=c0+dc;
      while(r>=0&&r<8&&c>=0&&c<8&&b[r*8+c]===3-p){t.push(r*8+c);r+=dr;c+=dc}if(t.length&&r>=0&&r<8&&c>=0&&c<8&&b[r*8+c]===p)out.push(...t)}return out};
  const moves=p=>{const m=[];for(let i=0;i<64;i++)if(!b[i]&&flips(i,p).length)m.push(i);return m};
  const nm=p=>mode==='cpu'?(p===1?'Tú':'La máquina'):(p===1?'Negras':'Blancas');
  const newGame=()=>{clearTimeout(timer);b=Array(64).fill(0);b[27]=b[36]=2;b[28]=b[35]=1;turn=1;end=false;msg='';draw()};
  const finish=()=>{const c1=b.filter(x=>x===1).length,c2=b.filter(x=>x===2).length;if(c1===c2){sfx.move();A.toast('Empate');return}
    if(mode==='cpu'&&c1>c2)store.set('rvwins',store.get('rvwins',0)+1);result(mode,c1>c2||mode==='2p',mode==='cpu'?(c1>c2?'¡Ganas la partida!':'Gana la máquina'):`¡Ganan las ${c1>c2?'negras':'blancas'}!`)};
  const play=i=>{const f=flips(i,turn);if(end||!f.length)return;b[i]=turn;f.forEach(k=>b[k]=turn);msg='';sfx.pop();
    const o=3-turn;if(moves(o).length)turn=o;else if(moves(turn).length)msg=`${nm(o)} no puede mover y pasa`;else{end=true;finish()}
    draw();if(!end&&mode==='cpu'&&turn===2){clearTimeout(timer);timer=setTimeout(cpu,550)}};
  const cpu=()=>{const m=moves(2);if(!m.length)return;let bi=m[0],bv=-1e9;for(const i of m){const v=W[i]+flips(i,2).length+Math.random()*.8;if(v>bv){bv=v;bi=i}}play(bi)};
  el.innerHTML=head('',chip('n1','Negras',2)+chip('n2','Blancas',2))+seg('mode',MODE,mode)+`<div class="shell"><div class="rv" id="rv"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const draw=()=>{const human=!(mode==='cpu'&&turn===2),hint=new Set(end||!human?[]:moves(turn));
    $(el,'#rv').innerHTML=b.map((v,i)=>`<button data-i="${i}" class="${v?'b'+v:hint.has(i)?'hint':''}" aria-label="Casilla ${i+1}">${v||hint.has(i)?'<i></i>':''}</button>`).join('');
    const c1=b.filter(x=>x===1).length,c2=b.filter(x=>x===2).length;$(el,'#n1').textContent=c1;$(el,'#n2').textContent=c2;
    $(el,'#st').textContent=end?(c1===c2?'Empate':`${c1>c2?nm(1):nm(2)} ${mode==='cpu'&&c1>c2?'ganas':'gana'} ${Math.max(c1,c2)} a ${Math.min(c1,c2)}`):(msg?msg+'. ':'')+(human?`Turno: ${nm(turn)}`:'La máquina piensa…')};
  $(el,'#rv').onclick=e=>{const x=e.target.closest('button');if(!x||(mode==='cpu'&&turn===2))return;play(+x.dataset.i)};
  $(el,'#nw').onclick=newGame;
  $(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('rvmode',mode);segOn(el,'mode',mode);newGame()};
  newGame();return()=>clearTimeout(timer)}};

/* ===== Puntos y cajas ===== */
G.dots={name:'Puntos y cajas',d:'Cierra más cuadrados que tu rival',p:'1–2',ac:'sky',cat:'dos',
  help:'Por turnos, toca el hueco entre dos puntos para trazar una línea. Si cierras un cuadrado es tuyo y vuelves a jugar. Gana quien tenga más.',
  rec:()=>{const n=store.get('dbwins',0);return n?n+' ganadas':''},
  mount(el){
  const n=4;let mode=store.get('dbmode','cpu'),h,v,o,turn,sc,end,timer;
  const tpl=Array.from({length:n},()=>'14px minmax(0,1fr)').join(' ')+' 14px';
  el.innerHTML=head('',chip('p1','Rojo',0)+chip('p2','Azul',0))+seg('mode',MODE,mode)+`<div class="shell"><div class="dab" id="db" style="grid-template-columns:${tpl};grid-template-rows:${tpl}"></div></div>
    <div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const sides=(r,c)=>(h[r][c]?1:0)+(h[r+1][c]?1:0)+(v[r][c]?1:0)+(v[r][c+1]?1:0);
  const adj=(t,r,c)=>t==='h'?[[r-1,c],[r,c]]:[[r,c-1],[r,c]];
  const valid=([r,c])=>r>=0&&r<n&&c>=0&&c<n;
  const free=()=>{const L=[];for(let r=0;r<=n;r++)for(let c=0;c<n;c++)if(!h[r][c])L.push(['h',r,c]);for(let r=0;r<n;r++)for(let c=0;c<=n;c++)if(!v[r][c])L.push(['v',r,c]);return L};
  const nm=p=>mode==='cpu'?(p===1?'Tú':'La máquina'):(p===1?'Rojo':'Azul');
  const newGame=()=>{clearTimeout(timer);h=Array.from({length:n+1},()=>Array(n).fill(0));v=Array.from({length:n},()=>Array(n+1).fill(0));o=Array.from({length:n},()=>Array(n).fill(0));turn=1;sc={1:0,2:0};end=false;draw()};
  const play=(t,r,c)=>{const Ar=t==='h'?h:v;if(end||Ar[r][c])return;Ar[r][c]=turn;let got=false;
    for(const bx of adj(t,r,c))if(valid(bx)&&sides(...bx)===4&&!o[bx[0]][bx[1]]){o[bx[0]][bx[1]]=turn;sc[turn]++;got=true}
    got?sfx.pop():sfx.tap();
    if(sc[1]+sc[2]===n*n){end=true;if(sc[1]===sc[2])A.toast('Empate');else{if(mode==='cpu'&&sc[1]>sc[2])store.set('dbwins',store.get('dbwins',0)+1);result(mode,sc[1]>sc[2]||mode==='2p',mode==='cpu'?(sc[1]>sc[2]?'¡Ganas!':'Gana la máquina'):`¡Gana ${nm(sc[1]>sc[2]?1:2)}!`)}}
    else if(!got)turn=3-turn;draw();if(!end&&mode==='cpu'&&turn===2){clearTimeout(timer);timer=setTimeout(cpu,450)}};
  const cpu=()=>{const L=free();const take=L.find(([t,r,c])=>adj(t,r,c).some(bx=>valid(bx)&&sides(...bx)===3));
    const safe=L.filter(([t,r,c])=>adj(t,r,c).every(bx=>!valid(bx)||sides(...bx)<2));
    const pick=take||(safe.length?safe[Math.random()*safe.length|0]:L[Math.random()*L.length|0]);if(pick)play(...pick)};
  const draw=()=>{let x='';for(let R=0;R<=2*n;R++)for(let Cc=0;Cc<=2*n;Cc++){const r=R>>1,c=Cc>>1;
      if(R%2===0&&Cc%2===0)x+='<i class="d"></i>';
      else if(R%2===0)x+=`<button class="h${h[r][c]?' p'+h[r][c]:''}" data-t="h" data-r="${r}" data-c="${c}" aria-label="Línea horizontal"></button>`;
      else if(Cc%2===0)x+=`<button class="v${v[r][c]?' p'+v[r][c]:''}" data-t="v" data-r="${r}" data-c="${c}" aria-label="Línea vertical"></button>`;
      else x+=`<i class="bx${o[r][c]?' p'+o[r][c]:''}"></i>`}
    $(el,'#db').innerHTML=x;$(el,'#p1').textContent=sc[1];$(el,'#p2').textContent=sc[2];
    $(el,'#st').textContent=end?(sc[1]===sc[2]?'Empate':`${nm(sc[1]>sc[2]?1:2)} ${mode==='cpu'&&sc[1]>sc[2]?'ganas':'gana'}`):mode==='cpu'&&turn===2?'La máquina piensa…':`Turno: ${nm(turn)}. Si cierras un cuadrado, repites.`};
  $(el,'#db').onclick=e=>{const x=e.target.closest('button');if(!x||(mode==='cpu'&&turn===2))return;play(x.dataset.t,+x.dataset.r,+x.dataset.c)};
  $(el,'#nw').onclick=newGame;
  $(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('dbmode',mode);segOn(el,'mode',mode);newGame()};
  newGame();return()=>clearTimeout(timer)}};
})();
