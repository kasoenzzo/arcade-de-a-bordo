/* Palabras, memoria, lógica y cartas */
(()=>{
const A=ARC,{store,shuf,clamp,$,fmt,seg,segOn,chip,head,norm,sfx,win,toast,record,G}=A;

/* ===== Parejas ===== */
G.mem={name:'Parejas',d:'Memoria con letras coreanas: aprende hangul jugando',p:'1–2',ac:'rose',cat:'mente',
  help:'Da la vuelta a dos cartas: si son la misma sílaba coreana, te las quedas. Debajo de cada letra tienes cómo se pronuncia. A dos jugadores, si aciertas repites turno.',
  rec:()=>{const b=store.get('membest_normal',0);return b?'Récord '+b+' intentos':''},
  mount(el){
  const SY=[['가','ga'],['나','na'],['다','da'],['라','ra'],['마','ma'],['바','ba'],['사','sa'],['아','a'],['자','ja'],['차','cha']];
  const cfg={facil:[4,3],normal:[4,4],dificil:[4,5]};
  let lv=store.get('memlv','normal'),mode=store.get('memmode','1p'),cards,up,done,moves,turn,pts,lock,timer;
  el.innerHTML=`<div class="head"><div class="stat" id="sts"></div></div>`+seg('mode',[['1p','Un jugador'],['2p','Dos jugadores']],mode)+seg('lv',[['facil','12 cartas'],['normal','16'],['dificil','20']],lv)+
    `<div class="shell"><div class="mem" id="mg"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Repartir</button></div>`;
  const g=$(el,'#mg');
  const deal=()=>{clearTimeout(timer);const[c,r]=cfg[lv],n=c*r;cards=shuf(SY.slice(0,n/2).flatMap((s,k)=>[k,k]));up=[];done=new Set();moves=0;turn=1;pts={1:0,2:0};lock=false;
    g.style.gridTemplateColumns=`repeat(${c},minmax(0,1fr))`;
    g.innerHTML=cards.map((k,i)=>`<button data-i="${i}" aria-label="Carta ${i+1}"><span class="k"></span><span class="f"><b>${SY[k][0]}</b><small>${SY[k][1]}</small></span></button>`).join('');draw()};
  const draw=()=>{[...g.children].forEach((b,i)=>{b.className=done.has(i)?'ok':up.includes(i)?'up':''});
    const end=done.size===cards.length,b=store.get('membest_'+lv,0);
    $(el,'#sts').innerHTML=mode==='1p'?A.chip('mv','Intentos',moves)+A.chip('bb','Récord',b||'–'):A.chip('j1','Jugador 1',pts[1])+A.chip('j2','Jugador 2',pts[2]);
    $(el,'#st').textContent=end?(mode==='1p'?`¡Completado en ${moves} intentos!`:pts[1]===pts[2]?'¡Empate!':`¡Gana el jugador ${pts[1]>pts[2]?1:2}!`):mode==='2p'?`Turno del jugador ${turn}`:'Encuentra las parejas iguales'};
  const pick=i=>{if(lock||done.has(i)||up.includes(i))return;up.push(i);sfx.tap();
    if(up.length===2){moves++;const[a,b]=up;
      if(cards[a]===cards[b]){done.add(a);done.add(b);pts[turn]++;up=[];sfx.good();
        if(done.size===cards.length){if(mode==='1p'){const nr=record('membest_'+lv,moves,true);win(nr?'¡Récord: '+moves+' intentos!':'¡Todas las parejas!')}else win(pts[1]===pts[2]?'¡Empate!':`¡Gana el jugador ${pts[1]>pts[2]?1:2}!`)}}
      else{lock=true;timer=setTimeout(()=>{up=[];lock=false;if(mode==='2p')turn=3-turn;draw()},900)}}
    draw()};
  g.onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.i)};
  $(el,'[data-seg=mode]').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.v;store.set('memmode',mode);segOn(el,'mode',mode);deal()};
  $(el,'[data-seg=lv]').onclick=e=>{const b=e.target.closest('button');if(!b)return;lv=b.dataset.v;store.set('memlv',lv);segOn(el,'lv',lv);deal()};
  $(el,'#nw').onclick=deal;deal();
  return()=>clearTimeout(timer)}};

