// main.js - orchestration for The Glasshouse Twins. Renders both twin
// panels to offscreen canvases (so the loupe and blink-compare can reuse
// them), runs the frame loop, particles, screen shake and wrong-click
// cracks, and wires input to the rules in gameState.js.

import { SCENES, PANEL_W, PANEL_H, TOTAL_DIFFERENCES } from './scenes.js';
import { drawPanel } from './panelArt.js';
import { buildRightObjects, buildRightFlags, diffCentre, validateScene } from './differences.js';
import {
  createGame, startRun, startScene, tapPanel, useHint, advance, tickClock, remaining,
} from './gameState.js';
import {
  VIEW_W, VIEW_H, LEFT_X, RIGHT_X, PANEL_Y, buttonRects, sceneChipRect, drawBackdropPage,
  drawBanner, drawTimer, drawBlinkLabel, drawBottomBar, drawMarkers, drawRelic, drawToast,
  drawVersusBadge, drawTitle, drawClearCard, drawPause, drawEnd, font,
} from './hud.js';
import { createInput } from './input.js';
import {
  ensureAudio, setMuted, isMuted, playFind, playWrong, playHint,
  playBlink, playTick, playSceneClear, playGameOver,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = createGame();
let blink = false;
let shake = 0;
let crack = null; // {x, y, age} in canvas coordinates
let particles = [];
let popAge = [];
let lastTickSecond = -1;
let frozenTime = null; // set by screenshot demo states

// Offscreen twin panels, repainted every frame for animation.
function makePanelCanvas() {
  const c = document.createElement('canvas');
  c.width = PANEL_W;
  c.height = PANEL_H;
  return c;
}
const leftPanel = makePanelCanvas();
const rightPanel = makePanelCanvas();

// Cache of right-twin mutations per scene.
const rightCache = SCENES.map((scene) => ({
  objects: buildRightObjects(scene),
  flags: buildRightFlags(scene),
}));

function paintPanels(sceneIndex, t) {
  const scene = SCENES[sceneIndex];
  drawPanel(leftPanel.getContext('2d'), scene, scene.objects, scene.flags, t);
  drawPanel(rightPanel.getContext('2d'), scene, rightCache[sceneIndex].objects, rightCache[sceneIndex].flags, t);
}

// Small twin preview used on the title and end screens: both panels of
// scene 1 side by side at the given scale, two rings already marked.
function drawTwinPreview(c, x, y, scale) {
  paintPanels(0, frozenTime !== null ? frozenTime : performance.now() / 1000);
  const w = PANEL_W * scale;
  const h = PANEL_H * scale;
  const gap = 14;
  c.save();
  c.shadowColor = 'rgba(23,53,42,0.35)';
  c.shadowBlur = 18;
  c.shadowOffsetY = 8;
  c.drawImage(leftPanel, x, y, w, h);
  c.drawImage(rightPanel, x + w + gap, y, w, h);
  c.restore();
  const scene = SCENES[0];
  for (const panelX of [x, x + w + gap]) {
    for (const i of [0, 3]) {
      const centre = diffCentre(scene, scene.diffs[i]);
      c.beginPath();
      c.arc(panelX + centre.x * scale, y + centre.y * scale, centre.r * 0.82 * scale, 0, Math.PI * 2);
      c.strokeStyle = '#ff2e88';
      c.lineWidth = 5;
      c.stroke();
    }
  }
  c.font = font(19, 900);
  c.textAlign = 'center';
  c.fillStyle = '#17352a';
  c.fillText('LEFT', x + w / 2, y + h + 16);
  c.fillText('RIGHT', x + w + gap + w / 2, y + h + 16);
}

// ------------------------------------------------------------- particles
function burstLeaves(cx, cy, count, colors) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 190;
    particles.push({
      x: cx, y: cy,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 90,
      life: 0.9 + Math.random() * 0.7,
      age: 0,
      size: 7 + Math.random() * 10,
      rot: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 9,
      color: colors[i % colors.length],
    });
  }
}

