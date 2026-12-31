import { burstConfetti, playFanfare, playTone, saveState } from "../engine.js";

const ROUNDS = [
  {
    pin: "🗼",
    clue: "Croissants, iron lattice tower by the Seine, evening lights.",
    options: ["France", "Italy", "Spain", "Belgium"],
    answer: "France"
  },
  {
    pin: "🍣",
    clue: "Bullet trains, snow-capped Mount Fuji, pink sakura avenues.",
    options: ["South Korea", "Japan", "Thailand", "Taiwan"],
    answer: "Japan"
  },
  {
    pin: "🌮",
    clue: "Ancient stone pyramids, street tacos, bright festival skulls.",
    options: ["Chile", "Mexico", "Peru", "Colombia"],
    answer: "Mexico"
  },
  {
    pin: "🦘",
    clue: "Sail-shaped harbor roof, red outback desert, hopping locals.",
    options: ["Canada", "New Zealand", "Australia", "South Africa"],
    answer: "Australia"
  },
  {
    pin: "🕌",
    clue: "Bridges across the Bosphorus, hot-air balloons over valleys, tulip tea.",
    options: ["Greece", "Turkey", "Egypt", "Morocco"],
    answer: "Turkey"
  }
];

export function renderGeo(ctx) {
  const { container, state, onHud, onBack } = ctx;
  let index = 0;
  let score = 0;
  let locked = false;

  container.innerHTML = `
    <section class="stage">
      <div class="stage-top">
        <h2>🌍 GeoGuessr</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <span class="pill">Score: <strong id="gScore">0</strong>/5</span>
          <button class="btn btn-blue" id="gBack" type="button">← Hub</button>
        </div>
      </div>

      <div class="item-card" style="max-width:560px;margin:0 auto 16px;text-align:center;padding:24px;">
        <div style="font-size:48px;" id="gPin">📍</div>
        <div style="font-size:20px;font-weight:900;margin-top:8px;" id="gClue"></div>
      </div>

      <div class="elem-grid" id="gOpts"></div>
      <div style="text-align:center;font-size:18px;font-weight:900;margin-top:14px;" id="gNote"></div>
    </section>
  `;

  container.querySelector("#gBack").addEventListener("click", onBack);

  function paint() {
    locked = false;
    container.querySelector("#gScore").textContent = String(score);
    const optsBox = container.querySelector("#gOpts");
    const note = container.querySelector("#gNote");
    note.textContent = "";

    if (index >= ROUNDS.length) {
      container.querySelector("#gPin").textContent = "🏆";
      container.querySelector("#gClue").textContent = `Round complete! You scored ${score} / ${ROUNDS.length}.`;
      optsBox.innerHTML = `<button class="btn btn-mint" id="gRetry" type="button">Play Again</button>`;
      optsBox.querySelector("#gRetry").addEventListener("click", () => {
        index = 0;
        score = 0;
        paint();
      });
      return;
    }

    const r = ROUNDS[index];
    container.querySelector("#gPin").textContent = r.pin;
    container.querySelector("#gClue").textContent = `Round ${index + 1}/${ROUNDS.length}: ${r.clue}`;
    optsBox.innerHTML = "";

    r.options.forEach((choice) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-ghost";
      btn.textContent = choice;
      btn.addEventListener("click", (e) => {
        if (locked) return;
        locked = true;
        if (choice === r.answer) {
          score++;
          state.stars += 25;
          saveState(state);
          onHud();
          btn.className = "btn btn-mint";
          note.textContent = "Spot on! +25 ★";
          playFanfare(state);
          burstConfetti(e.clientX, e.clientY, 26);
        } else {
          btn.className = "btn btn-pink";
          note.textContent = `Nope — it was ${r.answer}.`;
          playTone(state, 190, 0.14, "sawtooth", 0.07);
        }
        index++;
        setTimeout(paint, 950);
      });
      optsBox.appendChild(btn);
    });
  }

  paint();
}
