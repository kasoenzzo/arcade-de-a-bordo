/* Núcleo compartido: almacenamiento, sonido, efectos y utilidades */
window.ARC=(()=>{
const store={get(k,d){try{const v=localStorage.getItem('arc_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{if(/best/.test(k)&&typeof v==='number'&&window.ARC&&ARC.emit){const o=localStorage.getItem('arc_'+k);if(o!=null&&+o&&+o!==v)ARC.emit('record',k)}localStorage.setItem('arc_'+k,JSON.stringify(v))}catch(e){}}};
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
const swipe=(node,fn,tap)=>{let t0=null;node.addEventListener('touchstart',e=>{t0=e.touches[0]},{passive:true});
  node.addEventListener('touchend',e=>{if(!t0)return;const t=e.changedTouches[0],dx=t.clientX-t0.clientX,dy=t.clientY-t0.clientY;t0=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<24){tap&&tap();return}fn(Math.abs(dx)>Math.abs(dy)?(dx>0?1:0):(dy>0?3:2))});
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
const unlock=()=>{try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)()}if(ac.state==='suspended')ac.resume();if(store.get('music',false))music(true)}catch(e){ac=null}};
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
addEventListener('pointerdown',unlock,{passive:true});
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
for(const[k,h]of[['tap','l'],['move','l'],['pop','l'],['good','l'],['bad','no'],['win','ok'],['lose','no']]){const f=sfx[k];if(f)sfx[k]=(...a)=>{hap(h);if(k==='lose')emit('lose');return f(...a)}}
/* récord: devuelve true si es nuevo; lower=true para tiempos o movimientos */
const record=(k,v,lower)=>{const b=store.get(k,0);if(!b||(lower?v<b:v>b)){store.set(k,v);return true}return false};

const I={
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

return{store,shuf,clamp,$,fmt,seg,segOn,chip,head,MODE,col,stage,swipe,norm,buzz,sfx,setMute,isMuted:()=>muted,P:(i,alt)=>{const n=(store.get('names',['',''])[i-1]||'').trim();return n||alt||'Jugador '+i},confetti,toast,win,celebrate,setVol,setMusic,getVol:()=>vol,on,emit,record,I,G:{},keyH:null,cur:''};
})();
{const me=n=>typeof n==='string'&&/^Tú(\s|$)/.test(n);ARC.tt=(n,s)=>me(n)?(s?'Empiezas tú':'Te toca')+n.slice(2):(s?'Empieza ':'Turno de ')+String(n).replace(/^La máquina/,'la máquina');ARC.gn=n=>me(n)?'Ganas tú'+n.slice(2):'Gana '+String(n).replace(/^La máquina/,'la máquina');}
/* «La máquina gana» / «Ganas»: en segunda persona se omite el pronombre */
ARC.vb=(n,a,b)=>/^Tú(\s|$)/.test(String(n))?b[0].toUpperCase()+b.slice(1):n+' '+a;
ARC.low=n=>String(n).replace(/^La máquina/,'la máquina');
