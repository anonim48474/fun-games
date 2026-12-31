import { burstConfetti, formatMoney, playFanfare, playTone, saveState } from "../engine.js";

const BUDGET = 1_000_000_000;

const ITEMS = [
  { id: "duck", emoji: "🦆", name: "10,000 Giant Rubber Ducks", price: 15_000, note: "Quack-powered pool party." },
  { id: "donut", emoji: "🍩", name: "24K Solid Gold Krispy Kreme", price: 125_000, note: "Zero calories, maximum dental bill." },
  { id: "wifi", emoji: "📶", name: "Small Island's Wi-Fi Router", price: 4_500_000, note: "Still drops signal in the bathroom." },
  { id: "billboard", emoji: "🪩", name: "Times Square Disco Billboard", price: 18_000_000, note: "Plays a 2-second loop forever." },
  { id: "island", emoji: "🏝️", name: "Private Sandbar & Tiki Bar", price: 45_000_000, note: "Includes one confused crab." },
  { id: "clones", emoji: "🤖", name: "Jimmy Clone Choir (x50)", price: 220_000_000, note: "All yelling 'LAST TO LEAVE' at once." },
  { id: "moon", emoji: "🌕", name: "Moon Billboard Lease (1 Week)", price: 500_000_000, note: "Visible during low-tide selfies." },
  { id: "comet", emoji: "☄️", name: "Catch a Passing Comet", price: 900_000_000, note: "Comes with zero warranty." }
];

export function renderBeast(ctx) {
  const { container, state, onHud, onBack } = ctx;
  container.innerHTML = `
    <section class="stage">
      <div class="stage-top">
        <h2>🤑 Spend MrBeast's Money</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-ghost" id="mbReset" type="button">Reset Wallet</button>
          <button class="btn btn-blue" id="mbBack" type="button">← Hub</button>
        </div>
      </div>

      <div class="beast-sticky" id="mbSticky">
        <div class="beast-row">
          <div>
            <div style="font-size:12px;opacity:.75;font-weight:800;">REMAINING BUDGET</div>
            <div class="beast-money" id="mbLeft">$1,000,000,000</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:12px;opacity:.75;font-weight:800;">SPENT</div>
            <strong id="mbPct" style="font-size:20px;">0.0%</strong>
          </div>
        </div>
        <div class="meter"><i id="mbBar"></i></div>
      </div>

      <div class="shop-grid" id="mbGrid"></div>

      <div class="receipt">
        <strong style="font-size:16px;">🧾 Absurd Receipt</strong>
        <ul id="mbList"></ul>
      </div>
    </section>
  `;

  container.querySelector("#mbBack").addEventListener("click", onBack);
  container.querySelector("#mbReset").addEventListener("click", () => {
    state.beastSpent = 0;
    state.beastQty = {};
    saveState(state);
    playTone(state, 260, 0.12, "sawtooth", 0.06);
    paint();
  });

  function paint() {
    const spent = Math.min(BUDGET, Math.max(0, state.beastSpent || 0));
    const left = Math.max(0, BUDGET - spent);
    const pct = (spent / BUDGET) * 100;

    container.querySelector("#mbLeft").textContent = formatMoney(left);
    container.querySelector("#mbPct").textContent = `${pct.toFixed(1)}%`;
    container.querySelector("#mbBar").style.width = `${pct}%`;

    const grid = container.querySelector("#mbGrid");
    grid.innerHTML = "";

    ITEMS.forEach((item) => {
      const qty = state.beastQty[item.id] || 0;
      const can1 = left >= item.price;
      const can10 = left >= item.price * 10;

      const card = document.createElement("div");
      card.className = "item-card";
      card.innerHTML = `
        <div class="item-head">
          <span class="e">${item.emoji}</span>
          <div>
            <div style="font-weight:900;font-size:15px;">${item.name}</div>
            <div style="font-size:12px;color:var(--muted);font-weight:700;">${item.note}</div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="item-price">${formatMoney(item.price)}</span>
          <span class="chip" style="padding:4px 10px;font-size:12px;">Owned: ${qty}</span>
        </div>
        <div class="item-actions">
          <button class="btn btn-pink" data-buy="1" ${can1 ? "" : "disabled"}>Buy</button>
          <button class="btn btn-gold" data-buy="10" ${can10 ? "" : "disabled"}>x10</button>
          <button class="btn btn-ghost" data-sell="1" ${qty > 0 ? "" : "disabled"}>Sell</button>
        </div>
      `;

      card.querySelectorAll("[data-buy]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const count = Number(btn.dataset.buy);
          const cost = item.price * count;
          if (left < cost) return;
          const prevPct = (spent / BUDGET) * 100;
          state.beastSpent = spent + cost;
          state.beastQty[item.id] = qty + count;
          saveState(state);
          playTone(state, 580 + Math.min(300, qty * 20), 0.08, "triangle", 0.08);
          burstConfetti(e.clientX, e.clientY, count > 1 ? 28 : 14);
          const sticky = container.querySelector("#mbSticky");
          sticky.classList.remove("shake");
          void sticky.offsetWidth;
          sticky.classList.add("shake");
          const newPct = (state.beastSpent / BUDGET) * 100;
          if (prevPct < 100 && newPct >= 100) {
            playFanfare(state);
            burstConfetti(window.innerWidth * 0.5, window.innerHeight * 0.3, 60);
          }
          onHud();
          paint();
        });
      });

      card.querySelector("[data-sell]").addEventListener("click", () => {
        if (qty <= 0) return;
        state.beastSpent = Math.max(0, spent - item.price);
        state.beastQty[item.id] = qty - 1;
        saveState(state);
        playTone(state, 340, 0.07, "sine", 0.06);
        onHud();
        paint();
      });

      grid.appendChild(card);
    });

    const list = container.querySelector("#mbList");
    const owned = ITEMS.filter((i) => (state.beastQty[i.id] || 0) > 0);
    if (!owned.length) {
      list.innerHTML = `<li style="color:var(--muted);">Nothing bought yet. Wreck the budget!</li>`;
    } else {
      list.innerHTML = owned
        .map((i) => {
          const q = state.beastQty[i.id];
          return `<li>${i.emoji} ${i.name} ×${q} — <span>${formatMoney(i.price * q)}</span></li>`;
        })
        .join("");
    }
  }

  paint();
}
