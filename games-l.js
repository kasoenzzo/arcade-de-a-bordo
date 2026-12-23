/* Séptima tanda (estrategia y a dos): Molino, Hex, Infección, Tres en raya total, Serpientes y escaleras, Cerdo, Tira y afloja, Dibuja y adivina y Palillos */
(()=>{
const A=ARC,{store,shuf,clamp,$,fmt,seg,segOn,MODE,sfx,win,toast,G,vs,settle}=A,lvl=A.lvl;

/* esqueleto de los juegos por turnos: contra la máquina (que siempre lleva la ficha 2) o a dos,
   con nivel, deshacer, partida guardada y salida alterna. Cada juego pone su tablero y sus reglas. */
const duo=(el,o)=>{
  let mode=store.get(o.mk,'cpu'),S,H=[],tm=0,busy=false,sal=1;const sv='sv_'+o.id;
  el.innerHTML=`<div class="head"><div class="stat" id="vs"></div></div>`+seg('mode',MODE,mode)+(o.seg||'')+o.html+(/id="st"/.test(o.html)?'':'<div class="status" id="st" aria-live="polite"></div>')+`<div class="bar tight"><button class="btn" id="un">Deshacer</button>${o.btn||''}<button class="btn pri" id="nw">Nueva partida</button></div>`;
  const lv=lvl(el,o.lk,()=>mode,()=>{});
  const X={get s(){return S},lv,mode:()=>mode,nm:p=>mode==='cpu'?(p===1?'Tú':'La máquina'):A.P(p),
    cpuT:()=>mode==='cpu'&&!S.over&&S.t===2,can:()=>!S.over&&!busy&&!X.cpuT(),
    wait:(f,ms)=>{clearTimeout(tm);busy=true;tm=setTimeout(()=>{busy=false;f()},ms)},
    say:m=>{$(el,'#st').textContent=m},snap:()=>{H.push(JSON.stringify(S));if(H.length>300)H.shift();S.k=(S.k||0)+1},
    ui:m=>{$(el,'#vs').innerHTML=vs(o.score(X),S.t,S.over);$(el,'#un').disabled=!H.length||S.over;store.set(sv,S.over||!S.k?null:{S,mode});if(m!=null)X.say(m)},
    turn:(p,m)=>{S.t=p;o.draw(X);X.ui(X.cpuT()?'La máquina piensa…':m||(o.msg?o.msg(X):A.tt(X.nm(p))));if(X.cpuT())X.wait(()=>{if(X.cpuT())o.cpu(X)},o.ms||420)},
    end:(w,m,t)=>{S.over=true;S.gana=w;o.draw(X);X.ui(m);if(mode==='cpu'&&w===1)store.set(o.wk,store.get(o.wk,0)+1);if(w&&o.ses)o.ses[w-1]++;sal=w?3-w:3-sal;settle(mode,w,{win:t,tie:m});if(o.ses)X.ui()},
    start:()=>{clearTimeout(tm);busy=false;H=[];S=o.init(sal);S.t=sal;S.k=0;S.over=false;o.clear&&o.clear();X.turn(sal,A.tt(X.nm(sal),1)+(o.tip?o.tip(X):''))},
    go:()=>{const v=store.get(sv,null);if(v&&v.S&&v.mode===mode&&(!o.ok||o.ok(v.S))){S=v.S;X.turn(S.t)}else X.start()},
    off:()=>clearTimeout(tm)};
  $(el,'#nw').onclick=()=>{sfx.move();X.start()};
  $(el,'#un').onclick=()=>{if(S.over||!H.length)return;clearTimeout(tm);busy=false;S=JSON.parse(H.pop());o.clear&&o.clear();sfx.tap();X.turn(S.t)};
  $(el,'[data-seg=mode]').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.v===mode)return;mode=b.dataset.v;store.set(o.mk,mode);segOn(el,'mode',mode);if(o.ses)o.ses.fill(0);sal=1;X.start()});
  return X};
const wins=k=>()=>{const n=store.get(k,0);return n?n+(n===1?' ganada':' ganadas'):''};

/* ===== Molino ===== */
G.mill={name:'Molino',d:'Forma filas de tres para quitar fichas al rival',p:'1–2',ac:'sun',cat:'estrategia',
  help:'Primero cada uno coloca sus nueve fichas por turnos; después se mueven a un punto vecino libre (toca la ficha y el destino, o arrástrala). Cada vez que formas un molino, tres fichas tuyas en línea, quitas una ficha rival que no esté en un molino. Con solo tres fichas puedes saltar a cualquier punto. Pierde quien se queda con dos fichas o sin movimientos; treinta jugadas por bando sin molinos son tablas.',
  rec:wins('millwins'),
  mount(el){
  const P=[];[[0,6],[1,5],[2,4]].forEach(([a,b])=>[[a,a],[3,a],[b,a],[b,3],[b,b],[3,b],[a,b],[a,3]].forEach(p=>P.push(p)));
  const ADJ=P.map((_,i)=>{const r=i>>3,k=i&7,o=[r*8+(k+1)%8,r*8+(k+7)%8];if(k&1){if(r>0)o.push(i-8);if(r<2)o.push(i+8)}return o});
  const ML=[];for(let r=0;r<3;r++)for(const k of[0,2,4,6])ML.push([r*8+k,r*8+k+1,r*8+(k+2)%8]);for(const k of[1,3,5,7])ML.push([k,8+k,16+k]);
  let sel=-1;
  const mills=(b,i)=>ML.filter(m=>m.includes(i)&&m.every(x=>b[x]===b[i])),cnt=(b,p)=>b.filter(x=>x===p).length;
  const dest=(S,i)=>cnt(S.b,S.b[i])===3&&!S.h[S.b[i]]?S.b.map((v,j)=>v?-1:j).filter(j=>j>=0):ADJ[i].filter(j=>!S.b[j]);
  const quita=(b,p)=>{const o=b.map((v,i)=>v===p?i:-1).filter(i=>i>=0),f=o.filter(i=>!mills(b,i).length);return f.length?f:o};
  const at=i=>$(el,`#mb [data-i="${i}"]`);
  const X=duo(el,{id:'mill',mk:'millmode',lk:'milllv',wk:'millwins',ms:520,clear:()=>{sel=-1},msg:()=>pide(),tip:()=>': coloca una ficha',
    html:`<div class="shell mlw"><div class="mlt" id="t2"></div><div class="mlb" id="mb"><svg viewBox="-.7 -.7 7.4 7.4" aria-hidden="true"><path d="M0 0H6V6H0zM1 1H5V5H1zM2 2H4V4H2zM3 0V2M3 4V6M0 3H2M4 3H6"/><g id="ml"></g></svg><div id="mp"></div></div><div class="mlt" id="t1"></div></div>`,
    init:()=>({b:Array(24).fill(0),h:[0,9,9],q:0,rem:0,l:[]}),
    score:({s,nm})=>[1,2].map(p=>[nm(p),cnt(s.b,p)+s.h[p],p===1?'#fffdf7':'#2b2622']),
    draw:({s:S,can})=>{const me=can(),tg=me&&sel>=0?dest(S,sel):[],rm=me&&S.rem?quita(S.b,3-S.t):[],put=me&&!S.rem&&S.h[S.t]>0;
      $(el,'#mp').innerHTML=P.map(([x,y],i)=>{const v=S.b[i];return `<button data-i="${i}" style="left:${(x+.7)/7.4*100}%;top:${(y+.7)/7.4*100}%" class="${tg.includes(i)?'tg':''}${rm.includes(i)?' rm':''}${i===sel?' sl':''}${S.l.includes(i)?' lt':''}${put&&!v?' lib':''}" aria-label="Punto ${i+1}${v?', ficha '+(v===1?'clara':'oscura'):''}">${v?`<i class="mp m${v}"></i>`:''}</button>`}).join('');
      $(el,'#ml').innerHTML=S.ml?S.ml.map(m=>`<path class="mll" d="M${P[m[0]]}L${P[m[2]]}"/>`).join(''):'';
      for(const p of[1,2])$(el,'#t'+p).innerHTML=`<span>${`<i class="mp m${p}"></i>`.repeat(S.h[p])}</span><span class="mlx">${`<i class="mp m${3-p}"></i>`.repeat(9-S.h[3-p]-cnt(S.b,3-p))}</span>`},
    cpu:({s:S,lv})=>{const m=ARCAI.mill(S.b,S.h,lv());if(!m){next();return}act(m[0],m[1],m[2])}});
  const pide=()=>{const S=X.s;if(S.rem)return`¡Molino! ${X.nm(S.t)==='Tú'?'Toca':X.nm(S.t)+': toca'} la ficha rival que quieres quitar`;return X.nm(S.t)==='Tú'?(S.h[1]?'Te toca: coloca una ficha':cnt(S.b,1)===3?'Te toca: con tres fichas saltas a cualquier punto':'Te toca: mueve una ficha'):`${X.nm(S.t)}: ${S.h[S.t]?'coloca':'mueve'} una ficha`};
  const act=(f,t,r)=>{const S=X.s,p=S.t;if(f>=0)S.b[f]=0;else S.h[p]--;S.b[t]=p;S.l=[f,t];S.q++;sel=-1;const m=mills(S.b,t);S.ml=m.length?m:null;m.length?sfx.good():sfx.move();A.buzz(8);
    if(!m.length){next()}else{S.q=0;S.rem=1;X.turn(p);if(r!=null){X.say('La máquina hace molino');X.wait(()=>saca(r),850)}}
    A.glide(at(t).firstElementChild,f>=0?at(f):$(el,`#t${p} span`),f>=0?210:240)};
  const saca=i=>{const S=X.s,p=S.b[i];S.b[i]=0;S.rem=0;S.ml=null;sfx.pop();A.buzz(15);next();const g=document.createElement('i');g.className=`mp m${p} gone`;at(i).appendChild(g);g.onanimationend=()=>g.remove()};
  const next=()=>{const S=X.s,p=S.t,o=3-p;if(!S.h[o]&&(cnt(S.b,o)<3||!S.b.some((v,i)=>v===o&&dest(S,i).length))){const few=cnt(S.b,o)<3;X.end(p,few?`${A.vb(X.nm(o),'se queda','te quedas')} con dos fichas`:`${A.vb(X.nm(o),'no puede','no puedes')} mover`);return}
    if(!S.h[1]&&!S.h[2]&&S.q>=60){X.end(0,'Tablas: treinta jugadas sin molinos');return}X.turn(o)};
  $(el,'#mb').onclick=e=>{const g=e.target.closest('[data-i]');if(!g||!X.can())return;const S=X.s,i=+g.dataset.i,v=S.b[i];
    if(S.rem){if(!quita(S.b,3-S.t).includes(i)){sfx.bad();if(v===3-S.t)toast('Esa ficha está en un molino: elige otra');return}saca(i);return}
    if(S.h[S.t]>0){if(v){sfx.bad();return}X.snap();act(-1,i);return}
    if(v===S.t){if(!dest(S,i).length){sfx.bad();toast('Esa ficha no tiene hueco al lado');return}sel=sel===i?-1:i;sfx.tap();X.turn(S.t);return}
    if(sel>=0&&dest(S,sel).includes(i)){X.snap();act(sel,i)}else if(v)sfx.bad()};
  const off=A.drag($(el,'#mb'),{sel:'.mp',grab:p=>{const i=+p.parentNode.dataset.i,S=X.s;return!X.can()||S.rem||S.h[S.t]>0||S.b[i]!==S.t||!dest(S,i).length?null:[p]},drop:(p,t)=>{const z=t.closest('button[data-i]'),i=+p.parentNode.dataset.i;if(!z||!dest(X.s,i).includes(+z.dataset.i))return false;X.snap();act(i,+z.dataset.i);return true}});
  X.go();return()=>{X.off();off()}}};