function confettiLeaves() {
  for (let i = 0; i < 130; i++) {
    particles.push({
      x: Math.random() * VIEW_W,
      y: -30 - Math.random() * 260,
      vx: (Math.random() - 0.5) * 70,
      vy: 90 + Math.random() * 150,
      life: 3.4,
      age: 0,
      size: 9 + Math.random() * 13,
      rot: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 7,
      color: ['#22c55e', '#ffb703', '#ff5d8f', '#4cc9f0', '#a7e8a0'][i % 5],
    });
  }
}

function updateParticles(dt) {
  for (const p of particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.vx *= 0.985;
    p.rot += p.spin * dt;
  }
  particles = particles.filter((p) => p.age < p.life && p.y < VIEW_H + 40);
}

function drawParticles(c) {
  for (const p of particles) {
    c.save();
    c.globalAlpha = Math.max(0, 1 - p.age / p.life);
    c.translate(p.x, p.y);
    c.rotate(p.rot);
    c.beginPath();
    c.ellipse(0, 0, p.size, p.size * 0.42, 0.6, 0, Math.PI * 2);
    c.fillStyle = p.color;
    c.fill();
    c.restore();
  }
}

// Wrong-click crack: jagged red lines radiating from the tap point.
function drawCrack(c) {
  if (!crack) return;
  const fade = Math.max(0, 1 - crack.age / 0.7);
  c.save();
  c.globalAlpha = fade;
  c.strokeStyle = '#e63946';
  c.lineWidth = 4;
  c.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    let x = crack.x;
    let y = crack.y;
    c.beginPath();
    c.moveTo(x, y);
    for (let step = 0; step < 3; step++) {
      x += Math.cos(a + (step % 2 ? 0.35 : -0.3)) * 20;
      y += Math.sin(a + (step % 2 ? 0.35 : -0.3)) * 20;
      c.lineTo(x, y);
    }
    c.stroke();
  }
  c.font = font(34, 900);
  c.textAlign = 'center';
  c.fillStyle = '#e63946';
  c.fillText('-5s', crack.x, crack.y - 52);
  c.restore();
}

// Twin loupe: a magnifying circle at the same panel point on both twins.
function drawLoupe(c, px, py) {
  const R = 76;
  const zoom = 1.9;
  for (const [panelX, source] of [[LEFT_X, leftPanel], [RIGHT_X, rightPanel]]) {
    const cx = panelX + px;
    const cy = PANEL_Y + py;
    c.save();
    c.beginPath();
    c.arc(cx, cy, R, 0, Math.PI * 2);
    c.clip();
    c.drawImage(
      source,
      px - R / zoom, py - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
      cx - R, cy - R, R * 2, R * 2,
    );
    c.restore();
    c.beginPath();
    c.arc(cx, cy, R, 0, Math.PI * 2);
    c.strokeStyle = '#17352a';
    c.lineWidth = 6;
    c.stroke();
    c.beginPath();
    c.arc(cx, cy, R + 5, 0, Math.PI * 2);
    c.strokeStyle = '#ffb703';
    c.lineWidth = 4;
    c.stroke();
    c.strokeStyle = 'rgba(255,46,136,0.9)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(cx - 16, cy);
    c.lineTo(cx + 16, cy);
    c.moveTo(cx, cy - 16);
    c.lineTo(cx, cy + 16);
    c.stroke();
  }
}

