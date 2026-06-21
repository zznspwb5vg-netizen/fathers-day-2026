/* ══════════════════════════════════════════════════════════
   FATHER'S DAY PASSPORT — script.js
══════════════════════════════════════════════════════════ */

/* ── Image Config ─────────────────────────────────────────
   Drop photos into the images/ folder and update paths here.
   Only one place to change when you add real photos.
────────────────────────────────────────────────────────── */
const IMAGES = {
  hero:      'images/hero-dad.jpg',
  vacation1: 'images/vacation-1.jpg',
  vacation2: 'images/vacation-2.jpg',
  vacation3: 'images/vacation-3.jpg',
  family:    'images/family-1.jpg',
};

/* Extra photos shown in the Layer 7 memory grid.
   All photos in images/ except the four named ones above. */
const EXTRA_PHOTOS = [
  'IMG_0128_2.jpg','IMG_0132_2.jpg','IMG_0214_2.jpg','IMG_0229_2.jpg','IMG_0253_2.jpg',
  'IMG_1036_2.jpg','IMG_1299_2.jpg','IMG_1315_2.jpg','IMG_1457_2.jpg','IMG_1459_2.jpg',
  'IMG_1484_2.jpg','IMG_1490_2.jpg','IMG_1494_2.jpg','IMG_1575_2.jpg','IMG_2326_2.jpg',
  'IMG_2468_2.jpg','IMG_2865_2.jpg','IMG_3039_2.jpg','IMG_3196_2.jpg','IMG_3213_2.jpg',
  'IMG_3263_2.jpg','IMG_3306_2.jpg','IMG_3362_2.jpg','IMG_3364_3.jpg','IMG_3723_2.jpg',
  'IMG_3761_2.jpg','IMG_4159_2.jpg','IMG_4202_2.jpg','IMG_4592_2.jpg','IMG_4906_2.jpg',
  'IMG_4945_2.jpg','IMG_5005_2.jpg','IMG_5114_2.jpg','IMG_5121_2.jpg','IMG_5551_2.jpg',
  'IMG_7783_3.jpg','IMG_8422_2.jpg','IMG_9351_2.jpg','IMG_9386_2.jpg',
];

/* ── Destinations (Layer 4 wheel) ─────────────────────── */
const DESTINATIONS = [
  { name: 'Mountains',      emoji: '⛰️',  memory: 'The mountains — your idea, obviously. Still the best one.' },
  { name: 'Beach',          emoji: '🏖️',  memory: 'Saltwater and your playlist. Every time, somehow perfect.' },
  { name: 'Road Trip',      emoji: '🚗',  memory: 'Miles of open road. The best conversations happen there.' },
  { name: 'City',           emoji: '🏙️',  memory: 'Every city is better when you\'re pointing things out.' },
  { name: 'National Park',  emoji: '🌲',  memory: 'Wide open and full of wonder. Basically you, but outdoors.' },
  { name: 'Anywhere\nYou Pick', emoji: '🗺️', memory: 'Anywhere you pick is the right answer. That\'s just a fact.' },
];

const WHEEL_COLORS      = ['#c8941a','#7a1a2e','#e8d5a8','#1a2744','#d4a843','#5c1522'];
const WHEEL_TEXT_COLORS = ['#1a2744','#f5ead0','#1a2744','#f5ead0','#1a2744','#f5ead0'];

/* ── Star memories (Layer 6) ──────────────────────────── */
const STAR_DATA = {
  wisdom:     { title: 'The Wisdom',     text: 'You never told us what to think. You showed us how to think. That\'s rarer than you know.' },
  humor:      { title: 'The Humor',      text: 'The jokes. The timing. The delivery. We\'re all trying to be as funny as you. We\'re not close.' },
  heart:      { title: 'The Heart',      text: 'Everyone who meets you feels like they matter. That\'s not a skill. That\'s who you are.' },
  adventures: { title: 'The Adventures', text: 'You showed us the world isn\'t something to be cautious about — it\'s something to run toward.' },
  legacy:     { title: 'The Legacy',     text: 'We carry you with us. In how we talk to strangers. In how we face hard things. In how we love.' },
};

