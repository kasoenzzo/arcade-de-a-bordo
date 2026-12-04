(() => {
'use strict';
const CATS = [
  ['bar',       'De barra de bar',    '🍺', '#ffc93c'],
  ['historias', 'Clásicos con historia', '📖', '#ff9f6b'],
  ['negro',     'Humor negro',        '⚰️', '#b9b4c7'],
  ['picantes',  'Picantes',           '🌶️', '#ff7a7a'],
  ['pareja',    'Matrimonio y suegras', '💍', '#ff8fb1'],
  ['medicos',   'Doctor, doctor',     '🩺', '#62a8ff'],
  ['trabajo',   'Oficina y jefes',    '💼', '#b18cff'],
  ['avion',     'Aviones y viajes',   '✈️', '#8ecbff'],
  ['animales',  'Animales',           '🐾', '#9be15d'],
  ['jaimito',   'Jaimito y el cole',  '🎒', '#4fd1a5'],
  ['cortos',    'Rápidos',            '⚡', '#f7e463'],
].filter(c => window.J && J[c[0]]).map(([id, name, emoji, color]) => ({ id, name, emoji, color }));
const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));

const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
const ALL = [];
for (const c of CATS) {
  const R = (window.JR && JR[c.id]) || '';
  J[c.id].trim().split(/\n\s*\n/).forEach((raw, i) => {
    raw = raw.trim(); if (!raw) return;
    let f = R[i] === undefined ? 2 : +R[i];
    const m = raw.match(/^\[(\d)\]\s*/); if (m) { f = +m[1]; raw = raw.slice(m[0].length); }
    if (f === 0) return;
    const [q, a] = raw.split(' || ');
    ALL.push({ id: hash(raw), cat: c.id, f, q: q.trim(), a: a ? a.trim() : null, plain: raw.replace(' || ', ' ').toLowerCase() });
  });
}
const BY_ID = Object.fromEntries(ALL.map(j => [j.id, j]));
const byCat = id => ALL.filter(j => j.cat === id);

/* almacenamiento local (puede fallar en algunos contextos) */
const store = {
  get(k, d) { try { const v = localStorage.getItem('chistes:' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('chistes:' + k, JSON.stringify(v)); } catch {} }
};
let favs = new Set(store.get('favs', []));
let seen = new Set(store.get('seen', []));
const saveFavs = () => store.set('favs', [...favs]);
const saveSeen = () => store.set('seen', [...seen]);
const today = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
let days = store.get('days', []); if (!days.includes(today())) { days.push(today()); days = days.slice(-400); store.set('days', days); }
let daily = store.get('daily', { d: today(), n: 0 }); if (daily.d !== today()) daily = { d: today(), n: 0 };
let rates = store.get('rates', {});

const $app = document.getElementById('app');
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const k = Math.random() * (i + 1) | 0; [a[i], a[k]] = [a[k], a[i]]; } return a; };
const wshuffle = a => a.map(j => [Math.pow(Math.random(), 1 / ((j.f || 2) ** 2)), j]).sort((x, y) => y[0] - x[0]).map(x => x[1]);
const unseenFirst = list => { const u = wshuffle(list.filter(j => !seen.has(j.id))), s = wshuffle(list.filter(j => seen.has(j.id))); return u.concat(s); };
const FUN = { 3: ['🤣', 'Carcajada'], 2: ['😂', 'Risa'], 1: ['🙂', 'Sonrisa'] };

function toast(msg) {
  const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1600);
}
function burst(x, y, set = ['😂', '🤣', '😆', '✨']) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 9; i++) {
    const e = document.createElement('div'); e.className = 'burst'; e.textContent = set[i % set.length];
    const ang = Math.random() * Math.PI * 2, d = 70 + Math.random() * 90;
    e.style.left = x - 13 + 'px'; e.style.top = y - 13 + 'px';
    e.style.setProperty('--x', Math.cos(ang) * d + 'px'); e.style.setProperty('--y', Math.sin(ang) * d - 40 + 'px');
    e.style.setProperty('--r', (Math.random() * 120 - 60) + 'deg');
    document.body.appendChild(e); setTimeout(() => e.remove(), 1000);
  }
}
function haptic() { try { navigator.vibrate && navigator.vibrate(12); } catch {} }

/* formato del texto: los diálogos con raya */
function fmt(text) {
  return text.split('\n').map(l => {
    const d = /^- /.test(l);
    return `<p class="${d ? 'd' : ''}">${esc(d ? '—' + l.slice(2) : l)}</p>`;
  }).join('');
}

