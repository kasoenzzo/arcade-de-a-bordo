/* Cinco portadas para Chistes de a bordo */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const app = () => document.getElementById('app');
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;

/* bloque de chiste con botón de revelar */
function jokeBlock(j, btn = 'Ver respuesta 👀') {
  if (!j) return '';
  return j.a
    ? `<div class="q">${CH.esc(j.q)}</div><div class="ansbox"><button class="reveal2" data-rev="${j.id}">${btn}</button></div>`
    : `<div class="txt">${CH.fmt(j.q)}</div>`;
}
function bindReveal(root, onDone) {
  root.querySelectorAll('[data-rev]').forEach(b => b.onclick = e => {
    const j = CH.ALL.find(x => x.id === b.dataset.rev); const box = b.parentElement;
    box.innerHTML = `<div class="ans2">${CH.esc(j.a)}</div>`;
    CH.markSeen(j); CH.haptic(); CH.burst(e.clientX, e.clientY);
    onDone && onDone(j);
  });
}
const go = h => CH.nav(h);
const randomAll = () => CH.play(CH.unseenFirst(CH.ALL), 'Al azar', 'Todas las categorías');

/* selector de portadas: solo en la vista previa (fuera de GitHub Pages) */
const preview = () => true;
const swHTML = n => preview() ? `<span class="sw2">${[2, 3].map(i => `<button class="${i === n ? 'on' : ''}" data-v="${i}">${i}</button>`).join('')}</span>` : '';
document.addEventListener('click', e => { const b = e.target.closest('.sw2 [data-v]'); if (b) { CH.setVariant(+b.dataset.v); window.scrollTo(0, 0); } });
function switcher() { const s = document.querySelector('.sw'); if (s) s.remove(); }
function setup(n) { document.body.dataset.home = n; switcher(n); }

/* ========== 1 · VENTANILLA ========== */
function v1() {
  setup(1);
  const j = CH.jokeOfDay(), unread = CH.ALL.length - CH.readCount();
  const stars = Array.from({ length: 40 }, () => `<i class="st" style="left:${Math.random() * 100}%;top:${Math.random() * 60}%;animation-delay:${(Math.random() * 3).toFixed(1)}s;opacity:${(.3 + Math.random() * .7).toFixed(2)}"></i>`).join('');
  const clouds = n => `<div class="v1-clouds ${n}">${'<i></i>'.repeat(8)}</div>`;
  app().innerHTML = `
  <section class="v1-sky bleed htop">${stars}
    <div class="v1-win"><div class="v1-pane"><div class="v1-moon"></div>${clouds('a')}${clouds('b')}<div class="v1-wing"><b></b></div><div class="v1-blind"></div></div></div>
    <h1>Chistes <span>de a bordo</span></h1>
    <p>Altitud 10.000 m · Risas sin límite · Sin wifi</p>
    <div class="v1-sign"><i>💺</i> Abróchense: quedan ${unread} chistes sin leer</div>
  </section>
  <section class="v1-pa">
    <div class="h"><b>🔔</b> Les habla el comandante · chiste del día</div>
    ${jokeBlock(j, 'Respuesta, comandante 👀')}
  </section>
  <section class="v1-con">
    <button class="call" data-a="rand"><b>🙋</b>Llamar: un chiste</button>
    <button data-go="favs"><b>⭐</b>Favoritos</button>
    <button data-go="buscar"><b>🔎</b>Buscar</button>
  </section>
  <h2 class="sec">Carta de a bordo</h2>
  <div class="v1-cats">${CH.CATS.map((c, i) => { const n = CH.byCat(c.id).length, r = CH.catRead(c.id);
    return `<button class="v1-cat" style="--c:${c.color}" data-go="c-${c.id}"><span class="r">${i + 1}${'ABCDEF'[i % 6]}</span><span class="e">${c.emoji}</span><span class="n">${c.name}</span><span class="k">${r ? r + ' de ' + n : n + ' chistes'}</span><span class="bar"><i style="width:${pct(r, n)}%"></i></span></button>`; }).join('')}</div>`;
  bindReveal(app());
  app().querySelector('[data-a=rand]').onclick = randomAll;
}

