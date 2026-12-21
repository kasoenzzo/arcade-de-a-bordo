/* Sexta tanda: topos, cálculo, anagramas, dardos, bolos, brisca, siete y media y cruza la pista */
(()=>{
const A=ARC,{store,shuf,clamp,$,fmt,seg,segOn,chip,head,MODE,col,stage,sfx,win,toast,record,norm,I,G}=A;
const result=(mode,human,msg)=>{if(mode==='cpu'&&!human){sfx.lose();toast(msg)}else win(msg)};

/* ===== Topos ===== */
G.moles={name:'Topos',d:'Golpea a los topos antes de que se escondan',p:'1',ac:'sun',cat:'arcade',
  help:'Tienes 40 segundos. Toca cada topo que asome. El topo dorado vale el triple. No toques los que llevan casco: restan puntos.',
  rec:()=>{const b=store.get('molebest',0);return b?'Récord '+b:''},
  mount(el){
  let best=store.get('molebest',0),score,time,holes,state='ready',T=[],tick;
  el.innerHTML=head('',chip('sc','Puntos',0)+chip('tm','Tiempo','40')+chip('bs','Récord',best))+`<div class="shell"><div class="ml" id="ml">${Array.from({length:9},(_,i)=>`<button data-i="${i}" aria-label="Agujero ${i+1}"><i class="mo"></i></button>`).join('')}</div></div>
    <div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="go">Empezar</button></div>`;
  const btns=[...el.querySelectorAll('#ml button')];
  const ui=m=>{$(el,'#sc').textContent=score;$(el,'#tm').textContent=Math.max(0,Math.ceil(time));$(el,'#bs').textContent=best;if(m!=null)$(el,'#st').textContent=m};
  const pop=()=>{if(state!=='play')return;const free=holes.map((h,i)=>h?-1:i).filter(i=>i>=0);if(free.length){const i=free[Math.random()*free.length|0],r=Math.random(),k=r<.1?'gold':r<.25?'helm':'mole';
      holes[i]=k;btns[i].className='up '+k;const stay=Math.max(520,1100-(40-time)*14);T.push(setTimeout(()=>{if(holes[i]===k){holes[i]=null;btns[i].className=''}},stay))}
    T.push(setTimeout(pop,Math.max(260,620-(40-time)*9)*(.6+Math.random()*.6)))};
  const start=()=>{T.forEach(clearTimeout);T=[];clearInterval(tick);holes=Array(9).fill(null);btns.forEach(b=>b.className='');score=0;time=40;state='play';ui('¡Dale!');pop();
    tick=setInterval(()=>{time-=.1;ui();if(time<=0){clearInterval(tick);T.forEach(clearTimeout);state='over';btns.forEach(b=>b.className='');if(score>best){best=score;store.set('molebest',best);win('¡Récord: '+score+'!')}else sfx.lose();ui('¡Tiempo! '+score+' puntos')}},100)};
  $(el,'#ml').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||state!=='play')return;const i=+b.dataset.i,k=holes[i];if(!k){return}
    holes[i]=null;b.className='hit';if(k==='helm'){score=Math.max(0,score-15);sfx.bad();A.buzz(80)}else{score+=k==='gold'?30:10;k==='gold'?sfx.good():sfx.pop()}ui()});
  $(el,'#go').onclick=start;holes=Array(9).fill(null);score=0;time=40;ui('Pulsa «Empezar»');
  return()=>{T.forEach(clearTimeout);clearInterval(tick)}}};

/* ===== Cálculo mental ===== */
G.calc={name:'Cálculo mental',d:'Resuelve todas las operaciones que puedas en 60 s',p:'1',ac:'jade',cat:'mente',
  help:'Escribe el resultado con el teclado y pulsa OK. Cada acierto suma y las operaciones se van complicando. Un fallo te resta tiempo.',
  rec:()=>{const b=store.get('calcbest',0);return b?'Récord '+b:''},
  mount(el){
  let best=store.get('calcbest',0),q,ans,inp='',score,time,state='ready',tick,streak;
  el.innerHTML=head('',chip('sc','Aciertos',0)+chip('tm','Tiempo','60')+chip('bs','Récord',best))+`<div class="shell cf"><div class="tgt"><small>¿Cuánto es?</small><b id="q">—</b></div><div class="inp" id="in"></div></div>
    <div class="status" id="st" aria-live="polite"></div><div class="kp" id="kp">${[1,2,3,4,5,6,7,8,9,'⌫',0,'OK'].map(k=>`<button data-k="${k}">${k}</button>`).join('')}</div><div class="bar"><button class="btn pri" id="go">Empezar</button></div>`;
  const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const gen=()=>{const lv=Math.min(5,Math.floor(score/5));const ops=['+','−','×','÷'].slice(0,lv<1?2:lv<2?3:4),o=ops[Math.random()*ops.length|0];let a,b,r;
    const m=[10,20,40,80,120,200][lv];if(o==='+'){a=R(2,m);b=R(2,m);r=a+b}else if(o==='−'){a=R(5,m);b=R(1,a);r=a-b}else if(o==='×'){a=R(2,[5,9,12,12,15,20][lv]);b=R(2,[5,9,12,15,15,20][lv]);r=a*b}else{b=R(2,[5,9,12,12,15,20][lv]);r=R(2,[5,9,12,15,15,20][lv]);a=b*r}
    q=`${a} ${o} ${b}`;ans=r;inp='';draw()};
  const draw=()=>{$(el,'#q').textContent=state==='play'?q:'—';$(el,'#in').textContent=inp||' ';$(el,'#sc').textContent=score;$(el,'#tm').textContent=Math.max(0,Math.ceil(time));$(el,'#bs').textContent=best};
  const key=k=>{if(state!=='play')return;if(k==='⌫'){inp=inp.slice(0,-1)}else if(k==='OK'){if(!inp)return;if(+inp===ans){score++;streak++;sfx.pop();if(streak%5===0){time+=3;toast('¡Racha! +3 s')}gen();return}else{sfx.bad();A.buzz(60);time-=3;streak=0;$(el,'#st').textContent=`Era ${ans}`;$(el,'#in').classList.add('shake');setTimeout(()=>$(el,'#in').classList.remove('shake'),400);gen();return}}else if(inp.length<5){inp+=k;sfx.tap()}draw()};
  $(el,'#kp').onclick=e=>{const b=e.target.closest('button');if(b)key(b.dataset.k)};
  A.keyH=e=>{if(/^[0-9]$/.test(e.key))key(e.key);else if(e.key==='Backspace')key('⌫');else if(e.key==='Enter')key('OK')};
  $(el,'#go').onclick=()=>{clearInterval(tick);score=0;time=60;streak=0;state='play';$(el,'#st').textContent='';gen();
    tick=setInterval(()=>{time-=.1;draw();if(time<=0){clearInterval(tick);state='over';if(score>best){best=score;store.set('calcbest',best);win('¡Récord: '+score+' aciertos!')}else sfx.lose();$(el,'#st').textContent=`¡Tiempo! ${score} aciertos`;draw()}},100)};
  time=60;score=0;draw();$(el,'#st').textContent='Pulsa «Empezar»';return()=>clearInterval(tick)}};

