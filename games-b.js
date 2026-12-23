/* Palabras, memoria, lógica y cartas */
(()=>{
const A=ARC,{store,shuf,clamp,$,fmt,seg,segOn,chip,head,norm,sfx,win,toast,record,finish,I,G}=A;

/* ===== Parejas ===== */
G.mem={name:'Parejas',d:'Encuentra las cartas iguales, solo o por turnos',p:'1–2',ac:'rose',cat:'mente',
  help:'Da la vuelta a dos cartas: si son iguales, te las quedas. A dos jugadores, si aciertas repites turno. Puedes jugar con las pegatinas de los juegos o con banderas, que llevan debajo el nombre del país.',
  rec:()=>{const b=store.get('membest_normal',0);return b?'Récord '+b+' intentos':''},
  mount(el){
  const SY='España:ES|Portugal:PT|Francia:FR|Alemania:DE|Italia:IT|Reino Unido:GB|Grecia:GR|Suiza:CH|Suecia:SE|Noruega:NO|Turquía:TR|EE. UU.:US|Canadá:CA|México:MX|Brasil:BR|Argentina:AR|Chile:CL|Cuba:CU|Jamaica:JM|Uruguay:UY|Japón:JP|Corea del Sur:KR|China:CN|India:IN|Vietnam:VN|Sudáfrica:ZA|Egipto:EG|Marruecos:MA|Kenia:KE|Australia:AU'.split('|').map(x=>x.split(':')).map(([n,c])=>[A.flag(c),n]);
  const PIC=['snake','plane','fruit','pop','hoop','dice','golf','darts','gems','chess','rush','knife','pen','caps','simon','moles','sort','peaks','toss','jump','bowl','cave'].filter(k=>G[k]);
  const cfg={facil:[4,3],normal:[4,4],dificil:[4,5],experto:[5,6]};
  let lv=store.get('memlv','normal'),mode=store.get('memmode','1p'),deck=store.get('memdeck','pic')==='ban'&&A.flags()?'ban':'pic',cards,set,up,done,moves,turn,pts,lock,timer;
  el.innerHTML=`<div class="head"><div class="stat" id="sts"></div></div>`+seg('mode',[['1p','Un jugador'],['2p','Dos jugadores']],mode)+seg('lv',[['facil','12 cartas'],['normal','16'],['dificil','20'],['experto','30']],lv)+
    `<div class="shell"><div class="mem" id="mg"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="dk"></button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const g=$(el,'#mg');
  const deal=()=>{clearTimeout(timer);const[c,r]=cfg[lv],n=c*r;set=deck==='pic'?shuf(PIC.slice()).slice(0,n/2):shuf(SY.slice()).slice(0,n/2);cards=shuf(set.flatMap((s,k)=>[k,k]));up=[];done=new Set();moves=0;turn=1;pts={1:0,2:0};lock=false;
    g.style.gridTemplateColumns=`repeat(${c},minmax(0,1fr))`;g.className='mem n'+c;$(el,'#dk').textContent=deck==='pic'?'Con banderas':'Con pegatinas';$(el,'#dk').hidden=!A.flags();
    g.innerHTML=cards.map((k,i)=>`<button data-i="${i}" aria-label="Carta ${i+1}"><span class="k"></span>${deck==='pic'?`<span class="f pic" style="--ac:var(--${G[set[k]].ac})">${A.art(set[k])}</span>`:`<span class="f ban"><b>${set[k][0]}</b><small>${set[k][1]}</small></span>`}</button>`).join('');draw()};
  const draw=()=>{[...g.children].forEach((b,i)=>{b.className=done.has(i)?'ok':up.includes(i)?'up':''});
    const end=done.size===cards.length,b=store.get('membest_'+lv,0);
    $(el,'#sts').innerHTML=mode==='1p'?chip('mv','Intentos',moves)+chip('qd','Quedan',(cards.length-done.size)/2)+chip('bb','Récord',b||'–'):chip('j1',A.P(1),pts[1]).replace('class="chip"',`class="chip${turn===1&&!end?' hgon':''}"`)+chip('j2',A.P(2),pts[2]).replace('class="chip"',`class="chip${turn===2&&!end?' hgon':''}"`);
    $(el,'#st').textContent=end?(mode==='1p'?`¡Completado en ${moves} intentos!`:pts[1]===pts[2]?'¡Empate!':`${pts[1]} a ${pts[2]}`):mode==='2p'?`Turno de ${A.P(turn)}`:'Encuentra las parejas iguales'};
  const pick=i=>{if(done.has(i)||up.includes(i)&&!lock)return;if(lock){clearTimeout(timer);flipBack();if(up.includes(i))return}up.push(i);sfx.tap();
    if(up.length===2){moves++;const[a,b]=up;
      if(cards[a]===cards[b]){done.add(a);done.add(b);pts[turn]++;up=[];sfx.good();
        if(done.size===cards.length){if(mode==='1p'){const nr=record('membest_'+lv,moves,true);win(nr?'¡Récord: '+moves+' intentos!':'¡Todas las parejas!')}else if(pts[1]===pts[2])A.tie('Empate a '+pts[1]);else{const w=pts[1]>pts[2]?1:2;A.duel(w);win(`¡Gana ${A.P(w)}!`)}}}
      else{lock=true;timer=setTimeout(()=>{flipBack();draw()},950)}}
    draw()};
  /* si se toca otra carta antes de que se tapen, no hace falta esperar */
  const flipBack=()=>{up=[];lock=false;if(mode==='2p')turn=3-turn};
  g.onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.i)};
  $(el,'[data-seg=mode]').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.v;store.set('memmode',mode);segOn(el,'mode',mode);deal()};
  $(el,'[data-seg=lv]').onclick=e=>{const b=e.target.closest('button');if(!b)return;lv=b.dataset.v;store.set('memlv',lv);segOn(el,'lv',lv);deal()};
  $(el,'#dk').onclick=()=>{if(up.length||done.size&&done.size<cards.length){toast('Acaba esta partida para cambiar de cartas');return}deck=deck==='pic'?'ban':'pic';store.set('memdeck',deck);sfx.tap();deal()};
  $(el,'#nw').onclick=deal;deal();
  return()=>clearTimeout(timer)}};

/* ===== Palabra ===== */
const W5='ABEJA ABONO ABRIL ABRIR ABUSO ACASO ACERA ACERO ACIDO ACTOR AGUAS AGUJA AHORA AIREO AJENO ALBUM ALDEA ALETA ALGAS ALMAS ALTAR ALTOS AMADO AMAGO AMBAR AMBOS AMIGO ANCHO ANDAR ANDEN ANGEL ANIME ANIMO ANTES ANTRO ANUAL APOYO APURO ARABE ARADO ARAÑA ARBOL ARCOS ARDER ARDOR ARENA ARMAR AROMA ARPON ARROZ ARTES ASADO ASILO ASPAS ASTRO ATAJO ATAUD ATLAS ATOMO ATRAS AUDAZ AUDIO AULAS AUTOR AVION AVISO AYUDA AYUNO AZADA AZOTE BACHE BAHIA BAILE BAJAR BAJOS BALAS BALDE BALON BALSA BANCA BANCO BANDA BANDO BANJO BARBA BARCA BARCO BARRA BARRO BASES BASTA BASTO BATIR BAÑAR BEBER BELLO BESAR BICHO BINGO BISEL BIZCO BLUSA BOCAS BODAS BOLAS BOLSA BOLSO BOMBA BORDE BOTAR BOTAS BOTON BOXEO BRASA BRAVA BRAVO BRAZO BREVE BRISA BROCA BROMA BROTE BRUJA BRUJO BRUMA BRUTO BUCAL BUCEO BUENO BUFON BULTO BURLA BURRO BUSCA BUZON CABLE CABRA CACAO CACHO CAIDA CAJON CALAR CALCO CALDO CALLE CALMA CALOR CALVO CAMAS CAMPO CANAL CANAS CANOA CANTO CAPAS CAPAZ CARAS CARGO CARNE CARPA CARRO CARTA CASAS CASCO CASPA CASTA CAUSA CAVAR CAZAR CAÑON CEBRA CEDER CEJAS CELDA CELOS CENAR CENSO CERCA CERCO CERDO CERRO CESTA CESTO CHAPA CHICO CHINO CHIVO CHOZA CIEGO CIELO CIFRA CINCO CINTA CIRCO CISNE CITAR CIVIL CLARA CLARO CLASE CLAVE CLAVO CLIMA CLORO COBRA COBRE COCER COCHE COCOS CODOS COJIN COLAR COLMO COLOR COMER COMIC COMUN CONDE COPAS COPIA CORAL CORTE CORTO COSAS COSER COSTA COSTE CREAR CREDO CREER CREMA CROMO CRUCE CRUDA CRUDO CRUEL CUAJO CUBOS CUERO CUEVA CULPA CULTO CUPON CURAR CURSO CURVA DADOS DAMAS DANZA DATOS DEBER DEBIL DECIR DEDOS DEJAR DELTA DENSO DEUDA DICHA DICHO DIETA DIOSA DISCO DUCHA DUDAR DUELO DUEÑO DULCE DURAR DURAS DUROS EBANO ECHAR ELITE ENANO ENERO ENOJO ENVIO EPOCA ERROR ESQUI ESTAR ETAPA EUROS EXITO EXTRA FALLO FALSO FALTA FANGO FARDO FAROL FARSA FAUNA FAVOR FECHA FELIZ FERIA FEROZ FERRY FIBRA FICHA FIDEO FIERA FILAS FINAL FINCA FIRMA FIRME FLACO FLOJO FLORA FLOTA FLUIR FLUOR FOBIA FONDO FORMA FORRO FOTON FRASE FRENO FRESA FRITO FRUTA FUEGO FUERA FUGAZ FUMAR FUNDA FURIA FUSIL FUTON GAFAS GAITA GALAS GALLO GANAR GANAS GANGA GANSO GARRA GARZA GASTO GATOS GEMIR GENIO GENTE GESTO GIRAR GLOBO GOLFO GOLPE GOMAS GORRA GORRO GOTAS GOZAR GRADO GRANO GRASA GRAVE GRIFO GRIPE GRITO GRUPO GRUTA GUAPA GUAPO GUIAR GUION GUSTO HABER HABIL HABLA HACER HACHA HACIA HASTA HECHO HELAR HERIR HEROE HIELO HIGOS HIJAS HIJOS HILOS HIMNO HOGAR HOJAS HONGO HONOR HORAS HORNO HOTEL HUECO HUESO HUEVO HUIDA HUMOR HUMOS IDEAL IDEAS IGUAL IMPAR INDIO ISLAS ISTMO JABON JAMAS JAMON JARRA JAULA JEFES JEREZ JOVEN JOYAS JUDIA JUEGO JUGAR JUGOS JULIO JUNCO JUNIO JUNTO JURAR JUSTO KARMA KOALA LABIO LABOR LADOS LAGOS LAMER LAPIZ LARGA LARGO LARVA LASER LATAS LATIN LAVAR LAZOS LECHE LEGAL LEJOS LEMUR LENTE LENTO LEONA LETAL LETRA LEYES LIBRE LIBRO LICOR LIDER LIMAR LIMBO LIMON LINDA LINDO LINEA LITRO LLAMA LLANO LLAVE LLENA LLENO LOBOS LOCAL LOMOS LONJA LOTES LUCES LUCHA LUCIR LUGAR LUNAR LUNES LUPAS MACHO MADRE MAGIA MAGMA MALLA MALOS MALTA MAMBO MANCO MANDO MANGO MANIA MANOS MANSO MANTA MAPAS MARCA MARCO MAREA MARZO MASAS MATAR MATIZ MAYOR MEDIA MEDIO MEDIR MEJOR MELON MENOR MENOS MENTA MENTE MESAS MESES METAL METAS METER METRO MIEDO MIMAR MIMOS MINAS MIRAR MISAS MISMO MITAD MITIN MIXTO MODAS MODOS MOJAR MOLDE MOLER MOMIA MONJA MONJE MONOS MONTE MORAL MORIR MORSA MOSCA MOSTO MOTEL MOTOR MOTOS MOVER MOVIL MUCHO MUDAR MUECA MUELA MULTA MUNDO MUSEO MUSGO MUSLO MUTUO MUÑON NACER NADAR NADIE NAIPE NARIZ NASAL NATAL NAVAL NAVES NECIO NEGAR NIETA NIETO NIEVE NIVEL NIÑOS NOBLE NOCHE NOGAL NORMA NORTE NOTAR NOTAS NOVIA NOVIO NUBES NUERA NUEVE NUEVO NUNCA OBESO OBRAS OBVIO OCASO ODIAR OJERA OLIVA OLIVO OLLAS OLMOS ONDAS OPERA OPTAR ORDEN OREJA ORUGA OSADO OSTRA OTOÑO OTROS OVEJA OXIDO OZONO PADRE PAGAR PAGOS PAJAR PALMA PALMO PALOS PANAL PANDA PANEL PAPAS PAPEL PARAR PARDO PARED PARRA PARTE PASAR PASAS PASEO PASTA PASTO PATAS PATIN PATIO PAUSA PAVOR PAÑAL PEAJE PECAS PECES PECHO PEDAL PEDIR PEGAR PEINE PELAR PELEA PELOS PENAL PENAS PERAS PERLA PERRO PESAR PESCA PESOS PIANO PICAR PICOS PIEZA PILAR PILAS PILLO PINAR PINOS PINZA PIPAS PISAR PISOS PISTA PIZZA PLACA PLAGA PLANA PLANO PLATA PLATO PLAYA PLAZA PLAZO PLOMO PLUMA POBRE PODER PODIO POEMA POETA POLAR POLEA POLEN POLLO POLVO PONER PORRA POSTE POTRO PRADO PRESA PRESO PRIMA PRIMO PRISA PROFE PROSA PUDIN PULGA PULIR PULPO PULSO PUNTA PUNTO PUROS PUZLE PUÑAL QUEJA QUESO QUIEN RABIA RADAR RADIO RAMAS RAMOS RAMPA RANGO RAPAZ RAPTO RARAS RASGO RATAS RATON RATOS RAYAS RAYOS RAZON RECTA RECTO REDES REGAR REGLA REINA REINO RELOJ REMAR REMOS RENTA RESTO REZAR REÑIR RIEGO RIFLE RIGOR RIMAR RIMAS RISAS RITMO RIVAL RIÑON ROBAR ROBLE ROBOT ROCAS ROCIO RODAR RODEO ROGAR ROJOS ROMBO RONDA ROPAS ROSAL ROSAS ROSCA ROTAR RUBIA RUBIO RUDOS RUEDA RUGBY RUGIR RUIDO RUINA RUMBA RUMBO RURAL RUTAS SABER SABIO SABLE SABOR SACAR SACOS SALAS SALIR SALON SALSA SALTO SALUD SALVO SAMBA SANAR SANTA SANTO SAPOS SAUCE SAUNA SAVIA SECAR SECTA SEDAL SELVA SENDA SERIO SETAS SEXTO SEÑAL SIDRA SIEGA SIGLO SIGNO SILLA SIMIO SITIO SOBRA SOBRE SOCIO SOLAR SOLOS SONAR SOPAS SORDO SUBIR SUCIO SUDAR SUDOR SUELA SUELO SUEÑO SUMAR SUPER SURCO SUSHI SUSTO TABLA TACOS TALCO TALLA TALLO TALON TANGO TANTO TAPAS TAPIZ TARDE TAREA TARRO TARTA TAZAS TECHO TECLA TEJAS TEJER TELAR TEMAS TEMER TEMOR TEMPO TENER TENIS TENOR TENUE TERCO TERMO TESIS TEXTO TEÑIR TIBIA TIBIO TIGRE TILDE TIMON TINTA TINTO TIPOS TIRAR TITAN TOCAR TOMAR TONTO TOQUE TOROS TORPE TORRE TORSO TORTA TOSCO TOSER TOTAL TRAGO TRAJE TRAMA TRAPO TRATO TRECE TRIBU TRIGO TRINO TRIPA TRONO TROPA TROTE TRUCO TRUFA TUBOS TUMBA TUMOR TUNEL TURBO TURCA TURCO TURNO TUTOR ULTRA UNICO UNIDO UNION URNAS USADO USUAL VACAS VACIO VAGON VALER VALLA VALLE VALOR VAPOR VARON VASOS VASTO VEJEZ VELAS VELOZ VENAS VENDA VENIR VENTA VERBO VERDE VERJA VERSO VIAJE VIDAS VIDEO VIEJO VIGOR VILLA VINOS VIOLA VIRUS VISTA VITAL VIUDA VIUDO VIVIR VIVOS VOCAL VOLAR VOTAR VOTOS VUELO YATES YEGUA YEMAS YERMO YERNO YOGUR YUGOS ZANJA ZARPA ZONAS ZORRA ZORRO ZUMBA ZUMOS ZURDO'.split(' ');
const KB=['QWERTYUIOP','ASDFGHJKLÑ','ZXCVBNM'];
const OKI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
G.word={name:'Palabra',d:'Adivina la palabra secreta en seis intentos',p:'1',ac:'jade',cat:'mente',
  help:'Escribe palabras de 5 letras que existan en español. Verde: la letra está en su sitio. Amarillo: está en la palabra, pero en otro sitio. Gris: no está. Hay casi mil palabras secretas y no se repiten hasta que hayan salido muchas.',
  rec:()=>{const s=store.get('wdstats',null);return s&&s.w?s.w+' ganadas':''},
  mount(el){
  let ans,rows,cur,done,ks,rev=-1,stats=store.get('wdstats',{w:0,p:0,r:0}),T=0;
  const score=(g,a)=>{const r=Array(5).fill('no'),Aa=[...a],Gs=[...g],left={};
    for(let i=0;i<5;i++){if(Gs[i]===Aa[i])r[i]='ok';else left[Aa[i]]=(left[Aa[i]]||0)+1}
    for(let i=0;i<5;i++)if(r[i]!=='ok'&&left[Gs[i]]){r[i]='in';left[Gs[i]]--}return r};
  el.innerHTML=head('',chip('wn','Ganadas',0)+chip('rc','Racha',0)+chip('mr','Mejor racha',0))+`<div class="shell pap wds"><div class="wd" id="wd"></div></div><div class="status" id="st" aria-live="polite"></div><div class="kb" id="kb"></div><div class="bar" id="wb" hidden><button class="btn pri" id="nw">Otra palabra</button></div>`;
  const learn=g=>{const sc=score(g,ans);[...g].forEach((c,i)=>{const o=ks[c],n=sc[i];if(o!=='ok'&&!(o==='in'&&n==='no'))ks[c]=n});return sc};
  const save=()=>store.set('wdsv',done?null:{ans,rows,cur});
  const fresh=()=>{const rc=store.get('wdrec',[]);let t=0;do{ans=W5[Math.random()*W5.length|0]}while(rc.includes(ans)&&t++<60);store.set('wdrec',[ans,...rc].slice(0,400));rows=[];cur='';done=false;ks={};rev=-1;save();draw('Escribe una palabra de 5 letras')};
  const draw=m=>{$(el,'#wd').innerHTML=Array.from({length:6},(_,r)=>{const g=r<rows.length?rows[r]:r===rows.length&&!done?cur:'',sc=r<rows.length?score(g,ans):null,L=[...g];
      return `<div class="${r===rev?'rv':''}">${Array.from({length:5},(_,i)=>`<span class="${sc?sc[i]:L[i]?'f':''}" style="${r===rev?`animation-delay:${i*110}ms`:''}">${L[i]||''}</span>`).join('')}</div>`}).join('');
    $(el,'#kb').innerHTML=KB.map((r,i)=>`<div>${i===2?`<button class="wide go" data-k="ENTER" aria-label="Enviar" ${[...cur].length===5?'':'data-off'}>${OKI}</button>`:''}${[...r].map(k=>`<button data-k="${k}" class="${ks[k]||''}">${k}</button>`).join('')}${i===2?`<button class="wide" data-k="DEL" aria-label="Borrar">${A.BKS}</button>`:''}</div>`).join('');
    $(el,'#kb').hidden=done;$(el,'#wb').hidden=!done;$(el,'#wn').textContent=stats.w;$(el,'#rc').textContent=stats.r;$(el,'#mr').textContent=stats.mr||stats.r;if(m!=null)$(el,'#st').textContent=m};
  const no=m=>{draw(m);const row=$(el,'#wd').children[rows.length];if(row){row.classList.remove('shake');void row.offsetWidth;row.classList.add('shake')}sfx.bad()};
  const key=k=>{if(done)return;const L=[...cur];rev=-1;
    if(k==='DEL'){cur=L.slice(0,-1).join('');save();draw('');return}
    if(k==='ENTER'){if(L.length<5){no('Faltan letras');return}
      const D=window.W5SET||(window.W5SET=new Set((window.W5DICT||'').split(' ').concat(W5)));if(!D.has(cur)){no('Esa palabra no está en el diccionario');return}if(rows.includes(cur)){no('Esa ya la has probado');return}
      const sc=learn(cur);rows.push(cur);cur='';rev=rows.length-1;
      if(sc.every(x=>x==='ok')){done=true;stats.w++;stats.p++;stats.r++;stats.mr=Math.max(stats.mr||0,stats.r);store.set('wdstats',stats);save();draw(`En ${rows.length} intento${rows.length>1?'s':''}`);T=setTimeout(()=>win('¡'+ans+'!'),650)}
      else if(rows.length===6){done=true;stats.p++;stats.r=0;store.set('wdstats',stats);save();draw(`Era ${ans}`);T=setTimeout(()=>sfx.lose(),700)}else{save();draw('');sfx.move()}return}
    if(L.length<5){cur+=k;sfx.tap();save();draw('')}};
  $(el,'#kb').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();key(b.dataset.k)}});
  $(el,'#nw').onclick=()=>{clearTimeout(T);sfx.tap();fresh()};
  A.keyH=e=>{if(e.metaKey||e.ctrlKey)return;if(e.key==='Enter')key('ENTER');else if(e.key==='Backspace')key('DEL');else{const k=norm(e.key);if(/^[A-ZÑ]$/.test(k))key(k)}};
  const sv=store.get('wdsv',null);if(sv&&sv.ans&&sv.rows.length){ans=sv.ans;rows=sv.rows;cur=sv.cur||'';done=false;ks={};rows.forEach(learn);draw('Seguimos donde lo dejaste')}else fresh();return()=>clearTimeout(T)}};

/* ===== Ahorcado ===== */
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
  el.innerHTML=`<div class="head"><div class="stat" id="hs"></div></div>${seg('mode',[['1p','Un jugador'],['2p','Dos jugadores']],mode)}<div id="hx"></div>`;
  const hx=$(el,'#hx');
  const stats=()=>{$(el,'#hs').innerHTML=mode==='1p'?chip('h1','Racha',store.get('hgstreak',0))+chip('h2','Mejor racha',store.get('hgbest',0))+chip('h3','Acertadas',store.get('hgwins',0))
    :`<div class="chip${sc.setter===1&&ph!=='setup'?' hgon':''}"><b>${sc.p[0]}</b><span>${A.P(1)}</span></div><div class="chip${sc.setter===0&&ph!=='setup'?' hgon':''}"><b>${sc.p[1]}</b><span>${A.P(2)}</span></div>`};
  const kbHTML=(extra)=>`<div class="kb hgk" id="kb">${ROWS.map((r,i)=>`<div>${i===2&&extra?`<button class="wide" data-k="SP" aria-label="Espacio"><svg viewBox="0 0 24 24"><path d="M4 10v5h16v-5"/></svg></button>`:''}${[...r].map(k=>{const s=st&&ph==='play'?(st.got.has(k)?'hk-ok':st.bad.has(k)?'hk-no':''):'';return `<button data-k="${k}" class="${s}" ${s?'disabled':''}>${k}</button>`}).join('')}${i===2&&extra?`<button class="wide" data-k="DEL" aria-label="Borrar">⌫</button>`:''}</div>`).join('')}</div>`;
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
        ${kbHTML(true)}<div class="bar"><button class="btn pri" id="ok" ${[...draft].filter(isL).length<2?'disabled':''}>Pasar el móvil</button></div></div>`;return}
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
  help:'Toca una ficha que esté en la misma fila o columna que el hueco para deslizarla; si hay varias en medio, se mueven todas. También puedes deslizar el dedo. Ordena del 1 al último. Hay tableros de 3×3, 4×4 y 5×5.',
  rec:()=>{const b=store.get('p15best_4',0)||store.get('p15best_3',0);return b?'Récord '+b+' mov.':''},
  mount(el){
  let n=store.get('p15n',4),b,moves,done;
  el.innerHTML=head('',chip('mv','Movimientos',0)+chip('ok','En su sitio',0)+chip('bb','Récord','–'))+seg('n',[['3','3 × 3'],['4','4 × 4'],['5','5 × 5']],String(n))+
    `<div class="shell"><div class="p15" id="pz"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Mezclar</button></div>`;
  const g=$(el,'#pz'),solved=()=>b.every((v,i)=>v===(i===b.length-1?0:i+1));
  const slide=i=>{const e=b.indexOf(0),er=e/n|0,ec=e%n,r=i/n|0,c=i%n;if(i===e)return false;
    if(r===er){const s=c<ec?-1:1;for(let k=ec;k!==c;k+=s)b[r*n+k]=b[r*n+k+s];b[i]=0;return true}
    if(c===ec){const s=r<er?-1:1;for(let k=er;k!==r;k+=s)b[k*n+c]=b[(k+s)*n+c];b[i]=0;return true}return false};
  const save=()=>store.set('p15sv_'+n,done?null:{b,moves});
  const mix=()=>{b=[...Array(n*n).keys()].map(i=>(i+1)%(n*n));let prev=-1;
    for(let k=0;k<n*n*40;k++){const e=b.indexOf(0),nb=[e-n,e+n,(e%n)?e-1:-1,(e%n<n-1)?e+1:-1].filter(x=>x>=0&&x<n*n&&x!==prev);const p=nb[Math.random()*nb.length|0];prev=e;b[e]=b[p];b[p]=0}
    if(solved())return mix();moves=0;done=false;save();draw()};
  const open=()=>{const s=store.get('p15sv_'+n,null);if(s&&s.b&&s.b.length===n*n){b=s.b;moves=s.moves;done=false;draw()}else mix()};
  const draw=()=>{g.style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;g.dataset.n=n;
    g.innerHTML=b.map((v,i)=>v?`<button data-i="${i}" data-k="${v}" class="${v===i+1?'ok':''}">${v}</button>`:`<button class="e" aria-hidden="true" tabindex="-1"></button>`).join('');
    const bb=store.get('p15best_'+n,0);$(el,'#mv').textContent=moves;$(el,'#ok').textContent=b.filter((v,i)=>v&&v===i+1).length;$(el,'#bb').textContent=bb||'–';
    $(el,'#st').textContent=done?`¡Resuelto en ${moves} movimientos!`:'Las fichas en su sitio se vuelven verdes'};
  const go=i=>{if(done||i<0||i>=n*n)return;A.flip(g,'button[data-k]',()=>{if(!slide(i))return;moves++;sfx.move();if(solved())done=true;save();draw()},110);if(done){const nr=record('p15best_'+n,moves,true);win(nr?'¡Récord: '+moves+' movimientos!':'¡Resuelto!');$(el,'#bb').textContent=store.get('p15best_'+n,0)}};
  g.addEventListener('pointerdown',e=>{const x=e.target.closest('button[data-i]');if(x){e.preventDefault();go(+x.dataset.i)}});
  /* deslizar: se mueve la ficha que puede ir en esa dirección */
  const dir=d=>{const e=b.indexOf(0),c=e%n;go(d===0?(c<n-1?e+1:-1):d===1?(c?e-1:-1):d===2?e+n:e-n)};
  let t0=null;el.addEventListener('pointerdown',e=>{t0=e.target.closest('.shell,button')?null:[e.clientX,e.clientY]});el.addEventListener('pointerup',e=>{if(!t0)return;const dx=e.clientX-t0[0],dy=e.clientY-t0[1];t0=null;if(Math.max(Math.abs(dx),Math.abs(dy))>28)dir(Math.abs(dx)>Math.abs(dy)?(dx>0?1:0):(dy>0?3:2))});
  $(el,'[data-seg=n]').onclick=e=>{const x=e.target.closest('button');if(!x)return;n=+x.dataset.v;store.set('p15n',n);segOn(el,'n',x.dataset.v);open()};
  $(el,'#nw').onclick=mix;
  A.keyH=e=>{const m={ArrowLeft:0,ArrowRight:1,ArrowUp:2,ArrowDown:3}[e.key];if(m!=null){e.preventDefault();dir(m)}};
  open()}};

/* ===== Simón ===== */
G.simon={name:'Eco de colores',d:'Repite la secuencia de luces y sonidos',p:'1',ac:'jade',cat:'mente',
  help:'Mira y escucha la secuencia, luego repítela tocando los colores. Cada ronda añade uno más y va más rápido. Funciona también sin sonido: cada color tiene su dibujo.',
  rec:()=>{const b=store.get('simonbest',0);return b?'Récord ronda '+b:''},
  mount(el){
  const PC=['#ff5b3a','#5b9dff','#ffc53d','#2cc4a0'],F=[329.6,261.6,220,164.8],SH=['<circle cx="12" cy="12" r="7"/>','<path d="M12 4l8 14H4z"/>','<rect x="5" y="5" width="14" height="14" rx="2"/>','<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>'];
  let best=store.get('simonbest',0),seq=[],idx=0,phase='idle',T=[];
  el.innerHTML=head('',chip('lv','Ronda',0)+chip('bs','Récord',best||'–'))+`<div class="shell"><div class="sim" id="sm">${PC.map((c,i)=>`<button data-i="${i}" style="--c:${c}" aria-label="${['Rojo','Azul','Amarillo','Verde'][i]}"><svg viewBox="0 0 24 24">${SH[i]}</svg></button>`).join('')}<i id="hub">▶︎</i></div></div>
    <div class="status" id="st" aria-live="polite">Pulsa «Empezar» y repite los colores</div><div class="bar"><button class="btn pri" id="go">Empezar</button></div>`;
  const pads=[...el.querySelectorAll('#sm button')],hub=$(el,'#hub');
  const later=(f,ms)=>T.push(setTimeout(f,ms));
  const lit=(i,d)=>{const p=pads[i];p.classList.remove('lit');void p.offsetWidth;p.classList.add('lit');sfx.note(F[i],d/1000);later(()=>p.classList.remove('lit'),d)};
  const ui=m=>{$(el,'#lv').textContent=seq.length;$(el,'#bs').textContent=best||'–';if(m!=null)$(el,'#st').textContent=m;hub.textContent=phase==='show'?'···':phase==='input'?`${idx}/${seq.length}`:phase==='wait'?'✓︎':'▶︎';$(el,'#sm').classList.toggle('mine',phase==='input')};
  const show=()=>{phase='show';idx=0;ui('Mira y escucha…');const on=Math.max(230,500-seq.length*18),gap=Math.max(90,190-seq.length*6);
    seq.forEach((c,k)=>later(()=>lit(c,on),600+k*(on+gap)));later(()=>{phase='input';ui('Te toca')},600+seq.length*(on+gap))};
  const next=()=>{seq.push(Math.random()*4|0);show()};
  const start=()=>{T.forEach(clearTimeout);T=[];pads.forEach(p=>p.classList.remove('lit'));seq=[];next()};A.again=start;$(el,'#go').onclick=start;
  $(el,'#sm').addEventListener('pointerdown',e=>{if(e.target===hub&&phase==='idle'){start();return}const b=e.target.closest('button');if(!b||phase!=='input')return;e.preventDefault();const i=+b.dataset.i;lit(i,200);
    if(i!==seq[idx]){phase='idle';const sc=seq.length-1,ok=seq[idx];A.buzz(200);later(()=>lit(ok,500),250);ui('Tocaba el que se ilumina');later(()=>{best=finish(sc,{key:'simonbest',unit:['ronda','rondas'],title:'¡Fallo!'});ui()},700);return}
    idx++;if(idx===seq.length){phase='wait';ui('¡Bien!');later(next,700)}else ui()});
  return()=>T.forEach(clearTimeout)}};

/* ===== Apaga las luces ===== */
G.lights={name:'Apaga luces',d:'Cada toque cambia la luz y sus vecinas',p:'1',ac:'sun',cat:'puzles',
  help:'Al tocar una luz cambian ella y las de arriba, abajo, izquierda y derecha. Deja el tablero a oscuras. Arriba ves el mínimo de toques. Si te atascas, la pista marca una luz que hay que tocar.',
  rec:()=>{const n=store.get('lolv',1);return n>1?'Nivel '+n:''},
  mount(el){
  let level=store.get('lolv',1),b,moves,done,start,min,hint=-1;
  el.innerHTML=head('',chip('nv','Nivel',level)+chip('mv','Toques',0)+chip('mn','Mínimo',0))+`<div class="shell"><div class="lo" id="lo"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="bar"><button class="btn" id="rs">Reiniciar</button><button class="btn" id="hn">Pista</button><button class="btn pri" id="nx" hidden>Siguiente nivel</button></div>`;
  const nbr=i=>{const r=i/5|0,c=i%5;return[[0,0],[1,0],[-1,0],[0,1],[0,-1]].map(([dr,dc])=>[r+dr,c+dc]).filter(([y,x])=>y>=0&&y<5&&x>=0&&x<5).map(([y,x])=>y*5+x)},N=[...Array(25).keys()].map(nbr);
  const press=(a,i)=>N[i].forEach(j=>a[j]=!a[j]);
  /* la primera fila decide el resto: se prueban sus 32 combinaciones y se queda la solución más corta */
  const solve=a0=>{let bestS=null;for(let m=0;m<32;m++){const a=a0.slice(),P=[];for(let c=0;c<5;c++)if(m>>c&1){press(a,c);P.push(c)}for(let i=5;i<25;i++)if(a[i-5]){press(a,i);P.push(i)}if(!a.some(Boolean)&&(!bestS||P.length<bestS.length))bestS=P}return bestS||[]};
  const gen=()=>{const want=Math.min(3+Math.floor(level*.8),15);let a,s,t=0;do{a=Array(25).fill(false);shuf([...Array(25).keys()]).slice(0,want).forEach(i=>press(a,i));s=solve(a)}while((!s.length||s.length<Math.min(want,12)-2)&&t++<40);start=a.slice();b=a;min=s.length;moves=0;done=false;hint=-1;draw()};
  const draw=()=>{const L=$(el,'#lo');if(L.children.length!==25)L.innerHTML=b.map((_,i)=>`<button data-i="${i}"></button>`).join('');[...L.children].forEach((x,i)=>{x.className=(b[i]?'on':'')+(i===hint?' hnt':'');x.setAttribute('aria-label',`Luz ${i+1} ${b[i]?'encendida':'apagada'}`)});
    $(el,'#nv').textContent=level;$(el,'#mv').textContent=moves;$(el,'#mn').textContent=min;$(el,'#rs').hidden=$(el,'#hn').hidden=done;$(el,'#nx').hidden=!done;const k=b.filter(Boolean).length;$(el,'#st').textContent=done?(moves<=min?'¡Perfecto, en el mínimo de toques!':`Resuelto en ${moves} toques`):hint>=0?'Toca la luz marcada':`Queda${k===1?'':'n'} ${k} ${k===1?'luz encendida':'luces encendidas'}`};
  $(el,'#lo').addEventListener('pointerdown',e=>{const x=e.target.closest('button');if(!x||done)return;e.preventDefault();press(b,+x.dataset.i);hint=-1;moves++;sfx.tap();if(!b.some(Boolean)){done=true;store.set('lolv',level+1);win('¡Nivel '+level+' superado!')}draw()});
  $(el,'#rs').onclick=()=>{b=start.slice();moves=0;hint=-1;sfx.tap();draw()};
  $(el,'#hn').onclick=()=>{const s=solve(b);if(s.length){hint=s[0];sfx.pop();draw()}};
  $(el,'#nx').onclick=()=>{level++;sfx.move();gen()};
  gen()}};

/* ===== Código secreto ===== */
G.mind={name:'Código secreto',d:'Descifra la combinación de colores',p:'1',ac:'lilac',cat:'puzles',
  help:'Adivina la combinación de colores; se pueden repetir. Punto negro: un color está en su sitio. Punto blanco: un color está, pero en otra posición. En difícil hay cinco huecos y ocho colores. Toca una ficha de tu fila para quitarla.',
  rec:()=>{const n=store.get('mmwins',0);return n?n+' resueltos':''},
  mount(el){
  const PC=['#ff5b3a','#5b9dff','#ffc53d','#2cc4a0','#a58bff','#ff7aa8','#8a5a3a','#17120a'],PN=['rojo','azul','amarillo','verde','lila','rosa','marrón','negro'];
  let lv=store.get('mmlv','1'),n,K,code,rows,cur,done,wins=store.get('mmwins',0);
  el.innerHTML=head('',chip('mi','Intento','1/10')+chip('mw','Resueltos',wins)+chip('mb2','Mejor','–'))+seg('lv',[['1','4 huecos · 6 colores'],['2','5 huecos · 8 colores']],lv)+`<div class="shell pap mms"><div id="mb"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="pal" id="pl"></div><div class="bar"><button class="btn" id="nw">Nuevo código</button><button class="btn pri" id="ck">Comprobar</button></div>`;
  const fb=g=>{let k=0,w=0;const a={},b={};for(let i=0;i<n;i++){if(g[i]===code[i])k++;else{a[code[i]]=(a[code[i]]||0)+1;b[g[i]]=(b[g[i]]||0)+1}}for(const c in b)w+=Math.min(b[c],a[c]||0);return[k,w]};
  const fresh=()=>{n=lv==='2'?5:4;K=lv==='2'?8:6;code=Array.from({length:n},()=>Math.random()*K|0);rows=[];cur=Array(n).fill(null);done=false;$(el,'#pl').style.gridTemplateColumns=`repeat(${K},minmax(0,1fr))`;$(el,'#pl').innerHTML=PC.slice(0,K).map((c,i)=>`<button data-c="${i}" style="background:${c}" aria-label="${PN[i]}"></button>`).join('');draw('Elige los colores y pulsa «Comprobar»')};
  const peg=(v,x)=>`<i class="peg${v==null?' em':''}" ${x||''} style="${v!=null?`background:${PC[v]}`:''}"></i>`;
  const draw=m=>{let h='';for(let r=0;r<10;r++){const g=rows[r],on=!done&&r===rows.length,f=g&&fb(g);h+=`<div class="mmr${on?' on':''}${!g&&!on?' fut':''}" style="--n:${n}"><span>${r+1}</span>${Array.from({length:n},(_,i)=>peg(g?g[i]:on?cur[i]:null,on?`data-p="${i}"`:'')).join('')}<div class="fb" style="--f:${n>4?3:2}">${Array.from({length:n},(_,i)=>`<i class="${f?(i<f[0]?'k':i<f[0]+f[1]?'w':''):''}"></i>`).join('')}</div></div>`}
    $(el,'#mb').innerHTML=h;$(el,'#mi').textContent=Math.min(10,rows.length+(done?0:1))+'/10';$(el,'#mw').textContent=wins;const bb=store.get('mmbest_'+lv,0);$(el,'#mb2').textContent=bb||'–';$(el,'#ck').disabled=done||cur.includes(null);if(m!=null){const s=$(el,'#st');s.textContent=m;if(done)s.insertAdjacentHTML('beforeend',`<span class="mmc">${code.map(c=>peg(c)).join('')}</span>`)}};
  $(el,'#pl').onclick=e=>{const x=e.target.closest('button');if(!x||done)return;const i=cur.indexOf(null);if(i<0)return;cur[i]=+x.dataset.c;sfx.tap();draw()};
  $(el,'#mb').onclick=e=>{const p=e.target.closest('[data-p]');if(!p||done||cur[+p.dataset.p]==null)return;cur[+p.dataset.p]=null;sfx.tap();draw()};
  $(el,'#ck').onclick=()=>{if(cur.includes(null)||done)return;rows.push(cur);const[k,w]=fb(cur);cur=Array(n).fill(null);
    if(k===n){done=true;wins++;store.set('mmwins',wins);const nr=record('mmbest_'+lv,rows.length,true);draw(`En ${rows.length} intento${rows.length>1?'s':''}`);win(nr&&rows.length<10?`¡Tu mejor código: ${rows.length} intentos!`:'¡Código descifrado!')}
    else if(rows.length>=10){done=true;draw('El código era');sfx.lose()}else{sfx.move();draw(`${k} en su sitio, ${w} descolocado${w===1?'':'s'}`)}};
  $(el,'[data-seg=lv]').onclick=e=>{const x=e.target.closest('button');if(!x)return;lv=x.dataset.v;store.set('mmlv',lv);segOn(el,'lv',lv);sfx.tap();fresh()};
  $(el,'#nw').onclick=fresh;fresh()}};
})();