/* ---------- Sonido (sintetizado, funciona sin conexión) ---------- */
const SND = (() => {
  let ctx = null;
  const on = () => !CH.store.get('mute', false);
  const ac = () => {
    if (!on()) return null;
    try { if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); } if (ctx.state === 'suspended') ctx.resume(); } catch { return null; }
    return ctx;
  };
  const tone = (f, t, d, type = 'square', v = .06, f2) => { const c = ac(); if (!c) return; const t0 = c.currentTime + t;
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .005); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + d + .02); };
  let nb = null;
  const noise = (t, d, v = .1, hp = 1000, lp = 12000) => { const c = ac(); if (!c) return; const t0 = c.currentTime + t;
    if (!nb) { nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), h = c.createBiquadFilter(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb;
    h.type = 'highpass'; h.frequency.value = hp; l.type = 'lowpass'; l.frequency.value = lp;
    g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); s.connect(h).connect(l).connect(g).connect(c.destination); s.start(t0, Math.random() * .5); s.stop(t0 + d + .02); };
  return {
    on, toggle() { CH.store.set('mute', on()); return on(); },
    unlock() { ac(); },
    tick() { tone(1500 + Math.random() * 300, 0, .025, 'square', .025); },
    clunk() { tone(170, 0, .12, 'triangle', .22, 80); noise(0, .06, .08, 600, 3000); },
    lever() { noise(0, .25, .08, 300, 2000); tone(300, 0, .2, 'sawtooth', .03, 120); },
    print() { for (let i = 0; i < 9; i++) noise(i * .055, .03, .06, 2000, 8000); },
    coin() { tone(1900, 0, .12, 'square', .04); tone(2550, .07, .25, 'square', .04); },
    ding() { tone(1320, 0, .5, 'sine', .14); tone(1760, .1, .7, 'sine', .12); },
    jackpot() { [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * .09, .22, 'square', .05)); [0, .3, .6, .9].forEach(t => this.coin && setTimeout(() => this.coin(), t * 1000)); },
    whoosh() { noise(0, .9, .05, 200, 1500); },
    drum(dur = .9) { const n = 16; for (let i = 0; i < n; i++) { const t = dur * (1 - Math.pow(1 - i / n, 1.4)); noise(t, .06, .08 + i * .004, 900, 6000); } },
    rimshot() { tone(190, 0, .12, 'sine', .25, 110); tone(150, .16, .14, 'sine', .25, 90); noise(.34, .9, .12, 5000, 14000); },
    applause(lv = 2) { const n = [0, 8, 26, 60, 110][lv] || 20, d = .8 + lv * .5; for (let i = 0; i < n; i++) noise(Math.random() * d, .03 + Math.random() * .03, .03 + Math.random() * .05, 1200, 9000);
      if (lv >= 3) [0, .25, .5].forEach(t => tone(520 + Math.random() * 200, t + .2, .18, 'sawtooth', .008, 380)); }
  };
})();
const muteBtn = () => `<button class="mute" data-a="mute" aria-label="Sonido">${SND.on() ? '🔊' : '🔇'}</button>`;
function bindMute(root) { const b = root.querySelector('[data-a=mute]'); if (b) b.onclick = () => { const o = SND.toggle(); b.textContent = o ? '🔊' : '🔇'; CH.toast(o ? 'Sonido activado' : 'Sonido desactivado'); }; }
const digits = (n, k = 4) => String(n).padStart(k, '0').split('').map(d => `<i>${d}</i>`).join('');
const FUNL = { 3: '🤣 CARCAJADA', 2: '😂 RISA', 1: '🙂 SONRISA' };