/* ===== Palabra ===== */
const W5=('ABRIL ACERO AGUJA AHORA ALDEA ALTAR AMIGO ANCHO ANGEL ANIMO ARBOL ARENA ARROZ AVION BAILE BANCO BARCO BESOS BOLSA BOTAS BRAZO BUENO BURRO CABRA CALLE CALOR CAMPO CANTO CARNE CARTA CASAS CAUSA CEBRA CERDO CESTA CIELO CINTA CLAVO COCHE COLOR COREA CORAL CORTE COSTA CREMA CUERO CULPA DATOS DEDOS DOLOR DUCHA DULCE ENERO FALDA FIRMA FLACO FLOJO FOTOS FRESA FRUTA FUEGO GAFAS GALLO GANAS GATOS GENTE GLOBO GOLPE GORRA GOTAS GRADO GRANO GRUPO GUAPO HACHA HIELO HIJOS HOJAS HORNO HOTEL HUEVO HUMOR IDEAS ISLAS JAMON JARRA JOVEN JUEGO JUNIO JULIO LABIO LAGOS LAPIZ LARGO LECHE LENTO LIBRO LIMON LINEA LLAVE LOBOS LOCOS LUCES LUGAR MADRE MANGO MANOS MANTA MAREA MARZO MEDIA MELON MENTA MESAS METRO MIEDO MONTE MOTOR MUNDO MUSEO NACER NARIZ NEGRO NIEVE NIÑOS NOCHE NORTE NOVIA NUBES NUEVO OBRAS OLIVA ORDEN OVEJA PADRE PAGAR PAPEL PARED PARTE PASTA PATIO PECHO PEINE PERRO PESCA PIANO PLATO PLAYA PLAZA PLUMA POLLO PRADO PRIMO PUNTO QUESO RADIO RAMAS RATON REINA RELOJ RISAS ROBOT ROSAS RUEDA RUIDO SALSA SALTO SELVA SIGLO SILLA SOBRE SUELO SUEÑO TARDE TARTA TECHO TIGRE TORRE TRAJE TRIGO TRUCO VACAS VALLE VASOS VERDE VIAJE VIDAS VIEJO VILLA VINOS VISTA VUELO YOGUR ZORRO ZUMOS').split(' ').map(norm).filter(w=>[...w].length===5);
const KB=['QWERTYUIOP','ASDFGHJKLÑ','ZXCVBNM'];
G.word={name:'Palabra',d:'Adivina la palabra secreta en seis intentos',p:'1',ac:'jade',cat:'mente',
  help:'Escribe palabras de 5 letras. Verde: letra correcta en su sitio. Amarillo: está en la palabra pero en otro sitio. Gris: no está.',
  rec:()=>{const s=store.get('wdstats',null);return s&&s.w?s.w+' ganadas':''},
  mount(el){
  let ans,rows,cur,done,ks,rev=-1,stats=store.get('wdstats',{w:0,p:0,r:0});
  const score=(g,a)=>{const r=Array(5).fill('no'),Aa=[...a],Gs=[...g],left={};
    for(let i=0;i<5;i++){if(Gs[i]===Aa[i])r[i]='ok';else left[Aa[i]]=(left[Aa[i]]||0)+1}
    for(let i=0;i<5;i++)if(r[i]!=='ok'&&left[Gs[i]]){r[i]='in';left[Gs[i]]--}return r};
  el.innerHTML=head('',chip('wn','Ganadas',0)+chip('rc','Racha',0))+`<div class="shell"><div class="wd" id="wd"></div></div><div class="status" id="st" aria-live="polite"></div><div class="kb" id="kb"></div><div class="bar"><button class="btn pri" id="nw">Otra palabra</button></div>`;
  const fresh=()=>{ans=W5[Math.random()*W5.length|0];rows=[];cur='';done=false;ks={};rev=-1;draw('Escribe una palabra de 5 letras')};
  const draw=m=>{$(el,'#wd').innerHTML=Array.from({length:6},(_,r)=>{const g=r<rows.length?rows[r]:r===rows.length?cur:'',sc=r<rows.length?score(g,ans):null,L=[...g];
      return `<div class="${r===rev?'rv':''}">${Array.from({length:5},(_,i)=>`<span class="${sc?sc[i]:L[i]?'f':''}" style="${r===rev?`animation-delay:${i*110}ms`:''}">${L[i]||''}</span>`).join('')}</div>`}).join('');
    $(el,'#kb').innerHTML=KB.map((r,i)=>`<div>${i===2?'<button class="wide" data-k="ENTER">Enviar</button>':''}${[...r].map(k=>`<button data-k="${k}" class="${ks[k]||''}">${k}</button>`).join('')}${i===2?'<button class="wide" data-k="DEL">Borrar</button>':''}</div>`).join('');
    $(el,'#wn').textContent=stats.w;$(el,'#rc').textContent=stats.r;if(m!=null)$(el,'#st').textContent=m};
  const key=k=>{if(done)return;const L=[...cur];rev=-1;
    if(k==='DEL'){cur=L.slice(0,-1).join('');draw('');return}
    if(k==='ENTER'){if(L.length<5){draw('Faltan letras');const row=$(el,'#wd').children[rows.length];row&&row.classList.add('shake');sfx.bad();return}
      const sc=score(cur,ans);[...cur].forEach((c,i)=>{const o=ks[c],n=sc[i];if(o!=='ok'&&!(o==='in'&&n==='no'))ks[c]=n});rows.push(cur);cur='';rev=rows.length-1;
      if(sc.every(x=>x==='ok')){done=true;stats.w++;stats.p++;stats.r++;store.set('wdstats',stats);draw(`¡Bien! En ${rows.length} intento${rows.length>1?'s':''}.`);setTimeout(()=>win('¡Acertaste!'),650)}
      else if(rows.length===6){done=true;stats.p++;stats.r=0;store.set('wdstats',stats);draw(`Era ${ans}`);sfx.lose()}else{draw('');sfx.move()}return}
    if(L.length<5){cur+=k;sfx.tap();draw('')}};
  $(el,'#kb').onclick=e=>{const b=e.target.closest('button');if(b)key(b.dataset.k)};
  $(el,'#nw').onclick=fresh;
  A.keyH=e=>{if(e.metaKey||e.ctrlKey)return;if(e.key==='Enter')key('ENTER');else if(e.key==='Backspace')key('DEL');else{const k=norm(e.key);if(/^[A-ZÑ]$/.test(k))key(k)}};
  fresh()}};