/* ── State ────────────────────────────────────────────── */
let currentLayer   = 0;
let audioCtx       = null;
let wheelAngle     = 0;
let wheelSpinning  = false;
let starsVisited   = new Set();
let envOpened      = new Set();
let scratchDone    = false;
let pullDone       = false;

/* ══════════════════════════════════════════════════════════
   AUDIO — soft chime via Web Audio API (no files needed)
══════════════════════════════════════════════════════════ */
function ensureAudio() {
  if (audioCtx) return;
  try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) {}
}

function playChime(freq = 880, type = 'sine', vol = 0.12) {
  if (prefersReducedMotion()) return;
  ensureAudio();
  if (!audioCtx) return;
  try {
    const osc  = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type      = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(vol, audioCtx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.9);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.92);
  } catch (_) {}
}

function playChord(freqs = [523, 659, 784]) {
  freqs.forEach((f, i) => setTimeout(() => playChime(f, 'triangle', 0.09), i * 60));
}

/* ══════════════════════════════════════════════════════════
   CONFETTI — lightweight canvas burst (~50 lines)
══════════════════════════════════════════════════════════ */
const CONFETTI_COLORS = ['#c8941a','#7a1a2e','#1a2744','#e8b84b','#f5ead0','#cc2200','#ffffff'];
let   confettiParticles = [];
let   confettiRaf;

function launchConfetti(cx = window.innerWidth / 2, cy = window.innerHeight * .35, count = 90) {
  if (prefersReducedMotion()) return;
  const canvas = document.getElementById('confetti-canvas');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');

  for (let i = 0; i < count; i++) {
    confettiParticles.push({
      x:    cx + (Math.random() - .5) * 80,
      y:    cy,
      vx:   (Math.random() - .5) * 14,
      vy:   Math.random() * -14 - 3,
      w:    Math.random() * 9 + 4,
      h:    Math.random() * 5 + 2,
      rot:  Math.random() * 360,
      drot: (Math.random() - .5) * 9,
      col:  CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      life: 1,
    });
  }

  if (confettiRaf) cancelAnimationFrame(confettiRaf);

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    confettiParticles = confettiParticles.filter(p => {
      p.vx  *= .985;
      p.vy  += .45;
      p.x   += p.vx;
      p.y   += p.vy;
      p.rot += p.drot;
      p.life -= .007;
      if (p.life <= 0 || p.y > canvas.height + 40) return false;

      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle   = p.col;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot * Math.PI / 180);
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
      return true;
    });

    if (confettiParticles.length > 0) {
      confettiRaf = requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  tick();
}

/* ══════════════════════════════════════════════════════════
   LAYER NAVIGATION
══════════════════════════════════════════════════════════ */
function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function showLayer(n) {
  const prev = document.getElementById(`layer-${currentLayer}`);
  const next = document.getElementById(`layer-${n}`);
  if (!next || n === currentLayer) return;

  prev.classList.remove('active');

  currentLayer = n;
  updateProgress(n);
  if (n > 0) playChord([440 + n * 40, 550 + n * 40, 660 + n * 40]);

  /* Show the next layer, then run layer-specific setup so layout is ready */
  setTimeout(() => {
    next.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    /* One RAF after active class so display:flex is painted before we measure */
    requestAnimationFrame(() => {
      if (n === 2) setupScratch();
      if (n === 4) setupWheel();
      if (n === 6) setupConstellation();
      if (n === 7) setTimeout(() => launchConfetti(window.innerWidth / 2, window.innerHeight * .3, 130), 400);
    });
  }, 80);
}

function nextLayer() { showLayer(currentLayer + 1); }
function goBack()    { if (currentLayer > 0) showLayer(currentLayer - 1); }

/* ══════════════════════════════════════════════════════════
   PROGRESS INDICATOR
══════════════════════════════════════════════════════════ */
function updateProgress(n) {
  const bar  = document.getElementById('progress');
  const back = document.getElementById('btn-back');

  if (n === 0) {
    bar.hidden  = true;
    back.hidden = true;
    return;
  }

  /* Back button hidden on the very first content layer — nowhere to go back to */
  back.hidden = (n === 1);
  bar.hidden  = false;
  document.getElementById('current-stamp').textContent = n;

  /* Rebuild dots as clickable buttons so any layer is reachable */
  const dots = document.getElementById('progress-dots');
  dots.innerHTML = '';
  for (let i = 1; i <= 7; i++) {
    const btn = document.createElement('button');
    let cls = 'dot';
    if (i < n)  cls += ' filled';
    if (i === n) cls += ' filled current';
    btn.className = cls;
    btn.setAttribute('aria-label', `Go to stamp ${i} of 7`);
    btn.addEventListener('click', () => showLayer(i));
    dots.appendChild(btn);
  }
}