/* ===== Anagramas ===== */
const ANA=('MALETA AVION PILOTO PUERTA BILLETE ASIENTO VENTANA HOTEL ADUANA TERMINAL DESPEGUE NUBES VUELO AZAFATA ARROZ FIDEOS TORTILLA QUESO PAELLA GAZPACHO CHURROS SOPA POLLO MANZANA NARANJA PLATANO TOMATE GATO PERRO TIGRE PANDA CABALLO DELFIN BALLENA CONEJO ZORRO JIRAFA TORTUGA ARDILLA CALLE PLAZA MUSEO PARQUE TIENDA METRO PUENTE TORRE MERCADO TEMPLO PALACIO GUITARRA CAMISETA PARAGUAS ESTRELLA INVIERNO VERANO OTOÑO PRIMAVERA MONTAÑA PLAYA ISLA BOSQUE RIO LAGO').split(' ').map(norm);
G.anag={name:'Anagramas',d:'Ordena las letras para formar la palabra',p:'1',ac:'lilac',cat:'mente',
  help:'Toca las letras en el orden correcto para formar la palabra escondida. Puedes borrar, pedir una pista (cuesta puntos) o saltar a otra. Las palabras son de viajes, comida, animales, ciudad y naturaleza.',
  rec:()=>{const b=store.get('anabest',0);return b?'Récord '+b:''},
  mount(el){
  let word,tiles,pick,score=0,streak=0,hints,best=store.get('anabest',0);
  el.innerHTML=head('',chip('sc','Puntos',0)+chip('rc','Racha',0)+chip('bs','Récord',best))+`<div class="shell cf"><div class="slots2" id="sl"></div><div class="tiles" id="tl"></div></div>
    <div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="bk">Borrar</button><button class="btn" id="hn">Pista</button><button class="btn pri" id="sk">Otra</button></div>`;
  const fresh=()=>{word=ANA[Math.random()*ANA.length|0];let L;do{L=shuf([...word])}while(L.join('')===word&&word.length>2);tiles=L.map((c,i)=>({c,i,used:false}));pick=[];hints=0;draw(`Palabra de ${[...word].length} letras`)};
  const draw=m=>{const W=[...word];$(el,'#sl').innerHTML=W.map((_,i)=>`<span class="${i<hints?'hint':''}">${pick[i]!=null?tiles[pick[i]].c:''}</span>`).join('');
    $(el,'#tl').innerHTML=tiles.map((t,i)=>`<button data-i="${i}" ${t.used?'disabled':''}>${t.c}</button>`).join('');
    $(el,'#sc').textContent=score;$(el,'#rc').textContent=streak;$(el,'#bs').textContent=best;if(m!=null)$(el,'#st').textContent=m};
  const check=()=>{const g=pick.map(i=>tiles[i].c).join('');if(g.length<[...word].length)return;
    if(g===word){const pts=Math.max(2,[...word].length*2-hints*3);score+=pts;streak++;if(score>best){best=score;store.set('anabest',best)}sfx.good();if(streak%5===0)win('¡Racha de '+streak+'!');draw(`¡${word}! +${pts}`);setTimeout(fresh,900)}
    else{sfx.bad();A.buzz(40);$(el,'#sl').classList.add('shake');setTimeout(()=>{$(el,'#sl').classList.remove('shake');pick.slice(hints).forEach(i=>tiles[i].used=false);pick=pick.slice(0,hints);draw('Casi… prueba otra vez')},420)}};
  $(el,'#tl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;tiles[i].used=true;pick.push(i);sfx.tap();draw();check()};
  $(el,'#bk').onclick=()=>{if(pick.length>hints){tiles[pick.pop()].used=false;draw()}};
  $(el,'#hn').onclick=()=>{const W=[...word];if(hints>=W.length-1)return;pick.slice(hints).forEach(i=>tiles[i].used=false);pick=pick.slice(0,hints);const t=tiles.findIndex(x=>!x.used&&x.c===W[hints]);tiles[t].used=true;pick.push(t);hints++;sfx.tap();draw('Pista: la letra '+hints+' es '+W[hints-1])};
  $(el,'#sk').onclick=()=>{streak=0;draw('Era '+word);setTimeout(fresh,700)};
  A.keyH=e=>{const k=norm(e.key);if(/^[A-ZÑ]$/.test(k)){const t=tiles.findIndex(x=>!x.used&&x.c===k);if(t>=0){tiles[t].used=true;pick.push(t);sfx.tap();draw();check()}}else if(e.key==='Backspace')$(el,'#bk').click()};
  fresh()}};

/* ===== Dardos ===== */
G.darts={name:'Dardos',d:'Apunta en dos toques y clava la diana',p:'1–2',ac:'red',cat:'dos',
  help:'Primer toque: fija la posición horizontal de la mira que va de lado a lado. Segundo toque: fija la vertical. Cada jugador lanza 3 dardos por turno, 5 turnos. Dobles y triples multiplican; el centro vale 50.',
  rec:()=>{const b=store.get('dartbest',0);return b?'Récord '+b:''},
  mount(el){
  const W=300,H=340,CX=150,CY=165,RB=128,NUM=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
  let np=store.get('dartnp',1),sc,pl,dart,turnN,phase,ax,ay,t0,hits,raf,last=0,msg='';
  el.innerHTML=seg('np',[['1','Un jugador'],['2','Dos jugadores']],String(np))+head('',`<span id="sts" class="stat"></span>`)+`<div class="shell"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,W,H);
  const score=(x,y)=>{const dx=x-CX,dy=y-CY,r=Math.hypot(dx,dy)/RB;if(r>1)return[0,'Fuera'];if(r<.05)return[50,'¡Diana!'];if(r<.11)return[25,'25'];
    let a=Math.atan2(dx,-dy)*180/Math.PI;a=(a+360+9)%360;const n=NUM[Math.floor(a/18)];if(r>.6&&r<.67)return[n*3,'Triple '+n];if(r>.93)return[n*2,'Doble '+n];return[n,String(n)]};
  const reset=()=>{sc=Array(np).fill(0);pl=0;dart=0;turnN=1;hits=[];phase='x';t0=performance.now();msg='Toca para fijar la posición horizontal';ui()};
  const ui=()=>{$(el,'#sts').innerHTML=sc.map((s,i)=>chip('p'+i,np>1?A.P(i+1):'Puntos',s)).join('')+chip('tn','Turno',`${Math.min(turnN,5)}/5`);$(el,'#st').textContent=msg};
  const tap=()=>{const now=performance.now();if(phase==='end'){reset();return}if(phase==='x'){ax=CX+Math.sin((now-t0)/380)*RB*1.05;phase='y';t0=now;msg='Ahora la vertical';sfx.tap();ui();return}
    if(phase==='y'){ay=CY+Math.sin((now-t0)/330)*RB*1.05;const jx=(Math.random()-.5)*6,jy=(Math.random()-.5)*6;const[p,l]=score(ax+jx,ay+jy);hits.push({x:ax+jx,y:ay+jy,p:pl});sc[pl]+=p;sfx.pop();A.buzz(20);dart++;msg=`${l}${p?' · +'+p:''}`;
      if(dart>=3){dart=0;if(np>1&&pl===0){pl=1;msg+=' · Turno de '+A.P(2)}else{pl=0;turnN++;if(np>1)msg+=' · Turno del jugador 1'}hits=hits.slice(-6)}
      if(turnN>5){phase='end';if(np===1){const nr=record('dartbest',sc[0]);win(nr?'¡Récord: '+sc[0]+'!':'¡'+sc[0]+' puntos!')}else ((sc[0])!==(sc[1])&&A.duel(sc[0]>sc[1]?1:2)),win(sc[0]===sc[1]?'¡Empate!':`¡Gana ${A.P(sc[0]>sc[1]?1:2)}!`);msg='Fin. Toca para jugar otra vez'}else{phase='x';t0=now}ui()}};
  const draw=now=>{ctx.fillStyle='#14161f';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(CX,CY);
    ctx.fillStyle='#0b0c12';ctx.beginPath();ctx.arc(0,0,RB+16,0,7);ctx.fill();
    for(let i=0;i<20;i++){const a0=(-90-9+i*18)*Math.PI/180,a1=a0+Math.PI/10,dark=i%2===0;
      const ring=(r0,r1,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,r1*RB,a0,a1);ctx.arc(0,0,r0*RB,a1,a0,true);ctx.fill()};
      ring(.11,.6,dark?'#16171d':'#efe6d0');ring(.6,.67,dark?'#c8372d':'#2f8a4a');ring(.67,.93,dark?'#16171d':'#efe6d0');ring(.93,1,dark?'#c8372d':'#2f8a4a');
      const am=a0+Math.PI/20;ctx.fillStyle='#fff';ctx.font='400 11px Lilita,system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(NUM[i],Math.cos(am)*(RB+9),Math.sin(am)*(RB+9))}
    ctx.fillStyle='#2f8a4a';ctx.beginPath();ctx.arc(0,0,.11*RB,0,7);ctx.fill();ctx.fillStyle='#c8372d';ctx.beginPath();ctx.arc(0,0,.05*RB,0,7);ctx.fill();ctx.restore();
    hits.forEach(h=>{ctx.fillStyle=h.p?'#5b9dff':'#ffc53d';ctx.beginPath();ctx.arc(h.x,h.y,3.5,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke()});
    if(phase==='x'||phase==='y'){const x=phase==='x'?CX+Math.sin((now-t0)/380)*RB*1.05:ax,y=phase==='y'?CY+Math.sin((now-t0)/330)*RB*1.05:null;
      ctx.strokeStyle='#ffc53d';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,8);ctx.lineTo(x,H-8);ctx.stroke();if(y!=null){ctx.beginPath();ctx.moveTo(8,y);ctx.lineTo(W-8,y);ctx.stroke();ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.stroke()}}
    raf=requestAnimationFrame(draw)};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();tap()});A.keyH=e=>{if(e.key===' '){e.preventDefault();tap()}};
  $(el,'#nw').onclick=reset;$(el,'[data-seg=np]').onclick=e=>{const b=e.target.closest('button');if(!b)return;np=+b.dataset.v;store.set('dartnp',np);segOn(el,'np',b.dataset.v);reset()};
  reset();raf=requestAnimationFrame(draw);return()=>{cancelAnimationFrame(raf);ro.disconnect()}}};

/* ===== Bolos ===== */
G.bowl={name:'Bolos',d:'Desliza para lanzar: busca el pleno',p:'1–2',ac:'sky',cat:'dos',
  help:'Desliza el dedo hacia arriba desde la bola: la dirección y la velocidad del gesto deciden el tiro. Diez tiradas por jugador, con plenos y semiplenos como en una bolera.',
  rec:()=>{const b=store.get('bowlbest',0);return b?'Récord '+b:''},
  mount(el){
  const W=300,H=480,LX0=60,LX1=240,PR=7,BR=11;let full=true,np=store.get('bowlnp',1),rolls,pl,frame,pins,ball,state,raf,last=0,drag=null,settle=0,msg='';
  el.innerHTML=seg('np',[['1','Un jugador'],['2','Dos jugadores']],String(np))+`<div class="shell hk"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite"></div><div class="bcard" id="bc"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,W,H);
  const rack=()=>{full=true;pins=[];const rows=[[150],[140,160],[130,150,170],[120,140,160,180]];rows.forEach((r,ri)=>r.forEach(x=>pins.push({x,y:110-ri*17,vx:0,vy:0,down:false,gone:false})))};
  const newBall=()=>{ball={x:150,y:430,vx:0,vy:0,moving:false}};
  /* frames[p] = [[tiradas],…] */
  const flat=fr=>fr.flat();
  const scoreOf=fr=>{const r=flat(fr),out=[];let s=0,i=0;for(let f=0;f<10;f++){if(!fr[f]||!fr[f].length)break;const a=r[i];
      if(f<9){if(a===10){if(r[i+1]==null||r[i+2]==null)break;s+=10+r[i+1]+r[i+2];i+=1}else{if(r[i+1]==null)break;if(a+r[i+1]===10){if(r[i+2]==null)break;s+=10+r[i+2]}else s+=a+r[i+1];i+=2}}
      else{const t=fr[9];const fin=t.length===3||(t.length===2&&t[0]+t[1]<10);if(!fin)break;s+=t.reduce((x,y)=>x+y,0)}out.push(s)}return out};
  const fdone=(t,f)=>f<9?(t[0]===10||t.length===2):(t.length===3||(t.length===2&&t[0]+t[1]<10));
  const gameDone=fr=>fr.length===10&&fdone(fr[9],9);
  const reset=()=>{rolls=Array.from({length:np},()=>[[]]);pl=0;state='aim';rack();newBall();msg='Desliza hacia arriba desde la bola';ui()};
  const ui=()=>{$(el,'#st').textContent=(np>1&&state!=='end'?`${A.P(pl+1)}: `:'')+msg;
    $(el,'#bc').innerHTML=rolls.map((fr,p)=>{const s=scoreOf(fr);return `<div class="bfr"><span>${np>1?'J'+(p+1):''}</span>${Array.from({length:10},(_,f)=>`<b class="${p===pl&&fr.length-1===f&&state!=='end'?'on':''}">${s[f]??''}</b>`).join('')}</div>`}).join('')};
  const afterRoll=()=>{const n=pins.filter(p=>p.down&&!p.gone).length;pins.forEach(p=>{if(p.down)p.gone=true});const fr=rolls[pl],f=fr.length-1,t=fr[f];t.push(n);
    const allDown=pins.every(p=>p.gone),strike=full&&n===10,spare=!strike&&allDown;full=false;
    msg=strike?'¡PLENO!':spare?'¡Semipleno!':`${n} bolo${n===1?'':'s'}`;if(strike||spare){sfx.win();A.confetti(60)}else sfx.pop();
    if(fdone(t,f)){if(f<9)fr.push([]);rack();
      if(np>1){const o=1-pl;if(!gameDone(rolls[o]))pl=o}
      if(rolls.every(gameDone)){state='end';const tot=rolls.map(r=>scoreOf(r)[9]||0);if(np===1){const nr=record('bowlbest',tot[0]);win(nr?'¡Récord: '+tot[0]+'!':tot[0]+' puntos')}else ((tot[0])!==(tot[1])&&A.duel(tot[0]>tot[1]?1:2)),win(tot[0]===tot[1]?'¡Empate!':`¡Gana ${A.P(tot[0]>tot[1]?1:2)}!`);msg=`Fin: ${tot.join(' – ')}. Toca para repetir`;newBall();ui();return}}
    else if(f===9&&allDown)rack();
    state='aim';newBall();ui()};
  const step=dt=>{if(state!=='roll')return;const b=ball;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<LX0+BR-14||b.x>LX1-BR+14){b.vx=0;b.x=clamp(b.x,LX0-4,LX1+4)}
    const all=[b,...pins.filter(p=>!p.gone)];for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const p=all[i],q=all[j],ri=p===b?BR:PR,rj=PR,dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
      if(d<ri+rj&&d>0){const nx=dx/d,ny=dy/d,mi=p===b?6:1,mj=1,rv=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny;if(rv<0){const j_=-(1.8)*rv/(1/mi+1/mj);p.vx-=j_/mi*nx;p.vy-=j_/mi*ny;q.vx+=j_/mj*nx;q.vy+=j_/mj*ny;if(!q.down&&q!==b){q.down=true;sfx.tap()}if(p!==b&&!p.down){p.down=true}}
        const ov=(ri+rj-d)/2;p.x-=nx*ov;p.y-=ny*ov;q.x+=nx*ov;q.y+=ny*ov}}
    pins.forEach(p=>{if(p.gone)return;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.95,dt);p.vy*=Math.pow(.95,dt);if(p.x<LX0||p.x>LX1||p.y<20)p.down=true});
    b.vx*=Math.pow(.998,dt);if(b.y<10||(Math.abs(b.vy)<.1&&Math.abs(b.vx)<.1)){settle+=dt}const still=pins.every(p=>p.gone||Math.hypot(p.vx,p.vy)<.05);if((b.y<10||b.y>H)&&still){settle+=dt;if(settle>30){settle=0;afterRoll()}}};
  const draw=()=>{ctx.fillStyle='#0b0c12';ctx.fillRect(0,0,W,H);const g=ctx.createLinearGradient(LX0,0,LX1,0);g.addColorStop(0,'#c98d4c');g.addColorStop(.5,'#e7b373');g.addColorStop(1,'#c98d4c');ctx.fillStyle=g;ctx.fillRect(LX0,0,LX1-LX0,H);
    ctx.fillStyle='#00000018';for(let x=LX0;x<LX1;x+=12)ctx.fillRect(x,0,1,H);ctx.fillStyle='#3a2a1a';ctx.fillRect(LX0-14,0,14,H);ctx.fillRect(LX1,0,14,H);
    ctx.fillStyle='#ffffff60';[0,1,2,3,4,5,6].forEach(i=>{ctx.beginPath();ctx.moveTo(105+i*15,330);ctx.lineTo(100+i*15,342);ctx.lineTo(110+i*15,342);ctx.fill()});
    pins.forEach(p=>{if(p.gone)return;ctx.fillStyle='#00000040';ctx.beginPath();ctx.arc(p.x+1.5,p.y+2,PR,0,7);ctx.fill();ctx.fillStyle=p.down?'#d9d4c9':'#fff';ctx.beginPath();ctx.arc(p.x,p.y,PR,0,7);ctx.fill();ctx.fillStyle='#c8372d';ctx.fillRect(p.x-PR*.6,p.y-1.5,PR*1.2,3)});
    ctx.fillStyle='#1d3a82';ctx.beginPath();ctx.arc(ball.x,ball.y,BR,0,7);ctx.fill();ctx.fillStyle='#ffffff40';ctx.beginPath();ctx.arc(ball.x-3,ball.y-4,3,0,7);ctx.fill();
    if(drag){ctx.strokeStyle='#ffc53d';ctx.lineWidth=3;ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(ball.x,ball.y);ctx.lineTo(drag.x,drag.y);ctx.stroke();ctx.setLineDash([])}};
  const loop=t=>{const dt=last?Math.min(2,(t-last)/16.67):1;last=t;step(dt);draw();raf=requestAnimationFrame(loop)};
  const P=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H,t:performance.now()}};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(state==='end'){reset();return}if(state!=='aim')return;cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);const p=P(e);ball.x=clamp(p.x,LX0+BR,LX1-BR);drag={...p,sx:p.x,sy:p.y,st:p.t}});
  cv.addEventListener('pointermove',e=>{if(!drag)return;const p=P(e);drag.x=p.x;drag.y=p.y;if(drag.y>380)ball.x=clamp(p.x,LX0+BR,LX1-BR)});
  cv.addEventListener('pointerup',e=>{if(!drag)return;const p=P(e),dy=drag.sy-p.y,dx=p.x-drag.sx,dt=Math.max(60,p.t-drag.st);drag=null;if(dy<30)return;
    const sp=clamp(dy/dt*9,4,13),a=Math.atan2(dx,dy);ball.vx=Math.sin(a)*sp;ball.vy=-Math.cos(a)*sp;state='roll';settle=0;sfx.move();msg='…';ui()});
  cv.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  $(el,'#nw').onclick=reset;$(el,'[data-seg=np]').onclick=e=>{const b=e.target.closest('button');if(!b)return;np=+b.dataset.v;store.set('bowlnp',np);segOn(el,'np',b.dataset.v);reset()};
  reset();raf=requestAnimationFrame(loop);return()=>{cancelAnimationFrame(raf);ro.disconnect()}}};

