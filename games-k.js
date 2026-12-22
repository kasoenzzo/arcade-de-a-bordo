/* Séptima tanda (mente y cartas): capitales, 24, colores engañosos, series, tabla de números, memoria visual,
   pirámide, golf de cartas, tres picos, cinquillo, ocho locos, mayor o menor, vídeo póquer y diez mil */
(()=>{
const A=ARC,{store,shuf,clamp,$,fmt,seg,segOn,chip,head,MODE,col,stage,sfx,win,toast,record,norm,I,G}=A;

/* ===== Capitales ===== */
const CAPS=`Alemania:Berlín|Francia:París|Italia:Roma|Portugal:Lisboa|Reino Unido:Londres|Irlanda:Dublín|Bélgica:Bruselas|Países Bajos:Ámsterdam|Suiza:Berna|Austria:Viena|Polonia:Varsovia|Chequia:Praga|Eslovaquia:Bratislava|Hungría:Budapest|Rumanía:Bucarest|Bulgaria:Sofía|Grecia:Atenas|Croacia:Zagreb|Serbia:Belgrado|Eslovenia:Liubliana|Suecia:Estocolmo|Noruega:Oslo|Finlandia:Helsinki|Dinamarca:Copenhague|Islandia:Reikiavik|Estonia:Tallin|Letonia:Riga|Lituania:Vilna|Ucrania:Kiev|Rusia:Moscú|Turquía:Ankara|Egipto:El Cairo|Marruecos:Rabat|Argelia:Argel|Túnez:Túnez|Kenia:Nairobi|Etiopía:Adís Abeba|Nigeria:Abuya|Ghana:Acra|Senegal:Dakar|Angola:Luanda|Japón:Tokio|Corea del Sur:Seúl|China:Pekín|India:Nueva Delhi|Tailandia:Bangkok|Vietnam:Hanói|Filipinas:Manila|Indonesia:Yakarta|Malasia:Kuala Lumpur|Pakistán:Islamabad|Irán:Teherán|Irak:Bagdad|Arabia Saudí:Riad|Jordania:Amán|Líbano:Beirut|Catar:Doha|Emiratos Árabes Unidos:Abu Dabi|Nepal:Katmandú|Mongolia:Ulán Bator|Australia:Canberra|Nueva Zelanda:Wellington|Canadá:Ottawa|Estados Unidos:Washington D. C.|México:Ciudad de México|Cuba:La Habana|Honduras:Tegucigalpa|Nicaragua:Managua|Costa Rica:San José|Panamá:Ciudad de Panamá|Colombia:Bogotá|Venezuela:Caracas|Ecuador:Quito|Perú:Lima|Chile:Santiago|Argentina:Buenos Aires|Uruguay:Montevideo|Paraguay:Asunción|Brasil:Brasilia|República Dominicana:Santo Domingo|El Salvador:San Salvador|Jamaica:Kingston|Kazajistán:Astaná|Uzbekistán:Taskent|Bangladés:Daca|Camboya:Nom Pen|Laos:Vientián|Siria:Damasco|Malta:La Valeta|Chipre:Nicosia|Albania:Tirana|Macedonia del Norte:Skopie|Montenegro:Podgorica|Bosnia y Herzegovina:Sarajevo|Moldavia:Chisináu|Bielorrusia:Minsk|Georgia:Tiflis|Armenia:Ereván|Azerbaiyán:Bakú|Andorra:Andorra la Vieja|España:Madrid|Guatemala:Ciudad de Guatemala|Afganistán:Kabul|Kuwait:Kuwait`.split('|').map(x=>x.split(':'));
G.caps={name:'Capitales',d:'¿Cuál es la capital? Diez preguntas por ronda',p:'1',ac:'sky',cat:'mente',
  help:'Elige la respuesta correcta entre cuatro. Puedes jugar de país a capital o al revés. Cada ronda tiene diez preguntas; las que falles vuelven a salir más a menudo.',
  rec:()=>{const b=store.get('capsbest',0);return b?'Mejor ronda '+b+'/10':''},
  mount(el){
  let mode=store.get('capsmode','pc'),Q,qi,ok,lock,miss=store.get('capsmiss',{});
  el.innerHTML=head('',chip('q','Pregunta','1/10')+chip('ok','Aciertos',0)+chip('bs','Mejor',store.get('capsbest',0)))+seg('m',[['pc','País → capital'],['cp','Capital → país']],mode)+`<div class="qz" id="qz"></div>`;
  const round=()=>{const pool=CAPS.slice().sort((a,b)=>(miss[b[0]]||0)-(miss[a[0]]||0)+(Math.random()-.5)*3);Q=pool.slice(0,10);qi=0;ok=0;ask()};
  const ask=()=>{lock=false;const[c,k]=Q[qi],ans=mode==='pc'?k:c,others=shuf(CAPS.filter(x=>x[0]!==c)).slice(0,3).map(x=>mode==='pc'?x[1]:x[0]);const opts=shuf([ans,...others]);
    $(el,'#q').textContent=(qi+1)+'/10';$(el,'#ok').textContent=ok;
    $(el,'#qz').innerHTML=`<div class="qcard"><small>${mode==='pc'?'¿Cuál es la capital de…?':'¿De qué país es capital…?'}</small><b>${mode==='pc'?c:k}</b></div><div class="qopts">${opts.map(o=>`<button data-o="${o.replace(/"/g,'&quot;')}">${o}</button>`).join('')}</div><div class="qbar">${Q.map((_,i)=>`<i class="${i<qi?(Q[i].r?'y':'n'):i===qi?'c':''}"></i>`).join('')}</div>`;
    $(el,'#qz').querySelectorAll('.qopts button').forEach(b=>b.onclick=()=>{if(lock)return;lock=true;const right=b.dataset.o===ans;Q[qi].r=right;b.classList.add(right?'y':'n');
      if(!right){$(el,'#qz').querySelectorAll('.qopts button').forEach(x=>{if(x.dataset.o===ans)x.classList.add('y')});miss[c]=(miss[c]||0)+1;sfx.bad()}else{ok++;sfx.good();if(miss[c])miss[c]--}store.set('capsmiss',miss);
      setTimeout(()=>{qi++;if(qi<10)ask();else end()},right?650:1300)})};
  const end=()=>{const nb=ok>store.get('capsbest',0);if(nb)store.set('capsbest',ok);$(el,'#bs').textContent=store.get('capsbest',0);
    $(el,'#qz').innerHTML=`<div class="qcard end"><small>Resultado</small><b>${ok} de 10</b><p>${ok===10?'¡Perfecto!':ok>=7?'¡Muy bien!':ok>=4?'No está mal':'A repasar'}</p></div><div class="bar"><button class="btn pri" id="ag">Otra ronda</button></div>`;
    $(el,'#ag').onclick=()=>{sfx.pop();round()};if(ok>=7)win(nb?'¡Récord: '+ok+' de 10!':ok+' de 10');else sfx.good()};
  $(el,'[data-seg=m]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('capsmode',mode);segOn(el,'m',mode);round()};
  round()}};

/* ===== 24 ===== */
const solve24=ns=>{const W=t=>/[×÷]/.test(t)&&!/^\(.*\)$/.test(t)?`(${t})`:t;const rec=a=>{if(a.length===1)return Math.abs(a[0].v-24)<1e-6?a[0].s:null;for(let i=0;i<a.length;i++)for(let j=0;j<a.length;j++){if(i===j)continue;const r=a.filter((_,k)=>k!==i&&k!==j),x=a[i],y=a[j];
    const cands=[{v:x.v+y.v,s:`(${x.s} + ${y.s})`},{v:x.v-y.v,s:`(${x.s} − ${y.s})`},{v:x.v*y.v,s:`${x.s} × ${W(y.s)}`}];if(Math.abs(y.v)>1e-9)cands.push({v:x.v/y.v,s:`${x.s} ÷ ${W(y.s)}`});
    for(const c of cands){const s=rec([...r,c]);if(s)return s}}return null};const r=rec(ns.map(v=>({v,s:String(v)})));if(r&&r[0]==='('){let d=0,ok=true;for(let i=0;i<r.length-1;i++){d+=r[i]==='('?1:r[i]===')'?-1:0;if(!d){ok=false;break}}if(ok&&r.endsWith(')'))return r.slice(1,-1)}return r};
G.t24={name:'24',d:'Combina cuatro números para llegar a 24',p:'1',ac:'red',cat:'mente',
  help:'Usa los cuatro números una sola vez cada uno, con sumas, restas, multiplicaciones y divisiones, para conseguir 24. Toca un número, una operación y otro número: el resultado sustituye a los dos. Todas las tiradas tienen solución.',
  rec:()=>{const n=store.get('t24wins',0);return n?n+' resueltos':''},
  mount(el){
  let N,sel=-1,op=null,hist,streak=0;
  el.innerHTML=head('',chip('ok','Resueltos',store.get('t24wins',0))+chip('rc','Racha',0))+`<div class="t24" id="tg"></div><div class="t24o" id="to"><button data-o="+">+</button><button data-o="-">−</button><button data-o="*">×</button><button data-o="/">÷</button></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn" id="sk">Ver solución</button><button class="btn pri" id="nx">Otros</button></div>`;
  const fr=v=>{if(Number.isInteger(v))return String(v);for(let d=2;d<=12;d++){const n=v*d;if(Math.abs(n-Math.round(n))<1e-9)return Math.round(n)+'/'+d}return v.toFixed(2)};
  const deal=()=>{let ns;do{ns=Array.from({length:4},()=>1+Math.random()*9|0)}while(!solve24(ns));N=ns.map((v,i)=>({v,id:i}));hist=[];sel=-1;op=null;draw('Toca un número')};
  const draw=m=>{$(el,'#tg').innerHTML=N.map((n,i)=>`<button data-i="${i}" class="${i===sel?'sl':''}">${fr(n.v)}</button>`).join('');$(el,'#to').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.o===op));$(el,'#un').disabled=!hist.length;$(el,'#st').textContent=m||''};
  $(el,'#tg').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(sel<0||op==null||i===sel){sel=i===sel?-1:i;sfx.tap();draw(sel<0?'Toca un número':'Ahora una operación');return}
    const a=N[sel].v,c=N[i].v;let v;if(op==='+')v=a+c;else if(op==='-')v=a-c;else if(op==='*')v=a*c;else{if(c===0){sfx.bad();return}v=a/c}
    hist.push(N.map(x=>({...x})));const keep=N.filter((_,k)=>k!==sel&&k!==i);keep.splice(Math.min(sel,i),0,{v});N=keep;sel=-1;op=null;sfx.pop();
    if(N.length===1){if(Math.abs(N[0].v-24)<1e-6){streak++;store.set('t24wins',store.get('t24wins',0)+1);$(el,'#ok').textContent=store.get('t24wins',0);$(el,'#rc').textContent=streak;draw('¡24!');win(streak>2?'¡24! Racha de '+streak:'¡24!');setTimeout(deal,1200)}else{sfx.bad();draw('Da '+fr(N[0].v)+', no 24. Deshaz y prueba otra cosa')}}else draw('Sigue combinando')};
  $(el,'#to').onclick=e=>{const b=e.target.closest('button');if(!b||sel<0)return;op=b.dataset.o;sfx.tap();draw('Ahora el segundo número')};
  $(el,'#un').onclick=()=>{if(!hist.length)return;N=hist.pop();sel=-1;op=null;sfx.tap();draw('')};
  $(el,'#sk').onclick=()=>{const orig=(hist[0]||N).map(x=>x.v);streak=0;$(el,'#rc').textContent=0;$(el,'#st').textContent='Solución: '+solve24(orig).replace(/^\((.*)\)$/,'$1')+' = 24';sfx.tap()};
  $(el,'#nx').onclick=()=>{streak=0;$(el,'#rc').textContent=0;sfx.pop();deal()};deal()}};