/* ===== Ahorcado ===== */
const WL=('AEROPUERTO MALETA PASAPORTE VENTANILLA AZAFATA PILOTO EQUIPAJE TURBULENCIA ATERRIZAJE DESPEGUE ALMOHADA AURICULARES PALACIO MONTAÑA BIBLIOTECA MARIPOSA ELEFANTE CHOCOLATE GUITARRA ORDENADOR TELEFONO CAMISETA PARAGUAS BICICLETA ESTRELLA CALENDARIO VACACIONES RESTAURANTE CARRETERA PRIMAVERA INVIERNO HAMBURGUESA ZANAHORIA CEREZA SANDIA PIMIENTA TORTILLA PAELLA FUTBOL BALONCESTO PELICULA CANCION FOTOGRAFIA CASTILLO OCEANO VOLCAN DESIERTO JIRAFA COCODRILO PINGUINO CANGURO TIBURON DELFIN MURCIELAGO ARDILLA COREA KIMCHI PALILLOS MERCADO TEMPLO').split(' ').concat(W5).map(norm);
G.hang={name:'Ahorcado',d:'Adivina la palabra antes de completar el dibujo',p:'1–2',ac:'red',cat:'mente',
  help:'Elige letras. Cada fallo dibuja una parte; con seis fallos se acaba. En modo dos jugadores, uno escribe la palabra secreta sin que el otro mire.',
  rec:()=>{const n=store.get('hgwins',0);return n?n+' acertadas':''},
  mount(el){
  let mode=store.get('hgmode','1p'),word,got,bad,done,wins=store.get('hgwins',0);
  const parts=['<circle cx="84" cy="40" r="10"/>','<line x1="84" y1="50" x2="84" y2="86"/>','<line x1="84" y1="60" x2="70" y2="74"/>','<line x1="84" y1="60" x2="98" y2="74"/>','<line x1="84" y1="86" x2="72" y2="106"/>','<line x1="84" y1="86" x2="96" y2="106"/>'];
  el.innerHTML=head('',chip('hw','Acertadas',wins))+seg('mode',[['1p','Palabra al azar'],['2p','Uno elige, otro adivina']],mode)+`<div id="setup"></div>
    <div class="shell"><div class="hang"><svg viewBox="0 0 120 140" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" id="hs"></svg><div class="slots" id="sl"></div></div></div>
    <div class="status" id="st" aria-live="polite"></div><div class="kb" id="kb"></div><div class="bar"><button class="btn pri" id="nw">Otra palabra</button></div>`;
  const start=w=>{word=w;got=new Set();bad=new Set();done=false;$(el,'#setup').innerHTML='';draw()};
  const ask=()=>{word='';done=true;$(el,'#setup').innerHTML=`<form class="in2" id="f"><input id="sw" type="password" autocomplete="off" autocapitalize="characters" placeholder="Palabra secreta (sin que mire)" aria-label="Palabra secreta"><button class="btn pri" style="flex:none">Empezar</button></form>`;
    $(el,'#f').onsubmit=e=>{e.preventDefault();const w=norm($(el,'#sw').value.trim()).replace(/[^A-ZÑ]/g,'');if(w.length<2){$(el,'#st').textContent='Escribe una palabra de al menos 2 letras';return}start(w)};draw()};
  const fresh=()=>mode==='2p'?ask():start(WL[Math.random()*WL.length|0]);
  const draw=()=>{const L=[...word],miss=bad.size,won=word&&L.every(c=>got.has(c)),lost=miss>=6;
    $(el,'#hs').innerHTML='<line x1="10" y1="132" x2="70" y2="132"/><line x1="30" y1="132" x2="30" y2="10"/><line x1="30" y1="10" x2="84" y2="10"/><line x1="84" y1="10" x2="84" y2="30"/>'+parts.slice(0,miss).map(p=>p.replace('/>',' stroke="var(--red)"/>')).join('');
    $(el,'#sl').innerHTML=word?L.map(c=>`<span>${got.has(c)||lost?c:''}</span>`).join(''):'<span style="border:0">…</span>';
    $(el,'#kb').innerHTML=word?['ABCDEFGHIJ','KLMNÑOPQR','STUVWXYZ'].map(r=>`<div>${[...r].map(k=>`<button data-k="${k}" class="${got.has(k)?'ok':bad.has(k)?'no':''}" ${got.has(k)||bad.has(k)||done?'disabled':''}>${k}</button>`).join('')}</div>`).join(''):'';
    $(el,'#hw').textContent=wins;
    $(el,'#st').textContent=!word?'':won?'¡Acertada!':lost?`Era ${word}`:`Fallos: ${miss} de 6`};
  const guess=k=>{if(done||!word||got.has(k)||bad.has(k))return;const hitk=[...word].includes(k);(hitk?got:bad).add(k);hitk?sfx.good():sfx.bad();
    const L=[...word];if(L.every(c=>got.has(c))){done=true;wins++;store.set('hgwins',wins);win('¡Palabra acertada!')}else if(bad.size>=6){done=true;sfx.lose()}draw()};
  $(el,'#kb').onclick=e=>{const b=e.target.closest('button');if(b)guess(b.dataset.k)};
  $(el,'[data-seg=mode]').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.v;store.set('hgmode',mode);segOn(el,'mode',mode);fresh()};
  $(el,'#nw').onclick=fresh;
  A.keyH=e=>{if(e.target.tagName==='INPUT')return;const k=norm(e.key);if(/^[A-ZÑ]$/.test(k))guess(k)};
  fresh()}};

