const $ = (s, c = document) => c.querySelector(s);

// Tahun footer
$('#year').textContent = new Date().getFullYear();

// Navbar, progress bar saat scroll
const nav = $('#nav'), bar = $('#progress');
function onScroll() {
  nav.classList.toggle('scrolled', scrollY > 30);
  const h = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = (scrollY / h) * 100 + '%';
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Menu mobile
const burger = $('#burger'), menu = $('#menu');
burger.addEventListener('click', () => {
  burger.classList.toggle('open');
  menu.classList.toggle('open');
});
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  burger.classList.remove('open');
  menu.classList.remove('open');
}));

// Animasi muncul halus saat scroll
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Hitung angka statistik
const counters = document.querySelectorAll('[data-count]');
const co = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, t0 = performance.now();
    (function tick(t) {
      const p = Math.min((t - t0) / 1400, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
    co.unobserve(el);
  });
}, { threshold: 0.6 });
counters.forEach(c => co.observe(c));

// Efek klik: ripple di tombol + lingkaran di titik klik
document.addEventListener('click', e => {
  const burst = document.createElement('span');
  burst.className = 'click-burst';
  burst.style.left = e.clientX + 'px';
  burst.style.top = e.clientY + 'px';
  document.body.appendChild(burst);
  setTimeout(() => burst.remove(), 600);

  const btn = e.target.closest('.btn');
  if (btn) {
    const r = btn.getBoundingClientRect(), size = Math.max(r.width, r.height);
    const rip = document.createElement('span');
    rip.className = 'ripple';
    rip.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    btn.appendChild(rip);
    setTimeout(() => rip.remove(), 650);
  }
});

// Cahaya lembut mengikuti kursor (desktop)
const glow = $('#glow');
if (matchMedia('(hover:hover)').matches) {
  addEventListener('mousemove', e => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  }, { passive: true });
} else {
  glow.remove();
}


