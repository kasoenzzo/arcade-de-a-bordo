/* Juegos de acción y puzles numéricos */
(()=>{
const A=ARC,{store,shuf,clamp,$,fmt,seg,segOn,chip,head,stage,swipe,sfx,win,toast,record,finish,I,G}=A;
const {C:PAL,RR,stk,circ,poly,star,cloud,grad,big,tag,bits,pops,shaker,play}=A.dib;
const mmss=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0');
A.mmss=mmss;

/* ===== 2048 ===== */
G.n2048={name:'2048',d:'Junta fichas iguales hasta llegar a 2048',p:'1',ac:'sun',cat:'puzles',
  help:'Desliza en cualquier dirección: todas las fichas se mueven. Dos fichas iguales que chocan se suman. Llega a 2048 y sigue si quieres. Puedes deshacer hasta diez jugadas.',
  rec:()=>{const b=store.get('2048best',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const PC={2:'#fff4d6',4:'#ffe09a',8:'#ffc53d',16:'#ff9f3d',32:'#ff7d4a',64:'#ff5b3a',128:'#ff7aa8',256:'#b79dff',512:'#6fb0ff',1024:'#35d6a5',2048:'#17120a'};
  let best=store.get('2048best',0),s,T=[],uid=1,hist=[],msg='',pend=null,pt=0;
  const line=(d,k)=>{const r=[];for(let j=0;j<4;j++)r.push(d<2?k*4+j:j*4+k);return d%2?r.reverse():r};
  const canMove=b=>b.includes(0)||b.some((v,i)=>((i&3)<3&&v===b[i+1])||(i<12&&v===b[i+4]));
  el.innerHTML=head('',chip('sc','Puntos',0)+chip('bs','Récord',0))+`<div class="shell"><div class="g4" id="g4">${'<i></i>'.repeat(16)}</div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const g4=$(el,'#g4');
  const place=t=>{t.el.style.setProperty('--x',t.i&3);t.el.style.setProperty('--y',t.i>>2)};
  const dress=t=>{const e=t.el,v=t.v;e.textContent=v;e.style.background=PC[v]||'#17120a';e.style.color=v>=2048?'#ffc53d':'#17120a';e.dataset.n=String(v).length};
  const mk=(v,i,cls)=>{const t={k:uid++,v,i,el:document.createElement('div')};t.el.className='t '+(cls||'');dress(t);place(t);g4.appendChild(t.el);T.push(t);return t};
  const load=()=>{T.forEach(t=>t.el.remove());T=[];s.b.forEach((v,i)=>{if(v)mk(v,i)})};
  const add=()=>{const e=[];s.b.forEach((v,i)=>{if(!v)e.push(i)});if(!e.length)return;const i=e[Math.random()*e.length|0],v=Math.random()<.9?2:4;s.b[i]=v;mk(v,i,'born')};
  const ui=()=>{$(el,'#sc').textContent=fmt(s.score);$(el,'#bs').textContent=fmt(Math.max(best,s.score));$(el,'#st').textContent=msg||'Desliza el dedo en cualquier dirección';$(el,'#un').disabled=!hist.length};
  const save=()=>{store.set('2048',s);if(s.score>best){best=s.score;store.set('2048best',best)}};
  /* remata la jugada en curso: funde las fichas que han chocado y saca una nueva */
  const settle=()=>{if(!pend)return;clearTimeout(pt);const p=pend;pend=null;p.gone.forEach(t=>t.el.remove());T=T.filter(t=>!p.gone.includes(t));p.mer.forEach(t=>{t.v*=2;dress(t);t.el.classList.remove('born','boom');void t.el.offsetWidth;t.el.classList.add('boom')});
    s.b=Array(16).fill(0);T.forEach(t=>s.b[t.i]=t.v);add();msg='';
    if(!s.won&&s.b.includes(2048)){s.won=true;msg='¡Has llegado a 2048! Puedes seguir.';A.milestone('¡2048! Puedes seguir jugando')}
    if(!canMove(s.b)){s.over=true;msg='Sin movimientos';}
    const b0=s.b0;save();ui();if(s.over)finish(s.score,{key:'2048best',prev:b0,title:'Sin movimientos',note:'Ficha más alta: '+Math.max(...s.b)})};
  const move=d=>{settle();if(s.over)return;const cells=Array(16).fill(null);T.forEach(t=>cells[t.i]=t);const gone=[],mer=[];let ch=false,gain=0;
    for(let k=0;k<4;k++){const idx=line(d,k);let n=0,lt=null;for(const i of idx){const t=cells[i];if(!t)continue;
        if(lt&&lt.v===t.v&&!lt.m){lt.m=true;t.to=lt.to;gone.push(t);mer.push(lt);gain+=t.v*2;ch=true}else{t.to=idx[n++];t.m=false;if(t.to!==i)ch=true;lt=t}}}
    if(!ch){A.buzz(8);return}
    hist.push({b:s.b.slice(),score:s.score,won:s.won});if(hist.length>10)hist.shift();
    T.forEach(t=>{t.i=t.to;t.m=false;t.el.classList.remove('born','boom');place(t)});gone.forEach(t=>t.el.style.zIndex=0);
    s.score+=gain;if(gain){sfx.pop();if(gain>=8){const p=document.createElement('em');p.className='plus';p.textContent='+'+gain;$(el,'#sc').parentNode.appendChild(p);setTimeout(()=>p.remove(),700)}}else sfx.move();
    pend={gone,mer};pt=setTimeout(settle,A.calm()?0:115);$(el,'#sc').textContent=fmt(s.score)};
  const fresh=()=>{s={b:Array(16).fill(0),score:0,won:false,over:false,b0:best};hist=[];msg='';T.forEach(t=>t.el.remove());T=[];add();add();save();ui()};
  $(el,'#nw').onclick=()=>{pend=null;clearTimeout(pt);sfx.tap();fresh()};
  $(el,'#un').onclick=()=>{settle();const h=hist.pop();if(!h)return;Object.assign(s,{b:h.b,score:h.score,won:h.won,over:false});msg='';load();store.set('2048',s);sfx.tap();ui()};
  swipe(el,move);
  A.keyH=e=>{const m={ArrowLeft:0,ArrowRight:1,ArrowUp:2,ArrowDown:3}[e.key];if(m!=null){e.preventDefault();move(m)}};
  s=store.get('2048',null);if(s&&s.b&&!s.over&&s.b.some(Boolean)){if(s.b0==null)s.b0=best;load();ui()}else fresh();
  return()=>settle()}};

/* ===== Sudoku ===== */
const BKS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M9 5h11v14H9l-6-7z"/><path d="M12 9.5l5 5M17 9.5l-5 5"/></svg>';
A.BKS=BKS;
G.sudoku={name:'Sudoku',d:'Tres niveles, notas, pistas y partida guardada',p:'1',ac:'sky',cat:'puzles',
  help:'Rellena el tablero para que cada fila, columna y bloque de 3×3 tenga los números del 1 al 9 sin repetir. Los repetidos se marcan en rojo. Con «Notas» apuntas candidatos pequeños. Cada nivel guarda su partida, así que puedes tener tres sudokus a medias.',
  rec:()=>{const n=store.get('sdkwins',0);return n?n+' resueltos':''},
  mount(el){
  const ok=(b,i,n)=>{const r=i/9|0,c=i%9,br=r-r%3,bc=c-c%3;for(let k=0;k<9;k++){if(b[r*9+k]===n||b[k*9+c]===n||b[(br+(k/3|0))*9+bc+k%3]===n)return false}return true};
  const fill=(b,i)=>{if(i===81)return true;if(b[i])return fill(b,i+1);for(const n of shuf([1,2,3,4,5,6,7,8,9])){if(ok(b,i,n)){b[i]=n;if(fill(b,i+1))return true}}b[i]=0;return false};
  const make=lv=>{const sol=Array(81).fill(0);fill(sol,0);const p=sol.slice(),holes={facil:38,medio:47,dificil:54}[lv];
    /* quita números solo si la solución sigue siendo única; prueba primero la casilla con menos candidatos para ir rápido */
    const count=(b,lim)=>{let bi=-1,bc=null;for(let i=0;i<81;i++)if(!b[i]){const o=[];for(let k=1;k<=9;k++)if(ok(b,i,k))o.push(k);if(!o.length)return 0;if(!bc||o.length<bc.length){bc=o;bi=i;if(o.length===1)break}}
      if(bi<0)return 1;let n=0;for(const k of bc){b[bi]=k;n+=count(b,lim-n);b[bi]=0;if(n>=lim)break}return n};
    let gone=0;for(const i of shuf([...Array(81).keys()])){if(gone>=holes)break;const keep=p[i];p[i]=0;if(count(p.slice(),2)===1)gone++;else p[i]=keep}
    return{lv,sol,giv:p.map(Boolean),v:p,sel:-1,done:false,hints:0,t:0,notes:Array(81).fill(0)}};
  const peer=(i,j)=>{const ri=i/9|0,rj=j/9|0,ci=i%9,cj=j%9;return ri===rj||ci===cj||((ri/3|0)===(rj/3|0)&&(ci/3|0)===(cj/3|0))};
  /* la partida única de versiones anteriores pasa a su nivel */
  {const o=store.get('sdk',null);if(o&&o.lv&&!store.get('sdk_'+o.lv,null)&&!o.done){store.set('sdk_'+o.lv,o);store.set('sdklv',o.lv)}try{localStorage.removeItem('arc_sdk')}catch(e){}}
  let lv=store.get('sdklv','medio'),s,pen=false,undo=[];
  const load=()=>{s=store.get('sdk_'+lv,null)||make(lv);if(!s.notes)s.notes=Array(81).fill(0);s.t=s.t||0;undo=[];store.set('sdklv',lv)};load();
  el.innerHTML=head('',chip('tm','Tiempo','0:00')+chip('bt','Mejor','–')+chip('hc','Pistas',0)+chip('wn','Resueltos',0))+seg('lv',[['facil','Fácil'],['medio','Medio'],['dificil','Difícil']],lv)+
    `<div class="shell pap"><div class="sdk" id="sdk"></div></div><div class="status" id="st" aria-live="polite"></div><div class="pad sdp" id="pad"></div>
    <div class="bar tight"><button class="btn" id="pn"></button><button class="btn" id="un">Deshacer</button><button class="btn" id="hn">Pista</button><button class="btn" id="nw">Nuevo</button></div>`;
  const save=()=>store.set('sdk_'+lv,s);
  const clock=()=>{$(el,'#tm').textContent=mmss(s.t)};
  const draw=()=>{const bad=new Set();for(let i=0;i<81;i++)if(s.v[i])for(let j=i+1;j<81;j++)if(s.v[j]===s.v[i]&&peer(i,j)){bad.add(i);bad.add(j)}
    const sv=s.sel>=0?s.v[s.sel]:0;
    $(el,'#sdk').innerHTML=s.v.map((v,i)=>{const r=i/9|0,c=i%9,cl=[];if(s.giv[i])cl.push('g');
      if(i===s.sel)cl.push('sel');else if(sv&&v===sv)cl.push('same');else if(s.sel>=0&&peer(i,s.sel))cl.push('hl');if(bad.has(i)&&!s.giv[i])cl.push('bad');
      const nt=!v&&s.notes[i]?`<span class="nts">${[1,2,3,4,5,6,7,8,9].map(n=>`<i${sv===n?' class="on"':''}>${s.notes[i]&(1<<n)?n:''}</i>`).join('')}</span>`:'';
      return `<button data-i="${i}" class="${cl.join(' ')}" aria-label="Fila ${r+1}, columna ${c+1}${v?', '+v:', vacía'}">${v||nt}</button>`}).join('');
    const cnt=n=>s.v.filter(x=>x===n).length;
    $(el,'#pad').innerHTML=[1,2,3,4,5,6,7,8,9].map(n=>`<button data-n="${n}" ${cnt(n)>=9?'disabled':''}>${n}<small>${9-cnt(n)}</small></button>`).join('')+`<button data-n="0" aria-label="Borrar">${BKS}</button>`;$(el,'#pad').classList.toggle('pen',pen);
    $(el,'#pn').textContent='Notas'+(pen?' ✓':'');$(el,'#pn').classList.toggle('act',pen);$(el,'#un').disabled=!undo.length;
    $(el,'#hc').textContent=s.hints;$(el,'#wn').textContent=store.get('sdkwins',0);const bt=store.get('sdkt_'+lv,0);$(el,'#bt').textContent=bt?mmss(bt):'–';clock();
    $(el,'#st').textContent=s.done?`¡Resuelto en ${mmss(s.t)}!`:bad.size?'Hay números repetidos en rojo':s.sel<0?'Toca una casilla y elige un número':pen?'Escribiendo notas':`Faltan ${s.v.filter(x=>!x).length}`};
  const put=n=>{if(n==='p'){pen=!pen;sfx.tap();draw();return}
    if(n==='u'){const u=undo.pop();if(u){s.v=u.v;s.notes=u.notes;s.sel=u.sel;sfx.tap();save();draw()}return}
    if(s.done)return;if(s.sel<0||s.giv[s.sel]){if(n==='h'&&!s.done){const e=s.v.map((v,i)=>v===s.sol[i]?-1:i).filter(i=>i>=0&&!s.giv[i]);if(!e.length)return;s.sel=e[Math.random()*e.length|0]}else return}
    undo.push({v:s.v.slice(),notes:s.notes.slice(),sel:s.sel});if(undo.length>80)undo.shift();
    if(pen&&n!=='h'&&n){if(s.v[s.sel]){undo.pop();return}s.notes[s.sel]^=1<<n;sfx.tap();save();draw();return}
    if(n==='h'){s.v[s.sel]=s.sol[s.sel];s.giv[s.sel]=true;s.hints++;undo=[]}else{s.v[s.sel]=s.v[s.sel]===n?0:n;if(!n)s.notes[s.sel]=0}sfx.tap();
    if(s.v[s.sel])for(let j=0;j<81;j++)if(peer(j,s.sel))s.notes[j]&=~(1<<s.v[s.sel]);
    if(!s.v.includes(0)){let good=true;for(let i=0;i<81&&good;i++)for(let j=i+1;j<81;j++)if(s.v[i]===s.v[j]&&peer(i,j)){good=false;break}
      if(good){s.done=true;s.sel=-1;store.set('sdkwins',store.get('sdkwins',0)+1);const nr=!s.hints&&record('sdkt_'+lv,s.t,true);win(nr?`¡Mejor tiempo: ${mmss(s.t)}!`:'¡Sudoku resuelto!')}}
    save();draw()};
  $(el,'#sdk').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||s.done)return;s.sel=+b.dataset.i;save();draw()});
  $(el,'#sdk').onclick=e=>{const b=e.target.closest('button');if(b&&!s.done&&s.sel!==+b.dataset.i){s.sel=+b.dataset.i;draw()}};
  $(el,'#pad').onclick=e=>{const b=e.target.closest('button');if(b)put(+b.dataset.n)};
  $(el,'#pn').onclick=()=>put('p');$(el,'#un').onclick=()=>put('u');$(el,'#hn').onclick=()=>put('h');
  $(el,'[data-seg=lv]').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.v===lv)return;save();lv=b.dataset.v;segOn(el,'lv',lv);load();if(s.done)s=make(lv);save();sfx.tap();draw()};
  $(el,'#nw').onclick=()=>{s=make(lv);undo=[];save();sfx.move();draw()};
  if(s.done)s=make(lv);
  const tk=setInterval(()=>{if(!s.done){s.t++;clock();if(s.t%5===0)save()}},1000);
  A.keyH=e=>{if(/^[1-9]$/.test(e.key))put(+e.key);else if(e.key==='n'||e.key==='N')put('p');else if(['Backspace','Delete','0'].includes(e.key))put(0);
    else{const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[e.key];if(d!=null){e.preventDefault();s.sel=s.sel<0?0:clamp(s.sel+d,0,80);draw()}}};
  draw();return()=>{clearInterval(tk);save()}}};

/* ===== Buscaminas ===== */
const FLAG='<svg viewBox="0 0 24 24"><path d="M7 21V3.5" stroke="#17120a" stroke-width="2.6" stroke-linecap="round"/><path d="M7 4l11 4.6L7 13.4z" fill="#fff4d6" stroke="#17120a" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  MINE='<svg viewBox="0 0 24 24"><path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3L5.3 18.7" stroke="#17120a" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="12" r="6.6" fill="#17120a"/><circle cx="9.8" cy="9.8" r="1.8" fill="#fff"/></svg>';
G.minas={name:'Buscaminas',d:'Despeja el campo sin pisar ni una mina',p:'1',ac:'red',cat:'puzles',
  help:'Cada número dice cuántas minas tocan esa casilla. Toca para abrir y mantén pulsado para poner una bandera. Si un número ya tiene todas sus banderas, tócalo para abrir de golpe las casillas de alrededor. El primer toque nunca es mina.',
  rec:()=>{const n=['dificil','medio','facil'].map(k=>[k,store.get('msbest_'+k,0)]).find(x=>x[1]);return n?({facil:'Fácil',medio:'Medio',dificil:'Difícil'})[n[0]]+' en '+n[1]+' s':''},
  mount(el){
  const cfg={facil:[9,9,10],medio:[9,13,20],dificil:[9,16,32]};
  let s,mode='abrir',tk=0;
  const nb=i=>{const r=i/s.C|0,c=i%s.C,o=[];for(let dr=-1;dr<2;dr++)for(let dc=-1;dc<2;dc++){if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;if(rr>=0&&rr<s.R&&cc>=0&&cc<s.C)o.push(rr*s.C+cc)}return o};
  const reset=lv=>{const[C,R,M]=cfg[lv];s={lv,C,R,M,N:C*R,cnt:[],started:false,over:false,won:false,t:0,boom:-1};s.mine=Array(s.N).fill(false);s.open=Array(s.N).fill(false);s.flag=Array(s.N).fill(false);store.set('mslv',lv)};
  const plant=i=>{const safe=new Set([i,...nb(i)]);shuf([...Array(s.N).keys()].filter(k=>!safe.has(k))).slice(0,s.M).forEach(k=>s.mine[k]=true);
    s.cnt=s.mine.map((m,k)=>nb(k).filter(j=>s.mine[j]).length);s.started=true;s.t=0};
  const open=i=>{if(s.over||s.flag[i]||s.open[i])return;if(!s.started)plant(i);
    if(s.mine[i]){s.boom=i;s.over=true;sfx.thump();A.buzz(200);setTimeout(()=>{if(s.over&&!s.won&&el.isConnected)sfx.lose()},350);return}
    const q=[i];let n=0;while(q.length){const k=q.pop();if(s.open[k])continue;s.open[k]=true;n++;s.flag[k]=false;if(!s.cnt[k])nb(k).forEach(j=>{if(!s.open[j]&&!s.mine[j])q.push(j)})}
    n>3?sfx.pop():sfx.tap();
    if(s.open.filter(Boolean).length===s.N-s.M){s.over=s.won=true;s.secs=Math.max(1,s.t);s.mine.forEach((m,k)=>{if(m)s.flag[k]=true});const nr=record('msbest_'+s.lv,s.secs,true);win(nr?`¡Récord: ${s.secs} s!`:'¡Campo despejado!')}};
  const flag=i=>{if(s.over||s.open[i])return;s.flag[i]=!s.flag[i];s.flag[i]?sfx.pop():sfx.tap();A.buzz(20)};
  /* acorde: con todas las banderas puestas alrededor de un número se abre el resto */
  const chord=i=>{if(s.over||!s.cnt[i])return;const v=nb(i);if(v.filter(j=>s.flag[j]).length!==s.cnt[i]){v.filter(j=>!s.open[j]&&!s.flag[j]).forEach(j=>{const b=g.children[j];b.classList.add('nudge');setTimeout(()=>b.classList.remove('nudge'),260)});return}for(const j of v)if(!s.open[j]&&!s.flag[j]){open(j);if(s.over&&!s.won)break}};
  reset(store.get('mslv','facil'));
  el.innerHTML=head('',chip('ml','Minas',0)+chip('tm','Tiempo',0)+chip('bt','Récord',0))+seg('lv',[['facil','Fácil'],['medio','Medio'],['dificil','Difícil']],s.lv)+`<div class="shell"><div class="ms" id="ms"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="bar"><button class="btn" id="md"></button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const g=$(el,'#ms');
  const draw=()=>{g.style.gridTemplateColumns=`repeat(${s.C},minmax(0,1fr))`;
    g.innerHTML=s.mine.map((m,i)=>{const alt=((i/s.C|0)+i%s.C)%2?' q':'';if(s.over&&!s.won&&m&&!s.flag[i])return `<button class="o${i===s.boom?' x':''}" data-i="${i}" aria-label="Mina">${MINE}</button>`;if(s.over&&!s.won&&s.flag[i]&&!m)return `<button class="o wr" data-i="${i}" aria-label="Bandera equivocada">${FLAG}</button>`;
      if(s.open[i])return `<button class="o${alt} n${s.cnt[i]}" data-i="${i}" aria-label="${s.cnt[i]?s.cnt[i]+' minas alrededor':'Vacía'}">${s.cnt[i]||''}</button>`;
      return `<button class="z${alt}" data-i="${i}" aria-label="${s.flag[i]?'Bandera':'Casilla cerrada'}">${s.flag[i]?FLAG:''}</button>`}).join('');
    $(el,'#ml').textContent=s.M-s.flag.filter(Boolean).length;$(el,'#tm').textContent=s.t;
    const b=store.get('msbest_'+s.lv,0);$(el,'#bt').textContent=b?b+' s':'–';
    $(el,'#md').innerHTML=mode==='abrir'?'Poner banderas':'Abrir casillas';$(el,'#md').classList.toggle('act',mode==='bandera');
    $(el,'#st').textContent=s.won?`¡Despejado en ${s.secs} s!`:s.over?`¡Boom! Quedaban ${s.N-s.M-s.open.filter(Boolean).length} casillas`:mode==='bandera'?'Toca para poner o quitar banderas':'Mantén pulsado para poner una bandera'};
  /* pulsación larga = bandera */
  let hold=0,held=0,hx=0,hy=0;
  g.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||e.button)return;hx=e.clientX;hy=e.clientY;const i=+b.dataset.i;clearTimeout(hold);hold=setTimeout(()=>{if(s.over||s.open[i])return;held=Date.now();flag(i);draw()},330)});
  g.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-hx,e.clientY-hy)>12)clearTimeout(hold)});
  for(const v of['pointerup','pointercancel'])g.addEventListener(v,()=>{clearTimeout(hold);if(held)held=Date.now()});
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(held&&Date.now()-held<500){held=0;return}held=0;const i=+b.dataset.i;if(s.open[i])chord(i);else mode==='bandera'?flag(i):open(i);draw()};
  g.oncontextmenu=e=>{const b=e.target.closest('button');e.preventDefault();if(!b||held||e.pointerType==='touch')return;flag(+b.dataset.i);draw()};
  $(el,'#md').onclick=()=>{mode=mode==='abrir'?'bandera':'abrir';sfx.tap();draw()};
  $(el,'#nw').onclick=()=>{reset(s.lv);draw()};
  $(el,'[data-seg=lv]').onclick=e=>{const b=e.target.closest('button');if(b){segOn(el,'lv',b.dataset.v);reset(b.dataset.v);draw()}};
  tk=setInterval(()=>{if(s.started&&!s.over){s.t=Math.min(999,s.t+1);$(el,'#tm').textContent=s.t}},1000);
  draw();return()=>{clearInterval(tk);clearTimeout(hold)}}};