/* ===== Puzle deslizante ===== */
G.p15={name:'Puzle 15',d:'Ordena los números deslizando fichas',p:'1',ac:'sun',cat:'puzles',
  help:'Toca una ficha que esté en la misma fila o columna que el hueco para deslizarla. Ordena del 1 al último.',
  rec:()=>{const b=store.get('p15best_4',0)||store.get('p15best_3',0);return b?'Récord '+b+' mov.':''},
  mount(el){
  let n=store.get('p15n',4),b,moves,done;
  el.innerHTML=head('',chip('mv','Movimientos',0)+chip('bb','Récord','–'))+seg('n',[['3','3 × 3'],['4','4 × 4']],String(n))+
    `<div class="shell"><div class="p15" id="pz"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Mezclar</button></div>`;
  const solved=()=>b.every((v,i)=>v===(i===b.length-1?0:i+1));
  const slide=i=>{const e=b.indexOf(0),er=e/n|0,ec=e%n,r=i/n|0,c=i%n;if(i===e)return false;
    if(r===er){const s=c<ec?-1:1;for(let k=ec;k!==c;k+=s)b[r*n+k]=b[r*n+k+s];b[i]=0;return true}
    if(c===ec){const s=r<er?-1:1;for(let k=er;k!==r;k+=s)b[k*n+c]=b[(k+s)*n+c];b[i]=0;return true}return false};
  const mix=()=>{b=[...Array(n*n).keys()].map(i=>(i+1)%(n*n));let prev=-1;
    for(let k=0;k<n*n*40;k++){const e=b.indexOf(0),nb=[e-n,e+n,(e%n)?e-1:-1,(e%n<n-1)?e+1:-1].filter(x=>x>=0&&x<n*n&&x!==prev);const p=nb[Math.random()*nb.length|0];prev=e;b[e]=b[p];b[p]=0}
    if(solved())return mix();moves=0;done=false;draw()};
  const draw=()=>{const g=$(el,'#pz');g.style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;
    g.innerHTML=b.map((v,i)=>`<button data-i="${i}" class="${v?(v===i+1?'ok':''):'e'}" ${v?'':'aria-hidden="true" tabindex="-1"'}>${v||''}</button>`).join('');
    const bb=store.get('p15best_'+n,0);$(el,'#mv').textContent=moves;$(el,'#bb').textContent=bb||'–';
    $(el,'#st').textContent=done?`¡Resuelto en ${moves} movimientos!`:'Las fichas en su sitio se vuelven verdes'};
  const after=()=>{moves++;sfx.move();if(solved()){done=true;const nr=record('p15best_'+n,moves,true);win(nr?'¡Récord: '+moves+' movimientos!':'¡Resuelto!')}draw()};
  $(el,'#pz').onclick=e=>{const x=e.target.closest('button');if(!x||done)return;if(slide(+x.dataset.i))after()};
  $(el,'[data-seg=n]').onclick=e=>{const x=e.target.closest('button');if(!x)return;n=+x.dataset.v;store.set('p15n',n);segOn(el,'n',x.dataset.v);mix()};
  $(el,'#nw').onclick=mix;
  A.keyH=e=>{const e0=b.indexOf(0),m={ArrowLeft:e0+1,ArrowRight:e0-1,ArrowUp:e0+n,ArrowDown:e0-n}[e.key];if(m==null||done)return;e.preventDefault();
    if(m>=0&&m<n*n&&((m/n|0)===(e0/n|0)||m%n===e0%n)&&slide(m))after()};
  mix()}};