// Tilt 3D + sorotan cahaya di kartu (desktop)
if (matchMedia('(hover:hover)').matches) {
  document.querySelectorAll('.card, .work').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.classList.add('tilting');
      el.style.setProperty('--mx', x * 100 + '%');
      el.style.setProperty('--my', y * 100 + '%');
      el.style.transform = `perspective(800px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 8}deg) translateY(-6px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.classList.remove('tilting');
      el.style.transform = '';
    });
  });

  // Tombol "magnet" ikut kursor sedikit
  document.querySelectorAll('.btn').forEach(b => {
    b.addEventListener('mousemove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    b.addEventListener('mouseleave', () => (b.style.transform = ''));
  });

}

// Parallax halus aurora saat scroll
const aurora = $('.aurora');
addEventListener('scroll', () => { aurora.style.transform = `translateY(${scrollY * -0.08}px)`; }, { passive: true });


// ===== TEKS PREMIUM =====
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function splitText(el, scrub) {
  let i = 0;
  (function walk(node) {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) return frag.appendChild(document.createTextNode(' '));
          const s = document.createElement('span');
          if (scrub) { s.className = 'sw'; s.textContent = t; frag.appendChild(s); i++; }
          else {
            const w = document.createElement('span'); w.className = 'w';
            s.className = 'w-in'; s.style.setProperty('--i', i++); s.textContent = t;
            w.appendChild(s); frag.appendChild(w);
          }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  })(el);
  el.classList.add('is-split');
}

// Judul: kata naik satu-satu dari balik "topeng"
const heroH1 = $('.hero h1');
splitText(heroH1);

const so = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in-view'); sfx.reveal(); so.unobserve(e.target); }
}), { threshold: 0.4 });
document.querySelectorAll('.split').forEach(el => { splitText(el); so.observe(el); });

// Paragraf: kata menyala mengikuti posisi scroll
const scrubs = [...document.querySelectorAll('.scrub')].map(el => {
  splitText(el, true);
  return { el, words: el.querySelectorAll('.sw') };
});

// Teks raksasa, parallax hero
const rows = [...document.querySelectorAll('.big-row')];
const heroText = $('.hero-text');
let ticking = false;
function frame() {
  ticking = false;
  const vh = innerHeight;
  scrubs.forEach(({ el, words }) => {
    const top = el.getBoundingClientRect().top;
    const p = clamp((vh * 0.88 - top) / (vh * 0.42));
    const n = words.length;
    words.forEach((w, i) => { w.style.opacity = (0.18 + 0.82 * clamp(p * (n + 3) - i)).toFixed(2); });
  });
  rows.forEach(r => {
    const rect = r.parentElement.getBoundingClientRect();
    const x = (rect.top - vh / 2) * 0.55 * +r.dataset.dir;
    r.style.transform = `translate3d(${-400 + x}px,0,0)`;
  });
  const y = scrollY;
  if (y < vh) {
    heroText.style.transform = `translateY(${y * 0.18}px)`;
    heroText.style.opacity = clamp(1 - y / (vh * 0.8));
  }
}
if (!RM) {
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  frame();
}


// ===== KARTU NAMA GANTUNG: ayun alami + bisa ditarik =====
const lan = $('.lanyard'), swing = $('#swing'), idc = $('.id-card');
if (lan && !RM) {
  const L = 200;
  let ang = 0, vel = 0, drag = false, t = 0, vis = true;
  new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(lan);

  function move(e) {
    const r = lan.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = Math.max(e.clientY - (r.top - L), 80);
    const prev = ang;
    ang = clamp(-Math.atan2(dx, dy) * 180 / Math.PI, -40, 40);
    vel = ang - prev;
  }
  idc.addEventListener('pointerdown', e => {
    drag = true; idc.setPointerCapture(e.pointerId); idc.classList.add('grabbing'); move(e);
  });
  idc.addEventListener('pointermove', e => { if (drag) move(e); });
  const end = () => { drag = false; idc.classList.remove('grabbing'); };
  idc.addEventListener('pointerup', end);
  idc.addEventListener('pointercancel', end);

  (function loop() {
    if (vis) {
      t += 0.016;
      if (!drag) {
        const target = Math.sin(t * 0.9) * 2.8;
        vel += -0.035 * (ang - target) - 0.022 * vel;
        ang += vel;
      }
      swing.style.transform = `rotate(${ang.toFixed(3)}deg)`;
      idc.style.transform = `rotateY(${(Math.sin(t * 0.8) * 9 + vel * 3).toFixed(2)}deg)`;
    }
    requestAnimationFrame(loop);
  })();
} else if (idc) {
  idc.style.cursor = 'default';
}


// ===== LOADER + MULAI ANIMASI =====
const loader = $('#loader');
function ready() {
  document.body.classList.add('ready');
  heroH1.classList.add('in-view');
  if (loader) { loader.classList.add('done'); setTimeout(() => loader.remove(), 1100); }
  audio.setReady();
  startTyping();
}

// ===== TEKS MENGETIK =====
function startTyping() {
  const el = $('#typed');
  if (!el) return;
  const words = ['toko online', 'website sekolah', 'company profile', 'undangan digital', 'landing page'];
  if (RM) { el.textContent = words[0]; return; }
  let w = 0, c = 0, del = false;
  (function tick() {
    const word = words[w];
    c += del ? -1 : 1;
    el.textContent = word.slice(0, c);
    if (!del) sfx.key();
    let d = del ? 35 : 75;
    if (!del && c === word.length) { del = true; d = 1500; }
    else if (del && c === 0) { del = false; w = (w + 1) % words.length; d = 350; }
    setTimeout(tick, d);
  })();
}

// ===== PARTIKEL TERHUBUNG DI LATAR =====
const cv = $('#fx');
if (cv && !RM) {
  const ctx = cv.getContext('2d');
  let P = [];
  const mouse = { x: -999, y: -999 };
  const init = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = innerWidth * d; cv.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    P = Array.from({ length: innerWidth < 700 ? 28 : 62 }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, r: Math.random() * 1.4 + .6
    }));
  };
  init();
  addEventListener('resize', init);
  addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  (function draw() {
    if (!document.hidden) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
        if (p.y < 0 || p.y > innerHeight) p.vy *= -1;
        ctx.fillStyle = 'rgba(255,225,170,.65)';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        for (let k = i + 1; k < P.length; k++) {
          const q = P[k], dx = p.x - q.x, dy = p.y - q.y, dist = dx * dx + dy * dy;
          if (dist < 14000) {
            ctx.strokeStyle = `rgba(255,170,80,${(.2 * (1 - dist / 14000)).toFixed(3)})`;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        const ex = p.x - mouse.x, ey = p.y - mouse.y, md = ex * ex + ey * ey;
        if (md < 22000) {
          ctx.strokeStyle = `rgba(255,200,90,${(.4 * (1 - md / 22000)).toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      });
    }
    requestAnimationFrame(draw);
  })();
}