/* ---------- Portada ---------- */
function home() {
  document.body.dataset.view = 'home';
  const v = window.HOMES && HOMES[CH.variant()]; if (v) { document.title = 'Chistes de a bordo'; v(); return; }
  document.title = 'Chistes de a bordo';
  const read = ALL.filter(j => seen.has(j.id)).length;
  $app.innerHTML = `
  <section class="hero">
    <div class="logo">JA</div>
    <h1>Chistes <span>de a bordo</span></h1>
    <p class="sub">Para reírse a 10.000 metros, sin conexión</p>
    <div class="stats"><span class="pill"><b>${ALL.length}</b> chistes</span><span class="pill"><b>${read}</b> leídos</span><span class="pill"><b>${favs.size}</b> ★</span></div>
  </section>
  <button class="big" data-go="azar">🎲 Un chiste al azar</button>
  <div class="row2">
    <button class="ghost" data-go="favs">⭐ Favoritos</button>
    <button class="ghost" data-go="buscar">🔎 Buscar</button>
  </div>
  <h2>Categorías</h2>
  <div class="cats">${CATS.map(c => {
    const l = byCat(c.id), s = l.filter(j => seen.has(j.id)).length;
    return `<button class="cat${s ? ' has-bar' : ''}" style="--c:${c.color}" data-go="c-${c.id}">
      <span class="e">${c.emoji}</span><span class="n">${c.name}</span><span class="k">${l.length} chistes${s ? ` · ${s} leídos` : ''}</span>
      ${s ? `<span class="bar"><i style="width:${Math.round(s / l.length * 100)}%"></i></span>` : ''}</button>`;
  }).join('')}</div>
  <p class="foot">Funciona sin internet · ${read ? '<button id="reset">Empezar de cero los leídos</button>' : 'Desliza las tarjetas para pasar de chiste'}</p>`;
  const r = document.getElementById('reset');
  if (r) r.onclick = () => { seen.clear(); saveSeen(); home(); toast('Leídos a cero'); };
}

/* ---------- Lector ---------- */
let deck = [], idx = 0, revealed = false, deckTitle = '', deckSub = '', deckColor = '';
function openDeck(list, title, sub, color, startId) {
  deck = list; deckTitle = title; deckSub = sub; deckColor = color;
  idx = Math.max(0, startId ? deck.findIndex(j => j.id === startId) : 0);
  if (!deck.length) {
    document.body.dataset.view = 'reader';
    $app.innerHTML = `${topBar(title, '')}<p class="empty">Todavía no tienes favoritos.<br>Toca ☆ en un chiste para guardarlo aquí.</p>`;
    bindTop(); return;
  }
  renderReader();
}
const topBar = (t, s) => `<div class="top"><button class="back" data-go="inicio" aria-label="Volver">‹</button><div class="t"><b>${esc(t)}</b><span>${esc(s)}</span></div></div>`;
function bindTop() {}