/* ========== 2 · MÁQUINA DE CHISTES ========== */
let m2Last = null;
function v2() {
  setup(2);
  let bet = CH.store.get('bet', 1); if (![1, 3, 4].includes(bet)) bet = 1; const cnt = f => CH.ALL.filter(j => j.f === f).length, ADULT = ['picantes', 'negro', 'pareja'];
  const sym = CH.CATS.map(c => `<div>${c.emoji}</div>`).join('');
  app().innerHTML = `
  <section class="m2 bleed htop">
    <div class="m2-head"><b>★ CASINO DE LA RISA ★</b><span class="hr">${swHTML(2)}${muteBtn()}</span></div>
    <div class="m2-cabw">
      <div class="m2-sign"><div class="m2-bulbs" id="bulbs"></div><small>LA MÁQUINA DE</small><h1>CHISTES</h1></div>
      <div class="m2-cab" id="cab">
        <div class="m2-led"><span id="led">TIRA DE LA PALANCA · TRES IGUALES = PREMIO GORDO · ${CH.ALL.length} CHISTES DENTRO</span></div>
        <div class="m2-glass" id="glass"><div class="m2-reel"><div class="strip">${sym}</div></div><div class="m2-reel"><div class="strip">${sym}</div></div><div class="m2-reel"><div class="strip">${sym}</div></div><div class="m2-line"></div></div>
        <div class="m2-bets" id="bets">${[[1, '🎲', 'Todos'], [3, '🤣', 'Carcajadas'], [4, '🌶️', 'Picante y negro']].map(b => `<button data-b="${b[0]}" class="${bet === b[0] ? 'on' : ''}"><b>${b[1]}</b>${b[2]}</button>`).join('')}</div>
        <button class="m2-spin" id="spin">¡TIRAR!</button>
        <div class="m2-cnt"><div>TIRADAS<b id="c1">${digits(CH.store.get('spins', 0))}</b></div><div>PREMIOS<b id="c2">${digits(CH.store.get('wins', 0), 3)}</b></div><div>LEÍDOS<b>${digits(CH.readCount(), 3)}</b></div></div>
        <div class="m2-tray"></div>
      </div>
      <button class="m2-lever" id="lever" aria-label="Palanca"><span class="base"></span><span class="arm" id="arm"></span></button>
    </div>
    <div class="m2-tk" id="tk"><div class="m2-empty">🎟️ Tu chiste sale impreso por aquí</div></div>
    <section class="m2-pay"><h3>★ TABLA DE PREMIOS ★</h3>
      <div class="r"><b>🍺🍺🍺</b><span><em>Premio gordo:</em> tres iguales dan una carcajada segura de esa categoría y lluvia de monedas</span></div>
      <div class="r"><b>🤣</b><span>Apuesta <em>Carcajadas</em>: solo salen los ${cnt(3)} más graciosos</span></div>
      <div class="r"><b>🌶️</b><span>Apuesta <em>Picante y negro</em>: picantes, humor negro y suegras</span></div>
      <div class="r"><b>🎲</b><span>Apuesta <em>Todos</em>: los ${CH.ALL.length} chistes</span></div>
    </section>
    <div class="m2-row"><button data-go="top"><b>🏆</b>Los mejores</button><button data-go="favs"><b>⭐</b>Favoritos</button><button data-go="buscar"><b>🔎</b>Buscar</button></div>
    <h2 class="m2-sec">Fichas por categoría</h2>
    <div class="m2-tok">${CH.CATS.map(c => `<button data-go="c-${c.id}" style="--c:${c.color}"><b><span>${c.emoji}</span></b>${c.name}<small>${CH.catRead(c.id)}/${CH.byCat(c.id).length}</small></button>`).join('')}</div>
  </section>`;
  bindMute(app());
  // bombillas alrededor del cartel
  const bl = $('#bulbs'), sg = bl.parentElement, W = sg.offsetWidth, H = sg.offsetHeight, pts = [];
  const R = 70, per = 2 * (W + H), n = Math.round(per / 22);
  for (let i = 0; i < n; i++) { let d = i / n * per, x, y;
    if (d < W) { x = d; y = 0; } else if ((d -= W) < H) { x = W; y = d; } else if ((d -= H) < W) { x = W - d; y = H; } else { d -= W; x = 0; y = H - d; }
    // redondear esquinas superiores
    if (y < R && (x < R || x > W - R)) { const cx = x < R ? R : W - R, a = Math.atan2(y - R, x - cx); x = cx + Math.cos(a) * R; y = R + Math.sin(a) * R; }
    pts.push(`<i style="left:${(x / W * 100).toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%;animation-delay:${(i % 12) * .1}s"></i>`); }
  bl.innerHTML = pts.join('');
  $('#bets').onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return; CH.store.set('bet', +b.dataset.b); $('#bets').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); SND.coin();
    led({ 1: 'APUESTA: TODOS LOS CHISTES', 3: 'APUESTA: SOLO CARCAJADAS 🤣', 4: 'APUESTA: PICANTES, NEGRO Y SUEGRAS 🌶️' }[+b.dataset.b]); };
  const N = CH.CATS.length, H2 = 104;
  const strips = [...app().querySelectorAll('.m2-reel .strip')];
  strips.forEach((s, i) => { s.innerHTML = Array(9).fill(sym).join(''); const k = (i * 5 + 2) % N; s.style.transform = `translateY(${-k * H2}px)`; s.dataset.k = k; });
  const led = t => { const l = $('#led'); if (!l) return; l.style.animation = 'none'; l.offsetHeight; l.textContent = t; l.style.animation = ''; };
  let busy = false;
  const spin = () => {
    if (busy) return; busy = true; SND.unlock(); SND.lever(); CH.haptic();
    $('#spin').classList.add('dn'); setTimeout(() => $('#spin') && $('#spin').classList.remove('dn'), 200);
    $('#glass').classList.remove('win'); $('#cab').classList.remove('fast');
    led('GIRANDO… GIRANDO… ¡SUERTE!');
    let b = CH.store.get('bet', 1); if (![1, 3, 4].includes(b)) b = 1;
    const pool = CH.CATS.filter(c => (b !== 4 || ADULT.includes(c.id)) && CH.byCat(c.id).some(j => j.f >= (b === 3 ? 3 : 1)));
    const jackpot = Math.random() < .2, mid = CH.CATS.indexOf(pool[Math.floor(Math.random() * pool.length)]);
    const res = jackpot ? [mid, mid, mid] : [Math.floor(Math.random() * N), mid, Math.floor(Math.random() * N)];
    if (!jackpot && res[0] === mid && res[2] === mid) res[2] = (mid + 1) % N;
    const durs = [1.2, 1.7, 2.25];
    const tk = setInterval(SND.tick, 70);
    strips.forEach((s, i) => {
      s.style.transition = 'none'; s.style.transform = `translateY(${-(+s.dataset.k) * H2}px)`; s.offsetHeight;
      s.classList.add('blur');
      s.style.transition = `transform ${durs[i]}s cubic-bezier(.2,.65,.25,1.06)`;
      s.style.transform = `translateY(${-((5 + i) * N + res[i]) * H2}px)`;
      setTimeout(() => s.classList.remove('blur'), durs[i] * 1000 * .72);
      setTimeout(() => { s.style.transition = 'none'; s.style.transform = `translateY(${-res[i] * H2}px)`; s.dataset.k = res[i]; SND.clunk(); if (i === 2) clearInterval(tk); }, durs[i] * 1000 + 20);
    });
    setTimeout(() => {
      busy = false;
      const sp = CH.store.get('spins', 0) + 1; CH.store.set('spins', sp); $('#c1').innerHTML = digits(sp);
      const cat = CH.CATS[mid];
      let cands = CH.byCat(cat.id).filter(j => b === 3 || jackpot ? j.f === 3 : true);
      if (!cands.length) cands = CH.byCat(cat.id);
      const j = CH.unseenFirst(cands)[0]; m2Last = { j, jackpot };
      if (jackpot) {
        const w = CH.store.get('wins', 0) + 1; CH.store.set('wins', w); $('#c2').innerHTML = digits(w, 3);
        $('#glass').classList.add('win'); $('#cab').classList.add('fast'); setTimeout(() => $('#cab') && $('#cab').classList.remove('fast'), 2600);
        SND.jackpot(); coins(); led(`★ PREMIO GORDO ★ TRES ${cat.emoji} · CARCAJADA ASEGURADA ★`);
      } else { SND.ding(); led(`${cat.emoji} ${cat.name.toUpperCase()} · ${FUNL[j.f]}`); }
      ticket(j, jackpot);
    }, durs[2] * 1000 + 120);
  };
  $('#spin').onclick = spin;
  // palanca: se puede arrastrar hacia abajo o tocar
  const lev = $('#lever'), arm = $('#arm'); let y0 = null, pulled = false;
  lev.addEventListener('pointerdown', e => { y0 = e.clientY; pulled = false; lev.classList.remove('back'); lev.setPointerCapture(e.pointerId); });
  lev.addEventListener('pointermove', e => { if (y0 === null) return; const dy = Math.max(0, Math.min(110, e.clientY - y0)); arm.style.transform = `scaleY(${1 - dy / 85})`; if (dy > 70 && !pulled) { pulled = true; CH.haptic(); } });
  const up = () => { if (y0 === null) return; y0 = null; lev.classList.add('back'); arm.style.transform = ''; spin(); };
  lev.addEventListener('pointerup', up); lev.addEventListener('pointercancel', () => { y0 = null; lev.classList.add('back'); arm.style.transform = ''; });
  if (m2Last) ticket(m2Last.j, m2Last.jackpot, true);
}
function coins() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 34; i++) { const c = document.createElement('div'); c.className = 'coin'; c.textContent = i % 5 ? '🪙' : '⭐';
    c.style.left = Math.random() * 100 + 'vw'; c.style.animationDuration = (1.4 + Math.random() * 1.4) + 's'; c.style.animationDelay = Math.random() * .6 + 's'; c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    document.body.appendChild(c); setTimeout(() => c.remove(), 3600); }
}
function ticket(j, jackpot, quiet) {
  const tk = $('#tk'); if (!tk) return; const cat = CH.CAT[j.cat];
  if (!j.a) CH.markSeen(j);
  tk.innerHTML = `<div class="m2-ticket"${quiet ? ' style="animation:none"' : ''}><div class="tg"><span>${jackpot ? '🏆 PREMIO · ' : ''}${cat.emoji} ${cat.name.toUpperCase()}</span><span>Nº ${String(CH.store.get('spins', 0)).padStart(4, '0')}</span></div>
    ${jokeBlock(j, 'Ver respuesta 👀')}<div id="stp">${j.a ? '' : `<span class="stamp f${j.f}">${FUNL[j.f]}</span>`}</div>
    <div class="row"><button data-a="fav">${CH.favs.has(j.id) ? '★ Guardado' : '☆ Guardar'}</button><button data-a="again">🎰 Otra</button><button data-go="c-${cat.id}">Más ${cat.emoji}</button></div></div>`;
  if (!quiet) SND.print();
  bindReveal(tk, () => { SND.rimshot(); $('#stp').innerHTML = `<span class="stamp f${j.f}">${FUNL[j.f]}</span>`; });
  tk.querySelector('[data-a=fav]').onclick = e => { const on = CH.toggleFav(j); e.currentTarget.textContent = on ? '★ Guardado' : '☆ Guardar'; if (on) { CH.toast('Guardado en favoritos'); SND.coin(); } };
  tk.querySelector('[data-a=again]').onclick = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => $('#spin') && $('#spin').click(), 350); };
  if (!quiet) setTimeout(() => { const r = tk.getBoundingClientRect(); if (r.bottom > innerHeight) window.scrollBy({ top: r.bottom - innerHeight + 90, behavior: 'smooth' }); }, 500);
}

