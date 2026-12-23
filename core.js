/* Núcleo compartido: almacenamiento, sonido, efectos y utilidades */
window.ARC=(()=>{
/* ---- Pausa: con la app en segundo plano, la ayuda abierta o en pausa, nada avanza ---- */
const raf0=window.requestAnimationFrame.bind(window),caf0=window.cancelAnimationFrame.bind(window),st0=window.setTimeout.bind(window),ct0=window.clearTimeout.bind(window),si0=window.setInterval.bind(window);
let frozen=false,hid=0,pt0=0,pms=0;const held=new Map(),moved=new Map(),heldT=new Map();
window.requestAnimationFrame=cb=>{if(!frozen)return raf0(cb);held.set(--hid,cb);return hid};
window.cancelAnimationFrame=id=>{if(id<0){held.delete(id);if(moved.has(id)){caf0(moved.get(id));moved.delete(id)}}else caf0(id)};
window.setTimeout=(f,ms,...a)=>{const id=st0(()=>{if(frozen)heldT.set(id,()=>f(...a));else f(...a)},ms);return id};
window.clearTimeout=id=>{heldT.delete(id);ct0(id)};
window.setInterval=(f,ms,...a)=>si0(()=>{if(!frozen)f(...a)},ms);
/* reloj que no corre durante la pausa */
const now=()=>(frozen?pt0:performance.now())-pms;
const freeze=on=>{if(on===frozen)return;frozen=on;if(on){pt0=performance.now();return}pms+=performance.now()-pt0;moved.clear();const q=[...held];held.clear();q.forEach(([id,cb])=>moved.set(id,raf0(cb)));const t=[...heldT.values()];heldT.clear();t.forEach(f=>f())};
const store={get(k,d){try{const v=localStorage.getItem('arc_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('arc_'+k,JSON.stringify(v))}catch(e){}}};
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const $=(el,s)=>el.querySelector(s);
const fmt=n=>Number(n).toLocaleString('es-ES');
const seg=(name,opts,val)=>`<div class="seg" data-seg="${name}">${opts.map(([v,l])=>`<button data-v="${v}" class="${v===val?'on':''}">${l}</button>`).join('')}</div>`;
const segOn=(el,name,v)=>el.querySelectorAll(`[data-seg=${name}] button`).forEach(b=>b.classList.toggle('on',b.dataset.v===v));
const chip=(id,label,val)=>`<div class="chip"><b id="${id}">${val}</b><span>${label}</span></div>`;
const head=(t,stats)=>`<div class="head"><div class="stat">${stats||''}</div></div>`;
const MODE=[['cpu','Contra la máquina'],['2p','Dos jugadores']];
const probe=document.createElement('i');probe.style.display='none';document.documentElement.appendChild(probe);
const col=n=>{probe.style.color=`var(--${n})`;return getComputedStyle(probe).color};
const stage=(cv,LW,LH)=>{const ctx=cv.getContext('2d');const fit=()=>{const w=cv.clientWidth||300,h=w*LH/LW,d=Math.min(3,window.devicePixelRatio||1);cv.style.height=h+'px';cv.width=Math.round(w*d);cv.height=Math.round(h*d);ctx.setTransform(cv.width/LW,0,0,cv.height/LH,0,0)};
  fit();const ro=new ResizeObserver(fit);ro.observe(cv.parentElement);return{ctx,ro,fit}};
/* deslizar en cuatro direcciones (0 izq, 1 der, 2 arriba, 3 abajo). Responde en cuanto el gesto está claro, sin esperar a levantar el dedo;
   con multi se pueden encadenar giros sin despegarlo */
const swipe=(node,fn,tap,multi)=>{let p=null;node.style.touchAction='none';
  node.addEventListener('pointerdown',e=>{if(p&&e.isPrimary===false)return;p={id:e.pointerId,x:e.clientX,y:e.clientY,n:0}});
  node.addEventListener('pointermove',e=>{if(!p||e.pointerId!==p.id||(p.n&&!multi)||e.pointerType==='mouse'&&!e.buttons)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(Math.max(Math.abs(dx),Math.abs(dy))<(p.n?28:20))return;
    if(!p.n)try{node.setPointerCapture(e.pointerId)}catch(_){}p.n++;p.x=e.clientX;p.y=e.clientY;fn(Math.abs(dx)>Math.abs(dy)?(dx>0?1:0):(dy>0?3:2))});
  node.addEventListener('pointerup',e=>{if(!p||e.pointerId!==p.id)return;const q=p;p=null;if(!q.n&&tap)tap(e)});
  node.addEventListener('pointercancel',e=>{if(p&&e.pointerId===p.id)p=null});
  node.addEventListener('touchmove',e=>e.preventDefault(),{passive:false})};
const norm=w=>w.toUpperCase().replace(/Ñ/g,'#').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/#/g,'Ñ');
/* vibración: motor háptico nativo en la app; navigator.vibrate en el navegador */
let hapT=0;const nat=()=>{try{return window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Haptics}catch(e){return null}};
const hapOn=()=>store.get('haptic',true);
const hap=k=>{const H=nat(),t=Date.now();if(!H||!hapOn()||t-hapT<55)return;hapT=t;try{const r=k==='ok'?H.notification({type:'SUCCESS'}):k==='no'?H.notification({type:'WARNING'}):H.impact({style:k==='mid'?'MEDIUM':'LIGHT'});r&&r.catch&&r.catch(()=>{})}catch(e){}};
const buzz=ms=>{if(!hapOn())return;if(nat()){hap('mid');return}try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};

/* ---- Sonido sintetizado (funciona sin conexión) ---- */
let ac=null,muted=store.get('mute',false);
let master=null,vol=store.get('vol',.8);
const OUT=()=>{if(!master){master=ac.createGain();master.gain.value=vol;master.connect(ac.destination)}return master};
const unlock=()=>{try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)()}if(ac.state!=='running')ac.resume();if(store.get('music',false))music(true)}catch(e){ac=null}};
const setVol=v=>{vol=v;store.set('vol',v);if(master)master.gain.value=v};
/* música ambiente generativa: acordes suaves y notas de una escala pentatónica */
let mus=null;
const music=on=>{if(!on){if(mus){clearInterval(mus.t);try{mus.g.gain.setTargetAtTime(0,ac.currentTime,.4)}catch(e){}mus=null}return}if(mus||!ac||muted)return;
  const g=ac.createGain();g.gain.value=.0001;g.connect(OUT());g.gain.setTargetAtTime(.22,ac.currentTime,1.5);
  const dl=ac.createDelay();dl.delayTime.value=.42;const fb=ac.createGain();fb.gain.value=.32;dl.connect(fb).connect(dl);dl.connect(g);
  const CH=[[220,277.2,329.6],[196,246.9,293.7],[174.6,220,261.6],[196,246.9,329.6]],SC=[440,493.9,554.4,659.3,740,880,987.8];let k=0,beat=0;
  const pl=(f,d,v,type)=>{const t=ac.currentTime,o=ac.createOscillator(),e=ac.createGain();o.type=type||'sine';o.frequency.value=f;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+Math.min(.8,d/3));e.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(e);e.connect(g);e.connect(dl);o.start(t);o.stop(t+d+.05)};
  const step=()=>{if(muted){music(false);return}if(beat%8===0){CH[k%4].forEach(f=>pl(f,4.4,.05,'triangle'));k++}if(Math.random()<.55)pl(SC[Math.random()*SC.length|0]*(Math.random()<.3?.5:1),1.6,.045);beat++};
  step();mus={g,t:setInterval(step,560)}};
const setMusic=on=>{store.set('music',on);if(on){unlock();music(true)}else music(false)};
/* iOS solo da por bueno el gesto al levantar el dedo, y tras una llamada deja el audio «interrumpido» */
for(const ev of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(ev,unlock,{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{if(!ac)return;try{if(document.visibilityState==='hidden')ac.suspend();else ac.resume()}catch(e){}});
const tone=(f,d=.08,type='triangle',v=.1,f2=0,delay=0)=>{if(muted||!ac)return;try{const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);
  g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(OUT());o.start(t);o.stop(t+d+.02)}catch(e){}};
const sfx={tap:()=>tone(540,.05,'triangle',.06),move:()=>tone(320,.06,'sine',.08,260),pop:()=>tone(620,.09,'triangle',.09,980),
  good:()=>{tone(660,.1,'triangle',.09);tone(990,.14,'triangle',.08,0,.08)},bad:()=>tone(170,.22,'sawtooth',.05,110),
  win:()=>[523,659,784,1046,1318].forEach((f,i)=>tone(f,.22,'triangle',.09,0,i*.09)),lose:()=>[392,330,262].forEach((f,i)=>tone(f,.25,'sine',.09,0,i*.14)),
  flap:()=>tone(440,.08,'sine',.06,700),tick:()=>tone(2200+Math.random()*600,.012,'square',.012),note:(f,d)=>tone(f,d||.3,'triangle',.12)};

const nbuf=(d,brown)=>{const b=ac.createBuffer(1,Math.floor(ac.sampleRate*d),ac.sampleRate),x=b.getChannelData(0);let l=0;for(let i=0;i<x.length;i++){const w=Math.random()*2-1;if(brown){l=(l+.02*w)/1.02;x[i]=l*3.5}else x[i]=w}return b};
const fx=(fn)=>{if(muted||!ac)return;try{fn(ac.currentTime)}catch(e){}};
sfx.engine=()=>fx(t=>{const s=ac.createBufferSource();s.buffer=nbuf(3.2,true);const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(140,t);f.frequency.exponentialRampToValueAtTime(2400,t+1.7);f.frequency.exponentialRampToValueAtTime(500,t+3);
  const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.7,t+.5);g.gain.setValueAtTime(.8,t+1.6);g.gain.exponentialRampToValueAtTime(.0001,t+3.1);s.connect(f).connect(g).connect(OUT());s.start(t);s.stop(t+3.2);
  const o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(48,t);o.frequency.exponentialRampToValueAtTime(130,t+1.8);const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=380;const g2=ac.createGain();g2.gain.setValueAtTime(.0001,t);g2.gain.exponentialRampToValueAtTime(.12,t+.4);g2.gain.exponentialRampToValueAtTime(.0001,t+2.6);o.connect(lp).connect(g2).connect(OUT());o.start(t);o.stop(t+2.7)});
sfx.whoosh=()=>fx(t=>{const s=ac.createBufferSource();s.buffer=nbuf(1.1);const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(4000,t+.9);const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35,t+.4);g.gain.exponentialRampToValueAtTime(.0001,t+1.05);s.connect(f).connect(g).connect(OUT());s.start(t);s.stop(t+1.1)});
sfx.thump=()=>fx(t=>{const o=ac.createOscillator();o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(36,t+.4);const g=ac.createGain();g.gain.setValueAtTime(.8,t);g.gain.exponentialRampToValueAtTime(.0001,t+.45);o.connect(g).connect(OUT());o.start(t);o.stop(t+.5);
  const s=ac.createBufferSource();s.buffer=nbuf(.12);const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=1800;const g2=ac.createGain();g2.gain.setValueAtTime(.4,t);g2.gain.exponentialRampToValueAtTime(.0001,t+.1);s.connect(f).connect(g2).connect(OUT());s.start(t)});
sfx.check=()=>{tone(988,.06,'square',.035);tone(1480,.12,'triangle',.07,0,.07)};
const setMute=m=>{muted=m;store.set('mute',m);if(m)music(false);else if(store.get('music',false))music(true)};

/* ---- Confeti y avisos ---- */
let fxc=null,parts=[],fxraf=0;
const confetti=(n=170)=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(!fxc){fxc=document.createElement('canvas');fxc.id='fx';document.body.appendChild(fxc)}
  const d=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;fxc.width=W*d;fxc.height=H*d;const x=fxc.getContext('2d');x.setTransform(d,0,0,d,0,0);
  const C=['#ff5b3a','#2cc4a0','#ffc53d','#5b9dff','#a58bff','#ff7aa8','#f4f1ea'];
  for(let i=0;i<n;i++){const side=i%2,a=(side?-1:1)*(.35+Math.random()*.5);parts.push({x:side?W+10:-10,y:H*.62,vx:Math.cos(a)*(6+Math.random()*9)*(side?1:1),vy:-(9+Math.random()*10),
    w:6+Math.random()*6,h:8+Math.random()*8,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:C[i%C.length],t:0})}
  parts.forEach(p=>{if(p.x>W&&p.vx>0)p.vx=-p.vx});
  if(!fxraf){const step=()=>{x.clearRect(0,0,W,H);parts=parts.filter(p=>p.y<H+40&&p.t<260);for(const p of parts){p.t++;p.vy+=.32;p.vx*=.985;p.vy*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;
      x.save();x.translate(p.x,p.y);x.rotate(p.r);x.scale(1,Math.cos(p.t*.18));x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()}
    if(parts.length)fxraf=requestAnimationFrame(step);else{fxraf=0;x.clearRect(0,0,W,H)}};fxraf=requestAnimationFrame(step)}};
