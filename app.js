import { loadState, mountClouds, playTone, saveState } from "./engine.js";
import { renderArcade } from "./games/arcade.js";
import { renderBeast } from "./games/beast.js";
import { renderCraft } from "./games/craft.js";
import { renderDash } from "./games/dash.js";
import { renderGeo } from "./games/geo.js";

const state = loadState();
let cleanupActive = null;

const GAMES = [
  { id: "beast", emoji: "🤑", title: "Spend MrBeast", sub: "Wreck a $1B budget", badge: "ABSURD", render: renderBeast },
  { id: "craft", emoji: "🏝️", title: "Island Craft", sub: "Mix elements & islands", badge: "MIX", render: renderCraft },
  { id: "geo", emoji: "🌍", title: "GeoGuessr", sub: "Clue-based world pins", badge: "TRAVEL", render: renderGeo },
  { id: "dash", emoji: "📐", title: "Dash Jump", sub: "Spikes, pads & speed", badge: "ARCADE", render: renderDash },
  { id: "arcade", emoji: "🕹️", title: "Arcade Pack", sub: "Clicker, Reflex & Match", badge: "3-IN-1", render: renderArcade }
];

const view = document.getElementById("view");
const starsEl = document.getElementById("stars");
const soundBtn = document.getElementById("soundBtn");
const homeBtn = document.getElementById("homeBtn");

function updateHud() {
  starsEl.textContent = String(state.stars);
  soundBtn.textContent = `SFX: ${state.sfx ? "ON" : "OFF"}`;
}

function runCleanup() {
  if (typeof cleanupActive === "function") {
    cleanupActive();
    cleanupActive = null;
  }
}

function showHub() {
  runCleanup();
  updateHud();

  view.innerHTML = `
    <section class="menu-hero">
      <div>
        <h1>Playful mini-games for iPad &amp; web</h1>
        <p>Pick a card, chase stars, and keep everything saved locally.</p>
      </div>
      <div class="pill">Best Dash: <strong>${state.bestDash || 0}</strong></div>
    </section>
    <section class="hub-grid" id="hubGrid"></section>
  `;

  const grid = view.querySelector("#hubGrid");
  GAMES.forEach((g) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "game-tile";
    tile.innerHTML = `
      <span class="badge">${g.badge}</span>
      <span class="ico">${g.emoji}</span>
      <div class="title">${g.title}</div>
      <div class="sub">${g.sub}</div>
    `;
    tile.addEventListener("click", () => openGame(g));
    grid.appendChild(tile);
  });
}

function openGame(game) {
  runCleanup();
  playTone(state, 560, 0.06, "triangle", 0.06);
  view.innerHTML = "";
  const maybeCleanup = game.render({
    container: view,
    state,
    onHud: updateHud,
    onBack: showHub
  });
  if (typeof maybeCleanup === "function") cleanupActive = maybeCleanup;
}

soundBtn.addEventListener("click", () => {
  state.sfx = !state.sfx;
  saveState(state);
  updateHud();
  if (state.sfx) playTone(state, 640, 0.08, "sine", 0.07);
});

homeBtn.addEventListener("click", showHub);

mountClouds();
updateHud();
showHub();