/* ===== Colores engañosos ===== */
G.stroop={name:'Colores engañosos',d:'Toca el color de la tinta, no lo que pone',p:'1',ac:'lilac',cat:'mente',
  help:'Aparece el nombre de un color escrito con tinta de otro color. Toca el botón del color de la tinta, no el de la palabra. Tienes 30 segundos; cada fallo resta dos.',
  rec:()=>{const b=store.get('stroopbest',0);return b?'Récord '+b:''},
  mount(el){
  const C=[['ROJO','#ff4a3a'],['AZUL','#4a8cff'],['VERDE','#2cc480'],['AMARILLO','#ffd23f'],['MORADO','#a56bff'],['NARANJA','#ff9a2a']];let st='ready',sc,t,tm,w,ink;
  el.innerHTML=head('',chip('sc','Puntos',0)+chip('tm','Tiempo',30)+chip('bs','Récord',store.get('stroopbest',0)))+`<div class="stp"><div class="stpw" id="w">¿Preparado?</div><div class="sto" id="o"></div></div><div class="bar"><button class="btn pri" id="go">Empezar</button></div>`;
  const next=()=>{w=Math.random()*6|0;do{ink=Math.random()*6|0}while(ink===w&&Math.random()<.85);const n=$(el,'#w');n.textContent=C[w][0];n.style.color=C[ink][1];n.classList.remove('pop');void n.offsetWidth;n.classList.add('pop');
    const opts=shuf([ink,...shuf([0,1,2,3,4,5].filter(x=>x!==ink)).slice(0,3)]);$(el,'#o').innerHTML=opts.map(k=>`<button data-k="${k}" style="--c:${C[k][1]}">${C[k][0].toLowerCase()}</button>`).join('')};
  const start=()=>{st='play';sc=0;t=30;$(el,'#sc').textContent=0;$(el,'#go').hidden=true;next();clearInterval(tm);tm=setInterval(()=>{t--;$(el,'#tm').textContent=t;if(t<=0)end()},1000)};
  const end=()=>{clearInterval(tm);st='over';$(el,'#o').innerHTML='';$(el,'#w').textContent=sc+' puntos';$(el,'#w').style.color='';$(el,'#go').hidden=false;$(el,'#go').textContent='Otra vez';
    if(sc>store.get('stroopbest',0)){store.set('stroopbest',sc);$(el,'#bs').textContent=sc;win('¡Récord: '+sc+'!')}else sfx.good()};
  $(el,'#o').onclick=e=>{const b=e.target.closest('button');if(!b||st!=='play')return;if(+b.dataset.k===ink){sc++;sfx.tap()}else{sc=Math.max(0,sc-2);sfx.bad();A.buzz(40)}$(el,'#sc').textContent=sc;next()};
  $(el,'#go').onclick=start;return()=>clearInterval(tm)}};

