/* baaskwijt.nl — satire. Alle poezen in deze code zijn fictief. Behalve die in de schuur. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const rand = (a, b) => Math.random() * (b - a) + a;
  const randi = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* prima */ } }
  };

  /* ======================================================
     GELUID — alles live gesynthetiseerd, geen echte poezen gebruikt
     ====================================================== */
  const Snd = {
    ctx: null,
    on: store.get('bk-sound', true),
    noiseBuf: null,
    get() {
      if (!this.on) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.7;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    noise() {
      const c = this.ctx;
      if (!this.noiseBuf) {
        const len = c.sampleRate * 2;
        const b = c.createBuffer(1, len, c.sampleRate);
        const d = b.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this.noiseBuf = b;
      }
      const s = c.createBufferSource();
      s.buffer = this.noiseBuf;
      s.loop = true;
      return s;
    }
  };

  function meow(pitch = 1, len = 0.65, vol = 0.32) {
    const c = Snd.get(); if (!c) return;
    const t = c.currentTime + 0.01;
    const base = 520 * pitch;
    const o = c.createOscillator(); o.type = 'sawtooth';
    const o2 = c.createOscillator(); o2.type = 'triangle';
    o.frequency.setValueAtTime(base * 0.85, t);
    o.frequency.linearRampToValueAtTime(base * 1.45, t + len * 0.32);
    o.frequency.exponentialRampToValueAtTime(base * 0.7, t + len);
    o2.frequency.setValueAtTime(base * 1.7, t);
    o2.frequency.linearRampToValueAtTime(base * 2.9, t + len * 0.32);
    o2.frequency.exponentialRampToValueAtTime(base * 1.4, t + len);
    const vib = c.createOscillator(); vib.frequency.value = 7;
    const vibG = c.createGain(); vibG.gain.value = base * 0.025;
    vib.connect(vibG); vibG.connect(o.frequency); vibG.connect(o2.frequency);
    // formant: m → ie → auw
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 3.5;
    f.frequency.setValueAtTime(700, t);
    f.frequency.linearRampToValueAtTime(2300, t + len * 0.3);
    f.frequency.linearRampToValueAtTime(900, t + len);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.06);
    g.gain.setValueAtTime(vol, t + len * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    const g2 = c.createGain(); g2.gain.value = 0.25;
    o.connect(f); o2.connect(g2); g2.connect(f);
    f.connect(lp); lp.connect(g); g.connect(Snd.master);
    [o, o2, vib].forEach(n => { n.start(t); n.stop(t + len + 0.05); });
  }

  function mrrp() {
    const c = Snd.get(); if (!c) return;
    const t = c.currentTime + 0.01;
    const o = c.createOscillator(); o.type = 'triangle';
    o.frequency.setValueAtTime(480, t);
    o.frequency.linearRampToValueAtTime(820, t + 0.22);
    const trem = c.createOscillator(); trem.frequency.value = 38;
    const tg = c.createGain(); tg.gain.value = 0.5;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    const am = c.createGain(); am.gain.value = 0.5;
    trem.connect(tg); tg.connect(am.gain);
    o.connect(am); am.connect(g); g.connect(Snd.master);
    o.start(t); trem.start(t); o.stop(t + 0.3); trem.stop(t + 0.3);
  }

  function purr(dur = 1.4, vol = 0.5) {
    const c = Snd.get(); if (!c) return;
    const t = c.currentTime + 0.01;
    const n = Snd.noise();
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320;
    const am = c.createGain(); am.gain.value = 0;
    const lfo = c.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 26;
    const lfoG = c.createGain(); lfoG.gain.value = 1;
    lfo.connect(lfoG); lfoG.connect(am.gain);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.2);
    g.gain.setValueAtTime(vol, t + dur - 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(lp); lp.connect(am); am.connect(g); g.connect(Snd.master);
    n.start(t); lfo.start(t); n.stop(t + dur); lfo.stop(t + dur);
  }

  function hiss() {
    const c = Snd.get(); if (!c) return;
    const t = c.currentTime + 0.01;
    const n = Snd.noise();
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.45, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    n.connect(hp); hp.connect(g); g.connect(Snd.master);
    n.start(t); n.stop(t + 0.95);
  }

  function crash() {
    const c = Snd.get(); if (!c) return;
    const t = c.currentTime + 0.01;
    const n = Snd.noise();
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 0.8;
    const g = c.createGain();
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    n.connect(bp); bp.connect(g); g.connect(Snd.master);
    n.start(t); n.stop(t + 0.45);
    for (let i = 0; i < 5; i++) {
      const o = c.createOscillator(); o.type = 'sine';
      o.frequency.value = rand(2500, 6000);
      const og = c.createGain();
      const st = t + rand(0, 0.15);
      og.gain.setValueAtTime(0.12, st);
      og.gain.exponentialRampToValueAtTime(0.0001, st + rand(0.15, 0.4));
      o.connect(og); og.connect(Snd.master);
      o.start(st); o.stop(st + 0.45);
    }
  }

  function pop(f = 500) {
    const c = Snd.get(); if (!c) return;
    const t = c.currentTime + 0.01;
    const o = c.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 2.2, t + 0.09);
    const g = c.createGain();
    g.gain.setValueAtTime(0.3, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g); g.connect(Snd.master);
    o.start(t); o.stop(t + 0.15);
  }

  function rattle() {
    const c = Snd.get(); if (!c) return;
    for (let i = 0; i < 9; i++) {
      const t = c.currentTime + 0.01 + i * 0.045 + rand(0, 0.02);
      const n = Snd.noise();
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = rand(2500, 5000); bp.Q.value = 3;
      const g = c.createGain();
      g.gain.setValueAtTime(0.35, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      n.connect(bp); bp.connect(g); g.connect(Snd.master);
      n.start(t); n.stop(t + 0.05);
    }
  }

  function randomCatNoise() {
    const r = Math.random();
    if (r < 0.6) meow(rand(0.8, 1.35), rand(0.45, 0.85));
    else if (r < 0.85) mrrp();
    else purr(1.1);
  }

  const soundBtn = $('#soundToggle');
  soundBtn.setAttribute('aria-pressed', String(Snd.on));
  soundBtn.addEventListener('click', () => {
    Snd.on = !Snd.on;
    store.set('bk-sound', Snd.on);
    soundBtn.setAttribute('aria-pressed', String(Snd.on));
    if (Snd.on) meow(1.1, 0.5);
    toast(Snd.on ? '🔊 Geluid aan. Miauw.' : '🔇 Stil. Net als je poes als je hem roept.');
  });

  // Elke knop een klein geluidje, gewoon omdat het kan
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.btn, .step, summary, .nav__links a');
    if (b && !b.dataset.silent) {
      if (Math.random() < 0.5) mrrp(); else pop(rand(380, 620));
    }
  }, true);

  /* ======================================================
     TOAST
     ====================================================== */
  const toastEl = $('#toast');
  let toastT;
  function toast(msg, ms = 2800) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), ms);
  }

  /* ======================================================
     KAT-SVG GENERATOR
     ====================================================== */
  let catUid = 0;
  function catSVG(o = {}) {
    const id = 'c' + (catUid++);
    const fur = o.fur || '#f39a3b';
    const dark = o.dark || '#c8661c';
    const belly = o.belly || '#fff2dd';
    const eye = o.eye || '#a6e34f';
    const ink = '#16110e';
    const pinkIn = '#ffb3c7';
    let patHead = '', patBody = '';
    switch (o.pattern) {
      case 'stripes':
        patHead = `<path d="M88 42 q4 12 0 20 M100 39 q0 14 0 22 M112 42 q-4 12 0 20" stroke="${dark}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M44 84 h14 M44 95 h12 M156 84 h-14 M156 95 h-12" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>`;
        patBody = `<path d="M60 160 q10 6 0 14 M140 160 q-10 6 0 14" stroke="${dark}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
        break;
      case 'spots':
        patHead = `<circle cx="68" cy="58" r="12" fill="${dark}"/><circle cx="138" cy="70" r="8" fill="${dark}"/>`;
        patBody = `<ellipse cx="72" cy="176" rx="14" ry="10" fill="${dark}"/><circle cx="135" cy="165" r="9" fill="${dark}"/>`;
        break;
      case 'patch':
        patHead = `<path d="M100 37 C 132 35 160 56 160 88 C 146 72 120 66 100 72 Z" fill="${dark}"/>`;
        patBody = `<ellipse cx="132" cy="170" rx="18" ry="12" fill="${dark}"/>`;
        break;
      case 'tux':
        patHead = `<path d="M60 112 Q100 82 140 112 Q130 144 100 144 Q70 144 60 112Z" fill="${belly}"/>`;
        break;
    }
    let acc = '';
    switch (o.acc) {
      case 'crown':
        acc = `<path d="M74 40 L78 14 L90 30 L100 8 L110 30 L122 14 L126 40 Z" fill="#ffd23f" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="30" r="4" fill="#ff2d6f"/>`;
        break;
      case 'glasses':
        acc = `<g stroke="${ink}" stroke-width="3"><rect x="58" y="76" width="36" height="24" rx="6" fill="${ink}"/><rect x="106" y="76" width="36" height="24" rx="6" fill="${ink}"/><path d="M94 86 h12" /></g><path d="M64 82 l8 -3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
        break;
      case 'bow':
        acc = `<g stroke="${ink}" stroke-width="3" stroke-linejoin="round"><path d="M100 146 L76 134 L76 158 Z" fill="#ff2d6f"/><path d="M100 146 L124 134 L124 158 Z" fill="#ff2d6f"/><circle cx="100" cy="146" r="6" fill="#ff2d6f"/></g>`;
        break;
      case 'hat':
        acc = `<path d="M76 44 L104 0 L124 40 Z" fill="#8fdcff" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><circle cx="104" cy="2" r="7" fill="#ff5a1f" stroke="${ink}" stroke-width="3"/><path d="M88 32 l20 -6 M96 18 l14 -4" stroke="#fff" stroke-width="4"/>`;
        break;
      case 'chef':
        acc = `<path d="M66 46 C 50 30 64 6 82 16 C 86 0 114 0 118 16 C 136 6 150 30 134 46 Z" fill="#fff" stroke="${ink}" stroke-width="3"/>`;
        break;
    }
    const eyes = o.acc === 'glasses' ? '' : `
      <clipPath id="${id}l"><ellipse cx="76" cy="88" rx="13" ry="15"/></clipPath>
      <clipPath id="${id}r"><ellipse cx="124" cy="88" rx="13" ry="15"/></clipPath>
      <ellipse cx="76" cy="88" rx="13" ry="15" fill="${eye}" stroke="${ink}" stroke-width="3"/>
      <ellipse cx="124" cy="88" rx="13" ry="15" fill="${eye}" stroke="${ink}" stroke-width="3"/>
      <g class="pupil"><ellipse cx="76" cy="88" rx="${o.wide ? 8 : 4.5}" ry="11" fill="${ink}"/><circle cx="79" cy="83" r="2.6" fill="#fff"/></g>
      <g class="pupil"><ellipse cx="124" cy="88" rx="${o.wide ? 8 : 4.5}" ry="11" fill="${ink}"/><circle cx="127" cy="83" r="2.6" fill="#fff"/></g>
      <g clip-path="url(#${id}l)"><rect class="lids" x="60" y="70" width="32" height="36" fill="${fur}" style="transform-origin:76px 72px"/></g>
      <g clip-path="url(#${id}r)"><rect class="lids" x="108" y="70" width="32" height="36" fill="${fur}" style="transform-origin:124px 72px"/></g>
      ${o.judge ? `<rect x="60" y="72" width="32" height="10" fill="${fur}" clip-path="url(#${id}l)"/><rect x="108" y="72" width="32" height="10" fill="${fur}" clip-path="url(#${id}r)"/>` : ''}`;
    return `<svg viewBox="0 0 200 230" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g class="tail"><path d="M148 196 C 196 202 204 150 178 128" stroke="${ink}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M148 196 C 196 202 204 150 178 128" stroke="${fur}" stroke-width="15" fill="none" stroke-linecap="round"/></g>
      <ellipse cx="100" cy="176" rx="60" ry="44" fill="${fur}" stroke="${ink}" stroke-width="3"/>
      <ellipse cx="100" cy="184" rx="30" ry="32" fill="${belly}"/>
      ${patBody}
      <ellipse cx="78" cy="216" rx="16" ry="10" fill="${belly}" stroke="${ink}" stroke-width="3"/>
      <ellipse cx="122" cy="216" rx="16" ry="10" fill="${belly}" stroke="${ink}" stroke-width="3"/>
      <g class="ear ear-l"><path d="M44 74 L50 20 L94 46 Z" fill="${fur}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M54 62 L57 34 L80 48 Z" fill="${pinkIn}"/></g>
      <g class="ear ear-r"><path d="M156 74 L150 20 L106 46 Z" fill="${fur}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M146 62 L143 34 L120 48 Z" fill="${pinkIn}"/></g>
      <ellipse cx="100" cy="92" rx="64" ry="55" fill="${fur}" stroke="${ink}" stroke-width="3"/>
      ${patHead}
      <ellipse cx="100" cy="116" rx="26" ry="16" fill="${belly}" opacity=".9"/>
      ${eyes}
      <path d="M92 106 L108 106 L100 115 Z" fill="#ff8fb1" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M100 115 q-6 10 -15 4 M100 115 q6 10 15 4" stroke="${ink}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <g stroke="${ink}" stroke-width="2" stroke-linecap="round"><path d="M70 112 L26 104 M70 118 L24 122 M130 112 L174 104 M130 118 L176 122"/></g>
      ${acc}
    </svg>`;
  }

  /* ======================================================
     HERO-POES
     ====================================================== */
  const heroCat = $('#heroCat');
  heroCat.innerHTML = catSVG({ pattern: 'stripes', fur: '#f5a043', dark: '#cf6a1d' });
  const purrFill = $('#purrFill'), purrPct = $('#purrPct'), purrStatus = $('#purrStatus');
  let purrLvl = 0, angry = false;
  const statuses = [
    [0, 'Poes is neutraal. Zoals altijd.'],
    [15, 'Poes tolereert je. Voor nu.'],
    [35, 'Er wordt gesponnen. Zacht. Op voorwaarde.'],
    [55, 'Poes is tevreden. Niet aan wennen.'],
    [75, 'Volle spinmodus. Poes is "kwijt". In geluk.'],
    [90, '⚠️ Poes staart nu naar je hand. Gevaarlijk.']
  ];
  const petLines = ['Miauw', 'Mrrrp?', 'Prrrrr', 'Nog een keer', 'Niet daar.', 'Ik ben niet kwijt', 'Ja, daar', 'Eten?', '…', 'Mrow', 'Waar is m\'n bakje', 'Prrt'];

  function updatePurr() {
    purrFill.style.width = purrLvl + '%';
    purrPct.textContent = Math.round(purrLvl) + '%';
    if (angry) return;
    let s = statuses[0][1];
    for (const [lvl, txt] of statuses) if (purrLvl >= lvl) s = txt;
    purrStatus.textContent = s;
    heroCat.classList.toggle('happy', purrLvl > 40);
  }

  function bubbleAt(parent, text, x, y) {
    const b = document.createElement('div');
    b.className = 'bubble';
    b.textContent = text;
    b.style.left = x + 'px';
    b.style.top = y + 'px';
    parent.appendChild(b);
    setTimeout(() => b.remove(), 950);
  }

  function hearts(x, y, n = 4, set = ['💖', '💕', '✨', '😻', '💗']) {
    for (let i = 0; i < n; i++) {
      const h = document.createElement('span');
      h.className = 'heart';
      h.textContent = pick(set);
      h.style.left = (x + rand(-20, 20)) + 'px';
      h.style.top = (y + rand(-10, 10)) + 'px';
      h.style.setProperty('--dx', rand(-60, 60) + 'px');
      h.style.setProperty('--r', rand(-40, 40) + 'deg');
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 1200);
    }
  }

  function petCat(e) {
    if (angry) { hiss(); toast('Nee. Hij is er klaar mee. Geef hem een minuutje.'); return; }
    const r = heroCat.getBoundingClientRect();
    const cx = e && e.clientX ? e.clientX : r.left + r.width / 2;
    const cy = e && e.clientY ? e.clientY : r.top + r.height / 3;
    purrLvl = Math.min(100, purrLvl + rand(9, 15));
    heroCat.classList.remove('squish'); void heroCat.offsetWidth; heroCat.classList.add('squish');
    hearts(cx, cy, 4);
    bubbleAt(heroCat, pick(petLines), rand(r.width * 0.15, r.width * 0.55), rand(0, r.height * 0.2));
    if (purrLvl > 50 && Math.random() < 0.6) purr(1.2, 0.55);
    else meow(rand(0.95, 1.4), rand(0.4, 0.7));
    if (purrLvl >= 100) goAngry();
    updatePurr();
  }

  function goAngry() {
    angry = true;
    heroCat.classList.remove('happy');
    heroCat.classList.add('angry');
    purrStatus.textContent = '😾 OVERPRIKKELD. Je had het kunnen weten.';
    hiss();
    scratchScreen();
    setTimeout(() => {
      angry = false; purrLvl = 0;
      heroCat.classList.remove('angry');
      updatePurr();
      purrStatus.textContent = 'Poes doet alsof er niks gebeurd is. Typisch.';
    }, 3200);
  }

  heroCat.addEventListener('click', petCat);
  heroCat.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); petCat(); } });
  setInterval(() => { if (!angry && purrLvl > 0) { purrLvl = Math.max(0, purrLvl - 2); updatePurr(); } }, 600);

  // knipperen
  (function blink() {
    setTimeout(() => {
      heroCat.classList.add('blink');
      setTimeout(() => heroCat.classList.remove('blink'), 140);
      blink();
    }, rand(2200, 5500));
  })();

  // ogen volgen je
  function lookAt(x, y) {
    $$('.pupil', heroCat).forEach((p) => {
      const r = heroCat.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height * 0.38;
      const ang = Math.atan2(y - cy, x - cx);
      const dist = Math.min(1, Math.hypot(x - cx, y - cy) / 300);
      p.setAttribute('transform', `translate(${Math.cos(ang) * 5 * dist} ${Math.sin(ang) * 4.5 * dist})`);
    });
  }
  window.addEventListener('pointermove', (e) => lookAt(e.clientX, e.clientY), { passive: true });

  // krassen over het scherm
  function scratchScreen() {
    const s = $('#scratches');
    const w = window.innerWidth, h = window.innerHeight;
    const x = rand(w * 0.15, w * 0.6), y = rand(h * 0.1, h * 0.35);
    s.innerHTML = `<svg viewBox="0 0 ${w} ${h}"><g stroke="#c4001a" stroke-width="7" stroke-linecap="round" fill="none" opacity=".85">
      ${[0, 1, 2, 3].map(i => `<path d="M${x + i * 34} ${y} q ${40 + i * 4} ${h * 0.18} ${10 + i * 8} ${h * 0.42}"><animate attributeName="stroke-dasharray" from="0 2000" to="2000 0" dur=".25s" begin="${i * 0.05}s" fill="freeze"/></path>`).join('')}
    </g></svg>`;
    s.classList.remove('show'); void s.offsetWidth; s.classList.add('show');
    if (navigator.vibrate) navigator.vibrate([60, 30, 60]);
  }

  // parallax drijvers in de hero (desktop)
  if (finePointer && !reduced) {
    const floaties = $$('.floaty');
    window.addEventListener('pointermove', (e) => {
      const dx = (e.clientX / window.innerWidth - 0.5) * 2;
      const dy = (e.clientY / window.innerHeight - 0.5) * 2;
      floaties.forEach(f => { const d = +f.dataset.depth; f.style.translate = `${dx * 30 * d}px ${dy * 24 * d}px`; });
    }, { passive: true });
  }

  /* ======================================================
     PANIEKPROTOCOL
     ====================================================== */
  const panicModal = $('#panicModal');
  const panicSteps = [
    ['Oké. Eerst ademen.', 'Volg de cirkel. In… en uit. Je poes is waarschijnlijk op dit moment ergens heel tevreden aan het slapen.'],
    ['Goed zo. Volgende vraag.', 'Wanneer heb je hem voor het laatst gezien? Als het antwoord "vanochtend" is: dat is geen vermissing. Dat is een poes.'],
    ['Schuur gecheckt?', 'Echt gecheckt? Met een zaklamp? Achter de grasmaaier? In die ene doos waar je kerstspullen in zitten?'],
    ['Laatste stap.', 'Sluit dit venster en lees het stappenplan. Je poes rekent op je. Niet echt, hij rekent nergens op, maar toch.']
  ];
  let panicI = 0;
  function setPanic() {
    $('#panicTitle').textContent = panicSteps[panicI][0];
    $('#panicText').textContent = panicSteps[panicI][1];
    $('#panicNext').style.display = panicI >= panicSteps.length - 1 ? 'none' : '';
  }
  $('#panicBtn').addEventListener('click', () => {
    panicI = 0; setPanic();
    if (panicModal.showModal) panicModal.showModal(); else panicModal.setAttribute('open', '');
    meow(0.9, 0.9);
  });
  $('#panicNext').addEventListener('click', () => { panicI = Math.min(panicSteps.length - 1, panicI + 1); setPanic(); });
  $('#panicClose').addEventListener('click', () => {
    panicModal.close ? panicModal.close() : panicModal.removeAttribute('open');
    toast('Goed plan. Neem brokjes mee. 🛍️');
    $('#stappenplan').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });
  const breatheTxt = $('#breathe span');
  setInterval(() => { breatheTxt.textContent = breatheTxt.textContent === 'adem in' ? 'adem uit' : 'adem in'; }, 4000);

  /* ======================================================
     STAPPENPLAN
     ====================================================== */
  $$('.step').forEach((s) => s.addEventListener('click', () => {
    s.classList.toggle('flipped');
    if (s.classList.contains('flipped') && Math.random() < 0.5) setTimeout(() => meow(rand(0.9, 1.3), 0.5, 0.2), 150);
  }));

  /* ======================================================
     BROKJESZAK
     ====================================================== */
  const treatStage = $('#treatStage');
  let rattles = 0, appeared = 0;
  const treatCats = ['🐈', '🐈‍⬛', '😺', '😼', '🙀', '😸'];
  function shakeTreats() {
    rattles++;
    rattle();
    treatStage.classList.remove('shake'); void treatStage.offsetWidth; treatStage.classList.add('shake');
    for (let i = 0; i < 8; i++) {
      const k = document.createElement('span');
      k.className = 'kibble';
      k.textContent = pick(['🟤', '🟫', '•']);
      k.style.left = rand(5, 92) + '%';
      k.style.animationDelay = rand(0, 0.3) + 's';
      treatStage.appendChild(k);
      setTimeout(() => k.remove(), 1500);
    }
    const chance = Math.min(0.92, 0.55 + rattles * 0.05);
    if (Math.random() < chance) {
      const n = Math.random() < 0.25 ? randi(2, 4) : 1;
      for (let i = 0; i < n; i++) {
        setTimeout(() => {
          appeared++;
          const c = document.createElement('span');
          c.className = 'treat-cat';
          c.textContent = pick(treatCats);
          c.style.left = rand(5, 75) + '%';
          treatStage.appendChild(c);
          meow(rand(0.9, 1.5), rand(0.35, 0.6));
          setTimeout(() => c.remove(), 2300);
          updTreat();
        }, 450 + i * 260);
      }
      if (n > 1) setTimeout(() => toast(`Er kwamen ${n} poezen op af. Eén daarvan is van jou. Misschien.`), 900);
    } else {
      setTimeout(() => toast(pick(['Niks. Harder rammelen.', 'Hij hoorde het wel. Hij komt alleen niet. Dat is een keuze.', 'Probeer het blik open te trekken. Dat werkt altijd.'])), 600);
    }
    updTreat();
  }
  function updTreat() { $('#treatCount').textContent = `Gerammeld: ${rattles} keer · Poezen verschenen: ${appeared}`; }
  let motionAsked = false;
  $('#treatBtn').addEventListener('click', () => {
    shakeTreats();
    if (!motionAsked && window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') {
      motionAsked = true;
      DeviceMotionEvent.requestPermission().then((s) => { if (s === 'granted') listenShake(); }).catch(() => {});
    }
  });
  let shakeListening = false, lastShake = 0;
  function listenShake() {
    if (shakeListening) return;
    shakeListening = true;
    window.addEventListener('devicemotion', (e) => {
      const a = e.accelerationIncludingGravity || e.acceleration;
      if (!a) return;
      const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
      const now = Date.now();
      if (m > 28 && now - lastShake > 900) {
        lastShake = now;
        const r = treatStage.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) shakeTreats();
        else { meow(1.2, 0.5); toast('Je schudt met je telefoon. Ergens in de wijk spitst een poes zijn oren.'); }
      }
    });
  }
  if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission !== 'function' && !finePointer) listenShake();

  /* ======================================================
     KATTENRADAR 3000
     ====================================================== */
  const radar = $('#radar'), blips = $('#radarBlips'), radarResult = $('#radarResult');
  const radarHits = [
    ['Poes gelokaliseerd: jouw schuur', 'Achter de fietsen. Hij kijkt je al drie uur aan en vindt het allemaal prima zo.'],
    ['Poes gelokaliseerd: de wasmand', 'Onder de schone was. Hij heeft er een nest van gemaakt. Je mag opnieuw strijken.'],
    ['Poes gelokaliseerd: bij Ans op nummer 14', 'Eet tonijn uit een kristallen schaaltje. Heeft daar een eigen kussen. Twijfelt over terugkomen.'],
    ['Poes gelokaliseerd: in een doos', 'Een doos die twee maten te klein is. Hij heeft nog nooit zo gelukkig gekeken.'],
    ['Poes gelokaliseerd: op het dak van de buren', 'Hij is er zelf op geklommen en kan er zelf ook weer af. Bel de brandweer niet. Echt niet.'],
    ['Poes gelokaliseerd: twee straten verderop', 'Doet alsof hij een tijger is. Zag een vogel. Denkt daar nu al 40 minuten over na.'],
    ['Poes gelokaliseerd: in jouw huis', 'Precies achter je. Niet omdraaien. Hij weet dat jij het weet.'],
    ['⚠️ Dubbelleven gedetecteerd', 'Jouw poes staat bij drie andere huishoudens bekend als "Tijger", "Meneer Bakker" en "Dikke". Hij krijgt overal eten.'],
    ['Poes gelokaliseerd: onder het dekbed', 'Ja, het dekbed waar jij vanochtend nog onder lag. Hij was er al die tijd.'],
    ['Poes gelokaliseerd: in de kast', 'Tussen je truien. Die zijn nu van hem. Zo werkt dat.']
  ];
  const scanLines = ['Snorharen detecteren…', 'Brokjesgeur trianguleren…', 'Buurvrouw Ans uithoren…', 'Schuren in de wijk doorzoeken…', 'Satelliet richten op dozen…', 'Verdacht spinnen gedetecteerd…'];
  let scanning = false;
  $('#radarForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (scanning) return;
    const q = $('#radarInput').value.trim();
    if (!q) {
      radarResult.innerHTML = '<p class="mono">FOUT 404</p><h3>Je moet wel iets invullen.</h3><p>Je poes kan ook niet lezen, maar die vult tenminste z\'n eigen bakje niet in.</p>';
      hiss();
      return;
    }
    scanning = true;
    radar.classList.add('scanning');
    blips.innerHTML = '';
    let i = 0;
    radarResult.innerHTML = `<p class="mono">SCANNEN: ${escapeHtml(q).toUpperCase()}</p><h3>Even geduld…</h3><p id="scanLine">${scanLines[0]}</p>`;
    const iv = setInterval(() => {
      i++;
      const sl = $('#scanLine'); if (sl) sl.textContent = scanLines[i % scanLines.length];
      const b = document.createElement('span');
      b.className = 'blip';
      b.textContent = pick(['🐈', '🐾', '🐟', '🐭', '📦']);
      const a = rand(0, Math.PI * 2), d = rand(14, 44);
      b.style.left = (50 + Math.cos(a) * d) + '%';
      b.style.top = (50 + Math.sin(a) * d) + '%';
      blips.appendChild(b);
      pop(rand(700, 1100));
    }, 380);
    setTimeout(() => {
      clearInterval(iv);
      scanning = false;
      radar.classList.remove('scanning');
      let hit = pick(radarHits);
      if (/schuur/i.test(q)) hit = ['Je weet het antwoord al.', 'Je typte zelf "schuur". Je onderbewustzijn weet waar hij is. Ga kijken.'];
      const conf = randi(101, 146);
      const dist = pick(['4 meter', '11 meter', '38 cm', '2 straten', 'achter je', '1 doos']);
      radarResult.innerHTML = `<p class="mono">✔ SCAN VOLTOOID · ZEKERHEID ${conf}% · AFSTAND ${dist.toUpperCase()}</p><h3>${hit[0]}</h3><p>${hit[1]}</p>`;
      meow(1.15, 0.6);
    }, 2800);
  });
  function escapeHtml(s) { return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  /* ======================================================
     IS DIT 'M? (swipe)
     ====================================================== */
  const deck = $('#deck');
  const furs = [
    { fur: '#f5a043', dark: '#cf6a1d', belly: '#fff2dd', n: 'rode kater' },
    { fur: '#3b3532', dark: '#1d1917', belly: '#f4efe9', n: 'zwart-witte poes' },
    { fur: '#9aa3ad', dark: '#6b737c', belly: '#eef0f2', n: 'grijze poes' },
    { fur: '#2a2522', dark: '#000', belly: '#2a2522', n: 'zwarte kater' },
    { fur: '#c9a27a', dark: '#7b5a3c', belly: '#f6ead9', n: 'cyperse poes' },
    { fur: '#f7efe3', dark: '#e8a35a', belly: '#fff', n: 'lapjeskat' },
    { fur: '#e9e3da', dark: '#b7aea1', belly: '#fff', n: '"witte" poes (beige van het vuil)' }
  ];
  const patterns = ['stripes', 'spots', 'patch', 'tux', 'none'];
  const accs = ['none', 'none', 'crown', 'glasses', 'bow', 'hat', 'chef', 'none'];
  const eyes = ['#a6e34f', '#ffcf3f', '#7fd2ff', '#f29b38', '#c9ff7a'];
  const bgs = ['#d6ff3d', '#ff9fd9', '#8fdcff', '#bcaaff', '#ffd3b8', '#fff3e4'];
  const names = ['Gerrit', 'Meneer Bakker', 'Dikke', 'Prinses Brokje', 'Tijger', 'Kees', 'Sjaak', 'Moos', 'Poekie', 'Bert', 'Loempia', 'Snoes', 'Karel', 'Tonijn', 'Dirk', 'Minnie', 'Henk', 'Saar', 'Spekkie', 'Barry', 'Fientje', 'Muis'];
  const finds = [
    'Gevonden in de schuur van nr. 7. Was niet kwijt.',
    'Zit al 3 dagen op een vensterbank. Kijkt boos.',
    'Gevonden op een warme motorkap. Weigert te vertrekken.',
    'Is van niemand. Is van iedereen. Is van de straat.',
    'Liep binnen tijdens een verjaardag. Heeft taart gegeten.',
    'Zat in een doos van de Hema. Doos is nu van hem.',
    'Gesignaleerd in 4 buurtapps tegelijk.',
    'Volgt de postbode. Al jaren.',
    'Gevonden. Geeft geen commentaar.',
    'Reageert op elke naam zolang er brokjes bij zijn.'
  ];
  const nopes = [
    (n) => `Nee. Dit is ${n}. ${n} woont bij de bakker en heeft een beter leven dan jij.`,
    (n) => `Helaas. ${n} heeft al 4 adressen. Een vijfde wordt lastig.`,
    (n) => `Dit is ${n}. ${n} is van niemand. Dat wil ${n} graag zo houden.`,
    (n) => `Nee. Dit is ${n}, en ${n} heeft jou nog nooit gezien. Zegt ${n}.`,
    (n) => `${n} kent je niet. ${n} wil je ook niet leren kennen. Volgende.`,
    (n) => `Ken je je eigen poes niet eens? Dit is ${n}. Echt hoor.`
  ];
  let seen = 0;
  function makeCard() {
    const f = pick(furs);
    const name = pick(names);
    const age = randi(1, 17);
    const el = document.createElement('div');
    el.className = 'mcard';
    el.dataset.name = name;
    el.innerHTML = `
      <div class="mcard__img" style="--bg:${pick(bgs)}">
        <span class="mcard__tag">GEVONDEN · ${randi(1, 59)} min geleden</span>
        <span class="mcard__stamp yes">DAT IS 'M</span><span class="mcard__stamp no">NOPE</span>
        ${catSVG({ ...f, pattern: pick(patterns), acc: pick(accs), eye: pick(eyes), judge: Math.random() < 0.4, wide: Math.random() < 0.3 })}
      </div>
      <div class="mcard__body">
        <h3>${name} <small>${age} jaar · ${f.n}</small></h3>
        <p>${pick(finds)}</p>
      </div>`;
    bindSwipe(el);
    return el;
  }
  function fillDeck() {
    while (deck.querySelectorAll('.mcard:not(.out)').length < 3) deck.prepend(makeCard());
  }
  function topCard() { const c = deck.querySelectorAll('.mcard:not(.out)'); return c[c.length - 1]; }
  function decide(yes) {
    const card = topCard(); if (!card || deck.querySelector('.verdict')) return;
    seen++;
    if (yes) {
      card.querySelector('.stamp, .mcard__stamp.yes').style.opacity = 1;
      meow(rand(1.2, 1.5), 0.5);
      const v = document.createElement('div');
      v.className = 'verdict';
      const n = card.dataset.name;
      const surprise = Math.random() < 0.08;
      v.innerHTML = surprise
        ? `<h3>HET IS 'M! 🎉</h3><p>…grapje. Het is ${n}. Maar je had heel even hoop, hè?</p><button class="btn btn--lime btn--sm" style="margin-top:1rem;align-self:flex-start">Volgende poes</button>`
        : `<h3>Nope.</h3><p>${pick(nopes)(n)}</p><button class="btn btn--lime btn--sm" style="margin-top:1rem;align-self:flex-start">Volgende poes</button>`;
      deck.appendChild(v);
      v.querySelector('button').addEventListener('click', () => { v.remove(); throwCard(card, 1); });
    } else {
      card.querySelector('.mcard__stamp.no').style.opacity = 1;
      if (Math.random() < 0.35) meow(rand(0.7, 0.9), 0.45, 0.2); else pop(300);
      throwCard(card, -1);
    }
    $('#matchStat').textContent = `Bekeken: ${seen} · Uw poes: nog steeds 0` + (seen > 9 ? ' · Misschien even in de schuur kijken?' : '');
  }
  function throwCard(card, dir) {
    card.classList.add('out');
    card.style.transform = `translate(${dir * 140}%, -10%) rotate(${dir * 28}deg)`;
    card.style.opacity = 0;
    setTimeout(() => card.remove(), 400);
    fillDeck();
  }
  function bindSwipe(el) {
    let sx = 0, sy = 0, dx = 0, active = false;
    el.addEventListener('pointerdown', (e) => {
      if (el !== topCard() || deck.querySelector('.verdict')) return;
      active = true; sx = e.clientX; sy = e.clientY; dx = 0;
      el.classList.add('dragging');
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!active) return;
      dx = e.clientX - sx;
      const dy = (e.clientY - sy) * 0.2;
      el.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 14}deg)`;
      el.querySelector('.mcard__stamp.yes').style.opacity = Math.max(0, dx / 110);
      el.querySelector('.mcard__stamp.no').style.opacity = Math.max(0, -dx / 110);
    });
    const end = () => {
      if (!active) return;
      active = false;
      el.classList.remove('dragging');
      if (Math.abs(dx) > 95) decide(dx > 0);
      else {
        el.style.transform = '';
        $$('.mcard__stamp', el).forEach(s => s.style.opacity = 0);
      }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }
  fillDeck();
  $('#yesBtn').addEventListener('click', () => decide(true));
  $('#noBtn').addEventListener('click', () => decide(false));
  $('#yesBtn').dataset.silent = '1'; $('#noBtn').dataset.silent = '1';

  /* ======================================================
     BUURTAPP
     ====================================================== */
  const chat = $('#chat');
  const P = {
    marieke: ['Marieke', '#d6336c'], henk: ['Henk (nr. 9)', '#1971c2'], ingrid: ['Ingrid', '#2f9e44'],
    ruud: ['Ruud', '#e8590c'], ans: ['Ans (nr. 14)', '#7048e8'], kevin: ['Kevin', '#0c8599'], gerda: ['Gerda', '#c2255c'],
    wim: ['Wim van de VvE', '#5c940d']
  };
  const script = [
    ['sys', 'Vandaag'],
    ['marieke', '🚨🚨 POES VERMIST 🚨🚨\nOnze Pluis is sinds vanochtend 08:15 niet meer gezien!!! Rood met wit, luistert naar Pluis (soms). Wil iedereen even in de schuur kijken 🙏😭'],
    ['marieke', '[foto]'],
    ['henk', 'Welke kleur?'],
    ['marieke', 'Rood met wit staat er toch Henk'],
    ['henk', 'Ah zo'],
    ['ingrid', 'Ik heb vanochtend een poes gezien!!'],
    ['ingrid', 'Grijs'],
    ['marieke', 'Pluis is rood'],
    ['ingrid', 'Kan ook rood geweest zijn, had m\'n bril niet op'],
    ['ruud', 'Heb je al in de schuur gekeken?'],
    ['marieke', 'JA RUUD'],
    ['ans', '👀'],
    ['kevin', 'Is dit niet de groep voor de oud papier container?'],
    ['gerda', 'Sterkte Marieke ❤️ Onze Tijger was ook een keer 3 dagen weg, zat in de garage van de overburen. Die waren op vakantie. Hij was best dik geworden. Ik weet niet waarvan.'],
    ['henk', 'Ik zie nu een poes op de schutting'],
    ['henk', 'Zwart'],
    ['ruud', 'Ook in de wasmand gekeken?'],
    ['marieke', '…'],
    ['marieke', 'Hij lag op bed. Onder het dekbed. De hele tijd. Sorry allemaal 🙈'],
    ['henk', 'Welke kleur was het dekbed?'],
    ['wim', 'Graag deze groep alleen gebruiken voor buurtzaken. Wie heeft er trouwens een ladder te leen?'],
    ['sys', 'Ans (nr. 14) heeft de groep verlaten']
  ];
  const autoReplies = [
    ['ruud', 'Heb je al in de schuur gekeken?'],
    ['henk', 'Welke kleur?'],
    ['ingrid', 'Ik heb hem gezien!! Nee wacht, dat was een vos.'],
    ['wim', 'Graag on-topic blijven. Dit is een groep voor buurtzaken.'],
    ['gerda', 'Sterkte ❤️🙏'],
    ['kevin', 'Wie heeft mij in deze groep gezet?'],
    ['ans', '👀'],
    ['henk', 'Ik zie nu een poes op de schutting. Weer zwart.'],
    ['marieke', 'Heb je al in de wasmand gekeken? Daar lag de mijne ook 🙈'],
    ['ruud', 'Mijn neef heeft een drone. Moet ik hem bellen?'],
    ['ingrid', 'Bij ons ook!! Nou ja, niet echt. Maar ik leef mee.'],
    ['wim', 'Er staat trouwens nog steeds een kliko op de stoep bij nr. 3']
  ];
  function chatTime() { const d = new Date(); return d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0'); }
  function addMsg(who, text, me = false) {
    const m = document.createElement('div');
    if (who === 'sys') { m.className = 'msg sys'; m.textContent = text; }
    else {
      m.className = 'msg' + (me ? ' me' : '');
      if (!me) { const b = document.createElement('b'); b.textContent = P[who][0]; m.style.setProperty('--c', P[who][1]); m.appendChild(b); }
      if (text === '[foto]') {
        const ph = document.createElement('div'); ph.className = 'photo'; ph.textContent = '🐈'; m.appendChild(ph);
        const cap = document.createElement('span'); cap.textContent = 'Foto uit 2014 (met kerstmuts)'; m.appendChild(cap);
      } else {
        const s = document.createElement('span'); s.textContent = text; s.style.whiteSpace = 'pre-wrap'; m.appendChild(s);
      }
      const t = document.createElement('small'); t.textContent = chatTime() + (me ? ' ✓✓' : ''); m.appendChild(t);
    }
    chat.appendChild(m);
    chat.scrollTop = chat.scrollHeight;
  }
  function typing(show) {
    let t = chat.querySelector('.typing');
    if (show && !t) { t = document.createElement('div'); t.className = 'typing'; t.innerHTML = '<span></span><span></span><span></span>'; chat.appendChild(t); chat.scrollTop = chat.scrollHeight; }
    if (!show && t) t.remove();
  }
  let chatStarted = false;
  function playChat(i = 0) {
    if (i >= script.length) return;
    const [who, text] = script[i];
    const delay = who === 'sys' ? 500 : Math.min(2600, 700 + text.length * 18);
    if (who !== 'sys') typing(true);
    setTimeout(() => {
      typing(false);
      addMsg(who, text);
      if (who !== 'sys') pop(rand(800, 1000));
      playChat(i + 1);
    }, reduced ? 200 : delay);
  }
  new IntersectionObserver((ents, obs) => {
    if (ents[0].isIntersecting && !chatStarted) { chatStarted = true; playChat(); obs.disconnect(); }
  }, { threshold: 0.35 }).observe($('.phone'));
  $('#chatForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = $('#chatInput');
    const v = inp.value.trim(); if (!v) return;
    inp.value = '';
    addMsg('me', v, true);
    const n = randi(1, 3);
    let t = 600;
    for (let k = 0; k < n; k++) {
      const [who, text] = /schuur/i.test(v) && k === 0 ? ['ruud', 'Eindelijk iemand die het snapt 👏'] : pick(autoReplies);
      setTimeout(() => typing(true), t);
      t += rand(900, 1700);
      setTimeout(() => { typing(false); addMsg(who, text); pop(900); }, t);
    }
  });

  /* ======================================================
     VAN DE TAFEL
     ====================================================== */
  const table = $('#table');
  const tableItems = ['☕', '🪴', '📱', '🥛', '🕶️', '🏆', '🧸', '🍷', '🖼️', '🔑', '🕯️', '📚', '🎂', '💍'];
  const ranks = [[0, 'Stagiair Huisdier'], [3, 'Junior Chaosmedewerker'], [6, 'Senior Tafelruimer'], [10, 'Manager Zwaartekracht'], [16, 'Directeur Gebroken Mokken'], [25, 'Opperkat van het Universum'], [50, 'Je bént een poes']];
  const quips = { '☕': 'Dat was je favoriete mok.', '📱': 'Barstje. Je zag het niet aankomen.', '💍': 'De verlovingsring. Hij rolt onder de bank. Voor altijd.', '🎂': 'Taart is van de vloer nog prima te eten. Toch?', '🍷': 'Op het witte tapijt. Natuurlijk.', '🏆': 'De trofee van de pubquiz. Verdiend.', '🖼️': 'Oma kijkt nu de andere kant op.', '🔑': 'Sleutels. Succes morgenochtend.' };
  let smashed = store.get('bk-smash', 0);
  function setRank() {
    let r = ranks[0][1];
    for (const [n, t] of ranks) if (smashed >= n) r = t;
    $('#rank').textContent = r;
    $('#smashCount').textContent = smashed;
  }
  function buildTable() {
    table.innerHTML = '';
    const items = tableItems.slice().sort(() => Math.random() - 0.5).slice(0, finePointer ? 9 : 6);
    items.forEach((it) => {
      const b = document.createElement('button');
      b.className = 'item';
      b.textContent = it;
      b.setAttribute('aria-label', 'Mep van de tafel');
      b.addEventListener('click', () => knock(b));
      table.appendChild(b);
    });
  }
  function knock(b) {
    if (b.classList.contains('gone')) return;
    const r = b.getBoundingClientRect();
    const paw = document.createElement('span');
    paw.className = 'paw'; paw.textContent = '🐾';
    paw.style.left = (r.left - 40) + 'px'; paw.style.top = (r.top + r.height * 0.2) + 'px';
    document.body.appendChild(paw);
    setTimeout(() => paw.remove(), 400);
    const f = document.createElement('span');
    f.className = 'falling';
    f.textContent = b.textContent;
    f.style.left = r.left + 'px'; f.style.top = r.top + 'px';
    f.style.fontSize = getComputedStyle(b).fontSize;
    f.style.setProperty('--dx', rand(40, 220) * (Math.random() < 0.8 ? 1 : -1) + 'px');
    f.style.setProperty('--rot', rand(180, 720) + 'deg');
    document.body.appendChild(f);
    b.classList.add('gone');
    smashed++; store.set('bk-smash', smashed); setRank();
    if (Math.random() < 0.4) mrrp();
    setTimeout(() => { crash(); if (navigator.vibrate) navigator.vibrate(40); }, 650);
    setTimeout(() => f.remove(), 1200);
    if (quips[b.textContent] && Math.random() < 0.7) toast(quips[b.textContent]);
    if ([3, 6, 10, 16, 25, 50].includes(smashed)) setTimeout(() => { toast('🎖️ Promotie! Nieuwe rang: ' + $('#rank').textContent); meow(1.3, 0.7); }, 700);
    if (!$$('.item:not(.gone)', table).length) setTimeout(() => toast('Tafel leeg. Je kijkt nu verwachtingsvol naar je baas. 😼', 3500), 900);
  }
  $('#resetTable').addEventListener('click', () => { buildTable(); toast(pick(['Baas zet alles terug. Baas leert het nooit.', 'Alles staat weer klaar. Voor jou. 😼'])); });
  buildTable(); setRank();

  /* ======================================================
     LASERPOINTER
     ====================================================== */
  const arena = $('#arena');
  const arenaDot = document.createElement('div');
  arenaDot.className = 'arena-dot laser-dot';
  arenaDot.style.display = 'none';
  arena.appendChild(arenaDot);
  const chasers = [];
  let almost = 0, laserTarget = null, globalMode = false;
  const globalDot = $('#laserDot');
  function addChaser(global = false) {
    const el = document.createElement('span');
    el.className = 'chaser' + (global ? ' global' : '');
    el.textContent = pick(['🐈', '🐈‍⬛', '🐈']);
    const c = { el, x: rand(40, 300), y: rand(40, 200), vx: 0, vy: 0, speed: rand(0.035, 0.075), global, cool: 0 };
    if (global) { c.x = rand(0, innerWidth); c.y = innerHeight + 40; document.body.appendChild(el); }
    else arena.appendChild(el);
    chasers.push(c);
    updChase();
    return c;
  }
  function updChase() { $('#chaseStat').textContent = `Achtervolgers: ${chasers.filter(c => !c.global).length} · Gevangen: 0 (natuurlijk) · Bijna: ${almost}`; }
  addChaser(); addChaser();
  function arenaPos(e) { const r = arena.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  arena.addEventListener('pointermove', (e) => { laserTarget = arenaPos(e); arenaDot.style.display = 'block'; $('#arenaHint').style.opacity = 0; });
  arena.addEventListener('pointerdown', (e) => { laserTarget = arenaPos(e); arenaDot.style.display = 'block'; $('#arenaHint').style.opacity = 0; });
  arena.addEventListener('pointerleave', () => { laserTarget = null; arenaDot.style.display = 'none'; });
  $('#addChaser').addEventListener('click', () => {
    if (chasers.filter(c => !c.global).length >= 12) { toast('Twaalf poezen is genoeg. Je bent geen kattenvrouw. Nog niet.'); return; }
    addChaser(); meow(rand(1, 1.5), 0.4);
  });
  let gMouse = { x: innerWidth / 2, y: innerHeight / 2 };
  window.addEventListener('pointermove', (e) => { gMouse = { x: e.clientX, y: e.clientY }; if (globalMode) { globalDot.style.left = e.clientX + 'px'; globalDot.style.top = e.clientY + 'px'; } }, { passive: true });
  const fullBtn = $('#fullLaser');
  function setGlobal(on) {
    globalMode = on;
    document.body.classList.toggle('laser-mode', on);
    fullBtn.textContent = on ? '⏹ Stop de laser (Esc)' : '🔴 Laser over de hele pagina';
    if (on) {
      globalDot.style.left = gMouse.x + 'px'; globalDot.style.top = gMouse.y + 'px';
      for (let i = 0; i < 4; i++) addChaser(true);
      toast('Laser aan. Ze komen eraan. Druk op Esc om te stoppen.');
      meow(1.2, 0.6);
    } else {
      for (let i = chasers.length - 1; i >= 0; i--) if (chasers[i].global) { chasers[i].el.remove(); chasers.splice(i, 1); }
    }
    kick();
  }
  fullBtn.addEventListener('click', (e) => { e.stopPropagation(); setGlobal(!globalMode); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && globalMode) setGlobal(false); });

  let arenaVisible = false, rafOn = false;
  new IntersectionObserver((ents) => { arenaVisible = ents[0].isIntersecting; kick(); }).observe(arena);
  function kick() { if (!rafOn && (arenaVisible || globalMode)) { rafOn = true; requestAnimationFrame(loop); } }
  let wander = { x: 200, y: 150, t: 0 };
  function loop(ts) {
    if (!(arenaVisible || globalMode)) { rafOn = false; return; }
    if (laserTarget) { arenaDot.style.left = laserTarget.x + 'px'; arenaDot.style.top = laserTarget.y + 'px'; }
    if (ts - wander.t > 2500) { wander = { x: rand(40, arena.clientWidth - 40), y: rand(40, arena.clientHeight - 40), t: ts }; }
    chasers.forEach((c, i) => {
      const tgt = c.global ? gMouse : (laserTarget || wander);
      const off = c.global ? 0 : (laserTarget ? 0 : i * 20);
      const dx = tgt.x + off - c.x, dy = tgt.y - c.y;
      const sp = laserTarget || c.global ? c.speed : c.speed * 0.25;
      c.vx = c.vx * 0.82 + dx * sp * 0.6;
      c.vy = c.vy * 0.82 + dy * sp * 0.6;
      c.x += c.vx; c.y += c.vy;
      const dist = Math.hypot(dx, dy);
      if (dist < 22 && (laserTarget || c.global) && ts > c.cool) {
        c.cool = ts + 1500;
        if (!c.global) { almost++; updChase(); }
        if (Math.random() < 0.3) mrrp();
        c.el.animate([{ marginTop: '0px' }, { marginTop: '-28px' }, { marginTop: '0px' }], { duration: 380 });
      }
      const flip = c.vx > 0.3 ? -1 : 1;
      c.el.style.transform = `translate(${c.x}px, ${c.y}px) translate(-50%, -50%) scaleX(${flip})`;
    });
    requestAnimationFrame(loop);
  }

  /* ======================================================
     PANIEKPOST-GENERATOR
     ====================================================== */
  function makePost(name, color, time) {
    const he = Math.random() < 0.5;
    const hij = he ? 'hij' : 'ze', Hij = he ? 'Hij' : 'Ze';
    const opens = ['🚨🚨🚨 VERMIST!!! 🚨🚨🚨', '😭😭 HELP!!! 😭😭', '‼️‼️ DRINGEND DELEN ‼️‼️', '🙏🙏 Lieve buurtgenoten 🙏🙏', '💔 IK BEN TEN EINDE RAAD 💔'];
    const mids = [
      `Onze ${name} is al ${time} niet meer thuis geweest!!!`,
      `Sinds ${time} hebben wij ${name} niet meer gezien en we zijn compleet in paniek.`,
      `${name} is al ${time} spoorloos!!! Dit is NIET normaal!!!`
    ];
    const extra = [
      `${Hij} doet dit echt NOOIT!!! (behalve vorige week. En die week ervoor.)`,
      `${Hij} is erg schuw maar gaat bij iedereen op schoot.`,
      `${Hij} is gechipt maar we weten niet meer bij welke databank 🙈`,
      `${Hij} heeft een gevoelige maag en mag echt geen tonijn. ANS.`,
      `${Hij} is binnenkat. Behalve buiten.`
    ];
    const asks = [
      'Wil iedereen even in de schuur, garage, kelder, auto, tuinhuis, wasmand en het hart kijken? 🙏',
      'Graag DELEN, ook als je niet in de buurt woont!! Je weet nooit!! Ook delen in het buitenland!!',
      'Heeft iemand een drone?? Of een helikopter??',
      'Alle tips zijn welkom, ook van paragnosten. Vooral van paragnosten.'
    ];
    const close = ['De kinderen zijn ontroostbaar 💔', 'We zijn er kapot van 💔💔💔', 'Ik heb al 3x gehuild en 1x in de schuur gekeken.', 'Ik heb sinds 10 minuten niet geslapen.'];
    const tag = '#' + name.toLowerCase().replace(/[^a-z0-9]/g, '');
    return `${pick(opens)}\n\n${pick(mids)} ${name} is een ${color} poes, luistert naar ${he ? 'zijn' : 'haar'} naam (nooit) en is ERG eigenwijs.\n\n${pick(extra)}\n\n${pick(asks)}\n\n${pick(close)}\n\n#vermist #poes ${tag} #helpdelen #schuur`;
  }
  const postText = $('#postText');
  let lastPost = null;
  let updT;
  function genPost() {
    const name = ($('#gName').value.trim() || 'Snoesje').slice(0, 30);
    const color = $('#gColor').value, time = $('#gTime').value;
    lastPost = makePost(name, color, time);
    postText.textContent = lastPost;
    clearTimeout(updT);
    updT = setTimeout(() => {
      postText.textContent = lastPost + `\n\n✏️ UPDATE: ${name} lag op de wasmand 🙈 sorry allemaal`;
      pop(900); meow(1.2, 0.5);
    }, 3000);
  }
  $('#genForm').addEventListener('submit', (e) => { e.preventDefault(); genPost(); });
  $('#againPost').addEventListener('click', genPost);
  $('#copyPost').addEventListener('click', async () => {
    if (!lastPost) genPost();
    const txt = postText.textContent + '\n\n(Lees eerst even: https://baaskwijt.nl)';
    try { await navigator.clipboard.writeText(txt); toast('Gekopieerd. Je weet wat je doet. Toch?'); }
    catch (e) { toast('Kopiëren lukte niet. Misschien is dat een teken.'); }
  });

  /* ======================================================
     CIJFERS
     ====================================================== */
  const counted = new WeakSet();
  const statObs = new IntersectionObserver((ents) => {
    ents.forEach((en) => {
      if (!en.isIntersecting || counted.has(en.target)) return;
      counted.add(en.target);
      const el = en.target, end = +el.dataset.count;
      const t0 = performance.now(), dur = 1400;
      (function tick(now) {
        const p = Math.min(1, (now - t0) / dur);
        const v = Math.round(end * (1 - Math.pow(1 - p, 3)));
        el.textContent = v.toLocaleString('nl-NL');
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, { threshold: 0.5 });
  $$('[data-count]').forEach((el) => statObs.observe(el));

  /* ======================================================
     VERSTOPTE POEZEN
     ====================================================== */
  const peekSVG = (fur) => `<svg viewBox="0 0 62 40"><path d="M6 40 C6 18 14 10 20 12 L14 0 L28 10 C30 9.5 32 9.5 34 10 L48 0 L42 12 C48 10 56 18 56 40Z" fill="${fur}" stroke="#16110e" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="22" cy="26" rx="4.5" ry="5.5" fill="#d6ff3d" stroke="#16110e" stroke-width="2"/><ellipse cx="40" cy="26" rx="4.5" ry="5.5" fill="#d6ff3d" stroke="#16110e" stroke-width="2"/><ellipse cx="22" cy="26" rx="1.6" ry="4" fill="#16110e"/><ellipse cx="40" cy="26" rx="1.6" ry="4" fill="#16110e"/></svg>`;
  const peekFurs = ['#f5a043', '#3b3532', '#9aa3ad', '#c9a27a', '#f7efe3', '#2a2522', '#e9e3da'];
  let found = store.get('bk-hc', []);
  if (!Array.isArray(found)) found = [];
  const hcCount = $('#hcCount'), hcBadge = $('#hcBadge');
  const hcLines = ['Gevonden! Hij zat er al de hele tijd.', 'Nog eentje. Ze zijn overal.', 'Deze was niet kwijt. Deze verstopte zich.', 'Gevonden. Hij doet alsof het jouw idee was.', 'Ha! Beter dan de hele buurtapp.', 'Weer eentje. Je hebt talent.', 'Jij moet de buurtapp gaan beheren.'];
  $$('.hidden-cat').forEach((h, i) => {
    const id = h.dataset.hc;
    h.innerHTML = peekSVG(peekFurs[i % peekFurs.length]);
    h.setAttribute('role', 'button');
    h.setAttribute('tabindex', '0');
    h.setAttribute('aria-label', 'Verstopte poes');
    if (found.includes(id)) { h.remove(); return; }
    const hit = () => {
      if (found.includes(id)) return;
      found.push(id); store.set('bk-hc', found);
      h.classList.add('found');
      const r = h.getBoundingClientRect();
      hearts(r.left + r.width / 2, r.top, 6, ['🐾', '✨', '😸', '⭐']);
      meow(rand(1.2, 1.6), 0.5);
      setTimeout(() => h.remove(), 650);
      updHc(true);
      if (found.length >= 7) setTimeout(win, 900);
      else toast(`${pick(hcLines)} (${found.length}/7)`);
    };
    h.addEventListener('click', hit);
    h.addEventListener('keydown', (e) => { if (e.key === 'Enter') hit(); });
  });
  function updHc(bump) {
    hcCount.textContent = found.length;
    if (bump) { hcBadge.classList.remove('bump'); void hcBadge.offsetWidth; hcBadge.classList.add('bump'); }
  }
  updHc(false);
  hcBadge.addEventListener('click', () => {
    if (found.length >= 7) { toast('Je hebt ze allemaal. Ga nu maar je eigen poes zoeken. (Schuur.)'); return; }
    toast(`Er zitten 7 poezen verstopt op deze pagina. Je hebt er ${found.length}. Kijk eens langs de randen…`, 3500);
    mrrp();
  });
  function win() {
    catRain(70);
    const m = $('#winModal');
    if (m.showModal) m.showModal(); else m.setAttribute('open', '');
  }
  $('#winClose').addEventListener('click', () => { const m = $('#winModal'); m.close ? m.close() : m.removeAttribute('open'); });

  /* ======================================================
     KATTENREGEN
     ====================================================== */
  const rain = $('#rain');
  function catRain(n = 40) {
    if (reduced) { toast('🐈🐈🐈 Het regent poezen. (Stilletjes, want je hebt beweging uitgezet.)'); return; }
    for (let i = 0; i < n; i++) {
      const d = document.createElement('span');
      d.className = 'drop';
      d.textContent = pick(['🐈', '🐈‍⬛', '😺', '😸', '😻', '🙀', '😼', '🐾']);
      d.style.left = rand(-2, 98) + 'vw';
      d.style.setProperty('--s', rand(26, 70) + 'px');
      d.style.setProperty('--d', rand(2.2, 4.5) + 's');
      d.style.setProperty('--r', rand(-540, 540) + 'deg');
      d.style.animationDelay = rand(0, 1.8) + 's';
      rain.appendChild(d);
      setTimeout(() => d.remove(), 7000);
    }
    for (let i = 0; i < 6; i++) setTimeout(() => meow(rand(0.8, 1.7), rand(0.35, 0.7), 0.22), i * 220);
  }

  /* ======================================================
     WANDELENDE POES
     ====================================================== */
  const walker = $('#walker');
  walker.innerHTML = '<span style="display:inline-block;transform:scaleX(-1)"><span>🐈</span></span>';
  function walk() {
    if (reduced || document.hidden || globalMode) { schedWalk(); return; }
    walker.style.setProperty('--dur', rand(11, 17) + 's');
    walker.classList.remove('go'); void walker.offsetWidth; walker.classList.add('go');
  }
  function schedWalk(first) { setTimeout(walk, first ? rand(14000, 22000) : rand(40000, 75000)); }
  walker.addEventListener('animationend', (e) => { if (e.animationName === 'walk') { walker.classList.remove('go'); schedWalk(); } });
  walker.addEventListener('click', () => {
    meow(rand(1, 1.4), 0.6);
    toast(pick(['Deze is ook niet van jou.', 'Hij loopt gewoon even door je scherm. Mag dat?', 'Hallo. Ik ben niet kwijt. Ik ben op pad.', 'Deze heeft vier adressen. Jij bent er niet een van.']));
    walker.classList.add('sit');
    setTimeout(() => walker.classList.remove('sit'), 1400);
  });
  schedWalk(true);

  /* ======================================================
     TOETSENBORD-GEKTE
     ====================================================== */
  let buf = '', keyTimes = [];
  const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let kIdx = 0;
  document.addEventListener('keydown', (e) => {
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
    // konami
    if (e.key === konami[kIdx]) { kIdx++; if (kIdx === konami.length) { kIdx = 0; catRain(90); toast('🎮 Kattenkenner-modus ontgrendeld. Het regent nu officieel poezen.'); } }
    else kIdx = e.key === konami[0] ? 1 : 0;
    // swipe-deck met pijltjes als in beeld
    const dr = deck.getBoundingClientRect();
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && dr.top < innerHeight && dr.bottom > 0 && kIdx < 5) {
      const v = deck.querySelector('.verdict');
      if (v) v.querySelector('button').click(); else decide(e.key === 'ArrowRight');
    }
    if (e.key.length !== 1) return;
    buf = (buf + e.key.toLowerCase()).slice(-12);
    if (/miauw$|miauw!$|meow$/.test(buf)) { buf = ''; catRain(45); toast('Miauw terug. 🐈'); }
    else if (/poes$/.test(buf)) { buf = ''; meow(1, 0.8); toast('Poes? Waar?! 👀'); }
    else if (/schuur$/.test(buf)) { buf = ''; mrrp(); toast('Ja. Daar zit hij. Ga nou maar kijken.'); }
    const now = performance.now();
    keyTimes = keyTimes.filter(t => now - t < 500); keyTimes.push(now);
    if (keyTimes.length >= 7) {
      keyTimes = [];
      toast('Je poes loopt over je toetsenbord. Typisch. ffffffjjjjjjjj;;;;;;;;;;');
      purr(1.2, 0.5);
    }
  });

  /* ======================================================
     POOTAFDRUKKEN (desktop)
     ====================================================== */
  if (finePointer && !reduced) {
    let lx = 0, ly = 0, side = 1, count = 0;
    document.addEventListener('mousemove', (e) => {
      const x = e.pageX, y = e.pageY;
      const d = Math.hypot(x - lx, y - ly);
      if (d < 70 || globalMode) return;
      const ang = Math.atan2(y - ly, x - lx) * 180 / Math.PI + 90;
      lx = x; ly = y; side *= -1;
      if (++count % 2) return;
      const p = document.createElement('span');
      p.className = 'print';
      p.textContent = '🐾';
      p.style.left = (x + side * 8) + 'px';
      p.style.top = y + 'px';
      p.style.transform = `rotate(${ang}deg)`;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 2300);
    }, { passive: true });
  }

  /* ======================================================
     DELEN
     ====================================================== */
  $('#shareBtn').addEventListener('click', async () => {
    const data = { title: 'Poes kwijt? Lees dit eerst.', text: 'Voordat je een bericht in de buurtapp zet… 🐈', url: 'https://baaskwijt.nl' };
    const msg = $('#shareMsg');
    try {
      if (navigator.share) { await navigator.share(data); msg.textContent = 'Verstuurd. De buurt dankt je.'; meow(1.2, 0.6); return; }
      await navigator.clipboard.writeText(data.url);
      msg.textContent = 'Link gekopieerd! Plak hem in de buurtapp. Onder elk vermist-bericht. 😼';
      meow(1.2, 0.6);
    } catch (e) {
      msg.textContent = 'https://baaskwijt.nl · kopieer maar handmatig. Net als vroeger.';
    }
  });

  /* ======================================================
     TABBLAD-TITEL
     ====================================================== */
  const origTitle = document.title;
  document.addEventListener('visibilitychange', () => {
    document.title = document.hidden ? pick(['😿 Kom terug…', '🐈 Is hij al terug?', '👀 Schuur gecheckt?']) : origTitle;
  });

  console.log('%c🐈 Ook hier zit hij niet.', 'font-size:22px;font-weight:bold;color:#ff5a1f');
  console.log('%cKijk eens in de schuur.', 'font-size:14px');
})();