/* ===== Serpiente ===== */
G.snake={name:'Serpiente',d:'Come, crece y no te muerdas la cola',p:'1',ac:'jade',cat:'arcade',
  help:'Desliza el dedo en cualquier parte de la pantalla o usa las flechas para girar. Cada fruta suma un punto y la serpiente acelera. Cada cinco frutas sale una estrella que vale cinco puntos, pero dura poco.',
  rec:()=>{const b=store.get('snakebest',0);return b?'Récord '+b:''},
  mount(el){
  const N=16,U=20,W=N*U,D=[[-1,0],[1,0],[0,-1],[0,1]];let S,q=[],pulse=0;const fx=bits(),pp=pops(),sh=shaker();
  const free=()=>{let p;do{p=[Math.random()*N|0,Math.random()*N|0]}while(S.s.some(c=>c[0]===p[0]&&c[1]===p[1])||S.food&&S.food[0]===p[0]&&S.food[1]===p[1]);return p};
  const reset=()=>{q=[];S={st:'ready',s:[[6,8],[5,8],[4,8]],tail:null,dir:[1,0],acc:0,score:0,food:null,kind:0,star:null,starT:0,eat:0,n:0};S.food=free();fx.clear();pp.clear()};
  const g=play(el,{key:'snakebest',W,H:W,reset,tip:'Desliza o pulsa una flecha para empezar',
    after:`<div class="dpad"><button class="u" data-d="2" aria-label="Arriba">${I.up}</button><button class="l" data-d="0" aria-label="Izquierda">${I.left}</button><button class="d" data-d="3" aria-label="Abajo">${I.down}</button><button class="r" data-d="1" aria-label="Derecha">${I.right}</button></div>`,
    step(dt){pulse+=.08*dt;fx.step(dt);pp.step(dt);S.eat=Math.max(0,S.eat-.06*dt);if(S.st!=='play')return;S.acc+=dt*16.67;if(S.star&&(S.starT-=dt)<=0)S.star=null;const iv=Math.max(72,158-S.n*2.4);
      if(S.acc<iv){S.f=S.acc/iv;return}S.acc-=iv;S.f=0;if(q.length)S.dir=q.shift();const h=[S.s[0][0]+S.dir[0],S.s[0][1]+S.dir[1]];
      if(h[0]<0||h[1]<0||h[0]>=N||h[1]>=N||S.s.slice(0,-1).some(c=>c[0]===h[0]&&c[1]===h[1])){S.st='over';S.f=1;sh.hit(9);fx.add((S.s[0][0]+.5)*U,(S.s[0][1]+.5)*U,26,[PAL.s,PAL.o,'#fff'],{v:5});g.end(S.score,h[0]<0||h[1]<0||h[0]>=N||h[1]>=N?'Contra la pared':'Te has mordido');return}
      S.s.unshift(h);const cx=(h[0]+.5)*U,cy=(h[1]+.5)*U;let grow=false;
      if(h[0]===S.food[0]&&h[1]===S.food[1]){grow=true;S.score++;S.n++;S.eat=1;sfx.pop();A.buzz(12);fx.add(cx,cy,10,[PAL.r,PAL.g,'#fff'],{v:3});S.kind=(S.kind+1+Math.random()*3|0)%5;S.food=free();if(S.n%5===0){S.star=free();S.starT=420}}
      else if(S.star&&h[0]===S.star[0]&&h[1]===S.star[1]){grow=true;S.score+=5;S.eat=1;S.star=null;sfx.good();pp.add(cx,cy-8,'+5',PAL.s,22);fx.add(cx,cy,22,[PAL.s,'#fff'],{v:4})}
      if(grow)S.tail=null;else S.tail=S.s.pop()},
    draw(){const c=g.ctx;sh.on(c,()=>{c.fillStyle='#2f9e6e';c.fillRect(-10,-10,W+20,W+20);c.fillStyle='#35a876';for(let x=0;x<N;x++)for(let y=0;y<N;y++)if((x+y)%2)c.fillRect(x*U,y*U,U,U);
      fruit(c,S.kind,(S.food[0]+.5)*U,(S.food[1]+.5)*U,U*.46*(1+Math.sin(pulse)*.05));
      if(S.star&&(S.starT>120||Math.floor(S.starT/8)%2)){c.save();c.translate((S.star[0]+.5)*U,(S.star[1]+.5)*U);c.rotate(Math.sin(pulse*.7)*.3);star(c,0,0,U*.6);stk(c,PAL.s,4);c.restore()}
      /* cuerpo: la cabeza y la cola avanzan entre casillas para que el movimiento sea continuo */
      const f=S.st==='play'?S.f||0:1,s=S.s,P=s.map(p=>[(p[0]+.5)*U,(p[1]+.5)*U]),L=(a,b)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];if(P.length>1)P[0]=L(P[1],P[0]);const last=(s.length-1);if(S.tail)P.push(L([(S.tail[0]+.5)*U,(S.tail[1]+.5)*U],[(s[last][0]+.5)*U,(s[last][1]+.5)*U]));
      const body=(w,col)=>{c.lineCap='round';c.lineJoin='round';c.lineWidth=w;c.strokeStyle=col;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()};
      const dead=S.st==='over',m=dead?'#c9c2b0':PAL.s;c.save();c.translate(0,3);body(U*.9,'#0b4a3455');c.restore();body(U*.98,'#fff');body(U*.72,m);c.setLineDash([2,U*.9]);body(U*.3,dead?'#a59e8c':PAL.o);c.setLineDash([]);
      const h=P[0],d=S.dir,r=U*(.52+S.eat*.1);circ(c,h[0],h[1],r);stk(c,m,4);const ex=d[1]?U*.2:0,ey=d[0]?U*.2:0;for(const a of[1,-1]){const x=h[0]+d[0]*U*.12+ex*a,y=h[1]+d[1]*U*.12+ey*a;circ(c,x,y,U*.17);c.fillStyle='#fff';c.fill();if(dead){c.strokeStyle=PAL.ink;c.lineWidth=1.6;c.beginPath();c.moveTo(x-2.4,y-2.4);c.lineTo(x+2.4,y+2.4);c.moveTo(x+2.4,y-2.4);c.lineTo(x-2.4,y+2.4);c.stroke()}else{circ(c,x+d[0]*1.3,y+d[1]*1.3,U*.09);c.fillStyle=PAL.ink;c.fill()}}
      fx.draw(c);pp.draw(c)});
      if(S.st==='ready')tag(c,W,W,'¡A comer!','Desliza hacia donde quieras ir',W*.24);if(S.st==='over')tag(c,W,W,S.score+(S.score===1?' punto':' puntos'),'Desliza para jugar otra vez',W*.24);g.show(S.score);if(S.st!=='ready')g.say(S.star?'¡Corre a por la estrella!':S.st==='over'?'Desliza o pulsa una flecha para repetir':'')}});
  const turn=k=>{if(S.st==='over'){if(!A.carded())reset();return}const d=D[k],l=q.length?q[q.length-1]:S.dir,opp=d[0]===-l[0]&&d[1]===-l[1];if(S.st==='ready'){S.st='play';if(!opp)S.dir=d;return}
    if(opp||d[0]===l[0]&&d[1]===l[1])return;if(q.length<3)q.push(d)};
  swipe(el,turn,null,true);$(el,'.dpad').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();turn(+b.dataset.d)}});
  A.keyH=e=>{const m={ArrowLeft:0,ArrowRight:1,ArrowUp:2,ArrowDown:3}[e.key];if(m!=null){e.preventDefault();turn(m)}};
  reset();return()=>g.stop()}};