/* ========== 3 · CLUB DE LA COMEDIA ========== */
let show = null; // { list, i, kind, votes }
const crowdSVG = () => {
  const head = (x, y, s, k) => `<g class="h"><path d="M${x - 22 * s} 96 C${x - 22 * s} ${y + 6 * s} ${x - 14 * s} ${y - 2 * s} ${x} ${y - 2 * s} C${x + 14 * s} ${y - 2 * s} ${x + 22 * s} ${y + 6 * s} ${x + 22 * s} 96Z"/><ellipse cx="${x}" cy="${y - 16 * s}" rx="${11 * s}" ry="${13 * s}"/>${k % 4 === 1 ? `<path d="M${x - 9 * s} ${y - 27 * s} Q${x} ${y - 36 * s} ${x + 9 * s} ${y - 27 * s}" fill="none" stroke-width="${5 * s}"/>` : ''}</g>`;
  let back = '', front = '';
  for (let i = 0; i < 11; i++) back += head(18 + i * 36 + (i % 2) * 4, 62, .85, i);
  for (let i = 0; i < 8; i++) front += head(30 + i * 48 + (i % 3) * 5, 80, 1.08, i + 2);
  return `<svg viewBox="0 0 390 96" preserveAspectRatio="xMidYMax slice"><g fill="#1a0b09" stroke="#ffcf8a40" stroke-width="1.2">${back}</g><g fill="#070202" stroke="#ffcf8a55" stroke-width="1.4">${front}</g></svg>`;
};
function newShow(kind, catId) {
  let pool;
  if (kind === 'gala') pool = CH.ALL.filter(j => j.f === 3);
  else if (kind === 'cat') pool = CH.byCat(catId);
  else pool = CH.ALL;
  show = { list: CH.unseenFirst(pool).slice(0, 5), i: 0, kind, cat: catId, votes: [], opened: false };
}
function v3() {
  setup(3);
  if (!show) newShow('mix');
  const L = CH.level(), vals = Object.values(CH.rates());
  const title = show.kind === 'gala' ? 'Gala de carcajadas' : show.kind === 'cat' ? 'Especial ' + CH.CAT[show.cat].name : 'Función variada';
  app().innerHTML = `
  <section class="c3 bleed htop">
    <div class="c3-top"><div class="c3-lv"><i>🎤</i><div><b>${L.name}</b><span>${L.next ? `${L.to - L.read} chistes para «${L.next}»` : '¡Nivel máximo!'}</span><div class="mt"><u style="width:${L.next ? pct(L.read - L.from, L.to - L.from) : 100}%"></u></div></div></div><span class="hr">${swHTML(3)}${muteBtn()}</span></div>
    <div class="c3-neon"><h1>Club del Chi<em>s</em>te</h1><p>COMEDIA EN DIRECTO</p></div>
    <div class="c3-frame"><div class="c3-bulbs">${'<i></i>'.repeat(16)}</div>
      <div class="c3-stage" id="stage"><div class="c3-beam"></div><div class="c3-stool"></div><div class="c3-mic"><i></i></div>
        <div class="c3-joke" id="jk"></div><div class="c3-val"></div>
        <div class="c3-cur l"><b></b></div><div class="c3-cur r"><b></b></div>
        <button class="c3-cta" id="open">🎭 ¡Que suba el telón!</button></div></div>
    <div class="c3-crowd" id="crowd">${crowdSVG()}</div>
  </section>
  <section class="c3-panel">
    <div class="c3-prog"><span id="pt">${title} · número ${show.i + 1} de ${show.list.length}</span><span class="d" id="dots"></span></div>
    <div class="c3-meter"><svg viewBox="0 0 120 70">
        <path d="M12 62 A48 48 0 0 1 36 20.4" stroke="#6b5b57" stroke-width="12" fill="none"/><path d="M36 20.4 A48 48 0 0 1 84 20.4" stroke="#ffb347" stroke-width="12" fill="none"/>
        <path d="M84 20.4 A48 48 0 0 1 108 62" stroke="#ff4d5e" stroke-width="12" fill="none"/>
        <g class="nd" id="nd" style="transform:rotate(-90deg)"><line x1="60" y1="62" x2="60" y2="20" stroke="#fff1dc" stroke-width="3.5" stroke-linecap="round"/></g><circle cx="60" cy="62" r="6" fill="#fff1dc"/></svg>
      <div class="lbl"><b id="ml">Risómetro</b><span id="ms">Vota el chiste y mira cómo reacciona el público</span><div class="house" id="hs"></div></div></div>
    <div class="c3-rate off" id="rate">${[['😐', 'Meh'], ['🙂', 'Tiene un pase'], ['😂', 'Bueno'], ['🤣', '¡Buenísimo!']].map((r, i) => `<button data-r="${i + 1}">${r[0]}<span>${r[1]}</span></button>`).join('')}</div>
    <div class="c3-act"><button data-a="fav">☆ Guardar</button><button class="nx" data-a="next">Siguiente número ›</button></div>
  </section>
  <h2 class="c3-sec">Programación de esta noche</h2>
  <div class="c3-shows"><button class="gala" data-show="gala"><span class="e">🤣</span><b>Gala de carcajadas</b><span>Solo los ${CH.ALL.filter(j => j.f === 3).length} más graciosos</span></button>
    <button data-show="mix"><span class="e">🎭</span><b>Función variada</b><span>5 números de todo un poco</span></button></div>
  <h2 class="c3-sec">Cartelera</h2>
  <div class="c3-posters">${CH.CATS.map((c, i) => `<button class="c3-poster" data-show="cat" data-c="${c.id}" style="--c:${c.color};--rt:${[-2, 1.5, -1, 2, -1.5, 1][i % 6]}deg"><small>ESTA NOCHE</small><span class="e">${c.emoji}</span><b>${c.name}</b><i>${CH.catRead(c.id)}/${CH.byCat(c.id).length}</i></button>`).join('')}</div>
  <h2 class="c3-sec">Tu público</h2>
  <div class="c3-stats"><div><b id="s1">${vals.filter(v => v >= 3).length}</b>carcajadas</div><div><b>${CH.store.get('shows', 0)}</b>funciones</div><div><b>${CH.readCount()}</b>leídos</div></div>
  <div class="c3-row"><button data-a="best"><b>🏆</b>Tus 🤣</button><button data-go="favs"><b>⭐</b>Favoritos</button><button data-go="buscar"><b>🔎</b>Buscar</button></div>`;
  bindMute(app());
  const st = $('#stage'), jk = $('#jk'), rate = $('#rate'), fav = app().querySelector('[data-a=fav]');
  const dots = () => { $('#dots').innerHTML = show.list.map((_, k) => `<i class="${k < show.i ? 'on' : k === show.i ? 'cur' : ''}"></i>`).join(''); $('#pt').textContent = `${title} · número ${show.i + 1} de ${show.list.length}`; };
  const needle = v => { $('#nd').style.transform = `rotate(${-90 + v * 45}deg)`; };
  const draw = () => {
    const j = show.list[show.i]; dots();
    jk.className = 'c3-joke';
    jk.innerHTML = `<div class="tg"><span>${CH.CAT[j.cat].emoji} ${CH.CAT[j.cat].name}</span><span>Nº ${show.i + 1}</span></div>` + (j.a
      ? `<div class="q">${CH.esc(j.q)}</div><div class="ansbox"><button class="reveal2" data-roll>¿Y el remate? 🥁</button></div>` : `<div class="txt">${CH.fmt(j.q)}</div>`);
    const r = CH.rate(j); rate.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.r === r));
    rate.classList.toggle('off', !!j.a && !r); needle(r); $('#hs').classList.toggle('on', !!r); $('#hs').textContent = `La casa dice: ${CH.FUN[j.f][0]} ${CH.FUN[j.f][1]}`;
    $('#ml').textContent = r ? ['', 'Silencio incómodo', 'Alguna sonrisa', 'Risas en la sala', '¡Ovación!'][r] : 'Risómetro';
    $('#ms').textContent = r ? 'Tu voto' : j.a ? 'Pide el remate y vota' : 'Vota el chiste y mira cómo reacciona el público';
    fav.textContent = CH.favs.has(j.id) ? '★ Guardado' : '☆ Guardar';
    if (!j.a) CH.markSeen(j);
    const rb = jk.querySelector('[data-roll]');
    if (rb) rb.onclick = () => { if (jk.classList.contains('roll')) return; jk.classList.add('roll'); SND.unlock(); SND.drum(.9);
      setTimeout(() => { jk.classList.remove('roll'); rb.parentElement.innerHTML = `<div class="ans2">${CH.esc(j.a)}</div>`; SND.rimshot(); CH.markSeen(j); CH.haptic(); rate.classList.remove('off'); $('#ms').textContent = 'Ahora, ¿qué tal ha sido?';
        const b = jk.getBoundingClientRect(); CH.burst(b.left + b.width / 2, b.top + b.height - 20); }, 950); };
  };
  const open = () => { SND.unlock(); SND.whoosh(); show.opened = true; draw(); st.classList.add('open'); CH.haptic(); };
  $('#open').onclick = open;
  if (show.opened) { draw(); st.classList.add('open'); } else dots();
  rate.onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; const j = show.list[show.i], v = +b.dataset.r; CH.rate(j, v); show.votes[show.i] = v;
    rate.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); needle(v);
    $('#ml').textContent = ['', 'Silencio incómodo', 'Alguna sonrisa', 'Risas en la sala', '¡Ovación!'][v]; $('#ms').textContent = 'Tu voto'; $('#hs').classList.add('on');
    SND.applause(v); CH.haptic();
    const cr = $('#crowd'); cr.classList.remove('laugh'); if (v >= 2) { cr.offsetHeight; cr.classList.add('laugh'); }
    const r = b.getBoundingClientRect(); if (v >= 3) CH.burst(r.left + r.width / 2, r.top, v === 4 ? ['👏', '🤣', '👏', '🎉', '🌹'] : ['👏', '😂']);
    $('#s1').textContent = Object.values(CH.rates()).filter(x => x >= 3).length; };
  fav.onclick = () => { if (!show.opened) return; const on = CH.toggleFav(show.list[show.i]); fav.textContent = on ? '★ Guardado' : '☆ Guardar'; if (on) CH.toast('Guardado en favoritos'); };
  app().querySelector('[data-a=next]').onclick = () => {
    if (!show.opened) { open(); return; }
    if (show.i >= show.list.length - 1) { endShow(); return; }
    SND.whoosh(); st.classList.remove('open'); $('#crowd').classList.remove('laugh');
    setTimeout(() => { show.i++; draw(); st.classList.add('open'); SND.whoosh(); }, 1050);
  };
  app().querySelectorAll('[data-show]').forEach(b => b.onclick = () => { newShow(b.dataset.show, b.dataset.c); show.opened = true; v3(); window.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => SND.whoosh(), 100); });
  app().querySelector('[data-a=best]').onclick = () => { const l = CH.ALL.filter(x => CH.rate(x) === 4); if (!l.length) { CH.toast('Vota algún chiste con 🤣 primero'); return; } CH.play(l, 'Tus 🤣', 'Los que más te han hecho reír'); };
}
function endShow() {
  const v = show.votes.filter(Boolean), avg = v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
  const bi = show.votes.indexOf(Math.max(...show.votes.filter(Boolean), 0)), best = bi >= 0 ? show.list[bi] : show.list.slice().sort((a, b) => b.f - a.f)[0];
  CH.store.set('shows', CH.store.get('shows', 0) + 1);
  const lv = avg >= 3.5 ? 4 : avg >= 2.5 ? 3 : avg >= 1.5 ? 2 : 1;
  const msg = ['', 'El público se ha dormido un poco…', 'Aplausos educados', '¡Buena noche de risas!', '¡Ovación en pie!'][lv];
  const o = document.createElement('div'); o.className = 'c3-end';
  o.innerHTML = `<div><div class="bg">${['', '😴', '👏', '😂', '🌹'][lv]}</div><h2>¡Fin de la función!</h2><p>${msg}</p>
    <div class="st"><div><b>${show.list.length}</b>números</div><div><b>${v.filter(x => x >= 3).length}</b>carcajadas</div><div><b>${avg ? avg.toFixed(1) : '–'}</b>nota media</div></div>
    <div class="best"><small>⭐ EL MEJOR DE LA NOCHE</small>${CH.esc((best.a ? best.q + ' ' + best.a : best.q).replace(/^- /gm, '—').replace(/\n/g, ' '))}</div>
    <div class="bt"><button class="a" data-x="close">Cerrar</button><button class="b" data-x="again">Otra función 🎭</button></div></div>`;
  document.body.appendChild(o); SND.applause(Math.max(2, lv)); if (lv >= 3) setTimeout(() => CH.burst(innerWidth / 2, innerHeight / 2, ['🌹', '👏', '🎉', '⭐']), 200);
  o.onclick = e => { const b = e.target.closest('[data-x]'); if (!b && e.target !== o) return; o.remove();
    newShow(b && b.dataset.x === 'again' ? (show.kind === 'cat' ? 'cat' : show.kind) : 'mix', show.cat); if (b && b.dataset.x === 'again') show.opened = true; v3(); window.scrollTo(0, 0); };
}

