/* Estrategia y juegos cara a cara */
(()=>{
if(!window.ARC)return;
const A=ARC,{store,shuf,clamp,$,seg,segOn,chip,head,MODE,col,stage,sfx,win,toast,G}=A;
const result=(mode,human,msg)=>{if(mode==='cpu'&&!human){sfx.lose();toast(msg)}else win(msg)};

/* ===== Damas ===== */
G.drafts={name:'Damas',d:'Captura obligatoria y saltos encadenados',p:'1–2',ac:'red',cat:'estrategia',
  help:'Las piezas avanzan en diagonal. Si puedes capturar, debes hacerlo, y puedes encadenar saltos. Al llegar al fondo, la pieza se corona y puede moverse hacia atrás (una casilla). Gana quien deja al rival sin piezas o sin movimientos.',
  rec:()=>{const n=store.get('dmwins',0);return n?n+' ganadas':''},
  mount(el){
  let mode=store.get('dmmode','cpu'),b,turn,sel=-1,ms=[],over=false,timer,plies=0,hist=[];
  const own=(p,s)=>p&&p.toLowerCase()===s,K=p=>p==='R'||p==='W';
  const dirs=p=>K(p)?[[-1,-1],[-1,1],[1,-1],[1,1]]:p==='r'?[[-1,-1],[-1,1]]:[[1,-1],[1,1]];
  const on=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
  const jumps=(bd,i,p,path,caps,out)=>{const r=i>>3,c=i&7;let any=false;
    for(const[dr,dc]of dirs(p)){const mr=r+dr,mc=c+dc,lr=r+2*dr,lc=c+2*dc;if(!on(lr,lc))continue;const mi=mr*8+mc,li=lr*8+lc,mp=bd[mi];
      if(mp&&!own(mp,p.toLowerCase())&&!caps.includes(mi)&&!bd[li]){any=true;const crown=!K(p)&&((p==='r'&&lr===0)||(p==='w'&&lr===7));
        const nb=bd.slice();nb[li]=p;nb[i]='';if(crown)out.push({path:[...path,li],caps:[...caps,mi]});else jumps(nb,li,p,[...path,li],[...caps,mi],out)}}
    if(!any&&caps.length)out.push({path,caps})};
  const moves=(bd,side)=>{const J=[],S=[];for(let i=0;i<64;i++){const p=bd[i];if(!own(p,side))continue;const out=[];jumps(bd,i,p,[i],[],out);J.push(...out);
      if(!J.length){const r=i>>3,c=i&7;for(const[dr,dc]of dirs(p)){const rr=r+dr,cc=c+dc;if(on(rr,cc)&&!bd[rr*8+cc])S.push({path:[i,rr*8+cc],caps:[]})}}}return J.length?J:S};
  const apply=(bd,m)=>{const nb=bd.slice(),f=m.path[0],t=m.path[m.path.length-1];let p=nb[f];nb[f]='';m.caps.forEach(x=>nb[x]='');if(p==='r'&&t<8)p='R';if(p==='w'&&t>=56)p='W';nb[t]=p;return nb};
  const ev=bd=>{let e=0;bd.forEach((p,i)=>{if(!p)return;const r=i>>3,v=K(p)?165:100+(p==='w'?r:7-r)*3;e+=p.toLowerCase()==='w'?v:-v});return e};
  const mm=(bd,side,d,a,bt)=>{const M=moves(bd,side);if(!M.length)return side==='w'?-1e5:1e5;if(!d)return ev(bd);
    if(side==='w'){let v=-1e9;for(const m of M){v=Math.max(v,mm(apply(bd,m),'r',d-1,a,bt));a=Math.max(a,v);if(a>=bt)break}return v}
    let v=1e9;for(const m of M){v=Math.min(v,mm(apply(bd,m),'w',d-1,a,bt));bt=Math.min(bt,v);if(a>=bt)break}return v};
  const lvD={1:2,2:4,3:6};let lv=store.get('dmlv','2');
  el.innerHTML=head('',chip('rc','Rojas',12)+chip('wc','Blancas',12))+seg('mode',MODE,mode)+`<div id="lvw"></div><div class="shell"><div class="dm" id="db"></div></div>
    <div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const lvUI=()=>{$(el,'#lvw').innerHTML=mode==='cpu'?seg('lv',[['1','Fácil'],['2','Normal'],['3','Difícil']],lv):''};
  const newGame=()=>{clearTimeout(timer);b=Array(64).fill('');for(let i=0;i<64;i++){const r=i>>3,c=i&7;if((r+c)%2){if(r<3)b[i]='w';else if(r>4)b[i]='r'}}turn='r';sel=-1;over=false;plies=0;hist=[];ms=moves(b,turn);draw()};
  const nm=s=>mode==='cpu'?(s==='r'?'Tú':'La máquina'):(s==='r'?A.P(1,'Rojas'):A.P(2,'Blancas'));
  const draw=()=>{store.set('sv_dm',over?null:{b,turn,plies,mode});const un=$(el,'#un');if(un)un.disabled=!hist.length||(mode==='cpu'&&turn==='w');const tg=new Map();if(sel>=0)ms.filter(m=>m.path[0]===sel).forEach(m=>tg.set(m.path[m.path.length-1],m));const movable=new Set(ms.map(m=>m.path[0]));
    $(el,'#db').innerHTML=b.map((p,i)=>{const r=i>>3,c=i&7,dk=(r+c)%2,cl=[dk?'dk':'lt'];if(i===sel)cl.push('sel');if(tg.has(i))cl.push('tg');
      if(!over&&p&&movable.has(i)&&(mode==='2p'||turn==='r'))cl.push('can');
      return `<button data-i="${i}" class="${cl.join(' ')}" ${dk?'':'tabindex="-1" aria-hidden="true"'}>${p?`<i class="pc ${p.toLowerCase()}${K(p)?' k':''}"></i>`:''}</button>`}).join('');
    $(el,'#rc').textContent=b.filter(p=>own(p,'r')).length;$(el,'#wc').textContent=b.filter(p=>own(p,'w')).length;
    $(el,'#st').textContent=over?(ms.length?'Tablas':`${nm(turn==='r'?'w':'r')} ${mode==='cpu'&&turn==='w'?'ganas':'gana'}`):(mode==='cpu'&&turn==='w'?'La máquina piensa…':`Turno: ${nm(turn)}${ms[0]&&ms[0].caps.length?' · captura obligatoria':''}`)};
  const play=m=>{if(mode==='2p'||turn==='r')hist.push({b:b.slice(),turn,plies});b=apply(b,m);m.caps.length?sfx.pop():sfx.move();turn=turn==='r'?'w':'r';sel=-1;plies++;ms=moves(b,turn);
    if(!ms.length||plies>300){over=true;draw();if(!ms.length){const rw=turn==='w';if(mode==='cpu'&&rw)store.set('dmwins',store.get('dmwins',0)+1);(mode==='2p'&&A.duel(rw?1:2)),result(mode,rw||mode==='2p',mode==='cpu'?(rw?'¡Ganas!':'Gana la máquina'):`¡Ganan las ${rw?'rojas':'blancas'}!`)}else toast('Tablas');return}
    draw();if(mode==='cpu'&&turn==='w'){clearTimeout(timer);timer=setTimeout(()=>{let bm=ms[0],bv=-1e9;for(const m2 of shuf(ms.slice())){const v=mm(apply(b,m2),'r',lvD[lv]-1,-1e9,1e9)+Math.random()*(lv==='1'?60:3);if(v>bv){bv=v;bm=m2}}play(bm)},250)}};
  $(el,'#db').onclick=e=>{const x=e.target.closest('button');if(!x||over||(mode==='cpu'&&turn==='w'))return;const i=+x.dataset.i;
    const m=ms.find(m=>m.path[0]===sel&&m.path[m.path.length-1]===i);if(m){play(m);return}
    if(ms.some(m=>m.path[0]===i)){sel=i;sfx.tap()}else{sel=-1;if(own(b[i],turn)){toast(ms[0]&&ms[0].caps.length?'Tienes una captura obligatoria':'Esa pieza no puede moverse');A.buzz(20)}}draw()};
  $(el,'#nw').onclick=newGame;
  $(el,'#un').onclick=()=>{const h=hist.pop();if(!h)return;clearTimeout(timer);b=h.b;turn=h.turn;plies=h.plies;over=false;sel=-1;ms=moves(b,turn);sfx.tap();draw()};
  $(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('dmmode',mode);segOn(el,'mode',mode);lvUI();newGame()};
  $(el,'#lvw').onclick=e=>{const x=e.target.closest('button');if(!x)return;lv=x.dataset.v;store.set('dmlv',lv);segOn(el,'lv',lv)};
  lvUI();(()=>{const v=store.get('sv_dm',null);if(v&&v.b&&v.mode===mode){b=v.b;turn=v.turn;plies=v.plies||0;sel=-1;over=false;hist=[];ms=moves(b,turn);draw();toast('Partida recuperada');if(mode==='cpu'&&turn==='w'){ms.length&&setTimeout(()=>{if(turn==='w'&&!over){let bm=ms[0],bv=-1e9;for(const m2 of ms){const v2=mm(apply(b,m2),'r',lvD[lv]-1,-1e9,1e9);if(v2>bv){bv=v2;bm=m2}}play(bm)}},400)}}else newGame()})();return()=>clearTimeout(timer)}};

/* ===== Hundir la flota ===== */
G.fleet={name:'Hundir la flota',d:'Agua, tocado y hundido, contra la máquina o a dos',p:'1–2',ac:'sky',cat:'estrategia',
  help:'Dispara tocando el mar enemigo. Si aciertas, vuelves a disparar. Los barcos no se tocan entre sí, así que al hundir uno se marca el agua de alrededor. A dos: cada uno coloca su flota sin que el otro mire y os pasáis el móvil en cada turno; las pantallas de paso ocultan los barcos.',
  rec:()=>{const n=store.get('flwins',0);return n?n+' ganadas':''},
  mount(el){
  const N=8,SH=[4,3,3,2,2];let mode=store.get('flmode','cpu'),F,turn,over,started,timer,ph,ready;
  const place=()=>{for(;;){const occ=new Set(),ships=[];let ok=true;
    for(const L of SH){let done=false;for(let t=0;t<200&&!done;t++){const h=Math.random()<.5,r=Math.random()*(h?N:N-L+1)|0,c=Math.random()*(h?N-L+1:N)|0,cells=[];
        for(let k=0;k<L;k++)cells.push((r+(h?0:k))*N+c+(h?k:0));
        if(cells.every(x=>{const xr=x/N|0,xc=x%N;for(let dr=-1;dr<2;dr++)for(let dc=-1;dc<2;dc++){const rr=xr+dr,cc=xc+dc;if(rr>=0&&rr<N&&cc>=0&&cc<N&&occ.has(rr*N+cc))return false}return true})){cells.forEach(x=>occ.add(x));ships.push(cells);done=true}}
      if(!done){ok=false;break}}if(ok)return{ships,shots:new Set(),occ}}};
  const shipAt=(f,i)=>f.ships.find(s=>s.includes(i));
  const sunk=(f,s)=>s.every(x=>f.shots.has(x));
  const left=f=>f.ships.filter(s=>!sunk(f,s)).length;
  const around=s=>{const o=new Set();s.forEach(x=>{const r=x/N|0,c=x%N;for(let dr=-1;dr<2;dr++)for(let dc=-1;dc<2;dc++){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<N&&cc>=0&&cc<N)o.add(rr*N+cc)}});return o};
  const fire=(f,i)=>{f.shots.add(i);const s=shipAt(f,i);if(!s)return 'agua';if(sunk(f,s)){around(s).forEach(x=>f.shots.add(x));return 'hundido'}return 'tocado'};
  const grid=(f,show,id)=>`<div class="flt" id="${id}">${Array.from({length:N*N},(_,i)=>{const s=shipAt(f,i),hit=f.shots.has(i),cl=[];
    if(hit&&s)cl.push(sunk(f,s)?'sk':'ht');else if(hit)cl.push('ms');else if(show&&s)cl.push('sh');
    return `<button data-i="${i}" class="${cl.join(' ')}" ${hit||show?'tabindex="-1"':''} aria-label="${'ABCDEFGH'[i/N|0]}${i%N+1}">${hit&&s?'<i></i>':hit?'<b></b>':''}</button>`}).join('')}</div>`;
  el.innerHTML=head('',`<span id="chp"></span>`)+seg('mode',[['cpu','Contra la máquina'],['2p','Dos jugadores']],mode)+`<div id="fz"></div>`;
  const fz=$(el,'#fz'),nm=p=>mode==='cpu'?(p?'La máquina':'Tú'):A.P(p+1);
  const chips=()=>{$(el,'#chp').innerHTML=mode==='cpu'?chip('el','Barcos rivales',left(F[1]))+chip('ml','Tus barcos',left(F[0])):`<div class="chip${turn===0&&ph==='play'?' hgon':''}"><b>${left(F[0])}</b><span>Barcos J1</span></div><div class="chip${turn===1&&ph==='play'?' hgon':''}"><b>${left(F[1])}</b><span>Barcos J2</span></div>`};
  const newGame=()=>{clearTimeout(timer);F=[place(),place()];turn=0;over=false;started=false;ready=[false,false];ph=mode==='cpu'?'play':'setup';render(mode==='cpu'?'Dispara al mar enemigo':'')};
  const render=m=>{chips();
    if(ph==='setup'){fz.innerHTML=`<div class="flset"><div class="hgwho"><b>${nm(turn)}</b>, coloca tu flota</div><p class="hgsub">Que ${nm(1-turn)} no mire</p><div class="shell">${grid(F[turn],true,'sg')}</div>
      <div class="bar"><button class="btn" id="rp">Recolocar</button><button class="btn pri" id="ok">Lista, pasar el móvil</button></div></div>`;return}
    if(ph==='cover'){fz.innerHTML=`<div class="hgcover"><div class="hgph"><svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg></div><b>Pasa el móvil a ${nm(turn)}</b><p>${m||''}</p><button class="btn pri" id="rd">Soy ${nm(turn)}, ¡adelante!</button></div>`;return}
    const me=mode==='cpu'?0:turn,en=1-me;
    fz.innerHTML=`<p class="fllbl">Mar de ${mode==='cpu'?'la máquina':nm(en)}</p><div class="shell" id="eb">${grid(F[en],over,'eg')}</div><div class="status" id="st" aria-live="polite">${m||''}</div>
      <div class="flm"><div><span class="lbl">${mode==='cpu'?'Tu flota':'Flota de '+nm(me)}</span><div id="mb">${grid(F[me],true,'mg')}</div></div><div class="bar" style="margin:0;flex-direction:column">${mode==='cpu'?`<button class="btn" id="rp" ${started?'disabled':''}>Recolocar mi flota</button>`:''}${mode==='2p'&&!over&&ph==='pass'?'<button class="btn pri" id="ps">Pasar el turno</button>':'<button class="btn pri" id="nw">Nueva partida</button>'}</div></div>`};
  const cpu=()=>{if(over)return;const me=F[0];
    const hits=[...me.shots].filter(x=>{const s=shipAt(me,x);return s&&!sunk(me,s)});let cand=[];
    if(hits.length){const nb=x=>{const r=x/N|0,c=x%N;return[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([a,b])=>a>=0&&a<N&&b>=0&&b<N).map(([a,b])=>a*N+b)};
      if(hits.length>1){const h=(hits[0]/N|0)===(hits[1]/N|0);cand=hits.flatMap(nb).filter(x=>h?(x/N|0)===(hits[0]/N|0):x%N===hits[0]%N)}
      if(!cand.filter(x=>!me.shots.has(x)).length)cand=hits.flatMap(nb)}
    cand=cand.filter(x=>!me.shots.has(x));if(!cand.length){cand=[...Array(N*N).keys()].filter(x=>!me.shots.has(x)&&((x/N|0)+x%N)%2===0);if(!cand.length)cand=[...Array(N*N).keys()].filter(x=>!me.shots.has(x))}
    const i=cand[Math.random()*cand.length|0],r=fire(me,i);
    if(!left(me)){over=true;sfx.lose();render('La máquina ha hundido tu flota');toast('Gana la máquina');return}
    if(r==='agua'){sfx.tap();turn=0;render('La máquina falló. Tu turno.')}else{r==='hundido'?sfx.bad():sfx.move();A.buzz(60);render(r==='hundido'?'¡Te han hundido un barco!':'¡Te han tocado!');timer=setTimeout(cpu,700)}};
  const shoot=i=>{const en=F[1-(mode==='cpu'?0:turn)];if(en.shots.has(i))return;started=true;const r=fire(en,i);
    if(!left(en)){over=true;if(mode==='cpu'){store.set('flwins',store.get('flwins',0)+1);render('¡Has hundido toda la flota!');win('¡Victoria naval!')}else{A.duel(turn+1);render(`¡${nm(turn)} hunde toda la flota!`);win(`¡Gana ${nm(turn)}!`)}return}
    if(r==='agua'){sfx.tap();if(mode==='cpu'){turn=1;render('Agua. Dispara la máquina…');timer=setTimeout(cpu,800)}else{ph='pass';render('Agua. Pasa el turno.')}}
    else{r==='hundido'?sfx.win():sfx.pop();render(r==='hundido'?'¡Hundido! Sigue disparando.':'¡Tocado! Sigue disparando.')}};
  fz.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='rp'){if(ph==='setup'){F[turn]=place();sfx.tap();render();return}if(!started){F[0]=place();sfx.tap();render()}return}
    if(b.id==='ok'){ready[turn]=true;turn=1-turn;ph='cover';sfx.pop();render(ready[turn]?'Empieza la batalla':'Ahora le toca colocar su flota');return}
    if(b.id==='rd'){ph=ready[0]&&ready[1]?'play':'setup';sfx.whoosh&&sfx.whoosh();render(ph==='play'?'Dispara al mar enemigo':'');return}
    if(b.id==='ps'){turn=1-turn;ph='cover';sfx.pop();render('Su turno de disparar');return}
    if(b.id==='nw'){newGame();return}
    if(b.closest('#eg')&&ph==='play'&&!over&&(mode==='2p'||turn===0))shoot(+b.dataset.i)};
  $(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('flmode',mode);segOn(el,'mode',mode);newGame()};
  newGame();return()=>clearTimeout(timer)}};

/* ===== Air hockey ===== */
G.hockey={name:'Hockey de mesa',d:'Cara a cara con el móvil en la mesa',p:'1–2',ac:'sky',cat:'dos',
  help:'Pon el móvil plano entre los dos. Cada jugador mueve su mazo con el dedo en su mitad de la pantalla. Marca en la portería contraria. Gana quien llegue a 7. También puedes jugar contra la máquina.',
  rec:()=>{const n=store.get('hkwins',0);return n?n+' ganadas':''},
  mount(el){
  const W=300,H=500,PR=24,QR=14,GW=96,TO=7;let mode=store.get('hkmode','cpu'),P1,P2,Q,sc,raf,last=0,state,pause=0,ptr=new Map(),msg='';
  el.innerHTML=seg('mode',MODE,mode)+`<div class="shell hk"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,W,H),Cr=col('red'),Cs=col('sky'),Ci=col('ink'),Cy=col('sun');
  const reset=()=>{P1={x:W/2,y:H-60,vx:0,vy:0,tx:W/2,ty:H-60};P2={x:W/2,y:60,vx:0,vy:0,tx:W/2,ty:60};sc=[0,0];state='play';serve(Math.random()<.5?0:1);ui()};
  const serve=k=>{Q={x:W/2,y:k?H/2-60:H/2+60,vx:0,vy:0};pause=40};
  const ui=()=>{$(el,'#st').textContent=state==='end'?msg:mode==='cpu'?`Tú ${sc[0]} – ${sc[1]} Máquina`:`Abajo ${sc[0]} – ${sc[1]} Arriba`};
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);if(state==='end'){reset();return}const[x,y]=pos(e);const pl=mode==='cpu'||y>H/2?P1:P2;ptr.set(e.pointerId,pl);pl.tx=x;pl.ty=y});
  cv.addEventListener('pointermove',e=>{const pl=ptr.get(e.pointerId);if(!pl)return;const[x,y]=pos(e);pl.tx=x;pl.ty=y});
  const up=e=>ptr.delete(e.pointerId);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  const limit=(p,top)=>{p.tx=clamp(p.tx,PR,W-PR);p.ty=top?clamp(p.ty,PR,H/2-PR):clamp(p.ty,H/2+PR,H-PR)};
  const movePaddle=(p,top,dt)=>{limit(p,top);const nx=p.x+(p.tx-p.x)*Math.min(1,.55*dt),ny=p.y+(p.ty-p.y)*Math.min(1,.55*dt);p.vx=(nx-p.x)/dt;p.vy=(ny-p.y)/dt;p.x=nx;p.y=ny};
  const hit=p=>{const dx=Q.x-p.x,dy=Q.y-p.y,d=Math.hypot(dx,dy);if(d<PR+QR&&d>0){const nx=dx/d,ny=dy/d;Q.x=p.x+nx*(PR+QR);Q.y=p.y+ny*(PR+QR);
      const rv=(Q.vx-p.vx)*nx+(Q.vy-p.vy)*ny;if(rv<0){Q.vx-=1.85*rv*nx;Q.vy-=1.85*rv*ny;sfx.tap()}const sp=Math.hypot(Q.vx,Q.vy);if(sp>15){Q.vx*=15/sp;Q.vy*=15/sp}}};
  const cpu=dt=>{const def=Q.y>H/2||Q.vy>2;if(def){P2.tx=W/2+(Q.x-W/2)*.55;P2.ty=55}else{P2.tx=Q.x;P2.ty=Q.y-8}
    const sp=4.2,dx=P2.tx-P2.x,dy=P2.ty-P2.y,d=Math.hypot(dx,dy);if(d>sp*dt){P2.tx=P2.x+dx/d*sp*dt;P2.ty=P2.y+dy/d*sp*dt}};
  const goal=k=>{sc[k]++;A.buzz(80);if(sc[k]>=TO){state='end';msg=mode==='cpu'?(k===0?'¡Ganas! Toca para jugar otra vez.':'Gana la máquina. Toca para repetir.'):`¡Gana el jugador de ${k===0?'abajo':'arriba'}! Toca para repetir.`;
      if(mode==='cpu'&&k===0)store.set('hkwins',store.get('hkwins',0)+1);if(mode==='cpu'&&k===1){sfx.lose();toast('Gana la máquina')}else{if(mode!=='cpu')A.duel(k===0?1:2);win(mode==='cpu'?'¡Victoria!':`¡Gana ${k===0?A.P(1,'abajo'):A.P(2,'arriba')}!`)}}else{sfx.good();serve(k)}ui()};
  const step=dt=>{if(state!=='play')return;if(mode==='cpu')cpu(dt);movePaddle(P1,false,dt);movePaddle(P2,true,dt);if(pause>0){pause-=dt;return}
    Q.x+=Q.vx*dt;Q.y+=Q.vy*dt;Q.vx*=Math.pow(.996,dt);Q.vy*=Math.pow(.996,dt);hit(P1);hit(P2);
    if(Q.x<QR){Q.x=QR;Q.vx=Math.abs(Q.vx)*.9;sfx.tap()}if(Q.x>W-QR){Q.x=W-QR;Q.vx=-Math.abs(Q.vx)*.9;sfx.tap()}
    const inMouth=Math.abs(Q.x-W/2)<GW/2-QR*.3;
    if(Q.y<QR&&!inMouth){Q.y=QR;Q.vy=Math.abs(Q.vy)*.9}if(Q.y>H-QR&&!inMouth){Q.y=H-QR;Q.vy=-Math.abs(Q.vy)*.9}
    if(Q.y<-QR)goal(0);else if(Q.y>H+QR)goal(1)};
  const draw=()=>{ctx.fillStyle='#0e1730';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#5b9dff55';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(0,H/2);ctx.lineTo(W,H/2);ctx.stroke();ctx.beginPath();ctx.arc(W/2,H/2,46,0,7);ctx.stroke();
    ctx.beginPath();ctx.arc(W/2,0,62,0,Math.PI);ctx.stroke();ctx.beginPath();ctx.arc(W/2,H,62,Math.PI,0);ctx.stroke();
    ctx.fillStyle=Cy;ctx.shadowColor=Cy;ctx.shadowBlur=14;ctx.fillRect(W/2-GW/2,0,GW,5);ctx.fillRect(W/2-GW/2,H-5,GW,5);ctx.shadowBlur=0;
    ctx.font='800 64px Unbounded,system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffffff14';
    ctx.fillText(sc[0],W/2,H*.75);ctx.save();ctx.translate(W/2,H*.25);if(mode==='2p')ctx.rotate(Math.PI);ctx.fillText(sc[1],0,0);ctx.restore();
    const pd=(p,c)=>{ctx.save();ctx.shadowColor=c;ctx.shadowBlur=18;ctx.fillStyle=c;ctx.beginPath();ctx.arc(p.x,p.y,PR,0,7);ctx.fill();ctx.restore();ctx.fillStyle='#ffffff40';ctx.beginPath();ctx.arc(p.x,p.y,PR*.45,0,7);ctx.fill()};
    pd(P1,Cr);pd(P2,Cs);ctx.fillStyle=Ci;ctx.beginPath();ctx.arc(Q.x,Q.y,QR,0,7);ctx.fill();ctx.fillStyle='#0b0c12';ctx.beginPath();ctx.arc(Q.x,Q.y,QR*.55,0,7);ctx.fill();
    if(state==='end'){ctx.fillStyle='#0b0c12c0';ctx.fillRect(0,H/2-34,W,68);ctx.fillStyle='#fff';ctx.font='700 18px Unbounded,system-ui';ctx.fillText(`${sc[0]} – ${sc[1]}`,W/2,H/2-8);ctx.font='600 12px Jakarta,system-ui';ctx.fillText('Toca para jugar otra vez',W/2,H/2+16)}};
  const loop=t=>{const dt=last?Math.min(2,(t-last)/16.67):1;last=t;step(dt);draw();raf=requestAnimationFrame(loop)};
  $(el,'#nw').onclick=reset;
  $(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('hkmode',mode);segOn(el,'mode',mode);reset()};
  reset();raf=requestAnimationFrame(loop);return()=>{cancelAnimationFrame(raf);ro.disconnect()}}};