/* frutas en pegatina: manzana, naranja, uvas, cerezas y limón */
const fruit=(c,k,x,y,r)=>{c.save();c.translate(x,y);const leaf=(a,b)=>{c.fillStyle='#2f8a4a';c.beginPath();c.ellipse(a,b,r*.36,r*.18,-.6,0,7);c.fill()};
  if(k===2){const P=[[-.45,-.3],[.45,-.3],[0,-.35],[-.24,.2],[.24,.2],[0,.65]];c.fillStyle='#fff';P.forEach(p=>{circ(c,p[0]*r,p[1]*r,r*.56);c.fill()});c.fillStyle='#8f6df0';P.forEach(p=>{circ(c,p[0]*r,p[1]*r,r*.38);c.fill()});leaf(r*.2,-r*.85)}
  else if(k===3){c.strokeStyle='#2f8a4a';c.lineWidth=r*.16;c.beginPath();c.moveTo(-r*.4,r*.2);c.quadraticCurveTo(-r*.1,-r*.7,r*.3,-r*.9);c.quadraticCurveTo(r*.4,-r*.3,r*.45,r*.3);c.stroke();for(const p of[[-.42,.3],[.46,.4]]){circ(c,p[0]*r,p[1]*r,r*.46);stk(c,'#e0283a',r*.34)}}
  else{if(k===4)c.scale(1.12,.86);circ(c,0,0,r*.84);stk(c,[PAL.r,PAL.o,'','','#ffe04a'][k],r*.4);c.fillStyle='#ffffff70';c.beginPath();c.ellipse(-r*.32,-r*.32,r*.2,r*.13,-.7,0,7);c.fill();leaf(r*.26,-r*.86)}c.restore()};