/* ===== Hex ===== */
G.hex={name:'Hex',d:'Une tus dos lados del tablero antes que el rival',p:'1–2',ac:'red',cat:'estrategia',
  help:'Cada jugador tiene dos lados opuestos de su color y tiene que unirlos con una cadena de fichas. Por turnos se coloca una ficha en cualquier hexágono libre: apoya el dedo, ajusta y suelta. No puede haber empate. Como empezar da ventaja, quien juega segundo puede quedarse con la primera ficha del rival en vez de poner la suya.',
  rec:wins('hexwins'),
  mount(el){
  let N=+store.get('hexsz','9'),pv=-1,cam=null;const KC=['','#ff5b3a','#2f7fe0'],SES=[0,0];
  /* el rombo se dibuja de pie o tumbado, como salgan más grandes las casillas */let tum=false;
  const X0=(r,c)=>tum?c+r*.5:(c-r)*.5,Y0=(r,c)=>tum?r*.866:(c+r)*.866,HP=[0,1,2,3,4,5].map(k=>{const a=Math.PI/180*(60*k-30);return`${(Math.cos(a)*.555).toFixed(3)},${(Math.sin(a)*.555).toFixed(3)}`}).join(' ');
  const nb=i=>{const n=X.s.n,r=i/n|0,c=i%n;return[[r-1,c],[r-1,c+1],[r,c-1],[r,c+1],[r+1,c-1],[r+1,c]].filter(([a,d])=>a>=0&&a<n&&d>=0&&d<n).map(([a,d])=>a*n+d)};
  /* cadena que une los dos lados de un jugador, o null */
  const une=(b,p,n)=>{const from=new Map(),Q=[];for(let k=0;k<n;k++){const i=p===1?k:k*n;if(b[i]===p){from.set(i,-1);Q.push(i)}}while(Q.length){const i=Q.shift();if(p===1?i>=n*(n-1):i%n===n-1){const L=[];for(let j=i;j>=0;j=from.get(j))L.push(j);return L}for(const j of nb(i))if(b[j]===p&&!from.has(j)){from.set(j,i);Q.push(j)}}return null};
  const cambio=()=>{const S=X.s;return!S.over&&!S.sw&&S.b.filter(Boolean).length===1&&!X.cpuT()};
  const X=duo(el,{id:'hex',mk:'hexmode',lk:'hexlv',wk:'hexwins',ses:SES,clear:()=>{cam=null;pv=-1},msg:({s,nm})=>A.tt(nm(s.t))+(cambio()?': pon ficha o quédate la del rival':''),
    html:`<div class="shell pap hxw"><svg class="hxs" id="hb" aria-label="Tablero de Hex"></svg></div>`,btn:'<button class="btn act" id="sw" hidden>Quedármela</button><button class="btn" id="sz"></button>',
    init:()=>({b:Array(N*N).fill(0),n:N,last:-1,sw:0}),
    score:({nm})=>[1,2].map(p=>[nm(p),SES[p-1],KC[p]]),
    draw:({s:S})=>{const M=S.n-1,B=$(el,'#hb'),aw=B.clientWidth||330,ah=parseFloat(getComputedStyle(B).maxHeight)||400,T=[M+2.3,M*1.732+2],U=[M*1.5+2.7,M*.866+2.4];tum=Math.min(aw/U[0],ah/U[1])>Math.min(aw/T[0],ah/T[1]);const[w,h]=tum?U:T;B.setAttribute('viewBox',tum?`-1.350 -1.200 ${w} ${h}`:`${-w/2} -1 ${w} ${h}`);B.style.aspectRatio=`${w}/${h}`;
      /* lados de cada jugador, separados del borde */const ed=(r0,c0,r1,c1,[ox,oy])=>`M${X0(r0,c0)+ox} ${Y0(r0,c0)+oy}L${X0(r1,c1)+ox} ${Y0(r1,c1)+oy}`,a=tum?[0,-.86]:[.74,-.42],b=tum?[-.74,.43]:[-.74,-.42],op=v=>v.map(x=>-x);
      let g=`<path class="hxe" stroke="${KC[1]}" d="${ed(0,0,0,M,a)}${ed(M,0,M,M,op(a))}"/><path class="hxe" stroke="${KC[2]}" d="${ed(0,0,M,0,b)}${ed(0,M,M,M,op(b))}"/>`;
      for(let i=0;i<S.b.length;i++){const v=S.b[i];g+=`<g transform="translate(${X0(i/S.n|0,i%S.n).toFixed(2)} ${Y0(i/S.n|0,i%S.n).toFixed(2)})"><polygon points="${HP}" class="h${v}${i===pv?' pv':''}" ${i===pv?`style="fill:${KC[S.t]}"`:''}/>${v?`<circle class="hxc h${v}${i===S.last?' lt':''}" r=".34"/>`:''}</g>`}
      if(cam){const pt=cam.map(i=>`${X0(i/S.n|0,i%S.n)} ${Y0(i/S.n|0,i%S.n)}`).join('L');g+=`<path class="hxp" pathLength="1" d="M${pt}"/>`}
      B.innerHTML=g;const q=cambio();$(el,'#sw').hidden=!q;$(el,'#sz').hidden=q;$(el,'#sz').textContent=`${S.n} × ${S.n}`},
    cpu:({s:S,lv})=>{const n=S.n,m=(n-1)/2,i=S.b.findIndex(Boolean),l=lv();
      if(i<0){/* sale con una casilla ni fuerte ni floja, porque se la pueden quitar */const L=S.b.map((_,k)=>k).filter(k=>{const d=Math.hypot((k/n|0)-m,k%n-m);return l===1||d>n*.36&&d<n*.5});put(L[Math.random()*L.length|0]);return}
      if(l>1&&!S.sw&&S.b.filter(Boolean).length===1&&Math.hypot((i/n|0)-m,i%n-m)<n*.3){swap();toast('La máquina se queda con tu primera ficha');return}put(ARCAI.hex(S.b,l))}});
  const put=i=>{const S=X.s,p=S.t;S.b[i]=p;S.last=i;pv=-1;sfx.pop();A.buzz(8);cam=une(S.b,p,S.n);if(cam){X.end(p,`¡${A.vb(X.nm(p),'une sus lados','unes tus lados')}!`);return}
    X.turn(3-p)};
  /* regla del cambio: la primera ficha pasa a ser del segundo, reflejada sobre su lado */
  const swap=()=>{const S=X.s,n=S.n,i=S.b.findIndex(Boolean),p=S.t,j=(i%n)*n+(i/n|0);S.b[i]=0;S.b[j]=p;S.last=j;S.sw=1;sfx.good();X.turn(3-p)};
  $(el,'#sw').onclick=()=>{if(cambio()&&X.can()){X.snap();swap()}};
  const near=e=>{const S=X.s,B=$(el,'#hb'),m=B.getScreenCTM(),x=(e.clientX-m.e)/m.a,y=(e.clientY-m.f)/m.d;let b=-1,bd=.62;for(let i=0;i<S.b.length;i++){const d=Math.hypot(X0(i/S.n|0,i%S.n)-x,Y0(i/S.n|0,i%S.n)-y);if(d<bd){bd=d;b=i}}return b>=0&&!S.b[b]?b:-1};
  const hb=$(el,'#hb');let dn=false;const mira=e=>{const i=near(e);if(i!==pv){pv=i;if(i>=0)sfx.tick();X.s&&redraw()}},redraw=()=>{hb.querySelectorAll('polygon').forEach((g,i)=>{g.classList.toggle('pv',i===pv);g.style.fill=i===pv?KC[X.s.t]:''})};
  hb.addEventListener('pointerdown',e=>{if(!X.can())return;dn=true;try{hb.setPointerCapture(e.pointerId)}catch(_){}mira(e)});hb.addEventListener('pointermove',e=>{if(dn)mira(e)});
  hb.addEventListener('pointerup',e=>{if(!dn)return;dn=false;const i=pv;pv=-1;if(i>=0&&X.can()){X.snap();put(i)}else redraw()});hb.addEventListener('pointercancel',()=>{dn=false;pv=-1;redraw()});
  $(el,'#sz').onclick=()=>{if(X.s.k&&!X.s.over){toast('Empieza otra partida para cambiar el tamaño');return}N=N===7?9:N===9?11:7;store.set('hexsz',String(N));sfx.tap();X.start()};
  X.go();N=X.s.n;return X.off}};