/* ===== Baraja española ===== */
const PAL=['oros','copas','espadas','bastos'],PCOL=['#c9930f','#c8372d','#2b6cd4','#2f8a4a'];
const PSVG=['<circle r="8" fill="#f4c430" stroke="#a8780c" stroke-width="2"/><circle r="3.6" fill="none" stroke="#a8780c" stroke-width="1.6"/>',
  '<path d="M-7-8h14c0 7-3 10-7 10S-7-1-7-8zM-1.6 2h3.2v4h3.4v2.5h-10V6h3.4z" fill="#c8372d"/>',
  '<path d="M0-11l2.6 3.4V4h-5.2V-7.6zM-6.5 4h13v2.4h-13zM-1.6 6.4h3.2V11h-3.2z" fill="#2b6cd4"/>',
  '<path d="M-1.5 11-3.5-5c-.5-3.5 1.5-6.5 4.5-6.5S5-8.5 3.6-5L1.5 11z" fill="#2f8a4a"/><circle cx="-1" cy="-3" r="1.2" fill="#1d5a30"/><circle cx="1.4" cy="2" r="1.2" fill="#1d5a30"/>'];
const RN={1:'As',10:'Sota',11:'Caballo',12:'Rey'};
const eCard=(c,attrs='',cls='')=>c.u===false?`<span class="ce dn ${cls}" ${attrs}></span>`:`<span class="ce ${cls}" style="--pc:${PCOL[c.s]}" ${attrs}><b>${c.r}</b><svg viewBox="-12 -12 24 24" aria-hidden="true">${PSVG[c.s]}</svg><small>${RN[c.r]||''}</small></span>`;
const deck40=()=>{const d=[];for(let s=0;s<4;s++)for(const r of[1,2,3,4,5,6,7,10,11,12])d.push({s,r});return shuf(d)};
A.esp={eCard,deck40,PAL,PCOL};