/* ===== Simón ===== */
G.simon={name:'Simón',d:'Repite la secuencia de luces y sonidos',p:'1',ac:'jade',cat:'mente',
  help:'Mira y escucha la secuencia, luego repítela tocando los colores. Cada ronda añade uno más y va más rápido.',
  rec:()=>{const b=store.get('simonbest',0);return b?'Récord ronda '+b:''},
  mount(el){
  const PC=['var(--red)','var(--sky)','var(--sun)','var(--jade)'],F=[329.6,261.6,220,164.8];
  let best=store.get('simonbest',0),seq=[],idx=0,phase='idle',T=[];
  el.innerHTML=head('',chip('lv','Ronda',0)+chip('bs','Récord',best))+`<div class="shell"><div class="sim" id="sm">${PC.map((c,i)=>`<button data-i="${i}" style="background:${c};color:${c}" aria-label="Color ${i+1}"></button>`).join('')}</div></div>
    <div class="status" id="st" aria-live="polite">Pulsa «Empezar» y repite los colores</div><div class="bar"><button class="btn pri" id="go">Empezar</button></div>`;
  const pads=[...el.querySelectorAll('#sm button')];
  const lit=(i,d)=>{pads[i].classList.add('lit');sfx.note(F[i],d/1000);T.push(setTimeout(()=>pads[i].classList.remove('lit'),d))};
  const ui=m=>{$(el,'#lv').textContent=seq.length;$(el,'#bs').textContent=best;if(m!=null)$(el,'#st').textContent=m};
  const show=()=>{phase='show';idx=0;ui('Mira…');const on=Math.max(260,520-seq.length*18),gap=Math.max(110,200-seq.length*6);
    seq.forEach((c,k)=>T.push(setTimeout(()=>lit(c,on),600+k*(on+gap))));T.push(setTimeout(()=>{phase='input';ui('Tu turno')},600+seq.length*(on+gap)))};
  const next=()=>{seq.push(Math.random()*4|0);show()};
  $(el,'#go').onclick=()=>{T.forEach(clearTimeout);T=[];seq=[];next()};
  $(el,'#sm').onclick=e=>{const b=e.target.closest('button');if(!b||phase!=='input')return;const i=+b.dataset.i;lit(i,220);
    if(i!==seq[idx]){phase='idle';const sc=seq.length-1;sfx.bad();A.buzz(200);if(sc>best){best=sc;store.set('simonbest',best);win('¡Récord: ronda '+sc+'!')}ui(`¡Fallo! Llegaste a la ronda ${seq.length}. Pulsa «Empezar».`);return}
    idx++;if(idx===seq.length){phase='wait';ui('¡Bien!');T.push(setTimeout(next,750))}};
  return()=>T.forEach(clearTimeout)}};