/* ===== Infección ===== */
G.ataxx={name:'Infección',d:'Clónate o salta y contagia las fichas vecinas',p:'1–2',ac:'jade',cat:'estrategia',
  help:'Toca uno de tus gérmenes y luego una casilla libre. A una casilla de distancia se clona y se queda en los dos sitios; a dos casillas, salta y deja la suya vacía. Al llegar, todos los rivales que toca pasan a ser tuyos. Quien no puede mover cede el resto del tablero. Gana quien tenga más al final. Los muros cambian en cada partida.',
  rec:wins('axwins'),
  mount(el){
  const N=7,MU=[[],[17,31],[17,23,25,31],[16,18,30,32],[3,21,27,45,24],[10,22,26,38],[9,11,37,39]],KC=['','#17a884','#8a63e6'];let sel=-1,fx=null;
  const BL='<path d="M20 4.500c5.500 0 6.500 2.600 9.600 4.300 3.300 1.800 5.900 4.700 5.900 9.700 0 4-1.500 5.700-1.900 9.100-.6 5-5.500 8.400-13.600 8.400S7 32.600 6.400 27.600c-.4-3.400-1.900-5.100-1.900-9.100 0-5 2.600-7.900 5.900-9.700 3.100-1.700 4.100-4.300 9.600-4.300z"/>',PI='<path d="M20 3l3.300 4.600 5.300-2.100.7 5.600 5.700.5-2.200 5.200 4.200 3.700-4.700 3.100 1.600 5.500-5.600.300-1.500 5.500-4.900-2.700L20 36.500l-1.900-4.300-4.900 2.700-1.500-5.500-5.600-.3 1.600-5.500L3 20.500l4.200-3.700L5 11.600l5.700-.5.700-5.600 5.300 2.100z"/>';
  const germ=v=>`<svg class="ge g${v}" viewBox="0 0 40 40" aria-hidden="true"><g fill="${KC[v]}" stroke="#fff" stroke-width="2.600" stroke-linejoin="round">${v===1?BL:PI}</g><g fill="#fff"><circle cx="14.500" cy="18" r="4.300"/><circle cx="25.500" cy="18" r="4.300"/></g><g fill="#17120a"><circle cx="15.200" cy="18.600" r="2"/><circle cx="24.800" cy="18.600" r="2"/></g><path d="${v===1?'M15.500 26q4.500 3.600 9 0':'M15.500 27.800q4.500-3.600 9 0'}" fill="none" stroke="#17120a" stroke-width="1.900" stroke-linecap="round"/></svg>`;
  const zona=(i,d)=>{const r=i/N|0,c=i%N,o=[];for(let y=-d;y<=d;y++)for(let x=-d;x<=d;x++)if((y||x)&&r+y>=0&&r+y<N&&c+x>=0&&c+x<N)o.push([(r+y)*N+c+x,Math.max(Math.abs(y),Math.abs(x))]);return o};
  const mvs=(b,i)=>zona(i,2).filter(([j])=>!b[j]),puede=(b,p)=>b.some((v,i)=>v===p&&mvs(b,i).length),cnt=(b,p)=>b.filter(v=>v===p).length;
  const X=duo(el,{id:'ax',mk:'axmode',lk:'ataxxlv',wk:'axwins',ms:560,clear:()=>{sel=-1;fx=null},
    html:`<div class="shell axw"><div class="axr" id="ar"></div><div class="axb" id="ab"></div></div>`,
    init:()=>{const b=Array(49).fill(0),l=store.get('axmap',-1);let m;do m=Math.random()*MU.length|0;while(m===l);store.set('axmap',m);MU[m].forEach(i=>b[i]=-1);b[0]=b[48]=1;b[6]=b[42]=2;return{b}},
    score:({s,nm})=>[1,2].map(p=>[nm(p),cnt(s.b,p),KC[p]]),
    draw:({s:S,can})=>{const me=can(),tg=new Map(me&&sel>=0?mvs(S.b,sel):[]),a=cnt(S.b,1),c=cnt(S.b,2);$(el,'#ar').innerHTML=`<i style="width:${a/(a+c)*100}%"></i>`;
      $(el,'#ab').innerHTML=S.b.map((v,i)=>{const t=tg.get(i),q=fx&&fx.inf.indexOf(i);return `<button data-i="${i}" class="${v<0?'mur':''}${i===sel?' sl':''}${t?t===1?' cl':' jp':''}${me&&v===S.t&&sel<0&&mvs(S.b,i).length?' can':''}${fx&&q>=0?' inf':''}" ${fx&&q>=0?`style="--d:${q*45}ms"`:''} ${v<0?'disabled':''} aria-label="Casilla ${i+1}${v>0?', '+(v===1?'verde':'morado'):''}">${v>0?germ(v):''}</button>`}).join('');fx=null},
    cpu:({s:S,lv})=>{const m=ARCAI.ataxx(S.b,lv());if(m)jug(m[0],m[1]);else sigue()}});
  const at=i=>$(el,`#ab [data-i="${i}"]`);
  const jug=(f,t)=>{const S=X.s,p=S.t,cl=zona(f,1).some(([j])=>j===t),inf=zona(t,1).map(z=>z[0]).filter(j=>S.b[j]===3-p);if(!cl)S.b[f]=0;S.b[t]=p;inf.forEach(j=>S.b[j]=p);sel=-1;fx={inf};sfx.pop();A.buzz(8);inf.forEach((_,k)=>setTimeout(()=>sfx.note(300+k*50,.06),90+k*45));
    sigue();A.glide(at(t).firstElementChild,at(f),190)};
  /* pasa el turno; si el rival no puede mover, el resto del tablero es para quien sí puede */
  const sigue=()=>{const S=X.s,p=S.t,o=3-p,b=S.b;if(!cnt(b,o)||!b.includes(0)){fin();return}if(puede(b,o)){X.turn(o);return}if(!puede(b,p)){fin();return}
    const f=fx;X.turn(p,' ');X.say(`${A.vb(X.nm(o),'no puede','no puedes')} mover: el resto es ${X.nm(p)==='Tú'?'tuyo':'para '+A.low(X.nm(p))}`);const L=shuf(b.map((v,i)=>v?-1:i).filter(i=>i>=0));fx=f;
    const llena=()=>{const i=L.pop();if(i==null){fin();return}b[i]=p;fx={inf:[i]};X.wait(llena,70);sel=-1;const u=at(i);u.innerHTML=germ(p);u.classList.add('inf');sfx.tick();X.ui()};X.wait(llena,1000)};
  const fin=()=>{const a=cnt(X.s.b,1),c=cnt(X.s.b,2),w=a>c?1:c>a?2:0;X.end(w,w?`${A.gn(X.nm(w))}: ${Math.max(a,c)} a ${Math.min(a,c)}`:'Empate',`¡Ganas ${a} a ${c}!`)};
  $(el,'#ab').onclick=e=>{const x=e.target.closest('button');if(!x||!X.can())return;const S=X.s,i=+x.dataset.i;
    if(S.b[i]===S.t){if(!mvs(S.b,i).length){sfx.bad();return}sel=sel===i?-1:i;sfx.tap();X.turn(S.t,sel<0?null:'Al lado se clona; a dos casillas, salta');return}
    if(sel>=0&&mvs(S.b,sel).some(([j])=>j===i)){const f=sel;X.snap();jug(f,i);return}if(sel>=0){sel=-1;X.turn(S.t)}};
  const off=A.drag($(el,'#ab'),{sel:'.ge',grab:g=>{const i=+g.parentNode.dataset.i,S=X.s;if(!X.can()||S.b[i]!==S.t||!mvs(S.b,i).length)return null;return[g]},drop:(g,t)=>{const z=t.closest('button[data-i]'),i=+g.parentNode.dataset.i;if(!z||!mvs(X.s.b,i).some(([j])=>j===+z.dataset.i))return false;X.snap();jug(i,+z.dataset.i);return true}});
  X.go();return()=>{X.off();off()}}};

/* ===== Tres en raya total ===== */
G.uttt={name:'Tres en raya total',d:'Nueve tableros en uno: tu jugada decide dónde juega el rival',p:'1–2',ac:'lilac',cat:'estrategia',
  help:'Hay nueve tres en raya pequeños. La casilla en la que juegas indica en qué tablero pequeño tendrá que jugar el rival: si marcas arriba a la derecha, le toca en el de arriba a la derecha. Si ese tablero ya está decidido, puede jugar en cualquiera. Gana quien consiga tres tableros pequeños en línea; si no hay línea, es empate.',
  rec:wins('utwins'),
  mount(el){
  const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],KC=['','#e2401d','#2f6fdb'];let nu=-1,nb=-1;
  const line=a=>{for(const[x,y,z]of L)if(a[x]&&a[x]!==3&&a[x]===a[y]&&a[x]===a[z])return a[x];return a.every(Boolean)?3:0};
  const legal=s=>{const o=[];for(let B=0;B<9;B++){if(s.w[B]||(s.f>=0&&s.f!==B))continue;for(let k=0;k<9;k++)if(!s.c[B*9+k])o.push(B*9+k)}return o};
  const MK=['','<svg viewBox="0 0 100 100"><path d="M22 24L78 76M78 24L22 76"/></svg>','<svg viewBox="0 0 100 100"><path d="M50 20a30 30 0 1 0 .1 0"/></svg>'],DO=['arriba a la izquierda','arriba en el centro','arriba a la derecha','a la izquierda','del centro','a la derecha','abajo a la izquierda','abajo en el centro','abajo a la derecha'];
  const X=duo(el,{id:'ut',mk:'utmode',lk:'utttlv',wk:'utwins',clear:()=>{nu=nb=-1},msg:({s,nm})=>`${A.tt(nm(s.t))}: ${s.f>=0?'tablero '+DO[s.f]:'elige tablero'}`,
    html:`<div class="shell pap utw"><div class="utb" id="ub"></div></div>`,
    init:()=>({c:Array(81).fill(0),w:Array(9).fill(0),f:-1,W:0,last:-1}),
    score:({s,nm})=>[1,2].map(p=>[nm(p),s.w.filter(x=>x===p).length,KC[p]]),
    draw:({s:S,can})=>{const lg=new Set(S.over?[]:legal(S)),me=can(),ln=S.W&&S.W<3?L.find(l=>l.every(i=>S.w[i]===S.W)):null;
      $(el,'#ub').innerHTML=Array.from({length:9},(_,B)=>{const w=S.w[B],ac=!S.over&&!w&&(S.f<0||S.f===B);return `<div class="uts${w?' w'+w:''}${ac?' act':''}${ln&&ln.includes(B)?' ln':''}${B===nb?' nu':''}">${Array.from({length:9},(_,k)=>{const i=B*9+k,v=S.c[i];return `<button data-i="${i}" class="m${v}${i===S.last?' lt':''}${i===nu?' nu':''}" ${me&&lg.has(i)?'':'data-no'} aria-label="Tablero ${B+1}, casilla ${k+1}${v?v===1?', X':', O':''}">${MK[v]}</button>`}).join('')}${w&&w<3?`<b class="m${w}">${MK[w]}</b>`:''}</div>`}).join('');nu=nb=-1},
    cpu:({s:S,lv})=>pon(ARCAI.uttt(S,lv()))});
  const pon=i=>{const S=X.s,p=S.t,B=i/9|0;S.c[i]=p;S.last=i;nu=i;S.w[B]=line(S.c.slice(B*9,B*9+9));if(S.w[B]){nb=B;S.w[B]<3&&sfx.good()}else sfx.tap();A.buzz(8);S.f=S.w[i%9]?-1:i%9;S.W=line(S.w);
    if(S.W){X.end(S.W===3?0:S.W,S.W===3?'Empate: nadie hace línea':`¡${A.gn(X.nm(S.W))}!`,'¡Tres tableros en línea!');return}
    X.turn(3-p)};
  $(el,'#ub').onclick=e=>{const x=e.target.closest('button');if(!x||!X.can())return;const i=+x.dataset.i;if(!legal(X.s).includes(i)){sfx.bad();if(!X.s.c[i]&&X.s.f>=0)toast('Juega en el tablero marcado');return}X.snap();pon(i)};
  X.go();return X.off}};