A.dib.fruit=fruit;

/* ===== Ladrillos ===== */
G.bricks={name:'Ladrillos',d:'Rompe muros distintos y caza los premios que caen',p:'1',ac:'red',cat:'arcade',
  help:'Arrastra el dedo por la pantalla para mover la pala y toca el tablero para lanzar. Los ladrillos con remaches aguantan dos golpes. Algunos sueltan un premio: pala ancha, tres pelotas, pelota lenta o una vida. Cada muro es distinto y la pelota va más rápido.',
  rec:()=>{const b=store.get('brickbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const W=300,H=410,COL=[PAL.r,PAL.p,PAL.s,PAL.j,PAL.b,PAL.l,PAL.o],LV=[
    ['1111111','1111111','1111111','1111111'],['1.111.1','1111111','1121211','1111111','.11111.'],['...1...','..111..','.11211.','1112111','.11111.','..111..'],['2222222','1111111','.......','1111111','2222222'],
    ['1.1.1.1','.1.1.1.','1.1.1.1','.1.1.1.','2.2.2.2','.1.1.1.'],['11...11','111.111','.12121.','.12121.','111.111','11...11'],['1111111','1.....1','1.222.1','1.2.2.1','1.222.1','1.....1','1111111'],['.2...2.','1121211','1111111','.11111.','..1.1..','.2...2.'],
    ['2121212','1212121','2121212','1212121','1111111'],['1......','11.....','1112...','1111.2.','11111.2','1111112','1111111']],PW=['W','M','S','L'];
  let S;const fx=bits(),pp=pops(),sh=shaker();
  const build=()=>{const L=LV[(S.lv-1)%LV.length],bw=(W-16-6*4)/7;S.K=[];L.forEach((r,ri)=>[...r].forEach((v,c)=>{if(v!=='.')S.K.push({x:8+c*(bw+4),y:58+ri*19,w:bw,h:15,n:+v,c:COL[ri%COL.length]})}));S.D=[]};
  const serve=()=>{S.stuck=true;S.B=[{x:S.x,y:0,vx:0,vy:0}];S.wide=0;S.slow=0;S.combo=0};
  const reset=()=>{S={st:'ready',x:W/2,score:0,lives:3,lv:1,D:[]};build();serve();fx.clear();pp.clear()};
  const speed=()=>Math.min(7.6,3.7+S.lv*.28+(S.hits||0)*.012)*(S.slow>0?.68:1),PY=H-36,R=6.5;
  const launch=()=>{S.st='play';S.stuck=false;S.hits=0;const a=(Math.random()-.5)*.7,v=speed();S.B[0].vx=v*Math.sin(a);S.B[0].vy=-v*Math.cos(a);sfx.tap()};
  const g=play(el,{key:'brickbest',W,H,reset,chips:chip('lv','Nivel',1)+chip('vd','Vidas',3),tip:'Arrastra la pala y toca para lanzar',onShow:()=>{$(el,'#lv').textContent=S.lv;$(el,'#vd').textContent=Math.max(0,S.lives)},
    step(dt){fx.step(dt);pp.step(dt);if(S.st==='over')return;const pw=S.wide>0?98:66;S.pw=(S.pw||66)+(pw-(S.pw||66))*.2*dt;S.x=clamp(S.x,S.pw/2,W-S.pw/2);if(S.stuck){S.B[0].x=S.x;S.B[0].y=PY-R-6;return}
      S.wide-=dt;S.slow-=dt;const v=speed();for(const b of S.B){const m=Math.hypot(b.vx,b.vy)||1;b.vx*=v/m;b.vy*=v/m;if(Math.abs(b.vy)<.8)b.vy=b.vy<0?-.8:.8;
        const k=Math.ceil(v*dt/5);for(let i=0;i<k&&!b.out;i++){const px=b.x,py=b.y;b.x+=b.vx*dt/k;b.y+=b.vy*dt/k;
          if(b.x<R){b.x=R;b.vx=Math.abs(b.vx);sfx.tap()}if(b.x>W-R){b.x=W-R;b.vx=-Math.abs(b.vx);sfx.tap()}if(b.y<R){b.y=R;b.vy=Math.abs(b.vy);sfx.tap()}
          if(b.vy>0&&b.y+R>=PY-5&&py+R<=PY+4&&Math.abs(b.x-S.x)<S.pw/2+R){const h=clamp((b.x-S.x)/(S.pw/2),-1,1);b.vx=v*Math.sin(h*1.05);b.vy=-v*Math.cos(h*1.05);b.y=PY-5-R;S.hits++;S.combo=0;sfx.move()}
          for(const q of S.K){if(!q.n||b.x+R<q.x||b.x-R>q.x+q.w||b.y+R<q.y||b.y-R>q.y+q.h)continue;if(px+R*.6>q.x&&px-R*.6<q.x+q.w)b.vy=py<q.y+q.h/2?-Math.abs(b.vy):Math.abs(b.vy);else b.vx=px<q.x+q.w/2?-Math.abs(b.vx):Math.abs(b.vx);
            q.n--;S.combo++;const pt=10+Math.min(10,S.combo-1);S.score+=pt;sfx.note(420+Math.min(12,S.combo)*45,.12);if(!q.n){fx.add(q.x+q.w/2,q.y+q.h/2,9,[q.c,'#fff'],{v:3.4});if(S.combo>=4)pp.add(q.x+q.w/2,q.y,'×'+S.combo,'#fff',15);if(Math.random()<.13&&S.D.length<3)S.D.push({x:q.x+q.w/2,y:q.y,k:PW[Math.random()<.08?3:Math.random()*3|0]})}break}
          if(b.y>H+20)b.out=1}}
      S.B=S.B.filter(b=>!b.out);S.D=S.D.filter(d=>{d.y+=1.9*dt;if(d.y>PY-12&&d.y<PY+12&&Math.abs(d.x-S.x)<S.pw/2+10){sfx.good();S.score+=20;const nm={W:'Pala ancha',M:'Tres pelotas',S:'Pelota lenta',L:'Una vida más'}[d.k];pp.add(clamp(d.x,60,W-60),PY-24,nm,PAL.s,16);
          if(d.k==='W')S.wide=720;else if(d.k==='S')S.slow=600;else if(d.k==='L')S.lives++;else{const b=S.B[0];if(b)for(const a of[-.45,.45])S.B.push({x:b.x,y:b.y,vx:b.vx*Math.cos(a)-b.vy*Math.sin(a),vy:b.vx*Math.sin(a)+b.vy*Math.cos(a)})}return false}return d.y<H+20});
      if(!S.K.some(q=>q.n)){S.score+=100;S.lv++;sfx.win();toast('¡Nivel '+S.lv+'! +100');build();serve();return}
      if(!S.B.length){S.lives--;sh.hit(10);A.buzz(120);if(S.lives<=0){S.st='over';S.B=[];g.end(S.score,{title:'Nivel '+S.lv})}else{sfx.bad();serve()}}},
    draw(){const c=g.ctx;sh.on(c,()=>{grad(c,W,H,'#7a2417','#3a100a');c.fillStyle='#ffffff0a';for(let y=0;y<H;y+=22)for(let x=(y/22%2)*22-22;x<W;x+=44)c.fillRect(x+1,y+1,42,20);
      for(const q of S.K){if(!q.n)continue;RR(c,q.x,q.y+3,q.w,q.h,4);c.fillStyle='#00000040';c.fill();RR(c,q.x,q.y,q.w,q.h,4);c.fillStyle=q.c;c.fill();RR(c,q.x+1,q.y+1,q.w-2,q.h-2,3.4);c.strokeStyle='#ffffffb0';c.lineWidth=1.6;c.stroke();if(q.n>1){c.fillStyle='#17120a';for(const X of[q.x+6,q.x+q.w-6]){circ(c,X,q.y+q.h/2,2.2);c.fill()}}}
      for(const d of S.D){RR(c,d.x-13,d.y-9,26,18,9);stk(c,{W:PAL.b,M:PAL.l,S:PAL.j,L:PAL.r}[d.k],3.5);c.fillStyle='#17120a';c.strokeStyle='#17120a';c.lineWidth=2.4;c.beginPath();if(d.k==='W'){c.moveTo(d.x-7,d.y);c.lineTo(d.x+7,d.y);c.moveTo(d.x-4,d.y-3);c.lineTo(d.x-7,d.y);c.lineTo(d.x-4,d.y+3);c.moveTo(d.x+4,d.y-3);c.lineTo(d.x+7,d.y);c.lineTo(d.x+4,d.y+3);c.stroke()}
          else if(d.k==='M'){for(const X of[-6,0,6]){circ(c,d.x+X,d.y,2.4);c.fill()}}else if(d.k==='S'){c.arc(d.x,d.y,5,0,7);c.moveTo(d.x,d.y-3);c.lineTo(d.x,d.y);c.lineTo(d.x+2.4,d.y+1.6);c.stroke()}else{c.moveTo(d.x,d.y+5);c.bezierCurveTo(d.x-10,d.y-2,d.x-4,d.y-8,d.x,d.y-2.5);c.bezierCurveTo(d.x+4,d.y-8,d.x+10,d.y-2,d.x,d.y+5);c.fill()}}
      const w=S.pw||66;RR(c,S.x-w/2,PY-1,w,12,6);c.fillStyle='#00000045';c.fill();RR(c,S.x-w/2,PY-5,w,12,6);stk(c,S.wide>0&&(S.wide>90||Math.floor(S.wide/6)%2)?PAL.b:PAL.s,4);
      for(const b of S.B){circ(c,b.x+1,b.y+3,R);c.fillStyle='#00000040';c.fill();circ(c,b.x,b.y,R);c.fillStyle='#fff';c.fill();circ(c,b.x-2,b.y-2,2);c.fillStyle=PAL.s;c.fill()}
      fx.draw(c);pp.draw(c);big(c,W,fmt(S.score),40,32)});
      if(S.stuck&&S.st!=='over')tag(c,W,H,S.lives<3&&S.st==='play'?'Otra pelota':'Nivel '+S.lv,'Toca para lanzar',H*.62);if(S.st==='over')tag(c,W,H,fmt(S.score)+' puntos','Toca para jugar otra vez',H*.6);g.show(S.score,S.lv+'|'+S.lives);g.say(S.stuck?'Arrastra la pala y toca para lanzar':'Quedan '+S.K.filter(q=>q.n).length+' ladrillos')}});
  /* la pala sigue al dedo aunque esté por debajo del tablero, para no taparlo */
  el.style.touchAction='none';const mvp=e=>{if(e.pointerType==='mouse'||e.buttons)S.x=g.pt(e)[0]};el.addEventListener('pointermove',mvp);
  g.down(x=>{S.x=x;if(S.st==='over')reset();else if(S.stuck)launch()});
  A.keyH=e=>{if(e.key==='ArrowLeft'){S.x-=26;e.preventDefault()}else if(e.key==='ArrowRight'){S.x+=26;e.preventDefault()}else if(e.key===' '){S.st==='over'?reset():S.stuck&&launch();e.preventDefault()}};
  reset();return()=>g.stop()}};