// ===== KURSOR KUSTOM (desktop) =====
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !RM) {
  const dot = document.createElement('i'), ring = document.createElement('i');
  dot.className = 'cur-dot'; ring.className = 'cur-ring';
  document.body.append(ring, dot);
  document.body.classList.add('has-cursor');
  let cx = innerWidth / 2, cy = innerHeight / 2, rx = cx, ry = cy;
  addEventListener('mousemove', e => {
    cx = e.clientX; cy = e.clientY;
    dot.style.transform = `translate(${cx}px,${cy}px)`;
  }, { passive: true });
  (function follow() {
    rx += (cx - rx) * 0.16; ry += (cy - ry) * 0.16;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    requestAnimationFrame(follow);
  })();
  document.addEventListener('mouseover', e => ring.classList.toggle('hot', !!e.target.closest('a,button,.id-card,.card')));
  document.addEventListener('mousedown', () => ring.classList.add('down'));
  document.addEventListener('mouseup', () => ring.classList.remove('down'));
}

// ===== PERCIKAN WARNA SAAT KLIK =====
document.addEventListener('click', e => {
  if (RM) return;
  const colors = ['#ff8a1f', '#ffd24a', '#ff3d7f', '#fff0b8'];
  for (let i = 0; i < 12; i++) {
    const p = document.createElement('i');
    const a = (Math.PI * 2 * i) / 12 + Math.random() * 0.5, d = 40 + Math.random() * 55;
    p.className = 'spark';
    p.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d).toFixed(1)}px;background:${colors[i % 4]}`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 750);
  }
});


// ===== SOUND ENGINE v2: hangat, premium, berefek reverb (dibuat langsung oleh browser) =====
const audio = (() => {
  const VOL = 0.7; // volume utama (0 - 1)
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx, master, sfxBus, musicBus, verb, noiseBuf, lp, btn;
  let on = false, musicOn = false, welcomed = false, pageReady = false, unlockBound = false, ci = 0;
  const voices = [];

  // Akor ambient: Cmaj9 - Am9 - Fmaj9 - G(add9)
  const chords = [
    [130.81, 196.00, 329.63, 493.88, 587.33],
    [110.00, 164.81, 261.63, 392.00, 493.88],
    [87.31, 130.81, 220.00, 329.63, 392.00],
    [98.00, 146.83, 246.94, 329.63, 440.00]
  ];
  // Nada lonceng lembut yang cocok dengan tiap akor
  const plucks = [
    [523.25, 659.25, 783.99, 987.77, 1174.66],
    [440.00, 523.25, 659.25, 783.99, 987.77],
    [349.23, 440.00, 523.25, 659.25, 783.99],
    [392.00, 493.88, 587.33, 659.25, 880.00]
  ];
  const live = () => on && ctx && ctx.state === 'running';

  // Reverb buatan (ruang besar yang lembut)
  function makeIR(sec = 3.4) {
    const len = Math.floor(ctx.sampleRate * sec), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c); let v = 0;
      for (let i = 0; i < len; i++) {
        v += ((Math.random() * 2 - 1) - v) * 0.3;
        d[i] = v * Math.pow(1 - i / len, 2.8);
      }
    }
    return ir;
  }

  function init() {
    if (ctx) return true;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3;
    master.connect(comp); comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.55; musicBus.connect(master);
    verb = ctx.createConvolver(); verb.buffer = makeIR();
    const vg = ctx.createGain(); vg.gain.value = 0.85; verb.connect(vg); vg.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }

  // Nada "lonceng kaca" (sintesis FM): jernih, mahal, tidak norak
  function bell(f, o = {}) {
    if (!live()) return;
    const t = ctx.currentTime + (o.delay || 0), dur = o.dur || 1.2, vol = o.vol || 0.06;
    const car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
    car.type = 'sine'; car.frequency.value = f;
    mod.type = 'sine'; mod.frequency.value = f * (o.ratio || 3.5);
    mg.gain.setValueAtTime(f * (o.index || 1.2), t);
    mg.gain.exponentialRampToValueAtTime(0.01, t + dur * 0.55);
    mod.connect(mg); mg.connect(car.frequency);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    car.connect(g); g.connect(o.bus || sfxBus);
    const s = ctx.createGain(); s.gain.value = o.send == null ? 0.45 : o.send;
    g.connect(s); s.connect(verb);
    car.start(t); mod.start(t);
    car.stop(t + dur + 0.05); mod.stop(t + dur + 0.05);
  }

  // Desir udara lembut
  function air(dur = 0.6, vol = 0.03, from = 500, to = 2600, Q = 1.2, delay = 0) {
    if (!live()) return;
    const t = ctx.currentTime + delay, src = ctx.createBufferSource();
    src.buffer = noiseBuf; src.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = Q;
    bp.frequency.setValueAtTime(from, t); bp.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + dur * 0.45);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    src.connect(bp); bp.connect(g); g.connect(sfxBus);
    const s = ctx.createGain(); s.gain.value = 0.5; g.connect(s); s.connect(verb);
    src.start(t); src.stop(t + dur + 0.05);
  }

  // Musik latar: pad hangat + lonceng generatif pelan
  function startMusic() {
    if (musicOn) return; musicOn = true;
    lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = 0.5;
    const padOut = ctx.createGain(); lp.connect(padOut); padOut.connect(musicBus);
    const ps = ctx.createGain(); ps.gain.value = 0.55; padOut.connect(ps); ps.connect(verb);
    const lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 0.06; lg.gain.value = 260; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    chords[0].forEach(f => {
      const pair = [['triangle', -7], ['sine', 7]].map(([type, det]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.value = f; o.detune.value = det; g.gain.value = 0.022;
        o.connect(g); g.connect(lp); o.start(); return o;
      });
      voices.push(pair);
    });
    setInterval(() => {
      ci = (ci + 1) % chords.length;
      voices.forEach((pair, i) => pair.forEach(o => o.frequency.setTargetAtTime(chords[ci][i], ctx.currentTime, 1.3)));
      if (live()) bell(chords[ci][0] * 2, { dur: 3.2, vol: 0.028, bus: musicBus, send: 0.6, ratio: 2, index: 0.4 });
    }, 8000);
    setInterval(() => {
      if (!live() || Math.random() > 0.55) return;
      const n = plucks[ci][Math.floor(Math.random() * plucks[ci].length)];
      bell(n, { dur: 2.4, vol: 0.026, bus: musicBus, send: 0.75, ratio: 2, index: 0.6 });
      if (Math.random() > 0.8) bell(n * 2, { dur: 1.6, vol: 0.01, bus: musicBus, send: 0.8, ratio: 2, index: 0.3, delay: 0.18 });
    }, 520);
    addEventListener('scroll', () => {
      if (!on) return;
      const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
      lp.frequency.setTargetAtTime(600 + p * 1600, ctx.currentTime, 0.4);
    }, { passive: true });
  }

  // Tombol suara kecil di pojok kiri bawah
  const ICON_ON = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>';
  const ICON_OFF = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/></svg>';
  function buildButton() {
    btn = document.createElement('button');
    btn.className = 'snd-toggle'; btn.setAttribute('aria-label', 'Nyalakan / matikan suara');
    btn.innerHTML = ICON_ON;
    btn.addEventListener('click', () => (on ? api.disable() : api.enable()));
    document.body.appendChild(btn);
  }
  function paint() {
    if (!btn) return;
    btn.innerHTML = on ? ICON_ON : ICON_OFF;
    btn.classList.toggle('off', !on);
  }

  const api = {
    isOn: () => on,
    enable() {
      if (!init()) return;
      on = true;
      master.gain.setTargetAtTime(VOL, ctx.currentTime, 0.35);
      startMusic();
      if (!unlockBound) {
        unlockBound = true;
        // Browser mengizinkan suara setelah interaksi pertama (klik / ketuk / keyboard)
        const evs = ['pointerdown', 'pointerup', 'keydown', 'touchend', 'click'];
        const unlock = () => ctx.resume().then(() => {
          if (ctx.state !== 'running') return;
          evs.forEach(ev => removeEventListener(ev, unlock));
          api.welcome();
        }).catch(() => {});
        evs.forEach(ev => addEventListener(ev, unlock, { passive: true }));
      }
      ctx.resume().then(() => api.welcome()).catch(() => {});
      paint();
    },
    disable() {
      if (!ctx) return;
      on = false;
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
      setTimeout(() => { if (!on) ctx.suspend(); }, 700);
      paint();
    },
    tone: bell, whoosh: air,
    suspend() { if (on && ctx) ctx.suspend(); },
    resume() { if (on && ctx) ctx.resume(); },
    setReady() { pageReady = true; api.welcome(); },
    welcome() { if (welcomed || !pageReady || !live()) return; welcomed = true; sfx.enter(); }
  };

  buildButton();
  return api;
})();

const sfx = {
  click() {
    audio.tone(1318.5, { dur: 0.35, vol: 0.045, ratio: 3, index: 0.8, send: 0.35 });
    audio.tone(1975.5, { dur: 0.25, vol: 0.02, ratio: 2, index: 0.5, send: 0.3, delay: 0.03 });
  },
  hover() { audio.tone(2637, { dur: 0.18, vol: 0.011, ratio: 2, index: 0.4, send: 0.5 }); },
  key() { audio.whoosh(0.03, 0.022, 1800, 2600, 4); },
  reveal() { audio.whoosh(0.7, 0.022, 600, 2800, 0.9); },
  clink() {
    audio.tone(2093, { dur: 1.1, vol: 0.04, ratio: 3.5, index: 1.0, send: 0.6 });
    audio.tone(3136, { dur: 0.8, vol: 0.02, ratio: 2, index: 0.5, send: 0.6, delay: 0.05 });
  },
  swish() { audio.whoosh(0.4, 0.03, 300, 1500, 1); },
  enter() {
    audio.whoosh(1.1, 0.05, 200, 3400, 0.8);
    [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((f, i) =>
      audio.tone(f, { dur: 2.4, vol: 0.05, ratio: 3.5, index: 1.0, send: 0.7, delay: 0.35 + i * 0.12 }));
    audio.tone(1567.98, { dur: 3, vol: 0.02, ratio: 2, index: 0.5, send: 0.8, delay: 1.1 });
  }
};

// ===== SUARA OTOMATIS =====
audio.enable();
setTimeout(ready, RM ? 0 : 1500);

document.addEventListener('visibilitychange', () => document.hidden ? audio.suspend() : audio.resume());

// efek suara interaksi
document.addEventListener('click', () => sfx.click());
let lastEl = null, lastT = 0;
document.addEventListener('mouseover', e => {
  const el = e.target.closest('a,button,.card,.id-card,.chip');
  if (el && el !== lastEl && performance.now() - lastT > 90) { sfx.hover(); lastT = performance.now(); }
  lastEl = el;
});
if (idc) {
  idc.addEventListener('pointerdown', () => sfx.clink());
  idc.addEventListener('pointerup', () => sfx.swish());
}