/* ===== Series ===== */
G.series={name:'Series',d:'¿Qué número sigue? Descubre la regla',p:'1',ac:'jade',cat:'mente',
  help:'Mira la serie de números y elige el que viene después. Las reglas van desde sumar siempre lo mismo hasta combinar dos operaciones o alternar dos series. Cada ronda tiene diez preguntas, cada vez más difíciles.',
  rec:()=>{const b=store.get('serbest',0);return b?'Mejor ronda '+b+'/10':''},
  mount(el){
  let qi,ok,lock,cur;
  el.innerHTML=head('',chip('q','Pregunta','1/10')+chip('ok','Aciertos',0)+chip('bs','Mejor',store.get('serbest',0)))+`<div class="qz" id="qz"></div>`;
  const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const gens=[
    ()=>{const a=R(1,20),d=R(2,9);return{s:[0,1,2,3,4].map(i=>a+i*d),n:a+5*d,rule:`Suma ${d} cada vez`}},
    ()=>{const a=R(60,99),d=R(3,9);return{s:[0,1,2,3,4].map(i=>a-i*d),n:a-5*d,rule:`Resta ${d} cada vez`}},
    ()=>{const a=R(1,4),r=R(2,3);return{s:[0,1,2,3,4].map(i=>a*r**i),n:a*r**5,rule:`Multiplica por ${r}`}},
    ()=>{const a=R(1,9),d=R(1,3);const s=[a];let k=d;for(let i=0;i<5;i++){s.push(s[s.length-1]+k);k+=d}return{s:s.slice(0,5),n:s[5],rule:`Lo que se suma crece de ${d} en ${d}`}},
    ()=>{const o=R(1,4);return{s:[1,2,3,4,5].map(i=>(i+o)**2),n:(6+o)**2,rule:'Cuadrados consecutivos'}},
    ()=>{const a=R(1,5),b=R(1,6);const s=[a,b];while(s.length<6)s.push(s[s.length-1]+s[s.length-2]);return{s:s.slice(0,5),n:s[5],rule:'Cada número es la suma de los dos anteriores'}},
    ()=>{const a=R(2,9),b=R(20,40),d=R(2,5),e=R(2,6);const s=[];for(let i=0;i<6;i++)s.push(i%2?b-(i>>1)*e:a+(i>>1)*d);return{s:s.slice(0,5),n:s[5],rule:'Dos series intercaladas'}},
    ()=>{const a=R(1,5),m=R(2,3),d=R(1,4);const s=[a];for(let i=0;i<5;i++)s.push(s[s.length-1]*m+d);return{s:s.slice(0,5),n:s[5],rule:`Multiplica por ${m} y suma ${d}`}},
    ()=>{const a=R(1,6),x=R(2,5),y=R(1,3);const s=[a];for(let i=0;i<5;i++)s.push(i%2?s[s.length-1]-y:s[s.length-1]+x);return{s:s.slice(0,5),n:s[5],rule:`Suma ${x}, resta ${y}, y así`}},
    ()=>{const a=R(1,3);const s=[a];for(let i=0;i<5;i++)s.push(s[s.length-1]*(i+2));return{s:s.slice(0,5),n:s[5],rule:'Multiplica por 2, por 3, por 4…'}}];
  const round=()=>{qi=0;ok=0;ask()};
  const ask=()=>{lock=false;const lvl=Math.min(gens.length,3+qi);cur=gens[Math.random()*lvl|0]();const n=cur.n;const opts=new Set([n]);while(opts.size<4){const d=[1,2,3,-1,-2,-3,5,-5,10][Math.random()*9|0]*(Math.abs(n)>50?Math.ceil(Math.abs(n)/40):1);opts.add(n+d)}
    $(el,'#q').textContent=(qi+1)+'/10';$(el,'#ok').textContent=ok;
    $(el,'#qz').innerHTML=`<div class="qcard"><small>¿Qué número sigue?</small><b class="ser">${cur.s.join(', ')}, <span>?</span></b></div><div class="qopts">${shuf([...opts]).map(o=>`<button data-o="${o}">${fmt(o)}</button>`).join('')}</div><div class="qrule" id="qr"></div>`;
    $(el,'#qz').querySelectorAll('.qopts button').forEach(b=>b.onclick=()=>{if(lock)return;lock=true;const right=+b.dataset.o===n;b.classList.add(right?'y':'n');if(right){ok++;sfx.good()}else{sfx.bad();$(el,'#qz').querySelectorAll('.qopts button').forEach(x=>{if(+x.dataset.o===n)x.classList.add('y')})}
      $(el,'#qr').textContent='Regla: '+cur.rule;setTimeout(()=>{qi++;if(qi<10)ask();else end()},right?900:1800)})};
  const end=()=>{const nb=ok>store.get('serbest',0);if(nb)store.set('serbest',ok);$(el,'#bs').textContent=store.get('serbest',0);
    $(el,'#qz').innerHTML=`<div class="qcard end"><small>Resultado</small><b>${ok} de 10</b></div><div class="bar"><button class="btn pri" id="ag">Otra ronda</button></div>`;$(el,'#ag').onclick=()=>{sfx.pop();round()};if(ok>=7)win(nb?'¡Récord: '+ok+' de 10!':ok+' de 10');else sfx.good()};
  round()}};

/* ===== Tabla de números ===== */
G.schulte={name:'Tabla de números',d:'Toca los números en orden lo más rápido posible',p:'1',ac:'sun',cat:'mente',
  help:'Toca los números en orden, del 1 al último, lo más rápido que puedas. Entrena la vista periférica: intenta mirar al centro de la tabla. Los fallos suman un segundo.',
  rec:()=>{const b=store.get('sch5',0);return b?'Récord 5×5: '+(b/1000).toFixed(1)+' s':''},
  mount(el){
  let n=+store.get('schn','5'),nx,t0,tm,pen;
  el.innerHTML=head('',chip('nx','Busca',1)+chip('tm','Tiempo','0.0')+chip('bs','Récord','–'))+seg('n',[['4','4×4'],['5','5×5'],['6','6×6']],String(n))+`<div class="shell"><div class="sch" id="sg"></div></div><div class="bar"><button class="btn pri" id="go">Nueva tabla</button></div>`;
  const best=()=>{const b=store.get('sch'+n,0);$(el,'#bs').textContent=b?(b/1000).toFixed(1)+' s':'–'};
  const deal=()=>{clearInterval(tm);nx=1;t0=0;pen=0;$(el,'#nx').textContent=1;$(el,'#tm').textContent='0.0';const g=$(el,'#sg');g.style.gridTemplateColumns=`repeat(${n},1fr)`;g.innerHTML=shuf(Array.from({length:n*n},(_,i)=>i+1)).map(v=>`<button data-v="${v}">${v}</button>`).join('');best()};
  $(el,'#sg').onclick=e=>{const b=e.target.closest('button');if(!b||b.classList.contains('dn'))return;const v=+b.dataset.v;
    if(v!==nx){pen+=1000;sfx.bad();b.classList.remove('er');void b.offsetWidth;b.classList.add('er');return}
    if(nx===1){t0=performance.now();tm=setInterval(()=>$(el,'#tm').textContent=((performance.now()-t0+pen)/1000).toFixed(1),100)}
    b.classList.add('dn');sfx.tap();nx++;$(el,'#nx').textContent=Math.min(nx,n*n);
    if(nx>n*n){clearInterval(tm);const ms=Math.round(performance.now()-t0+pen);$(el,'#tm').textContent=(ms/1000).toFixed(1);const nb=record('sch'+n,ms,true);best();nb?win('¡Récord: '+(ms/1000).toFixed(1)+' s!'):(sfx.good(),toast((ms/1000).toFixed(1)+' segundos'))}};
  $(el,'#go').onclick=()=>{sfx.pop();deal()};$(el,'[data-seg=n]').onclick=e=>{const x=e.target.closest('button');if(!x)return;n=+x.dataset.v;store.set('schn',String(n));segOn(el,'n',x.dataset.v);deal()};
  deal();return()=>clearInterval(tm)}};