let tEl=null,tT=0;
const toast=m=>{if(!tEl){tEl=document.createElement('div');tEl.className='toast';tEl.setAttribute('role','status');document.body.appendChild(tEl)}
  tEl.textContent=m;tEl.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>tEl.classList.remove('on'),2400)};
const EV={},on=(n,f)=>{(EV[n]||(EV[n]=[])).push(f)},emit=(n,d)=>(EV[n]||[]).forEach(f=>{try{f(d)}catch(e){}});
const celebrate=m=>{sfx.win();confetti();buzz([30,40,30]);if(m)toast(m)};
const win=m=>{celebrate(EV.card&&EV.card[0](m)?'':m);emit('win',m)};
/* hito a mitad de partida: se celebra y cuenta como victoria, pero el juego sigue */
const milestone=m=>{celebrate(m);emit('win','go')};
for(const[k,h]of[['tap','l'],['move','l'],['pop','l'],['good','l'],['bad','no'],['win','ok'],['lose','no']]){const f=sfx[k];if(f)sfx[k]=(...a)=>{hap(h);if(k==='lose')emit('lose');return f(...a)}}
/* empate: ni victoria ni derrota */
const tie=m=>{hap('l');tone(494,.16,'triangle',.08);tone(440,.22,'triangle',.08,0,.15);if(!(EV.tie&&EV.tie.length))toast(m||'Empate');emit('tie',m)};
/* récord: devuelve true si es nuevo; lower=true para tiempos o movimientos */
const record=(k,v,lower)=>{const b=store.get(k,0);if(!b||(lower?v<b:v>b)){store.set(k,v);if(b)emit('record',k);return true}return false};