/* ========== 4 · RACHA Y LOGROS ========== */
function v4() {
  setup(4);
  const L = CH.level(), streak = CH.streak(), read = CH.readCount(), tot = CH.ALL.length, goal = 10, dn = CH.daily(), j = CH.jokeOfDay();
  const h = new Date().getHours(), hi = h < 7 ? 'Buenas noches' : h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches';
  const days = CH.days(), now = new Date(), dow = (now.getDay() + 6) % 7;
  const week = 'LMXJVSD'.split('').map((d, i) => { const dt = new Date(now); dt.setDate(now.getDate() - dow + i); const on = days.includes(CH.today(dt));
    return `<div>${d}<i class="${on ? 'on' : ''}${i === dow ? ' td' : ''}">${on ? '🔥' : ''}</i></div>`; }).join('');
  const C = 2 * Math.PI * 56, off = C * (1 - read / tot);
  const fullCats = CH.CATS.filter(c => CH.catRead(c.id) === CH.byCat(c.id).length).length;
  const badges = [
    ['🎈', 'Primer chiste', read >= 1], ['🔟', '10 leídos', read >= 10], ['🥉', '50 leídos', read >= 50], ['🥈', '150 leídos', read >= 150],
    ['🥇', 'Todos', read >= tot], ['🔥', 'Racha de 3 días', streak >= 3], ['⭐', '5 favoritos', CH.favs.size >= 5], ['🏁', 'Categoría completa', fullCats >= 1],
    ['🎯', 'Reto del día', dn >= goal], ['🦉', 'Lector nocturno', CH.store.get('owl', false)], ['🧒', 'Fan de Jaimito', CH.catRead('jaimito') >= 15], ['🗺️', '5 categorías', CH.CATS.filter(c => CH.catRead(c.id) > 0).length >= 5]];
  if (h >= 23 || h < 5) CH.store.set('owl', true);
  app().innerHTML = `
  <div class="v4-hi"><div><h1>${hi}</h1><p>¿Echamos unas risas?</p></div><div class="v4-fire">🔥 ${streak}</div></div>
  <section class="v4-hero">
    <div class="v4-ring"><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="56" fill="none" stroke="#ffffff1a" stroke-width="14"/><circle cx="66" cy="66" r="56" fill="none" stroke="#ffd84a" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${off}"/></svg>
      <div class="c"><b>${read}</b><span>de ${tot} leídos</span></div></div>
    <div><div class="lvl">Nivel ${L.i + 1}</div><div class="nm">${L.name}</div><div class="nx">${L.next ? `Te faltan <b>${L.to - read}</b> para «${L.next}»` : '¡Nivel máximo!'}</div>
</div>
    <div class="v4-week">${week}</div>
  </section>
  <section class="v4-goal"><div class="h"><b>🎯 Reto de hoy</b><span>${Math.min(dn, goal)}/${goal} chistes</span></div>
    <div class="bar"><i style="width:${pct(Math.min(dn, goal), goal)}%"></i></div>
    <button class="v4-go" data-a="rand">${dn >= goal ? '¡Reto cumplido! Uno más 😎' : dn ? 'Seguir leyendo →' : '¡Empezar! →'}</button></section>
  <section class="v4-day"><div class="h">☀️ Chiste del día</div>${jokeBlock(j, 'Ver respuesta 👀')}</section>
  <div class="v4-row2"><button class="btn" data-go="favs">⭐ Favoritos (${CH.favs.size})</button><button class="btn" data-go="buscar">🔎 Buscar</button></div>
  <h2 class="sec">Logros · ${badges.filter(b => b[2]).length}/${badges.length}</h2>
  <div class="v4-badges">${badges.map(b => `<div class="${b[2] ? '' : 'no'}"><b>${b[0]}</b>${b[1]}</div>`).join('')}</div>
  <h2 class="sec">Categorías</h2>
  <div class="v4-cats">${CH.CATS.map(c => { const n = CH.byCat(c.id).length, r = CH.catRead(c.id);
    return `<button data-go="c-${c.id}" style="--c:${c.color}"><span class="e">${c.emoji}</span><span><span class="n">${c.name}</span><div class="bar"><i style="width:${pct(r, n)}%"></i></div></span><span class="k">${r === n ? '✅' : r + '/' + n}</span></button>`; }).join('')}</div>`;
  bindReveal(app());
  app().querySelector('[data-a=rand]').onclick = randomAll;
}

