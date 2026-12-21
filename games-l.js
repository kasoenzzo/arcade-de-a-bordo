/* Séptima tanda (estrategia y a dos): molino, hex, infección, tres en raya total, serpientes y escaleras, cerdo, tira y afloja, dibuja y adivina y palillos */
(()=>{
const A=ARC,{store,shuf,clamp,$,fmt,seg,segOn,chip,head,MODE,col,stage,sfx,win,toast,record,I,G}=A;
const result=(mode,w,msg,lossMsg)=>{if(mode==='2p'){A.duel(w);win(msg)}else if(w===1)win(msg);else{sfx.lose();toast(lossMsg||msg)}};
const chips2=(el,mode,turn,n1,n2,a,b,done)=>{$(el,'#ch2').innerHTML=`<div class="chip${turn===1&&!done?' hgon':''}"><b>${a}</b><span>${n1}</span></div><div class="chip${turn===2&&!done?' hgon':''}"><b>${b}</b><span>${n2}</span></div>`};

/* ===== Molino ===== */
G.mill={name:'Molino',d:'Forma filas de tres para quitar fichas al rival',p:'1–2',ac:'sun',cat:'estrategia',
  help:'Primero cada jugador coloca sus nueve fichas por turnos; después se mueven a un punto vecino libre. Cada vez que formas un molino (tres fichas tuyas en línea) quitas una ficha rival que no esté en un molino. Con solo tres fichas puedes saltar a cualquier punto. Pierde quien se queda con dos fichas o sin movimientos.',
  rec:()=>{const n=store.get('millwins',0);return n?n+' ganadas':''},
  mount(el){
  const P=[];[[0,0,6],[1,1,5],[2,2,4]].forEach(([r,a,b])=>{const m=3;[[a,a],[m,a],[b,a],[b,m],[b,b],[m,b],[a,b],[a,m]].forEach(p=>P.push(p))});
  const ADJ=P.map((_,i)=>{const r=i>>3,k=i&7,o=[r*8+(k+1)%8,r*8+(k+7)%8];if(k&1){if(r>0)o.push(i-8);if(r<2)o.push(i+8)}return o});
  const MILLS=[];for(let r=0;r<3;r++)for(const k of[0,2,4,6])MILLS.push([r*8+k,r*8+k+1,r*8+(k+2)%8]);for(const k of[1,3,5,7])MILLS.push([k,8+k,16+k]);
  let mode=store.get('millmode','cpu'),b,turn,hand,sel,rem,done,tmr;
  el.innerHTML=head('',`<span id="ch2"></span>`)+seg('mode',MODE,mode)+`<div class="shell"><svg class="ml9" id="mb" viewBox="-0.6 -0.6 7.2 7.2"></svg></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const nm=p=>mode==='cpu'?(p===1?'Tú':'La máquina'):p===1?A.P(1,'Blancas'):A.P(2,'Negras');
  const inMill=(bd,i)=>MILLS.some(m=>m.includes(i)&&m.every(x=>bd[x]===bd[i]));
  const cnt=(bd,p)=>bd.filter(x=>x===p).length;
  const moves=(bd,p,h)=>{const o=[];if(h[p]>0){bd.forEach((x,i)=>{if(!x)o.push([-1,i])});return o}const fly=cnt(bd,p)===3;bd.forEach((x,i)=>{if(x!==p)return;(fly?bd.map((_,j)=>j):ADJ[i]).forEach(j=>{if(!bd[j])o.push([i,j])})});return o};
  const removable=(bd,p)=>{const own=bd.map((x,i)=>x===p?i:-1).filter(i=>i>=0),free=own.filter(i=>!inMill(bd,i));return free.length?free:own};
  const newGame=()=>{clearTimeout(tmr);b=new Array(24).fill(0);turn=1;hand={1:9,2:9};sel=-1;rem=false;done=false;draw('Coloca una ficha');};
  const draw=m=>{const S=$(el,'#mb');let h='<g class="lines">';[0,1,2].forEach(r=>{const a=r,c=6-r;h+=`<rect x="${a}" y="${a}" width="${c-a}" height="${c-a}"/>`});h+='<path d="M3 0V2M3 4V6M0 3H2M4 3H6"/></g>';
    const tg=sel>=0?moves(b,turn,hand).filter(x=>x[0]===sel).map(x=>x[1]):[];const rm=rem?removable(b,3-turn):[];
    P.forEach(([x,y],i)=>{const v=b[i];h+=`<g data-i="${i}" class="pt${tg.includes(i)?' tg':''}${rm.includes(i)?' rm':''}${i===sel?' sl':''}"><circle class="hit" cx="${x}" cy="${y}" r=".42"/>${v?`<circle class="st s${v}" cx="${x}" cy="${y}" r=".34"/>`:`<circle class="dot" cx="${x}" cy="${y}" r=".1"/>`}</g>`});S.innerHTML=h;
    chips2(el,mode,turn,nm(1),nm(2),hand[1]?hand[1]+' por colocar':cnt(b,1)+' fichas',hand[2]?hand[2]+' por colocar':cnt(b,2)+' fichas',done);if(m)$(el,'#st').textContent=m};
  const after=(p,to)=>{if(inMill(b,to)){rem=true;if(mode==='cpu'&&p===2){const r=removable(b,1);const pick=r.sort((x,y)=>ADJ[y].filter(j=>b[j]===1).length-ADJ[x].filter(j=>b[j]===1).length)[0];setTimeout(()=>{b[pick]=0;rem=false;sfx.bad();endTurn()},500);draw('La máquina hace molino');return}
      sfx.good();draw(`¡Molino! ${nm(p)}: toca una ficha rival para quitarla`);return}endTurn()};
  const endTurn=()=>{const o=3-turn;if(hand[o]===0&&(cnt(b,o)<3||!moves(b,o,hand).length)){done=true;draw(`${A.gn(nm(turn))}`);result(mode,turn,`¡${A.gn(nm(turn))}!`,'Gana la máquina');if(mode==='cpu'&&turn===1)store.set('millwins',store.get('millwins',0)+1);return}
    turn=o;sel=-1;draw(hand[turn]?`${nm(turn)}: coloca una ficha`:`${nm(turn)}: mueve una ficha`);if(mode==='cpu'&&turn===2)tmr=setTimeout(cpu,650)};
  const cpu=()=>{const ms=moves(b,2,hand);let best=null,bv=-1e9;for(const[f,t]of ms){const bd=b.slice();if(f>=0)bd[f]=0;bd[t]=2;let v=Math.random();if(inMill(bd,t))v+=100;
      const bd2=b.slice();if(f>=0)bd2[f]=0;bd2[t]=1;if(inMill(bd2,t))v+=60;v+=ADJ[t].length*2;if(f>=0&&MILLS.some(m=>m.includes(f)&&m.filter(x=>b[x]===1).length===2&&!m.some(x=>b[x]===2&&x!==f)))v-=40;if(v>bv){bv=v;best=[f,t]}}
    if(!best){endTurn();return}const[f,t]=best;if(f>=0)b[f]=0;else hand[2]--;b[t]=2;sfx.move();after(2,t)};
  $(el,'#mb').onclick=e=>{const g=e.target.closest('[data-i]');if(!g||done||(mode==='cpu'&&turn===2))return;const i=+g.dataset.i;
    if(rem){if(!removable(b,3-turn).includes(i)){sfx.bad();return}b[i]=0;rem=false;sfx.pop();endTurn();return}
    if(hand[turn]>0){if(b[i])return;b[i]=turn;hand[turn]--;sfx.move();after(turn,i);return}
    if(b[i]===turn){sel=sel===i?-1:i;sfx.tap();draw();return}if(sel>=0&&!b[i]&&moves(b,turn,hand).some(x=>x[0]===sel&&x[1]===i)){b[sel]=0;b[i]=turn;sel=-1;sfx.move();after(turn,i)}};
  $(el,'#nw').onclick=()=>{sfx.pop();newGame()};$(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('millmode',mode);segOn(el,'mode',mode);newGame()};
  newGame();return()=>clearTimeout(tmr)}};

/* ===== Hex ===== */
G.hex={name:'Hex',d:'Une tus dos lados del tablero antes que el rival',p:'1–2',ac:'red',cat:'estrategia',
  help:'Rojo intenta unir el borde de arriba con el de abajo; azul, el de la izquierda con el de la derecha. Por turnos se coloca una ficha en cualquier hexágono libre. No puede haber empate: alguien siempre acaba uniendo sus lados.',
  rec:()=>{const n=store.get('hexwins',0);return n?n+' ganadas':''},
  mount(el){
  const N=9;let mode=store.get('hexmode','cpu'),b,turn,done,tmr,last=-1;
  el.innerHTML=head('',`<span id="ch2"></span>`)+seg('mode',MODE,mode)+`<div class="shell"><svg class="hx" id="hb"></svg></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const nm=p=>mode==='cpu'?(p===1?'Tú (rojo)':'La máquina'):p===1?A.P(1,'Rojo'):A.P(2,'Azul');
  const nb=i=>{const r=i/N|0,c=i%N;return[[r-1,c],[r-1,c+1],[r,c-1],[r,c+1],[r+1,c-1],[r+1,c]].filter(([a,d])=>a>=0&&a<N&&d>=0&&d<N).map(([a,d])=>a*N+d)};
  /* distancia mínima (piezas propias cuestan 0, vacías 1, rivales bloquean) */
  const dist=(bd,p)=>{const D=new Array(N*N).fill(1e9),dq=[];for(let k=0;k<N;k++){const i=p===1?k:k*N;if(bd[i]===3-p)continue;D[i]=bd[i]===p?0:1;dq.push(i)}
    dq.sort((x,y)=>D[x]-D[y]);while(dq.length){let mi=0;for(let k=1;k<dq.length;k++)if(D[dq[k]]<D[dq[mi]])mi=k;const i=dq.splice(mi,1)[0];
      for(const j of nb(i)){if(bd[j]===3-p)continue;const nd=D[i]+(bd[j]===p?0:1);if(nd<D[j]){D[j]=nd;dq.push(j)}}}
    let m=1e9;for(let k=0;k<N;k++){const i=p===1?(N-1)*N+k:k*N+N-1;m=Math.min(m,D[i])}return m};
  const won=(bd,p)=>dist(bd,p)===0;
  const newGame=()=>{clearTimeout(tmr);b=new Array(N*N).fill(0);turn=1;done=false;last=-1;draw(`${A.tt(nm(1),1)}`)};
  const draw=m=>{const S=$(el,'#hb'),w=1,hgt=Math.sqrt(3)/2;S.setAttribute('viewBox',`-1.2 -1.2 ${(N-1)*1.5+2.4} ${(N-1)*hgt+2.4}`);let h='';
    const cx=(r,c)=>c+r*.5,cy=r=>r*hgt;
    h+=`<path class="e1" d="M${cx(0,0)-.5} ${cy(0)-.75}L${cx(0,N-1)+.5} ${cy(0)-.75}M${cx(N-1,0)-.5} ${cy(N-1)+.75}L${cx(N-1,N-1)+.5} ${cy(N-1)+.75}"/><path class="e2" d="M${cx(0,0)-.8} ${cy(0)-.4}L${cx(N-1,0)-.8} ${cy(N-1)+.4}M${cx(0,N-1)+.8} ${cy(0)-.4}L${cx(N-1,N-1)+.8} ${cy(N-1)+.4}"/>`;
    for(let i=0;i<N*N;i++){const r=i/N|0,c=i%N,x=cx(r,c),y=cy(r),pts=[0,1,2,3,4,5].map(k=>{const a=Math.PI/180*(60*k-30);return`${(x+Math.cos(a)*.56).toFixed(3)},${(y+Math.sin(a)*.56).toFixed(3)}`}).join(' ');
      h+=`<polygon data-i="${i}" class="c${b[i]}${i===last?' lt':''}" points="${pts}"/>`}S.innerHTML=h;
    chips2(el,mode,turn,nm(1),nm(2),'↕','↔',done);if(m)$(el,'#st').textContent=m};
  const place=(i,p)=>{b[i]=p;last=i;sfx.pop();if(won(b,p)){done=true;draw(`¡${A.vb(nm(p),'une sus lados','unes tus lados')}!`);if(mode==='cpu'&&p===1)store.set('hexwins',store.get('hexwins',0)+1);result(mode,p,`¡${A.gn(nm(p))}!`,'Gana la máquina');return}
    turn=3-p;draw(`${A.tt(nm(turn))}`);if(mode==='cpu'&&turn===2)tmr=setTimeout(cpu,350)};
  const cpu=()=>{const me=dist(b,2),op=dist(b,1);let best=-1,bv=-1e9;for(let i=0;i<N*N;i++){if(b[i])continue;const r=i/N|0,c=i%N;b[i]=2;const a=dist(b,2);b[i]=1;const o=dist(b,1);b[i]=0;
      const v=(op===1e9?0:0)+(me-a)*1.1+(o-op)*1.0+(-(Math.abs(r-4)+Math.abs(c-4))*.05)+Math.random()*.2;if(a===0)return place(i,2);if(v>bv){bv=v;best=i}}place(best,2)};
  $(el,'#hb').onclick=e=>{const p=e.target.closest('[data-i]');if(!p||done||(mode==='cpu'&&turn===2))return;const i=+p.dataset.i;if(b[i])return;place(i,turn)};
  $(el,'#nw').onclick=()=>{sfx.pop();newGame()};$(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('hexmode',mode);segOn(el,'mode',mode);newGame()};
  newGame();return()=>clearTimeout(tmr)}};

/* ===== Infección ===== */
G.ataxx={name:'Infección',d:'Clónate o salta y contagia las fichas vecinas',p:'1–2',ac:'jade',cat:'estrategia',
  help:'Toca una ficha tuya y luego una casilla libre. A una casilla de distancia se clona (la original se queda); a dos casillas salta (la original se mueve). Al llegar, todas las fichas rivales que la rodean pasan a ser tuyas. Si no puedes mover, pasas. Gana quien tenga más fichas cuando no queden movimientos.',
  rec:()=>{const n=store.get('axwins',0);return n?n+' ganadas':''},
  mount(el){
  const N=7;let mode=store.get('axmode','cpu'),b,turn,sel,done,tmr;
  el.innerHTML=head('',`<span id="ch2"></span>`)+seg('mode',MODE,mode)+`<div class="shell"><div class="ax" id="ab"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const nm=p=>mode==='cpu'?(p===1?'Tú':'La máquina'):p===1?A.P(1,'Verde'):A.P(2,'Morado');
  const moves=(bd,p)=>{const o=[];for(let i=0;i<N*N;i++){if(bd[i]!==p)continue;const r=i/N|0,c=i%N;for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;if(rr<0||rr>=N||cc<0||cc>=N)continue;const j=rr*N+cc;if(!bd[j])o.push([i,j,Math.max(Math.abs(dr),Math.abs(dc))===1])}}return o};
  const apply=(bd,[f,t,clone],p)=>{const n=bd.slice();if(!clone)n[f]=0;n[t]=p;const r=t/N|0,c=t%N;let g=0;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const rr=r+dr,cc=c+dc;if(rr<0||rr>=N||cc<0||cc>=N)continue;const j=rr*N+cc;if(n[j]===3-p){n[j]=p;g++}}return n};
  const cnt=(bd,p)=>bd.filter(x=>x===p).length;
  const newGame=()=>{clearTimeout(tmr);b=new Array(N*N).fill(0);b[0]=1;b[N*N-1]=1;b[N-1]=2;b[N*(N-1)]=2;[17,31].forEach(i=>b[i]=-1);turn=1;sel=-1;done=false;draw(`${A.tt(nm(1),1)}`)};
  const draw=m=>{const tg=sel>=0?moves(b,turn).filter(x=>x[0]===sel):[];$(el,'#ab').innerHTML=b.map((v,i)=>{const t=tg.find(x=>x[1]===i);return `<button data-i="${i}" class="${v===-1?'blk':v?'p'+v:''}${i===sel?' sl':''}${t?(t[2]?' cl':' jp'):''}"></button>`}).join('');
    chips2(el,mode,turn,nm(1),nm(2),cnt(b,1),cnt(b,2),done);if(m)$(el,'#st').textContent=m};
  const finish=()=>{done=true;const a=cnt(b,1),c=cnt(b,2);const w=a>c?1:c>a?2:0;draw(w?`${A.gn(nm(w))}: ${Math.max(a,c)} a ${Math.min(a,c)}`:'Empate');if(w){if(mode==='cpu'&&w===1)store.set('axwins',store.get('axwins',0)+1);result(mode,w,`¡${A.gn(nm(w))}!`,'Gana la máquina')}else sfx.good()};
  const next=()=>{const o=3-turn;if(!b.includes(0)||!cnt(b,1)||!cnt(b,2)){finish();return}if(moves(b,o).length){turn=o}else if(!moves(b,turn).length){finish();return}else toast(`${A.vb(nm(o),'no puede mover y pasa','no puedes mover y pasas')}`);
    sel=-1;draw(`${A.tt(nm(turn))}`);if(mode==='cpu'&&turn===2)tmr=setTimeout(cpu,550)};
  const cpu=()=>{const ms=moves(b,2);let best=ms[0],bv=-1e9;for(const m of ms){const n=apply(b,m,2);let v=cnt(n,2)-cnt(n,1);const rep=moves(n,1);let worst=0;for(const r of rep){const n2=apply(n,r,1);worst=Math.max(worst,(cnt(n2,1)-cnt(n2,2))-(cnt(n,1)-cnt(n,2)))}v-=worst*.9;if(m[2])v+=.6;v+=Math.random()*.3;if(v>bv){bv=v;best=m}}
    b=apply(b,best,2);sfx.pop();next()};
  $(el,'#ab').onclick=e=>{const x=e.target.closest('button');if(!x||done||(mode==='cpu'&&turn===2))return;const i=+x.dataset.i;if(b[i]===turn){sel=sel===i?-1:i;sfx.tap();draw();return}
    if(sel>=0){const m=moves(b,turn).find(y=>y[0]===sel&&y[1]===i);if(m){b=apply(b,m,turn);sfx.pop();next();return}}sel=-1;draw()};
  $(el,'#nw').onclick=()=>{sfx.pop();newGame()};$(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('axmode',mode);segOn(el,'mode',mode);newGame()};
  newGame();return()=>clearTimeout(tmr)}};

/* ===== Tres en raya total ===== */
G.uttt={name:'Tres en raya total',d:'Nueve tableros en uno: tu jugada decide dónde juega el rival',p:'1–2',ac:'lilac',cat:'estrategia',
  help:'Hay nueve tres en raya pequeños. La casilla en la que juegas indica en qué tablero pequeño tendrá que jugar el rival. Si ese tablero ya está decidido, puede jugar en cualquiera. Gana quien consiga tres tableros pequeños en línea.',
  rec:()=>{const n=store.get('utwins',0);return n?n+' ganadas':''},
  mount(el){
  const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];let mode=store.get('utmode','cpu'),S,tmr;
  el.innerHTML=head('',`<span id="ch2"></span>`)+seg('mode',MODE,mode)+`<div class="shell"><div class="ut" id="ub"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const nm=p=>mode==='cpu'?(p===1?'Tú (X)':'La máquina'):p===1?A.P(1,'X'):A.P(2,'O');
  const line=a=>{for(const[x,y,z]of L)if(a[x]&&a[x]!==3&&a[x]===a[y]&&a[x]===a[z])return a[x];return a.every(Boolean)?3:0};
  const legal=s=>{const o=[];for(let B=0;B<9;B++){if(s.w[B]||(s.f>=0&&s.f!==B))continue;for(let k=0;k<9;k++)if(!s.c[B*9+k])o.push(B*9+k)}return o};
  const play=(s,m,p)=>{s.c[m]=p;const B=m/9|0;s.w[B]=line(s.c.slice(B*9,B*9+9));s.f=s.w[m%9]?-1:m%9;s.W=line(s.w)};
  const clone=s=>({c:s.c.slice(),w:s.w.slice(),f:s.f,W:s.W});
  const newGame=()=>{clearTimeout(tmr);S={c:new Array(81).fill(0),w:new Array(9).fill(0),f:-1,W:0,t:1,last:-1};draw(`${A.tt(nm(1),1)}`)};
  const draw=m=>{const lg=new Set(S.W?[]:legal(S));$(el,'#ub').innerHTML=Array.from({length:9},(_,B)=>`<div class="ub${S.w[B]?' w'+S.w[B]:''}${!S.W&&(S.f===B||(S.f<0&&!S.w[B]))?' act':''}">${Array.from({length:9},(_,k)=>{const i=B*9+k,v=S.c[i];return `<button data-i="${i}" class="${v?'p'+v:''}${i===S.last?' lt':''}${lg.has(i)?' lg':''}">${v===1?'✕':v===2?'○':''}</button>`}).join('')}${S.w[B]===1?'<b>✕</b>':S.w[B]===2?'<b>○</b>':''}</div>`).join('');
    chips2(el,mode,S.t,nm(1),nm(2),S.w.filter(x=>x===1).length,S.w.filter(x=>x===2).length,!!S.W);if(m)$(el,'#st').textContent=m};
  const after=()=>{if(S.W){const w=S.W;draw(w===3?'Empate':`¡${A.gn(nm(w))}!`);if(w===3){sfx.good();return}if(mode==='cpu'&&w===1)store.set('utwins',store.get('utwins',0)+1);result(mode,w,`¡${A.gn(nm(w))}!`,'Gana la máquina');return}
    S.t=3-S.t;draw(`${A.tt(nm(S.t))}${S.f>=0?' · tablero marcado':' · donde quieras'}`);if(mode==='cpu'&&S.t===2)tmr=setTimeout(cpu,300)};
  /* máquina: simulaciones aleatorias (Montecarlo) con medio segundo de tiempo */
  const cpu=()=>{const ms=legal(S),score=new Map(ms.map(m=>[m,0])),n=new Map(ms.map(m=>[m,0])),t0=performance.now();
    for(const m of ms){const s=clone(S);play(s,m,2);if(s.W===2){S.last=m;play(S,m,2);sfx.pop();return after()}}
    let it=0;while(performance.now()-t0<450){const m=ms[it++%ms.length],s=clone(S);play(s,m,2);let p=1;while(!s.W){const l=legal(s);if(!l.length)break;play(s,l[Math.random()*l.length|0],p);p=3-p}
      score.set(m,score.get(m)+(s.W===2?1:s.W===1?-1:0));n.set(m,n.get(m)+1)}
    let best=ms[0],bv=-1e9;for(const m of ms){const v=score.get(m)/(n.get(m)||1);if(v>bv){bv=v;best=m}}S.last=best;play(S,best,2);sfx.pop();after()};
  $(el,'#ub').onclick=e=>{const x=e.target.closest('button');if(!x||S.W||(mode==='cpu'&&S.t===2))return;const i=+x.dataset.i;if(!legal(S).includes(i)){sfx.bad();return}S.last=i;play(S,i,S.t);sfx.tap();after()};
  $(el,'#nw').onclick=()=>{sfx.pop();newGame()};$(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('utmode',mode);segOn(el,'mode',mode);newGame()};
  newGame();return()=>clearTimeout(tmr)}};

/* ===== Serpientes y escaleras ===== */
G.snl={name:'Serpientes y escaleras',d:'Sube por las escaleras y cuidado con las serpientes',p:'1–4',ac:'jade',cat:'dos',
  help:'Tira el dado y avanza. Si caes al pie de una escalera, subes; si caes en la cabeza de una serpiente, bajas hasta su cola. Para ganar hay que llegar justo a la casilla 100: si te pasas, retrocedes lo que sobra. Podéis jugar de 2 a 4 personas en el mismo móvil o contra la máquina.',
  rec:()=>{const n=store.get('snlwins',0);return n?n+' ganadas':''},
  mount(el){
  const LAD={2:38,7:14,8:31,15:26,21:42,28:84,36:44,51:67,71:91,78:98,87:94},SNK={16:6,46:25,49:11,62:19,64:60,74:53,89:68,92:88,95:75,99:80};
  const CL=['#ff5b3a','#5b9dff','#ffc53d','#a58bff'];let np=+store.get('snln','2'),vsCpu=store.get('snlcpu',true),pos,turn,busy,done,die=0;
  el.innerHTML=head('',`<span id="chs"></span>`)+seg('n',[['2','2'],['3','3'],['4','4']],String(np))+seg('c',[['1','Contra la máquina'],['0','Todos personas']],vsCpu?'1':'0')+`<div class="shell"><div class="sn" id="sb"><svg id="sv" viewBox="0 0 10 10"></svg></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri big" id="rl">Tirar el dado</button></div>`;
  const nm=k=>vsCpu&&k>0?(np===2?'La máquina':'Máquina '+k):k===0?A.P(1,'Jugador 1'):k===1&&!vsCpu?A.P(2,'Jugador 2'):'Jugador '+(k+1);
  const xy=n=>{const r=Math.floor((n-1)/10),c=(n-1)%10,cc=r%2?9-c:c;return[cc+.5,9-r+.5]};
  const board=()=>{let h='';for(let n=1;n<=100;n++){const[x,y]=xy(n);h+=`<i style="left:${(x-.5)*10}%;top:${(y-.5)*10}%" class="${(Math.floor((n-1)/10)+((n-1)%10))%2?'a':'b'}"><small>${n}</small></i>`}
    let s='';for(const a in LAD){const[x1,y1]=xy(+a),[x2,y2]=xy(LAD[a]),dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),nx=-dy/L*.18,ny=dx/L*.18;s+=`<g class="ld"><path d="M${x1+nx} ${y1+ny}L${x2+nx} ${y2+ny}M${x1-nx} ${y1-ny}L${x2-nx} ${y2-ny}"/>${Array.from({length:Math.floor(L*2.5)},(_,k)=>{const t=(k+.5)/Math.floor(L*2.5);return `<path d="M${x1+dx*t+nx} ${y1+dy*t+ny}L${x1+dx*t-nx} ${y1+dy*t-ny}"/>`}).join('')}</g>`}
    for(const a in SNK){const[x1,y1]=xy(+a),[x2,y2]=xy(SNK[a]),mx=(x1+x2)/2+(y2-y1)*.25,my=(y1+y2)/2-(x2-x1)*.25;s+=`<g class="sk2"><path d="M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}"/><circle cx="${x1}" cy="${y1}" r=".26"/></g>`}
    $(el,'#sv').innerHTML=s;$(el,'#sb').querySelectorAll('i').forEach(x=>x.remove());$(el,'#sb').insertAdjacentHTML('afterbegin',h)};
  const newGame=()=>{pos=new Array(np).fill(0);turn=0;busy=false;done=false;die=0;board();draw(`${A.tt(nm(0),1)}`)};
  const draw=m=>{$(el,'#sb').querySelectorAll('.tok').forEach(x=>x.remove());pos.forEach((p,k)=>{if(!p)return;const[x,y]=xy(p);const t=document.createElement('b');t.className='tok';t.style.background=CL[k];t.style.left=`calc(${x*10}% - 9px + ${(k%2)*8-4}px)`;t.style.top=`calc(${y*10}% - 9px + ${(k>>1)*8-4}px)`;$(el,'#sb').appendChild(t)});
    $(el,'#chs').innerHTML=pos.map((p,k)=>`<div class="chip${k===turn&&!done?' hgon':''}" style="--c:${CL[k]}"><b>${p||'·'}</b><span><i class="dotc" style="background:${CL[k]}"></i>${nm(k)}</span></div>`).join('');
    $(el,'#rl').disabled=busy||(vsCpu&&turn>0&&!done);$(el,'#rl').innerHTML=done?'Nueva partida':`<span class="dieic">${die?['','⚀','⚁','⚂','⚃','⚄','⚅'][die]:'🎲\uFE0E'}</span> Tirar el dado`;if(m)$(el,'#st').textContent=m};
  const step=(k,from,to,cb)=>{let p=from;const dir=to>from?1:-1;const iv=setInterval(()=>{p+=dir;pos[k]=p;sfx.tick();draw();if(p===to){clearInterval(iv);cb()}},150)};
  const roll=()=>{if(done){newGame();return}if(busy)return;busy=true;die=1+Math.random()*6|0;sfx.move();const k=turn,from=pos[k];let to=from+die,back=0;if(to>100){back=to-100;to=100}
    draw(`${nm(k)} saca un ${die}`);step(k,from,to,()=>{const fin=()=>{let p=pos[k];const go=()=>{if(p===100){done=true;busy=false;draw(`¡${A.vb(nm(k),'llega','llegas')} a la meta!`);if(k===0&&vsCpu){store.set('snlwins',store.get('snlwins',0)+1);win('¡Has ganado!')}else if(vsCpu){sfx.lose();toast(`${A.gn(nm(k))}`)}else{if(np===2)A.duel(k+1);win(`¡${A.gn(nm(k))}!`)}return}
          if(LAD[p]){sfx.good();setTimeout(()=>{pos[k]=LAD[p];draw(`¡Escalera! ${A.vb(nm(k),'sube','subes')} a ${LAD[p]}`);end()},300)}else if(SNK[p]){sfx.bad();setTimeout(()=>{pos[k]=SNK[p];draw(`¡Serpiente! ${A.vb(nm(k),'baja','bajas')} a ${SNK[p]}`);end()},300)}else end()};go()};
        if(back)setTimeout(()=>step(k,100,100-back,fin),200);else fin()})};
  const end=()=>{busy=false;turn=(turn+1)%np;if(die===6&&false)turn=turn;draw(`${A.tt(nm(turn))}`);if(vsCpu&&turn>0)setTimeout(roll,700)};
  $(el,'#rl').onclick=()=>{if(vsCpu&&turn>0&&!done)return;roll()};
  $(el,'[data-seg=n]').onclick=e=>{const x=e.target.closest('button');if(!x)return;np=+x.dataset.v;store.set('snln',x.dataset.v);segOn(el,'n',x.dataset.v);newGame()};
  $(el,'[data-seg=c]').onclick=e=>{const x=e.target.closest('button');if(!x)return;vsCpu=x.dataset.v==='1';store.set('snlcpu',vsCpu);segOn(el,'c',x.dataset.v);newGame()};
  newGame()}};

/* ===== Cerdo ===== */
G.pig={name:'Cerdo',d:'Tira el dado y plántate antes de que salga un uno',p:'1–2',ac:'rose',cat:'dos',
  help:'En tu turno tira el dado tantas veces como quieras: cada tirada suma a tu turno. Si sale un 1, pierdes lo de este turno y pasa al rival. Plántate para guardar lo acumulado. Gana quien llegue antes a 100.',
  rec:()=>{const n=store.get('pigwins',0);return n?n+' ganadas':''},
  mount(el){
  let mode=store.get('pigmode','cpu'),sc,turn,acc,done,tmr,last=0;
  el.innerHTML=head('',`<span id="ch2"></span>`)+seg('mode',MODE,mode)+`<div class="pigb"><div class="pigd" id="dd"></div><div class="pigt">Este turno<b id="ac">0</b></div><div class="pigbar" id="pb"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="hd">Plantarse</button><button class="btn pri" id="rl">Tirar</button></div>`;
  const nm=p=>mode==='cpu'?(p===1?'Tú':'La máquina'):A.P(p);
  const newGame=()=>{clearTimeout(tmr);sc={1:0,2:0};turn=1;acc=0;done=false;last=0;draw(`${A.tt(nm(1),1)}`)};
  const draw=m=>{chips2(el,mode,turn,nm(1),nm(2),sc[1],sc[2],done);$(el,'#ac').textContent=acc;$(el,'#dd').innerHTML=last?`<i class="d${last}">${'<b></b>'.repeat(last)}</i>`:'<i></i>';
    $(el,'#pb').innerHTML=[1,2].map(p=>`<div><span>${nm(p)}</span><u><i style="width:${Math.min(100,sc[p])}%"></i><em style="width:${Math.min(100-Math.min(100,sc[p]),turn===p?acc:0)}%"></em></u></div>`).join('');
    const human=!(mode==='cpu'&&turn===2)&&!done;$(el,'#rl').disabled=!human&&!done;$(el,'#hd').disabled=!human||!acc;$(el,'#rl').textContent=done?'Nueva partida':'Tirar';if(m)$(el,'#st').textContent=m};
  const roll=()=>{last=1+Math.random()*6|0;const n=$(el,'#dd');sfx.move();if(last===1){acc=0;draw(`¡Un 1! ${A.vb(nm(turn),'pierde','pierdes')} el turno`);sfx.bad();n.classList.remove('shk');void n.offsetWidth;n.classList.add('shk');tmr=setTimeout(pass,1100);return false}
    acc+=last;if(sc[turn]+acc>=100){hold();return false}draw(`${A.vb(nm(turn),'lleva','llevas')} ${acc} este turno`);return true};
  const hold=()=>{sc[turn]+=acc;acc=0;sfx.good();if(sc[turn]>=100){done=true;draw(`¡${A.vb(nm(turn),'llega','llegas')} a ${sc[turn]}!`);if(mode==='cpu'&&turn===1)store.set('pigwins',store.get('pigwins',0)+1);result(mode,turn,`¡${A.gn(nm(turn))}!`,'Gana la máquina');return}tmr=setTimeout(pass,600);draw(`${nm(turn)} se planta`)};
  const pass=()=>{turn=3-turn;acc=0;draw(`${A.tt(nm(turn))}`);if(mode==='cpu'&&turn===2)tmr=setTimeout(cpu,700)};
  const cpu=()=>{if(done)return;const goal=sc[2]>=sc[1]+20?15:sc[1]>=75?30:20;if(acc>=goal||sc[2]+acc>=100){hold();return}if(roll())tmr=setTimeout(cpu,650)};
  $(el,'#rl').onclick=()=>{if(done){newGame();return}if(mode==='cpu'&&turn===2)return;roll()};$(el,'#hd').onclick=()=>{if(acc&&!(mode==='cpu'&&turn===2))hold()};
  $(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('pigmode',mode);segOn(el,'mode',mode);newGame()};
  newGame();return()=>clearTimeout(tmr)}};

/* ===== Tira y afloja ===== */
G.tug={name:'Tira y afloja',d:'Toca más rápido que tu rival para arrastrar la cuerda',p:'2',ac:'red',cat:'dos',
  help:'Cada jugador toca su mitad de la pantalla tan rápido como pueda: cada toque tira de la cuerda hacia su lado. Gana la manga quien lleve el pañuelo hasta su línea. Al mejor de tres mangas. Contra la máquina, tú juegas abajo.',
  rec:()=>{const n=store.get('tugwins',0);return n?n+' ganadas':''},
  mount(el){
  let mode=store.get('tugmode','2p'),x,st,wins,tmr,cpuT,cd,overT=0;
  el.innerHTML=seg('mode',MODE,mode)+`<div class="tug" id="tg"><div class="tgh top" data-p="2"><b id="w2">0</b><span id="n2"></span></div><div class="tgr"><div class="tgk"><i class="rope"></i><s class="ln a"></s><s class="ln b"></s><em id="kf"></em></div></div><div class="tgh bot" data-p="1"><span id="n1"></span><b id="w1">0</b></div><div class="tgc" id="cd"></div></div>`;
  const nm=p=>mode==='cpu'?(p===1?'Tú':'La máquina'):A.P(p);
  const draw=()=>{$(el,'#kf').style.top=`${50+x*40}%`;$(el,'#w1').textContent=wins[1];$(el,'#w2').textContent=wins[2];$(el,'#n1').textContent=nm(1);$(el,'#n2').textContent=nm(2)};
  const round=()=>{x=0;st='count';draw();let n=3;$(el,'#cd').textContent=n;$(el,'#cd').hidden=false;sfx.tick();clearInterval(cd);cd=setInterval(()=>{n--;if(n>0){$(el,'#cd').textContent=n;sfx.tick()}else{clearInterval(cd);$(el,'#cd').textContent='¡Ya!';sfx.good();st='play';setTimeout(()=>{if(st==='play')$(el,'#cd').hidden=true},500);if(mode==='cpu')cpuLoop()}},700)};
  const cpuLoop=()=>{clearTimeout(cpuT);if(st!=='play')return;pull(2);cpuT=setTimeout(cpuLoop,105+Math.random()*90-Math.min(40,wins[1]*12))};
  const pull=p=>{if(st!=='play')return;x+=p===1?.035:-.035;draw();if(Math.abs(x)>=1){st='end';clearTimeout(cpuT);const w=x>0?1:2;wins[w]++;draw();sfx.win();A.buzz(80);
      if(wins[w]>=2){$(el,'#cd').hidden=false;$(el,'#cd').textContent=`¡${A.gn(nm(w))}!`;if(mode==='2p')A.duel(w);if(mode==='cpu'&&w===1){store.set('tugwins',store.get('tugwins',0)+1);win('¡Has ganado!')}else if(mode==='cpu')sfx.lose();else win(`¡${A.gn(nm(w))}!`);st='over';overT=Date.now();setTimeout(()=>{if(st==='over')$(el,'#cd').innerHTML+=`<small style="display:block;font-size:1rem;margin-top:8px">Toca para la revancha</small>`},1500)}
      else{$(el,'#cd').hidden=false;$(el,'#cd').textContent=`Manga para ${nm(w)==='Tú'?'ti':nm(w)}`;tmr=setTimeout(round,1400)}}};
  const newGame=()=>{clearTimeout(tmr);clearTimeout(cpuT);clearInterval(cd);wins={1:0,2:0};round()};
  $(el,'#tg').addEventListener('pointerdown',e=>{e.preventDefault();if(st==='over'){if(Date.now()-overT>1500)newGame();return}const h=e.target.closest('.tgh');if(!h)return;const p=+h.dataset.p;if(mode==='cpu'&&p===2)return;h.classList.remove('tp');void h.offsetWidth;h.classList.add('tp');pull(p);sfx.tap()});
  $(el,'[data-seg=mode]').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.v;store.set('tugmode',mode);segOn(el,'mode',mode);newGame()};
  newGame();return()=>{clearTimeout(tmr);clearTimeout(cpuT);clearInterval(cd)}}};