/* fin de una partida con marca: guarda el récord, suena y avisa a la app para que enseñe la tarjeta común.
   o: {key, unit:[singular,plural], lower, title, note, prev, good, fmt} · prev: la marca que había al empezar, si se guarda sobre la marcha · devuelve la mejor marca */
const loseFx=sfx.lose;
const finish=(score,o)=>{const b=o.prev!=null?o.prev:store.get(o.key,0),up=score>0&&(!b||(o.lower?score<b:score>b)),kind=up?(b?'rec':'first'):'end';if(up)store.set(o.key,score);
  if(kind==='rec'){sfx.win();confetti();buzz([30,40,30]);emit('record',o.key);emit('win')}else if(o.good||kind==='first'){hap('ok');sfx.good()}else{buzz(120);[392,330,262].forEach((f,i)=>tone(f,.25,'sine',.09,0,i*.14))}
  emit('end',Object.assign({},o,{kind,score,best:up?score:b}));return up?score:b};
/* ---- Movimiento: las piezas viajan de donde estaban a donde quedan ---- */
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
/* flip: vuelve a pintar y desliza los elementos con el mismo data-k */
const flip=(root,sel,draw,ms=190)=>{if(calm()){draw();return}const old=new Map();root.querySelectorAll(sel).forEach(e=>{if(e.dataset.k)old.set(e.dataset.k,e.getBoundingClientRect())});draw();let n=0;
  root.querySelectorAll(sel).forEach(e=>{const o=old.get(e.dataset.k);if(!o)return;const r=e.getBoundingClientRect(),dx=o.left-r.left,dy=o.top-r.top;if(Math.abs(dx)+Math.abs(dy)<2)return;const z=+(e.style.zIndex||0)+200;
    e.animate([{transform:`translate(${dx}px,${dy}px)`,zIndex:z},{transform:'none',zIndex:z}],{duration:ms+Math.min(120,Math.hypot(dx,dy)/4),delay:Math.min(6,n++)*8,easing:'cubic-bezier(.25,.8,.3,1)',fill:'backwards'})})};
