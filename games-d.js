/* Estrategia y juegos cara a cara */
(()=>{
const A=ARC,{store,shuf,clamp,$,seg,segOn,chip,MODE,stage,sfx,win,toast,settle,vs,lvl,record,G}=A;
const {C:PAL,RR,stk,circ,big,tag,bits,shaker}=A.dib;
const PHONE='<svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>';

/* ===== Damas ===== */
G.drafts={name:'Damas',d:'Con reglas españolas o inglesas, a varios niveles',p:'1–2',ac:'red',cat:'estrategia',
  help:'Las piezas avanzan en diagonal y capturan saltando hacia delante; se pueden encadenar saltos y capturar es obligatorio. Reglas españolas: hay que elegir la captura que más piezas se lleva y la dama recorre toda la diagonal. Reglas inglesas: la dama avanza de una en una y puedes elegir captura. Gana quien deja al rival sin piezas o sin movimientos.',
  rec:()=>{const n=store.get('dmwins',0);return n?n+' ganadas':''},
  mount(el){
  let mode=store.get('dmmode','cpu'),rl=store.get('dmrul','es'),b,turn,sel=-1,ms=[],over=false,timer,quiet=0,hist=[],last=null;
  const own=(p,s)=>p&&p.toLowerCase()===s,K=p=>p==='R'||p==='W',on=(r,c)=>r>=0&&r<8&&c>=0&&c<8,ALL=[[-1,-1],[-1,1],[1,-1],[1,1]];
  const dirs=p=>K(p)?ALL:p==='r'?ALL.slice(0,2):ALL.slice(2);
  const jumps=(bd,i,p,path,caps,out)=>{const r=i>>3,c=i&7,s=p.toLowerCase(),fly=K(p)&&rl==='es';let any=false;
    for(const[dr,dc]of dirs(p)){let mr=r+dr,mc=c+dc;if(fly)while(on(mr,mc)&&!bd[mr*8+mc]){mr+=dr;mc+=dc}if(!on(mr,mc))continue;const mi=mr*8+mc,mp=bd[mi];if(!mp||own(mp,s)||caps.includes(mi))continue;
      let lr=mr+dr,lc=mc+dc;while(on(lr,lc)&&!bd[lr*8+lc]){any=true;const li=lr*8+lc,crown=!K(p)&&(p==='r'?lr===0:lr===7),nb=bd.slice();nb[li]=p;nb[i]='';if(crown)out.push({path:[...path,li],caps:[...caps,mi]});else jumps(nb,li,p,[...path,li],[...caps,mi],out);if(!fly)break;lr+=dr;lc+=dc}}
    if(!any&&caps.length)out.push({path,caps})};
  const moves=(bd,side)=>{const J=[],S=[];for(let i=0;i<64;i++){const p=bd[i];if(!own(p,side))continue;jumps(bd,i,p,[i],[],J);if(J.length)continue;const r=i>>3,c=i&7;for(const[dr,dc]of dirs(p)){let rr=r+dr,cc=c+dc;while(on(rr,cc)&&!bd[rr*8+cc]){S.push({path:[i,rr*8+cc],caps:[]});if(!(K(p)&&rl==='es'))break;rr+=dr;cc+=dc}}}
    if(!J.length)return S;if(rl!=='es')return J;const q=m=>m.caps.length*100+m.caps.filter(x=>K(bd[x])).length,mx=Math.max(...J.map(q));return J.filter(m=>q(m)===mx)};
  const apply=(bd,m)=>{const nb=bd.slice(),f=m.path[0],t=m.path[m.path.length-1];let p=nb[f];nb[f]='';m.caps.forEach(x=>nb[x]='');if(p==='r'&&t<8)p='R';if(p==='w'&&t>=56)p='W';nb[t]=p;return nb};
  const ev=bd=>{let e=0;const kv=rl==='es'?300:165;for(let i=0;i<64;i++){const p=bd[i];if(!p)continue;const r=i>>3,c=i&7,w=p==='w'||p==='W',v=K(p)?kv:100+(w?r:7-r)*4+(c===0||c===7?3:0)+((w?r===0:r===7)?8:0);e+=w?v:-v}return e};
  let stopAt=0;
  const mm=(bd,side,d,a,bt)=>{const M=moves(bd,side);if(!M.length)return side==='w'?-1e5-d:1e5+d;if(d<=0&&(!M[0].caps.length||d<-6))return ev(bd);if(performance.now()>stopAt)return ev(bd);
    if(side==='w'){let v=-1e9;for(const m of M){v=Math.max(v,mm(apply(bd,m),'r',d-1,a,bt));a=Math.max(a,v);if(a>=bt)break}return v}
    let v=1e9;for(const m of M){v=Math.min(v,mm(apply(bd,m),'w',d-1,a,bt));bt=Math.min(bt,v);if(a>=bt)break}return v};
  /* profundiza mientras quede tiempo; el nivel limita cuánto y con qué despiste */
  const think=()=>{const l=lv(),maxD=[1,4,12][l-1],noise=[70,6,1][l-1],M=shuf(ms.slice());if(M.length===1)return M[0];stopAt=performance.now()+[60,220,650][l-1];let bestM=M[0];for(let d=1;d<=maxD;d++){let bm=null,bv=-1e9;for(const m of M){const v=mm(apply(b,m),'r',d-1,-1e9,1e9)+Math.random()*noise;if(v>bv){bv=v;bm=m}}if(performance.now()>stopAt)break;bestM=bm;M.sort((x,y)=>(y===bm)-(x===bm))}return bestM};
  el.innerHTML=`<div class="head"><div class="stat" id="ch"></div></div>`+seg('mode',MODE,mode)+`<div class="shell"><div class="dm" id="db"></div></div>
    <div class="status" id="st" aria-live="polite"></div><div class="bar tight"><button class="btn" id="un">Deshacer</button><button class="btn" id="rg"></button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const lv=lvl(el,'dmlv',()=>mode,()=>{});
  const nm=s=>mode==='cpu'?(s==='r'?'Tú':'La máquina'):A.P(s==='r'?1:2,s==='r'?'Rojas':'Blancas'),cnt=s=>b.filter(p=>own(p,s)).length;
  const newGame=()=>{clearTimeout(timer);b=Array(64).fill('');for(let i=0;i<64;i++){const r=i>>3,c=i&7;if((r+c)%2){if(r<3)b[i]='w';else if(r>4)b[i]='r'}}turn='r';sel=-1;over=false;quiet=0;hist=[];last=null;ms=moves(b,turn);draw()};
  const draw=()=>{store.set('sv_dm',over?null:{b,turn,quiet,mode,rl});$(el,'#un').disabled=!hist.length||over;$(el,'#rg').textContent=rl==='es'?'Españolas':'Inglesas';const tg=new Map(),mine=mode==='2p'||turn==='r';if(sel>=0)ms.filter(m=>m.path[0]===sel).forEach(m=>tg.set(m.path[m.path.length-1],m));const mv=new Set(ms.map(m=>m.path[0]));
    $(el,'#db').innerHTML=b.map((p,i)=>{const dk=((i>>3)+(i&7))%2,cl=[dk?'dk':'lt'];if(i===sel)cl.push('sel');if(tg.has(i))cl.push('tg');if(last&&(i===last.path[0]||i===last.path[last.path.length-1]))cl.push('lm');if(!over&&p&&mv.has(i)&&mine)cl.push('can');
      return `<button data-i="${i}" class="${cl.join(' ')}" ${dk?'':'tabindex="-1" aria-hidden="true"'}>${p?`<i class="pc ${p.toLowerCase()}${K(p)?' k':''}">${K(p)?'<svg viewBox="0 0 24 24"><path d="M4 18l-1.6-9.5 5.2 3.4L12 5l4.4 6.9 5.2-3.4L20 18z"/></svg>':''}</i>`:''}</button>`}).join('');
    $(el,'#ch').innerHTML=vs([[nm('r'),cnt('r'),PAL.r],[nm('w'),cnt('w'),'#fff']],turn==='r'?1:2,over);
    $(el,'#st').textContent=over?(ms.length?'Tablas':A.gn(nm(turn==='r'?'w':'r'))):!mine?'La máquina piensa…':A.tt(nm(turn))+(ms[0]&&ms[0].caps.length?': toca capturar':'')};
  const put=m=>{hist.push({b:b.slice(),turn,quiet});const pc=b[m.path[0]];b=apply(b,m);quiet=m.caps.length||!K(pc)?0:quiet+1;m.caps.length?sfx.pop():sfx.move();turn=turn==='r'?'w':'r';sel=-1;last=m;ms=moves(b,turn);over=!ms.length||quiet>=40;draw();
    const S=$(el,'#db').children,t=m.path[m.path.length-1];A.glide(S[t].firstElementChild,m.path.slice(0,-1).map(i=>S[i]),170);m.caps.forEach(i=>{const g=document.createElement('i');g.className='pc gone '+(own(pc,'r')?'w':'r');S[i].appendChild(g);g.onanimationend=()=>g.remove()});
    if(over){if(!ms.length){const w=turn==='w'?1:2;if(mode==='cpu'&&w===1)store.set('dmwins',store.get('dmwins',0)+1);settle(mode,w,{win:'¡Has ganado!'})}else A.tie('Tablas');return}
    if(mode==='cpu'&&turn==='w')cpuSoon(420+m.path.length*60)};
  const cpuSoon=t=>{clearTimeout(timer);timer=setTimeout(()=>{if(turn==='w'&&!over)put(think())},t||400)};
  $(el,'#db').onclick=e=>{const x=e.target.closest('button');if(!x||over||(mode==='cpu'&&turn==='w'))return;const i=+x.dataset.i;
    const m=ms.find(m=>m.path[0]===sel&&m.path[m.path.length-1]===i);if(m){put(m);return}
    if(ms.some(m=>m.path[0]===i)){sel=sel===i?-1:i;sfx.tap()}else{sel=-1;if(own(b[i],turn)){toast(ms[0]&&ms[0].caps.length?(rl==='es'?'Hay que capturar el máximo de piezas':'Tienes una captura obligatoria'):'Esa pieza no puede moverse');A.buzz(20)}}draw()};
  /* también se puede arrastrar la pieza */
  const off=A.drag($(el,'#db'),{sel:'.pc',grab:p=>{const i=+p.parentNode.dataset.i;if(over||(mode==='cpu'&&turn==='w')||!ms.some(m=>m.path[0]===i))return null;return[p]},drop:(p,t)=>{const z=t.closest('button[data-i]');if(!z)return false;const f=+p.parentNode.dataset.i,m=ms.find(m=>m.path[0]===f&&m.path[m.path.length-1]===+z.dataset.i);if(!m)return false;put(m);return true}});
  $(el,'#nw').onclick=()=>{sfx.tap();newGame()};
  $(el,'#rg').onclick=()=>{if(hist.length&&!over){toast('Empieza otra partida para cambiar las reglas');return}rl=rl==='es'?'en':'es';store.set('dmrul',rl);sfx.tap();newGame();toast(rl==='es'?'Reglas españolas: dama de largo alcance':'Reglas inglesas: dama de paso corto')};
  $(el,'#un').onclick=()=>{clearTimeout(timer);let h=hist.pop();if(mode==='cpu')while(h&&h.turn==='w'&&hist.length)h=hist.pop();if(!h)return;b=h.b;turn=h.turn;quiet=h.quiet;over=false;sel=-1;last=null;ms=moves(b,turn);sfx.tap();draw()};
  $(el,'[data-seg=mode]').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('dmmode',mode);segOn(el,'mode',mode);newGame()});
  const v=store.get('sv_dm',null);if(v&&v.b&&v.mode===mode){b=v.b;turn=v.turn;quiet=v.quiet||0;rl=v.rl||'en';ms=moves(b,turn);if(ms.length){draw();if(mode==='cpu'&&turn==='w')cpuSoon()}else newGame()}else newGame();
  return()=>{clearTimeout(timer);off()}}};

/* ===== Hundir la flota ===== */
G.fleet={name:'Hundir la flota',d:'Agua, tocado y hundido, contra la máquina o a dos',p:'1–2',ac:'sky',cat:'estrategia',
  help:'Coloca tu flota: arrastra los barcos y tócalos para girarlos. Después dispara tocando el mar enemigo; si aciertas, vuelves a disparar. Los barcos no se tocan entre sí, así que al hundir uno se marca el agua de alrededor. A dos, os pasáis el móvil en cada turno y las pantallas de paso ocultan los barcos.',
  rec:()=>{const n=store.get('flwins',0);return n?n+' ganadas':''},
  mount(el){
  const N=8,SH=[4,3,3,2,2];let mode=store.get('flmode','cpu'),F,turn,over,timer,ph,ready,lastS=-1,lastM=-1,say='';
  const RC=i=>[i/N|0,i%N],inB=(r,c)=>r>=0&&r<N&&c>=0&&c<N;
  const around=s=>{const o=new Set();s.forEach(x=>{const[r,c]=RC(x);for(let dr=-1;dr<2;dr++)for(let dc=-1;dc<2;dc++)if(inB(r+dr,c+dc))o.add((r+dr)*N+c+dc)});return o};
  const cellsOf=(L,h,r,c)=>{const o=[];for(let k=0;k<L;k++){const y=r+(h?0:k),x=c+(h?k:0);if(!inB(y,x))return null;o.push(y*N+x)}return o};
  const fits=(ships,cells,skip)=>!!cells&&ships.every((s,j)=>{if(j===skip||!s)return true;const a=around(s);return !cells.some(x=>a.has(x))});
  const place=()=>{for(;;){const ships=[];let ok=true;for(const L of SH){let done=false;for(let t=0;t<200&&!done;t++){const cs=cellsOf(L,Math.random()<.5,Math.random()*N|0,Math.random()*N|0);if(fits(ships,cs)){ships.push(cs);done=true}}if(!done){ok=false;break}}if(ok)return{ships,shots:new Set()}}};
  const shipAt=(f,i)=>f.ships.find(s=>s.includes(i)),sunk=(f,s)=>s.every(x=>f.shots.has(x)),left=f=>f.ships.filter(s=>!sunk(f,s)).length;
  const fire=(f,i)=>{f.shots.add(i);const s=shipAt(f,i);if(!s)return'agua';if(sunk(f,s)){around(s).forEach(x=>f.shots.add(x));return'hundido'}return'tocado'};
  const boat=(s,cls,j)=>{const[r,c]=RC(s[0]),h=s.length>1&&s[1]===s[0]+1;return `<i class="bt ${h?'h':'v'} ${cls||''}" ${j!=null?`data-b="${j}"`:''} style="grid-row:${r+1}/span ${h?1:s.length};grid-column:${c+1}/span ${h?s.length:1}">${'<u></u>'.repeat(s.length)}</i>`};
  const grid=(f,show,id,lastI)=>`<div class="flt" id="${id}">${Array.from({length:N*N},(_,i)=>{const s=shipAt(f,i),hit=f.shots.has(i),[r,c]=RC(i);return `<button data-i="${i}" style="grid-area:${r+1}/${c+1}" class="${(r+c)%2?'q ':''}${hit?(s?'hi':'wa'):''}${i===lastI?' nu':''}" ${hit||show?'tabindex="-1"':''} aria-label="${'ABCDEFGH'[r]}${c+1}${hit?s?', tocado':', agua':''}"></button>`}).join('')}${f.ships.map((s,j)=>show||sunk(f,s)?boat(s,sunk(f,s)?'sk':'',id==='sg'?j:null):'').join('')}${[...f.shots].map(i=>{const s=shipAt(f,i),[r,c]=RC(i);return `<b class="${s?'fx':'dr'}${i===lastI?' nu':''}" style="grid-area:${r+1}/${c+1}"></b>`}).join('')}</div>`;
  el.innerHTML=seg('mode',MODE,mode)+`<div id="fz"></div>`;
  const lv=lvl(el,'flolv',()=>mode,()=>{}),fz=$(el,'#fz'),nm=p=>mode==='cpu'?(p?'La máquina':'Tú'):A.P(p+1);
  const roster=f=>`<div class="rost">${f.ships.map((s,j)=>`<span class="${sunk(f,s)?'x':''}">${'<i></i>'.repeat(SH[j])}</span>`).join('')}</div>`;
  const newGame=()=>{clearTimeout(timer);F=[place(),place()];turn=0;over=false;ready=[false,false];ph='setup';lastS=lastM=-1;say='';render()};
  const render=()=>{const su=ph==='setup';el.querySelector('[data-seg=mode]').hidden=!su;const ls=el.querySelector('[data-seg=lv]');if(ls)ls.hidden=!su||mode!=='cpu';
    if(su){fz.innerHTML=`<div class="flset"><div class="hgwho">${mode==='cpu'?'Coloca tu flota':`<b>${nm(turn)}</b>, coloca tu flota`}</div><p class="hgsub">${mode==='cpu'?'Arrastra los barcos y tócalos para girarlos':`Que ${nm(1-turn)} no mire. Arrastra y toca para girar`}</p><div class="shell">${grid(F[turn],true,'sg')}</div>
      <div class="bar"><button class="btn" id="rp">Al azar</button><button class="btn pri" id="ok">${mode==='cpu'?'¡A la batalla!':'Listo, pasar el móvil'}</button></div></div>`;bindSetup()}
    else if(ph==='cover')fz.innerHTML=`<div class="hgcover"><div class="hgph">${PHONE}</div><b>Pasa el móvil a ${nm(turn)}</b><p>${say}</p><button class="btn pri" id="rd">Soy ${nm(turn)}, ¡adelante!</button></div>`;
    else{const me=mode==='cpu'?0:turn,en=1-me;fz.innerHTML=`<div class="fltop"><b>${mode==='cpu'?'Mar enemigo':'Mar de '+nm(en)}</b>${roster(F[en])}</div><div class="shell">${grid(F[en],over,'eg',lastS)}</div><div class="status" id="st" aria-live="polite">${say||'Dispara al mar enemigo'}</div>
      <div class="flm"><div class="shell mini">${grid(F[me],true,'mg',lastM)}</div><div class="flr"><b>${mode==='cpu'?'Tu flota':'Flota de '+nm(me)}</b>${roster(F[me])}${mode==='2p'&&!over&&ph==='pass'?'<button class="btn pri" id="ps">Pasar el turno</button>':`<button class="btn${over?' pri':''}" id="nw">Nueva partida</button>`}</div></div>`}
    lastS=lastM=-1;A.refit&&A.refit()};
  /* colocar: arrastrar mueve, tocar gira */
  const bindSetup=()=>{const g=$(el,'#sg');let d=null;const cell=()=>g.getBoundingClientRect().width/N,f=F[turn];
    g.addEventListener('pointerdown',e=>{const b=e.target.closest('.bt');if(!b)return;e.preventDefault();try{g.setPointerCapture(e.pointerId)}catch(_){}d={j:+b.dataset.b,b,x:e.clientX,y:e.clientY,mv:false}});
    g.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.mv&&Math.hypot(dx,dy)<8)return;d.mv=true;d.b.style.transform=`translate(${dx}px,${dy}px)`;d.b.classList.add('lift');const s=f.ships[d.j],[r,c]=RC(s[0]),h=s[1]===s[0]+1,cs=cellsOf(s.length,h,r+Math.round(dy/cell()),c+Math.round(dx/cell()));d.b.classList.toggle('err',!fits(f.ships,cs,d.j));d.cs=cs});
    const up=()=>{if(!d)return;const q=d;d=null;const s=f.ships[q.j],[r,c]=RC(s[0]),h=s[1]===s[0]+1;let cs=null;if(q.mv)cs=q.cs;else{/* al girar busca el hueco válido más cercano */for(const[a,b]of[[0,0],[0,-1],[-1,0],[0,1],[1,0],[0,-2],[-2,0],[0,-3],[-3,0],[1,1],[-1,-1],[1,-1],[-1,1]]){const t=cellsOf(s.length,!h,r+a,c+b);if(fits(f.ships,t,q.j)){cs=t;break}}}
      if(fits(f.ships,cs,q.j)){f.ships[q.j]=cs;sfx.move()}else{sfx.bad();A.buzz(20)}render()};g.addEventListener('pointerup',up);g.addEventListener('pointercancel',up)};
  /* máquina: en difícil cuenta en cuántas posiciones posibles cabe algún barco en cada casilla */
  const aim=()=>{const me=F[0],l=lv(),open=x=>!me.shots.has(x),hits=[...me.shots].filter(x=>{const s=shipAt(me,x);return s&&!sunk(me,s)});let cand=[];
    if(l===3){const w=Array(N*N).fill(0),miss=x=>me.shots.has(x)&&!hits.includes(x);me.ships.forEach(s=>{if(sunk(me,s))return;for(const h of[true,false])for(let r=0;r<N;r++)for(let c=0;c<N;c++){const cs=cellsOf(s.length,h,r,c);if(!cs||cs.some(miss))continue;const k=cs.filter(x=>hits.includes(x)).length;if(hits.length&&!k)continue;cs.forEach(x=>{if(open(x))w[x]+=k?Math.pow(12,k):1})}});const mx=Math.max(...w);cand=w.map((v,i)=>v===mx&&v>0?i:-1).filter(i=>i>=0)}
    if(!cand.length&&hits.length&&(l>1||Math.random()<.7)){const nb=x=>{const[r,c]=RC(x);return[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(p=>inB(...p)).map(([a,b])=>a*N+b)};if(hits.length>1){const h=(hits[0]/N|0)===(hits[1]/N|0);cand=hits.flatMap(nb).filter(x=>open(x)&&(h?(x/N|0)===(hits[0]/N|0):x%N===hits[0]%N))}if(!cand.length)cand=hits.flatMap(nb).filter(open)}
    if(!cand.length)cand=[...Array(N*N).keys()].filter(x=>open(x)&&(l===1||((x/N|0)+x%N)%2===0));if(!cand.length)cand=[...Array(N*N).keys()].filter(open);return cand[Math.random()*cand.length|0]};
  const cpu=()=>{if(over||ph!=='play')return;const me=F[0],i=aim(),r=fire(me,i);lastM=i;
    if(!left(me)){over=true;say='La máquina ha hundido tu flota';render();sfx.lose();return}
    if(r==='agua'){sfx.tap();turn=0;say='La máquina falla. Te toca'}else{r==='hundido'?sfx.thump():sfx.bad();A.buzz(60);say=r==='hundido'?'¡Te han hundido un barco!':'¡Te han tocado!';timer=setTimeout(cpu,850)}render()};
  const shoot=i=>{const en=F[mode==='cpu'?1:1-turn];if(en.shots.has(i))return;const r=fire(en,i);lastS=i;
    if(!left(en)){over=true;if(mode==='cpu')store.set('flwins',store.get('flwins',0)+1);say=mode==='cpu'?'Has hundido toda la flota':`${nm(turn)} hunde toda la flota`;render();settle(mode,mode==='cpu'?1:turn+1,{win:'¡Victoria naval!'});return}
    if(r==='agua'){sfx.tap();if(mode==='cpu'){turn=1;say='Agua. Dispara la máquina…';timer=setTimeout(cpu,850)}else{ph='pass';say='Agua. Pasa el turno'}}
    else{r==='hundido'?(sfx.thump(),sfx.good()):sfx.pop();A.buzz(30);say=r==='hundido'?'¡Hundido! Sigue disparando':'¡Tocado! Sigue disparando'}render()};
  fz.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='rp'){F[turn]=place();sfx.tap();render()}
    else if(b.id==='ok'){sfx.pop();if(mode==='cpu'){ph='play';render();return}ready[turn]=true;turn=1-turn;ph='cover';say=ready[turn]?'Empieza la batalla':'Ahora le toca colocar su flota';render()}
    else if(b.id==='rd'){ph=ready[0]&&ready[1]?'play':'setup';say='';sfx.whoosh();render()}
    else if(b.id==='ps'){turn=1-turn;ph='cover';sfx.pop();say='Su turno de disparar';render()}
    else if(b.id==='nw')newGame();
    else if(b.closest('#eg')&&ph==='play'&&!over&&(mode==='2p'||turn===0))shoot(+b.dataset.i)};
  $(el,'[data-seg=mode]').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('flmode',mode);segOn(el,'mode',mode);newGame()});
  newGame();return()=>clearTimeout(timer)}};

/* ===== Hockey de mesa ===== */
G.hockey={name:'Hockey de mesa',d:'Cara a cara con el móvil en la mesa',p:'1–2',ac:'sky',cat:'dos',
  help:'Pon el móvil plano entre los dos. Cada jugador mueve su mazo con el dedo en su mitad de la pantalla. Marca en la portería contraria: gana quien llegue a 7. Contra la máquina tú juegas abajo y puedes elegir el nivel.',
  rec:()=>{const n=store.get('hkwins',0);return n?n+' ganadas':''},
  mount(el){
  const W=300,H=490,PR=25,QR=14,GW=104,TO=7;let mode=store.get('hkmode','cpu'),P1,P2,Q,sc,raf,last=0,st,pause=0,ptr=new Map(),glow=0,gk=0,tr=[];const fx=bits(),sh=shaker();
  el.innerHTML=seg('mode',MODE,mode)+`<div class="shell cvs hkb"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite"></div>`;
  const lv=lvl(el,'hklv',()=>mode,()=>reset());
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,W,H);
  const reset=()=>{P1={x:W/2,y:H-70,vx:0,vy:0,tx:W/2,ty:H-70};P2={x:W/2,y:70,vx:0,vy:0,tx:W/2,ty:70};sc=[0,0];st='play';ptr.clear();serve(Math.random()<.5?0:1);ui()};A.again=reset;
  const serve=k=>{Q={x:W/2,y:k?H/2-62:H/2+62,vx:0,vy:0};pause=45;tr=[]};
  const ui=()=>{$(el,'#st').textContent=mode==='cpu'?`Tú ${sc[0]} – ${sc[1]} La máquina`:`${A.P(1,'Abajo')} ${sc[0]} – ${sc[1]} ${A.P(2,'Arriba')}`};
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(st==='end'){reset();return}try{cv.setPointerCapture(e.pointerId)}catch(_){}const[x,y]=pos(e),pl=mode==='cpu'||y>H/2?P1:P2;ptr.set(e.pointerId,pl);pl.tx=x;pl.ty=y-(mode==='cpu'?14:0)});
  cv.addEventListener('pointermove',e=>{const pl=ptr.get(e.pointerId);if(!pl)return;const[x,y]=pos(e);pl.tx=x;pl.ty=y-(mode==='cpu'?14:0)});
  const up=e=>ptr.delete(e.pointerId);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  const movePaddle=(p,top,dt)=>{p.tx=clamp(p.tx,PR,W-PR);p.ty=top?clamp(p.ty,PR,H/2-PR):clamp(p.ty,H/2+PR,H-PR);const k=Math.min(1,.6*dt),nx=p.x+(p.tx-p.x)*k,ny=p.y+(p.ty-p.y)*k;p.vx=(nx-p.x)/dt;p.vy=(ny-p.y)/dt;p.x=nx;p.y=ny};
  const hit=(p,c)=>{const dx=Q.x-p.x,dy=Q.y-p.y,d=Math.hypot(dx,dy);if(d<PR+QR&&d>0){const nx=dx/d,ny=dy/d;Q.x=p.x+nx*(PR+QR);Q.y=p.y+ny*(PR+QR);const rv=(Q.vx-p.vx)*nx+(Q.vy-p.vy)*ny;if(rv<0){Q.vx-=1.85*rv*nx;Q.vy-=1.85*rv*ny;sfx.note(300+Math.min(400,-rv*30),.08);if(-rv>6){fx.add(Q.x-nx*QR,Q.y-ny*QR,6,[c,'#fff'],{v:3,g:0,t:18});A.buzz(10)}}const sp=Math.hypot(Q.vx,Q.vy);if(sp>14){Q.vx*=14/sp;Q.vy*=14/sp}}};
  /* máquina: se adelanta al disco, defiende si va hacia su puerta y ataca cuando lo tiene en su campo */
  const cpu=dt=>{const l=lv(),sp=[2.6,4,6][l-1],err=[34,14,3][l-1];if(Q.y<H/2&&Q.vy>-3){const behind=Q.y<P2.y+4;P2.tx=Q.x+Math.sin(last/260)*err*.4+(behind?(Q.x<W/2?28:-28):0);P2.ty=behind?Q.y-34:Q.y-9}else{let px=Q.x;if(Q.vy<-1){const t=(Q.y-64)/-Q.vy;px=Q.x+Q.vx*t;px=Math.abs(((px%(2*W))+2*W)%(2*W));if(px>W)px=2*W-px}P2.tx=W/2+(px-W/2)*(l===3?.8:.55)+Math.sin(last/300)*err;P2.ty=58}
    const dx=P2.tx-P2.x,dy=P2.ty-P2.y,d=Math.hypot(dx,dy);if(d>sp*dt){P2.tx=P2.x+dx/d*sp*dt/.6;P2.ty=P2.y+dy/d*sp*dt/.6}};
  const goal=k=>{sc[k]++;glow=60;gk=k;sh.hit(9);A.buzz(80);fx.add(Q.x,k?H-8:8,40,[k?PAL.b:PAL.r,PAL.s,'#fff'],{v:7,up:k?3:-3});if(sc[k]>=TO){st='end';if(mode==='cpu'&&k===0)store.set('hkwins',store.get('hkwins',0)+1);ui();settle(mode,k+1,{win:`¡Ganas ${sc[0]} a ${sc[1]}!`})}else{sfx.good();serve(k)}ui()};
  const step=dt=>{fx.step(dt);glow=Math.max(0,glow-dt);if(st!=='play')return;if(mode==='cpu')cpu(dt);const n=2;for(let i=0;i<n;i++){const h=dt/n;movePaddle(P1,false,h);movePaddle(P2,true,h);if(pause>0){pause-=h;continue}
      Q.x+=Q.vx*h;Q.y+=Q.vy*h;Q.vx*=Math.pow(.9955,h);Q.vy*=Math.pow(.9955,h);hit(P1,PAL.r);hit(P2,PAL.b);if(Q.x<QR){Q.x=QR;Q.vx=Math.abs(Q.vx)*.92;sfx.tap()}if(Q.x>W-QR){Q.x=W-QR;Q.vx=-Math.abs(Q.vx)*.92;sfx.tap()}
      const m=Math.abs(Q.x-W/2)<GW/2-QR*.4;if(Q.y<QR&&!m){Q.y=QR;Q.vy=Math.abs(Q.vy)*.92;sfx.tap()}if(Q.y>H-QR&&!m){Q.y=H-QR;Q.vy=-Math.abs(Q.vy)*.92;sfx.tap()}if(Q.y<-QR){goal(0);break}if(Q.y>H+QR){goal(1);break}}
    tr.push([Q.x,Q.y]);if(tr.length>9)tr.shift()};
  const draw=()=>{const c=ctx;sh.on(c,()=>{c.fillStyle='#e9f6ff';c.fillRect(-9,-9,W+18,H+18);c.strokeStyle='#ffffff';c.lineWidth=1.5;for(let i=0;i<7;i++){c.beginPath();c.moveTo(i*60-60,0);c.lineTo(i*60+80,H);c.stroke()}
      if(glow){c.globalAlpha=glow/110;c.fillStyle=gk?PAL.b:PAL.r;c.fillRect(0,0,W,H);c.globalAlpha=1}
      c.lineWidth=5;c.strokeStyle='#ff8a75';c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.stroke();circ(c,W/2,H/2,46);c.fillStyle='#e9f6ff';c.fill();c.stroke();c.strokeStyle='#7fb2ff';c.lineWidth=4;circ(c,W/2,0,74);c.stroke();circ(c,W/2,H,74);c.stroke();c.fillStyle='#7fb2ff30';circ(c,W/2,0,74);c.fill();circ(c,W/2,H,74);c.fill();
      for(const[y,k]of[[-6,1],[H-6,0]]){RR(c,W/2-GW/2,y,GW,12,6);c.fillStyle='#17120a';c.fill()}
      c.font='400 78px Lilita,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#1c2a5e1f';c.fillText(sc[0],W/2,H*.73);c.save();c.translate(W/2,H*.27);if(mode==='2p')c.rotate(Math.PI);c.fillText(sc[1],0,0);c.restore();c.textBaseline='alphabetic';
      tr.forEach((p,i)=>{c.globalAlpha=i/tr.length*.25;circ(c,p[0],p[1],QR*(.5+i/tr.length*.5));c.fillStyle='#1c2a5e';c.fill()});c.globalAlpha=1;
      const pd=(p,f,d)=>{circ(c,p.x,p.y+4,PR);c.fillStyle='#1c2a5e40';c.fill();circ(c,p.x,p.y,PR-2.5);stk(c,f,5);circ(c,p.x,p.y-1.5,PR*.42);stk(c,d,3)};pd(P2,PAL.b,'#3f74dc');pd(P1,PAL.r,'#d63a1c');
      circ(c,Q.x,Q.y+3,QR);c.fillStyle='#1c2a5e45';c.fill();circ(c,Q.x,Q.y,QR-1.5);stk(c,'#17120a',3);circ(c,Q.x,Q.y,QR*.5);c.strokeStyle='#ffffff50';c.lineWidth=2;c.stroke();fx.draw(c)});
    if(st==='end')tag(c,W,H,`${sc[0]} – ${sc[1]}`,'Toca para la revancha');else if(pause>0&&sc[0]+sc[1]===0)tag(c,W,H,'¡A jugar!',mode==='cpu'?'Tú defiendes abajo':'Cada uno en su mitad')};
  const loop=t=>{const dt=last?Math.min(2,(t-last)/16.67):1;last=t;step(dt);draw();raf=requestAnimationFrame(loop)};
  $(el,'[data-seg=mode]').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('hkmode',mode);segOn(el,'mode',mode);reset()});
  reset();raf=requestAnimationFrame(loop);return()=>{cancelAnimationFrame(raf);ro.disconnect()}}};