/* ===== Brisca ===== */
G.brisca={name:'Brisca',d:'El clásico de la baraja española contra la máquina',p:'1',ac:'red',cat:'cartas',
  help:'Cada uno juega una carta por baza. Gana la baza el triunfo más alto; si no hay triunfos, la carta más alta del palo que salió. Orden: As, 3, Rey, Caballo, Sota, 7, 6, 5, 4, 2. Puntos: As 11, Tres 10, Rey 4, Caballo 3, Sota 2. Gana quien pase de 60.',
  rec:()=>{const n=store.get('brwins',0);return n?n+' ganadas':''},
  mount(el){
  const ORD=[1,3,12,11,10,7,6,5,4,2],PTS={1:11,3:10,12:4,11:3,10:2},rank=c=>10-ORD.indexOf(c.r),pts=c=>PTS[c.r]||0;
  let deck,trump,me,cpu,table,pm,pc,lead,over,timer,busy;
  el.innerHTML=head('',chip('pm','Tus puntos',0)+chip('pc','Máquina',0)+chip('dk','Mazo',0))+`<div class="felt brt"><div class="hand3 cpu" id="ch"></div><div class="mid3"><div class="tr" id="tr"></div><div class="tb3" id="tb"></div></div><div class="hand3" id="mh"></div></div>
    <div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const beats=(a,b,ledSuit)=>{/* ¿gana b a a? */if(b.s===a.s)return rank(b)>rank(a);if(b.s===trump.s)return true;return false};
  const deal=()=>{clearTimeout(timer);deck=deck40();me=deck.splice(0,3);cpu=deck.splice(0,3);trump=deck.shift();deck.push(trump);table=[];pm=0;pc=0;lead='me';over=false;busy=false;draw('Te toca salir')};
  const draw=m=>{$(el,'#ch').innerHTML=cpu.map(()=>eCard({u:false})).join('');$(el,'#mh').innerHTML=me.map((c,i)=>eCard(c,`data-i="${i}"`,busy||over?'':'can')).join('');
    $(el,'#tr').innerHTML=deck.length?`${eCard(trump,'','trc')}<span class="dkc">${deck.length>1?eCard({u:false}):''}</span><small>Triunfo: ${PAL[trump.s]}</small>`:`<small>Triunfo: ${PAL[trump.s]}</small>`;
    $(el,'#tb').innerHTML=table.map(t=>eCard(t.c,'',t.who)).join('');$(el,'#pm').textContent=pm;$(el,'#pc').textContent=pc;$(el,'#dk').textContent=deck.length;if(m!=null)$(el,'#st').textContent=m};
  const cpuPick=()=>{if(!table.length){const nt=cpu.filter(c=>c.s!==trump.s&&!pts(c));const pool=nt.length?nt:cpu.slice();pool.sort((a,b)=>pts(a)-pts(b)||rank(a)-rank(b));return cpu.indexOf(pool[0])}
    const a=table[0].c,val=pts(a);const winners=cpu.filter(c=>beats(a,c));if(winners.length&&(val>=2||winners.some(c=>c.s!==trump.s))){winners.sort((x,y)=>(x.s===trump.s)-(y.s===trump.s)||pts(x)-pts(y)||rank(x)-rank(y));const w=winners[0];if(w.s!==trump.s||val>=3||pts(w)>=10)return cpu.indexOf(w)}
    const low=cpu.slice().sort((x,y)=>pts(x)-pts(y)||(x.s===trump.s)-(y.s===trump.s)||rank(x)-rank(y));return cpu.indexOf(low[0])};
  const resolve=()=>{const[a,b]=table,w=beats(a.c,b.c)?b.who:a.who,p=pts(a.c)+pts(b.c);if(w==='me')pm+=p;else pc+=p;busy=true;draw(`${w==='me'?'Te llevas':'La máquina se lleva'} la baza${p?' (+'+p+')':''}`);w==='me'?sfx.good():sfx.move();
    timer=setTimeout(()=>{table=[];const order=w==='me'?[me,cpu]:[cpu,me];order.forEach(h=>{if(deck.length)h.push(deck.shift())});lead=w;busy=false;
      if(!me.length&&!cpu.length){over=true;draw(pm>60?`¡Ganas ${pm} a ${pc}!`:pm===60?'Empate a 60':`Gana la máquina ${pc} a ${pm}`);if(pm>60){store.set('brwins',store.get('brwins',0)+1);win('¡Brisca ganada!')}else if(pm<60){sfx.lose();toast('Gana la máquina')}return}
      if(lead==='cpu'){busy=true;draw('Sale la máquina');timer=setTimeout(()=>{busy=false;cpuPlay()},700)}else draw('Te toca salir')},1100)};
  const cpuPlay=()=>{if(over||!cpu.length)return;const i=cpuPick();table.push({c:cpu.splice(i,1)[0],who:'cpu'});sfx.tap();if(table.length===2)resolve();else draw('Te toca')};
  $(el,'#mh').onclick=e=>{const b=e.target.closest('[data-i]');if(!b||busy||over)return;const myTurn=(table.length===0&&lead==='me')||(table.length===1&&table[0].who==='cpu');if(!myTurn)return;table.push({c:me.splice(+b.dataset.i,1)[0],who:'me'});sfx.tap();
    if(table.length===2)resolve();else{busy=true;draw();timer=setTimeout(()=>{busy=false;cpuPlay()},650)}};
  $(el,'#nw').onclick=deal;deal();return()=>clearTimeout(timer)}};

/* ===== Siete y media ===== */
G.siete={name:'Siete y media',d:'Acércate a 7,5 sin pasarte, contra la banca',p:'1',ac:'sun',cat:'cartas',
  help:'Las cartas del 1 al 7 valen su número; Sota, Caballo y Rey valen media. Pide cartas para acercarte a 7 y media sin pasarte. La banca juega después y gana los empates. Se juega con fichas de mentira.',
  rec:()=>{const n=store.get('smchips',500);return 'Fichas '+fmt(n)},
  mount(el){
  let chips=store.get('smchips',500),bet=store.get('smbet',20),deck=[],ph,bh,state='bet',msg='Elige tu apuesta y reparte';
  el.innerHTML=head('',chip('ch','Fichas',fmt(chips))+chip('ap','Apuesta',bet))+`<div class="felt bjt"><span class="lbl">Banca <b id="dv"></b></span><div class="hand4" id="dh"></div><span class="lbl" style="margin-top:14px">Tú <b id="pv"></b></span><div class="hand4" id="ph"></div></div>
    <div class="status" id="st" aria-live="polite"></div><div id="ctl"></div>`;
  const v=c=>c.r>7?.5:c.r,tot=h=>h.reduce((a,c)=>a+v(c),0),f=x=>String(x).replace('.',',');
  const card=()=>{if(deck.length<6)deck=deck40();return deck.pop()};
  const render=()=>{$(el,'#dh').innerHTML=(bh||[]).map(c=>eCard(c)).join('');$(el,'#ph').innerHTML=(ph||[]).map(c=>eCard(c)).join('');
    $(el,'#dv').textContent=bh&&bh.length?f(tot(bh)):'';$(el,'#pv').textContent=ph&&ph.length?f(tot(ph)):'';$(el,'#ch').textContent=fmt(chips);$(el,'#ap').textContent=bet;$(el,'#st').textContent=msg;
    $(el,'#ctl').innerHTML=state==='play'?`<div class="bar"><button class="btn" id="hit">Pedir carta</button><button class="btn pri" id="std">Plantarse</button></div>`
      :chips<5?`<div class="bar"><button class="btn pri" id="rl">Recargar 500 fichas</button></div>`
      :`<div class="seg" id="bets">${[5,20,50,100].map(x=>`<button data-v="${x}" class="${x===bet?'on':''}" ${x>chips?'disabled':''}>${x}</button>`).join('')}</div><div class="bar" style="margin-top:0"><button class="btn pri" id="dl">Repartir</button></div>`};
  const settle=(res)=>{state='bet';if(res>0){chips+=bet;msg+=` Ganas ${bet}.`;tot(ph)===7.5?win('¡Siete y media!'):sfx.good()}else{chips-=bet;msg+=` Pierdes ${bet}.`;sfx.lose()}store.set('smchips',chips);render()};
  const bank=()=>{state='bank';const pt=tot(ph);const t=()=>{if(tot(bh)<pt&&tot(bh)<7.5){bh.push(card());sfx.tap();render();setTimeout(t,550)}else{const bt=tot(bh);if(bt>7.5){msg='La banca se pasa.';settle(1)}else{msg=bt>=pt?`La banca gana con ${f(bt)}.`:`Ganas con ${f(pt)} contra ${f(bt)}.`;settle(bt>=pt?-1:1)}}};bh=[card()];sfx.tap();render();setTimeout(t,550)};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='dl'){if(bet>chips)return;ph=[card()];bh=[];state='play';msg='¿Pides o te plantas?';sfx.move();render()}
    else if(b.id==='hit'){ph.push(card());sfx.tap();if(tot(ph)>7.5){msg=`Te pasas con ${f(tot(ph))}.`;settle(-1)}else if(tot(ph)===7.5){msg='¡Siete y media! Juega la banca…';render();setTimeout(bank,500)}else render()}
    else if(b.id==='std'){msg=`Te plantas con ${f(tot(ph))}. Juega la banca…`;render();setTimeout(bank,400)}
    else if(b.id==='rl'){chips=500;store.set('smchips',chips);render()}
    else if(b.parentNode.id==='bets'){bet=+b.dataset.v;store.set('smbet',bet);sfx.tap();render()}});
  render()}};

/* ===== Cruza la pista ===== */
G.cross={name:'Cruza la pista',d:'Llega a la puerta esquivando el tráfico del aeropuerto',p:'1',ac:'jade',cat:'arcade',
  help:'Desliza o usa los botones para avanzar casilla a casilla. Esquiva carritos de equipaje, remolcadores y aviones. Llega a una de las puertas de arriba para sumar puntos; cada vez el tráfico va más rápido.',
  rec:()=>{const b=store.get('crossbest',0);return b?'Récord '+b:''},
  mount(el){
  const C=9,R=13,CS=300/C,W=300,H=R*CS;let best=store.get('crossbest',0),pl,lanes,score,lives,lv,state,raf,last=0,flash=0,shown='',maxRow;
  el.innerHTML=head('',chip('sc','Puntos',0)+chip('vd','Vidas',3)+chip('bs','Récord',best))+`<div class="shell"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite"></div>
    <div class="dpad"><button class="u" data-d="2" aria-label="Arriba">${I.up}</button><button class="l" data-d="0" aria-label="Izquierda">${I.left}</button><button class="d" data-d="3" aria-label="Abajo">${I.down}</button><button class="r" data-d="1" aria-label="Derecha">${I.right}</button></div>`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,W,H);
  const KIND={cart:{w:1.4,c:'#ffc53d'},tug:{w:1,c:'#ff8a3d'},bus:{w:2.4,c:'#5b9dff'},plane:{w:3.2,c:'#f4f1ea'}};
  const build=()=>{lanes=[];const plan=['safe','cart','tug','bus','cart','safe','plane','tug','cart','bus','safe','gate'];
    plan.forEach((t,i)=>{const row=R-2-i;if(t==='safe'||t==='gate'){lanes.push({row,t});return}const dir=i%2?1:-1,sp=(.012+Math.random()*.012+lv*.004)*dir,n=t==='plane'?1:t==='bus'?2:3;
      const items=[];for(let k=0;k<n;k++)items.push(k*(C/n)+Math.random()*1.5);lanes.push({row,t,dir,sp,items})})};
  const reset=()=>{score=0;lives=3;lv=1;state='play';build();spawn()};
  const spawn=()=>{pl={x:4,y:R-1};maxRow=R-1};
  const mv=d=>{if(state==='over'){reset();return}const dx=[-1,1,0,0][d],dy=[0,0,-1,1][d];pl.x=clamp(pl.x+dx,0,C-1);pl.y=clamp(pl.y+dy,0,R-1);sfx.tap();
    if(pl.y<maxRow){maxRow=pl.y;score+=5}const ln=lanes.find(l=>l.row===pl.y);if(ln&&ln.t==='gate'){if(pl.x%2===1){score+=50;lv++;sfx.win();toast('¡Embarcado! Nivel '+lv);build();spawn()}else{hit()}}};
  const hit=()=>{lives--;flash=30;A.buzz(150);if(lives<=0){state='over';sfx.lose();if(score>best){best=score;store.set('crossbest',best);win('¡Récord: '+score+'!')}}else{sfx.bad();spawn()}};
  const step=dt=>{flash=Math.max(0,flash-dt);if(state!=='play')return;lanes.forEach(l=>{if(!l.items)return;l.items=l.items.map(x=>{x+=l.sp*dt*(1+lv*.12);const w=KIND[l.t].w;if(x>C+1)x=-w-1;if(x<-w-1)x=C+1;return x});
      if(l.row===pl.y){const w=KIND[l.t].w;if(l.items.some(x=>pl.x+.8>x&&pl.x+.2<x+w))hit()}})};
  const draw=()=>{ctx.fillStyle='#3a3f4f';ctx.fillRect(0,0,W,H);
    for(let r=0;r<R;r++){const l=lanes.find(x=>x.row===r);if(r===R-1||(l&&l.t==='safe')){ctx.fillStyle='#2f8a4a';ctx.fillRect(0,r*CS,W,CS);ctx.fillStyle='#ffffff10';for(let k=0;k<C;k+=2)ctx.fillRect(k*CS,r*CS,CS,CS)}
      else if(l&&l.t==='gate'){ctx.fillStyle='#1d2130';ctx.fillRect(0,r*CS,W,CS);for(let k=1;k<C;k+=2){ctx.fillStyle='#ffc53d';ctx.fillRect(k*CS+3,r*CS+3,CS-6,CS-6);ctx.fillStyle='#111';ctx.font='400 11px Lilita,system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('G'+((k+1)/2),k*CS+CS/2,r*CS+CS/2)}}
      else{ctx.fillStyle='#ffffff30';for(let k=0;k<C;k++)ctx.fillRect(k*CS+CS*.35,r*CS+CS-2,CS*.3,2)}}
    if(R-1>=0){ctx.fillStyle='#ffffff20';ctx.fillRect(0,0,W,1)}
    lanes.forEach(l=>{if(!l.items)return;const k=KIND[l.t];l.items.forEach(x=>{const px=x*CS,py=l.row*CS+CS*.15,w=k.w*CS,h=CS*.7;ctx.fillStyle=k.c;
      if(l.t==='plane'){ctx.beginPath();ctx.ellipse(px+w/2,py+h/2,w/2,h*.32,0,0,7);ctx.fill();ctx.fillRect(px+w*.4,py-2,w*.14,h+4);ctx.fillStyle='#5b9dff';for(let i=0;i<5;i++)ctx.fillRect(px+w*(.2+i*.12)*(l.dir>0?1:1),py+h*.42,3,3)}
      else{ctx.beginPath();ctx.roundRect?ctx.roundRect(px+2,py,w-4,h,5):ctx.rect(px+2,py,w-4,h);ctx.fill();ctx.fillStyle='#111';ctx.beginPath();ctx.arc(px+8,py+h,3.5,0,7);ctx.arc(px+w-8,py+h,3.5,0,7);ctx.fill()}})});
    if(!(flash&&Math.floor(flash/5)%2)){const x=pl.x*CS+CS/2,y=pl.y*CS+CS/2;ctx.fillStyle='#ff7aa8';ctx.beginPath();ctx.arc(x,y-4,6,0,7);ctx.fill();ctx.fillRect(x-6,y+2,12,10);ctx.fillStyle='#111';ctx.fillRect(x+6,y+4,5,9)}
    if(state==='over'){ctx.fillStyle='#0b0c12c0';ctx.fillRect(0,H/2-34,W,68);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='400 20px Lilita,system-ui';ctx.fillText('Fin: '+score+' puntos',W/2,H/2-6);ctx.font='800 12px Nunito,system-ui';ctx.fillText('Toca una flecha para repetir',W/2,H/2+16)}
    const t=`${score}|${lives}`;if(t!==shown){shown=t;$(el,'#sc').textContent=score;$(el,'#vd').textContent=Math.max(0,lives);$(el,'#bs').textContent=best;$(el,'#st').textContent='Llega a una puerta G'}};
  const loop=t=>{const dt=last?Math.min(2,(t-last)/16.67):1;last=t;step(dt);draw();raf=requestAnimationFrame(loop)};
  A.swipe(cv,mv,()=>mv(2));$(el,'.dpad').onclick=e=>{const b=e.target.closest('button');if(b)mv(+b.dataset.d)};
  A.keyH=e=>{const m={ArrowLeft:0,ArrowRight:1,ArrowUp:2,ArrowDown:3}[e.key];if(m!=null){e.preventDefault();mv(m)}};
  reset();raf=requestAnimationFrame(loop);return()=>{cancelAnimationFrame(raf);ro.disconnect()}}};
})();