/* ========== 5 · TARJETA DE EMBARQUE ========== */
function v5() {
  setup(5);
  const read = CH.readCount(), tot = CH.ALL.length, j = CH.jokeOfDay();
  const now = new Date(), hhmm = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
  const seat = (Math.floor(Math.random() * 38) + 1) + 'ABCDEF'[Math.floor(Math.random() * 6)];
  const flights = CH.CATS.map((c, i) => { const n = CH.byCat(c.id).length, r = CH.catRead(c.id);
    const s = r === n ? ['c', 'COMPLETO'] : r ? ['', `${r}/${n}`] : ['b', 'EMBARQUE'];
    const short = { 'Aviones y viajes': 'Aviones', 'Juegos de palabras': 'Palabras', 'Oficina y jefes': 'Oficina', 'Ciencia y mates': 'Ciencia', 'Informáticos': 'Informática' }[c.name] || c.name.replace(/[¿?¡!…]/g, '');
    return { c, short, gate: short[0].toUpperCase() + (i + 1), s }; });
  app().innerHTML = `
  <div class="v5-h"><div><h1>Chistes de a bordo</h1><p>Salidas de hoy · ${tot} chistes</p></div><div class="tm">${hhmm}</div></div>
  <section class="v5-pass">
    <div class="top"><b>✈ TARJETA DE EMBARQUE</b><span>Vuelo JA-${tot}</span></div>
    <div class="v5-route"><div class="c"><b>SRS</b><span>Serio</span></div><div class="pl">✈</div><div class="c"><b>CRC</b><span>Carcajada</span></div></div>
    <div class="v5-grid"><div>PASAJERO<b>Tú</b></div><div>ASIENTO<b>${seat}</b></div><div>PUERTA<b>😂</b></div>
      <div>LEÍDOS<b>${read}</b></div><div>MILLAS<b>${(read * 120).toLocaleString('es-ES')}</b></div><div>CLASE<b>${CH.level().name.split(' ')[0]}</b></div></div>
    <div class="v5-cut"></div>
    <div class="v5-stub"><div class="v5-bc"></div><button class="v5-board-btn" data-a="rand">Embarcar ›</button></div>
  </section>
  <section class="v5-day"><div class="h">📢 Aviso de la tripulación · chiste del día</div>${jokeBlock(j, 'Ver respuesta 👀')}</section>
  <div class="v5-row2"><button class="btn" data-go="favs">⭐ Favoritos</button><button class="btn" data-go="buscar">🔎 Buscar</button></div>
  <h2 class="sec">Salidas</h2>
  <section class="v5-fids"><div class="hd"><span>DESTINO</span><span style="text-align:center">PUERTA</span><span style="text-align:right">ESTADO</span></div>
    ${flights.map(f => `<button class="v5-fl" data-go="c-${f.c.id}"><span class="d" data-t="${CH.esc(f.short)}"></span><span class="g">${f.gate}</span><span class="s ${f.s[0]}">${f.s[1]}</span></button>`).join('')}</section>
  <h2 class="sec">Pasaporte de sellos</h2>
  <section class="v5-stamps">${CH.CATS.map(c => `<div class="${CH.catRead(c.id) === CH.byCat(c.id).length ? 'on' : ''}" style="--c:${c.color}" title="${CH.esc(c.name)}">${c.emoji}</div>`).join('')}</section>
  <p class="v5-note">Lee todos los chistes de una categoría para ganar su sello</p>`;
  bindReveal(app());
  app().querySelector('[data-a=rand]').onclick = randomAll;
  // panel de salidas: letras que giran hasta quedarse quietas
  const AB = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  app().querySelectorAll('.v5-fl .d').forEach((el, row) => {
    const t = el.dataset.t.toUpperCase().slice(0, 14);
    el.innerHTML = [...t].map(ch => `<i class="${ch === ' ' ? 'sp' : ''}">${ch === ' ' ? '&nbsp;' : ''}</i>`).join('');
    const cells = [...el.children];
    cells.forEach((c, k) => { const ch = t[k]; if (ch === ' ') return; if (reduce) { c.textContent = ch; return; }
      let n = 0; const max = 6 + row + k; const iv = setInterval(() => { c.textContent = ++n >= max ? ch : AB[Math.random() * AB.length | 0]; if (n >= max) clearInterval(iv); }, 45); });
  });
}

window.HOMES = { 1: v1, 2: v2, 3: v3, 4: v4, 5: v5 };
})();