/* ══════════════════════════════════════════════════════════
   LAYER 0 — SEAL BREAK
══════════════════════════════════════════════════════════ */
function breakSeal() {
  ensureAudio();
  const seal   = document.getElementById('wax-seal');
  const envOuter = document.getElementById('env-outer');
  const btn    = document.getElementById('btn-break-seal');

  btn.disabled = true;
  playChime(220, 'sawtooth', .07);

  seal.classList.add('cracking');

  setTimeout(() => {
    launchConfetti(window.innerWidth / 2, window.innerHeight * .4, 70);
    playChord([523, 659, 784, 1047]);
  }, 300);

  setTimeout(() => {
    envOuter.classList.add('breaking');
  }, 380);

  setTimeout(() => showLayer(1), 820);
}

/* ══════════════════════════════════════════════════════════
   LAYER 2 — SCRATCH-OFF CANVAS
══════════════════════════════════════════════════════════ */
function setupScratch() {
  if (scratchDone) return;
  const reveal = document.getElementById('scratch-reveal');
  const canvas = document.getElementById('scratch-canvas');

  /* Wait for layout then size the canvas to match the reveal div */
  requestAnimationFrame(() => {
    const dpr  = window.devicePixelRatio || 1;
    const rect = reveal.getBoundingClientRect();
    canvas.width  = rect.width  * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width  = rect.width  + 'px';
    canvas.style.height = rect.height + 'px';

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    /* Scratch-card gray surface with a subtle metallic gradient */
    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0,   '#888070');
    grad.addColorStop(.5,  '#aaa090');
    grad.addColorStop(1,   '#888070');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    /* Noise dots */
    for (let i = 0; i < rect.width * rect.height * .08; i++) {
      ctx.fillStyle = Math.random() > .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)';
      ctx.fillRect(Math.random() * rect.width, Math.random() * rect.height, 1, 1);
    }

    /* Instructional text */
    ctx.fillStyle   = 'rgba(255,255,255,.35)';
    ctx.font        = `bold ${Math.min(18, rect.width / 14)}px 'Playfair Display', serif`;
    ctx.textAlign   = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦ SCRATCH HERE ✦', rect.width / 2, rect.height / 2);

    /* Erasing mode */
    ctx.globalCompositeOperation = 'destination-out';

    let painting = false;
    let checkCount = 0;

    function getXY(e) {
      const r = canvas.getBoundingClientRect();
      const src = e.touches ? e.touches[0] : e;
      return { x: src.clientX - r.left, y: src.clientY - r.top };
    }

    function erase(e) {
      if (!painting) return;
      e.preventDefault();
      const { x, y } = getXY(e);
      ctx.beginPath();
      ctx.arc(x, y, 28, 0, Math.PI * 2);
      ctx.fill();

      /* Throttle: check percentage every 12 events */
      if (++checkCount % 12 === 0) checkPercent(ctx, canvas, dpr);
    }

    canvas.addEventListener('pointerdown',  e => { painting = true; erase(e); }, { passive: false });
    canvas.addEventListener('pointermove',  erase, { passive: false });
    canvas.addEventListener('pointerup',    () => painting = false);
    canvas.addEventListener('pointerleave', () => painting = false);
  });
}

function checkPercent(ctx, canvas, dpr) {
  if (scratchDone) return;
  /* Temporarily switch back to read pixels */
  const saved = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = 'source-over';
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  ctx.globalCompositeOperation = saved;

  let transparent = 0;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 128) transparent++;
  }

  const pct = transparent / (canvas.width * canvas.height);
  if (pct > .48) completeScratch(canvas);
}