/* ===== Serpientes y escaleras ===== */
G.snl={name:'Serpientes y escaleras',d:'Sube por las escaleras y cuidado con las serpientes',p:'1–4',ac:'jade',cat:'dos',
  help:'Tira el dado y avanza. Si caes al pie de una escalera, subes; si caes en la cabeza de una serpiente, bajas hasta su cola. Con un seis vuelves a tirar. Para ganar hay que llegar justo a la casilla 100: si te pasas, retrocedes lo que sobra. Hay tres tableros que se van turnando.',
  rec:wins('snlwins'),
  mount(el){
  const BD=[[{3:18,71:91,2:22,23:57,34:74,29:72,10:70},{27:14,28:8,95:76,88:53,46:17,83:39,81:21}],[{55:66,71:92,47:67,31:70,2:42,43:98,21:81},{26:15,85:65,37:16,97:64,38:3,53:8,69:9}],[{48:53,11:31,61:81,63:98,5:45,27:76,37:97},{60:41,94:73,24:4,32:9,33:8,91:49,79:19}]],SK=['#17a884','#8a63e6','#ff7a1f','#e2447c','#2f7fe0'],PC=A.PC;
  let np=store.get('snlnp','cpu'),bd=0,pos,turn,over,busy,v=1,timer=0,up,dn,way;
  el.innerHTML=seg('np',[['cpu','Máquina'],['2','2 pers.'],['3','3 pers.'],['4','4 pers.']],np)+`<div class="head"><div class="stat" id="vs"></div></div><div class="shell pap snw"><div class="snb" id="sb"></div></div><div class="ocd"><button class="die" id="dc" aria-label="Tirar el dado"></button><div class="status" id="st" aria-live="polite"></div></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const sb=$(el,'#sb'),dc=$(el,'#dc'),N=()=>np==='cpu'?2:+np,isCpu=i=>np==='cpu'&&i===1,me=i=>np==='cpu'&&i===0,name=i=>np==='cpu'?(i?'La máquina':'Tú'):A.P(i+1),say=(i,a,b)=>me(i)?a:name(i)+' '+b;
  /* centro de la casilla en un tablero de 100 × 100 */
  const xy=n=>{const r=(n-1)/10|0,c=(n-1)%10;return[(r%2?9-c:c)*10+5,(9-r)*10+5]};
  /* recorrido de una serpiente: de la cabeza a la cola haciendo eses */
  const eses=(a,b,k)=>{const[x1,y1]=xy(a),[x2,y2]=xy(b),dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,w=Math.max(2,Math.round(L/13)),m=Math.max(14,Math.round(L/2.2)),s=k%2?1:-1;return Array.from({length:m+1},(_,i)=>{const t=i/m,o=Math.sin(t*Math.PI*w)*2.7*Math.min(1,t*5,(1-t)*5)*s;return[x1+dx*t+nx*o,y1+dy*t+ny*o]})};
  const pinta=()=>{let g='';
    for(const a in up){const[x1,y1]=xy(+a),[x2,y2]=xy(up[a]),dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy*1.75,ny=ux*1.75,e=1.6,R=`M${x1+nx-ux*e} ${y1+ny-uy*e}L${x2+nx+ux*e} ${y2+ny+uy*e}M${x1-nx-ux*e} ${y1-ny-uy*e}L${x2-nx+ux*e} ${y2-ny+uy*e}`,q=Math.max(2,Math.round(L/4.2)),E=Array.from({length:q},(_,i)=>{const t=(i+.5)/q,x=x1+dx*t,y=y1+dy*t;return`M${x+nx} ${y+ny}L${x-nx} ${y-ny}`}).join('');
      g+=`<g class="lad"><path d="${R}${E}" class="o"/><path d="${E}" class="e"/><path d="${R}" class="r"/></g>`}
    Object.keys(dn).forEach((a,k)=>{const P=way[a]=eses(+a,dn[a],k),m=P.length-1,W=i=>2.05*(1-.82*Math.pow(i/m,1.6))+.12,I=[],D=[];P.forEach(([x,y],i)=>{const[p,q]=[P[Math.max(0,i-1)],P[Math.min(m,i+1)]],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,w=W(i);I.push(`${(x-dy/l*w).toFixed(2)} ${(y+dx/l*w).toFixed(2)}`);D.unshift(`${(x+dy/l*w).toFixed(2)} ${(y-dx/l*w).toFixed(2)}`)});
      const c=SK[k%SK.length],an=Math.atan2(P[0][1]-P[2][1],P[0][0]-P[2][0])*180/Math.PI,cuerpo=`M${I.join('L')}L${D.join('L')}Z`;
      g+=`<g class="sie"><path d="${cuerpo}" class="o"/><path d="${cuerpo}" fill="${c}"/>${P.map(([x,y],i)=>i>2&&i<m-2&&i%3===0?`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(W(i)*.48).toFixed(2)}" fill="#fff" opacity=".55"/>`:'').join('')}<g transform="translate(${P[0]}) rotate(${an.toFixed(1)})"><path d="M2.800 0h2.900m0 0l1.200-.9m-1.200.9l1.200.9" fill="none" stroke="#e2243c" stroke-width=".62" stroke-linecap="round"/><ellipse rx="3.500" ry="2.900" fill="${c}" stroke="#fff" stroke-width="1"/><circle cx=".9" cy="-1.350" r="1.050" fill="#fff"/><circle cx=".9" cy="1.350" r="1.050" fill="#fff"/><circle cx="1.250" cy="-1.350" r=".52" fill="#17120a"/><circle cx="1.250" cy="1.350" r=".52" fill="#17120a"/></g></g>`});
    sb.innerHTML=Array.from({length:100},(_,i)=>{const n=i+1,r=i/10|0,c=r%2?9-i%10:i%10;return `<i style="grid-area:${10-r}/${c+1}" class="${n===100?'fin':n===1?'ini':(r+c)%2?'b':''}">${n===100?'':n}</i>`}).join('')+`<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(${xy(100)})"><path d="M-2.600 4V-3.800M-2.600-3.600H3.400L1.800-1.300 3.400 1H-2.600" fill="#ff5b3a" stroke="#17120a" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/></g>${g}</svg>`};
  const T=([x,y])=>`${(x-5)*10}% ${(y-5)*10}%`,sal=i=>[5+i*8,107.5],pt=(i,p)=>p?xy(p):sal(i),tk=i=>sb.querySelector(`[data-t="${i}"]`);
  const place=(i,ms)=>{const e=tk(i);e.style.transitionDuration=(ms||0)+'ms';e.style.translate=T(pt(i,pos[i]))};
  /* baja por la serpiente siguiendo su cuerpo, o sube por la escalera */
  const viaje=(i,a,b,ms)=>{const e=tk(i);pos[i]=b;place(i,0);if(!A.calm()){const P=way[a]?way[a].filter((_,k)=>!(k%2)).concat([xy(b)]):[xy(a),xy(b)];e.animate(P.map(q=>({translate:T(q)})),{duration:ms,easing:way[a]?'ease-in':'ease-in-out'})}};
  const junta=()=>pos.forEach((p,i)=>{const s=pos.map((q,j)=>q===p&&p?j:-1).filter(j=>j>=0),k=s.indexOf(i);tk(i).firstElementChild.style.translate=s.length>1?[['-20%','-8%'],['20%','8%'],['20%','-18%'],['-20%','18%']][k].join(' '):'none'});
  const ui=m=>{$(el,'#vs').innerHTML=vs(pos.map((p,i)=>[name(i),p,PC[i]]),turn+1,over);if(m!=null)$(el,'#st').textContent=m;dc.disabled=over||busy||isCpu(turn);dc.classList.toggle('call',!dc.disabled);dc.style.setProperty('--pc',PC[turn])};
  const reset=()=>{clearTimeout(timer);bd=(store.get('snlbd',-1)+1)%BD.length;store.set('snlbd',bd);[up,dn]=BD[bd];way={};pinta();pos=Array(N()).fill(0);turn=0;over=false;busy=false;v=1;dc.innerHTML=A.cara(1);pos.forEach((_,i)=>{sb.insertAdjacentHTML('beforeend',`<div class="snt" data-t="${i}">${A.peon(PC[i])}</div>`);place(i,0)});ui(A.tt(name(0),1)+': toca el dado')};
  const next=again=>{if(over)return;busy=false;if(!again)turn=(turn+1)%N();ui(isCpu(turn)?again?'La máquina repite':'Tira la máquina':again?say(turn,'Un seis: vuelves a tirar','saca un seis y repite'):A.tt(name(turn)));if(isCpu(turn))timer=setTimeout(roll,800)};
  const roll=()=>{if(over||busy)return;busy=true;ui();let k=0;const spin=()=>{v=1+Math.random()*6|0;dc.innerHTML=A.cara(v);sfx.tick();dc.classList.toggle('t2',k%2>0);if(++k<8)timer=setTimeout(spin,42+k*8);else{dc.classList.remove('t2');sfx.thump();A.buzz(12);anda()}};spin()};
  const anda=()=>{const i=turn,P=[];let p=pos[i],d=1;for(let s=0;s<v;s++){if(p===100)d=-1;p+=d;P.push(p)}ui(say(i,'Sacas','saca')+' un '+v);tk(i).firstElementChild.style.translate='none';tk(i).classList.add('mv');
    const fin=()=>{tk(i).classList.remove('mv');junta();if(pos[i]===100){over=true;busy=false;ui(say(i,'Llegas','llega')+' a la casilla 100');if(np==='cpu'){if(!i)store.set('snlwins',store.get('snlwins',0)+1);settle('cpu',i+1,{win:'¡Llegas a la 100!'})}else if(np==='2')settle('2p',i+1);else{A.duel(0);win(`¡${A.gn(name(i))}!`)}return}timer=setTimeout(()=>next(v===6),v===6?700:380)};
    const st=()=>{if(P.length){pos[i]=P.shift();place(i,140);sfx.note(340+pos[i]*4,.05);timer=setTimeout(st,155);return}
      const a=pos[i],b=up[a]||dn[a];if(!b){fin();return}const s=!!up[a];ui(s?`¡Escalera! ${say(i,'Subes','sube')} a la ${b}`:`¡Serpiente! ${say(i,'Bajas','baja')} a la ${b}`);A.buzz(s?20:60);const ms=Math.min(1300,420+Math.abs(b-a)*9);timer=setTimeout(()=>{if(s){[0,1,2,3].forEach(k=>timer2(()=>sfx.note(440+k*110,.09),k*ms/5));}else{sfx.whoosh&&sfx.whoosh();sfx.bad()}viaje(i,a,b,ms);timer=setTimeout(fin,ms+80)},420)};timer=setTimeout(st,170)};
  let T2=[];const timer2=(f,ms)=>{T2=T2.slice(-8);T2.push(setTimeout(f,ms))};
  dc.onclick=()=>{if(!isCpu(turn))roll()};A.keyH=e=>{if(e.key===' '&&!isCpu(turn)){e.preventDefault();roll()}};$(el,'#nw').onclick=()=>{sfx.move();reset()};
  $(el,'[data-seg=np]').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.v===np)return;np=b.dataset.v;store.set('snlnp',np);segOn(el,'np',np);reset()};
  reset();return()=>{clearTimeout(timer);T2.forEach(clearTimeout)}}};