/* ===== Duelo de reflejos ===== */
G.duel={name:'Duelo de reflejos',d:'Quien toque antes su mitad, gana',p:'2',ac:'rose',cat:'dos',
  help:'Cada jugador se pone en un extremo del móvil. Cuando la pantalla diga «¡YA!», toca tu mitad lo más rápido posible. Si tocas antes de tiempo, el punto es para el otro. Gana quien llegue a 5. La mejor reacción se queda como récord.',
  rec:()=>{const b=store.get('duelbest',0);return b?'Mejor '+b+' ms':''},
  mount(el){
  const TO=5;let st,pts,t0,timer,locked=false;
  el.innerHTML=`<div class="duel" id="du"><div class="half top" data-p="1"><small></small><b id="m1"></b><span id="s1"></span></div><div class="mid"><button class="btn" id="nw">Reiniciar</button></div><div class="half bot" data-p="0"><small></small><b id="m0"></b><span id="s0"></span></div></div>`;
  const du=$(el,'#du'),dots=(a)=>Array.from({length:TO},(_,i)=>`<i class="${i<a?'on':''}"></i>`).join('');
  const set=(cls,m0,m1)=>{du.className='duel '+cls;$(el,'#m0').textContent=m0;$(el,'#m1').textContent=m1==null?m0:m1;$(el,'#s0').innerHTML=dots(pts[0]);$(el,'#s1').innerHTML=dots(pts[1]);const S=du.querySelectorAll('small');S[0].textContent=A.P(2);S[1].textContent=A.P(1)};
  const reset=()=>{clearTimeout(timer);pts=[0,0];st='idle';locked=false;set('idle','Toca para empezar')};
  const arm=()=>{st='wait';locked=false;set('wait','Espera…');timer=setTimeout(()=>{st='go';t0=performance.now();sfx.note(880,.15);set('go','¡YA!')},1400+Math.random()*2800)};
  const point=(k,m0,m1)=>{pts[k]++;locked=true;clearTimeout(timer);
    if(pts[k]>=TO){st='end';set('end '+(k?'w1':'w0'),k===0?'¡Has ganado!':'Otra vez será',k===1?'¡Has ganado!':'Otra vez será');A.duel(k+1);win(`¡Gana ${A.P(k+1)}!`);locked=true;timer=setTimeout(()=>{locked=false},900);return}
    st='res';set('res '+(k?'w1':'w0'),m0,m1);timer=setTimeout(arm,1500)};
  du.addEventListener('pointerdown',e=>{const h=e.target.closest('.half');if(!h)return;e.preventDefault();const p=+h.dataset.p;if(locked&&st!=='go')return;
    if(st==='idle'||st==='end'){if(st==='end')reset();sfx.tap();arm();return}
    if(st==='wait'){sfx.bad();A.buzz(100);point(1-p,p===0?'¡Demasiado pronto!':'Punto para ti',p===1?'¡Demasiado pronto!':'Punto para ti')}
    else if(st==='go'){const ms=Math.round(performance.now()-t0);sfx.good();record('duelbest',ms,true);point(p,p===0?`¡Punto! ${ms} ms`:'Más rápido el otro',p===1?`¡Punto! ${ms} ms`:'Más rápido el otro')}});
  $(el,'#nw').onclick=()=>{sfx.tap();reset()};reset();return()=>clearTimeout(timer)}};
})();