function completeScratch(canvas) {
  if (scratchDone) return;
  scratchDone = true;

  canvas.style.transition = 'opacity .9s ease';
  canvas.style.opacity    = '0';
  setTimeout(() => canvas.style.display = 'none', 900);

  const btn = document.getElementById('btn-scratch-next');
  setTimeout(() => {
    btn.classList.remove('btn-hidden');
    btn.style.visibility = 'visible';
    launchConfetti(window.innerWidth / 2, window.innerHeight * .5, 55);
    playChord([659, 784, 1047]);
  }, 600);
}

/* ══════════════════════════════════════════════════════════
   LAYER 3 — PULL TAB
══════════════════════════════════════════════════════════ */
function pullDocument() {
  if (pullDone) return;
  pullDone = true;

  const win  = document.getElementById('folder-doc-window');
  const tab  = document.getElementById('pull-tab');
  const btn  = document.getElementById('btn-folder-next');

  tab.classList.add('pulled');
  tab.setAttribute('aria-disabled', 'true');
  win.classList.add('open');

  playChime(440, 'triangle', .08);

  setTimeout(() => {
    btn.classList.remove('btn-hidden');
    btn.style.visibility = 'visible';
  }, 900);
}

/* ══════════════════════════════════════════════════════════
   LAYER 4 — SPINNING WHEEL
══════════════════════════════════════════════════════════ */
function setupWheel() {
  const canvas = document.getElementById('wheel-canvas');
  const size   = Math.min(window.innerWidth - 60, 300);
  canvas.width  = size;
  canvas.height = size;

  /* Draw after fonts are ready */
  document.fonts.ready.then(() => drawWheel(0));
}

function drawWheel(angle) {
  const canvas = document.getElementById('wheel-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const cx  = canvas.width  / 2;
  const cy  = canvas.height / 2;
  const r   = cx - 14;
  const n   = DESTINATIONS.length;
  const sa  = (2 * Math.PI) / n;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  /* Outer shadow ring */
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,.15)';
  ctx.fill();

  DESTINATIONS.forEach((dest, i) => {
    const start = angle + i * sa;
    const end   = start + sa;
    const mid   = start + sa / 2;

    /* Slice */
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, end);
    ctx.closePath();
    ctx.fillStyle   = WHEEL_COLORS[i];
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,234,208,.5)';
    ctx.lineWidth   = 1.5;
    ctx.stroke();

    /* Text */
    const tr   = r * .65;
    const tx   = cx + tr * Math.cos(mid);
    const ty   = cy + tr * Math.sin(mid);
    const fs   = Math.max(9, Math.min(12, r / 13));

    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(mid + Math.PI / 2);
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle    = WHEEL_TEXT_COLORS[i];
    ctx.font         = `bold ${fs}px 'Playfair Display', serif`;

    const lines = dest.name.split('\n');
    if (lines.length > 1) {
      ctx.fillText(lines[0], 0, -fs * .65);
      ctx.fillText(lines[1], 0,  fs * .65);
    } else {
      const words = dest.name.split(' ');
      if (words.length >= 2 && dest.name.length > 8) {
        const half = Math.ceil(words.length / 2);
        ctx.fillText(words.slice(0, half).join(' '), 0, -fs * .65);
        ctx.fillText(words.slice(half).join(' '),    0,  fs * .65);
      } else {
        ctx.fillText(dest.name, 0, 0);
      }
    }
    ctx.restore();

    /* Emoji closer to center */
    const er = r * .32;
    ctx.font         = `${Math.max(12, fs + 2)}px sans-serif`;
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(dest.emoji, cx + er * Math.cos(mid), cy + er * Math.sin(mid));
  });

  /* Center hub */
  const hubGrad = ctx.createRadialGradient(cx - 4, cy - 4, 0, cx, cy, 20);
  hubGrad.addColorStop(0, '#b03040');
  hubGrad.addColorStop(1, '#5c0010');
  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  ctx.fillStyle   = hubGrad;
  ctx.fill();
  ctx.strokeStyle = '#c8941a';
  ctx.lineWidth   = 2.5;
  ctx.stroke();

  ctx.fillStyle    = 'rgba(245,234,208,.9)';
  ctx.font         = '12px sans-serif';
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦', cx, cy);
}