/* ===== Apaga las luces ===== */
G.lights={name:'Apaga luces',d:'Cada toque cambia la luz y sus vecinas',p:'1',ac:'sun',cat:'puzles',
  help:'Al tocar una luz cambian ella y las de arriba, abajo, izquierda y derecha. Deja el tablero a oscuras. Los niveles se complican.',
  rec:()=>{const n=store.get('lolv',1);return n>1?'Nivel '+n:''},
  mount(el){
  let level=store.get('lolv',1),b,moves,done,start;
  el.innerHTML=head('',chip('nv','Nivel',level)+chip('mv','Toques',0))+`<div class="shell"><div class="lo" id="lo"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="bar"><button class="btn" id="rs">Reiniciar nivel</button><button class="btn pri" id="nx">Siguiente nivel</button></div>`;
  const press=(a,i)=>{const r=i/5|0,c=i%5;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr,dc])=>{const rr=r+dr,cc=c+dc;if(rr>=0&&rr<5&&cc>=0&&cc<5)a[rr*5+cc]=!a[rr*5+cc]})};
  const gen=()=>{const a=Array(25).fill(false);const k=Math.min(4+level*2,16);shuf([...Array(25).keys()]).slice(0,k).forEach(i=>press(a,i));if(!a.some(Boolean))return gen();start=a.slice();b=a;moves=0;done=false;draw()};
  const draw=()=>{$(el,'#lo').innerHTML=b.map((v,i)=>`<button data-i="${i}" class="${v?'on':''}" aria-label="Luz ${i+1} ${v?'encendida':'apagada'}"></button>`).join('');
    $(el,'#nv').textContent=level;$(el,'#mv').textContent=moves;$(el,'#st').textContent=done?`¡Nivel ${level} superado en ${moves} toques!`:`Quedan ${b.filter(Boolean).length} luces encendidas`};
  $(el,'#lo').onclick=e=>{const x=e.target.closest('button');if(!x||done)return;press(b,+x.dataset.i);moves++;sfx.tap();if(!b.some(Boolean)){done=true;store.set('lolv',level+1);win('¡Nivel '+level+' superado!')}draw()};
  $(el,'#rs').onclick=()=>{b=start.slice();moves=0;done=false;draw()};
  $(el,'#nx').onclick=()=>{if(done)level++;else level=Math.max(level,store.get('lolv',1));gen()};
  gen()}};

/* ===== Código secreto ===== */
G.mind={name:'Código secreto',d:'Descifra cuatro colores en diez intentos',p:'1',ac:'lilac',cat:'puzles',
  help:'Adivina la combinación de 4 colores (se pueden repetir). Punto blanco relleno: color y posición correctos. Aro: color correcto en otra posición.',
  rec:()=>{const n=store.get('mmwins',0);return n?n+' resueltos':''},
  mount(el){
  const PC=['var(--red)','var(--sky)','var(--sun)','var(--jade)','var(--lilac)','#ff8a3d'],PN=['rojo','azul','amarillo','verde','lila','naranja'];
  let code,rows,cur,done,wins=store.get('mmwins',0);
  el.innerHTML=head('',chip('mw','Resueltos',wins))+`<div class="shell" id="mb"></div><div class="status" id="st" aria-live="polite"></div>
    <div class="pal" id="pl">${PC.map((c,i)=>`<button data-c="${i}" style="background:${c}" aria-label="${PN[i]}"></button>`).join('')}</div>
    <div class="bar"><button class="btn" id="dl">Borrar</button><button class="btn pri" id="ck">Comprobar</button></div><div class="bar"><button class="btn" id="nw">Nuevo código</button></div>`;
  const fb=g=>{let k=0,w=0;const a={},b={};for(let i=0;i<4;i++){if(g[i]===code[i])k++;else{a[code[i]]=(a[code[i]]||0)+1;b[g[i]]=(b[g[i]]||0)+1}}for(const c in b)w+=Math.min(b[c],a[c]||0);return[k,w]};
  const fresh=()=>{code=Array.from({length:4},()=>Math.random()*6|0);rows=[];cur=[];done=false;draw('Elige 4 colores y pulsa «Comprobar»')};
  const row=(g,n,f,reveal)=>`<div class="mmr"><span>${n}</span>${[0,1,2,3].map(i=>`<i class="peg" style="${g[i]!=null?`background:${PC[g[i]]}`:''}"></i>`).join('')}<div class="fb">${f?[...Array(4)].map((_,i)=>`<i class="${i<f[0]?'k':i<f[0]+f[1]?'w':''}"></i>`).join(''):reveal||''}</div></div>`;
  const draw=m=>{let h=rows.map((g,i)=>row(g,i+1,fb(g))).join('');if(!done)h+=row(cur,rows.length+1,null);
    if(done)h+=row(code,'',null,'<small style="font-size:.68rem;color:var(--mute)">código</small>');
    $(el,'#mb').innerHTML=h;$(el,'#mw').textContent=wins;$(el,'#ck').disabled=done||cur.length<4;$(el,'#dl').disabled=done||!cur.length;if(m!=null)$(el,'#st').textContent=m};
  $(el,'#pl').onclick=e=>{const x=e.target.closest('button');if(!x||done||cur.length>=4)return;cur.push(+x.dataset.c);sfx.tap();draw('')};
  $(el,'#dl').onclick=()=>{cur.pop();draw('')};
  $(el,'#ck').onclick=()=>{if(cur.length<4||done)return;rows.push(cur);const[k]=fb(cur);cur=[];
    if(k===4){done=true;wins++;store.set('mmwins',wins);draw(`¡Descifrado en ${rows.length} intento${rows.length>1?'s':''}!`);win('¡Código descifrado!')}
    else if(rows.length>=10){done=true;sfx.lose();draw('Sin intentos. Este era el código.')}else{sfx.move();draw('')}};
  $(el,'#nw').onclick=fresh;fresh()}};