/* ===== Duelo de reflejos ===== */
G.duel={name:'Duelo de reflejos',d:'Quien toque antes su mitad, gana',p:'2',ac:'rose',cat:'dos',
  help:'Cada jugador se pone en un extremo del móvil. Cuando la pantalla diga «¡YA!», toca tu mitad lo más rápido posible. Si tocas antes de tiempo, el punto es para el otro. Gana quien llegue a 5.',
  rec:()=>{const b=store.get('duelbest',0);return b?'Mejor '+b+' ms':''},
  mount(el){
  const TO=5;let st,pts,t0,timer,locked=false;
  el.innerHTML=`<div class="duel" id="du"><div class="half top" data-p="1"><b id="m1"></b><span id="s1"></span></div><div class="mid"><button class="btn" id="nw">Reiniciar</button></div><div class="half bot" data-p="0"><b id="m0"></b><span id="s0"></span></div></div>`;
  const du=$(el,'#du');
  const set=(cls,m0,m1)=>{du.className='duel '+cls;$(el,'#m0').textContent=m0;$(el,'#m1').textContent=m1==null?m0:m1;$(el,'#s0').textContent=`${pts[0]} – ${pts[1]}`;$(el,'#s1').textContent=`${pts[1]} – ${pts[0]}`};
  const reset=()=>{clearTimeout(timer);pts=[0,0];st='idle';set('idle','Toca para empezar')};
  const arm=()=>{st='wait';locked=false;set('wait','Espera…');timer=setTimeout(()=>{st='go';t0=performance.now();sfx.note(880,.15);set('go','¡YA!')},1400+Math.random()*2800)};
  const point=(k,m0,m1)=>{pts[k]++;locked=true;clearTimeout(timer);
    if(pts[k]>=TO){st='end';set('end '+(k?'w1':'w0'),k===0?'¡Has ganado!':'Has perdido',k===1?'¡Has ganado!':'Has perdido');win('¡Duelo terminado!');return}
    st='res';set('res '+(k?'w1':'w0'),m0,m1);timer=setTimeout(arm,1600)};
  du.addEventListener('pointerdown',e=>{const h=e.target.closest('.half');if(!h)return;e.preventDefault();const p=+h.dataset.p;
    if(st==='idle'||st==='end'){if(st==='end')reset();sfx.tap();arm();return}
    if(locked&&st!=='go')return;
    if(st==='wait'){sfx.bad();A.buzz(100);const o=1-p;point(o,p===0?'¡Demasiado pronto!':'Punto para ti',p===1?'¡Demasiado pronto!':'Punto para ti')}
    else if(st==='go'){const ms=Math.round(performance.now()-t0);sfx.good();const b=store.get('duelbest',0);if(!b||ms<b)store.set('duelbest',ms);point(p,p===0?`¡Punto! ${ms} ms`:'Más rápido el otro',p===1?`¡Punto! ${ms} ms`:'Más rápido el otro')}});
  $(el,'#nw').onclick=reset;reset();return()=>clearTimeout(timer)}};
})();