/* glide: una pieza ya pintada llega desde otra casilla (o pasando por varias) */
const glide=(e,from,ms=200)=>{if(!e||calm())return;const L=(Array.isArray(from)?from:[from]).filter(Boolean);if(!L.length)return;const r=e.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  const K=L.map(f=>{const q=f.getBoundingClientRect();return{transform:`translate(${q.left+q.width/2-cx}px,${q.top+q.height/2-cy}px)`,zIndex:30}});K.push({transform:'none',zIndex:30});
  e.animate(K,{duration:ms*Math.min(4,L.length),easing:L.length>1?'linear':'cubic-bezier(.25,.8,.3,1)'})};
/* arrastrar cartas (o fichas): o.grab(el) devuelve la lista de elementos que se mueven juntos o null;
   o.drop(el,destino) intenta la jugada y devuelve si ha valido. Un toque sin mover sigue siendo un clic. */
const drag=(root,o)=>{let g=null,skip=0;const pt=e=>[e.clientX,e.clientY];
  const end=(e,cancel)=>{if(!g)return;const s=g;g=null;if(!s.on)return;skip=Date.now();s.E.forEach(x=>{x.style.pointerEvents='none'});let ok=false;
    if(!cancel){const r=s.E[0].getBoundingClientRect(),P=[[r.left+r.width/2,r.top+Math.min(r.height,40)/2],pt(e),[r.left+4,r.top+20],[r.right-4,r.top+20]];for(const[x,y]of P){const t=document.elementFromPoint(x,y);if(t&&root.contains(t)&&(ok=o.drop(s.el,t)))break}}
    if(!ok){s.E.forEach(x=>{const m=x.style.transform;x.style.transform='';x.style.zIndex=x.dataset.z0||'';x.style.pointerEvents='';x.classList.remove('lift');if(!calm())x.animate([{transform:m},{transform:'none'}],{duration:180,easing:'cubic-bezier(.25,.8,.3,1)'})});if(!cancel){sfx.bad()}}};
  root.addEventListener('pointerdown',e=>{if(g||e.button)return;const el=o.sel?e.target.closest(o.sel):e.target;if(!el||!root.contains(el))return;const E=o.grab(el);if(!E||!E.length)return;g={id:e.pointerId,el,E,x:e.clientX,y:e.clientY,on:false}});
  const mv=e=>{if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.on){if(Math.hypot(dx,dy)<7)return;g.on=true;g.E.forEach((x,i)=>{x.dataset.z0=x.style.zIndex;x.style.zIndex=500+i;x.classList.add('lift')});sfx.tap()}g.E.forEach(x=>x.style.transform=`translate(${dx}px,${dy}px)`)};
  const up=e=>{if(g&&e.pointerId===g.id)end(e)},cc=e=>{if(g&&e.pointerId===g.id)end(e,true)};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',cc);root.addEventListener('touchmove',e=>{if(g)e.preventDefault()},{passive:false});
  root.addEventListener('click',e=>{if(Date.now()-skip<350){e.stopPropagation();e.preventDefault()}},true);
  return()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',cc)}};
