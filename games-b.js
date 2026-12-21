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
    $(el,'#sts').innerHTML=mode==='1p'?A.chip('mv','Intentos',moves)+A.chip('bb','Récord',b||'–'):A.chip('j1',A.P(1),pts[1]).replace('class="chip"',`class="chip${turn===1?' hgon':''}"`)+A.chip('j2',A.P(2),pts[2]).replace('class="chip"',`class="chip${turn===2?' hgon':''}"`);
    $(el,'#st').textContent=end?(mode==='1p'?`¡Completado en ${moves} intentos!`:pts[1]===pts[2]?'¡Empate!':`¡Gana ${A.P(pts[1]>pts[2]?1:2)}!`):mode==='2p'?`Turno d${A.P(turn)}`:'Encuentra las parejas iguales'};
  const pick=i=>{if(lock||done.has(i)||up.includes(i))return;up.push(i);sfx.tap();
    if(up.length===2){moves++;const[a,b]=up;
      if(cards[a]===cards[b]){done.add(a);done.add(b);pts[turn]++;up=[];sfx.good();
        if(done.size===cards.length){if(mode==='1p'){const nr=record('membest_'+lv,moves,true);win(nr?'¡Récord: '+moves+' intentos!':'¡Todas las parejas!')}else {if(pts[1]!==pts[2])A.duel(pts[1]>pts[2]?1:2);win(pts[1]===pts[2]?'¡Empate!':`¡Gana ${A.P(pts[1]>pts[2]?1:2)}!`)}}}
      else{lock=true;timer=setTimeout(()=>{up=[];lock=false;if(mode==='2p')turn=3-turn;draw()},900)}}
    draw()};
  g.onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.i)};
  $(el,'[data-seg=mode]').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.v;store.set('memmode',mode);segOn(el,'mode',mode);deal()};
  $(el,'[data-seg=lv]').onclick=e=>{const b=e.target.closest('button');if(!b)return;lv=b.dataset.v;store.set('memlv',lv);segOn(el,'lv',lv);deal()};
  $(el,'#nw').onclick=deal;deal();
  return()=>clearTimeout(timer)}};