/* ===== Memoria visual ===== */
G.vmem={name:'Memoria visual',d:'Recuerda qué casillas se han iluminado',p:'1',ac:'sky',cat:'mente',
  help:'Unas casillas se iluminan un momento. Cuando se apaguen, tócalas todas. Cada acierto añade una casilla más y el tablero crece. Tienes tres vidas.',
  rec:()=>{const b=store.get('vmembest',0);return b?'Récord nivel '+b:''},
  mount(el){
  let lv,lives,on,got,st,tmo;
  el.innerHTML=head('',chip('lv','Nivel',1)+chip('vd','Vidas',3)+chip('bs','Récord',store.get('vmembest',0)))+`<div class="shell"><div class="vm" id="vm"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="go">Empezar</button></div>`;
  const size=()=>lv<4?3:lv<8?4:lv<13?5:6;
  const round=()=>{const n=size(),k=Math.min(n*n-2,2+lv);on=new Set(shuf([...Array(n*n).keys()]).slice(0,k));got=new Set();st='show';const g=$(el,'#vm');g.style.gridTemplateColumns=`repeat(${n},1fr)`;
    g.innerHTML=Array.from({length:n*n},(_,i)=>`<button data-i="${i}" class="${on.has(i)?'lit':''}"></button>`).join('');$(el,'#lv').textContent=lv;$(el,'#vd').textContent=lives;$(el,'#st').textContent='Memoriza…';
    clearTimeout(tmo);tmo=setTimeout(()=>{g.querySelectorAll('.lit').forEach(b=>b.classList.remove('lit'));st='play';$(el,'#st').textContent=`Toca las ${k} casillas`},900+k*120)};
  const start=()=>{lv=1;lives=3;$(el,'#go').hidden=true;round()};
  $(el,'#vm').onclick=e=>{const b=e.target.closest('button');if(!b||st!=='play')return;const i=+b.dataset.i;if(got.has(i))return;
    if(on.has(i)){got.add(i);b.classList.add('ok');sfx.tap();if(got.size===on.size){st='wait';sfx.good();lv++;if(lv-1>store.get('vmembest',0)){store.set('vmembest',lv-1);$(el,'#bs').textContent=lv-1}setTimeout(round,600)}}
    else{b.classList.add('no');lives--;sfx.bad();A.buzz(50);$(el,'#vd').textContent=lives;st='wait';$(el,'#vm').querySelectorAll('button').forEach(x=>{if(on.has(+x.dataset.i)&&!got.has(+x.dataset.i))x.classList.add('miss')});
      if(lives<=0){$(el,'#st').textContent=`Fin: nivel ${lv}`;$(el,'#go').hidden=false;$(el,'#go').textContent='Otra vez';lv-1>=store.get('vmembest',0)&&lv>3?win('¡Nivel '+(lv-1)+'!'):sfx.lose()}else setTimeout(round,1100)}};
  $(el,'#go').onclick=()=>{sfx.pop();start()};$(el,'#st').textContent='Pulsa Empezar';return()=>clearTimeout(tmo)}};

/* ===== Cartas francesas comunes ===== */
const SU=['♠\uFE0E','♥\uFE0E','♦\uFE0E','♣\uFE0E'],RK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'],red=c=>c.s===1||c.s===2;
const deck52=()=>{const d=[];for(let s=0;s<4;s++)for(let r=1;r<=13;r++)d.push({s,r});return shuf(d)};
const fc=(c,attrs='',cls='')=>!c||c.u===false?`<span class="naipe dn ${cls}" ${attrs}></span>`:`<span class="naipe${red(c)?' r':''} ${cls}" ${attrs}><b>${RK[c.r]}</b><i>${SU[c.s]}</i><em>${SU[c.s]}</em></span>`;

/* ===== Pirámide ===== */
G.pyr={name:'Pirámide',d:'Forma parejas que sumen 13 para deshacer la pirámide',p:'1',ac:'sun',cat:'cartas',
  help:'Retira parejas de cartas descubiertas que sumen 13 (J vale 11, Q 12 y K 13: la K se retira sola). Una carta está libre si no tiene cartas encima. Puedes usar la carta del montón descartado y robar del mazo; el mazo se puede recorrer tres veces.',
  rec:()=>{const n=store.get('pyrwins',0);return n?n+' ganadas':''},
  mount(el){
  let P,stock,waste,sel,passes,done,hist;
  el.innerHTML=head('',chip('lf','Quedan',28)+chip('ps','Vueltas','1/3')+chip('wn','Ganadas',store.get('pyrwins',0)))+`<div class="shell"><div class="py" id="py"></div><div class="pyb"><div id="stk"></div><div id="wst"></div></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const idx=(r,c)=>r*(r+1)/2+c;
  const free=i=>{if(!P[i])return false;let r=0;while(idx(r+1,0)<=i)r++;const c=i-idx(r,0);if(r===6)return true;return !P[idx(r+1,c)]&&!P[idx(r+1,c+1)]};
  const deal=()=>{const d=deck52();P=d.slice(0,28);stock=d.slice(28);waste=[];sel=null;passes=1;done=false;hist=[];draw()};
  const val=c=>c.r;
  const draw=()=>{let h='';for(let r=0;r<7;r++){h+='<div class="pyr">';for(let c=0;c<=r;c++){const i=idx(r,c),cd=P[i];h+=cd?fc(cd,`data-p="${i}"`,(free(i)?'fr':'bl')+(sel&&sel.p===i?' sl':'')):'<span class="naipe gone"></span>'}h+='</div>'}$(el,'#py').innerHTML=h;
    $(el,'#stk').innerHTML=stock.length?`<span class="naipe dn" data-s="1"><small>${stock.length}</small></span>`:(passes<3?'<span class="naipe empty" data-s="1">↻</span>':'<span class="naipe empty"></span>');
    $(el,'#wst').innerHTML=waste.length?fc(waste[waste.length-1],'data-w="1"','fr'+(sel&&sel.w?' sl':'')):'<span class="naipe empty"></span>';
    const left=P.filter(Boolean).length;$(el,'#lf').textContent=left;$(el,'#ps').textContent=passes+'/3';$(el,'#un').disabled=!hist.length;
    $(el,'#st').textContent=done?'¡Pirámide despejada!':sel?'Elige otra carta que sume 13':'Toca cartas libres que sumen 13'};
  const snap=()=>hist.push({P:P.slice(),stock:stock.slice(),waste:waste.slice(),passes});
  const pick=s=>{const c=s.p!=null?P[s.p]:waste[waste.length-1];if(c.r===13){snap();remove(s);sfx.pop();return after()}
    if(!sel){sel=s;sfx.tap();return draw()}if((sel.p!=null&&sel.p===s.p)||(sel.w&&s.w)){sel=null;return draw()}
    const a=sel.p!=null?P[sel.p]:waste[waste.length-1];if(a.r+c.r===13){snap();remove(sel);remove(s);sel=null;sfx.pop();return after()}sel=s;sfx.tap();draw()};
  const remove=s=>{if(s.p!=null)P[s.p]=null;else waste.pop()};
  const after=()=>{sel=null;if(!P.some(Boolean)){done=true;store.set('pyrwins',store.get('pyrwins',0)+1);$(el,'#wn').textContent=store.get('pyrwins',0);draw();win('¡Pirámide resuelta!');return}draw()};
  $(el,'#py').onclick=e=>{const x=e.target.closest('[data-p]');if(!x||done)return;const i=+x.dataset.p;if(!free(i)){sfx.bad();return}pick({p:i})};
  $(el,'#wst').onclick=e=>{if(done||!waste.length)return;pick({w:1})};
  $(el,'#stk').onclick=()=>{if(done)return;if(stock.length){snap();waste.push(stock.pop());sel=null;sfx.move();draw()}else if(passes<3){snap();stock=waste.reverse();waste=[];passes++;sel=null;sfx.tap();draw()}};
  $(el,'#un').onclick=()=>{const h=hist.pop();if(!h)return;P=h.P;stock=h.stock;waste=h.waste;passes=h.passes;sel=null;done=false;sfx.tap();draw()};
  $(el,'#nw').onclick=()=>{sfx.pop();deal()};deal()}};

/* ===== Golf de cartas ===== */
G.cgolf={name:'Golf de cartas',d:'Sube o baja de una en una hasta vaciar las columnas',p:'1',ac:'jade',cat:'cartas',
  help:'Toca la última carta de una columna si es una más o una menos que la carta de la pila (sin dar la vuelta de K a A). Si no puedes, roba del mazo. Al final se cuentan las cartas que quedan: cuantas menos, mejor.',
  rec:()=>{const b=store.get('cgolfbest',0);return b!=null&&store.get('cgolfplayed',0)?'Mejor: '+b+' cartas':''},
  mount(el){
  let C,stock,pile,done,hist;
  el.innerHTML=head('',chip('lf','Quedan',35)+chip('mz','Mazo',16)+chip('bs','Mejor',store.get('cgolfplayed',0)?store.get('cgolfbest',0):'–'))+`<div class="shell"><div class="cgf" id="cg"></div><div class="pyb"><div id="stk"></div><div id="pl"></div></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const deal=()=>{const d=deck52();C=Array.from({length:7},(_,i)=>d.slice(i*5,i*5+5));stock=d.slice(35);pile=[stock.pop()];done=false;hist=[];draw()};
  const ok=c=>{const t=pile[pile.length-1];return Math.abs(c.r-t.r)===1};
  const moves=()=>C.some(col=>col.length&&ok(col[col.length-1]));
  const draw=()=>{$(el,'#cg').innerHTML=C.map((col,k)=>`<div class="cgc">${col.map((c,j)=>fc(c,j===col.length-1?`data-c="${k}"`:'',j===col.length-1&&ok(c)?'fr pl':''))
      .join('')}</div>`).join('');$(el,'#stk').innerHTML=stock.length?`<span class="naipe dn" data-s="1"><small>${stock.length}</small></span>`:'<span class="naipe empty"></span>';$(el,'#pl').innerHTML=fc(pile[pile.length-1]);
    const left=C.reduce((a,c)=>a+c.length,0);$(el,'#lf').textContent=left;$(el,'#mz').textContent=stock.length;$(el,'#un').disabled=!hist.length||done;
    $(el,'#st').textContent=done?(left?`Fin: quedan ${left} cartas`:'¡Todas las columnas vacías!'):'Toca una carta una más o una menos que la de la pila'};
  const finish=()=>{done=true;const left=C.reduce((a,c)=>a+c.length,0);store.set('cgolfplayed',store.get('cgolfplayed',0)+1);const b=store.get('cgolfbest',99);if(left<b||store.get('cgolfplayed',0)===1){store.set('cgolfbest',left);$(el,'#bs').textContent=left}draw();left===0?win('¡Golf perfecto!'):left<=5?win('¡Solo '+left+' cartas!'):(sfx.good(),toast('Quedan '+left))};
  const check=()=>{if(!C.some(c=>c.length)){finish();return}if(!stock.length&&!moves())finish();else draw()};
  $(el,'#cg').onclick=e=>{const x=e.target.closest('[data-c]');if(!x||done)return;const col=C[+x.dataset.c],c=col[col.length-1];if(!ok(c)){sfx.bad();return}hist.push({C:C.map(z=>z.slice()),stock:stock.slice(),pile:pile.slice()});pile.push(col.pop());sfx.pop();check()};
  $(el,'#stk').onclick=()=>{if(done||!stock.length)return;hist.push({C:C.map(z=>z.slice()),stock:stock.slice(),pile:pile.slice()});pile.push(stock.pop());sfx.move();check()};
  $(el,'#un').onclick=()=>{const h=hist.pop();if(!h)return;C=h.C;stock=h.stock;pile=h.pile;sfx.tap();draw()};$(el,'#nw').onclick=()=>{sfx.pop();deal()};deal()}};