/* final de una partida a dos: w = 1, 2 o 0 (empate). Contra la máquina, 1 eres tú */
const settle=(mode,w,o={})=>{if(!w){tie(o.tie||'Empate');return}if(mode==='2p'){ARC.duel&&ARC.duel(w);win(o.msg||'¡'+ARC.gn(ARC.P(w))+'!')}else if(w===1)win(o.win||'¡Has ganado!');else sfx.lose()};
/* marcador con el turno resaltado: lista de [nombre, valor, color] */
const vs=(L,turn,done)=>L.map(([n,v,k],i)=>`<div class="chip${!done&&turn===i+1?' hgon':''}"><b>${v}</b><span>${k?`<i class="dot" style="background:${k}"></i> `:''}${n}</span></div>`).join('');
/* selector de nivel: solo se ve contra la máquina */
const LVS=[['1','Fácil'],['2','Normal'],['3','Difícil']];
const lvl=(el,key,mode,redo,names)=>{const v=store.get(key,'2');const d=$(el,'[data-seg=mode]');d.insertAdjacentHTML('afterend',seg('lv',names||LVS,v));const s=$(el,'[data-seg=lv]');s.hidden=mode()!=='cpu';
  s.onclick=e=>{const x=e.target.closest('button');if(!x||x.classList.contains('on'))return;store.set(key,x.dataset.v);segOn(el,'lv',x.dataset.v);sfx.tap();redo&&redo()};d.addEventListener('click',()=>st0(()=>{s.hidden=mode()!=='cpu'},0));return()=>+store.get(key,'2')};

/* barra de niveles: anterior, siguiente y, al tocar el número, la lista completa.
   o: {i, n, done(i), free(i), go(i), note} · sin o, vuelve a pintarla con lo último */