/* ===== Cerdo ===== */
G.pig={name:'Cerdo',d:'Tira el dado y plántate antes de que salga un uno',p:'1–2',ac:'rose',cat:'dos',
  help:'En tu turno tira tantas veces como quieras: cada tirada va sumando. Si sale un 1, pierdes lo de este turno. Plántate para guardarlo en tu hucha. Gana quien llegue antes a 100. Con dos dados se suma más deprisa, pero dos unos a la vez vacían la hucha entera.',
  rec:wins('pigwins'),
  mount(el){
  let mode=store.get('pigmode','cpu'),nd=+store.get('pignd','1'),sc,turn,acc,D,done,busy,tmr=0,sal=0,mal=false;const KC=['#ff5b3a','#2f7fe0'];
  el.innerHTML=seg('mode',MODE,mode)+seg('nd',[['1','Un dado'],['2','Dos dados']],String(nd))+`<div class="shell pap huw"><div class="hus" id="pb"></div><div class="hum"><div class="hud" id="dd"></div><div class="hut"><span>Este turno</span><b id="ac">0</b><small id="nx"></small></div></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn act" id="hd">Plantarse</button><button class="btn pri" id="rl">Tirar</button></div>`;
  const lv=lvl(el,'piglv',()=>mode,()=>{}),nm=p=>mode==='cpu'?(p?'La máquina':'Tú'):A.P(p+1),cpuT=()=>mode==='cpu'&&turn===1&&!done,later=(f,ms)=>{clearTimeout(tmr);tmr=setTimeout(f,ms)};
  /* hucha: el nivel de dentro sube con los puntos guardados */
  const CU='M20 48c0-17 17-29 39-29 5 0 10 .6 14 1.700 3-4 8-6.700 13-6.700 1.500 0 2.300 1.600 1.600 3-1.600 3-2.300 6-2.100 8.600 4 3.600 7 8 8.400 13h5c2 0 3.600 1.600 3.600 3.600V54c0 2-1.300 3.600-3.200 4-1.800 5.600-5.500 10.400-10.500 14.100V81c0 2.200-1.800 4-4 4H77c-2.200 0-4-1.800-4-4v-2.600c-4.400 1-9.100 1.600-14 1.600-4.300 0-8.400-.4-12.200-1.300V81c0 2.200-1.800 4-4 4h-7.700c-2.200 0-4-1.800-4-4v-8.600C24.300 66.300 20 57.700 20 48z';
  const hucha=p=>`<svg viewBox="0 0 120 92" aria-hidden="true"${p?' style="scale:-1 1"':''}><defs><clipPath id="huk${p}"><path d="${CU}"/></clipPath></defs><path d="${CU}" fill="#ffdbe5"/><g clip-path="url(#huk${p})"><rect x="0" width="120" height="92" y="${88-sc[p]*.7}" class="hul" fill="#ff7fa8"/></g><path d="${CU}" fill="none" stroke="#17120a" stroke-width="3" stroke-linejoin="round"/><path d="M50 27h18" stroke="#17120a" stroke-width="4.500" stroke-linecap="round"/><path d="M20 44c-6 0-10-4-9.500-8.500.4-3.500 5-4.500 6.300-1.500 1 2.400-1.300 4.300-3 3" fill="none" stroke="#17120a" stroke-width="3" stroke-linecap="round"/><circle cx="84" cy="38" r="2.900" fill="#17120a"/><path d="M99 44v5" stroke="#17120a" stroke-width="2.600" stroke-linecap="round"/></svg>`;
  const draw=m=>{const me=!done&&!busy&&!cpuT();$(el,'#pb').innerHTML=[0,1].map(p=>`<div class="hup${turn===p&&!done?' on':''}" data-p="${p}">${hucha(p)}<b>${sc[p]}</b><span><i class="dot" style="background:${KC[p]}"></i> ${nm(p)}</span></div>`).join('');
    $(el,'#dd').innerHTML=D.map(v=>`<div class="die${mal&&v===1?' nula':''}">${A.cara(v)}</div>`).join('');$(el,'#ac').textContent=acc;$(el,'#ac').parentNode.classList.toggle('mal',mal);$(el,'#nx').textContent=acc&&!done?`${A.vb(nm(turn),'tendría','tendrías')} ${sc[turn]+acc}`:'La meta es 100';
    const r=$(el,'#rl'),h=$(el,'#hd');r.disabled=!me&&!done;h.disabled=!me||!acc;r.textContent=done?'Nueva partida':'Tirar';h.textContent=acc&&!done?`Plantarse: +${acc}`:'Plantarse';if(m)$(el,'#st').textContent=m};
  const nueva=()=>{clearTimeout(tmr);sc=[0,0];turn=sal;acc=0;D=nd===2?[3,5]:[5];done=false;busy=false;mal=false;draw(`${A.tt(nm(turn),1)}`);if(cpuT())later(cpu,900)};A.again=()=>nueva();
  const tira=()=>{busy=true;mal=false;let k=0;sfx.move();const g=()=>{D=D.map(()=>1+Math.random()*6|0);if(++k<7){draw();$(el,'#dd').classList.toggle('t2',k%2>0);sfx.tick();later(g,48+k*7);return}$(el,'#dd').classList.remove('t2');sfx.thump();A.buzz(10);cae()};g()};
  const cae=()=>{const u=D.filter(v=>v===1).length,s=D.reduce((a,b)=>a+b,0);if(u){mal=true;const todo=u===2,pi=acc;acc=0;if(todo)sc[turn]=0;draw(todo?`¡Dos unos! ${A.vb(nm(turn),'pierde','pierdes')} toda la hucha`:pi?`¡Un 1! ${A.vb(nm(turn),'pierde','pierdes')} ${pi} puntos`:`¡Un 1! ${nm(turn)==='Tú'?'Turno perdido':nm(turn)+' pierde el turno'}`);sfx.bad();A.buzz(80);later(pasa,1500);return}
    acc+=s;busy=false;sfx.note(330+acc*9,.12);if(sc[turn]+acc>=100){guarda();return}draw(cpuT()?`La máquina lleva ${acc}`:nm(turn)==='Tú'?`Llevas ${acc}: ¿tiras o te plantas?`:`${nm(turn)} lleva ${acc}: ¿tira o se planta?`);if(cpuT())later(cpu,700)};
  const guarda=()=>{const t=acc,p=turn;busy=true;/* la moneda viaja a la hucha */const c=document.createElement('i');c.className='huc';c.textContent='+'+t;$(el,'.huw').appendChild(c);const q=$(el,`.hup[data-p="${p}"] b`).getBoundingClientRect(),r=c.getBoundingClientRect();if(!A.calm())c.animate([{transform:'none',opacity:1},{transform:`translate(${q.left+q.width/2-r.left-r.width/2}px,${q.top-r.top}px) scale(.6)`,opacity:1}],{duration:420,easing:'cubic-bezier(.5,-.3,.7,1)'}).onfinish=()=>c.remove();else c.remove();setTimeout(()=>c.remove(),600);
    sc[p]+=t;acc=0;later(()=>{sfx.good();A.buzz(15);if(sc[p]>=100){done=true;busy=false;sal=1-p;draw(`${A.vb(nm(p),'llega','llegas')} a ${sc[p]}`);if(mode==='cpu'&&!p)store.set('pigwins',store.get('pigwins',0)+1);settle(mode,p+1,{win:`¡Llegas a ${sc[p]}!`});return}draw(`${A.vb(nm(p),'guarda','guardas')} ${t}`);later(pasa,900)},A.calm()?0:400)};
  const pasa=()=>{busy=false;mal=false;turn=1-turn;acc=0;draw(`${A.tt(nm(turn))}`);if(cpuT())later(cpu,700)};
  /* fácil se planta a ojo; difícil mira el marcador y, si alguien está cerca de 100, va a por todas */
  const cpu=()=>{if(!cpuT())return;const l=lv(),a=sc[1],b=sc[0],meta=l===1?10+Math.random()*18:l===2?20:a>=71||b>=71?100-a:clamp(21+Math.round((b-a)/8),15,30);if(acc&&(a+acc>=100||acc>=meta))guarda();else tira()};
  $(el,'#rl').onclick=()=>{if(done){sfx.move();nueva();return}if(!busy&&!cpuT())tira()};$(el,'#hd').onclick=()=>{if(acc&&!busy&&!cpuT())guarda()};
  $(el,'[data-seg=mode]').addEventListener('click',e=>{const x=e.target.closest('button');if(!x||x.dataset.v===mode)return;mode=x.dataset.v;store.set('pigmode',mode);segOn(el,'mode',mode);sal=0;nueva()});
  $(el,'[data-seg=nd]').onclick=e=>{const x=e.target.closest('button');if(!x||+x.dataset.v===nd)return;nd=+x.dataset.v;store.set('pignd',x.dataset.v);segOn(el,'nd',x.dataset.v);sfx.tap();nueva()};
  nueva();return()=>clearTimeout(tmr)}};