function spinWheel() {
  if (wheelSpinning) return;
  wheelSpinning = true;

  const btn = document.getElementById('btn-spin');
  btn.disabled   = true;
  btn.textContent = '…spinning…';

  const N       = Math.floor(Math.random() * DESTINATIONS.length);
  const sa      = (2 * Math.PI) / DESTINATIONS.length;
  const extra   = (4 + Math.floor(Math.random() * 4)) * 2 * Math.PI;

  /* Target angle: slice N's center lands at 12 o'clock (-PI/2) */
  const desired = -Math.PI / 2 - (N + .5) * sa;
  let   delta   = ((desired - wheelAngle) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
  if (delta < .2) delta += 2 * Math.PI;
  delta += extra;

  const start    = wheelAngle;
  const end      = start + delta;
  const duration = 3400 + Math.random() * 800;
  const t0       = performance.now();

  playChime(220, 'sine', .05);

  function tick(now) {
    const progress = Math.min((now - t0) / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 4);
    wheelAngle     = start + delta * eased;
    drawWheel(wheelAngle);

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      wheelAngle    = end;
      wheelSpinning = false;
      showDestination(N);
    }
  }

  requestAnimationFrame(tick);
}

function showDestination(idx) {
  const dest     = DESTINATIONS[idx];
  const stamp    = document.getElementById('dest-stamp');
  const memory   = document.getElementById('dest-memory');
  const reveal   = document.getElementById('dest-reveal');

  stamp.innerHTML  = `<span class="stamp-line-1">${dest.emoji} ${dest.name.replace('\n', ' ')}</span>`;
  memory.textContent = dest.memory;
  reveal.hidden    = false;

  playChord([523, 659, 784]);
  launchConfetti(window.innerWidth / 2, window.innerHeight * .4, 45);
}

/* ══════════════════════════════════════════════════════════
   LAYER 5 — ENVELOPE FLIP
══════════════════════════════════════════════════════════ */
function setupEnvelopes() {
  document.querySelectorAll('.cork-env').forEach(env => {
    const card = env.querySelector('.env-card');

    function toggle() {
      const opening = !env.classList.contains('open');
      env.classList.toggle('open');
      if (opening) {
        playChime(660, 'sine', .08);
        envOpened.add(env.dataset.id);

        if (env.dataset.id === 'uncle') {
          launchConfetti(window.innerWidth / 2, window.innerHeight * .5, 30);
        }
      }
    }

    card.addEventListener('click',  toggle);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });
}

/* ══════════════════════════════════════════════════════════
   LAYER 6 — CONSTELLATION
══════════════════════════════════════════════════════════ */
function setupConstellation() {
  spawnBgStars();
  drawConstellationLines();

  document.querySelectorAll('.star-pt').forEach(star => {
    star.addEventListener('click', () => openStar(star.dataset.star));
    star.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') openStar(star.dataset.star);
    });
  });
}

function spawnBgStars() {
  const field = document.getElementById('star-field');
  /* Remove any previously injected bg stars */
  field.querySelectorAll('.bg-star').forEach(s => s.remove());

  const count = Math.floor(field.offsetWidth * field.offsetHeight / 2800);
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'bg-star';
    const size  = Math.random() < .8 ? 1 : (Math.random() < .5 ? 2 : 3);
    const dim   = (.15 + Math.random() * .35).toFixed(2);
    const bright = Math.min(.9, +dim + .35 + Math.random() * .3).toFixed(2);
    s.style.cssText = [
      `left:${(Math.random() * 96 + 2)}%`,
      `top:${(Math.random() * 94 + 3)}%`,
      `width:${size}px`,
      `height:${size}px`,
      `--dur:${(1.5 + Math.random() * 3).toFixed(1)}s`,
      `--del:${(Math.random() * 4).toFixed(1)}s`,
      `--dim:${dim}`,
      `--bright:${bright}`,
    ].join(';');
    field.appendChild(s);
  }
}

