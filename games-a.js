/* Juegos de acción y puzles numéricos */
(()=>{
const A=ARC,{store,shuf,clamp,$,fmt,seg,segOn,chip,head,col,stage,swipe,sfx,win,toast,record,I,G}=A;

/* ===== 2048 ===== */
G.n2048={name:'2048',d:'Junta fichas iguales hasta llegar a 2048',p:'1',ac:'sun',cat:'puzles',
  help:'Desliza en cualquier dirección: todas las fichas se mueven. Dos fichas iguales que chocan se suman. Llega a 2048.',
  rec:()=>{const b=store.get('2048best',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const add=st=>{const e=[];st.b.forEach((v,i)=>{if(!v)e.push(i)});if(!e.length)return -1;const i=e[Math.random()*e.length|0];st.b[i]=Math.random()<.9?2:4;return i};
  const fresh=()=>{const st={b:Array(16).fill(0),score:0,won:false,over:false};add(st);add(st);return st};
  let s=store.get('2048',null)||fresh(),prev=null,best=store.get('2048best',0),msg='',fx=new Set(),beat=false;
  const P=['#2b3042','#394057','#ffc53d','#ffa63d','#ff8a3d','#ff5b3a','#ff7aa8','#a58bff','#5b9dff','#2cc4a0','#f4f1ea'];
  const tile=v=>{if(!v)return'';const n=Math.min(Math.log2(v)-1,P.length-1);return `background:${P[n]};color:${n<2?'#f4f1ea':'#0b0c12'};${n>=6?`box-shadow:0 0 22px ${P[n]}66,inset 0 -4px 0 #0003;`:''}font-size:${v>=1024?'clamp(.85rem,4.4vw,1.2rem)':v>=128?'clamp(1rem,5.4vw,1.5rem)':''}`};
  const line=(d,k)=>{const r=[];for(let j=0;j<4;j++)r.push(d<2?k*4+j:j*4+k);return d%2?r.reverse():r};
  const canMove=b=>b.includes(0)||b.some((v,i)=>((i&3)<3&&v===b[i+1])||(i<12&&v===b[i+4]));
  const move=d=>{if(s.over)return;const snap=JSON.stringify(s);let ch=false,merged=0;fx=new Set();
    for(let k=0;k<4;k++){const idx=line(d,k),f=idx.map(i=>s.b[i]).filter(Boolean),o=[],m=[];
      for(let i=0;i<f.length;i++){if(f[i]===f[i+1]){o.push(f[i]*2);m.push(true);s.score+=f[i]*2;merged=Math.max(merged,f[i]*2);i++}else{o.push(f[i]);m.push(false)}}
      while(o.length<4){o.push(0);m.push(false)}idx.forEach((i,n)=>{if(s.b[i]!==o[n])ch=true;s.b[i]=o[n];if(m[n])fx.add(i)})}
    if(!ch){A.buzz(8);return}prev=snap;fx.add(add(s));msg='';merged?sfx.pop():sfx.move();
    if(s.score>best){best=s.score;store.set('2048best',best);if(!beat&&best>0){beat=true}}
    if(!s.won&&s.b.includes(2048)){s.won=true;msg='¡Has llegado a 2048! Puedes seguir.';win('¡2048!')}
    if(!canMove(s.b)){s.over=true;msg='Sin movimientos. Pulsa «Nueva partida».';sfx.lose();if(beat)toast('¡Nuevo récord: '+fmt(best)+'!')}
    store.set('2048',s);draw()};
  el.innerHTML=head('',chip('sc','Puntos',0)+chip('bs','Récord',0))+`<div class="shell"><div class="g4" id="g4"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const g4=$(el,'#g4');
  const draw=()=>{g4.innerHTML=s.b.map((v,i)=>`<div class="t${fx.has(i)&&v?' pop':''}" style="${tile(v)}">${v||''}</div>`).join('');
    $(el,'#sc').textContent=fmt(s.score);$(el,'#bs').textContent=fmt(best);$(el,'#st').textContent=msg||'Desliza el dedo sobre el tablero';$(el,'#un').disabled=!prev};
  $(el,'#nw').onclick=()=>{s=fresh();prev=null;msg='';fx=new Set();beat=false;store.set('2048',s);sfx.tap();draw()};
  $(el,'#un').onclick=()=>{if(!prev)return;s=JSON.parse(prev);prev=null;msg='';fx=new Set();store.set('2048',s);sfx.tap();draw()};
  swipe(g4,move);
  A.keyH=e=>{const m={ArrowLeft:0,ArrowRight:1,ArrowUp:2,ArrowDown:3}[e.key];if(m!=null){e.preventDefault();move(m)}};
  draw()}};

/* ===== Sudoku ===== */
G.sudoku={name:'Sudoku',d:'Tres niveles, pistas y partida guardada',p:'1',ac:'sky',cat:'puzles',
  help:'Rellena el tablero para que cada fila, columna y bloque de 3×3 tenga los números del 1 al 9 sin repetir. Los repetidos se marcan en rojo. Con «Notas» apuntas candidatos pequeños en una casilla. Cada sudoku tiene una única solución.',
  rec:()=>{const n=store.get('sdkwins',0);return n?n+' resueltos':''},
  mount(el){
  const ok=(b,i,n)=>{const r=i/9|0,c=i%9,br=r-r%3,bc=c-c%3;for(let k=0;k<9;k++){if(b[r*9+k]===n||b[k*9+c]===n||b[(br+(k/3|0))*9+bc+k%3]===n)return false}return true};
  const fill=(b,i)=>{if(i===81)return true;if(b[i])return fill(b,i+1);for(const n of shuf([1,2,3,4,5,6,7,8,9])){if(ok(b,i,n)){b[i]=n;if(fill(b,i+1))return true}}b[i]=0;return false};
  const make=lv=>{const sol=Array(81).fill(0);fill(sol,0);const p=sol.slice(),holes={facil:38,medio:47,dificil:54}[lv];
    /* quita números solo si la solución sigue siendo única */
    const count=(b,lim)=>{let i=b.indexOf(0);if(i<0)return 1;let n=0;for(let k=1;k<=9&&n<lim;k++)if(ok(b,i,k)){b[i]=k;n+=count(b,lim-n);b[i]=0}return n};
    let gone=0;for(const i of shuf([...Array(81).keys()])){if(gone>=holes)break;const keep=p[i];p[i]=0;if(count(p.slice(),2)===1)gone++;else p[i]=keep}
    return{lv,sol,giv:p.map(Boolean),v:p,sel:-1,done:false,hints:0,notes:Array(81).fill(0)}};
  const peer=(i,j)=>{const ri=i/9|0,rj=j/9|0,ci=i%9,cj=j%9;return ri===rj||ci===cj||((ri/3|0)===(rj/3|0)&&(ci/3|0)===(cj/3|0))};
  let s=store.get('sdk',null)||make('medio'),pen=false,undo=[];if(!s.notes)s.notes=Array(81).fill(0);
  el.innerHTML=head('',chip('hc','Pistas',0)+chip('wn','Resueltos',store.get('sdkwins',0)))+seg('lv',[['facil','Fácil'],['medio','Medio'],['dificil','Difícil']],s.lv)+
    `<div class="shell"><div class="sdk" id="sdk"></div></div><div class="status" id="st" aria-live="polite"></div><div class="pad" id="pad"></div><div class="bar"><button class="btn pri" id="nw">Nuevo sudoku</button></div>`;
  const save=()=>store.set('sdk',s);
  const draw=()=>{const bad=new Set();for(let i=0;i<81;i++)if(s.v[i])for(let j=i+1;j<81;j++)if(s.v[j]===s.v[i]&&peer(i,j)){bad.add(i);bad.add(j)}
    const sv=s.sel>=0?s.v[s.sel]:0;
    $(el,'#sdk').innerHTML=s.v.map((v,i)=>{const r=i/9|0,c=i%9,cl=[];if(s.giv[i])cl.push('g');if(c%3===2&&c<8)cl.push('br');if(r%3===2&&r<8)cl.push('bb');
      if(i===s.sel)cl.push('sel');else if(sv&&v===sv)cl.push('same');else if(s.sel>=0&&peer(i,s.sel))cl.push('hl');if(bad.has(i)&&!s.giv[i])cl.push('bad');
      const nt=!v&&s.notes[i]?`<span class="nts">${[1,2,3,4,5,6,7,8,9].map(n=>`<i>${s.notes[i]&(1<<n)?n:''}</i>`).join('')}</span>`:'';
      return `<button data-i="${i}" class="${cl.join(' ')}" aria-label="Fila ${r+1}, columna ${c+1}">${v||nt}</button>`}).join('');
    const cnt=n=>s.v.filter(x=>x===n).length;
    $(el,'#pad').innerHTML=[1,2,3,4,5,6,7,8,9].map(n=>`<button data-n="${n}" ${cnt(n)>=9?'disabled':''}>${n}<small>${9-cnt(n)}</small></button>`).join('')+`<button class="w${pen?' on':''}" data-n="p">Notas ${pen?'sí':'no'}</button><button class="w" data-n="u" ${undo.length?'':'disabled'}>Deshacer</button><button class="w" data-n="0">Borrar</button><button class="w" data-n="h">Pista</button>`;
    $(el,'#hc').textContent=s.hints;$(el,'#wn').textContent=store.get('sdkwins',0);
    $(el,'#st').textContent=s.done?`¡Resuelto!${s.hints?` Con ${s.hints} pista${s.hints>1?'s':''}.`:' Sin pistas.'}`:bad.size?'Hay números repetidos en rojo':s.sel<0?'Toca una casilla y elige un número':''};
  const put=n=>{if(n==='p'){pen=!pen;sfx.tap();draw();return}
    if(n==='u'){const u=undo.pop();if(u){s.v=u.v;s.notes=u.notes;s.sel=u.sel;sfx.tap();save();draw()}return}
    if(s.done||s.sel<0||s.giv[s.sel])return;undo.push({v:s.v.slice(),notes:s.notes.slice(),sel:s.sel});if(undo.length>80)undo.shift();
    if(pen&&n!=='h'&&n){if(s.v[s.sel])return;s.notes[s.sel]^=1<<n;sfx.tap();save();draw();return}
    if(n==='h'){s.v[s.sel]=s.sol[s.sel];s.giv[s.sel]=true;s.hints++}else{s.v[s.sel]=n;if(!n)s.notes[s.sel]=0}sfx.tap();
    if(s.v[s.sel])for(let j=0;j<81;j++)if(peer(j,s.sel))s.notes[j]&=~(1<<s.v[s.sel]);
    if(!s.v.includes(0)){let good=true;for(let i=0;i<81&&good;i++)for(let j=i+1;j<81;j++)if(s.v[i]===s.v[j]&&peer(i,j)){good=false;break}
      if(good){s.done=true;store.set('sdkwins',store.get('sdkwins',0)+1);win('¡Sudoku resuelto!')}}
    save();draw()};
  $(el,'#sdk').onclick=e=>{const b=e.target.closest('button');if(!b)return;s.sel=+b.dataset.i;save();draw()};
  $(el,'#pad').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset.n;put(/^[hpu]$/.test(d)?d:+d)};
  const fresh=lv=>{s=make(lv);undo=[];save();segOn(el,'lv',lv);draw()};
  $(el,'[data-seg=lv]').onclick=e=>{const b=e.target.closest('button');if(b)fresh(b.dataset.v)};
  $(el,'#nw').onclick=()=>fresh(s.lv);
  A.keyH=e=>{if(/^[1-9]$/.test(e.key))put(+e.key);else if(e.key==='n'||e.key==='N')put('p');else if(['Backspace','Delete','0'].includes(e.key))put(0);
    else{const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[e.key];if(d!=null){e.preventDefault();s.sel=s.sel<0?0:clamp(s.sel+d,0,80);draw()}}};
  draw()}};

/* ===== Buscaminas ===== */
G.minas={name:'Buscaminas',d:'Despeja el campo sin pisar ni una mina',p:'1',ac:'red',cat:'puzles',
  help:'Cada número dice cuántas minas tocan esa casilla. Usa el modo bandera (o mantén pulsado en ordenador con clic derecho) para marcar minas. El primer toque nunca es mina.',
  rec:()=>{const b=store.get('msbest_facil',0);return b?'Fácil en '+b+' s':''},
  mount(el){
  const cfg={facil:[9,9,10],medio:[9,13,20],dificil:[9,16,32]};
  let s,mode='abrir';
  const nb=i=>{const r=i/s.C|0,c=i%s.C,o=[];for(let dr=-1;dr<2;dr++)for(let dc=-1;dc<2;dc++){if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;if(rr>=0&&rr<s.R&&cc>=0&&cc<s.C)o.push(rr*s.C+cc)}return o};
  const reset=lv=>{const[C,R,M]=cfg[lv];s={lv,C,R,M,N:C*R,cnt:[],started:false,over:false,won:false,t0:0,boom:-1};s.mine=Array(s.N).fill(false);s.open=Array(s.N).fill(false);s.flag=Array(s.N).fill(false);store.set('mslv',lv)};
  const plant=i=>{const safe=new Set([i,...nb(i)]);shuf([...Array(s.N).keys()].filter(k=>!safe.has(k))).slice(0,s.M).forEach(k=>s.mine[k]=true);
    s.cnt=s.mine.map((m,k)=>nb(k).filter(j=>s.mine[j]).length);s.started=true;s.t0=Date.now()};
  const open=i=>{if(s.over||s.flag[i]||s.open[i])return;if(!s.started)plant(i);
    if(s.mine[i]){s.boom=i;s.over=true;s.mine.forEach((m,k)=>{if(m)s.open[k]=true});sfx.bad();A.buzz(200);return}
    const q=[i];let n=0;while(q.length){const k=q.pop();if(s.open[k])continue;s.open[k]=true;n++;s.flag[k]=false;if(!s.cnt[k])nb(k).forEach(j=>{if(!s.open[j]&&!s.mine[j])q.push(j)})}
    n>3?sfx.pop():sfx.tap();
    if(s.open.filter(Boolean).length===s.N-s.M){s.over=s.won=true;s.secs=Math.round((Date.now()-s.t0)/1000);const nr=record('msbest_'+s.lv,s.secs,true);win(nr?`¡Récord: ${s.secs} s!`:'¡Campo despejado!')}};
  const flag=i=>{if(s.over||s.open[i])return;s.flag[i]=!s.flag[i];sfx.tap()};
  reset(store.get('mslv','facil'));
  el.innerHTML=head('',chip('ml','Minas',0)+chip('bt','Récord',0))+`<div id="lvw"></div><div class="shell"><div class="ms" id="ms"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="bar"><button class="btn" id="md"></button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const draw=()=>{$(el,'#lvw').innerHTML=seg('lv',[['facil','Fácil'],['medio','Medio'],['dificil','Difícil']],s.lv);
    const g=$(el,'#ms');g.style.gridTemplateColumns=`repeat(${s.C},minmax(0,1fr))`;
    g.innerHTML=s.mine.map((m,i)=>{if(s.open[i])return m?`<button class="o${i===s.boom?' x':''}" data-i="${i}" aria-label="Mina"><i class="mn"></i></button>`:`<button class="o n${s.cnt[i]}" data-i="${i}">${s.cnt[i]||''}</button>`;
      return `<button data-i="${i}" aria-label="Casilla cerrada">${s.flag[i]?'<i class="fl"></i>':''}</button>`}).join('');
    $(el,'#ml').textContent=s.M-s.flag.filter(Boolean).length;
    const b=store.get('msbest_'+s.lv,0);$(el,'#bt').textContent=b?b+' s':'–';
    $(el,'#md').textContent=mode==='abrir'?'Modo: abrir':'Modo: bandera';$(el,'#md').classList.toggle('pri',mode==='bandera');
    $(el,'#st').textContent=s.won?`¡Despejado en ${s.secs} s!`:s.over?'¡Boom! Prueba otra vez.':mode==='bandera'?'Toca para poner o quitar banderas':'Toca para abrir casillas'};
  const g=$(el,'#ms');
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;mode==='bandera'?flag(i):open(i);draw()};
  g.oncontextmenu=e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();flag(+b.dataset.i);draw()};
  $(el,'#md').onclick=()=>{mode=mode==='abrir'?'bandera':'abrir';sfx.tap();draw()};
  $(el,'#nw').onclick=()=>{reset(s.lv);draw()};
  $(el,'#lvw').onclick=e=>{const b=e.target.closest('button');if(b){reset(b.dataset.v);draw()}};
  draw()}};

/* ===== Serpiente ===== */
G.snake={name:'Serpiente',d:'Come, crece y no te muerdas la cola',p:'1',ac:'jade',cat:'arcade',
  help:'Desliza el dedo sobre el tablero o usa los botones para girar. Cada fruta suma un punto y la serpiente acelera.',
  rec:()=>{const b=store.get('snakebest',0);return b?'Récord '+b:''},
  mount(el){
  const N=16;let best=store.get('snakebest',0),s,dir,q,food,alive,running,score,timer,raf,pulse=0;
  el.innerHTML=head('',chip('sc','Puntos',0)+chip('bs','Récord',best))+`<div class="shell"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite"></div>
    <div class="dpad"><button class="u" data-d="2" aria-label="Arriba">${I.up}</button><button class="l" data-d="0" aria-label="Izquierda">${I.left}</button><button class="d" data-d="3" aria-label="Abajo">${I.down}</button><button class="r" data-d="1" aria-label="Derecha">${I.right}</button></div>`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,N,N),C={w:col('s2'),r:col('red'),j:col('jade'),y:col('sun'),k:col('bg'),l:col('s3')};
  const place=()=>{let p;do{p=[Math.random()*N|0,Math.random()*N|0]}while(s.some(c=>c[0]===p[0]&&c[1]===p[1]));return p};
  const reset=()=>{s=[[6,8],[5,8],[4,8]];dir=[1,0];q=[];alive=true;running=false;score=0;food=place();ui('Desliza o pulsa una flecha para empezar')};
  const ui=m=>{$(el,'#sc').textContent=score;$(el,'#bs').textContent=best;if(m!=null)$(el,'#st').textContent=m};
  const D=[[-1,0],[1,0],[0,-1],[0,1]];
  const turn=k=>{if(!alive){reset();return}const d=D[k],last=q.length?q[q.length-1]:dir;
    if((d[0]===-last[0]&&d[1]===-last[1])||(d[0]===last[0]&&d[1]===last[1])){if(!running)start();return}
    if(q.length<3)q.push(d);if(!running)start()};
  const start=()=>{running=true;ui('');tick()};
  const tick=()=>{timer=setTimeout(step,Math.max(68,150-score*3))};
  const step=()=>{if(q.length)dir=q.shift();const h=[s[0][0]+dir[0],s[0][1]+dir[1]];
    if(h[0]<0||h[1]<0||h[0]>=N||h[1]>=N||s.slice(0,-1).some(c=>c[0]===h[0]&&c[1]===h[1])){alive=false;running=false;sfx.lose();A.buzz(150);
      if(score>best&&score>0){best=score;store.set('snakebest',best);win('¡Nuevo récord: '+score+'!')}ui(`Fin con ${score} puntos. Toca una flecha para repetir.`);return}
    s.unshift(h);if(h[0]===food[0]&&h[1]===food[1]){score++;food=place();sfx.pop();ui()}else s.pop();tick()};
  const draw=()=>{pulse+=.08;ctx.fillStyle=C.w;ctx.fillRect(0,0,N,N);
    ctx.fillStyle=C.l;for(let x=0;x<N;x++)for(let y=0;y<N;y++)if((x+y)%2)ctx.fillRect(x,y,1,1);
    ctx.save();ctx.shadowColor=C.y;ctx.shadowBlur=.8+Math.sin(pulse)*.3;ctx.fillStyle=C.y;ctx.beginPath();ctx.arc(food[0]+.5,food[1]+.5,.32+Math.sin(pulse)*.04,0,7);ctx.fill();ctx.restore();
    ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=alive?C.j:C.r;ctx.lineWidth=.72;ctx.beginPath();s.forEach((c,i)=>i?ctx.lineTo(c[0]+.5,c[1]+.5):ctx.moveTo(c[0]+.5,c[1]+.5));ctx.stroke();
    const h=s[0];ctx.fillStyle=alive?C.j:C.r;ctx.beginPath();ctx.arc(h[0]+.5,h[1]+.5,.44,0,7);ctx.fill();
    const ex=dir[1]?.18:0,ey=dir[0]?.18:0;ctx.fillStyle=C.k;[[1,1],[-1,-1]].forEach(([a])=>{ctx.beginPath();ctx.arc(h[0]+.5+dir[0]*.15+ex*a,h[1]+.5+dir[1]*.15+ey*a,.09,0,7);ctx.fill()});
    raf=requestAnimationFrame(draw)};
  swipe(cv,turn);$(el,'.dpad').onclick=e=>{const b=e.target.closest('button');if(b)turn(+b.dataset.d)};
  A.keyH=e=>{const m={ArrowLeft:0,ArrowRight:1,ArrowUp:2,ArrowDown:3}[e.key];if(m!=null){e.preventDefault();turn(m)}};
  reset();draw();
  return()=>{clearTimeout(timer);cancelAnimationFrame(raf);ro.disconnect()}}};

/* ===== Ladrillos ===== */
G.bricks={name:'Ladrillos',d:'Rompe el muro con la pelota',p:'1',ac:'red',cat:'arcade',
  help:'Arrastra el dedo por el tablero para mover la pala y toca para lanzar. Tienes tres vidas; cada muro que rompes acelera la pelota.',
  rec:()=>{const b=store.get('brickbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  let best=store.get('brickbest',0),P,B,bricks,score,lives,level,stuck,over,raf,last=0,shown='',sp=[];
  el.innerHTML=head('',chip('sc','Puntos',0)+chip('vd','Vidas',3)+chip('bs','Récord',best))+`<div class="shell"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite"></div>
    <div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,300,400),RC=['red','rose','sun','jade','sky','lilac'].map(col),C={w:col('s2'),k:col('ink'),l:col('s3')};
  const build=()=>{bricks=[];const bw=(300-16-6*4)/7;for(let r=0;r<6;r++)for(let c=0;c<7;c++)bricks.push({x:8+c*(bw+4),y:48+r*17,w:bw,h:12,r,alive:true})};
  const serve=()=>{stuck=true;B={x:P.x,y:P.y-7,r:6,vx:0,vy:0}};
  const reset=()=>{P={x:150,w:66,y:370,h:10};score=0;lives=3;level=1;over=false;sp=[];build();serve()};
  const launch=()=>{if(over){reset();return}if(!stuck)return;stuck=false;sfx.tap();const v=3.6+level*.4,a=(Math.random()-.5)*.8;B.vx=v*Math.sin(a);B.vy=-v*Math.cos(a)};
  const burst=(x,y,c)=>{for(let i=0;i<9;i++)sp.push({x,y,vx:(Math.random()-.5)*4,vy:(Math.random()-.8)*3,t:30,c})};
  const step=dt=>{P.x=clamp(P.x,P.w/2,300-P.w/2);sp.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.15*dt;p.t-=dt});sp=sp.filter(p=>p.t>0);
    if(stuck){B.x=P.x;B.y=P.y-B.r-1;return}
    const px=B.x,py=B.y;B.x+=B.vx*dt;B.y+=B.vy*dt;
    if(B.x<B.r){B.x=B.r;B.vx=Math.abs(B.vx);sfx.tap()}if(B.x>300-B.r){B.x=300-B.r;B.vx=-Math.abs(B.vx);sfx.tap()}if(B.y<B.r){B.y=B.r;B.vy=Math.abs(B.vy);sfx.tap()}
    if(B.vy>0&&B.y+B.r>=P.y&&py+B.r<=P.y+2&&B.x>=P.x-P.w/2-B.r&&B.x<=P.x+P.w/2+B.r){const h=clamp((B.x-P.x)/(P.w/2),-1,1),v=Math.min(9,Math.hypot(B.vx,B.vy)*1.01);B.vx=v*Math.sin(h*1.05);B.vy=-v*Math.cos(h*1.05);B.y=P.y-B.r;sfx.move()}
    for(const k of bricks){if(!k.alive)continue;if(B.x+B.r>k.x&&B.x-B.r<k.x+k.w&&B.y+B.r>k.y&&B.y-B.r<k.y+k.h){k.alive=false;score+=10;burst(k.x+k.w/2,k.y+k.h/2,RC[k.r]);sfx.pop();
      if(px+B.r>k.x&&px-B.r<k.x+k.w)B.vy=-B.vy;else B.vx=-B.vx;break}}
    if(!bricks.some(k=>k.alive)){level++;build();serve();sfx.good();toast('Nivel '+level)}
    if(B.y>412){lives--;A.buzz(120);if(lives<=0){over=true;stuck=true;sfx.lose();if(score>best){best=score;store.set('brickbest',best);win('¡Nuevo récord: '+fmt(score)+'!')}}else{sfx.bad();serve()}}};
  const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h)};
  const draw=()=>{ctx.fillStyle=C.w;ctx.fillRect(0,0,300,400);
    for(const k of bricks)if(k.alive){ctx.fillStyle=RC[k.r];rr(k.x,k.y,k.w,k.h,3);ctx.fill();ctx.fillStyle='#ffffff30';ctx.fillRect(k.x+2,k.y+1,k.w-4,2)}
    sp.forEach(p=>{ctx.globalAlpha=p.t/30;ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,3,3)});ctx.globalAlpha=1;
    ctx.fillStyle=C.k;rr(P.x-P.w/2,P.y,P.w,P.h,5);ctx.fill();
    ctx.save();ctx.shadowColor='#fff';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill();ctx.restore();
    const m=over?`Fin: ${fmt(score)} puntos. Toca el tablero para jugar otra vez.`:stuck?'Arrastra para mover la pala y toca para lanzar':`Nivel ${level}`;
    const t=`${score}|${lives}|${m}`;if(t!==shown){shown=t;$(el,'#sc').textContent=fmt(score);$(el,'#vd').textContent=Math.max(0,lives);$(el,'#bs').textContent=fmt(best);$(el,'#st').textContent=m}};
  const loop=t=>{const dt=last?Math.min(2,(t-last)/16.67):1;last=t;if(!over)step(dt);draw();raf=requestAnimationFrame(loop)};
  const px=e=>{const r=cv.getBoundingClientRect();P.x=(e.clientX-r.left)/r.width*300};
  cv.addEventListener('pointermove',px);cv.addEventListener('pointerdown',e=>{px(e);launch()});
  $(el,'#nw').onclick=reset;
  A.keyH=e=>{if(e.key==='ArrowLeft'){P.x-=24;e.preventDefault()}else if(e.key==='ArrowRight'){P.x+=24;e.preventDefault()}else if(e.key===' '){launch();e.preventDefault()}};
  reset();raf=requestAnimationFrame(loop);
  return()=>{cancelAnimationFrame(raf);ro.disconnect()}}};

/* ===== Avioncito ===== */
G.plane={name:'Avioncito',d:'Vuela de noche entre rascacielos y nubes',p:'1',ac:'sky',cat:'arcade',
  help:'Toca la pantalla para subir. Pasa entre los edificios y las nubes de tormenta. Cada hueco superado suma un punto.',
  rec:()=>{const b=store.get('planebest',0);return b?'Récord '+b:''},
  mount(el){
  let best=store.get('planebest',0),y,vy,pipes,acc,score,st,dead,raf,last=0,tm=0,shown='',trail=[];
  const GAP=124,PW=50,X=80;
  const stars=Array.from({length:50},()=>[Math.random()*300,Math.random()*260,Math.random()*1.2+.3,Math.random()*6]);
  const city=Array.from({length:30},(_,i)=>[i*14,20+Math.random()*40]);
  el.innerHTML=head('',chip('sc','Puntos',0)+chip('bs','Récord',best))+`<div class="shell"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite"></div>`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,300,400),C={r:col('red'),y:col('sun'),k:col('bg'),s:col('sky'),i:col('ink')};
  const reset=()=>{y=190;vy=0;pipes=[];acc=60;score=0;st='ready';trail=[]};
  const flap=()=>{if(st==='dead'){if(performance.now()-dead>500)reset();return}if(st==='ready')st='play';vy=-5.4;sfx.flap()};
  const die=()=>{st='dead';dead=performance.now();sfx.lose();A.buzz(150);if(score>best){best=score;store.set('planebest',best);win('¡Nuevo récord: '+score+'!')}};
  const step=dt=>{tm+=dt;if(st==='ready'){y=190+Math.sin(tm/12)*6;return}if(st!=='play')return;
    vy=Math.min(9,vy+.3*dt);y+=vy*dt;acc+=dt;if(acc>=95){acc=0;const w=[];for(let i=0;i<30;i++)w.push(Math.random()<.55);pipes.push({x:300,g:85+Math.random()*180,p:false,w})}
    for(const p of pipes){p.x-=2.15*dt;if(!p.p&&p.x+PW<X-12){p.p=true;score++;sfx.tap()}
      if(X+12>p.x+3&&X-13<p.x+PW-3&&(y-8<p.g-GAP/2||y+8>p.g+GAP/2))die()}
    pipes=pipes.filter(p=>p.x>-60);if(y>376||y<4)die();
    trail.push([X-16,y]);if(trail.length>18)trail.shift();trail.forEach(t=>t[0]-=2.15*dt)};
  const cloud=(x,y,w)=>{ctx.beginPath();for(let i=0;i<5;i++)ctx.arc(x+w*(.1+i*.2),y,w*.2+(i%2)*4,0,7);ctx.fill()};
  const draw=()=>{const g=ctx.createLinearGradient(0,0,0,400);g.addColorStop(0,'#0a0f2c');g.addColorStop(.7,'#1c2553');g.addColorStop(1,'#3a2a4a');ctx.fillStyle=g;ctx.fillRect(0,0,300,400);
    stars.forEach(s=>{ctx.globalAlpha=.4+.4*Math.sin(tm/20+s[3]);ctx.fillStyle='#fff';ctx.fillRect(s[0],s[1],s[2],s[2])});ctx.globalAlpha=1;
    ctx.fillStyle='#fff4d6';ctx.beginPath();ctx.arc(240,62,16,0,7);ctx.fill();ctx.fillStyle='#0a0f2c';ctx.beginPath();ctx.arc(232,56,15,0,7);ctx.fill();
    ctx.fillStyle='#151b3e';city.forEach(([cx,h])=>{const x=((cx-tm*.4)%420+420)%420-20;ctx.fillRect(x,388-h,12,h)});
    for(const p of pipes){const top=p.g-GAP/2,bot=p.g+GAP/2;
      ctx.fillStyle='#232a52';ctx.fillRect(p.x,bot,PW,400-bot);ctx.fillStyle='#ffd77a';
      for(let r=0;r<10;r++)for(let c=0;c<3;c++)if(p.w[(r*3+c)%30]){const wy=bot+10+r*14;if(wy<386)ctx.fillRect(p.x+8+c*13,wy,7,6)}
      ctx.fillStyle=C.r;ctx.fillRect(p.x+PW/2-1,bot-8,2,8);if(Math.sin(tm/8)>0){ctx.beginPath();ctx.arc(p.x+PW/2,bot-9,2.5,0,7);ctx.fill()}
      ctx.fillStyle='#2d335a';ctx.fillRect(p.x,0,PW,top-12);ctx.fillStyle='#363d6b';cloud(p.x-8,top-12,PW+16);}
    ctx.fillStyle='#0b0c12';ctx.fillRect(0,388,300,12);
    trail.forEach((t,i)=>{ctx.globalAlpha=i/trail.length*.35;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(t[0],t[1]+2,1.2+i*.08,0,7);ctx.fill()});ctx.globalAlpha=1;
    ctx.save();ctx.translate(X,y);ctx.rotate(clamp(vy/12,-.5,.8));
    ctx.fillStyle='#f4f1ea';ctx.beginPath();ctx.ellipse(0,0,17,6.5,0,0,7);ctx.fill();
    ctx.fillStyle=C.r;ctx.beginPath();ctx.moveTo(-11,-2);ctx.lineTo(-19,-14);ctx.lineTo(-14,-14);ctx.lineTo(-6,-3);ctx.fill();
    ctx.fillStyle='#c9cfdf';ctx.beginPath();ctx.moveTo(-3,1);ctx.lineTo(6,1);ctx.lineTo(-7,13);ctx.lineTo(-11,13);ctx.fill();
    ctx.fillStyle=C.s;ctx.fillRect(4,-3,8,2.5);ctx.fillStyle=C.r;ctx.fillRect(-14,0,26,1.6);ctx.restore();
    ctx.fillStyle='#fff';ctx.font='800 36px Unbounded,system-ui,sans-serif';ctx.textAlign='center';if(st!=='ready')ctx.fillText(score,150,56);
    const m=st==='ready'?'Toca el tablero para despegar':st==='dead'?`Fin: ${score}. Toca para repetir.`:'';
    const t=score+'|'+m;if(t!==shown){shown=t;$(el,'#sc').textContent=score;$(el,'#bs').textContent=best;$(el,'#st').textContent=m}};
  const loop=t=>{const dt=last?Math.min(2,(t-last)/16.67):1;last=t;step(dt);draw();raf=requestAnimationFrame(loop)};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();flap()});
  A.keyH=e=>{if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();flap()}};
  reset();raf=requestAnimationFrame(loop);
  return()=>{cancelAnimationFrame(raf);ro.disconnect()}}};