/* ===== Dibuja y adivina ===== */
G.draw={name:'Dibuja y adivina',d:'Uno dibuja, el otro adivina: sin letras ni números',p:'2+',ac:'sun',cat:'dos',
  help:'Por turnos, uno mira la palabra secreta (sin que el otro la vea) y la dibuja; el otro dice en voz alta qué cree que es. Hay 60 segundos. Si lo adivina, punto para los dos jugadores de esa ronda; si no, nadie puntúa. No vale escribir letras ni números.',
  rec:()=>{const n=store.get('drawrounds',0);return n?n+' rondas':''},
  mount(el){
  const W='avión,maleta,playa,sol,luna,gato,perro,pez,pájaro,árbol,flor,casa,coche,bicicleta,barco,tren,reloj,gafas,sombrero,paraguas,montaña,río,nube,lluvia,nieve,muñeco de nieve,helado,pizza,hamburguesa,plátano,manzana,fresa,piña,uva,taza,tenedor,cuchara,llave,puerta,ventana,cama,silla,mesa,lámpara,libro,lápiz,tijeras,teléfono,ordenador,televisión,guitarra,piano,tambor,balón,portería,raqueta,corona,dragón,castillo,princesa,pirata,fantasma,robot,cohete,planeta,estrella,arcoíris,volcán,isla,faro,puente,torre,semáforo,ancla,mariposa,araña,serpiente,tortuga,caracol,elefante,jirafa,león,mono,pingüino,oso panda,conejo,vaca,cerdo,gallina,pulpo,ballena,tiburón,cangrejo,búho,abeja,hormiga,dinosaurio,caballo,camello,zapato,calcetín,camiseta,pantalón,bufanda,guante,mochila,tienda de campaña,hoguera,mapa,brújula,cámara de fotos,globo,regalo,tarta,vela,fuego,hielo,corazón,ojo,mano,pie,nariz,boca,diente,bigote,barba,peine,cepillo de dientes,ducha,bañera,espejo,escalera,martillo,sierra,tornillo,bombilla,enchufe,imán,lupa,telescopio,microscopio,reloj de arena,dado,ajedrez,cometa,columpio,tobogán,noria,payaso,mago,varita mágica,sirena,vampiro,momia,ovni,maletero,piscina,paracaídas,submarino,helicóptero,tractor,ambulancia,bombero,policía,cocinero,astronauta'.split(',');
  let sc=store.get('drawsc',[0,0]),drawer=0,word,t,tm,st='idle',ink='#1b1b1b',sz=6,strokes=[];
  el.innerHTML=head('',`<span id="ch2"></span>`)+`<div class="dw" id="dw"></div>`;
  const nm=p=>A.P(p+1);
  const chips=()=>{$(el,'#ch2').innerHTML=[0,1].map(p=>`<div class="chip${drawer===p&&st!=='idle'?' hgon':''}"><b>${sc[p]}</b><span>${nm(p)}</span></div>`).join('')};
  const idle=()=>{st='idle';chips();$(el,'#dw').innerHTML=`<div class="hgcover"><div class="hgph"><svg viewBox="0 0 24 24"><path d="M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3"/></svg></div><b>Dibuja ${nm(drawer)}</b><p>${nm(1-drawer)}: no mires la pantalla hasta que empiece el dibujo</p><button class="btn pri" id="see">Ver la palabra</button></div>`;
    $(el,'#see').onclick=()=>{word=W[Math.random()*W.length|0];st='word';$(el,'#dw').innerHTML=`<div class="hgcover"><p>Tu palabra es</p><b class="dwword">${word}</b><button class="btn pri" id="go">Empezar a dibujar (60 s)</button><button class="btn" id="ot">Otra palabra</button></div>`;
      $(el,'#ot').onclick=()=>{word=W[Math.random()*W.length|0];$(el,'.dwword').textContent=word;sfx.tap()};$(el,'#go').onclick=start;sfx.pop()}};
  const start=()=>{st='draw';t=60;strokes=[];chips();
    $(el,'#dw').innerHTML=`<div class="dwtop"><b id="tt">60</b><span>Dibuja: no vale escribir</span></div><canvas class="dwc" id="cv"></canvas><div class="dwtools">${['#1b1b1b','#ff3b30','#2f7bff','#22b45a','#ffb21f','#a56bff','#8a5a3c','#ffffff'].map(c=>`<button data-c="${c}" style="--c:${c}" class="${c===ink?'on':''}"></button>`).join('')}<button data-s="1" class="sz">${sz>8?'Fino':'Grueso'}</button><button data-u="1" class="sz">Deshacer</button></div><div class="bar"><button class="btn" id="no">No lo ha adivinado</button><button class="btn pri" id="ok">¡Adivinado!</button></div>`;
    const cv=$(el,'#cv'),ctx=cv.getContext('2d');const fit=()=>{const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;cv.width=r.width*d;cv.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);redraw()};
    const redraw=()=>{const r=cv.getBoundingClientRect();ctx.fillStyle='#fff';ctx.fillRect(0,0,r.width,r.height);ctx.lineCap='round';ctx.lineJoin='round';strokes.forEach(s=>{ctx.strokeStyle=s.c;ctx.lineWidth=s.w;ctx.beginPath();s.p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(s.p.length===1)ctx.lineTo(s.p[0][0]+.1,s.p[0][1]);ctx.stroke()})};
    requestAnimationFrame(fit);let cur=null;const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
    cv.addEventListener('pointerdown',e=>{e.preventDefault();cur={c:ink,w:ink==='#ffffff'?sz*3:sz,p:[pt(e)]};strokes.push(cur);redraw();try{cv.setPointerCapture(e.pointerId)}catch(_){}});
    cv.addEventListener('pointermove',e=>{if(!cur)return;cur.p.push(pt(e));const n=cur.p.length;ctx.strokeStyle=cur.c;ctx.lineWidth=cur.w;ctx.beginPath();ctx.moveTo(...cur.p[n-2]);ctx.lineTo(...cur.p[n-1]);ctx.stroke()});
    const up=()=>cur=null;cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
    $(el,'.dwtools').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c){ink=b.dataset.c;$(el,'.dwtools').querySelectorAll('[data-c]').forEach(x=>x.classList.toggle('on',x===b))}if(b.dataset.s){sz=sz>8?6:14;b.textContent=sz>8?'Fino':'Grueso'}if(b.dataset.u){strokes.pop();redraw()}sfx.tap()};
    clearInterval(tm);tm=setInterval(()=>{t--;const n=$(el,'#tt');if(n){n.textContent=t;n.classList.toggle('low',t<=10)}if(t<=10&&t>0)sfx.tick();if(t<=0)finish(false)},1000);
    $(el,'#ok').onclick=()=>finish(true);$(el,'#no').onclick=()=>finish(false)};
  const finish=ok=>{clearInterval(tm);if(st!=='draw')return;st='res';store.set('drawrounds',store.get('drawrounds',0)+1);if(ok){sc[0]++;sc[1]++;store.set('drawsc',sc);win(`¡Adivinado! Era «${word}»`)}else{sfx.lose();toast(`Era «${word}»`)}
    drawer=1-drawer;setTimeout(idle,900)};
  idle();return()=>clearInterval(tm)}};

