import { burstConfetti, playFanfare, playTone, saveState } from "../engine.js";

const CARD_ICONS = ["🚀", "🍕", "🐱", "⚡", "💎", "🎮", "🔥", "🍀"];

export function renderArcade(ctx) {
  const { container, state, onHud, onBack } = ctx;
  let tab = "clicker";
  let combo = 1;
  let comboTimer = null;
  let autoInterval = null;

  // Reflex state
  let reflexPhase = "idle"; // idle | wait | ready | done
  let reflexStart = 0;
  let reflexTimer = null;
  let lastReflex = null;

  // Memory state
  let deck = [];
  let flipped = [];
  let matched = 0;
  let moves = 0;
  let lockBoard = false;

  container.innerHTML = `
    <section class="stage">
      <div class="stage-top">
        <h2>🕹️ Arcade Pack</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-pink" data-tab="clicker" type="button">Candy Clicker</button>
          <button class="btn btn-gold" data-tab="reflex" type="button">Reflex</button>
          <button class="btn btn-mint" data-tab="memory" type="button">Card Match</button>
          <button class="btn btn-blue" id="arBack" type="button">← Hub</button>
        </div>
      </div>
      <div id="arBody"></div>
    </section>
  `;

  const body = container.querySelector("#arBody");

  function powerCost() {
    return Math.round(25 * Math.pow(1.45, (state.powerLv || 1) - 1));
  }
  function autoCost() {
    return Math.round(50 * Math.pow(1.5, state.autoLv || 0));
  }

  function clearTimers() {
    clearTimeout(comboTimer);
    clearInterval(autoInterval);
    clearTimeout(reflexTimer);
    autoInterval = null;
  }

  function paint() {
    clearTimers();
    if (tab === "clicker") paintClicker();
    else if (tab === "reflex") paintReflex();
    else paintMemory();
  }

  function paintClicker() {
    const pLv = state.powerLv || 1;
    const aLv = state.autoLv || 0;
    const pPrice = powerCost();
    const aPrice = autoCost();

    body.innerHTML = `
      <div class="hud">
        <div>Power: <strong>+${pLv}</strong></div>
        <div>Combo: <strong>x<span id="arCombo">${combo}</span></strong></div>
        <div>Auto/s: <strong>${aLv * 2}</strong></div>
      </div>
      <div style="text-align:center;margin:12px 0 18px;">
        <button class="btn btn-pink" id="candyBtn" type="button" style="width:100%;max-width:340px;height:140px;font-size:24px;border-radius:28px;">
          TAP CANDY!
          <div style="font-size:15px;opacity:.92;margin-top:4px;" id="candyGain">+${pLv * combo} ★</div>
        </button>
      </div>
      <div class="shop-grid">
        <div class="item-card">
          <strong>Sugar Rush (Lv. ${pLv})</strong>
          <span style="font-size:13px;color:var(--muted);font-weight:700;">Boosts base tap power.</span>
          <button class="btn btn-gold" id="buyPow" type="button" ${state.stars < pPrice ? "disabled" : ""}>Buy (${pPrice} ★)</button>
        </div>
        <div class="item-card">
          <strong>Cookie Bot (Lv. ${aLv})</strong>
          <span style="font-size:13px;color:var(--muted);font-weight:700;">Adds +2 ★ per second.</span>
          <button class="btn btn-gold" id="buyAuto" type="button" ${state.stars < aPrice ? "disabled" : ""}>Buy (${aPrice} ★)</button>
        </div>
      </div>
    `;

    body.querySelector("#candyBtn").addEventListener("click", (e) => {
      const gain = (state.powerLv || 1) * combo;
      state.stars += gain;
      combo = Math.min(5, combo + 1);
      saveState(state);
      onHud();
      playTone(state, 520 + combo * 65, 0.06, "triangle", 0.07);
      burstConfetti(e.clientX, e.clientY, 10);
      body.querySelector("#arCombo").textContent = String(combo);
      body.querySelector("#candyGain").textContent = `+${(state.powerLv || 1) * combo} ★`;
      clearTimeout(comboTimer);
      comboTimer = setTimeout(() => {
        combo = 1;
        if (tab === "clicker") paintClicker();
      }, 950);
    });

    body.querySelector("#buyPow").addEventListener("click", () => {
      const cost = powerCost();
      if (state.stars < cost) return;
      state.stars -= cost;
      state.powerLv = (state.powerLv || 1) + 1;
      saveState(state);
      onHud();
      playFanfare(state);
      paintClicker();
    });

    body.querySelector("#buyAuto").addEventListener("click", () => {
      const cost = autoCost();
      if (state.stars < cost) return;
      state.stars -= cost;
      state.autoLv = (state.autoLv || 0) + 1;
      saveState(state);
      onHud();
      playFanfare(state);
      paintClicker();
    });

    if (aLv > 0) {
      autoInterval = setInterval(() => {
        state.stars += aLv * 2;
        saveState(state);
        onHud();
      }, 1000);
    }
  }

  function paintReflex() {
    const colorMap = {
      idle: "#2563eb",
      wait: "#f59e0b",
      ready: "#10b981",
      done: "#6366f1"
    };
    const labelMap = {
      idle: "Tap to start Reflex Test",
      wait: "Wait for green...",
      ready: "TAP NOW!",
      done: lastReflex !== null ? `${lastReflex} ms (+15 ★) — Tap to retry` : "Tap to retry"
    };

    body.innerHTML = `
      <div class="hud">
        <div>Last: <strong>${lastReflex !== null ? `${lastReflex} ms` : "-"}</strong></div>
        <div>Best: <strong>${state.bestReflex ? `${state.bestReflex} ms` : "-"}</strong></div>
      </div>
      <div class="arena" id="refArena" style="background:${colorMap[reflexPhase]};">${labelMap[reflexPhase]}</div>
    `;

    body.querySelector("#refArena").addEventListener("pointerdown", (e) => {
      if (reflexPhase === "idle" || reflexPhase === "done") {
        reflexPhase = "wait";
        playTone(state, 420, 0.06, "sine", 0.06);
        paintReflex();
        reflexTimer = setTimeout(() => {
          reflexPhase = "ready";
          reflexStart = performance.now();
          playTone(state, 880, 0.09, "triangle", 0.09);
          paintReflex();
        }, 1100 + Math.random() * 2100);
      } else if (reflexPhase === "wait") {
        clearTimeout(reflexTimer);
        reflexPhase = "idle";
        lastReflex = null;
        playTone(state, 180, 0.14, "sawtooth", 0.07);
        paintReflex();
      } else if (reflexPhase === "ready") {
        const ms = Math.round(performance.now() - reflexStart);
        lastReflex = ms;
        reflexPhase = "done";
        state.stars += 15;
        if (!state.bestReflex || ms < state.bestReflex) {
          state.bestReflex = ms;
          playFanfare(state);
        } else {
          playTone(state, 740, 0.1, "sine", 0.08);
        }
        saveState(state);
        onHud();
        burstConfetti(e.clientX, e.clientY, 22);
        paintReflex();
      }
    });
  }

  function resetDeck() {
    deck = [...CARD_ICONS, ...CARD_ICONS]
      .map((sym) => ({ sym, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map((x) => x.sym);
    flipped = [];
    matched = 0;
    moves = 0;
    lockBoard = false;
  }

  function paintMemory() {
    if (!deck.length) resetDeck();

    body.innerHTML = `
      <div class="hud">
        <div>Moves: <strong>${moves}</strong></div>
        <div>Pairs: <strong>${matched}/8</strong></div>
        <button class="btn btn-ghost" id="memReset" type="button">Shuffle</button>
      </div>
      <div class="cards" id="memGrid"></div>
    `;

    body.querySelector("#memReset").addEventListener("click", () => {
      resetDeck();
      paintMemory();
    });

    const grid = body.querySelector("#memGrid");
    deck.forEach((sym, idx) => {
      const isOpen = flipped.some((f) => f.idx === idx);
      const isDone = matched === 8;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "card" + (isOpen ? " open" : "") + (isDone ? " done" : "");
      btn.dataset.idx = String(idx);
      btn.textContent = isOpen || btn.dataset.matched === "1" ? sym : "?";

      btn.addEventListener("click", (e) => {
        if (lockBoard || btn.dataset.matched === "1" || flipped.some((f) => f.idx === idx)) return;
        btn.classList.add("open");
        btn.textContent = sym;
        playTone(state, 500 + idx * 15, 0.05, "triangle", 0.05);
        flipped.push({ idx, sym, btn });

        if (flipped.length === 2) {
          moves++;
          const [a, b] = flipped;
          flipped = [];
          if (a.sym === b.sym) {
            a.btn.dataset.matched = "1";
            b.btn.dataset.matched = "1";
            a.btn.classList.add("done");
            b.btn.classList.add("done");
            matched++;
            state.stars += 10;
            saveState(state);
            onHud();
            burstConfetti(e.clientX, e.clientY, 16);
            if (matched === 8) {
              state.stars += 50;
              saveState(state);
              onHud();
              playFanfare(state);
              burstConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 44);
            }
            paintMemory();
          } else {
            lockBoard = true;
            setTimeout(() => {
              a.btn.classList.remove("open");
              b.btn.classList.remove("open");
              a.btn.textContent = "?";
              b.btn.textContent = "?";
              lockBoard = false;
              paintMemory();
            }, 620);
          }
        }
      });

      grid.appendChild(btn);
    });
  }

  container.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      tab = btn.dataset.tab;
      playTone(state, 580, 0.06, "sine", 0.06);
      paint();
    });
  });

  container.querySelector("#arBack").addEventListener("click", () => {
    clearTimers();
    onBack();
  });

  paint();
  return clearTimers;
}