/* ===== Avioncito ===== */
G.plane={name:'Avioncito',d:'Vuela de noche entre rascacielos y nubes',p:'1',ac:'sky',cat:'arcade',
  help:'Toca la pantalla para subir. Pasa entre los edificios y las nubes de tormenta. Cada hueco superado suma un punto y, poco a poco, los huecos se estrechan. Las estrellas valen dos puntos.',
  rec:()=>{const b=store.get('planebest',0);return b?'Récord '+b:''},
  mount(el){
  const W=300,H=430,X=80,PW=54;let S,tm=0;const fx=bits(),pp=pops(),sh=shaker();
  const stars=Array.from({length:34},()=>[Math.random()*W,Math.random()*250,Math.random()*1.3+.8,Math.random()*6]),far=Array.from({length:14},(_,i)=>[i*30,50+Math.random()*60]),near=Array.from({length:12},(_,i)=>[i*36,26+Math.random()*34]),CL=['#3f56b5','#7a4fb0','#2f7f8f','#a5486f'];
  const reset=()=>{S={st:'ready',y:200,vy:0,P:[],acc:40,score:0,tr:[],n:0};fx.clear();pp.clear()};
  const gap=()=>Math.max(104,138-S.n*.9),sp=()=>Math.min(3.1,2.15+S.n*.018);
  const die=()=>{S.st='over';S.vy=-4;sh.hit(10);fx.add(X,S.y,24,[PAL.r,'#fff',PAL.s],{v:5});g.end(S.score,'¡Choque!')};
  const g=play(el,{key:'planebest',W,H,reset,tip:'Toca el tablero para despegar',
    step(dt){tm+=dt;fx.step(dt);pp.step(dt);if(S.st==='ready'){S.y=200+Math.sin(tm/12)*6;return}if(S.st==='over'){if(S.y<H-26){S.vy=Math.min(10,S.vy+.4*dt);S.y+=S.vy*dt}return}
      const v=sp();S.vy=Math.min(8.6,S.vy+.3*dt);S.y+=S.vy*dt;S.acc+=v*dt;if(S.acc>=205){S.acc=0;const G0=gap();S.P.push({x:W+4,g:70+G0/2+Math.random()*(H-150-G0),h:G0,w:Array.from({length:36},()=>Math.random()<.6),c:CL[S.P.length?(CL.indexOf(S.P[S.P.length-1].c)+1)%4:0],s:Math.random()<.3})}
      for(const p of S.P){p.x-=v*dt;const t=p.g-p.h/2,b=p.g+p.h/2;if(!p.p&&p.x+PW<X-12){p.p=true;S.score++;S.n++;sfx.tap()}
        if(p.s&&Math.hypot(p.x+PW/2-X,p.g-S.y)<20){p.s=false;S.score+=2;sfx.good();pp.add(X+10,S.y-18,'+2',PAL.s,20);fx.add(p.x+PW/2,p.g,14,[PAL.s,'#fff'],{v:3})}
        if(X+13>p.x+4&&X-14<p.x+PW-4&&(S.y-8<t||S.y+8>b)){die();return}}
      S.P=S.P.filter(p=>p.x>-70);if(S.y>H-24||S.y<6){die();return}S.tr.push([X-18,S.y+1]);if(S.tr.length>20)S.tr.shift();S.tr.forEach(t=>t[0]-=v*dt)},
    draw(){const c=g.ctx;sh.on(c,()=>{grad(c,W,H,'#1b2a6b','#4a3f94','#c9628a','#ffb27a');stars.forEach(s=>{c.globalAlpha=.45+.45*Math.sin(tm/20+s[3]);c.fillStyle='#fff';circ(c,s[0],s[1],s[2]);c.fill()});c.globalAlpha=1;
      circ(c,236,74,22);stk(c,'#fff1c9',5);c.fillStyle='#ead9a4';for(const[a,b,r]of[[-7,-5,4],[6,3,5],[-3,9,3]]){circ(c,236+a,74+b,r);c.fill()}
      const run=(A2,k,y,w,f)=>{c.fillStyle=f;const L=A2.length*w;A2.forEach(([bx,h])=>{const x=((bx-tm*k)%L+L)%L-w;c.fillRect(x,y-h,w-5,h)})};run(far,.25,H-18,30,'#6a4a9a80');run(near,.55,H-18,36,'#3d3478');
      for(const p of S.P){const t=p.g-p.h/2,b=p.g+p.h/2;RR(c,p.x,b,PW,H-b+30,5);stk(c,p.c,5);c.fillStyle='#ffe08a';for(let r=0;r<12;r++)for(let k=0;k<3;k++)if(p.w[r*3+k]){const wy=b+12+r*17;if(wy<H-24)c.fillRect(p.x+9+k*13.5,wy,8,8)}c.fillStyle='#fff';c.fillRect(p.x+PW/2-1.5,b-13,3,11);circ(c,p.x+PW/2,b-14,3.4);c.fillStyle=Math.sin(tm/8)>0?PAL.r:'#8a2a14';c.fill();
        /* nube de tormenta */
        c.fillStyle='#fff';const cl=(e)=>{c.beginPath();c.rect(p.x-4-e,-20,PW+8+e*2,t-6);for(let i=0;i<4;i++)c.arc(p.x+4+i*15.5,t-17,13+(i%2)*4+e,0,7);c.fill()};cl(2.6);c.fillStyle='#4d5a86';cl(0);c.fillStyle='#ffffff1f';circ(c,p.x+14,t-34,9);c.fill();
        if(p.s){c.save();c.translate(p.x+PW/2,p.g);c.rotate(Math.sin(tm/14)*.25);star(c,0,0,12);stk(c,PAL.s,4);c.restore()}}
      c.fillStyle='#2a2350';c.fillRect(0,H-18,W,20);c.fillStyle='#ffc53d';for(let x=-((tm*2)%28);x<W;x+=28)c.fillRect(x,H-10,14,3);
      S.tr.forEach((t,i)=>{c.globalAlpha=i/S.tr.length*.7;c.fillStyle='#fff';circ(c,t[0],t[1]+2,1.4+i*.13);c.fill()});c.globalAlpha=1;plane(c,X,S.y,clamp(S.vy/11,-.45,.9),1.12);fx.draw(c);pp.draw(c);if(S.st!=='ready')big(c,W,S.score)});
      if(S.st==='ready')tag(c,W,H,'Toca para despegar','Cada toque sube un poco',H*.7);if(S.st==='over')tag(c,W,H,S.score+(S.score===1?' punto':' puntos'),'Toca para volver a volar');g.show(S.score);g.say(S.st==='ready'?'Toca el tablero para despegar':S.st==='over'?'Toca para volver a volar':'')}});
  const flap=()=>{if(S.st==='over'){reset();return}if(S.st==='ready')S.st='play';S.vy=-5.3;sfx.flap()};g.down(flap);
  A.keyH=e=>{if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();flap()}};reset();return()=>g.stop()}};