/* ===== Bloques ===== */
G.blocks={name:'Bloques',d:'Encaja las piezas y completa líneas',p:'1',ac:'lilac',cat:'arcade',
  help:'Toca el tablero para girar, arrastra a los lados para mover y desliza rápido hacia abajo para dejar caer la pieza. También tienes botones. Cada 10 líneas sube el nivel.',
  rec:()=>{const b=store.get('blocksbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const W=10,H=20,PS=[[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],[[1,1],[1,1]],[[0,1,0],[1,1,1],[0,0,0]],[[0,1,1],[1,1,0],[0,0,0]],[[1,1,0],[0,1,1],[0,0,0]],[[1,0,0],[1,1,1],[0,0,0]],[[0,0,1],[1,1,1],[0,0,0]]];
  const PC=['#5bc8ff','#ffc53d','#a58bff','#2cc4a0','#ff5b3a','#4f7bff','#ff8a3d'];
  let best=store.get('blocksbest',0),bd,cur,nextK,bag,score,lines,level,state,acc,lockT,flash,flashT,raf,last=0,shown='';
  el.innerHTML=head('',chip('sc','Puntos',0)+chip('ln','Líneas',0)+chip('nv','Nivel',1))+`<div class="blk"><div class="shell" style="padding:8px"><canvas class="cv" id="cv"></canvas></div>
    <div class="side"><div class="nxt"><canvas id="nx"></canvas></div><div class="chip"><b id="bs">${fmt(best)}</b><span>Récord</span></div></div></div>
    <div class="status" id="st" aria-live="polite"></div>
    <div class="ctl"><button data-a="l" aria-label="Izquierda">${I.left}</button><button data-a="r" aria-label="Derecha">${I.right}</button><button data-a="rot" aria-label="Girar">${I.rot}</button><button data-a="d" aria-label="Bajar">${I.down}</button><button data-a="drop" class="big" aria-label="Soltar">${I.drop}</button></div>`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,W,H),nx=$(el,'#nx'),nctx=nx.getContext('2d');
  const rot=m=>m[0].map((_,i)=>m.map(r=>r[i]).reverse());
  const hit=(m,x,y)=>{for(let r=0;r<m.length;r++)for(let c=0;c<m[r].length;c++)if(m[r][c]){const X=x+c,Y=y+r;if(X<0||X>=W||Y>=H)return true;if(Y>=0&&bd[Y][X])return true}return false};
  const pull=()=>{if(!bag.length)bag=shuf([0,1,2,3,4,5,6]);return bag.pop()};
  const spawn=()=>{const k=nextK;nextK=pull();const m=PS[k].map(r=>r.slice());cur={k,m,x:Math.floor((W-m[0].length)/2),y:k===0?-1:0};lockT=0;
    if(hit(cur.m,cur.x,cur.y)){state='over';sfx.lose();A.buzz(200);if(score>best){best=score;store.set('blocksbest',best);win('¡Nuevo récord: '+fmt(score)+'!')}}drawNext()};
  const reset=()=>{bd=Array.from({length:H},()=>Array(W).fill(0));bag=[];nextK=pull();score=0;lines=0;level=1;acc=0;flash=null;state='ready';spawn()};
  const ghost=()=>{let y=cur.y;while(!hit(cur.m,cur.x,y+1))y++;return y};
  const mv=dx=>{if(state!=='play')return start();if(!hit(cur.m,cur.x+dx,cur.y)){cur.x+=dx;lockT=0;sfx.tap()}};
  const turn=()=>{if(state!=='play')return start();const m=rot(cur.m);for(const k of[0,-1,1,-2,2])if(!hit(m,cur.x+k,cur.y)){cur.m=m;cur.x+=k;lockT=0;sfx.move();return}};
  const lock=()=>{cur.m.forEach((r,ri)=>r.forEach((v,ci)=>{if(v&&cur.y+ri>=0)bd[cur.y+ri][cur.x+ci]=cur.k+1}));
    const full=[];bd.forEach((r,i)=>{if(r.every(Boolean))full.push(i)});
    if(full.length){flash=full;flashT=200;score+=[0,100,300,500,800][full.length]*level;full.length>=4?sfx.win():sfx.good();A.buzz(30)}else{sfx.tap();spawn()}};
  const down=soft=>{if(state!=='play')return start();if(!hit(cur.m,cur.x,cur.y+1)){cur.y++;if(soft)score+=1;return true}return false};
  const drop=()=>{if(state!=='play')return start();let n=0;while(!hit(cur.m,cur.x,cur.y+1)){cur.y++;n++}score+=n*2;lock()};
  const start=()=>{if(state==='over'){reset();state='play'}else if(state==='ready')state='play'};
  const step=ms=>{if(state!=='play')return;
    if(flash){flashT-=ms;if(flashT<=0){flash.forEach(i=>{bd.splice(i,1);bd.unshift(Array(W).fill(0))});lines+=flash.length;
      const nl=1+Math.floor(lines/10);if(nl>level){level=nl;toast('Nivel '+level)}flash=null;spawn()}return}
    acc+=ms;const iv=Math.max(70,800-(level-1)*75);
    if(acc>=iv){acc=0;if(!down(false)){lockT+=iv;if(lockT>=Math.min(iv,450))lock()}}};
  const cell=(c,x,y,col,a)=>{c.globalAlpha=a==null?1:a;c.fillStyle=col;c.fillRect(x+.05,y+.05,.9,.9);c.fillStyle='#ffffff38';c.fillRect(x+.05,y+.05,.9,.14);c.fillStyle='#00000030';c.fillRect(x+.05,y+.81,.9,.14);c.globalAlpha=1};
  const draw=()=>{ctx.fillStyle='#151824';ctx.fillRect(0,0,W,H);ctx.fillStyle='#1c2030';for(let x=0;x<W;x++)for(let y=0;y<H;y++)ctx.fillRect(x+.47,y+.47,.06,.06);
    bd.forEach((r,y)=>r.forEach((v,x)=>{if(v)cell(ctx,x,y,flash&&flash.includes(y)?'#ffffff':PC[v-1])}));
    if(cur&&!flash&&state!=='over'){const gy=ghost();cur.m.forEach((r,ri)=>r.forEach((v,ci)=>{if(v&&gy+ri>=0){ctx.strokeStyle=PC[cur.k];ctx.globalAlpha=.5;ctx.lineWidth=.07;ctx.strokeRect(cur.x+ci+.1,gy+ri+.1,.8,.8);ctx.globalAlpha=1}}));
      cur.m.forEach((r,ri)=>r.forEach((v,ci)=>{if(v&&cur.y+ri>=0)cell(ctx,cur.x+ci,cur.y+ri,PC[cur.k])}))}
    if(state!=='play'){ctx.fillStyle='#0b0c12b8';ctx.fillRect(0,7.6,W,4.4);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='700 .8px Unbounded,system-ui';
      ctx.fillText(state==='over'?'Fin de partida':'Toca para empezar',W/2,9.6);ctx.font='600 .5px Jakarta,system-ui';ctx.fillStyle='#c7cbd8';ctx.fillText(state==='over'?'Toca para jugar otra vez':'Gira, mueve y suelta',W/2,10.8)}
    const t=`${score}|${lines}|${level}`;if(t!==shown){shown=t;$(el,'#sc').textContent=fmt(score);$(el,'#ln').textContent=lines;$(el,'#nv').textContent=level;$(el,'#bs').textContent=fmt(best);
      $(el,'#st').textContent=''}};
  const drawNext=()=>{const d=Math.min(3,devicePixelRatio||1),w=nx.clientWidth||60;nx.width=w*d;nx.height=w*d;nctx.setTransform(nx.width/4,0,0,nx.height/4,0,0);nctx.clearRect(0,0,4,4);
    const m=PS[nextK],ox=(4-m[0].length)/2,oy=(4-m.filter(r=>r.some(Boolean)).length)/2-(nextK===0?1:0);m.forEach((r,ri)=>r.forEach((v,ci)=>{if(v)cell(nctx,ox+ci,oy+ri,PC[nextK])}))};
  const loop=t=>{const ms=last?Math.min(100,t-last):16;last=t;step(ms);draw();raf=requestAnimationFrame(loop)};
  /* gestos */
  let g0=null;
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);g0={x:e.clientX,y:e.clientY,t:performance.now(),mx:0,moved:false}});
  cv.addEventListener('pointermove',e=>{if(!g0||state!=='play')return;const cw=cv.getBoundingClientRect().width/W,dx=e.clientX-g0.x-g0.mx*cw;
    if(Math.abs(dx)>=cw*.9){const s=Math.sign(dx);mv(s);g0.mx+=s;g0.moved=true}});
  cv.addEventListener('pointerup',e=>{if(!g0)return;const dy=e.clientY-g0.y,dt=performance.now()-g0.t,dx=e.clientX-g0.x;
    if(state!=='play'){start();g0=null;return}
    if(dy>60&&dt<350&&Math.abs(dy)>Math.abs(dx))drop();else if(!g0.moved&&Math.abs(dx)<10&&Math.abs(dy)<10)turn();g0=null});
  /* botones con repetición */
  let rep=0,rep2=0;const act=a=>({l:()=>mv(-1),r:()=>mv(1),rot:turn,d:()=>down(true),drop}[a])();
  const ctl=$(el,'.ctl');
  ctl.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();const a=b.dataset.a;act(a);
    if(['l','r','d'].includes(a)){clearTimeout(rep);clearInterval(rep2);rep=setTimeout(()=>{rep2=setInterval(()=>act(a),55)},170)}});
  const stop=()=>{clearTimeout(rep);clearInterval(rep2)};ctl.addEventListener('pointerup',stop);ctl.addEventListener('pointerleave',stop);ctl.addEventListener('pointercancel',stop);
  A.keyH=e=>{const m={ArrowLeft:()=>mv(-1),ArrowRight:()=>mv(1),ArrowUp:turn,ArrowDown:()=>down(true),' ':drop}[e.key];if(m){e.preventDefault();m()}};
  reset();raf=requestAnimationFrame(loop);
  return()=>{cancelAnimationFrame(raf);stop();ro.disconnect()}}};
})();