function renderReader() {
  document.body.dataset.view = 'reader';
  document.title = deckTitle + ' · Chistes de a bordo';
  $app.innerHTML = `${topBar(deckTitle, deckSub)}
  <div class="stage" id="stage"></div>
  <div class="nav">
    <button class="prev" aria-label="Anterior">←</button>
    <button class="fav" aria-label="Favorito">☆</button>
    <button class="next">Otro →</button>
    <button class="share" aria-label="Compartir">⤴</button>
  </div>
  <p class="hint">Desliza la tarjeta o usa las flechas</p>`;
  $app.querySelector('.prev').onclick = () => go(-1);
  $app.querySelector('.next').onclick = () => go(1);
  $app.querySelector('.fav').onclick = e => toggleFav(e);
  $app.querySelector('.share').onclick = share;
  drawCard(true);
}
function drawCard(first) {
  const j = deck[idx], c = CAT[j.cat], st = document.getElementById('stage');
  revealed = !j.a;
  st.innerHTML = `<article class="card${first ? '' : ' in'}" style="--c:${c.color}">
    <div class="tags"><span class="tag">${c.emoji} ${c.name}</span><span class="fun f${j.f}" title="Lo gracioso que es">${FUN[j.f][0]} ${FUN[j.f][1]}</span></div>
    <div class="txt"><div class="in">${j.a ? `<div class="q">${esc(j.q)}</div><div class="ans"><button class="reveal">Ver respuesta 👀</button></div>` : fmt(j.q)}</div></div>
    <div class="num">${idx + 1} / ${deck.length}</div></article>`;
  const card = st.firstElementChild;
  if (j.a) {
    card.querySelector('.reveal').onclick = e => { e.stopPropagation(); reveal(e); };
    card.onclick = e => { if (!revealed && !card.dragged) reveal(e); };
  }
  swipe(card);
  if (!j.a) markSeen(j);
  const f = $app.querySelector('.fav'); const on = favs.has(j.id);
  f.textContent = on ? '★' : '☆'; f.classList.toggle('on', on);
  $app.querySelector('.prev').style.opacity = idx ? 1 : .35;
}
function reveal(e) {
  const j = deck[idx]; if (revealed) return; revealed = true;
  const box = document.querySelector('.card .ans'); box.innerHTML = `<div class="a">${esc(j.a)}</div>`;
  markSeen(j); haptic();
  const r = box.getBoundingClientRect(); burst(e && e.clientX ? e.clientX : r.left + 60, r.top + 20);
}
function markSeen(j) { if (!seen.has(j.id)) { seen.add(j.id); saveSeen(); daily.n++; store.set('daily', daily); } }
function go(d) {
  const n = idx + d;
  if (n < 0) { toast('Este es el primero'); return; }
  const card = document.querySelector('.card');
  if (n >= deck.length) {
    // fin del mazo: se baraja de nuevo
    deck = shuffle(deck); idx = 0; toast('¡Te los has leído todos! Barajo otra vez');
  } else idx = n;
  if (card) { card.classList.add(d > 0 ? 'out-l' : 'out-r'); setTimeout(() => drawCard(false), 180); } else drawCard(false);
}
function toggleFav(e) {
  const j = deck[idx];
  if (favs.has(j.id)) { favs.delete(j.id); toast('Quitado de favoritos'); }
  else { favs.add(j.id); toast('Guardado en favoritos'); const r = e.currentTarget.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, ['⭐', '💛', '✨']); haptic(); }
  saveFavs();
  const f = $app.querySelector('.fav'), on = favs.has(j.id); f.textContent = on ? '★' : '☆'; f.classList.toggle('on', on);
}
async function share() {
  const j = deck[idx];
  const text = (j.a ? j.q + '\n' + j.a : j.q).replace(/^- /gm, '—');
  try {
    if (navigator.share) { await navigator.share({ text }); return; }
  } catch (err) { if (err && err.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('Copiado'); }
  catch { toast('No se ha podido copiar'); }
}
function swipe(card) {
  let x0 = null, y0 = 0, dx = 0, lock = null;
  card.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; dx = 0; lock = null; card.dragged = false; });
  card.addEventListener('pointermove', e => {
    if (x0 === null) return;
    dx = e.clientX - x0; const dy = e.clientY - y0;
    if (lock === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (lock === 'x') { card.dragged = true; card.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)`; }
  });
  const end = () => {
    if (x0 === null) return; x0 = null;
    if (lock === 'x' && Math.abs(dx) > 80) { card.style.transform = ''; go(dx < 0 ? 1 : -1); }
    else { card.style.transition = 'transform .2s'; card.style.transform = ''; setTimeout(() => { card.style.transition = ''; }, 200); }
    setTimeout(() => { card.dragged = false; }, 0);
  };
  card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
}

/* ---------- Búsqueda ---------- */
function search() {
  document.body.dataset.view = 'reader';
  document.title = 'Buscar · Chistes de a bordo';
  $app.innerHTML = `${topBar('Buscar', ALL.length + ' chistes')}<input class="search" type="search" placeholder="Busca una palabra: pato, jefe, avión…" autocomplete="off"><div class="list" id="res"></div>`;
  const inp = $app.querySelector('.search'), res = document.getElementById('res');
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const run = () => {
    const q = norm(inp.value.trim()); store.set('q', inp.value);
    if (q.length < 2) { res.innerHTML = '<p class="empty">Escribe al menos dos letras</p>'; return; }
    const hits = ALL.filter(j => norm(j.plain).includes(q));
    if (!hits.length) { res.innerHTML = '<p class="empty">Nada por aquí. Prueba otra palabra.</p>'; return; }
    const hl = s => { const n = norm(s); const i = n.indexOf(q); const t = s.length > 130 ? s.slice(0, 130) + '…' : s;
      return i >= 0 && i + q.length <= t.length ? esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)) : esc(t); };
    res.innerHTML = `<p class="hint" style="margin:0">${hits.length} resultado${hits.length > 1 ? 's' : ''}</p>` + hits.slice(0, 80).map(j =>
      `<button class="item" style="--c:${CAT[j.cat].color}" data-id="${j.id}"><small>${CAT[j.cat].emoji} ${CAT[j.cat].name}</small>${hl(j.q.replace(/^- /gm, '—').replace(/\n/g, ' '))}</button>`).join('');
    res.querySelectorAll('.item').forEach(b => b.onclick = () => {
      openDeck(hits, 'Búsqueda', '«' + inp.value.trim() + '»', '', b.dataset.id);
    });
  };
  inp.value = store.get('q', ''); inp.oninput = run; run();
  setTimeout(() => inp.focus(), 50);
}

/* ---------- API para las portadas ---------- */
const LEVELS = [[0, 'Pasajero serio'], [10, 'Sonrisa tímida'], [40, 'Risueño'], [100, 'Bromista oficial'], [200, 'Cómico de a bordo'], [320, 'Leyenda del chiste'], [ALL.length, 'Rey de la carcajada']];
window.CH = {
  ALL, CATS, CAT, byCat, FUN, seen, favs, store, esc, fmt, toast, burst, haptic, shuffle, today,
  nav: h => nav(h), unseenFirst,
  play: (list, title, sub, startId) => { document.body.dataset.view = 'reader'; cur = 'x'; openDeck(list, title, sub, '', startId); },
  markSeen: j => markSeen(j),
  toggleFav: j => { favs.has(j.id) ? favs.delete(j.id) : favs.add(j.id); saveFavs(); return favs.has(j.id); },
  readCount: () => ALL.filter(j => seen.has(j.id)).length,
  catRead: id => byCat(id).filter(j => seen.has(j.id)).length,
  daily: () => daily.n,
  days: () => days.slice(),
  streak: () => { let n = 0; const d = new Date(); while (days.includes(today(d))) { n++; d.setDate(d.getDate() - 1); } return n; },
  jokeOfDay: () => { const d = new Date(); const k = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5); const qa = ALL.filter(j => j.a); return qa[(k * 7919) % qa.length]; },
  level: () => { const r = ALL.filter(j => seen.has(j.id)).length; let i = 0; while (i < LEVELS.length - 1 && r >= LEVELS[i + 1][0]) i++; const nx = LEVELS[i + 1]; return { name: LEVELS[i][1], i, next: nx ? nx[1] : null, from: LEVELS[i][0], to: nx ? nx[0] : r, read: r }; },
  rate: (j, v) => { if (v) { rates[j.id] = v; store.set('rates', rates); } return rates[j.id] || 0; },
  rates: () => rates,
  resetSeen: () => { seen.clear(); saveSeen(); },
  variant: () => { const q = +new URLSearchParams(location.search).get('portada'); const v = q || store.get('home', 2); return v === 3 ? 3 : (q && window.HOMES[q] ? q : 2); },
  setVariant: n => { store.set('home', n); render('inicio'); }
};

/* ---------- Rutas (nombres simples: #azar, #favs, #buscar, #c-medicos) ---------- */
let cur = null;
function render(h) {
  cur = h; let m;
  if (h === 'azar') openDeck(unseenFirst(ALL), 'Al azar', 'Todas las categorías', '');
  else if (h === 'favs') openDeck(ALL.filter(j => favs.has(j.id)).reverse(), 'Favoritos', favs.size + ' guardados', '');
  else if (h === 'buscar') search();
  else if (h === 'top') openDeck(unseenFirst(ALL.filter(j => j.f === 3)), '🤣 Los más graciosos', ALL.filter(j => j.f === 3).length + ' carcajadas', '');
  else if ((m = h.match(/^c-(\w+)$/)) && CAT[m[1]]) { const c = CAT[m[1]]; openDeck(unseenFirst(byCat(c.id)), c.emoji + ' ' + c.name, byCat(c.id).length + ' chistes', c.color); }
  else { cur = 'inicio'; home(); }
  window.scrollTo(0, 0);
}
function nav(h) {
  render(h);
  try { const want = h === 'inicio' ? '' : '#' + h; if (location.hash !== want) { if (want) location.hash = want; else history.pushState(null, '', location.pathname + location.search); } } catch {}
}
const fromHash = () => (location.hash || '').replace(/^#\/?/, '').replace('/', '-') || 'inicio';
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { e.preventDefault(); nav(b.dataset.go); } });
document.addEventListener('keydown', e => {
  if (!document.querySelector('.card')) return;
  if (e.key === 'ArrowRight') go(1);
  else if (e.key === 'ArrowLeft') go(-1);
  else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); revealed ? go(1) : reveal(); }
});
const sync = () => { const h = fromHash(); if (h !== cur) render(h); };
window.addEventListener('hashchange', sync);
window.addEventListener('popstate', sync);
render(fromHash());

/* modo sin conexión */
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
})();