const lvbar=(box,o)=>{o=o||box._lv;if(!o)return;box._lv=o;const{i,n}=o,fr=k=>k>=0&&k<n&&(!o.free||o.free(k));
  box.innerHTML=`<div class="lvb"><button class="btn" data-l="-1" ${fr(i-1)?'':'disabled'} aria-label="Nivel anterior">‹</button><button class="lvn" aria-label="Elegir nivel"><b>${o.name?o.name(i):'Nivel '+(i+1)}</b><span>de ${n}${o.note?' · '+o.note:o.done&&o.done(i)?' · resuelto':''}</span></button><button class="btn" data-l="1" ${fr(i+1)?'':'disabled'} aria-label="Nivel siguiente">›</button></div>`;
  box.onclick=e=>{const b=e.target.closest('button');if(!b)return;sfx.tap();if(b.dataset.l){o.go(i+ +b.dataset.l);return}
    document.querySelectorAll('.lvs').forEach(x=>x.remove());const d=document.createElement('div');d.className='gsh lvs';d.setAttribute('role','dialog');d.setAttribute('aria-label','Elegir nivel');let h='';for(let k=0;k<n;k++)h+=`<button data-k="${k}" class="${k===i?'on':''}${o.done&&o.done(k)?' hec':''}" ${fr(k)?'':'disabled'}>${k+1}</button>`;
    d.innerHTML=`<div class="gsh-c"><button class="x" aria-label="Cerrar">✕</button><h3>Elige nivel</h3><div class="lvg">${h}</div></div>`;const bye=()=>{d.classList.add('out');st0(()=>d.remove(),200)};
    d.onclick=v=>{const q=v.target.closest('[data-k]');if(q){bye();sfx.tap();if(+q.dataset.k!==i)o.go(+q.dataset.k)}else if(v.target===d||v.target.closest('.x'))bye()};document.body.appendChild(d);const on=d.querySelector('.on');on&&on.scrollIntoView({block:'center'})}};
const I={
  pause:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.4" height="14" rx="1.4"/><rect x="13.6" y="5" width="4.4" height="14" rx="1.4"/></svg>',
  gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.9 1.9M7.4 16.6l-1.9 1.9M18.5 18.5l-1.9-1.9M7.4 7.4 5.5 5.5"/></svg>',
  note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>',
  vib:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4.5 9v6M19.5 9v6"/></svg>',
  star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  snd:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 8.5a5 5 0 0 1 0 7"/><path d="M19.5 6a8.5 8.5 0 0 1 0 12"/></svg>',
  mute:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
  help:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.6"/><circle cx="12" cy="16.8" r=".6" fill="currentColor"/></svg>',
  up:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 5l8 11H4z"/></svg>',
  down:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 19L4 8h16z"/></svg>',
  left:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 12l11-8v16z"/></svg>',
  right:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 12L8 20V4z"/></svg>',
  rot:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/></svg>',
  drop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>'};

return{store,shuf,clamp,$,fmt,seg,segOn,chip,head,MODE,col,stage,swipe,norm,buzz,sfx,setMute,isMuted:()=>muted,P:(i,alt)=>{const n=(store.get('names',['',''])[i-1]||'').replace(/[<>&"]/g,'').trim();return n||alt||'Jugador '+i},confetti,toast,win,milestone,tie,now,celebrate,setVol,setMusic,getVol:()=>vol,on,emit,record,finish,settle,vs,flip,glide,drag,lvl,lvbar,LVS,calm,freeze,isFrozen:()=>frozen,after0:st0,again:null,I,G:{},keyH:null,cur:''};
})();
{const me=n=>typeof n==='string'&&/^Tú(\s|$)/.test(n);ARC.tt=(n,s)=>me(n)?(s?'Empiezas tú':'Te toca')+n.slice(2):(s?'Empieza ':'Turno de ')+String(n).replace(/^La máquina/,'la máquina');ARC.gn=n=>me(n)?'Ganas tú'+n.slice(2):'Gana '+String(n).replace(/^La máquina/,'la máquina');}
/* «La máquina gana» / «Ganas»: en segunda persona se omite el pronombre */
ARC.vb=(n,a,b)=>/^Tú(\s|$)/.test(String(n))?b[0].toUpperCase()+b.slice(1):n+' '+a;
ARC.low=n=>String(n).replace(/^La máquina/,'la máquina');
