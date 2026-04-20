const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const world = {
  w: canvas.width,
  h: canvas.height,
  tile: 8,
};

const keys = new Set();

const makeState = () => ({
  player: {
    x: 30,
    y: 30,
    w: 10,
    h: 10,
    speed: 90,
  },
  enemies: Array.from({ length: 5 }, (_, i) => ({
    x: 70 + i * 40,
    y: 50 + (i % 2) * 60,
    w: 10,
    h: 10,
    vx: (i % 2 ? 1 : -1) * (45 + i * 8),
    vy: (i % 3 ? 1 : -1) * (35 + i * 5),
  })),
  gems: Array.from({ length: 8 }, (_, i) => ({
    x: 20 + (i * 36) % 280,
    y: 20 + ((i * 47) % 140),
    w: 8,
    h: 8,
    taken: false,
  })),
  score: 0,
  lives: 3,
  won: false,
  gameOver: false,
});

let state = makeState();
let last = performance.now();

const rectHit = (a, b) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function reset() {
  state = makeState();
}

function handleInput(dt) {
  const p = state.player;
  let dx = 0;
  let dy = 0;

  if (keys.has("arrowleft") || keys.has("a")) dx -= 1;
  if (keys.has("arrowright") || keys.has("d")) dx += 1;
  if (keys.has("arrowup") || keys.has("w")) dy -= 1;
  if (keys.has("arrowdown") || keys.has("s")) dy += 1;

  const len = Math.hypot(dx, dy) || 1;
  p.x += (dx / len) * p.speed * dt;
  p.y += (dy / len) * p.speed * dt;

  p.x = Math.max(0, Math.min(world.w - p.w, p.x));
  p.y = Math.max(0, Math.min(world.h - p.h, p.y));
}

function update(dt) {
  if (state.gameOver || state.won) return;

  handleInput(dt);

  for (const e of state.enemies) {
    e.x += e.vx * dt;
    e.y += e.vy * dt;

    if (e.x < 0 || e.x + e.w > world.w) e.vx *= -1;
    if (e.y < 0 || e.y + e.h > world.h) e.vy *= -1;

    if (rectHit(state.player, e)) {
      state.lives -= 1;
      state.player.x = 30;
      state.player.y = 30;
      if (state.lives <= 0) state.gameOver = true;
      break;
    }
  }

  for (const g of state.gems) {
    if (!g.taken && rectHit(state.player, g)) {
      g.taken = true;
      state.score += 100;
    }
  }

  if (state.gems.every((g) => g.taken)) state.won = true;
}

function drawBackground() {
  ctx.fillStyle = "#1d5b3a";
  ctx.fillRect(0, 0, world.w, world.h);

  for (let y = 0; y < world.h; y += world.tile) {
    for (let x = 0; x < world.w; x += world.tile) {
      const shade = (x / world.tile + y / world.tile) % 2 === 0 ? "#2e7a4f" : "#2a6d46";
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, world.tile, world.tile);
    }
  }
}

function drawPixelRect(x, y, w, h, color, border = "#000") {
  ctx.fillStyle = border;
  ctx.fillRect(Math.floor(x) - 1, Math.floor(y) - 1, w + 2, h + 2);
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
}

function draw() {
  drawBackground();

  for (const g of state.gems) {
    if (g.taken) continue;
    drawPixelRect(g.x, g.y, g.w, g.h, "#49d6ff", "#0f3b66");
  }

  for (const e of state.enemies) {
    drawPixelRect(e.x, e.y, e.w, e.h, "#ff3b5c", "#6d0f2a");
  }

  drawPixelRect(state.player.x, state.player.y, state.player.w, state.player.h, "#ffe066", "#704f00");

  ctx.fillStyle = "#000b";
  ctx.fillRect(0, 0, world.w, 14);
  ctx.fillStyle = "#fff";
  ctx.font = "8px 'Courier New'";
  ctx.fillText(`PUNTOS ${state.score}`, 6, 9);
  ctx.fillText(`VIDAS ${state.lives}`, 108, 9);
  ctx.fillText(`GEMAS ${state.gems.filter((g) => g.taken).length}/${state.gems.length}`, 185, 9);

  if (state.won || state.gameOver) {
    ctx.fillStyle = "#000a";
    ctx.fillRect(0, 0, world.w, world.h);
    ctx.fillStyle = state.won ? "#7dff7d" : "#ff8080";
    ctx.font = "16px 'Courier New'";
    ctx.fillText(state.won ? "¡VICTORIA!" : "GAME OVER", 102, 80);
    ctx.fillStyle = "#fff";
    ctx.font = "8px 'Courier New'";
    ctx.fillText("Pulsa R para reiniciar", 106, 96);
  }
}

function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.04);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  keys.add(key);
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) e.preventDefault();
  if (key === "r" && (state.gameOver || state.won)) reset();
});

window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));

requestAnimationFrame(loop);