/* avión de pegatina, mirando a la derecha */
const plane=(c,x,y,rot,k=1,f='#fff4d6')=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);const body=()=>{c.beginPath();c.ellipse(0,0,18,7,0,0,7)},tail=()=>{c.beginPath();c.moveTo(-10,-2);c.lineTo(-20,-15);c.lineTo(-13,-15);c.lineTo(-4,-4);c.closePath()},wing=()=>{c.beginPath();c.moveTo(-4,1);c.lineTo(7,1);c.lineTo(-7,15);c.lineTo(-13,15);c.closePath()};
  c.lineJoin='round';c.strokeStyle='#fff';c.lineWidth=5;for(const p of[tail,body,wing]){p();c.stroke()}tail();c.fillStyle=PAL.r;c.fill();body();c.fillStyle=f;c.fill();c.fillStyle=PAL.r;c.fillRect(-15,1.6,29,2);c.fillStyle=PAL.navy;for(const X of[-8,-3,2]){circ(c,X,-1.6,1.5);c.fill()}c.fillStyle=PAL.b;c.beginPath();c.moveTo(8,-5);c.quadraticCurveTo(14,-4,16,-1);c.lineTo(8,-1);c.fill();wing();c.fillStyle='#e8d9b0';c.fill();c.restore()};