/* ===== Tres picos ===== */
G.peaks={name:'Tres picos',d:'Despeja tres montañas de cartas encadenando escaleras',p:'1',ac:'sky',cat:'cartas',
  help:'Toca una carta descubierta que sea una más o una menos que la de la pila (de K se puede pasar a A y al revés). Las cartas se descubren al quedar libres. Cuantas más encadenes seguidas, más puntos. Si no puedes, roba.',
  rec:()=>{const b=store.get('peaksbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const ROWS=[[0,1,2],[3,4,5,6,7,8],[9,10,11,12,13,14,15,16,17],[18,19,20,21,22,23,24,25,26,27]];
  const COV={};for(let i=0;i<3;i++){COV[i]=[3+2*i,4+2*i]}for(let i=0;i<6;i++){const p=Math.floor(i/2);COV[3+i]=[9+i+p,10+i+p]}for(let i=0;i<9;i++)COV[9+i]=[18+i,19+i];
  let T,stock,pile,score,chain,done;
  el.innerHTML=head('',chip('sc','Puntos',0)+chip('ch','Cadena',0)+chip('bs','Récord',fmt(store.get('peaksbest',0))))+`<div class="shell"><div class="pk" id="pk"></div><div class="pyb"><div id="stk"></div><div id="pl"></div></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const freeI=i=>T[i]&&(!COV[i]||COV[i].every(j=>!T[j]));
  const deal=()=>{const d=deck52();T=d.slice(0,28);stock=d.slice(28);pile=[stock.pop()];score=0;chain=0;done=false;draw()};
  const ok=c=>{const t=pile[pile.length-1],d=Math.abs(c.r-t.r);return d===1||d===12};
  const draw=()=>{const pos=[[2,8,14],[1,3,7,9,13,15],[0,2,4,6,8,10,12,14,16],[-1,1,3,5,7,9,11,13,15,17]];
    $(el,'#pk').innerHTML=ROWS.map((r,ri)=>r.map((i,k)=>T[i]?`<div class="pkc" style="left:${(pos[ri][k]+2)/20*100}%;top:${ri*17}%">${freeI(i)?fc(T[i],`data-i="${i}"`,ok(T[i])?'fr pl':'fr'):fc({u:false})}</div>`:'').join('')).join('');
    $(el,'#stk').innerHTML=stock.length?`<span class="naipe dn" data-s="1"><small>${stock.length}</small></span>`:'<span class="naipe empty"></span>';$(el,'#pl').innerHTML=fc(pile[pile.length-1]);
    $(el,'#sc').textContent=fmt(score);$(el,'#ch').textContent=chain;$(el,'#st').textContent=done?(T.some(Boolean)?'Fin de la partida':'¡Tres picos despejados!'):'Toca una carta una más o una menos'};
  const end=()=>{done=true;if(!T.some(Boolean))score+=stock.length*50+500;draw();if(score>store.get('peaksbest',0)){store.set('peaksbest',score);$(el,'#bs').textContent=fmt(score);win('¡Récord: '+fmt(score)+'!')}else if(!T.some(Boolean))win('¡Despejado!');else sfx.good()};
  const anyMove=()=>T.some((c,i)=>c&&freeI(i)&&ok(c));
  $(el,'#pk').onclick=e=>{const x=e.target.closest('[data-i]');if(!x||done)return;const i=+x.dataset.i;if(!ok(T[i])){sfx.bad();return}pile.push(T[i]);T[i]=null;chain++;score+=chain*10+([0,1,2].includes(i)?250:0);sfx.pop();
    if(!T.some(Boolean)||(!stock.length&&!anyMove()))end();else draw()};
  $(el,'#stk').onclick=()=>{if(done||!stock.length)return;pile.push(stock.pop());chain=0;sfx.move();if(!stock.length&&!anyMove())end();else draw()};
  $(el,'#nw').onclick=()=>{sfx.pop();deal()};deal()}};

/* ===== Cinquillo ===== */
G.cinq={name:'Cinquillo',d:'Coloca tus cartas en escalera a partir de los cincos',p:'1',ac:'red',cat:'cartas',
  help:'Se juega con la baraja española entre cuatro (tú y tres rivales de la máquina). Empieza quien tiene el cinco de oros. En tu turno coloca un cinco o una carta que siga la escalera de su palo hacia arriba (6, 7, sota, caballo, rey) o hacia abajo (4, 3, 2, as). Si no puedes, pasas. Gana quien se queda antes sin cartas.',
  rec:()=>{const n=store.get('cqwins',0);return n?n+' ganadas':''},
  mount(el){
  const E=A.esp,ORD=[1,2,3,4,5,6,7,10,11,12],NM=['Tú','Ana','Leo','Sol'];let H,T,turn,done,busy,tmr;
  el.innerHTML=head('',chip('wn','Ganadas',store.get('cqwins',0)))+`<div class="cq" id="cq"></div><div class="status" id="st" aria-live="polite"></div><div class="cqh" id="hd"></div><div class="bar"><button class="btn" id="ps">Pasar</button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const can=c=>{const t=T[c.s];if(!t)return c.r===5;const i=ORD.indexOf(c.r);return i===ORD.indexOf(t.lo)-1||i===ORD.indexOf(t.hi)+1};
  const play=(p,c)=>{H[p]=H[p].filter(x=>x!==c);const t=T[c.s];if(!t)T[c.s]={lo:5,hi:5};else if(ORD.indexOf(c.r)<ORD.indexOf(t.lo))t.lo=c.r;else t.hi=c.r};
  const deal=()=>{clearTimeout(tmr);const d=E.deck40();H=[0,1,2,3].map(k=>d.slice(k*10,k*10+10).sort((a,b)=>a.s-b.s||ORD.indexOf(a.r)-ORD.indexOf(b.r)));T=[null,null,null,null];done=false;busy=false;
    turn=H.findIndex(h=>h.some(c=>c.s===0&&c.r===5));const c5=H[turn].find(c=>c.s===0&&c.r===5);play(turn,c5);sfx.pop();draw(`${NM[turn]} ${turn?'abre':'abres'} con el cinco de oros`);next()};
  const next=()=>{if(done)return;turn=(turn+1)%4;if(turn===0){draw(H[0].some(can)?'Te toca: toca una carta que brille':'No puedes colocar ninguna: pasa');return}busy=true;draw(`Juega ${NM[turn]}…`);
    tmr=setTimeout(()=>{const opts=H[turn].filter(can);if(opts.length){/* prioriza cartas que abren paso a sus otras cartas */const c=opts.sort((a,b)=>H[turn].filter(x=>x.s===b.s).length-H[turn].filter(x=>x.s===a.s).length)[0];play(turn,c);sfx.move()}else sfx.tap();busy=false;
      if(!H[turn].length){done=true;draw(`${A.gn(NM[turn])}`);sfx.lose();toast(`${A.gn(NM[turn])}`);return}draw();next()},700)};
  const draw=m=>{$(el,'#cq').innerHTML=[0,1,2,3].map(s=>{const t=T[s];return `<div class="cqr">${ORD.map(r=>t&&ORD.indexOf(r)>=ORD.indexOf(t.lo)&&ORD.indexOf(r)<=ORD.indexOf(t.hi)?E.eCard({s,r},'','sm'):`<span class="ce slot sm" style="--pc:${E.PCOL[s]}"></span>`).join('')}</div>`}).join('')+
      `<div class="cqp">${[1,2,3].map(k=>`<span class="${turn===k&&!done?'on':''}">${NM[k]} · ${H[k].length}</span>`).join('')}</div>`;
    $(el,'#hd').innerHTML=H[0].map((c,i)=>E.eCard(c,`data-i="${i}"`,turn===0&&!done&&can(c)?'pl':'dim')).join('');
    $(el,'#ps').disabled=done||turn!==0||busy||H[0].some(can);if(m)$(el,'#st').textContent=m};
  $(el,'#hd').onclick=e=>{const x=e.target.closest('[data-i]');if(!x||done||turn!==0||busy)return;const c=H[0][+x.dataset.i];if(!can(c)){sfx.bad();return}play(0,c);sfx.pop();
    if(!H[0].length){done=true;store.set('cqwins',store.get('cqwins',0)+1);$(el,'#wn').textContent=store.get('cqwins',0);draw('¡Has ganado!');win('¡Cinquillo ganado!');return}draw();next()};
  $(el,'#ps').onclick=()=>{if(turn===0&&!H[0].some(can)){sfx.tap();next()}};$(el,'#nw').onclick=()=>{sfx.pop();deal()};
  deal();return()=>clearTimeout(tmr)}};

/* ===== Ocho locos ===== */
G.eights={name:'Ocho locos',d:'Empareja palo o número y usa los ochos para cambiar de palo',p:'1',ac:'lilac',cat:'cartas',
  help:'Echa una carta del mismo palo o del mismo número que la de la mesa. Los ochos valen siempre y te dejan elegir el palo. Si no puedes jugar, roba: si la robada vale, puedes echarla. Gana quien se quede antes sin cartas.',
  rec:()=>{const n=store.get('eightwins',0);return n?n+' ganadas':''},
  mount(el){
  let nOpp=+store.get('eightn','1'),H,stock,pile,suit,turn,done,tmr,drew,choose=false;const NM=['Tú','Ana','Leo','Sol'];
  el.innerHTML=head('',chip('wn','Ganadas',store.get('eightwins',0)))+seg('n',[['1','1 rival'],['2','2 rivales'],['3','3 rivales']],String(nOpp))+`<div class="e8" id="tb"></div><div class="status" id="st" aria-live="polite"></div><div class="cqh" id="hd"></div><div class="e8s" id="sw" hidden></div><div class="bar"><button class="btn" id="dr">Robar</button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const top=()=>pile[pile.length-1];
  const can=c=>c.r===8||c.s===suit||c.r===top().r;
  const drawCard=()=>{if(!stock.length){const t=pile.pop();stock=shuf(pile);pile=[t]}return stock.pop()};
  const deal=()=>{clearTimeout(tmr);const d=deck52();H=Array.from({length:nOpp+1},(_,k)=>d.splice(0,nOpp>1?5:7));stock=d;let t;do{t=stock.pop();if(t.r===8){stock.unshift(t);t=null}}while(!t);pile=[t];suit=t.s;turn=0;done=false;drew=false;choose=false;$(el,'#sw').hidden=true;draw('Te toca');};
  const sortH=()=>H[0].sort((a,b)=>a.s-b.s||a.r-b.r);
  const draw=m=>{sortH();$(el,'#tb').innerHTML=`<div class="e8o">${H.slice(1).map((h,k)=>`<span class="${turn===k+1&&!done?'on':''}">${NM[k+1]}<b>${h.length}</b></span>`).join('')}</div><div class="e8c"><span class="naipe dn stk"><small>${stock.length}</small></span>${fc(top())}<span class="e8suit ${suit===1||suit===2?'r':''}">${SU[suit]}</span></div>`;
    $(el,'#hd').innerHTML=H[0].map((c,i)=>fc(c,`data-i="${i}"`,turn===0&&!done&&!choose&&can(c)?'pl':'dim')).join('');$(el,'#dr').disabled=done||turn!==0||choose;$(el,'#dr').textContent=drew?'Pasar':'Robar';if(m)$(el,'#st').textContent=m};
  const endTurn=()=>{if(!H[turn].length){done=true;if(turn===0){store.set('eightwins',store.get('eightwins',0)+1);$(el,'#wn').textContent=store.get('eightwins',0);draw('¡Has ganado!');win('¡Ocho locos ganado!')}else{draw(`${A.gn(NM[turn])}`);sfx.lose()}return}
    turn=(turn+1)%H.length;drew=false;if(turn===0){draw('Te toca');return}draw(`Juega ${NM[turn]}…`);tmr=setTimeout(cpu,800)};
  const cpu=()=>{const h=H[turn];let opts=h.filter(can);if(!opts.length){const c=drawCard();h.push(c);sfx.move();if(!can(c)){draw(`${A.vb(NM[turn],'roba y pasa','robas y pasas')}`);endTurn();return}opts=[c]}
    const non8=opts.filter(c=>c.r!==8);const c=(non8.length?non8:opts).sort((a,b)=>h.filter(x=>x.s===b.s).length-h.filter(x=>x.s===a.s).length)[0];
    h.splice(h.indexOf(c),1);pile.push(c);if(c.r===8){const cnt=[0,1,2,3].map(s=>h.filter(x=>x.s===s).length);suit=cnt.indexOf(Math.max(...cnt));toast(`${A.vb(NM[turn],'cambia','cambias')} a ${['picas','corazones','diamantes','tréboles'][suit]}`)}else suit=c.s;sfx.pop();endTurn()};
  $(el,'#hd').onclick=e=>{const x=e.target.closest('[data-i]');if(!x||done||turn!==0||choose)return;const c=H[0][+x.dataset.i];if(!can(c)){sfx.bad();return}H[0].splice(+x.dataset.i,1);pile.push(c);sfx.pop();
    if(c.r===8&&H[0].length){choose=true;$(el,'#sw').hidden=false;$(el,'#sw').innerHTML='<span>Elige palo</span>'+[0,1,2,3].map(s=>`<button data-s="${s}" class="${s===1||s===2?'r':''}">${SU[s]}</button>`).join('');draw('Elige el palo');return}suit=c.s;endTurn()};
  $(el,'#sw').onclick=e=>{const b=e.target.closest('button');if(!b)return;suit=+b.dataset.s;choose=false;$(el,'#sw').hidden=true;sfx.tap();endTurn()};
  $(el,'#dr').onclick=()=>{if(done||turn!==0)return;if(drew){endTurn();return}H[0].push(drawCard());drew=true;sfx.move();draw(H[0].some(can)?'Puedes jugar o pasar':'No te vale: pasa')};
  $(el,'#nw').onclick=()=>{sfx.pop();deal()};$(el,'[data-seg=n]').onclick=e=>{const x=e.target.closest('button');if(!x)return;nOpp=+x.dataset.v;store.set('eightn',x.dataset.v);segOn(el,'n',x.dataset.v);deal()};
  deal();return()=>clearTimeout(tmr)}};

/* ===== Mayor o menor ===== */
G.hilo={name:'Mayor o menor',d:'¿La siguiente carta será más alta o más baja?',p:'1',ac:'sun',cat:'cartas',
  help:'Adivina si la siguiente carta será mayor o menor que la que ves (el as es la más baja y la K la más alta). Si sale igual, no cuenta ni a favor ni en contra. Un fallo termina la racha.',
  rec:()=>{const b=store.get('hilobest',0);return b?'Mejor racha '+b:''},
  mount(el){
  let d,cur,streak,over;
  el.innerHTML=head('',chip('rc','Racha',0)+chip('bs','Mejor',store.get('hilobest',0)))+`<div class="hilo" id="hl"></div><div class="status" id="st" aria-live="polite"></div><div class="bar hlb"><button class="btn" id="lo">Menor ↓</button><button class="btn pri" id="hi">Mayor ↑</button></div>`;
  const start=()=>{d=deck52();cur=d.pop();streak=0;over=false;draw('¿Mayor o menor?')};
  const odds=()=>{const hi=d.filter(c=>c.r>cur.r).length,lo=d.filter(c=>c.r<cur.r).length,n=d.length||1;return[Math.round(lo/n*100),Math.round(hi/n*100)]};
  const draw=(m,nx)=>{const[o1,o2]=odds();$(el,'#hl').innerHTML=`<div class="hlc">${fc(cur,'','big')}${nx?fc(nx,'','big in'):'<span class="naipe dn big"></span>'}</div><div class="hlo"><span>Menor: ${o1}%</span><span>Quedan ${d.length}</span><span>Mayor: ${o2}%</span></div>`;
    $(el,'#rc').textContent=streak;$(el,'#st').textContent=m;$(el,'#lo').textContent=over?'Otra vez':'Menor ↓';$(el,'#hi').hidden=over};
  const guess=up=>{if(over){start();return}if(!d.length){d=deck52()}const nx=d.pop();const r=nx.r===cur.r?0:(nx.r>cur.r)===up?1:-1;
    if(r>0){streak++;sfx.good();if(streak>store.get('hilobest',0)){store.set('hilobest',streak);$(el,'#bs').textContent=streak;if(streak%5===0)win('¡Racha de '+streak+'!')}}else if(r<0){over=true;sfx.lose()}else sfx.tap();
    draw(r>0?'¡Bien!':r<0?`Fallo. Racha final: ${streak}`:'Igual: no cuenta',nx);setTimeout(()=>{if(!over){cur=nx;draw('¿Mayor o menor?')}},700)};
  $(el,'#lo').onclick=()=>guess(false);$(el,'#hi').onclick=()=>guess(true);start()}};

/* ===== Vídeo póquer ===== */
G.vpoker={name:'Vídeo póquer',d:'Jotas o mejores: guarda, cambia y cobra',p:'1',ac:'red',cat:'cartas',
  help:'Apuesta de 1 a 5 fichas y reparte. Toca las cartas que quieras guardar y pulsa «Cambiar» para sustituir el resto. Se cobra a partir de una pareja de jotas. La tabla muestra los premios para tu apuesta. Las fichas son de mentira y se recargan si te quedas sin ellas.',
  rec:()=>{const b=store.get('vpbest',100);return 'Máximo '+fmt(b)+' fichas'},
  mount(el){
  const PAY=[['Escalera real',250],['Escalera de color',50],['Póquer',25],['Full',9],['Color',6],['Escalera',4],['Trío',3],['Dobles parejas',2],['Jotas o mejores',1]];
  let cr=store.get('vpcr',100),bet=1,hand=[],hold=[],stage='bet',d;
  el.innerHTML=head('',chip('cr','Fichas',cr)+chip('bt','Apuesta',1))+`<div class="vpt" id="pt"></div><div class="vph" id="hd"></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="bb">Apuesta +1</button><button class="btn pri" id="go">Repartir</button></div>`;
  const rank=h=>{const rs=h.map(c=>c.r).sort((a,b)=>a-b),cnt={};rs.forEach(r=>cnt[r]=(cnt[r]||0)+1);const v=Object.values(cnt).sort((a,b)=>b-a),fl=h.every(c=>c.s===h[0].s);
    const st=(v.length===5&&rs[4]-rs[0]===4)||rs.join()==='1,10,11,12,13';const royal=rs.join()==='1,10,11,12,13';
    if(st&&fl)return royal?0:1;if(v[0]===4)return 2;if(v[0]===3&&v[1]===2)return 3;if(fl)return 4;if(st)return 5;if(v[0]===3)return 6;if(v[0]===2&&v[1]===2)return 7;
    if(v[0]===2){const p=+Object.keys(cnt).find(k=>cnt[k]===2);if(p>=11||p===1)return 8}return -1};
  const draw=(m,hi)=>{$(el,'#pt').innerHTML=PAY.map(([n,p],i)=>`<div class="${i===hi?'on':''}"><span>${n}</span><b>${fmt(p*bet*(i===0&&bet===5?3.2:1))}</b></div>`).join('');
    $(el,'#hd').innerHTML=(hand.length?hand:Array(5).fill({u:false})).map((c,i)=>`<div class="vpc${hold[i]?' hd':''}" data-i="${i}">${fc(c)}<small>${hold[i]?'Guardada':''}</small></div>`).join('');
    $(el,'#cr').textContent=fmt(cr);$(el,'#bt').textContent=bet;$(el,'#go').textContent=stage==='hold'?'Cambiar':'Repartir';$(el,'#bb').disabled=stage==='hold';$(el,'#st').textContent=m||''};
  $(el,'#bb').onclick=()=>{bet=bet%5+1;sfx.tap();draw(stage==='bet'?'Elige apuesta y reparte':'')};
  $(el,'#hd').onclick=e=>{const x=e.target.closest('[data-i]');if(!x||stage!=='hold')return;const i=+x.dataset.i;hold[i]=!hold[i];sfx.tap();draw('Toca las cartas que quieres guardar')};
  $(el,'#go').onclick=()=>{if(stage!=='hold'){if(cr<bet){cr=100;toast('Fichas recargadas: 100')}cr-=bet;d=deck52();hand=d.splice(0,5);hold=[false,false,false,false,false];stage='hold';sfx.move();const r=rank(hand);draw(r>=0?'Ya tienes: '+PAY[r][0]:'Toca las cartas que quieres guardar',r);store.set('vpcr',cr);return}
    hand=hand.map((c,i)=>hold[i]?c:d.pop());stage='bet';const r=rank(hand);let won=0;if(r>=0){won=Math.round(PAY[r][1]*bet*(r===0&&bet===5?3.2:1));cr+=won}store.set('vpcr',cr);if(cr>store.get('vpbest',100))store.set('vpbest',cr);
    hold=[];draw(r>=0?`${PAY[r][0]}: ganas ${fmt(won)}`:'Sin premio',r);r>=0&&r<=3?win(`¡${PAY[r][0]}!`):r>=0?sfx.good():sfx.tap()};
  draw('Elige apuesta y reparte')}};

/* ===== Diez mil ===== */
G.farkle={name:'Diez mil',d:'Tira seis dados, arriesga y llega a 10.000',p:'1–2',ac:'jade',cat:'cartas',
  help:'Tira los dados y aparta los que puntúan: cada 1 vale 100 y cada 5 vale 50; tres iguales valen el número por 100 (tres unos, 1000) y cada dado igual de más duplica; la escalera del 1 al 6 vale 1500 y tres parejas, 750. Después puedes plantarte y sumar, o volver a tirar los que quedan. Si una tirada no puntúa, pierdes lo acumulado en ese turno. Si todos los dados puntúan, vuelves a tirar los seis. Gana quien llegue antes a 10.000.',
  rec:()=>{const n=store.get('fkwins',0);return n?n+' ganadas':''},
  mount(el){
  let mode=store.get('fkmode','cpu'),sc,turn,dice,held,locked,acc,rolled,done,tmr;const PIP=['','⚀','⚁','⚂','⚃','⚄','⚅'];
  el.innerHTML=head('',`<span id="fch"></span>`)+seg('mode',MODE,mode)+`<div class="fk" id="fk"></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="bk">Plantarse</button><button class="btn pri" id="rl">Tirar</button></div>`;
  const nm=p=>mode==='cpu'?(p?'La máquina':'Tú'):A.P(p+1);
  const score=vals=>{if(!vals.length)return 0;const c=[0,0,0,0,0,0,0];vals.forEach(v=>c[v]++);if(vals.length===6&&c.slice(1).every(x=>x===1))return 1500;if(vals.length===6&&c.filter(x=>x===2).length===3)return 750;
    let s=0;for(let f=1;f<=6;f++){let n=c[f];if(n>=3){s+=(f===1?1000:f*100)*2**(n-3);n=0}if(f===1)s+=n*100;else if(f===5)s+=n*50;else if(n)return -1}return s};
  const anyScore=vals=>{const c=[0,0,0,0,0,0,0];vals.forEach(v=>c[v]++);return c[1]||c[5]||c.some(x=>x>=3)||(vals.length===6&&(c.slice(1).every(x=>x===1)||c.filter(x=>x===2).length===3))};
  const newGame=()=>{clearTimeout(tmr);sc=[0,0];turn=0;done=false;startTurn()};
  const startTurn=()=>{dice=[0,0,0,0,0,0];held=[false,false,false,false,false,false];locked=[false,false,false,false,false,false];acc=0;rolled=false;draw(`${A.tt(nm(turn))}: tira los dados`);if(mode==='cpu'&&turn===1)tmr=setTimeout(cpu,700)};
  const selVal=()=>score(dice.filter((v,i)=>held[i]&&!locked[i]));
  const roll=()=>{const sv=selVal();if(rolled&&(sv<=0)){sfx.bad();toast('Aparta al menos un dado que puntúe');return false}
    if(rolled){acc+=sv;dice.forEach((_,i)=>{if(held[i])locked[i]=true})}if(locked.every(Boolean)){locked=locked.map(()=>false);held=held.map(()=>false);toast('¡Todos puntúan! Tiras los seis')}
    dice=dice.map((v,i)=>locked[i]?v:1+Math.random()*6|0);held=held.map((h,i)=>locked[i]);rolled=true;sfx.move();
    const free=dice.filter((v,i)=>!locked[i]);if(!anyScore(free)){draw(`¡Nada! ${A.vb(nm(turn),'pierde','pierdes')} ${acc} puntos`);sfx.bad();acc=0;rolled=false;tmr=setTimeout(pass,1400);return true}draw('Aparta los dados que puntúan');return true};
  const bank=()=>{const sv=selVal();if(!rolled||sv<=0){sfx.bad();toast(sv<0?'Esa selección no puntúa':'Aparta al menos un dado que puntúe');return}const tot=acc+(sv>0?sv:0);if(!tot)return;sc[turn]+=tot;sfx.good();
    if(sc[turn]>=10000){done=true;draw(`¡${A.vb(nm(turn),'llega','llegas')} a ${fmt(sc[turn])}!`);if(mode==='cpu'&&turn===1){sfx.lose();toast('Gana la máquina')}else{if(mode==='cpu')store.set('fkwins',store.get('fkwins',0)+1);else A.duel(turn+1);win(`¡${A.gn(nm(turn))}!`)}return}
    draw(`${nm(turn)} suma ${fmt(tot)}`);tmr=setTimeout(pass,900)};
  const pass=()=>{turn=1-turn;startTurn()};
  const cpu=()=>{if(done)return;if(!rolled){roll();if(rolled)tmr=setTimeout(cpu,900);return}
    /* aparta todo lo que puntúa: tríos, luego unos y cincos */const free=dice.map((v,i)=>[v,i]).filter(([,i])=>!locked[i]);const c={};free.forEach(([v])=>c[v]=(c[v]||0)+1);
    free.forEach(([v,i])=>{held[i]=c[v]>=3||v===1||v===5});if(free.length===6&&score(free.map(x=>x[0]))>0)free.forEach(([,i])=>held[i]=true);draw('La máquina aparta dados…');
    const left=dice.filter((v,i)=>!locked[i]&&!held[i]).length,tot=acc+selVal();
    tmr=setTimeout(()=>{if(done)return;if((tot>=350&&left<=2)||tot>=600||sc[1]+tot>=10000||(left>0&&left<=1&&tot>=200))bank();else{roll();if(rolled)tmr=setTimeout(cpu,900)}},900)};
  const draw=m=>{$(el,'#fch').innerHTML=[0,1].map(p=>`<div class="chip${turn===p&&!done?' hgon':''}"><b>${fmt(sc[p])}</b><span>${nm(p)}</span></div>`).join('')+`<div class="chip"><b>${fmt(acc+(rolled?Math.max(0,selVal()):0))}</b><span>Este turno</span></div>`;
    $(el,'#fk').innerHTML=dice.map((v,i)=>`<button data-i="${i}" class="${locked[i]?'lk':held[i]?'hd':''}" ${!v||locked[i]?'disabled':''}>${v?`<i class="d${v}">${'<b></b>'.repeat(v)}</i>`:''}</button>`).join('');
    const human=!(mode==='cpu'&&turn===1)&&!done;$(el,'#rl').disabled=!human;$(el,'#bk').disabled=!human||!rolled;$(el,'#rl').textContent=done?'Nueva partida':rolled?'Volver a tirar':'Tirar';if(done)$(el,'#rl').disabled=false;if(m)$(el,'#st').textContent=m};
  $(el,'#fk').onclick=e=>{const b=e.target.closest('button');if(!b||!rolled||(mode==='cpu'&&turn===1))return;const i=+b.dataset.i;if(locked[i])return;held[i]=!held[i];sfx.tap();const v=selVal();draw(v<0?'Esa selección no puntúa':`Apartado: ${v} puntos`)};
  $(el,'#rl').onclick=()=>{if(done){newGame();return}roll()};$(el,'#bk').onclick=bank;
  $(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('fkmode',mode);segOn(el,'mode',mode);newGame()};
  newGame();return()=>clearTimeout(tmr)}};
})();