// ---------------------------------------------------------------- actions
function handleTapPanelPoint(px, py, canvasX, canvasY) {
  ensureAudio();
  const before = game.screen;
  const result = tapPanel(game, px, py);
  const scene = SCENES[game.sceneIndex];
  if (result.kind === 'find') {
    popAge[result.index] = 0;
    const centre = diffCentre(scene, scene.diffs[result.index]);
    for (const panelX of [LEFT_X, RIGHT_X]) {
      burstLeaves(panelX + centre.x, PANEL_Y + centre.y, 22, ['#22c55e', '#ffb703', '#ff5d8f', '#ffffff']);
    }
    playFind(result.combo);
    if (before === 'play' && game.screen !== 'play') {
      confettiLeaves();
      if (game.screen === 'end') playGameOver(true);
      else playSceneClear();
    }
  } else if (result.kind === 'relic') {
    for (const panelX of [LEFT_X, RIGHT_X]) {
      burstLeaves(panelX + scene.relic.x, PANEL_Y + scene.relic.y, 30,
        ['#ffd60a', '#ff8fab', '#ffffff', scene.relic.color]);
    }
    playFind(8);
  } else if (result.kind === 'wrong') {
    shake = 0.45;
    crack = { x: canvasX, y: canvasY, age: 0 };
    playWrong();
    if (game.screen !== 'play') playGameOver(false);
  }
  return result;
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

const input = createInput(canvas, {
  onTap(x, y, panel) {
    ensureAudio();
    if (game.screen === 'title') {
      if (inRect(x, y, { x: 100, y: 606, w: 432, h: 84 })) {
        startRun(game);
        popAge = [];
      }
      return;
    }
    if (game.screen === 'end') {
      if (inRect(x, y, { x: 76, y: 660, w: 420, h: 84 })) {
        startRun(game);
        popAge = [];
      }
      return;
    }
    if (game.screen === 'clear') {
      if (inRect(x, y, { x: VIEW_W / 2 - 190, y: 524, w: 380, h: 62 })) {
        advance(game);
        popAge = [];
      }
      return;
    }
    for (const b of buttonRects(game)) {
      if (inRect(x, y, b)) {
        if (b.id === 'hint') doHint();
        else if (b.id === 'pause') game.paused = !game.paused;
        else if (b.id === 'restart') { startScene(game, game.sceneIndex); popAge = []; }
        else if (b.id === 'mute') setMuted(!isMuted());
        return;
      }
    }
    for (let i = 0; i < SCENES.length; i++) {
      if (inRect(x, y, sceneChipRect(i)) && i < game.unlocked) {
        startScene(game, i);
        popAge = [];
        return;
      }
    }
    if (panel && !game.paused) {
      handleTapPanelPoint(panel.x, panel.y, x, y);
    }
  },
  onEnter(px, py) {
    ensureAudio();
    if (game.screen === 'title' || game.screen === 'end') {
      startRun(game);
      popAge = [];
    } else if (game.screen === 'clear') {
      advance(game);
      popAge = [];
    } else if (!game.paused) {
      handleTapPanelPoint(px, py, LEFT_X + px, PANEL_Y + py);
    }
  },
  onBlink(on) {
    if (game.screen === 'play') {
      blink = on;
      ensureAudio();
      playBlink(on);
    }
  },
  onHint() { doHint(); },
  onPause() {
    if (game.screen === 'play') game.paused = !game.paused;
  },
  onRestart() {
    if (game.screen === 'play' || game.screen === 'clear') {
      startScene(game, game.sceneIndex);
      popAge = [];
    }
  },
  onMute() { setMuted(!isMuted()); },
  onSceneKey(index) {
    if (index < game.unlocked && game.screen !== 'title') {
      startScene(game, index);
      popAge = [];
    }
  },
});

function doHint() {
  ensureAudio();
  if (useHint(game) >= 0) playHint();
}

// ------------------------------------------------------------------ frame
function drawPlay(c, t) {
  const scene = SCENES[game.sceneIndex];
  drawBackdropPage(c, t);
  paintPanels(game.sceneIndex, t);

  c.save();
  if (shake > 0) {
    const mag = shake * 16;
    c.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  c.shadowColor = 'rgba(23,53,42,0.35)';
  c.shadowBlur = 16;
  c.shadowOffsetY = 7;
  // Blink-compare: the left frame flashes the right twin over the left.
  const blinkPhase = blink && Math.floor(t * 2.5) % 2 === 0;
  c.drawImage(blinkPhase ? rightPanel : leftPanel, LEFT_X, PANEL_Y);
  c.drawImage(rightPanel, RIGHT_X, PANEL_Y);
  c.shadowBlur = 0;
  c.shadowOffsetY = 0;
  if (blink) {
    c.strokeStyle = '#ff5d5d';
    c.lineWidth = 8;
    c.strokeRect(LEFT_X + 4, PANEL_Y + 4, PANEL_W - 8, PANEL_H - 8);
  }
  drawVersusBadge(c, game);
  drawRelic(c, game, scene, t);
  drawMarkers(c, game, scene, popAge, t);
  if ((input.mouseInPanel || input.cursorActive) && !game.paused && game.screen === 'play') {
    drawLoupe(c, input.cursorX, input.cursorY);
  }
  drawCrack(c);
  c.restore();

  drawBanner(c, game, scene, blink);
  drawTimer(c, game, scene);
  if (blink) drawBlinkLabel(c);
  drawBottomBar(c, game, scene);
  drawToast(c, game);
  drawParticles(c);
  if (game.paused) drawPause(c);
  if (game.screen === 'clear') drawClearCard(c, game, scene);
}

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  const t = frozenTime !== null ? frozenTime : now / 1000;

  if (frozenTime === null) {
    input.updateCursor(dt);
    const event = tickClock(game, dt);
    if (event === 'timeout') playGameOver(false);
    if (game.screen === 'play' && !game.paused && game.timeLeft <= 10.5) {
      const sec = Math.ceil(game.timeLeft);
      if (sec !== lastTickSecond) {
        lastTickSecond = sec;
        playTick();
      }
    }
    if (shake > 0) shake -= dt;
    if (crack) {
      crack.age += dt;
      if (crack.age > 0.7) crack = null;
    }
    popAge = popAge.map((age) => (age === undefined ? age : age + dt));
    updateParticles(dt);
  }

  if (game.screen === 'title') drawTitle(ctx, game, drawTwinPreview, t);
  else if (game.screen === 'end') drawEnd(ctx, game, drawTwinPreview, t);
  else drawPlay(ctx, t);

  requestAnimationFrame(frame);
}

// ------------------------------------------------- screenshot demo states
// ?shot=cover|title|play|end parks the game in a deterministic mid-game
// state (frozen clock) so screenshots render the real game code.
function applyShotState(name) {
  frozenTime = 2.35;
  if (name === 'title') {
    game.screen = 'title';
    return;
  }
  if (name === 'end') {
    Object.assign(game, createGame());
    game.screen = 'end';
    game.finishedAll = true;
    game.score = 19056;
    game.totalFound = TOTAL_DIFFERENCES;
    game.bestCombo = 8;
    game.bestBloom = 8;
    game.wrongs = 3;
    game.unlocked = SCENES.length;
    game.relics = SCENES.map((_, i) => i !== 10);
    game.sceneResults = SCENES.map((s, i) => ({
      name: s.name, found: 8, of: 8, secondsUsed: 58 + i * 3,
      wrongs: i === 2 ? 2 : i === 4 ? 1 : 0, score: 1500 + i * 16, cleared: true, bonus: 700,
    }));
    return;
  }
  const sceneIndex = name === 'play' ? 6 : 2; // Moonlit Fernery / Butterfly Dome
  Object.assign(game, createGame());
  game.unlocked = SCENES.length;
  game.score = name === 'play' ? 7380 : 3450;
  game.wrongs = 1;
  game.relics = SCENES.map((_, i) => i < (name === 'play' ? 6 : 2));
  startScene(game, sceneIndex);
  game.toast = name === 'play'
    ? 'The lantern turned icy blue  +180  Bloom x3'
    : 'Wing Relic still hiding - click the golden butterfly!';
  game.toastTimer = 9;
  const foundIdx = name === 'play' ? [0, 2, 5] : [0, 1, 3, 5, 6];
  for (const i of foundIdx) {
    game.found[i] = true;
    game.totalFound++;
  }
  game.combo = name === 'play' ? 3 : 5;
  game.comboTimer = 5;
  game.bestCombo = game.combo;
  game.bloom = game.combo;
  game.bestBloom = game.bloom;
  game.hintsLeft = 2;
  game.timeLeft = name === 'play' ? 74 : 82;
  popAge = game.found.map(() => 9);
  if (name === 'play') {
    blink = true;
    game.hintIndex = 1;
    game.hintTimer = 3;
    input.cursorX = 438;
    input.cursorY = 428;
    input.cursorActive = true;
  } else {
    input.cursorX = 318;
    input.cursorY = 250;
    input.cursorActive = true;
  }
}

// ------------------------------------------------------------- self test
// ?test=1 plays a scripted run and writes a JSON verdict into the DOM.
function runSelfTest() {
  const report = { totalDifferences: TOTAL_DIFFERENCES, scenes: SCENES.length, problems: [] };
  for (const scene of SCENES) report.problems.push(...validateScene(scene));
  startRun(game);
  const scene = SCENES[0];
  // Relic Hunt: clicking the golden relic collects it, +250, no penalty.
  const relicTap = tapPanel(game, scene.relic.x, scene.relic.y);
  report.relicKind = relicTap.kind;
  report.relicScore = game.score;
  let finds = 0;
  scene.diffs.forEach((diff) => {
    const c = diffCentre(scene, diff);
    if (tapPanel(game, c.x, c.y).kind === 'find') finds++;
  });
  report.scene0Finds = finds;
  report.bloomAfterScene0 = game.bloom;
  report.screenAfterClear = game.screen;
  report.remainAfterClear = remaining(game);
  advance(game);
  report.sceneAfterAdvance = game.sceneIndex;
  // One find grows the Bloom Chain; a wrong click wilts it to zero.
  const first = diffCentre(SCENES[1], SCENES[1].diffs[0]);
  tapPanel(game, first.x, first.y);
  report.bloomAfterFind = game.bloom;
  const timeBefore = game.timeLeft;
  const wrong = tapPanel(game, 300, 540);
  report.wrongKind = wrong.kind;
  report.bloomAfterWrong = game.bloom;
  report.wrongPenalty = Math.round(timeBefore - game.timeLeft);
  report.hintIndex = useHint(game);
  report.hintsLeft = game.hintsLeft;
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'p' }));
  report.pausedByKey = game.paused;
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'p' }));
  window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
  report.blinkByKey = blink;
  window.dispatchEvent(new KeyboardEvent('keyup', { key: ' ' }));
  report.ok = report.problems.length === 0 && finds === 8
    && TOTAL_DIFFERENCES === 96 && SCENES.length === 12
    && report.relicKind === 'relic' && report.relicScore === 250
    && report.bloomAfterScene0 === 8 && report.bloomAfterFind === 1
    && report.bloomAfterWrong === 0
    && report.screenAfterClear === 'clear' && report.sceneAfterAdvance === 1
    && wrong.kind === 'wrong' && report.wrongPenalty === 5
    && report.hintIndex >= 0 && report.pausedByKey && report.blinkByKey;
  document.title = 'SELFTEST ' + JSON.stringify(report);
  const pre = document.createElement('pre');
  pre.id = 'selftest';
  pre.textContent = JSON.stringify(report);
  document.body.appendChild(pre);
}

const params = new URLSearchParams(location.search);
if (params.has('shot')) applyShotState(params.get('shot'));
requestAnimationFrame(frame);
if (params.has('test')) runSelfTest();

// Exposed for local verification tooling; harmless in play.
window.__twins = { game, SCENES, tapPanel, startRun, diffCentre };