/* ===== Solitario ===== */
G.sol={name:'Solitario',d:'El clásico Klondike, con toque para mover',p:'1',ac:'jade',cat:'cartas',
  help:'Toca una carta y se moverá sola al mejor sitio posible. Toca el mazo para robar. Sube las cartas a las cuatro pilas de arriba, de As a Rey y por palo. Puedes deshacer.',
  rec:()=>{const n=store.get('solwins',0);return n?n+' ganadas':''},
  mount(el){
  const SU=['♠','♥','♦','♣'],RK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  let s,hist=[],drawN=store.get('soldraw',1),tick,auto;
  el.innerHTML=head('',chip('mv','Movimientos',0)+chip('tm','Tiempo','0:00')+chip('wn','Ganadas',store.get('solwins',0)))+seg('dr',[['1','Robar 1'],['3','Robar 3']],String(drawN))+
    `<div class="felt" id="fe"><div class="srow" id="tr"></div><div class="tabl" id="tb"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn" id="au" hidden>Terminar</button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const fe=$(el,'#fe');
  const red=c=>c.s===1||c.s===2;
  const deal=()=>{clearInterval(auto);const d=shuf([...Array(52).keys()].map(i=>({s:i%4,r:(i>>2)+1,u:false})));s={stock:[],waste:[],fd:[[],[],[],[]],tb:[[],[],[],[],[],[],[]],moves:0,t0:0,won:false};
    for(let i=0;i<7;i++)for(let j=0;j<=i;j++){const c=d.pop();c.u=j===i;s.tb[i].push(c)}s.stock=d;hist=[];draw()};
  const snap=()=>{hist.push(JSON.stringify(s));if(hist.length>200)hist.shift()};
  const begin=()=>{if(!s.t0)s.t0=Date.now()};
  const flipTops=()=>s.tb.forEach(c=>{if(c.length&&!c[c.length-1].u){c[c.length-1].u=true}});
  const canF=(c,f)=>{const p=s.fd[f];return p.length?p[p.length-1].s===c.s&&p[p.length-1].r===c.r-1:c.r===1};
  const canT=(c,k)=>{const p=s.tb[k];if(!p.length)return c.r===13;const t=p[p.length-1];return t.u&&red(t)!==red(c)&&t.r===c.r+1};
  const checkWin=()=>{if(s.fd.every(p=>p.length===13)&&!s.won){s.won=true;const secs=Math.round((Date.now()-s.t0)/1000);store.set('solwins',store.get('solwins',0)+1);record('solbest',secs,true);win('¡Solitario completado!')}};
  const stockTap=()=>{begin();snap();if(s.stock.length){for(let k=0;k<drawN&&s.stock.length;k++){const c=s.stock.pop();c.u=true;s.waste.push(c)}sfx.tap()}
    else if(s.waste.length){s.stock=s.waste.reverse().map(c=>({...c,u:false}));s.waste=[];sfx.move()}else{hist.pop();return}s.moves++;draw()};
  const tryMove=(src)=>{let cards,from;
    if(src.t==='w'){if(!s.waste.length)return false;cards=[s.waste[s.waste.length-1]];from=()=>s.waste.pop()}
    else if(src.t==='f'){const p=s.fd[src.i];if(!p.length)return false;cards=[p[p.length-1]];from=()=>p.pop()}
    else{const p=s.tb[src.i];if(!p[src.j]||!p[src.j].u)return false;cards=p.slice(src.j);from=()=>p.splice(src.j)}
    const c=cards[0],dests=[];
    if(cards.length===1&&src.t!=='f')for(let f=0;f<4;f++)if(canF(c,f))dests.push(['f',f]);
    for(let k=0;k<7;k++){if(src.t==='t'&&k===src.i)continue;if(s.tb[k].length&&canT(c,k))dests.push(['t',k])}
    if(!(src.t==='t'&&src.j===0))for(let k=0;k<7;k++){if(src.t==='t'&&k===src.i)continue;if(!s.tb[k].length&&canT(c,k)){dests.push(['t',k]);break}}
    if(!dests.length)return false;begin();snap();from();const[dt,di]=dests[0];(dt==='f'?s.fd[di]:s.tb[di]).push(...cards);flipTops();s.moves++;dt==='f'?sfx.pop():sfx.move();checkWin();return true};
  const canAuto=()=>!s.stock.length&&!s.waste.length&&s.tb.every(c=>c.every(x=>x.u))&&!s.won;
  const autoRun=()=>{clearInterval(auto);snap();auto=setInterval(()=>{let moved=false;for(let k=0;k<7&&!moved;k++){const p=s.tb[k];if(!p.length)continue;const c=p[p.length-1];
      for(let f=0;f<4;f++)if(canF(c,f)){p.pop();s.fd[f].push(c);moved=true;s.moves++;sfx.pop();break}}
    if(!moved){clearInterval(auto)}checkWin();draw()},90)};
  const cardHTML=(c,loc,style,sel)=>c.u?`<div class="cd${red(c)?' r':''}" data-loc="${loc}" style="${style}">${RK[c.r]}<span class="s">${SU[c.s]}</span><span class="c">${SU[c.s]}</span></div>`:`<div class="cd dn" data-loc="${loc}" style="${style}"></div>`;
  const draw=()=>{const g=4,W=fe.clientWidth-12,cw=Math.floor((W-6*g)/7),ch=cw*1.4;fe.style.setProperty('--cw',cw+'px');fe.style.setProperty('--g',g+'px');
    const wv=s.waste.slice(-(drawN===3?3:1));
    let top=`<div class="pile st" data-loc="s">${s.stock.length?cardHTML({u:false},'s','top:0'):'↻'}</div>`;
    top+=`<div class="pile" style="overflow:visible">${wv.map((c,i)=>cardHTML(c,i===wv.length-1?'w':'x',`top:0;left:${i*cw*.28}px;z-index:${i}`)).join('')}</div><div></div>`;
    top+=s.fd.map((p,i)=>`<div class="pile fd" data-s="A" data-loc="f,${i}">${p.length?cardHTML(p[p.length-1],'f,'+i,'top:0'):''}</div>`).join('');
    $(el,'#tr').innerHTML=top;
    let maxH=ch,cols='';
    s.tb.forEach((p,i)=>{let y=0;const down=ch*.13;let upOff=ch*.27;const nUp=p.filter(c=>c.u).length,nDn=p.length-nUp,lim=ch*5.6;
      if(nUp>1&&nDn*down+(nUp-1)*upOff>lim)upOff=Math.max(ch*.16,(lim-nDn*down)/(nUp-1));
      const cards=p.map((c,j)=>{const h=cardHTML(c,`t,${i},${j}`,`top:${y}px;z-index:${j}`);y+=c.u?upOff:down;return h}).join('');
      const colH=p.length?y-(p[p.length-1].u?upOff:down)+ch:ch;maxH=Math.max(maxH,colH);
      cols+=`<div class="pile" data-loc="e,${i}" style="position:absolute;left:${i*(cw+g)}px;width:${cw}px;top:0;box-shadow:${p.length?'none':''}">${cards}</div>`});
    const tb=$(el,'#tb');tb.style.height=maxH+'px';tb.innerHTML=cols;
    $(el,'#mv').textContent=s.moves;$(el,'#un').disabled=!hist.length;$(el,'#au').hidden=!canAuto();$(el,'#wn').textContent=store.get('solwins',0);
    $(el,'#st').textContent=s.won?`¡Ganada en ${s.moves} movimientos!`:'Toca una carta para moverla'};
  fe.onclick=e=>{const t=e.target.closest('[data-loc]');if(!t||s.won)return;const L=t.dataset.loc.split(','),k=L[0];
    if(k==='s'){stockTap();return}
    let ok=false;if(k==='w')ok=tryMove({t:'w'});else if(k==='f')ok=tryMove({t:'f',i:+L[1]});else if(k==='t')ok=tryMove({t:'t',i:+L[1],j:+L[2]});else return;
    if(ok)draw();else{t.classList.remove('no-go');void t.offsetWidth;t.classList.add('no-go');A.buzz(20)}};
  $(el,'#un').onclick=()=>{if(!hist.length)return;clearInterval(auto);s=JSON.parse(hist.pop());sfx.tap();draw()};
  $(el,'#au').onclick=autoRun;$(el,'#nw').onclick=deal;
  $(el,'[data-seg=dr]').onclick=e=>{const b=e.target.closest('button');if(!b)return;drawN=+b.dataset.v;store.set('soldraw',drawN);segOn(el,'dr',b.dataset.v);deal()};
  tick=setInterval(()=>{if(!s.t0||s.won)return;const t=Math.round((Date.now()-s.t0)/1000);$(el,'#tm').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')},1000);
  const ro=new ResizeObserver(()=>draw());deal();ro.observe(fe);
  return()=>{clearInterval(tick);clearInterval(auto);ro.disconnect()}}};
})();