/* ===== Tira y afloja ===== */
G.tug={name:'Tira y afloja',d:'Toca más rápido que tu rival para arrastrar la cuerda',p:'1–2',ac:'red',cat:'dos',
  help:'Cada uno toca su mitad de la pantalla tan rápido como pueda: cada toque tira de la cuerda hacia su lado. Gana la manga quien lleve el pañuelo hasta su línea, y la partida, quien gane dos mangas. Se pueden usar varios dedos. Contra la máquina, tú juegas abajo.',
  rec:()=>{const n=store.get('tugtps',0);return n?String(n/10).replace('.',',')+' toques por segundo':''},
  mount(el){
  let mode=store.get('tugmode','2p'),x,st,wn,tm=0,ct=0,taps,t0,H=400,best=0;const KC=['','#ff5b3a','#2f7fe0'],E1=[26,34.5,43];
  const gente=p=>E1.map((d,i)=>`<i class="tgp" data-p="${p}" style="top:${p===1?50+d:50-d}%;left:calc(50% + ${(i%2?-1:1)*15}px)">${A.peon(KC[p])}</i>`).join('');
  el.innerHTML=seg('mode',MODE,mode)+`<div class="tug" id="tg"><div class="tgz z2" data-p="2"></div><div class="tgz z1" data-p="1"></div><s class="tgf a"></s><s class="tgf b"></s><div class="tgr" id="rp"><u></u>${gente(2)}${gente(1)}<em></em></div><div class="tgn n2"><span id="tn2"></span><b id="w2"></b></div><div class="tgn n1"><span id="tn1"></span><b id="w1"></b></div><div class="tgc" id="cd" hidden></div></div>`;
  const lv=lvl(el,'tuglv',()=>mode,()=>nueva()),tg=$(el,'#tg'),rp=$(el,'#rp'),cd=$(el,'#cd'),nm=p=>mode==='cpu'?(p===1?'Tú':'La máquina'):A.P(p);
  const draw=()=>{rp.style.transform=`translate3d(0,${(x*H*.19).toFixed(1)}px,0)`;for(const p of[1,2]){$(el,'#tn'+p).textContent=nm(p);$(el,'#w'+p).innerHTML=[0,1].map(i=>`<i class="${wn[p]>i?'si':''}"></i>`).join('')}},msg=(h,c)=>{cd.innerHTML=h;cd.className='tgc '+(c||'');cd.hidden=!h};
  const manga=()=>{H=tg.clientHeight||400;x=0;st='count';taps=0;draw();let n=3;const paso=()=>{if(n>0){msg(`<b>${n}</b>`,'cn');sfx.tick();n--;tm=setTimeout(paso,700)}else{msg('<b>¡Ya!</b>','cn');sfx.good();st='play';t0=A.now();tm=setTimeout(()=>msg(''),500);if(mode==='cpu')cpu()}};paso()};
  /* ritmo de la máquina en toques por segundo, con altibajos */
  const cpu=()=>{clearTimeout(ct);if(st!=='play')return;tira(2);const r=[4.6,6.6,9][lv()-1]*(1+.22*Math.sin(A.now()/900));ct=setTimeout(cpu,1000/r*(.75+Math.random()*.5))};
  const tira=p=>{if(st!=='play')return;const s=(A.now()-t0)/1000;x+=(p===1?1:-1)*.036*(1+Math.max(0,s-12)*.12);if(p===1&&mode==='cpu')taps++;draw();if(Math.abs(x)>=1)fin(x>0?1:2,s)};
  const fin=(w,s)=>{st='end';clearTimeout(ct);clearTimeout(tm);x=clamp(x,-1,1);wn[w]++;draw();A.buzz(80);if(mode==='cpu'&&s>2)best=Math.max(best,Math.round(taps/s*10));
    if(wn[w]<2){sfx.good();msg(`<b>${nm(w)==='Tú'?'Manga para ti':'Manga para '+A.low(nm(w))}</b>`);tm=setTimeout(manga,1500);return}
    const r=mode==='cpu'&&best?`<small>Tu ritmo: ${String(best/10).replace('.',',')} toques por segundo</small>`:'';if(best)A.record('tugtps',best);
    st='over';msg(`<b>¡${A.gn(nm(w))}!</b>${r}<button class="btn pri" id="rv" disabled>Revancha</button>`,'fi');tm=setTimeout(()=>{const b=$(el,'#rv');if(b)b.disabled=false},1300);
    if(mode==='2p'){A.duel(w);win('')}else if(w===1){store.set('tugwins',store.get('tugwins',0)+1);win('')}else sfx.lose()};
  const nueva=()=>{clearTimeout(tm);clearTimeout(ct);wn={1:0,2:0};best=0;manga()};
  tg.addEventListener('pointerdown',e=>{if(e.target.closest('#cd button'))return;e.preventDefault();const r=tg.getBoundingClientRect(),p=e.clientY-r.top>r.height/2?1:2;if(st!=='play'||mode==='cpu'&&p===2)return;tira(p);sfx.note(p===1?196:247,.05);
    const o=document.createElement('i');o.className='tgo';o.style.left=e.clientX-r.left+'px';o.style.top=e.clientY-r.top+'px';tg.appendChild(o);o.onanimationend=()=>o.remove();if(!A.calm())rp.querySelectorAll(`.tgp[data-p="${p}"] svg`).forEach(s=>s.animate([{translate:'0 0'},{translate:'0 6px'},{translate:'0 0'}],110))});
  tg.addEventListener('click',e=>{if(e.target.closest('#rv')){sfx.move();nueva()}});
  $(el,'[data-seg=mode]').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.v===mode)return;mode=b.dataset.v;store.set('tugmode',mode);segOn(el,'mode',mode);setTimeout(nueva,30)});
  nueva();return()=>{clearTimeout(tm);clearTimeout(ct)}}};

