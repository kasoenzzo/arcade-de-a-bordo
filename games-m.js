/* Solitarios de mesa: Klondike, celdas libres y araña */
(()=>{
const A=ARC,{store,shuf,$,fmt,seg,segOn,chip,head,sfx,win,toast,record,G}=A,{SU,red,cd,mesa,room,gaps,cascade}=A.naipe,mmss=A.mmss;
const top=p=>p[p.length-1],loc=l=>{const[t,i,j]=l.split(',');return{t,i:+i,j:+j}};
const bar='<div class="status" id="st" aria-live="polite"></div><div class="bar tight"><button class="btn" id="un">Deshacer</button><button class="btn" id="hn">Pista</button><button class="btn act" id="au" hidden>Terminar</button><button class="btn pri" id="nw">Nueva partida</button></div>';
/* reloj de partida que se detiene con la pausa */
const clock=(el,get)=>setInterval(()=>{const s=get();if(!s||!s.moves||s.won)return;s.t=(s.t||0)+1;const e=$(el,'#tm');if(e)e.textContent=mmss(s.t)},1000);

/* ---- repartos con solución comprobada: números de reparto que el buscador sabe terminar ---- */
const azar=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const baraja=(n,seed)=>{const a=[...Array(n).keys()],r=azar(seed);for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/*SEMILLAS*/const SEM={k1:'1 1 2 3 1 3 1 4 2 1 1 1 1 1 2 2 1 3 1 1 1 1 1 1 2 1 2 1 1 3 3 3 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 1 1 1 1 1 2 1 2 1 2 1 2 1 1 1 1 1 1 1 2 1 2 1 1 2 1 1 4 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 1 1 3 1 1 1 1 3 1 2 2 1 1 1 1 3 1 2 1 1 1 1 1 2 1 1 2 1 1 1 1 1 1 1 1 2 1 1 1 1 2 2 1 2 1 1 1 1 1 1 1 1 1 1 1 2 1 1 1 2 1 2 2 1 1 1 1 1 1 1 1 1 2 1 1 1 1 1 1 1 1 1 1 3 2 1 1 1 1 1 3 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 1 1 1 1 1 3 1 2 1 1 1 1 1 1 1 1 1 2 5 1 1 1 1 1 1 1 1 3 1 1 1 2 1 1 2 1 2 1 2 1 1 1 1 1 1 1 3 1 1 1 1 2 1 1 1 1 1 2 1 1 1 2 1 1 2 1 1 1 2 1 1 2 1 2 1 2 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 1 2 2 1 1 1 1 1 1 1 1 1 1 2 1 1 1 2 1 1 1 2 1 1 1 1 1 1 1 1 1 3 1 2 1 2 1 1 1 1 1 2 5 1 2 1 1 1 1 1 1 1 1 2 1 1 1 2 1 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 5 1 2 1 1 1 1 1 1 1 1 1 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 1 1 1 1 1 1 1 2 1 1 1 1 1 1 1 1 1 3 1 1 1 1 1 1 1 1 1 1 1 1 1 1 3 1 2 3 2 1 1 1 1 1 1 2 1 1 1 2 1 2 1 1 1 3 1 1 1 1 1 1 1 1 2 1 1 1 1 1 1 1 2 1 4 1 1 4 1 1 1 2 1 1 1 1 1 1 1 1 1 1 1 1 3 2 1 1 1 2 2 2 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1',k3:'1 1 2 3 4 5 2 1 1 1 1 1 1 3 2 2 1 1 2 1 1 2 1 2 2 3 3 4 1 1 1 1 1 1 1 1 1 1 1 1 3 2 1 1 1 1 1 1 1 1 1 1 1 3 1 1 1 1 1 1 1 2 1 2 1 1 2 1 2 4 1 1 1 1 1 1 2 1 2 1 1 1 1 1 1 1 1 3 2 3 1 1 1 1 3 1 2 2 1 1 1 1 3 1 1 1 2 1 1 1 2 1 1 2 1 1 2 1 1 4 1 1 1 1 2 2 1 3 1 1 1 1 1 1 1 2 1 2 1 2 3 1 1 2 1 1 1 1 1 1 1 1 1 3 1 1 1 1 1 1 1 1 3 1 2 2 1 1 1 1 2 1 1 1 1 1 1 1 1 1 2 1 4 1 1 1 1 1 1 2 1 1 1 1 1 1 1 1 1 1 1 1 2 4 1 1 2 1 2 1 1 4 1 1 3 1 2 1 2 1 3 1 1 1 1 2 3 1 1 1 1 2 1 1 1 1 1 2 1 1 1 3 1 3 1 1 1 1 1 1 2 1 1 1 1 1 1 2 1 1 1 1 2 1 1 2 1 1 1 1 3 2 2 2 1 1 1 1 1 1 1 2 1 2 1 1 1 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 3 1 2 3 1 1 1 1 1 1 1 2 3 1 3 1 1 1 1 1 1 1 1 1 1 1 1 2 1 2 1 2 1 1 1 1 1 1 1 1 1 1 1 2 1 2 1 2 1 2 3 1 1 2 1 1 3 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 2 1 2 1 1 1 1 2 1 1 2 1 1 1 3 1 1 1 4 1 1 1 1 2 1 2 1 1 1 1 2 1 1 2 2 1 2 1 1 1 1 2 2 1 1 1 1 1 1 2 1 1 1 1 2 1 1 1 1 1 1 1 1 2 1 2 1 1 1 1 2 1 1 3 1 1 3 1 1 1 1 2 1 2 1 1 1 1 1 2 1 3 1 2 1 1 1 2 2 2 2 1 1 3 2 1 1 1 2 1 1 1 1 1 1 1 1 2 1 1 2 1 1 1 2 1 2 1 1 1 1 1 1 1 1 1 1 1',s1:'1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 1 1 1 1 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1',s2:'1 2 1 1 1 3 1 2 2 2 2 7 6 4 4 1 6 1 2 3 c 1 1 2 1 2 4 3 3 3 1 1 4 1 1 1 4 2 2 1 2 2 1 1 6 3 2 1 2 1 1 2 1 3 1 3 3 1 1 1 3 6 2 1 1 2 1 2 3 1 3 2 4 2 4 1 3 1 1 1 2 2 3 1 4 3 5 1 2 1 2 7 1',s4:'d 2 4 6 1 6 7 1 4 3 5 1 4 1 2 5 3 1 5 f 8 7 9 1 3 d 1 2 a 4 7 b 1 4 7 b 1 7 7 1 5 2 2 1 8 9 3 7 1 4 1 5 2 e 1 3 6 7 1 8 1 3 4 7 2 2 2 7 5',fc:'1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1'};/*FIN*/
const lista=k=>{const L=[];let n=0;for(const x of(SEM[k]||'').split(' ')){if(!x)continue;n+=parseInt(x,36);L.push(n)}return L};
const semilla=k=>{const L=lista(k);return L.length?L[Math.random()*L.length|0]:1+(Math.random()*1e9|0)};
/* el mismo reparto con los palos cambiados sigue teniendo solución; con color, rojos y negros van juntos */
const palos=col=>{if(!col)return shuf([0,1,2,3]);const n=shuf([0,3]),q=shuf([1,2]);return Math.random()<.5?[n[0],q[0],q[1],n[1]]:[q[0],n[0],n[1],q[1]]};

/* ---- pistas: el buscador de soluciones corre aparte para no parar la partida ---- */
let wk=null,mal=false,nid=0,Z=null;const espera=new Map();
const busca=(j,e,ms)=>new Promise(res=>{const id=++nid,local=()=>setTimeout(()=>{Z=Z||SOLITA();res(Z.resuelve(j,e,Math.min(ms,450)))},30);
  if(!wk&&!mal)try{wk=new Worker(URL.createObjectURL(new Blob([`const Z=(${SOLITA.toString()})();onmessage=e=>{const d=e.data;postMessage({id:d.id,r:Z.resuelve(d.j,d.e,d.ms)})}`],{type:'text/javascript'})));
    wk.onmessage=e=>{const f=espera.get(e.data.id);espera.delete(e.data.id);f&&f(e.data.r)};wk.onerror=()=>{mal=true;wk=null;const L=[...espera.values()];espera.clear();L.forEach(f=>f(null))}}catch(e){mal=true;wk=null}
  if(!wk){local();return}espera.set(id,r=>r?res(r):local());wk.postMessage({id,j,e,ms})});
const letra=c=>String.fromCharCode(48+c.s*13+c.r-1);
/* guía: calcula un plan hasta el final y lo sigue mientras la partida no se salga de él.
   o: {j juego, enc() posición, id(e) clave, extra(e,m,pon) pasos intermedios, marca(m) sitios que iluminar, nada() cuando no hay nada que proponer} */
const guia=(el,o)=>{const P=new Map();let turno=0,vivo=true;const b=$(el,'#hn'),st=t=>{$(el,'#st').textContent=t};
  const pinta=m=>{const L=o.marca(m);if(L){o.M().hint(L);sfx.pop()}};
  return{fin:()=>{vivo=false;turno++},pide:async()=>{const e=o.enc(),k=o.id(e);if(P.has(k)){pinta(P.get(k));return}if(b.classList.contains('busca'))return;const n=++turno;b.classList.add('busca');const t=setTimeout(()=>{if(n===turno&&vivo)st('Buscando una salida…')},180),prev=$(el,'#st').textContent;
    const r=await busca(o.j,e,o.ms||2500);clearTimeout(t);if(!vivo)return;b.classList.remove('busca');if(n!==turno)return;if(o.id(o.enc())!==k){o.pinta();return}st(prev);
    P.clear();const pon=(e2,m)=>{const q=o.id(e2);if(!P.has(q))P.set(q,m)};for(const[e2,m]of r.pasos){pon(e2,m);o.extra&&o.extra(e2,m,pon)}
    const m=P.get(k);if(m){pinta(m);if(!r.ok)st(r.completo?'Por aquí ya no sale: conviene deshacer':'No le veo final seguro; esto es lo mejor que encuentro')}else o.nada(r.completo)}}};

/* ===== Solitario ===== */
G.sol={name:'Solitario',d:'El clásico: arrastra las cartas o tócalas para moverlas',p:'1',ac:'jade',cat:'cartas',
  help:'Arrastra una carta a su sitio o tócala y se moverá sola al mejor lugar. Toca el mazo para robar. Las columnas bajan alternando rojo y negro; las cuatro pilas de arriba suben de As a Rey por palo. Todos los repartos tienen solución: si te atascas, la pista busca el camino hasta el final. Puedes deshacer todo lo que quieras.',
  rec:()=>{const n=store.get('solwins',0);return n?n+' ganadas':''},
  mount(el){
  let s,hist=[],drawN=store.get('soldraw',1),auto,wt=0,deals=false,stopC=null;
  el.innerHTML=head('',chip('mv','Movimientos',0)+chip('tm','Tiempo','0:00')+chip('wn','Ganadas',store.get('solwins',0)))+seg('dr',[['1','Robar 1'],['3','Robar 3']],String(drawN))+
    `<div class="felt" id="fe"><div class="srow" id="tr"></div><div class="tabl" id="tb"></div></div>${bar}`;
  const fe=$(el,'#fe'),tb=$(el,'#tb');
  const save=()=>store.set('sv_sol',s&&!s.won?{s}:null);
  const deal=()=>{clearInterval(auto);clearTimeout(wt);stopC&&stopC();const pl=palos(true),d=baraja(52,semilla('k'+drawN)).map(i=>({s:pl[i/13|0],r:i%13+1,u:false}));s={stock:[],waste:[],fd:[[],[],[],[]],tb:[[],[],[],[],[],[],[]],moves:0,t:0,won:false};
    for(let i=0;i<7;i++)for(let j=0;j<=i;j++){const c=d.pop();c.u=j===i;s.tb[i].push(c)}s.stock=d;hist=[];deals=true;draw();$(el,'#tm').textContent='0:00'};
  const snap=()=>{hist.push(JSON.stringify(s));if(hist.length>300)hist.shift()};
  const turnUp=()=>s.tb.forEach(c=>{if(c.length&&!top(c).u){top(c).u=true;top(c).t=1}});
  const canF=(c,f)=>f===c.s&&s.fd[f].length===c.r-1;
  const canT=(c,k)=>{const p=s.tb[k];if(!p.length)return c.r===13;return top(p).u&&red(top(p))!==red(c)&&top(p).r===c.r+1};
  const cardsOf=q=>q.t==='w'?s.waste.slice(-1):q.t==='f'?s.fd[q.i].slice(-1):q.t==='t'&&s.tb[q.i][q.j]&&s.tb[q.i][q.j].u?s.tb[q.i].slice(q.j):[];
  const legal=(q,d)=>{const L=cardsOf(q);if(!L.length||d.t===q.t&&d.i===q.i)return false;return d.t==='f'?L.length===1&&q.t!=='f'&&canF(L[0],d.i):d.t==='t'&&canT(L[0],d.i)};
  const go=(q,d)=>{const L=cardsOf(q);snap();if(q.t==='w')s.waste.pop();else if(q.t==='f')s.fd[q.i].pop();else s.tb[q.i].splice(q.j);(d.t==='f'?s.fd[d.i]:s.tb[d.i]).push(...L);turnUp();s.moves++;d.t==='f'?sfx.pop():sfx.move();done();return true};
  const done=()=>{if(s.won||!s.fd.every(p=>p.length===13))return;s.won=true;clearInterval(auto);store.set('solwins',store.get('solwins',0)+1);const nr=record('solbest',s.t,true);save();sfx.win();wt=setTimeout(()=>{stopC=cascade(fe,[...fe.querySelectorAll('.pile.fd')]);wt=setTimeout(()=>{if(stopC)setTimeout(stopC,1500);win(nr?`¡Récord: ${mmss(s.t)}!`:'¡Solitario completado!')},A.calm()?200:2600)},350)};
  const best=q=>{for(let f=0;f<4;f++)if(legal(q,{t:'f',i:f}))return{t:'f',i:f};for(let k=0;k<7;k++)if(s.tb[k].length&&legal(q,{t:'t',i:k}))return{t:'t',i:k};if(!(q.t==='t'&&q.j===0))for(let k=0;k<7;k++)if(!s.tb[k].length&&legal(q,{t:'t',i:k}))return{t:'t',i:k};return null};
  const stockTap=()=>{if(!s.stock.length&&!s.waste.length)return false;snap();if(s.stock.length){for(let k=0;k<drawN&&s.stock.length;k++){const c=s.stock.pop();c.u=true;s.waste.push(c)}sfx.tap()}else{s.stock=s.waste.reverse().map(c=>({...c,u:false}));s.waste=[];sfx.move()}s.moves++;return true};
  /* con todas las cartas a la vista la partida está ganada: se puede terminar sola */
  const canAuto=()=>!s.won&&s.tb.every(c=>c.every(x=>x.u))&&s.fd.some(p=>p.length<13);
  const autoRun=()=>{clearInterval(auto);snap();$(el,'#au').hidden=true;let idle=0;auto=setInterval(()=>{let hit=false;for(let k=0;k<8&&!hit;k++){const p=k<7?s.tb[k]:s.waste;if(!p.length)continue;const f=[0,1,2,3].find(f=>canF(top(p),f));if(f!=null){s.fd[f].push(p.pop());hit=true;s.moves++;sfx.pop()}}
      if(!hit){if(s.stock.length){const c=s.stock.pop();c.u=true;s.waste.push(c)}else if(s.waste.length&&idle++<60){s.stock=s.waste.reverse().map(c=>({...c,u:false}));s.waste=[]}else{clearInterval(auto);M.paint();return}}else idle=0;done();M.paint(110)},85)};
  const col=k=>s.tb[k].length?`t,${k},${s.tb[k].length-1}`:`t,${k}`;
  const gu=guia(el,{j:'kl',M:()=>M,pinta:()=>draw(),id:e=>e.t.join('|')+'/'+e.d.join('')+'/'+e.f.join()+'/'+e.w,
    enc:()=>({t:s.tb.map(p=>p.map(letra).join('')),d:s.tb.map(p=>p.filter(c=>!c.u).length),f:s.fd.map(p=>p.length),a:s.waste.map(letra).join('')+s.stock.slice().reverse().map(letra).join(''),w:s.waste.length,k:drawN}),
    /* antes de usar una carta del mazo puede haber que robar varias veces */
    extra:(e,m,pon)=>{if(m[0]!=='w')return;let w=e.w;for(let n=m[5];n>0;n--){w=w>=e.a.length?0:Math.min(e.a.length,w+e.k);pon({...e,w},[m[0],m[1],m[2],m[3],m[4],n-1])}},
    marca:m=>m[0]==='w'&&m[5]>0?['s']:[m[0]==='w'?'w':m[0]==='f'?'f,'+m[1]:`t,${m[1]},${m[2]}`,m[3]==='f'?'f,'+m[4]:col(m[4])],
    nada:()=>{if(s.stock.length||s.waste.length>1){M.hint(['s']);sfx.pop()}else{toast('No veo más jugadas. Prueba a deshacer');sfx.bad()}}}),hint=gu.pide;
  const draw=()=>{save();const g=4,W=fe.clientWidth-12,cw=Math.floor((W-6*g)/7),ch=cw*1.4;if(cw<20)return;fe.style.setProperty('--cw',cw+'px');fe.style.setProperty('--g',g+'px');
    const wv=s.waste.slice(-3);
    $(el,'#tr').innerHTML=`<div class="pile st" data-loc="s">${s.stock.length?`<div class="cd dn" data-loc="s" data-k="mz"></div><b class="ct">${s.stock.length}</b>`:'<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5"/></svg>'}</div>
      <div class="pile" style="overflow:visible;grid-column:span 2;aspect-ratio:auto;box-shadow:none">${wv.map((c,i)=>cd(c,i===wv.length-1?'w':'','width:'+cw+'px;top:0;left:'+i*cw*.36+'px;z-index:'+i)).join('')}</div>`+
      s.fd.map((p,i)=>`<div class="pile fd" data-s="${SU[i]}" data-loc="f,${i}">${p.length>1?cd(p[p.length-2],'','top:0'):''}${p.length?cd(top(p),'f,'+i,'top:0'):''}</div>`).join('');
    const free=room(fe,tb);let maxH=ch,cols='',n=0;
    s.tb.forEach((p,i)=>{let y=0;const[dn,up]=gaps(p,ch,free);cols+=`<div class="pile col" data-z="t,${i}" ${p.length?'':`data-loc="t,${i}"`} style="left:${i*(cw+g)}px;width:${cw}px;box-shadow:${p.length?'none':''}">${p.map((c,j)=>{const h=cd(c,c.u?`t,${i},${j}`:'',`top:${y}px;z-index:${j};--d:${n++}`);maxH=Math.max(maxH,y+ch);y+=c.u?up:dn;return h}).join('')}</div>`});
    tb.style.height=maxH+'px';tb.innerHTML=cols;if(deals){deals=false;tb.classList.remove('dealing');void tb.offsetWidth;tb.classList.add('dealing');setTimeout(()=>tb.classList.remove('dealing'),1100)}
    $(el,'#mv').textContent=s.moves;$(el,'#un').disabled=!hist.length||s.won;$(el,'#hn').disabled=s.won;const ca=canAuto();$(el,'#au').hidden=!ca;$(el,'#hn').hidden=ca;$(el,'#wn').textContent=store.get('solwins',0);
    $(el,'#st').textContent=s.won?`¡Ganada en ${s.moves} movimientos!`:ca?'Todas a la vista: ya está ganada':'Arrastra una carta o tócala'};
  const M=mesa(fe,{draw,can:l=>!s.won&&cardsOf(loc(l)).length>0,tap:l=>{if(s.won)return null;if(l==='s')return stockTap();const q=loc(l);if(q.t==='t'&&isNaN(q.j)||!cardsOf(q).length)return null;const d=best(q);return d?go(q,d):false},
    drop:(a,b)=>{const q=loc(a);let d=loc(b);if(d.t==='f'&&cardsOf(q).length)d={t:'f',i:cardsOf(q)[0].s};if(d.t!=='t'&&d.t!=='f'||!legal(q,d))return false;return go(q,d)}});
  $(el,'#un').onclick=()=>{if(!hist.length)return;clearInterval(auto);const t=s.t;s=JSON.parse(hist.pop());s.t=t;sfx.tap();M.paint()};
  $(el,'#hn').onclick=hint;$(el,'#au').onclick=autoRun;$(el,'#nw').onclick=()=>{sfx.move();deal()};
  $(el,'[data-seg=dr]').onclick=e=>{const b=e.target.closest('button');if(!b)return;drawN=+b.dataset.v;store.set('soldraw',drawN);segOn(el,'dr',b.dataset.v);deal()};
  const tk=clock(el,()=>s),v=store.get('sv_sol',null);if(v&&v.s&&!v.s.won&&v.s.tb){s=v.s;/* cada pila, en el hueco de su palo */const F=[[],[],[],[]];s.fd.forEach(p=>{if(p.length)F[p[0].s]=p});s.fd=F;if(!s.t)s.t=Math.round((v.el||0)/1000);draw();$(el,'#tm').textContent=mmss(s.t)}else deal();
  return()=>{gu.fin();clearInterval(tk);clearInterval(auto);clearTimeout(wt);stopC&&stopC();M.stop();save()}}};

/* ===== Celdas libres ===== */
G.free={name:'Celdas libres',d:'Solitario de pura lógica: casi siempre se puede ganar',p:'1',ac:'jade',cat:'cartas',
  help:'Todas las cartas están a la vista. Arrastra una carta o tócala: irá a su pila, a una columna (alternando colores) o a una de las cuatro celdas libres. Puedes mover escaleras enteras si tienes suficientes huecos. Las cartas que ya no hacen falta suben solas. Todos los repartos tienen solución, y la pista sabe encontrarla.',
  rec:()=>{const n=store.get('fcwins',0);return n?n+' ganadas':''},
  mount(el){
  let s,hist=[],wt=0,deals=false,stopC=null;
  el.innerHTML=head('',chip('mv','Movimientos',0)+chip('tm','Tiempo','0:00')+chip('wn','Ganadas',store.get('fcwins',0)))+`<div class="felt" id="fe"><div class="srow fc" id="tr"></div><div class="tabl" id="tb"></div></div>${bar}`;
  const fe=$(el,'#fe'),tb=$(el,'#tb'),save=()=>store.set('sv_free',s&&!s.won?{s}:null);
  const deal=()=>{clearTimeout(wt);stopC&&stopC();const pl=palos(true),d=baraja(52,semilla('fc')).map(i=>({s:pl[i/13|0],r:i%13+1}));s={cells:[null,null,null,null],fd:[[],[],[],[]],tb:[[],[],[],[],[],[],[],[]],moves:0,t:0,won:false};d.forEach((c,i)=>s.tb[i%8].push(c));hist=[];deals=true;draw();$(el,'#tm').textContent='0:00'};
  const canF=(c,f)=>{const p=s.fd[f];return f===c.s&&(p.length?top(p).r===c.r-1:c.r===1)};
  const onT=(c,k)=>{const p=s.tb[k];return !p.length||red(top(p))!==red(c)&&top(p).r===c.r+1};
  const seqOK=(p,j)=>{for(let k=j;k<p.length-1;k++)if(red(p[k])===red(p[k+1])||p[k].r!==p[k+1].r+1)return false;return true};
  const cap=toE=>{const f=s.cells.filter(x=>!x).length,e=s.tb.filter(p=>!p.length).length-(toE?1:0);return(f+1)*Math.pow(2,Math.max(0,e))};
  const cardsOf=q=>q.t==='c'?(s.cells[q.i]?[s.cells[q.i]]:[]):q.t==='t'&&s.tb[q.i][q.j]&&seqOK(s.tb[q.i],q.j)?s.tb[q.i].slice(q.j):[];
  const legal=(q,d)=>{const L=cardsOf(q);if(!L.length||q.t===d.t&&q.i===d.i)return false;if(d.t==='f')return L.length===1&&canF(L[0],d.i);if(d.t==='c')return L.length===1&&!s.cells[d.i];return d.t==='t'&&onT(L[0],d.i)&&L.length<=cap(!s.tb[d.i].length)};
  const autoF=()=>{let m=true;while(m){m=false;const lr=Math.min(s.fd[1].length,s.fd[2].length),lb=Math.min(s.fd[0].length,s.fd[3].length),safe=c=>c.r<=2||(red(c)?lb>=c.r-1:lr>=c.r-1);
      for(let k=0;k<12;k++){const c=k<8?top(s.tb[k]):s.cells[k-8];if(!c||!canF(c,c.s)||!safe(c))continue;s.fd[c.s].push(c);if(k<8)s.tb[k].pop();else s.cells[k-8]=null;m=true}}};
  const go=(q,d)=>{hist.push(JSON.stringify(s));if(hist.length>300)hist.shift();const L=cardsOf(q);if(q.t==='c')s.cells[q.i]=null;else s.tb[q.i].splice(q.j);if(d.t==='f')s.fd[d.i].push(L[0]);else if(d.t==='c')s.cells[d.i]=L[0];else s.tb[d.i].push(...L);d.t==='f'?sfx.pop():sfx.move();s.moves++;autoF();
    if(s.fd.every(p=>p.length===13)&&!s.won){s.won=true;store.set('fcwins',store.get('fcwins',0)+1);const nr=record('fcbest',s.t,true);save();sfx.win();wt=setTimeout(()=>{stopC=cascade(fe,[...fe.querySelectorAll('.pile.fd')]);wt=setTimeout(()=>{setTimeout(()=>stopC&&stopC(),1500);win(nr?`¡Récord: ${mmss(s.t)}!`:'¡Celdas libres resuelto!')},A.calm()?200:2600)},350)}return true};
  const best=q=>{const c=cardsOf(q)[0];if(!c)return null;const O=[{t:'f',i:c.s}];for(let k=0;k<8;k++)if(s.tb[k].length)O.push({t:'t',i:k});if(!(q.t==='t'&&q.j===0))for(let k=0;k<8;k++)if(!s.tb[k].length)O.push({t:'t',i:k});if(q.t==='t')for(let k=0;k<4;k++)O.push({t:'c',i:k});return O.find(d=>legal(q,d))||null};
  const gu=guia(el,{j:'fc',M:()=>M,pinta:()=>draw(),id:e=>e.t.join('|')+'#'+[...e.c].sort().join(''),enc:()=>({t:s.tb.map(p=>p.map(letra).join('')),c:s.cells.filter(Boolean).map(letra).join(''),f:s.fd.map(p=>p.length)}),
    marca:m=>[m[0]==='c'?'c,'+s.cells.findIndex(c=>c&&letra(c)===m[1]):`t,${m[1]},${m[2]}`,m[3]==='f'?'f,'+m[4]:m[3]==='c'?'c,'+s.cells.indexOf(null):s.tb[m[4]].length?`t,${m[4]},${s.tb[m[4]].length-1}`:`t,${m[4]}`],
    nada:()=>{toast('No veo una jugada clara. Prueba a deshacer');sfx.bad()}}),hint=gu.pide;
  const draw=()=>{save();const g=4,Wd=fe.clientWidth-12,cw=Math.floor((Wd-7*g)/8),ch=cw*1.4;if(cw<20)return;fe.style.setProperty('--cw',cw+'px');fe.style.setProperty('--g',g+'px');
    $(el,'#tr').innerHTML=s.cells.map((c,i)=>`<div class="pile cel" data-loc="c,${i}">${c?cd(c,'c,'+i,'top:0'):''}</div>`).join('')+s.fd.map((p,i)=>`<div class="pile fd" data-s="${SU[i]}" data-loc="f,${i}">${p.length>1?cd(p[p.length-2],'','top:0'):''}${p.length?cd(top(p),'','top:0'):''}</div>`).join('');
    const free=room(fe,tb);let maxH=ch,cols='',n=0;s.tb.forEach((p,i)=>{const[,up]=gaps(p,ch,free);cols+=`<div class="pile col" data-z="t,${i}" ${p.length?'':`data-loc="t,${i}"`} style="left:${i*(cw+g)}px;width:${cw}px;box-shadow:${p.length?'none':''}">${p.map((c,j)=>cd(c,`t,${i},${j}`,`top:${j*up}px;z-index:${j};--d:${n++*.6}`)).join('')}</div>`;maxH=Math.max(maxH,(p.length-1)*up+ch)});
    tb.style.height=maxH+'px';tb.innerHTML=cols;if(deals){deals=false;tb.classList.remove('dealing');void tb.offsetWidth;tb.classList.add('dealing');setTimeout(()=>tb.classList.remove('dealing'),1200)}
    $(el,'#mv').textContent=s.moves;$(el,'#wn').textContent=store.get('fcwins',0);$(el,'#un').disabled=!hist.length||s.won;$(el,'#hn').disabled=s.won;const f=s.cells.filter(x=>!x).length;$(el,'#st').textContent=s.won?`¡Ganada en ${s.moves} movimientos!`:f===4?'Arrastra una carta o tócala':f?`${f} ${f===1?'celda libre':'celdas libres'}`:'Sin celdas libres: cuidado'};
  const M=mesa(fe,{draw,can:l=>!s.won&&cardsOf(loc(l)).length>0,tap:l=>{if(s.won)return null;const q=loc(l);if(q.t==='f'||q.t==='t'&&isNaN(q.j)||q.t==='c'&&!s.cells[q.i])return null;const d=best(q);return d?go(q,d):false},
    drop:(a,b)=>{const q=loc(a);let d=loc(b);if(d.t==='f')d={t:'f',i:cardsOf(q)[0].s};return legal(q,d)?go(q,d):false}});
  $(el,'#un').onclick=()=>{if(!hist.length)return;const t=s.t;s=JSON.parse(hist.pop());s.t=t;sfx.tap();M.paint()};$(el,'#hn').onclick=hint;$(el,'#nw').onclick=()=>{sfx.move();deal()};
  const tk=clock(el,()=>s),v=store.get('sv_free',null);
  /* las partidas guardadas de versiones anteriores tenían las pilas por orden de llegada: se colocan por palo */
  if(v&&v.s&&!v.s.won&&v.s.tb){s=v.s;const F=[[],[],[],[]];s.fd.forEach(p=>{if(p.length)F[p[0].s]=p});s.fd=F;s.t=s.t||0;draw();$(el,'#tm').textContent=mmss(s.t)}else deal();
  return()=>{gu.fin();clearInterval(tk);clearTimeout(wt);stopC&&stopC();M.stop();save()}}};

/* ===== Araña ===== */
G.spider={name:'Araña',d:'Ordena escaleras de Rey a As del mismo palo',p:'1',ac:'lilac',cat:'cartas',
  help:'Arrastra o toca una carta para ponerla sobre otra de valor superior. Solo se mueven juntas las escaleras del mismo palo. Completa una de Rey a As y se retira sola. Toca el mazo para repartir una carta en cada columna; no puede haber columnas vacías. Con un palo es asequible; con cuatro, para expertos. Los repartos están comprobados: todos se pueden terminar.',
  rec:()=>{const n=store.get('spwins',0);return n?n+' ganadas':''},
  mount(el){
  let s,hist=[],suits=store.get('spsuits',1),wt=0,deals=false,stopC=null;
  el.innerHTML=head('',chip('mv','Movimientos',0)+chip('tm','Tiempo','0:00')+chip('dn','Escaleras','0/8'))+seg('su',[['1','Un palo'],['2','Dos palos'],['4','Cuatro palos']],String(suits))+
    `<div class="felt wide" id="fe"><div class="sptop"><div class="pile st" id="stk" data-loc="s"></div><div id="fdn" class="spfd"></div></div><div class="tabl" id="tb"></div></div>${bar}`;
  const fe=$(el,'#fe'),tb=$(el,'#tb'),save=()=>store.set('sv_spider',s&&!s.won?{s,suits}:null);
  const deal=()=>{clearTimeout(wt);stopC&&stopC();const SS=suits===1?[0]:suits===2?[0,1]:[0,1,2,3],pl=suits===2?shuf([0,1]):suits===4?palos(false):[0],d=baraja(104,semilla('s'+suits)).map(k=>({s:pl[SS[(k/13|0)%SS.length]],r:k%13+1,u:false,k}));
    s={tb:Array.from({length:10},()=>[]),stock:[],done:[],moves:0,t:0,won:false};for(let i=0;i<54;i++)s.tb[i%10].push(d.pop());s.tb.forEach(p=>top(p).u=true);s.stock=d;hist=[];deals=true;draw();$(el,'#tm').textContent='0:00'};
  const seqOK=(p,j)=>{if(!p[j]||!p[j].u)return false;for(let k=j;k<p.length-1;k++)if(p[k].s!==p[k+1].s||p[k].r!==p[k+1].r+1)return false;return true};
  const clear=k=>{const p=s.tb[k];if(p.length<13)return;const j=p.length-13;if(p[j].r===13&&seqOK(p,j)){s.done.push(p.splice(j,13)[0].s);sfx.good();A.confetti(50);if(p.length&&!top(p).u){top(p).u=true;top(p).t=1}}};
  const legal=(q,k)=>{const p=s.tb[q.i];if(q.i===k||!seqOK(p,q.j))return false;const d=s.tb[k];return !d.length||top(d).u&&top(d).r===p[q.j].r+1};
  const snap=()=>{hist.push(JSON.stringify(s));if(hist.length>200)hist.shift()};
  const go=(q,k)=>{snap();const p=s.tb[q.i];s.tb[k].push(...p.splice(q.j));if(p.length&&!top(p).u){top(p).u=true;top(p).t=1}s.moves++;sfx.move();clear(k);check();return true};
  const score=(q,k)=>{const d=s.tb[k],c=s.tb[q.i][q.j];return !d.length?(q.j>0?1:0):top(d).s===c.s?3:2};
  const best=q=>{let b=-1,bs=0;for(let k=0;k<10;k++)if(legal(q,k)&&score(q,k)>bs){bs=score(q,k);b=k}return b};
  const check=()=>{if(s.done.length<8||s.won)return;s.won=true;store.set('spwins',store.get('spwins',0)+1);const nr=record('spbest_'+suits,s.t,true);save();sfx.win();wt=setTimeout(()=>{stopC=cascade(fe,[$(el,'#fdn')].map(()=>({getBoundingClientRect:()=>{const r=fe.getBoundingClientRect(),w=Math.max(44,fe.clientWidth/8);return{left:r.left+r.width/2-w/2,top:r.top+20,width:w,height:w*1.4}}})));wt=setTimeout(()=>{setTimeout(()=>stopC&&stopC(),1500);win(nr?`¡Récord: ${mmss(s.t)}!`:'¡Araña completada!')},A.calm()?200:2600)},350)};
  const dealRow=()=>{if(!s.stock.length)return false;if(s.tb.some(p=>!p.length)){toast('Rellena las columnas vacías antes de repartir');return false}snap();s.tb.forEach(p=>{const c=s.stock.pop();c.u=true;c.t=1;p.push(c)});s.moves++;sfx.move();for(let k=0;k<10;k++)clear(k);check();return true};
  const gu=guia(el,{j:'sp',ms:3500,M:()=>M,pinta:()=>draw(),id:e=>e.t.join('|')+'/'+e.d.join('')+'/'+e.a.length,enc:()=>({t:s.tb.map(p=>p.map(letra).join('')),d:s.tb.map(p=>p.filter(c=>!c.u).length),a:s.stock.map(letra).join(''),n:s.done.length}),
    marca:m=>m[0]==='s'?['s']:[`t,${m[1]},${m[2]}`,s.tb[m[4]].length?`t,${m[4]},${s.tb[m[4]].length-1}`:`t,${m[4]}`],
    nada:()=>{if(s.stock.length&&s.tb.every(p=>p.length)){M.hint(['s']);sfx.pop()}else{toast('No veo más jugadas. Prueba a deshacer');sfx.bad()}}}),hint=gu.pide;
  const draw=()=>{save();const g=3,Wd=fe.clientWidth-10,cw=Math.floor((Wd-9*g)/10),ch=cw*1.45;if(cw<16)return;fe.style.setProperty('--cw',cw+'px');
    $(el,'#stk').innerHTML=s.stock.length?`<div class="cd dn" data-loc="s"></div><span class="ct">${s.stock.length/10}</span>`:'';
    $(el,'#fdn').innerHTML=s.done.length?s.done.map((x,i)=>cd({s:x,r:13,u:true},'','position:relative',{k:'d'+i})).join(''):'<small>Aquí irán las escaleras completas</small>';
    const free=room(fe,tb);let maxH=ch,cols='',n=0;s.tb.forEach((p,i)=>{let y=0;const[dn,up]=gaps(p,ch,free);cols+=`<div class="pile col" data-z="t,${i}" ${p.length?'':`data-loc="t,${i}"`} style="left:${i*(cw+g)}px;width:${cw}px;box-shadow:${p.length?'none':''}">${p.map((c,j)=>{const h=cd(c,c.u?`t,${i},${j}`:'',`top:${y}px;z-index:${j};--d:${n++*.6}`,{cls:c.u&&!seqOK(p,j)?'dim':''});maxH=Math.max(maxH,y+ch);y+=c.u?up:dn;return h}).join('')}</div>`});
    tb.style.height=maxH+'px';tb.innerHTML=cols;if(deals){deals=false;tb.classList.remove('dealing');void tb.offsetWidth;tb.classList.add('dealing');setTimeout(()=>tb.classList.remove('dealing'),1200)}
    $(el,'#mv').textContent=s.moves;$(el,'#dn').textContent=s.done.length+'/8';$(el,'#un').disabled=!hist.length||s.won;$(el,'#hn').disabled=s.won;$(el,'#st').textContent=s.won?'¡Ganada!':s.stock.length?'El mazo reparte una carta por columna':'Ya no quedan cartas en el mazo'};
  const M=mesa(fe,{draw,can:l=>{const q=loc(l);return !s.won&&q.t==='t'&&seqOK(s.tb[q.i],q.j)},tap:l=>{if(s.won)return null;if(l==='s')return dealRow();const q=loc(l);if(isNaN(q.j))return null;if(!seqOK(s.tb[q.i],q.j))return false;const k=best(q);return k<0?false:go(q,k)},
    drop:(a,b)=>{const q=loc(a),d=loc(b);return d.t==='t'&&legal(q,d.i)?go(q,d.i):false}});
  $(el,'#un').onclick=()=>{if(!hist.length)return;const t=s.t;s=JSON.parse(hist.pop());s.t=t;sfx.tap();M.paint()};$(el,'#hn').onclick=hint;$(el,'#nw').onclick=()=>{sfx.move();deal()};
  $(el,'[data-seg=su]').onclick=e=>{const b=e.target.closest('button');if(!b)return;suits=+b.dataset.v;store.set('spsuits',suits);segOn(el,'su',b.dataset.v);deal()};
  const tk=clock(el,()=>s),v=store.get('sv_spider',null);if(v&&v.s&&!v.s.won&&v.s.tb){s=v.s;if(v.suits&&v.suits!==suits){suits=v.suits;segOn(el,'su',String(suits))}let n=0;[...s.tb,s.stock].forEach(p=>p.forEach(c=>{if(c.k==null)c.k=n;n++}));s.t=s.t||0;draw();$(el,'#tm').textContent=mmss(s.t)}else deal();
  return()=>{gu.fin();clearInterval(tk);clearTimeout(wt);stopC&&stopC();M.stop();save()}}};
})();