/* ===== Palabra ===== */
const W5=('ABRIL ACERO AGUJA AHORA ALDEA ALTAR AMIGO ANCHO ANGEL ANIMO ARBOL ARENA ARROZ AVION BAILE BANCO BARCO BESOS BOLSA BOTAS BRAZO BUENO BURRO CABRA CALLE CALOR CAMPO CANTO CARNE CARTA CASAS CAUSA CEBRA CERDO CESTA CIELO CINTA CLAVO COCHE COLOR COREA CORAL CORTE COSTA CREMA CUERO CULPA DATOS DEDOS DOLOR DUCHA DULCE ENERO FALDA FIRMA FLACO FLOJO FOTOS FRESA FRUTA FUEGO GAFAS GALLO GANAS GATOS GENTE GLOBO GOLPE GORRA GOTAS GRADO GRANO GRUPO GUAPO HACHA HIELO HIJOS HOJAS HORNO HOTEL HUEVO HUMOR IDEAS ISLAS JAMON JARRA JOVEN JUEGO JUNIO JULIO LABIO LAGOS LAPIZ LARGO LECHE LENTO LIBRO LIMON LINEA LLAVE LOBOS LOCOS LUCES LUGAR MADRE MANGO MANOS MANTA MAREA MARZO MEDIA MELON MENTA MESAS METRO MIEDO MONTE MOTOR MUNDO MUSEO NACER NARIZ NEGRO NIEVE NIÑOS NOCHE NORTE NOVIA NUBES NUEVO OBRAS OLIVA ORDEN OVEJA PADRE PAGAR PAPEL PARED PARTE PASTA PATIO PECHO PEINE PERRO PESCA PIANO PLATO PLAYA PLAZA PLUMA POLLO PRADO PRIMO PUNTO QUESO RADIO RAMAS RATON REINA RELOJ RISAS ROBOT ROSAS RUEDA RUIDO SALSA SALTO SELVA SIGLO SILLA SOBRE SUELO SUEÑO TARDE TARTA TECHO TIGRE TORRE TRAJE TRIGO TRUCO VACAS VALLE VASOS VERDE VIAJE VIDAS VIEJO VILLA VINOS VISTA VUELO YOGUR ZORRO ZUMOS BESAR CANAL CASCO CLARO CORTO CURVA DANZA DIETA DISCO FAROL FERIA FLOTA GANSO HABLA HONGO JUGAR MARCO ONDAS PALMA PECES PERLA POLVO RAMOS REGLA VOLAR').split(' ').map(norm).filter(w=>[...w].length===5);
const KB=['QWERTYUIOP','ASDFGHJKLÑ','ZXCVBNM'];
G.word={name:'Palabra',d:'Adivina la palabra secreta en seis intentos',p:'1',ac:'jade',cat:'mente',
  help:'Escribe palabras de 5 letras que existan en español (hay un diccionario de más de diez mil). Verde: letra correcta en su sitio. Amarillo: está en la palabra pero en otro sitio. Gris: no está.',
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
      {const D=window.W5SET||(window.W5SET=new Set((window.W5DICT||'').split(' ')));if(D.size>1&&!D.has(cur)){draw('Esa palabra no está en el diccionario');const row=$(el,'#wd').children[rows.length];row&&(row.classList.remove('shake'),void row.offsetWidth,row.classList.add('shake'));sfx.bad();return}}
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
  help:'Elige letras con el teclado. Cada fallo dibuja una parte y con seis se acaba. La pista descubre una letra pero cuesta un fallo. A dos: por turnos, uno escribe la palabra en el teclado de la pantalla, pasa el móvil y el otro la adivina. Gana el punto quien acierta o, si no la adivina, quien la puso.',
  rec:()=>{const n=store.get('hgbest',0);return n?'Mejor racha '+n:''},
  mount(el){
  const CAT={viajes:['Viajes','AEROPUERTO MALETA PASAPORTE VENTANILLA AZAFATA PILOTO EQUIPAJE TURBULENCIA ATERRIZAJE DESPEGUE ALMOHADA AURICULARES BILLETE ESCALA TERMINAL EMBARQUE CINTURÓN ASIENTO PASILLO HOTEL MOCHILA BRÚJULA EXCURSIÓN CRUCERO ADUANA MAPA AVIÓN TREN AUTOBÚS TAXI MAPAMUNDI ITINERARIO MOSTRADOR RESERVA VISADO POSTAL CÁMARA BRONCEADOR CHANCLAS|TARJETA DE EMBARQUE|CONTROL DE SEGURIDAD|EQUIPAJE DE MANO|PUERTA DE EMBARQUE|GUÍA TURÍSTICA'],
    comida:['Comida','CHOCOLATE HAMBURGUESA ZANAHORIA CEREZA SANDÍA PIMIENTA TORTILLA PAELLA KIMCHI CROQUETA GAZPACHO ALBÓNDIGA MANDARINA BERENJENA CALABACÍN ESPAGUETIS MERMELADA YOGUR ACEITUNA MAGDALENA PIMIENTO BOCADILLO CHURROS ENSALADA LENTEJAS QUESO JAMÓN MELOCOTÓN PIÑA BIBIMBAP BULGOGI RAMEN SUSHI EMPANADA FLAN NATILLAS POLVORÓN TURRÓN MAZAPÁN ALCACHOFA ESPÁRRAGO FRAMBUESA ARÁNDANO|ARROZ CON LECHE|TORTILLA DE PATATAS|PATATAS BRAVAS|PULPO A LA GALLEGA'],
    animales:['Animales','MARIPOSA ELEFANTE JIRAFA COCODRILO PINGÜINO CANGURO TIBURÓN DELFÍN MURCIÉLAGO ARDILLA HIPOPÓTAMO RINOCERONTE CAMALEÓN LECHUZA FLAMENCO MEDUSA PULPO TORTUGA ERIZO CEBRA GORILA LIBÉLULA SALAMANDRA ÁGUILA CANARIO HORMIGA BALLENA NUTRIA MAPACHE PEREZOSO ORNITORRINCO ARMADILLO KOALA SURICATA TUCÁN CARACOL LUCIÉRNAGA ESCARABAJO CIERVO JABALÍ LINCE|CABALLITO DE MAR|OSO PANDA|PAVO REAL|ESTRELLA DE MAR'],
    lugares:['Lugares','BIBLIOTECA MONTAÑA PALACIO CASTILLO OCÉANO VOLCÁN DESIERTO MERCADO TEMPLO RESTAURANTE CARRETERA CATEDRAL FARO PLAYA ISLA CASCADA MUSEO ESTADIO HOSPITAL PANADERÍA ACUARIO ZOOLÓGICO RASCACIELOS PUERTO SELVA GLACIAR CUEVA MIRADOR ACANTILADO OASIS ARRECIFE BOSQUE PRADERA AYUNTAMIENTO MERCADILLO OBSERVATORIO PLANETARIO MUELLE VIÑEDO MONASTERIO|PLAZA MAYOR|ESTACIÓN DE TREN|PARQUE DE ATRACCIONES'],
    mundo:['Países y ciudades','COREA SEÚL JAPÓN MADRID BARCELONA ARGENTINA MÉXICO PORTUGAL ITALIA FRANCIA ALEMANIA AUSTRALIA CANADÁ MARRUECOS EGIPTO ISLANDIA NORUEGA TAILANDIA VIETNAM BRASIL CHILE PERÚ COLOMBIA LONDRES PARÍS ROMA TOKIO BUSAN LISBOA GRECIA IRLANDA ESCOCIA SUECIA FINLANDIA CROACIA TURQUÍA INDIA CHINA INDONESIA FILIPINAS SINGAPUR SUDÁFRICA KENIA CUBA URUGUAY VENEZUELA SEVILLA VALENCIA BILBAO GRANADA|NUEVA YORK|NUEVA ZELANDA'],
    cosas:['Cosas','GUITARRA ORDENADOR TELÉFONO CAMISETA PARAGUAS BICICLETA CALENDARIO PELÍCULA CANCIÓN FOTOGRAFÍA LINTERNA TIJERAS ESPEJO CUADERNO BOLÍGRAFO RELOJ PATINETE NEVERA LAVADORA TOSTADORA SACACORCHOS PRISMÁTICOS CHUBASQUERO CREMALLERA PAJARITA CARGADOR ALFOMBRA PERCHA GRAPADORA BOMBILLA ENCHUFE PORTÁTIL ALTAVOZ CAFETERA BATIDORA SARTÉN CUCHARA TENEDOR EDREDÓN BUFANDA CALCETINES|CEPILLO DE DIENTES|GAFAS DE SOL']};
  const words=k=>{const[a,...multi]=CAT[k][1].split('|');return a.split(' ').concat(multi)};
  const HINTS=['Cosa','Animal','Lugar','Comida','Persona','Película o serie','Otro'];
  const ROWS=['QWERTYUIOP','ASDFGHJKLÑ','ZXCVBNM'];
  const isL=ch=>/[A-ZÑ]/.test(norm(ch));
  let mode=store.get('hgmode','1p'),cat=store.get('hgcat','all'),st=null,ph='play',draft='',draftHint=0,peek=false;
  let sc=store.get('hg2',{p:[0,0],setter:0});
  const PARTS=['<circle cx="112" cy="48" r="12"/>','<path d="M112 60v36"/>','<path d="M112 70l-16 14"/>','<path d="M112 70l16 14"/>','<path d="M112 96l-13 22"/>','<path d="M112 96l13 22"/>'];
  el.innerHTML=`<div class="head"><div class="stat" id="hs"></div></div>${seg('mode',[['1p','Solo|MANDO A DISTANCIA'],['2p','Dos jugadores']],mode)}<div id="hx"></div>`;
  const hx=$(el,'#hx');
  const stats=()=>{$(el,'#hs').innerHTML=mode==='1p'?chip('h1','Racha',store.get('hgstreak',0))+chip('h2','Mejor racha',store.get('hgbest',0))+chip('h3','Acertadas',store.get('hgwins',0))
    :`<div class="chip${sc.setter===1&&ph!=='setup'?' hgon':''}"><b>${sc.p[0]}</b><span>${A.P(1)}</span></div><div class="chip${sc.setter===0&&ph!=='setup'?' hgon':''}"><b>${sc.p[1]}</b><span>${A.P(2)}</span></div>`};
  const kbHTML=(extra)=>`<div class="kb hgk" id="kb">${ROWS.map((r,i)=>`<div>${i===2&&extra?`<button class="wide" data-k="SP">Espacio</button>`:''}${[...r].map(k=>{const s=st&&ph==='play'?(st.got.has(k)?'hk-ok':st.bad.has(k)?'hk-no':''):'';return `<button data-k="${k}" class="${s}" ${s?'disabled':''}>${k}</button>`}).join('')}${i===2&&extra?`<button class="wide" data-k="DEL" aria-label="Borrar">⌫</button>`:''}</div>`).join('')}</div>`;
  const tiles=(w,show)=>w.split(' ').map(word=>`<span class="hw">${[...word].map(ch=>isL(ch)?`<i class="${show(ch)?'on':''}">${show(ch)?ch:''}</i>`:`<i class="sy">${ch}</i>`).join('')}</span>`).join('');
  const svg=(n,lost,won)=>`<svg viewBox="0 0 160 150" class="hgsvg${lost?' lost':''}${won?' won':''}" aria-hidden="true"><g class="gal"><path d="M14 140h86M34 140V10h78v20M34 36l24-26"/></g><g class="man">${PARTS.slice(0,n).map((p,i)=>p.replace('/>',` class="pt${i===n-1&&!won&&!lost?' new':''}"/>`)).join('')}${lost?'<path class="eye" d="M106 44l4 4M110 44l-4 4M114 44l4 4M118 44l-4 4"/>':''}${won&&n?'<path class="eye" d="M106 52q6 5 12 0"/>':''}</g></svg>`;
  /* ---- partida ---- */
  const newWord=()=>{let k=cat;if(k==='all'){const ks=Object.keys(CAT);k=ks[Math.random()*ks.length|0]}const L=words(k),recent=store.get('hgrecent',[]);let w,t=0;do{w=L[Math.random()*L.length|0];t++}while(recent.includes(w)&&t<30);
    store.set('hgrecent',[w,...recent].slice(0,40));return{w,label:CAT[k][0]}};
  const begin=(w,label)=>{st={w,label,got:new Set(),bad:new Set(),hint:false,done:false};ph='play';render()};
  const fresh=()=>{if(mode==='1p'){const{w,label}=newWord();begin(w,label)}else{ph='setup';draft='';draftHint=0;peek=false;render()}};
  const need=()=>new Set([...norm(st.w)].filter(c=>/[A-ZÑ]/.test(c)));
  const show=ch=>st.got.has(norm(ch))||st.done;
  const guess=k=>{if(ph!=='play'||st.done||st.got.has(k)||st.bad.has(k))return;const hit=need().has(k);(hit?st.got:st.bad).add(k);hit?sfx.good():(sfx.bad(),A.buzz(30));check();render()};
  const check=()=>{const won=[...need()].every(c=>st.got.has(c)),lost=st.bad.size>=6;if(!won&&!lost)return;st.done=true;st.won=won;
    if(mode==='1p'){if(won){const s=store.get('hgstreak',0)+1;store.set('hgstreak',s);store.set('hgwins',store.get('hgwins',0)+1);const nb=s>store.get('hgbest',0);if(nb)store.set('hgbest',s);win(nb&&s>1?`¡Récord de racha: ${s}!`:'¡Acertada!')}else{store.set('hgstreak',0);sfx.lose()}}
    else{const g=1-sc.setter;sc.p[won?g:sc.setter]++;A.duel((won?g:sc.setter)+1);store.set('hg2',sc);if(won)win(`¡Punto para ${A.P(g+1)}!`);else{sfx.lose();toast(`Punto para ${A.P(sc.setter+1)}`)}}};
  const hint=()=>{if(ph!=='play'||st.done||st.hint||st.bad.size>=5)return;const left=[...need()].filter(c=>!st.got.has(c));if(!left.length)return;st.hint=true;st.got.add(left[Math.random()*left.length|0]);st.bad.add('·');sfx.pop();check();render()};
  /* ---- pantallas ---- */
  const render=()=>{stats();
    if(ph==='setup'){const g=1-sc.setter;
      hx.innerHTML=`<div class="hgset"><div class="hgwho"><b>${A.P(sc.setter+1)}</b>, escribe la palabra secreta</div><p class="hgsub">Que ${A.P(g+1)} no mire la pantalla</p>
        <div class="hgdraft${draft?'':' empty'}" id="dr">${draft?tiles(draft,()=>peek):'Escribe con el teclado de abajo'}<button class="eye2" id="pk" aria-label="${peek?'Ocultar':'Mostrar'} la palabra">${peek?'<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>':'<svg viewBox="0 0 24 24"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.6 6.6C3.8 8.4 2 12 2 12s4 7 10 7a9.6 9.6 0 0 0 4.4-1.1"/></svg>'}</button></div>
        <div class="hgcats">${HINTS.map((h,i)=>`<button data-h="${i}" class="${i===draftHint?'on':''}">${h}</button>`).join('')}</div>
        ${kbHTML(true)}<div class="bar"><button class="btn pri" id="ok" ${[...draft].filter(isL).length<2?'disabled':''}>Listo, pasar el móvil</button></div></div>`;return}
    if(ph==='cover'){const g=1-sc.setter;hx.innerHTML=`<div class="hgcover"><div class="hgph"><svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg></div><b>Pasa el móvil a ${A.P(g+1)}</b><p>La palabra está guardada. Pista: <em>${HINTS[draftHint]}</em></p><button class="btn pri" id="rd">Soy ${A.P(g+1)}, ¡a jugar!</button></div>`;return}
    const n=Math.min(6,st.bad.size),lost=st.done&&!st.won;
    hx.innerHTML=`${mode==='1p'?`<div class="hgcats sc">${[['all','Todas'],...Object.entries(CAT).map(([k,v])=>[k,v[0]])].map(([k,l])=>`<button data-c="${k}" class="${cat===k?'on':''}">${l}</button>`).join('')}</div>`:''}
      <div class="hgcard${lost?' lost':''}${st.done&&st.won?' won':''}">${svg(n,lost,st.done&&st.won)}<div class="hginfo"><small>${mode==='1p'?st.label:'Pista: '+st.label}</small><div class="lives">${Array.from({length:6},(_,i)=>`<i class="${i<6-n?'on':''}"></i>`).join('')}</div><b>${st.done?(st.won?'¡Acertada!':'¡Ahorcado!'):`${6-n} ${6-n===1?'vida':'vidas'}`}</b></div></div>
      <div class="hgword${st.done?(st.won?' won':' lost'):''}">${tiles(st.w,show)}</div>
      ${st.done?`<div class="bar"><button class="btn pri" id="nx">${mode==='1p'?'Otra palabra':`Siguiente ronda: escribe ${A.P(2-sc.setter)}`}</button></div>`
      :`${kbHTML(false)}<div class="bar"><button class="btn" id="ht" ${st.hint||st.bad.size>=5?'disabled':''}>Pista (−1 vida)</button>${mode==='1p'?'<button class="btn" id="sk">Saltar</button>':''}</div>`}`};
  hx.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.c){cat=b.dataset.c;store.set('hgcat',cat);sfx.tap();if(!st||st.done||!st.got.size&&!st.bad.size)fresh();else{render();toast('La próxima palabra será de esta categoría')}return}
    if(b.dataset.h){draftHint=+b.dataset.h;sfx.tap();render();return}
    if(b.id==='pk'){peek=!peek;render();return}
    if(b.id==='ok'){draft=draft.trim().replace(/\s+/g,' ');if([...draft].filter(isL).length<2)return;ph='cover';sfx.pop();render();return}
    if(b.id==='rd'){begin(draft,HINTS[draftHint]);sfx.whoosh&&sfx.whoosh();return}
    if(b.id==='nx'){if(mode==='2p'){sc.setter=1-sc.setter;store.set('hg2',sc)}fresh();return}
    if(b.id==='ht'){hint();return}
    if(b.id==='sk'){store.set('hgstreak',0);st.done=true;st.won=false;sfx.lose();render();return}
    const k=b.dataset.k;if(!k)return;
    if(ph==='setup'){if(k==='DEL')draft=draft.slice(0,-1);else if(k==='SP'){if(draft&&!draft.endsWith(' ')&&draft.length<24)draft+=' '}else if(draft.length<24)draft+=k;sfx.tap();render();return}
    guess(k)};
  $(el,'[data-seg=mode]').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.v;store.set('hgmode',mode);segOn(el,'mode',mode);fresh()};
  A.keyH=e=>{const k=e.key==='Backspace'?'DEL':e.key===' '?'SP':e.key==='Enter'?'ENT':norm(e.key);
    if(ph==='setup'){if(k==='ENT'){const ok=$(el,'#ok');if(ok&&!ok.disabled)ok.click();return}if(k==='DEL'||k==='SP'||/^[A-ZÑ]$/.test(k)){e.preventDefault();const b=document.createElement('button');b.dataset.k=k;hx.appendChild(b);b.click();b.remove()}return}
    if(ph==='play'&&/^[A-ZÑ]$/.test(k))guess(k)};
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
G.simon={name:'Eco de colores',d:'Repite la secuencia de luces y sonidos',p:'1',ac:'jade',cat:'mente',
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
  const SU=['♠\uFE0E','♥\uFE0E','♦\uFE0E','♣\uFE0E'],RK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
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
  const draw=()=>{store.set('sv_sol',s&&!s.won?{s,el:s.t0?Date.now()-s.t0:0}:null);const g=4,W=fe.clientWidth-12,cw=Math.floor((W-6*g)/7),ch=cw*1.4;fe.style.setProperty('--cw',cw+'px');fe.style.setProperty('--g',g+'px');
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
  const ro=new ResizeObserver(()=>draw());(()=>{const v=store.get('sv_sol',null);if(v&&v.s&&!v.s.won){s=v.s;if(v.el)s.t0=Date.now()-v.el;hist=[];draw();toast('Partida recuperada')}else deal()})();ro.observe(fe);
  return()=>{clearInterval(tick);clearInterval(auto);ro.disconnect()}}};
})();