/* ===== Dibuja y adivina ===== */
const PAL1='avión,maleta,playa,sol,luna,gato,perro,pez,pájaro,árbol,flor,casa,coche,bicicleta,barco,tren,reloj,gafas,sombrero,paraguas,montaña,río,nube,lluvia,helado,pizza,hamburguesa,plátano,manzana,fresa,piña,uvas,taza,tenedor,cuchara,llave,puerta,ventana,cama,silla,mesa,lámpara,libro,lápiz,tijeras,teléfono,televisión,guitarra,tambor,balón,corona,castillo,fantasma,robot,cohete,estrella,arcoíris,puente,torre,semáforo,ancla,mariposa,araña,serpiente,tortuga,caracol,elefante,jirafa,pingüino,conejo,cerdo,pulpo,ballena,búho,abeja,dinosaurio,zapato,calcetín,camiseta,pantalón,guante,mochila,globo,regalo,tarta,vela,fuego,corazón,ojo,mano,pie,nariz,boca,diente,peine,escalera,martillo,bombilla,imán,dado,cometa,isla,huevo,queso,zanahoria,seta,cactus,palmera,pato'.split(',');
const PAL2='muñeco de nieve,hoguera,mapa,brújula,cámara de fotos,cepillo de dientes,ducha,espejo,sierra,tornillo,enchufe,lupa,telescopio,microscopio,reloj de arena,ajedrez,columpio,tobogán,noria,payaso,mago,sirena,vampiro,momia,pirata,princesa,dragón,ovni,piscina,paracaídas,submarino,helicóptero,tractor,ambulancia,bombero,policía,cocinero,astronauta,tienda de campaña,volcán,faro,cascada,desierto,pirámide,iglú,molino,granja,cárcel,hospital,colegio,aeropuerto,gasolinera,semáforo en rojo,ascensor,aspiradora,lavadora,nevera,secador,plancha,grifo,sofá,buzón,papelera,candado,termómetro,jeringuilla,muleta,escayola,tirita,trompeta,violín,piano,micrófono,auriculares,altavoz,mando a distancia,portátil,impresora,raqueta,portería,canasta,patines,esquí,surf,pesca,boxeo,bolos,karaoke,caballo de carreras,camello,canguro,cocodrilo,erizo,murciélago,medusa,cangrejo,langosta,pavo real,espantapájaros,semilla,colmena,telaraña,nido,barbacoa,palomitas,espaguetis,sushi,churros,botijo,abanico,castañuelas'.split(',');
const PAL3='vértigo,silencio,eco,frontera,eclipse,resaca,atasco,rebajas,mudanza,herencia,siesta,insomnio,pesadilla,cosquillas,hipo,estornudo,dolor de muelas,fiebre,miedo,envidia,vergüenza,aburrimiento,secreto,mentira,sorpresa,suerte,venganza,magia,infinito,gravedad,huella,sombra,marea,terremoto,huracán,sequía,primavera,otoño,medianoche,lunes por la mañana,primera cita,luna de miel,examen,huelga,manifestación,elecciones,juicio,multa,robo,rescate,naufragio,tesoro,espía,gemelos,suegra,jefe,jubilado,turista,náufrago,sonámbulo,árbitro,portero de discoteca,cola del supermercado,perder el tren,hacer dieta,pedir la cuenta,hacer autostop,dormir la siesta,romper con alguien,cambiar una rueda,llegar tarde,quedarse sin batería,quedarse dormido,estar en las nubes,llover a cántaros,dar calabazas,tirar la toalla,meter la pata,ponerse rojo,tomar el pelo,irse por las ramas,buscar una aguja en un pajar,tener mariposas en el estómago,matar dos pájaros de un tiro,ser uña y carne,costar un ojo de la cara,echar leña al fuego,estar como una cabra,dormir como un tronco,poner los cuernos,hablar por los codos,pasar página,tener la sartén por el mango,ver las estrellas,quedarse de piedra,romper el hielo,empezar la casa por el tejado,coger el toro por los cuernos,la gota que colma el vaso,el patito feo,el lobo feroz'.split(',');
G.draw={name:'Dibuja y adivina',d:'Uno dibuja, el otro adivina: sin letras ni números',p:'2+',ac:'sun',cat:'dos',
  help:'Uno mira la palabra sin que la vean los demás y la dibuja; quien adivina dice en voz alta qué cree que es antes de que se acabe el tiempo. En pareja jugáis juntos ocho rondas, dibujando por turnos, a ver cuántas sacáis. Por equipos, cada equipo dibuja y adivina en su turno y gana el que más acierte en cuatro rondas. No vale escribir letras ni números.',
  rec:()=>{const n=store.get('drawrounds',0);return n?n+(n===1?' ronda':' rondas'):''},
  mount(el){
  let md=store.get('drmd','par'),nv=store.get('drlv','1'),r=0,ok=[0,0],w='',cb=2,t=0,T0=60,last=0,st='',ink='#17120a',sz=1,goma=false,K=[],ti=0,raf=0,asp=1;
  const TINTA=['#17120a','#e2401d','#ff9d1f','#f2c200','#1f9d55','#2f7fe0','#8a4fd0','#8a5a3c'],GR=[3,7,14],TOT=8;
  el.innerHTML=`<div class="head"><div class="stat" id="vs"></div></div><div id="op">${seg('md',[['par','En pareja'],['eq','Dos equipos']],md)}${seg('lv',[['1','Fácil'],['2','Medio'],['3','Difícil']],nv)}</div><div class="dwz" id="dw"></div>`;
  const dw=$(el,'#dw'),eq=()=>r%2,EQ=['Equipo rojo','Equipo azul'],KC=['#ff5b3a','#2f7fe0'],dib=()=>md==='par'?A.P(r%2+1):EQ[eq()],adi=()=>A.P(2-r%2);
  const ui=()=>{$(el,'#vs').innerHTML=md==='par'?A.chip('ok',ok[0]===1?'Acierto':'Aciertos',ok[0])+A.chip('rd','Ronda',`${Math.min(r+1,TOT)}/${TOT}`):vs(EQ.map((n,i)=>[n,ok[i],KC[i]]),eq()+1,st==='fin');$(el,'#op').hidden=r>0||st!=='pide'};
  const saca=()=>{const L=[PAL1,PAL2,PAL3][nv-1];let v=store.get('drseen',[]).filter(x=>L.includes(x));if(v.length>L.length-12)v=[];let q;do q=L[Math.random()*L.length|0];while(v.includes(q));v.push(q);store.set('drseen',v);return q};
  const pide=()=>{st='pide';ui();dw.innerHTML=`<div class="shell pap dwq"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 52l4-14L42 12l10 10-26 26z" fill="#ffc53d" stroke="#17120a" stroke-width="3" stroke-linejoin="round"/><path d="M12 52l4-14 10 10z" fill="#fffdf7" stroke="#17120a" stroke-width="3" stroke-linejoin="round"/><path d="M36 18l10 10" stroke="#17120a" stroke-width="3"/><path d="M34 54q8-6 13 0t11-2" fill="none" stroke="#e2401d" stroke-width="3.500" stroke-linecap="round"/></svg><small>Ronda ${md==='par'?r+1:(r>>1)+1} de ${md==='par'?TOT:TOT/2}</small><b>${md==='par'?'Dibuja '+dib():'Turno del '+A.low(dib())}</b><p>${md==='par'?adi()+' adivina':'Uno dibuja y los demás del equipo adivinan'}. Que solo mire la pantalla quien dibuja.</p><button class="btn pri" data-a="ver">Ver la palabra</button></div>`};
  const palabra=()=>{st='pal';ui();dw.innerHTML=`<div class="shell pap dwq"><small>Tu palabra es</small><b class="dww">${w}</b><p>Dibújala sin letras ni números. Tienes ${T0} segundos desde que empieces.</p><button class="btn pri" data-a="go">Empezar a dibujar</button><button class="btn" data-a="otra" ${cb?'':'disabled'}>${cb?`Otra palabra (${cb===1?'queda 1':'quedan '+cb})`:'No quedan cambios'}</button></div>`};
  /* los trazos se guardan en tanto por uno para poder repetirlos a cualquier tamaño */
  const pinta=(c,L,n)=>{const d=Math.min(3,devicePixelRatio||1),q=c.getBoundingClientRect(),W=q.width,H=q.height;if(c.width!==Math.round(W*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.fillStyle='#fffdf7';x.fillRect(0,0,W,H);x.lineCap=x.lineJoin='round';let k=n==null?1e9:n;for(const s of L){if(k<=0)break;trazo(x,s,W,H,Math.min(s.p.length,k));k-=s.p.length}};
  const trazo=(x,s,W,H,m)=>{x.strokeStyle=s.c;x.fillStyle=s.c;x.lineWidth=s.w*W/360;const P=s.p;if(m===1){x.beginPath();x.arc(P[0][0]*W,P[0][1]*H,x.lineWidth/2,0,7);x.fill();return}x.beginPath();x.moveTo(P[0][0]*W,P[0][1]*H);for(let i=1;i<m-1;i++)x.quadraticCurveTo(P[i][0]*W,P[i][1]*H,(P[i][0]+P[i+1][0])/2*W,(P[i][1]+P[i+1][1])/2*H);x.lineTo(P[m-1][0]*W,P[m-1][1]*H);x.stroke()};
  const dibuja=()=>{st='dib';K=[];t=T0;goma=false;ui();
    dw.innerHTML=`<div class="dwt"><b id="tt">${T0}</b><div class="tmb"><i id="tb"></i></div></div><div class="shell pap dwl"><canvas id="cv"></canvas></div><div class="dwp">${TINTA.map(c=>`<button data-c="${c}" style="--c:${c}" aria-label="Color"></button>`).join('')}</div><div class="dwp h">${GR.map((g,i)=>`<button data-s="${i}" aria-label="Grosor ${i+1}"><i style="width:${6+i*6}px;height:${6+i*6}px"></i></button>`).join('')}<button data-g="1" aria-label="Goma"><svg viewBox="0 0 24 24"><path d="M8.500 19.500l-5-5a1.800 1.800 0 0 1 0-2.500l8-8a1.800 1.800 0 0 1 2.500 0l6.500 6.500a1.800 1.800 0 0 1 0 2.500l-6.500 6.500zM7.500 8.500l8 8M8.500 19.500H20"/></svg></button><button data-u="1" aria-label="Deshacer"><svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/></svg></button><button data-x="1" aria-label="Borrar todo"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button></div><div class="bar"><button class="btn" data-a="no">Paso</button><button class="btn pri" data-a="si">¡Adivinado!</button></div>`;
    const c=$(el,'#cv');let cur=null;const P=e=>{const q=c.getBoundingClientRect();return[clamp((e.clientX-q.left)/q.width,0,1),clamp((e.clientY-q.top)/q.height,0,1)]};
    c.addEventListener('pointerdown',e=>{if(cur)return;e.preventDefault();cur={id:e.pointerId,c:goma?'#fffdf7':ink,w:goma?26:GR[sz],p:[P(e)]};K.push(cur);pinta(c,K);try{c.setPointerCapture(e.pointerId)}catch(_){}});
    c.addEventListener('pointermove',e=>{if(!cur||e.pointerId!==cur.id)return;const L=e.getCoalescedEvents?e.getCoalescedEvents():[e];(L.length?L:[e]).forEach(v=>{const q=P(v),z=cur.p[cur.p.length-1];if(Math.hypot(q[0]-z[0],q[1]-z[1])>.004)cur.p.push(q)});cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>pinta(c,K))});
    const up=e=>{if(cur&&e.pointerId===cur.id){cur=null;pinta(c,K)}};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
    A.refit&&A.refit();util();requestAnimationFrame(()=>pinta(c,K));last=A.now();clearInterval(ti);let sg=T0;ti=setInterval(()=>{const n=A.now();t-=(n-last)/1000;last=n;const s=Math.max(0,Math.ceil(t));if(s!==sg){sg=s;$(el,'#tt').textContent=s;if(s<=10&&s>0)sfx.tick()}const b=$(el,'#tb');b.style.width=Math.max(0,t/T0*100)+'%';b.classList.toggle('low',t<=10);if(t<=0)acaba(false,true)},100)};
  const util=()=>{dw.querySelectorAll('[data-c]').forEach(b=>b.classList.toggle('on',!goma&&b.dataset.c===ink));dw.querySelectorAll('[data-s]').forEach(b=>b.classList.toggle('on',!goma&&+b.dataset.s===sz));$(dw,'[data-g]').classList.toggle('on',goma)};
  const acaba=(si,tiempo)=>{if(st!=='dib')return;clearInterval(ti);st='res';{const q=$(el,'#cv').getBoundingClientRect();asp=q.width/q.height||1}store.set('drawrounds',store.get('drawrounds',0)+1);if(si){ok[md==='par'?0:eq()]++;sfx.good();A.confetti(60);A.buzz([20,30,20])}else sfx.bad();ui();const fin=r+1>=TOT;
    dw.innerHTML=`<div class="dwr"><small>${si?'¡Adivinado!':tiempo?'Se acabó el tiempo':'Otra vez será'}</small><b>${w}</b></div><div class="shell pap dwl fijo" style="aspect-ratio:${asp.toFixed(3)}"><canvas id="cv"></canvas></div><div class="bar"><button class="btn" data-a="rep" ${K.length?'':'disabled'}>Repetir el dibujo</button><button class="btn pri" data-a="sig">${fin?'Ver el resultado':'Siguiente ronda'}</button></div>`;requestAnimationFrame(repite)};
  const repite=()=>{const c=$(el,'#cv');if(!c||!K.length){if(c)pinta(c,[]);return}const n=K.reduce((a,s)=>a+s.p.length,0);if(A.calm()){pinta(c,K);return}const a=performance.now(),D=Math.min(4200,700+n*9);cancelAnimationFrame(raf);const f=q=>{if(!c.isConnected)return;const u=Math.min(1,(q-a)/D);pinta(c,K,Math.ceil(n*u));if(u<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)};
  const sigue=()=>{r++;if(r<TOT){pide();return}st='fin';r=TOT-1;ui();dw.innerHTML=`<div class="shell pap dwq"><small>Fin de la partida</small><b>${md==='par'?`${ok[0]} de ${TOT}`:ok[0]===ok[1]?`Empate a ${ok[0]}`:`Gana el ${A.low(EQ[ok[0]>ok[1]?0:1])}`}</b><p>${md==='par'?ok[0]>=7?'Os leéis el pensamiento.':ok[0]>=4?'Buen equipo.':'El arte moderno es así.':`${ok[0]} a ${ok[1]}`}</p><button class="btn pri" data-a="nueva">Jugar otra vez</button></div>`;
    if(md==='par')A.finish(ok[0],{key:'drawbest',unit:['acierto','aciertos'],title:`${ok[0]} de ${TOT}`,good:ok[0]>=5});else if(ok[0]===ok[1])A.tie(`Empate a ${ok[0]}`);else{A.duel(0);win(`¡Gana el ${A.low(EQ[ok[0]>ok[1]?0:1])}!`)}};
  const nueva=()=>{clearInterval(ti);r=0;ok=[0,0];cb=2;pide()};A.again=nueva;
  dw.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a;
    if(a==='ver'){w=saca();cb=2;T0=[60,75,90][nv-1];sfx.pop();palabra()}else if(a==='otra'){cb--;w=saca();sfx.tap();palabra()}else if(a==='go'){sfx.move();dibuja()}else if(a==='si')acaba(true);else if(a==='no')acaba(false);else if(a==='sig'){sfx.tap();sigue()}else if(a==='rep'){sfx.tap();repite()}else if(a==='nueva'){sfx.move();nueva()}
    else if(b.dataset.c){ink=b.dataset.c;goma=false;util();sfx.tap()}else if(b.dataset.s){sz=+b.dataset.s;goma=false;util();sfx.tap()}else if(b.dataset.g){goma=!goma;util();sfx.tap()}else if(b.dataset.u){K.pop();pinta($(el,'#cv'),K);sfx.tap()}else if(b.dataset.x){if(K.length){K=[];pinta($(el,'#cv'),K);sfx.bad()}}});
  $(el,'#op').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.closest('[data-seg]').dataset.seg;if(k==='md'){md=b.dataset.v;store.set('drmd',md)}else{nv=b.dataset.v;store.set('drlv',nv)}segOn(el,k,b.dataset.v);sfx.tap();nueva()};
  nueva();return()=>{clearInterval(ti);cancelAnimationFrame(raf)}}};