A.dib.plane=plane;

/* ===== Bloques ===== */
G.blocks={name:'Bloques',d:'Encaja las piezas y completa líneas',p:'1',ac:'lilac',cat:'arcade',
  help:'Toca el tablero para girar, arrastra a los lados para mover, arrastra despacio hacia abajo para bajar y desliza rápido hacia abajo para soltar la pieza. Toca «Guardar» para reservar una pieza y usarla más tarde. Cada 10 líneas sube el nivel.',
  rec:()=>{const b=store.get('blocksbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const W=10,H=20,PS=[[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],[[1,1],[1,1]],[[0,1,0],[1,1,1],[0,0,0]],[[0,1,1],[1,1,0],[0,0,0]],[[1,1,0],[0,1,1],[0,0,0]],[[1,0,0],[1,1,1],[0,0,0]],[[0,0,1],[1,1,1],[0,0,0]]];
  const PC=['#5bc8ff','#ffc53d','#b79dff','#2cc4a0','#ff5b3a','#5b7fff','#ff8a3d'],U=24;
  let best=store.get('blocksbest',0),S,raf,last=0,shown='';const fx=bits(),pp=pops(),sh=shaker();
  el.innerHTML=head('',chip('sc','Puntos',0)+chip('ln','Líneas',0)+chip('nv','Nivel',1)+chip('bs','Récord',best?fmt(best):'–'))+`<div class="blk"><div class="shell cvs"><canvas class="cv" id="cv"></canvas></div>
    <div class="side"><div class="nxt"><small>Siguientes</small><canvas id="nx"></canvas></div><button class="nxt" id="hd" aria-label="Guardar pieza"><small>Guardar</small><canvas id="hx"></canvas></button></div></div>
    <div class="status" id="st" aria-live="polite"></div>
    <div class="ctl"><button data-a="l" aria-label="Izquierda">${I.left}</button><button data-a="r" aria-label="Derecha">${I.right}</button><button data-a="rot" aria-label="Girar">${I.rot}</button><button data-a="d" aria-label="Bajar">${I.down}</button><button data-a="drop" class="big" aria-label="Soltar">${I.drop}</button></div>`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,W*U,H*U);
  const rot=m=>m[0].map((_,i)=>m.map(r=>r[i]).reverse());
  const hit=(m,x,y)=>{for(let r=0;r<m.length;r++)for(let c=0;c<m[r].length;c++)if(m[r][c]){const X=x+c,Y=y+r;if(X<0||X>=W||Y>=H)return true;if(Y>=0&&S.bd[Y][X])return true}return false};
  const pull=()=>{while(S.q.length<4){S.q.push(...shuf([0,1,2,3,4,5,6]))}return S.q.shift()};
  const put=k=>{const m=PS[k].map(r=>r.slice());S.cur={k,m,x:Math.floor((W-m[0].length)/2),y:k===0?-1:0};S.lockT=0;S.moves=0;S.acc=0;if(hit(S.cur.m,S.cur.x,S.cur.y))over()};
  const over=()=>{S.st='over';sh.hit(10);best=finish(S.score,{key:'blocksbest',title:'Nivel '+S.level,note:S.lines+(S.lines===1?' línea':' líneas')})};
  const spawn=()=>{S.held=false;put(pull());side()};
  const reset=()=>{S={st:'ready',bd:Array.from({length:H},()=>Array(W).fill(0)),q:[],hold:null,score:0,lines:0,level:1,acc:0,flash:null,combo:0};fx.clear();pp.clear();spawn();$(el,'#st').textContent='Toca para girar, arrastra para mover'};A.again=()=>{reset();S.st='play'};
  const ghost=()=>{let y=S.cur.y;while(!hit(S.cur.m,S.cur.x,y+1))y++;return y};
  const live=()=>{if(S.st==='play')return !S.flash;if(S.st==='over'){if(!A.carded())reset();return false}S.st='play';$(el,'#st').textContent='';return false};
  /* cada movimiento válido reinicia el tiempo de apoyo, con un tope para que la pieza no flote sin fin */
  const touch=()=>{if(S.moves++<14)S.lockT=0};
  const mv=dx=>{if(!live())return;if(!hit(S.cur.m,S.cur.x+dx,S.cur.y)){S.cur.x+=dx;touch();sfx.tap()}};
  const turn=()=>{if(!live())return;const m=rot(S.cur.m);for(const[k,j]of[[0,0],[-1,0],[1,0],[0,-1],[-2,0],[2,0],[-1,-1],[1,-1]])if(!hit(m,S.cur.x+k,S.cur.y+j)){S.cur.m=m;S.cur.x+=k;S.cur.y+=j;touch();sfx.move();return}};
  const hold=()=>{if(!live()||S.held)return;const k=S.cur.k,h=S.hold;S.hold=k;S.held=true;h==null?put(pull()):put(h);side();sfx.move()};
  const lock=()=>{const c=S.cur;c.m.forEach((r,ri)=>r.forEach((v,ci)=>{if(v&&c.y+ri>=0)S.bd[c.y+ri][c.x+ci]=c.k+1}));
    const full=[];S.bd.forEach((r,i)=>{if(r.every(Boolean))full.push(i)});
    if(full.length){S.flash=full;S.flashT=210;S.combo++;const p=[0,100,300,500,800][full.length]*S.level+(S.combo>1?50*(S.combo-1)*S.level:0);S.score+=p;const y=full[full.length-1]*U;pp.add(W*U/2,y,full.length>=4?'¡Cuatro! +'+p:'+'+p,PAL.s,26);full.forEach(i=>{for(let x=0;x<W;x++)fx.add((x+.5)*U,(i+.5)*U,2,[PC[S.bd[i][x]-1],'#fff'],{v:3})});if(full.length>=4){sfx.win();sh.hit(8)}else sfx.good();A.buzz(30)}else{S.combo=0;sfx.tap();spawn()}};
  const down=soft=>{if(!live())return false;if(!hit(S.cur.m,S.cur.x,S.cur.y+1)){S.cur.y++;S.acc=0;if(soft)S.score++;return true}return false};
  const drop=()=>{if(!live())return;const y=ghost(),n=y-S.cur.y;S.cur.y=y;S.score+=n*2;if(n>3)sh.hit(3);A.buzz(15);lock()};
  const step=ms=>{fx.step(ms/16.67);pp.step(ms/16.67);if(S.st!=='play')return;
    if(S.flash){S.flashT-=ms;if(S.flashT<=0){S.flash.forEach(i=>{S.bd.splice(i,1);S.bd.unshift(Array(W).fill(0))});S.lines+=S.flash.length;const nl=1+Math.floor(S.lines/10);if(nl>S.level){S.level=nl;toast('Nivel '+nl)}S.flash=null;spawn()}return}
    const iv=Math.max(60,800*Math.pow(.86,S.level-1)),ground=hit(S.cur.m,S.cur.x,S.cur.y+1);if(ground){S.lockT+=ms;if(S.lockT>=480)lock();return}S.acc+=ms;while(S.acc>=iv&&!hit(S.cur.m,S.cur.x,S.cur.y+1)){S.acc-=iv;S.cur.y++}};
  const cell=(c,x,y,u,f)=>{RR(c,x*u+.7,y*u+.7,u-1.4,u-1.4,u*.2);c.fillStyle=f;c.fill();RR(c,x*u+1.7,y*u+1.7,u-3.4,u-3.4,u*.15);c.strokeStyle='#ffffffb8';c.lineWidth=u*.07;c.stroke();c.fillStyle='#ffffff45';c.fillRect(x*u+u*.22,y*u+u*.2,u*.56,u*.13)};
  const draw=()=>{const c=ctx;sh.on(c,()=>{c.fillStyle='#2a2059';c.fillRect(-9,-9,W*U+18,H*U+18);c.fillStyle='#322768';for(let x=0;x<W;x+=2)c.fillRect(x*U,0,U,H*U);
      S.bd.forEach((r,y)=>r.forEach((v,x)=>{if(v)cell(c,x,y,U,S.flash&&S.flash.includes(y)?'#fff':S.st==='over'?'#8d84b5':PC[v-1])}));
      if(S.cur&&!S.flash&&S.st!=='over'){const gy=ghost();S.cur.m.forEach((r,ri)=>r.forEach((v,ci)=>{if(v&&gy+ri>=0){RR(c,(S.cur.x+ci)*U+2,(gy+ri)*U+2,U-4,U-4,5);c.setLineDash([4,3]);c.strokeStyle=PC[S.cur.k];c.lineWidth=2;c.stroke();c.setLineDash([])}}));S.cur.m.forEach((r,ri)=>r.forEach((v,ci)=>{if(v&&S.cur.y+ri>=0)cell(c,S.cur.x+ci,S.cur.y+ri,U,PC[S.cur.k])}))}
      fx.draw(c);pp.draw(c)});
    if(S.st==='ready')tag(c,W*U,H*U,'Toca para empezar','Gira, mueve y suelta',H*U*.42);if(S.st==='over')tag(c,W*U,H*U,fmt(S.score)+' puntos','Toca para jugar otra vez',H*U*.42);
    const t=`${S.score}|${S.lines}|${S.level}|${best}`;if(t!==shown){shown=t;$(el,'#sc').textContent=fmt(S.score);$(el,'#ln').textContent=S.lines;$(el,'#nv').textContent=S.level;$(el,'#bs').textContent=fmt(Math.max(best,S.score))}};
  const mini=(id,L,dim)=>{const n=$(el,id),d=Math.min(3,devicePixelRatio||1),w=n.clientWidth||56,h=w*(id==='#nx'?1.7:.85);n.style.height=h+'px';n.width=w*d;n.height=h*d;const c=n.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.globalAlpha=dim?.4:1;const u=w/4.4;L.forEach((k,j)=>{if(k==null)return;const m=PS[k].filter(r=>r.some(Boolean)),mw=k===1?2:k===0?4:3;c.save();c.translate((w-mw*u)/2,(h/L.length)*(j+.5)-m.length*u/2);m.forEach((r,ri)=>r.forEach((v,ci)=>{if(v)cell(c,ci,ri,u,PC[k])}));c.restore()});c.globalAlpha=1};
  const side=()=>{while(S.q.length<3)S.q.push(...shuf([0,1,2,3,4,5,6]));mini('#nx',S.q.slice(0,2));mini('#hx',[S.hold],S.held)};
  const loop=t=>{const ms=last?Math.min(100,t-last):16;last=t;step(ms);draw();raf=requestAnimationFrame(loop)};
  /* gestos */
  let g0=null;const cw=()=>cv.getBoundingClientRect().width/W;
  cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}g0={x:e.clientX,y:e.clientY,t:performance.now(),mx:0,my:0,moved:false,st:S.st}});
  cv.addEventListener('pointermove',e=>{if(!g0||S.st!=='play')return;const w=cw(),dx=e.clientX-g0.x-g0.mx*w,dy=e.clientY-g0.y-g0.my*w;
    if(Math.abs(dx)>=w*.85&&!g0.my){const s=Math.sign(dx);mv(s);g0.mx+=s;g0.moved=true}else if(dy>=w&&performance.now()-g0.t>240&&!g0.mx){down(true);g0.my++;g0.moved=true}});
  cv.addEventListener('pointerup',e=>{if(!g0)return;const g=g0;g0=null;const dy=e.clientY-g.y,dt=performance.now()-g.t,dx=e.clientX-g.x;if(g.st!=='play'){live();return}
    if(dy>46&&dt<320&&Math.abs(dy)>Math.abs(dx)*1.4)drop();else if(!g.moved&&Math.abs(dx)<12&&Math.abs(dy)<12)turn()});
  cv.addEventListener('pointercancel',()=>g0=null);
  $(el,'#hd').onclick=()=>hold();
  /* botones con repetición */
  let rep=0,rep2=0;const act=a=>({l:()=>mv(-1),r:()=>mv(1),rot:turn,d:()=>down(true),drop}[a])();
  const ctl=$(el,'.ctl'),stop=()=>{clearTimeout(rep);clearInterval(rep2)};
  ctl.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();const a=b.dataset.a;act(a);stop();if(['l','r','d'].includes(a))rep=setTimeout(()=>{rep2=setInterval(()=>act(a),50)},170)});
  for(const v of['pointerup','pointerleave','pointercancel'])ctl.addEventListener(v,stop);
  A.keyH=e=>{const m={ArrowLeft:()=>mv(-1),ArrowRight:()=>mv(1),ArrowUp:turn,ArrowDown:()=>down(true),' ':drop,c:hold,C:hold}[e.key];if(m){e.preventDefault();m()}};
  reset();raf=requestAnimationFrame(loop);
  return()=>{cancelAnimationFrame(raf);stop();ro.disconnect()}}};
})();
