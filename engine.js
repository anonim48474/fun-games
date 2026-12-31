const STORAGE_KEY = "fun_games_v2";

const defaultState = {
  stars: 250,
  sfx: true,
  beastSpent: 0,
  beastQty: {},
  discovered: ["Water", "Sand", "Fire", "Sprout"],
  bestDash: 0,
  bestReflex: 0,
  powerLv: 1,
  autoLv: 0
};

export function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      ...defaultState,
      ...raw,
      beastQty: { ...(raw.beastQty || {}) },
      discovered: Array.isArray(raw.discovered) && raw.discovered.length
        ? raw.discovered
        : [...defaultState.discovered]
    };
  } catch {
    return { ...defaultState, beastQty: {}, discovered: [...defaultState.discovered] };
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(state, freq = 520, duration = 0.08, type = "triangle", gainPeak = 0.08) {
  if (!state.sfx) return;
  const ctx = ensureAudio();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(90, freq * 1.35), now + duration);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playFanfare(state) {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    setTimeout(() => playTone(state, f, 0.14, "sine", 0.09), i * 65);
  });
}

export function mountClouds() {
  const sky = document.getElementById("sky");
  if (!sky || sky.childElementCount > 0) return;

  const specs = [
    { top: "6%", w: 180, h: 48, dur: 52, delay: -12, op: 0.92 },
    { top: "18%", w: 240, h: 62, dur: 68, delay: -34, op: 0.8 },
    { top: "36%", w: 145, h: 38, dur: 46, delay: -8, op: 0.72 },
    { top: "58%", w: 220, h: 56, dur: 74, delay: -48, op: 0.65 },
    { top: "78%", w: 165, h: 44, dur: 58, delay: -22, op: 0.58 }
  ];

  specs.forEach((s) => {
    const el = document.createElement("div");
    el.className = "cloud";
    el.style.top = s.top;
    el.style.width = `${s.w}px`;
    el.style.height = `${s.h}px`;
    el.style.opacity = String(s.op);
    el.style.animationDuration = `${s.dur}s`;
    el.style.animationDelay = `${s.delay}s`;
    sky.appendChild(el);
  });
}

const particles = [];
let fxCanvas = null;
let fxCtx = null;
let fxLoopStarted = false;

function ensureFxCanvas() {
  if (!fxCanvas) {
    fxCanvas = document.getElementById("fx");
    if (!fxCanvas) return null;
    fxCtx = fxCanvas.getContext("2d");
    const resize = () => {
      fxCanvas.width = window.innerWidth;
      fxCanvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
  }
  if (!fxLoopStarted && fxCtx) {
    fxLoopStarted = true;
    const tick = () => {
      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.life -= 0.022;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        fxCtx.globalAlpha = Math.max(0, p.life);
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.globalAlpha = 1;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  return fxCtx;
}

export function burstConfetti(x, y, count = 24) {
  ensureFxCanvas();
  const palette = ["#f472b6", "#38bdf8", "#facc15", "#4ade80", "#a78bfa"];
  const px = typeof x === "number" ? x : window.innerWidth * 0.5;
  const py = typeof y === "number" ? y : window.innerHeight * 0.35;

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const speed = 2.5 + Math.random() * 6.5;
    particles.push({
      x: px,
      y: py,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3.2,
      r: 3.5 + Math.random() * 4.5,
      color: palette[i % palette.length],
      life: 1
    });
  }
}

export function formatMoney(n) {
  return "$" + Math.max(0, Math.round(n)).toLocaleString("en-US");
}