/* ===== Palillos ===== */
G.nim={name:'Palillos',d:'Quita palillos por turnos y no te quedes con el último',p:'1–2',ac:'sky',cat:'estrategia',
  help:'Hay cuatro filas de palillos. En tu turno quitas los que quieras, uno como mínimo, pero todos de la misma fila: tócalos o pasa el dedo por encima y pulsa Quitar. Según la regla elegida, quien se lleva el último palillo pierde o gana. Siempre hay una estrategia ganadora para uno de los dos… a ver si la descubres.',
  rec:wins('nimwins'),
  mount(el){
  let ult=store.get('nimult','p'),sel=null;const SES=[0,0],KC=['','#ff5b3a','#2f7fe0'];
  const C=S=>S.R.map(f=>f.filter(Boolean).length),xo=c=>c.reduce((a,b)=>a^b,0);
  const X=duo(el,{id:'nim',mk:'nimmode',lk:'nimlv',wk:'nimwins',ses:SES,ms:700,clear:()=>{sel=null},
    seg:seg('ult',[['p','El último pierde'],['g','El último gana']],ult),
    html:`<div class="shell pap nmw"><div class="nmb" id="nb"></div></div><div class="nmd"><div class="status" id="st" aria-live="polite"></div><button class="btn act" id="qu" disabled>Quitar</button></div>`,
    init:s=>{let c;const m=X.mode()==='cpu'&&s===2;/* quien empieza tiene ventaja: si empieza la máquina, el tablero te favorece a ti */do c=[1,3,5,7].map(n=>clamp(n+(Math.random()*3|0)-1,1,7));while(!xo(c)!==m||c.filter(x=>x>1).length<2);return{R:c.map(n=>Array(n).fill(1)),u:ult}},
    score:({nm})=>[1,2].map(p=>[nm(p),SES[p-1],KC[p]]),
    draw:({s:S})=>{$(el,'#nb').innerHTML=S.R.map((f,r)=>`<div class="nmr">${f.map((v,k)=>`<button data-r="${r}" data-k="${k}" class="${v?'':'no'}${sel&&sel.r===r&&sel.k.has(k)?' sl':''}" ${v?'':'disabled'} aria-label="Fila ${r+1}, palillo ${k+1}"><i></i></button>`).join('')}</div>`).join('');bot()},
    cpu:({s:S,lv})=>{const c=C(S),l=lv(),big=c.filter(n=>n>1).length,x=xo(c);let m=null;
      if(S.u==='p'&&big<=1){const u=c.filter(n=>n===1).length,b=c.findIndex(n=>n>1);if(b>=0)m=[b,c[b]-(u%2?0:1)]}else if(x)for(let r=0;r<c.length;r++){const q=c[r]^x;if(q<c[r]){m=[r,c[r]-q];break}}
      if(!m||m[1]<=0||Math.random()<[0,.6,.22,0][l]){const R=c.map((n,r)=>n?r:-1).filter(r=>r>=0),r=R[Math.random()*R.length|0];m=[r,1+(Math.random()*(l===3?1:c[r])|0)]}
      const k=S.R[m[0]].map((v,i)=>v?i:-1).filter(i=>i>=0).slice(-m[1]);sel={r:m[0],k:new Set(k)};marca();X.say(`La máquina quita ${m[1]}`);sfx.tap();X.wait(quita,750)}});
  const bot=()=>{const b=$(el,'#qu'),n=sel?sel.k.size:0;b.disabled=!n||!X.can();b.textContent=n&&X.can()?'Quitar '+n:'Quitar'},marca=()=>{$(el,'#nb').querySelectorAll('button').forEach(b=>b.classList.toggle('sl',!!sel&&sel.r===+b.dataset.r&&sel.k.has(+b.dataset.k)));bot()};
  const quita=()=>{const S=X.s,p=S.t,{r,k}=sel,n=k.size;/* los que salen se van volando */const V=[...k].map(i=>{const e=$(el,`#nb [data-r="${r}"][data-k="${i}"] i`),q=e.getBoundingClientRect();return[e.cloneNode(),q]});k.forEach(i=>S.R[r][i]=0);sel=null;sfx.pop();A.buzz(10);
    if(!A.calm())V.forEach(([e,q],i)=>{e.className='nmf';Object.assign(e.style,{left:q.left+'px',top:q.top+'px',width:q.width+'px',height:q.height+'px'});document.body.appendChild(e);e.animate([{transform:'none',opacity:1},{transform:`translate(${(i%2?-1:1)*(30+i*12)}px,-${90+i*14}px) rotate(${(i%2?-1:1)*(80+i*25)}deg)`,opacity:0}],{duration:520,easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=()=>e.remove();setTimeout(()=>e.remove(),700)});
    if(C(S).every(c=>!c)){const w=S.u==='p'?3-p:p;X.end(w,`${A.vb(X.nm(p),'se lleva','te llevas')} el último`,S.u==='p'?'¡La máquina se queda el último!':'¡El último es tuyo!');return}X.turn(3-p,p===2&&X.mode()==='cpu'?`La máquina ha quitado ${n}. Te toca`:null)};
  $(el,'#qu').onclick=()=>{if(sel&&sel.k.size&&X.can()){X.snap();quita()}};
  let dn=null;const nb=$(el,'#nb');const pon=(b,v)=>{const r=+b.dataset.r,k=+b.dataset.k;if(!sel||sel.r!==r)sel={r,k:new Set()};if(v===sel.k.has(k))return;v?sel.k.add(k):sel.k.delete(k);sfx.tap();A.buzz(5);marca()};
  nb.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||b.disabled||!X.can())return;e.preventDefault();const s=!(sel&&sel.r===+b.dataset.r&&sel.k.has(+b.dataset.k));dn={v:s,r:b.dataset.r};pon(b,s);try{nb.setPointerCapture(e.pointerId)}catch(_){}});
  nb.addEventListener('pointermove',e=>{if(!dn)return;const t=document.elementFromPoint(e.clientX,e.clientY),b=t&&t.closest('#nb button');if(b&&!b.disabled&&b.dataset.r===dn.r)pon(b,dn.v)});const up=()=>{dn=null};nb.addEventListener('pointerup',up);nb.addEventListener('pointercancel',up);
  nb.addEventListener('click',e=>{const b=e.target.closest('button');if(e.detail===0&&b&&!b.disabled&&X.can())pon(b,!(sel&&sel.r===+b.dataset.r&&sel.k.has(+b.dataset.k)))});
  $(el,'[data-seg=ult]').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.v===ult)return;ult=b.dataset.v;store.set('nimult',ult);segOn(el,'ult',ult);sfx.tap();X.start()};
  X.go();if(X.s.u!==ult){ult=X.s.u;segOn(el,'ult',ult)}return X.off}};
})();