/* ===== Palillos ===== */
G.nim={name:'Palillos',d:'Quita palillos por turnos: el que coge el último pierde',p:'1–2',ac:'sky',cat:'estrategia',
  help:'Hay cuatro filas de palillos. En tu turno quitas tantos como quieras, pero solo de una fila: toca el palillo desde el que quieres quitar y se quitan ese y los que tiene a la derecha. Quien se lleva el último palillo, pierde. Hay una estrategia ganadora… a ver si la descubres.',
  rec:()=>{const n=store.get('nimwins',0);return n?n+' ganadas':''},
  mount(el){
  let mode=store.get('nimmode','cpu'),R,turn,done,tmr;
  el.innerHTML=head('',`<span id="ch2"></span>`)+seg('mode',MODE,mode)+`<div class="shell"><div class="nim" id="nb"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const nm=p=>mode==='cpu'?(p===1?'Tú':'La máquina'):A.P(p);
  const newGame=()=>{clearTimeout(tmr);R=[1,3,5,7];turn=1;done=false;draw(`${A.tt(nm(1),1)}`)};
  const draw=m=>{$(el,'#nb').innerHTML=R.map((n,r)=>`<div class="nr">${Array.from({length:n},(_,k)=>`<button data-r="${r}" data-k="${k}"><i></i></button>`).join('')}</div>`).join('');chips2(el,mode,turn,nm(1),nm(2),'','',done);if(m)$(el,'#st').textContent=m};
  const take=(r,n)=>{R[r]-=n;sfx.pop();if(R.every(x=>!x)){done=true;const w=3-turn;draw(`${A.vb(nm(turn),'se lleva','te llevas')} el último: ${nm(w)==='Tú'?'ganas tú':'gana '+nm(w)}`);if(mode==='cpu'&&w===1)store.set('nimwins',store.get('nimwins',0)+1);result(mode,w,`¡${A.gn(nm(w))}!`,'Gana la máquina');return}turn=3-turn;draw(`${A.tt(nm(turn))}`);if(mode==='cpu'&&turn===2)tmr=setTimeout(cpu,700)};
  const cpu=()=>{const big=R.filter(x=>x>1).length;let mv=null;
    if(big<=1){/* final de partida: dejar un número impar de filas con un palillo */const ones=R.filter(x=>x===1).length;const bi=R.findIndex(x=>x>1);if(bi>=0)mv=[bi,R[bi]-(ones%2?0:1)];}
    else{const x=R.reduce((a,b)=>a^b,0);if(x){for(let r=0;r<4;r++){const t=R[r]^x;if(t<R[r]){mv=[r,R[r]-t];break}}}}
    if(!mv||mv[1]<=0||Math.random()<.12){const rs=R.map((n,r)=>n?r:-1).filter(r=>r>=0);const r=rs[Math.random()*rs.length|0];mv=[r,1+Math.random()*R[r]|0]}
    const rows=$(el,'#nb').children[mv[0]];[...rows.children].slice(R[mv[0]]-mv[1]).forEach(b=>b.classList.add('go'));setTimeout(()=>take(mv[0],mv[1]),350)};
  $(el,'#nb').onclick=e=>{const b=e.target.closest('button');if(!b||done||(mode==='cpu'&&turn===2))return;const r=+b.dataset.r,k=+b.dataset.k;take(r,R[r]-k)};
  $(el,'#nw').onclick=()=>{sfx.pop();newGame()};$(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('nimmode',mode);segOn(el,'mode',mode);newGame()};
  newGame();return()=>clearTimeout(tmr)}};
})();
