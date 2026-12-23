/* Pase completo: 10 juegos gratis, una partida de prueba en el resto y un pago único.
   Solo actúa en la app de las tiendas; en la web hay una vista previa con compra simulada. */
(()=>{
const A=ARC,{store,sfx,G}=A;
const PID='es.arcadedeabordo.app.pase';
const FREE=['sol','minas','hang','snake','mem','ttt','c4','rev','pipes','fruit'];
const TRY_MIN=120,TRY_MAX=1200; /* segundos: la prueba acaba con el primer resultado a partir de 2 min, o al salir pasados 20 */
const native=(()=>{try{return !!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())}catch(e){return false}})();
const NP=()=>{try{return Capacitor.Plugins.NativePurchases||null}catch(e){return null}};
const preview=()=>!native&&store.get('venta',false);
const on=()=>native||preview();
/* la vista previa usa claves propias para no mezclarse con una compra real */
const K=k=>native?k:k+'_demo';
const has=()=>!!store.get(K('pase'),false);
const trials=()=>store.get(K('prueba'),{})||{};
const daily=()=>A.daily?A.daily():'';
const state=id=>!on()||has()||FREE.includes(id)||id===daily()?'open':(trials()[id]||{}).end?'used':'trial';
const tryables=()=>Object.keys(G).filter(id=>state(id)!=='used');

/* ---- partida de prueba en curso ---- */
let cur=null,sec=0,tm=null,over=false;
const save=end=>{const t=trials(),o=t[cur]||{s:0};o.s+=sec;sec=0;if(end)o.end=1;t[cur]=o;store.set(K('prueba'),t);return o};
const enter=id=>{leave();over=false;if(state(id)!=='trial')return;cur=id;sec=0;tm=setInterval(()=>{if(document.visibilityState==='visible'&&++sec>=5)save()},1000)};
const leave=()=>{if(!cur)return;clearInterval(tm);const o=save();if(!over&&o.s>=TRY_MAX)save(true);cur=null;over=false};
const result=()=>{if(!cur||over)return;if(save().s<TRY_MIN)return;over=true;save(true);A.emit('trialend',cur)};
for(const ev of['win','lose','tie','end'])A.on(ev,result);

/* ---- tienda ---- */
let price=null,pstate='idle';
const loadPrice=async()=>{if(!native){price='4,99 €';pstate='ok';return}if(price||pstate==='load')return;const n=NP();if(!n){pstate='err';return}pstate='load';paint();
  try{const r=await n.getProduct({productIdentifier:PID,productType:'inapp'});price=r.product.priceString;pstate='ok'}catch(e){pstate='err'}paint()};
const mine=t=>t&&t.productIdentifier===PID&&!t.revocationDate&&(t.purchaseState==null||String(t.purchaseState)==='1');
const grant=quiet=>{if(has())return;store.set(K('pase'),true);A.emit('pase',true);if(!quiet)done()};
/* pregunta a la tienda si esta cuenta ya tiene el pase; no quita nada si falla o no hay conexión */
const sync=async quiet=>{const n=NP();if(!native||!n)return has();try{const r=await n.getPurchases({productType:'inapp',onlyCurrentEntitlements:true});if((r.purchases||[]).some(mine))grant(quiet)}catch(e){}return has()};
let busy=false;
const buy=async()=>{if(busy)return;busy=true;paint();
  if(!native){setTimeout(()=>{busy=false;grant()},900);return}
  try{const t=await NP().purchaseProduct({productIdentifier:PID,productType:'inapp',quantity:1});busy=false;if(mine(t))grant();else if(!await sync())note('La compra está pendiente. El pase se activará solo cuando se apruebe.')}
  catch(e){busy=false;const m=String(e&&e.code||'')+' '+String(e&&e.message||e);
    if(/pending/i.test(m))note('La compra está pendiente. El pase se activará solo cuando se apruebe.');
    else if(/ALREADY_OWNED/i.test(m)){if(!await sync())note('Tu cuenta ya tiene el pase. Prueba con «Restaurar compra».')}
    else if(!/cancel/i.test(m)&&!await sync())note('No se ha podido completar la compra. Comprueba tu conexión e inténtalo de nuevo.')}
  paint()};
const restore=async()=>{if(busy)return;busy=true;paint();let bad=false;
  if(native){try{await NP().restorePurchases();}catch(e){bad=!/cancel/i.test(String(e&&e.message||e))}await sync()}
  busy=false;paint();if(!has())note(!native?'En la vista previa no hay compras que restaurar.':bad?'No se ha podido consultar la tienda. Comprueba tu conexión.':'No hay ninguna compra del pase en esta cuenta.')};

/* ---- hoja de compra: una tarjeta de embarque ---- */
let el=null,forId='',back=null;
const say=m=>{const p=el&&el.querySelector('.psx-n');if(p){p.textContent=m;p.hidden=!m}};
const note=m=>{if(el)say(m);else A.toast(m)};
const close=()=>{if(!el)return;const e=el;el=null;e.classList.add('out');setTimeout(()=>e.remove(),220);document.removeEventListener('keydown',esc,true);if(back&&back.isConnected)back.focus({preventScroll:true})};
const esc=e=>{if(e.key==='Escape'){e.stopPropagation();close()}};
const paint=()=>{if(!el)return;const b=el.querySelector('[data-a=buy]'),r=el.querySelector('[data-a=res]');if(!b)return;b.disabled=busy||pstate==='load';if(r)r.disabled=busy;
  b.textContent=busy?'Un momento…':pstate==='load'?'Consultando el precio…':pstate==='err'?'Volver a intentar':`Conseguir por ${price}`;
  if(pstate==='err'&&!busy)say('Para comprar necesitas conexión. Después, todo funciona en modo avión.')};
const shell=inner=>{const o=document.createElement('div');o.className='psx';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Pase completo');o.innerHTML=`<div class="psx-c" tabindex="-1">${inner}</div>`;return o};
const sheet=id=>{if(!on())return;if(el){el.remove();el=null}else back=document.activeElement;forId=G[id]?id:'';const g=G[forId],used=g&&state(forId)==='used';
  const S=['chess','sudoku','n2048','word','mahjong','spider'].filter(x=>x!==forId).slice(0,4);if(g)S.splice(2,0,forId);else S.push('blocks');
  el=shell(`<button class="x" data-a="x" aria-label="Cerrar">✕</button>
    <div class="psx-s" aria-hidden="true">${S.map((k,i)=>`<span class="gsk" style="--ac:var(--${G[k].ac});--r:${[-9,6,-3,8,-6][i]}deg">${A.art?A.art(k):''}</span>`).join('')}</div>
    <h3>Pase completo</h3>
    <p class="psx-w"></p>
    <ul><li>Los 100 juegos sin límite, y los que añadamos</li><li>Un solo pago, para siempre</li><li>Sin anuncios ni suscripción</li></ul>
    <div class="psx-t"><p class="psx-n" role="status" hidden></p>
    <button class="btn pri" data-a="buy"></button>
    <div class="psx-l"><button data-a="res">Restaurar compra</button><button data-a="x">Ahora no</button></div>${native?'':'<small>Vista previa: la compra es simulada y no se cobra nada.</small>'}</div>`);
  el.querySelector('.psx-w').textContent=used?`Has terminado tu partida de prueba de ${g.name}. Con el pase puedes seguir jugando.`:'Tienes 10 juegos gratis, el juego del día y una partida de prueba en cada uno de los demás.';
  el.onclick=e=>{if(e.target===el){close();return}const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a;if(a==='x'){sfx.tap();close()}else if(a==='res'){sfx.tap();say('');restore()}else{sfx.tap();say('');if(pstate==='err'){pstate='idle';loadPrice()}else buy()}};
  document.body.appendChild(el);document.addEventListener('keydown',esc,true);el.firstElementChild.focus({preventScroll:true});paint();loadPrice().then(paint)};
const done=()=>{const id=forId;if(!el){A.celebrate('¡Pase completo activado!');return}A.celebrate('');
  el.querySelector('.psx-c').innerHTML=`<div class="psx-s" aria-hidden="true"><span class="psx-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg></span></div><h3>¡Todo tuyo!</h3><p class="psx-w">El pase completo está activado en este dispositivo. Ya puedes jugar a los 100 juegos, también sin conexión.</p><div class="psx-t"><button class="btn pri" data-k="1"></button></div>`;
  const b=el.querySelector('[data-k]');b.textContent=id?'Jugar a '+G[id].name:'Ver los juegos';b.onclick=e=>{e.stopPropagation();close();A.emit('paseplay',id)};b.focus({preventScroll:true})};

/* al abrir la app y al volver a ella se comprueba la compra (reinstalación, otro dispositivo, pago pendiente) */
if(native){setTimeout(()=>{sync(true);loadPrice()},1200);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!busy&&!has())sync(!el)});
  try{const n=NP();n&&n.addListener&&n.addListener('transactionUpdated',t=>{if(mine(t)&&!busy)grant(!el)})}catch(e){}}
addEventListener('pagehide',()=>{if(cur)save()});

A.pase={FREE,PID,native,on,has,state,enter,leave,sheet,restore,close,tryables,over:()=>over,
  /* claves que ni se copian ni se borran con el progreso */
  KEEP:['arc_pase','arc_prueba','arc_pase_demo','arc_prueba_demo','arc_venta'],
  setPreview:v=>{store.set('venta',!!v);['arc_pase_demo','arc_prueba_demo'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});A.emit('pase',false)}};
})();
