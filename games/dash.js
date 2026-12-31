import { burstConfetti, playTone, saveState } from "../engine.js";

export function renderDash(ctx) {
  const { container, state, onHud, onBack } = ctx;
  let rafId = null;
  let running = false;
  let score = 0;
  let speed = 6.2;
  let groundScroll = 0;
  let shake = 0;

  const groundY = 216;
  const cube = { x: 96, y: groundY - 36, size: 36, vy: 0, grounded: true, rot: 0 };
  let obstacles = [];
  let spawnCooldown = 25;

  container.innerHTML = `
    <section class="stage">
      <div class="stage-top">
        <h2>📐 Dash Jump</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <span class="pill">Score: <strong id="dScore">0</strong></span>
          <span class="pill">Best: <strong id="dBest">${state.bestDash || 0}</strong></span>
          <button class="btn btn-pink" id="dJump" type="button">JUMP</button>
          <button class="btn btn-blue" id="dBack" type="button">← Hub</button>
        </div>
      </div>
      <div class="dash-wrap">
        <canvas id="dashCanvas" width="900" height="260"></canvas>
      </div>
      <p style="margin:10px 0 0;color:var(--muted);font-weight:700;text-align:center;">
        Tap the canvas, hit JUMP, or press Space / ↑. Pink pads super-bounce!
      </p>
    </section>
  `;

  const canvas = container.querySelector("#dashCanvas");
  const g = canvas.getContext("2d");

  function resetRun() {
    running = true;
    score = 0;
    speed = 6.2;
    groundScroll = 0;
    shake = 0;
    cube.y = groundY - cube.size;
    cube.vy = 0;
    cube.grounded = true;
    cube.rot = 0;
    obstacles = [];
    spawnCooldown = 18;
    container.querySelector("#dScore").textContent = "0";
    playTone(state, 540, 0.08, "triangle", 0.07);
  }

  function jump(boost = 1) {
    if (!running) {
      resetRun();
      return;
    }
    if (cube.grounded) {
      cube.vy = -13.2 * boost;
      cube.grounded = false;
      playTone(state, boost > 1 ? 760 : 520, 0.09, "square", 0.05);
    }
  }

  function onKey(e) {
    if (e.code === "Space" || e.code === "ArrowUp") {
      e.preventDefault();
      jump(1);
    }
  }

  canvas.addEventListener("pointerdown", () => jump(1));
  container.querySelector("#dJump").addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    jump(1);
  });
  window.addEventListener("keydown", onKey);

  container.querySelector("#dBack").addEventListener("click", () => {
    cleanup();
    onBack();
  });

  function spawnObstacle() {
    const isPad = Math.random() < 0.22;
    if (isPad) {
      obstacles.push({ kind: "pad", x: canvas.width + 20, w: 42, h: 14, hit: false });
    } else {
      const count = Math.random() < 0.3 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        obstacles.push({ kind: "spike", x: canvas.width + 20 + i * 32, w: 32, h: 40, passed: false });
      }
    }
  }

  function drawScene() {
    g.clearRect(0, 0, canvas.width, canvas.height);

    g.save();
    if (shake > 0) {
      g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      shake *= 0.85;
    }

    // Parallax grid lines
    g.strokeStyle = "rgba(148, 163, 184, 0.16)";
    g.lineWidth = 1;
    const step = 48;
    const offset = -(groundScroll % step);
    for (let x = offset; x < canvas.width; x += step) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, groundY);
      g.stroke();
    }

    // Ground
    g.fillStyle = "#1e293b";
    g.fillRect(0, groundY, canvas.width, canvas.height - groundY);
    g.fillStyle = "#38bdf8";
    g.fillRect(0, groundY, canvas.width, 4);

    // Obstacles
    for (const o of obstacles) {
      if (o.kind === "pad") {
        g.fillStyle = "#f472b6";
        g.fillRect(o.x, groundY - o.h, o.w, o.h);
      } else {
        g.fillStyle = "#fb7185";
        g.beginPath();
        g.moveTo(o.x, groundY);
        g.lineTo(o.x + o.w / 2, groundY - o.h);
        g.lineTo(o.x + o.w, groundY);
        g.closePath();
        g.fill();
      }
    }

    // Cube
    g.save();
    g.translate(cube.x + cube.size / 2, cube.y + cube.size / 2);
    g.rotate(cube.rot);
    g.fillStyle = "#facc15";
    g.fillRect(-cube.size / 2, -cube.size / 2, cube.size, cube.size);
    g.strokeStyle = "#0f172a";
    g.lineWidth = 3;
    g.strokeRect(-cube.size / 2, -cube.size / 2, cube.size, cube.size);
    g.fillStyle = "#0f172a";
    g.fillRect(-8, -6, 5, 5);
    g.fillRect(4, -6, 5, 5);
    g.restore();

    if (!running) {
      g.fillStyle = "rgba(15, 23, 42, 0.62)";
      g.fillRect(0, 0, canvas.width, canvas.height);
      g.fillStyle = "#ffffff";
      g.font = "900 32px Fredoka, sans-serif";
      g.textAlign = "center";
      g.fillText(score > 0 ? `CRASHED · SCORE ${score}` : "TAP TO DASH", canvas.width / 2, 122);
      g.font = "700 17px Fredoka, sans-serif";
      g.fillStyle = "#fde047";
      g.fillText("Tap canvas or press Space to start", canvas.width / 2, 156);
    }

    g.restore();
  }

  function loop() {
    if (running) {
      groundScroll += speed;
      speed = Math.min(12.2, speed + 0.0022);

      cube.vy += 0.72;
      cube.y += cube.vy;
      if (!cube.grounded) cube.rot += 0.14;

      if (cube.y >= groundY - cube.size) {
        cube.y = groundY - cube.size;
        cube.vy = 0;
        cube.grounded = true;
        cube.rot = Math.round(cube.rot / (Math.PI / 2)) * (Math.PI / 2);
      }

      spawnCooldown--;
      if (spawnCooldown <= 0) {
        spawnObstacle();
        spawnCooldown = Math.max(48, Math.round(92 - speed * 3.5 + Math.random() * 28));
      }

      for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        o.x -= speed;

        const overlapX = cube.x + cube.size - 7 > o.x && cube.x + 7 < o.x + o.w;
        const overlapY = cube.y + cube.size > groundY - o.h + 6;

        if (o.kind === "pad") {
          if (overlapX && overlapY && !o.hit) {
            o.hit = true;
            cube.vy = -16.8;
            cube.grounded = false;
            playTone(state, 880, 0.12, "sine", 0.08);
          }
        } else {
          if (overlapX && overlapY) {
            running = false;
            shake = 14;
            playTone(state, 150, 0.25, "sawtooth", 0.1);
            if (score > (state.bestDash || 0)) {
              state.bestDash = score;
              saveState(state);
              container.querySelector("#dBest").textContent = String(score);
              burstConfetti(window.innerWidth * 0.5, window.innerHeight * 0.4, 36);
            }
          } else if (!o.passed && o.x + o.w < cube.x) {
            o.passed = true;
            score++;
            state.stars += 2;
            saveState(state);
            onHud();
            container.querySelector("#dScore").textContent = String(score);
          }
        }

        if (o.x + o.w < -60) obstacles.splice(i, 1);
      }
    }

    drawScene();
    rafId = requestAnimationFrame(loop);
  }

  function cleanup() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener("keydown", onKey);
  }

  drawScene();
  rafId = requestAnimationFrame(loop);
  return cleanup;
}
