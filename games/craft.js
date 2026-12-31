import { burstConfetti, playFanfare, playTone, saveState } from "../engine.js";

const EMOJIS = {
  Water: "💧",
  Sand: "🏖️",
  Fire: "🔥",
  Sprout: "🌱",
  Island: "🏝️",
  Jungle: "🌴",
  Glass: "🔮",
  Cloud: "☁️",
  Volcano: "🌋",
  Castle: "🏰",
  Storm: "⛈️",
  Oasis: "🪷"
};

const RECIPES = [
  ["Water", "Sand", "Island"],
  ["Island", "Sprout", "Jungle"],
  ["Sand", "Fire", "Glass"],
  ["Water", "Fire", "Cloud"],
  ["Jungle", "Fire", "Volcano"],
  ["Island", "Glass", "Castle"],
  ["Cloud", "Fire", "Storm"],
  ["Sand", "Storm", "Oasis"]
];

function findRecipe(a, b) {
  for (const [x, y, out] of RECIPES) {
    if ((x === a && y === b) || (x === b && y === a)) return out;
  }
  return null;
}

export function renderCraft(ctx) {
  const { container, state, onHud, onBack } = ctx;
  let picked = null;
  let statusText = "Tap two elements to combine them.";

  container.innerHTML = `
    <section class="stage">
      <div class="stage-top">
        <h2>🏝️ Island Craft</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-ghost" id="crReset" type="button">Reset Lab</button>
          <button class="btn btn-blue" id="crBack" type="button">← Hub</button>
        </div>
      </div>

      <div class="craft-board">
        <div class="mix-slot" id="crSlot"></div>
        <div style="text-align:center;font-weight:900;color:var(--blue-dark);" id="crStatus">${statusText}</div>
        <div class="elem-grid" id="crPool"></div>
      </div>
    </section>
  `;

  container.querySelector("#crBack").addEventListener("click", onBack);
  container.querySelector("#crReset").addEventListener("click", () => {
    state.discovered = ["Water", "Sand", "Fire", "Sprout"];
    picked = null;
    statusText = "Lab reset. Start mixing again!";
    saveState(state);
    playTone(state, 280, 0.1, "sine", 0.06);
    paint();
  });

  function paint() {
    const known = state.discovered || ["Water", "Sand", "Fire", "Sprout"];
    const slot = container.querySelector("#crSlot");
    const firstLabel = picked ? `${EMOJIS[picked] || "✨"} ${picked}` : "?";
    slot.innerHTML = `
      <span>${firstLabel}</span>
      <span>+</span>
      <span>?</span>
      <span>·</span>
      <span class="pill">${known.length} / ${Object.keys(EMOJIS).length} Discovered</span>
    `;
    container.querySelector("#crStatus").textContent = statusText;

    const pool = container.querySelector("#crPool");
    pool.innerHTML = "";

    known.forEach((name) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "elem-btn" + (picked === name ? " picked" : "");
      btn.textContent = `${EMOJIS[name] || "✨"} ${name}`;

      btn.addEventListener("click", (e) => {
        playTone(state, 460, 0.05, "triangle", 0.05);
        if (!picked) {
          picked = name;
          statusText = `Selected ${name}. Pick a second element.`;
          paint();
          return;
        }
        if (picked === name) {
          picked = null;
          statusText = "Selection cleared.";
          paint();
          return;
        }

        const out = findRecipe(picked, name);
        if (out) {
          const isNew = !known.includes(out);
          if (isNew) {
            state.discovered = [...known, out];
            state.stars += 30;
            saveState(state);
            playFanfare(state);
            burstConfetti(e.clientX, e.clientY, 34);
            statusText = `NEW DISCOVERY: ${EMOJIS[out] || "✨"} ${out}! (+30 ★)`;
            onHud();
          } else {
            playTone(state, 660, 0.08, "sine", 0.07);
            burstConfetti(e.clientX, e.clientY, 12);
            statusText = `Already found ${EMOJIS[out] || "✨"} ${out}.`;
          }
        } else {
          playTone(state, 210, 0.11, "sawtooth", 0.05);
          statusText = `No reaction between ${picked} and ${name}.`;
        }

        picked = null;
        paint();
      });

      pool.appendChild(btn);
    });
  }

  paint();
}