function drawConstellationLines() {
  const svg   = document.getElementById('const-lines');
  const field = document.getElementById('star-field');
  svg.innerHTML = '';

  const connections = [
    ['wisdom', 'humor'],
    ['wisdom', 'heart'],
    ['humor',  'heart'],
    ['heart',  'adventures'],
    ['heart',  'legacy'],
  ];

  const fRect = field.getBoundingClientRect();

  connections.forEach(([a, b]) => {
    const sA = field.querySelector(`[data-star="${a}"]`);
    const sB = field.querySelector(`[data-star="${b}"]`);
    if (!sA || !sB) return;

    const rA = sA.getBoundingClientRect();
    const rB = sB.getBoundingClientRect();

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', rA.left - fRect.left + rA.width  / 2);
    line.setAttribute('y1', rA.top  - fRect.top  + rA.height / 2);
    line.setAttribute('x2', rB.left - fRect.left + rB.width  / 2);
    line.setAttribute('y2', rB.top  - fRect.top  + rB.height / 2);
    line.setAttribute('stroke', 'rgba(180,210,255,.18)');
    line.setAttribute('stroke-width', '1');
    line.setAttribute('stroke-dasharray', '3 5');
    svg.appendChild(line);
  });
}

function openStar(key) {
  const data  = STAR_DATA[key];
  const card  = document.getElementById('star-card');
  const title = document.getElementById('star-card-title');
  const text  = document.getElementById('star-card-text');
  const star  = document.querySelector(`[data-star="${key}"]`);

  title.textContent = data.title;
  text.textContent  = data.text;
  card.hidden       = false;

  if (star && !star.classList.contains('visited')) {
    star.classList.add('visited');
    playChime(880, 'sine', .1);
  }

  starsVisited.add(key);

  /* Show family photo + next button when all 5 clicked */
  if (starsVisited.size === Object.keys(STAR_DATA).length) {
    setTimeout(() => {
      document.getElementById('family-polaroid').hidden = false;
      const btn = document.getElementById('btn-stars-next');
      btn.classList.remove('btn-hidden');
      btn.style.visibility = 'visible';
      launchConfetti(window.innerWidth / 2, window.innerHeight * .5, 40);
      playChord([523, 659, 784, 1047]);
    }, 400);
  } else if (starsVisited.size >= 3) {
    /* Show the next button after 3 stars so it's not a hard gate */
    const btn = document.getElementById('btn-stars-next');
    btn.classList.remove('btn-hidden');
    btn.style.visibility = 'visible';
  }
}

function closeStarCard() {
  document.getElementById('star-card').hidden = true;
}

/* ══════════════════════════════════════════════════════════
   LAYER 7 — SHARE / PRINT
══════════════════════════════════════════════════════════ */
function initExtraGrid() {
  const grid = document.getElementById('ks-extra-photos');
  if (!grid) return;
  EXTRA_PHOTOS.forEach(filename => {
    const item = document.createElement('div');
    item.className = 'ks-extra-item';
    const img = document.createElement('img');
    img.src = 'images/' + filename;
    img.alt = '';
    img.loading = 'lazy';
    img.onerror = () => { item.style.display = 'none'; };
    item.appendChild(img);
    grid.appendChild(item);
  });
}

function shareOrPrint() {
  if (navigator.share) {
    navigator.share({
      title: "Happy Father's Day!",
      text:  "A little something made just for you. ❤️",
      url:   window.location.href,
    }).catch(() => window.print());
  } else {
    window.print();
  }
}

/* ══════════════════════════════════════════════════════════
   IMAGE PLACEHOLDER FALLBACKS
══════════════════════════════════════════════════════════ */
function initImageFallbacks() {
  document.querySelectorAll('img[data-placeholder]').forEach(img => {
    function handleError() {
      img.classList.add('broken');
      const ph = img.nextElementSibling;
      if (ph && ph.classList.contains('photo-ph')) ph.style.display = 'flex';
    }

    img.addEventListener('error', handleError);

    /* If already errored (cached 404) */
    if (img.complete && (img.naturalWidth === 0 || img.naturalHeight === 0)) {
      handleError();
    }
  });
}

/* ══════════════════════════════════════════════════════════
   INIT
══════════════════════════════════════════════════════════ */
window.addEventListener('DOMContentLoaded', () => {
  initImageFallbacks();
  setupEnvelopes();
  initExtraGrid();
  updateProgress(0);

  /* Resize: redraw constellation lines and wheel if visible */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (currentLayer === 6) {
        spawnBgStars();
        drawConstellationLines();
      }
      if (currentLayer === 4) setupWheel();
    }, 200);
  });
});
