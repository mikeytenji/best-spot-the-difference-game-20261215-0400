// hud.js - everything around the twin panels: banner, giant remain
// counter, timer bar, pips, found markers, title poster, clear card,
// pause veil and the final grade screen. Canvas is 1280x800.

import { SCENES, PANEL_W, PANEL_H, TOTAL_DIFFERENCES } from './scenes.js';
import { diffCentre } from './differences.js';
import { remaining, gradeFor } from './gameState.js';
import { shade } from './panelArt.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const LEFT_X = 16;
export const RIGHT_X = 664;
export const PANEL_Y = 116;

const INK = '#17352a';
const PAPER = '#fff8e7';
const LEAF = '#1b7a43';
const GOLD = '#ffb703';
const CORAL = '#ff5d5d';

export function font(size, weight) {
  return (weight || 800) + ' ' + size + 'px "Segoe UI", system-ui, Arial, sans-serif';
}

function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function text(ctx, str, x, y, size, fill, align, weight) {
  ctx.font = font(size, weight);
  ctx.fillStyle = fill;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// Clickable HUD buttons, shared with input.js.
export function buttonRects(game) {
  return [
    { id: 'hint', x: 1016, y: 700, w: 118, h: 44, label: 'HINT (H)' },
    { id: 'pause', x: 1146, y: 700, w: 118, h: 44, label: game.paused ? 'RESUME' : 'PAUSE (P)' },
    { id: 'restart', x: 1016, y: 752, w: 118, h: 40, label: 'RESTART' },
    { id: 'mute', x: 1146, y: 752, w: 118, h: 40, label: 'SOUND (M)' },
  ];
}

export function drawBackdropPage(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#d9f2e2');
  grad.addColorStop(0.5, '#f4fbf0');
  grad.addColorStop(1, '#ffeecf');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Faint leaf confetti pattern so no corner of a screenshot is empty.
  ctx.save();
  ctx.globalAlpha = 0.13;
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % VIEW_W;
    const y = (i * 97) % VIEW_H;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(i * 1.3 + Math.sin(t + i) * 0.1);
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 9, 0.6, 0, Math.PI * 2);
    ctx.fillStyle = i % 3 ? LEAF : GOLD;
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// Top banner: game title, scene name, the giant remain counter, score.
export function drawBanner(ctx, game, scene, blink) {
  rr(ctx, 10, 8, VIEW_W - 20, 76, 18, INK);
  text(ctx, 'THE GLASSHOUSE TWINS', 34, 32, 25, '#ffffff');
  text(ctx, 'Scene ' + (game.sceneIndex + 1) + '/6 - ' + scene.name, 34, 62, 19, '#a7e8a0', 'left', 700);

  const left = remaining(game);
  const pulse = 1 + Math.sin(performance.now() / 280) * 0.03;
  ctx.save();
  ctx.translate(VIEW_W / 2, 46);
  ctx.scale(pulse, pulse);
  rr(ctx, -168, -34, 336, 68, 34, GOLD);
  text(ctx, left + ' REMAIN', 0, 2, 52, INK, 'center', 900);
  ctx.restore();

  text(ctx, 'SCORE ' + game.score, VIEW_W - 34, 30, 27, '#ffffff', 'right');
  const comboText = game.combo > 1 ? 'COMBO x' + game.combo : 'Find twins fast for combos';
  text(ctx, comboText, VIEW_W - 34, 60, 19, game.combo > 1 ? GOLD : '#cfe8d4', 'right', 700);
}

// Coral pill over the panel tops while blink-compare is held. Drawn
// after the timer bar so nothing covers it.
export function drawBlinkLabel(ctx) {
  rr(ctx, VIEW_W / 2 - 160, 110, 320, 38, 19, CORAL);
  text(ctx, 'BLINK COMPARE', VIEW_W / 2, 130, 24, '#ffffff', 'center', 900);
}

// Timer bar under the banner; drains and reddens as time runs out.
export function drawTimer(ctx, game, scene) {
  const frac = Math.max(0, game.timeLeft / scene.seconds);
  rr(ctx, 16, 90, VIEW_W - 32, 16, 8, 'rgba(23,53,42,0.18)');
  const color = frac > 0.45 ? '#22c55e' : frac > 0.22 ? GOLD : CORAL;
  if (frac > 0) rr(ctx, 16, 90, (VIEW_W - 32) * frac, 16, 8, color);
  const secs = Math.ceil(game.timeLeft);
  const label = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0');
  rr(ctx, VIEW_W - 118, 84, 102, 30, 15, INK);
  text(ctx, label, VIEW_W - 67, 100, 21, frac < 0.22 ? CORAL : '#ffffff', 'center', 900);
}

// Bottom strip: found pips, scene chips, hints, controls, buttons.
export function drawBottomBar(ctx, game, scene) {
  rr(ctx, 10, 686, VIEW_W - 20, 106, 18, 'rgba(255,248,231,0.94)');
  ctx.strokeStyle = 'rgba(27,122,67,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(10, 686, VIEW_W - 20, 106, 18);
  ctx.stroke();

  text(ctx, 'FOUND', 34, 708, 17, INK, 'left', 900);
  scene.diffs.forEach((_, i) => {
    const x = 118 + i * 42;
    ctx.beginPath();
    ctx.arc(x, 708, 16, 0, Math.PI * 2);
    ctx.fillStyle = game.found[i] ? '#22c55e' : '#e5e7eb';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = game.found[i] ? LEAF : '#b6c4b8';
    ctx.stroke();
    if (game.found[i]) text(ctx, '✓', x, 709, 19, '#ffffff', 'center', 900);
  });
  text(ctx, 'Hints left: ' + game.hintsLeft + '   Wrong clicks: ' + game.wrongs, 34, 742, 19, INK, 'left', 700);
  text(ctx, 'Click a difference - hold SPACE blink - H hint - P pause', 34, 770, 18, '#4b6b58', 'left', 700);

  // Scene chips 1-6, locked ones greyed with a padlock dot.
  SCENES.forEach((s, i) => {
    const x = 556 + i * 74;
    const open = i < game.unlocked;
    const active = i === game.sceneIndex;
    rr(ctx, x, 700, 64, 44, 12, active ? LEAF : open ? '#dff3e2' : '#e5e7eb');
    text(ctx, String(i + 1), x + 32, 716, 22, active ? '#ffffff' : INK, 'center', 900);
    text(ctx, open ? s.name.split(' ')[0] : 'LOCKED', x + 32, 736, 11, active ? '#d9f2e2' : '#6b7f70', 'center', 800);
  });
  text(ctx, TOTAL_DIFFERENCES + ' differences - twin loupe follows your mouse', 556, 766, 17, '#4b6b58', 'left', 700);

  for (const b of buttonRects(game)) {
    rr(ctx, b.x, b.y, b.w, b.h, 12, b.id === 'hint' ? GOLD : INK);
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 17, b.id === 'hint' ? INK : '#ffffff', 'center', 900);
  }
}

// Bright double rings on both twins for every found difference, plus the
// pulsing hint ring. popAge[i] seconds since found, for the pop-in scale.
export function drawMarkers(ctx, game, scene, popAge, t) {
  for (const panelX of [LEFT_X, RIGHT_X]) {
    scene.diffs.forEach((diff, i) => {
      if (!game.found[i]) return;
      const c = diffCentre(scene, diff);
      const age = popAge[i] || 9;
      const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.45 : 1;
      const r = (c.r * 0.82) * pop;
      ctx.beginPath();
      ctx.arc(panelX + c.x, PANEL_Y + c.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#ff2e88';
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(panelX + c.x, PANEL_Y + c.y, r + 7, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(panelX + c.x, PANEL_Y + c.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#ff2e88';
      ctx.fill();
    });
    if (game.hintIndex >= 0 && game.hintTimer > 0) {
      const c = diffCentre(scene, scene.diffs[game.hintIndex]);
      const r = c.r + Math.sin(t * 7) * 9;
      ctx.beginPath();
      ctx.arc(panelX + c.x, PANEL_Y + c.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 8;
      ctx.setLineDash([16, 10]);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, 'HINT', panelX + c.x, PANEL_Y + c.y - r - 18, 22, '#b45309', 'center', 900);
    }
  }
}

// Toast line naming the difference just found (or the penalty taken).
export function drawToast(ctx, game) {
  if (game.toastTimer <= 0 || !game.toast) return;
  ctx.font = font(24, 800);
  const w = ctx.measureText(game.toast).width + 56;
  rr(ctx, VIEW_W / 2 - w / 2, 640, w, 44, 22, 'rgba(23,53,42,0.92)');
  text(ctx, game.toast, VIEW_W / 2, 663, 24, '#ffffff', 'center', 800);
}

// Centre VS badge between the twins.
export function drawVersusBadge(ctx, game) {
  const cx = (LEFT_X + PANEL_W + RIGHT_X) / 2;
  ctx.beginPath();
  ctx.arc(cx, PANEL_Y + PANEL_H / 2, 27, 0, Math.PI * 2);
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  text(ctx, 'VS', cx, PANEL_Y + PANEL_H / 2 + 1, 24, INK, 'center', 900);
  text(ctx, 'LEFT', LEFT_X + PANEL_W / 2, PANEL_Y - 2, 0, INK, 'center');
}

// ------------------------------------------------------------- title poster
// drawTwinPreview is supplied by main.js so hud stays free of panel state.
export function drawTitle(ctx, game, drawTwinPreview, t) {
  drawBackdropPage(ctx, t);
  rr(ctx, 36, 30, 560, 196, 26, INK);
  text(ctx, 'THE', 72, 72, 34, GOLD, 'left', 900);
  text(ctx, 'GLASSHOUSE', 72, 118, 62, '#ffffff', 'left', 900);
  text(ctx, 'TWINS', 72, 176, 62, '#a7e8a0', 'left', 900);
  text(ctx, '6 conservatory scenes - 48 differences', 72, 252, 27, INK, 'left', 900);
  text(ctx, 'Two near-identical glasshouse pictures.', 72, 292, 23, '#33523f', 'left', 700);
  text(ctx, 'Spot all 8 changes in each before time runs out.', 72, 326, 23, '#33523f', 'left', 700);

  const how = [
    ['CLICK', 'a difference on either twin'],
    ['SPACE', 'hold to blink-compare'],
    ['MOUSE', 'twin loupe on both sides'],
    ['H', 'hint ring (costs time and points)'],
    ['ARROWS + ENTER', 'full keyboard play'],
  ];
  how.forEach(([key, desc], i) => {
    const y = 376 + i * 46;
    rr(ctx, 72, y - 19, 196, 38, 19, LEAF);
    text(ctx, key, 170, y + 1, 19, '#ffffff', 'center', 900);
    text(ctx, desc, 288, y + 1, 21, INK, 'left', 700);
  });

  const pulse = 1 + Math.sin(t * 3.4) * 0.025;
  ctx.save();
  ctx.translate(316, 648);
  ctx.scale(pulse, pulse);
  rr(ctx, -216, -42, 432, 84, 42, GOLD);
  text(ctx, 'START SPOTTING', 0, 2, 36, INK, 'center', 900);
  ctx.restore();
  text(ctx, 'Enter or click - wrong clicks cost 5 seconds', 316, 716, 19, '#4b6b58', 'center', 700);

  // Live twin preview, one scene, two rings already marked.
  drawTwinPreview(ctx, 636, 30, 0.495);
  rr(ctx, 636, 342, 608, 44, 22, CORAL);
  text(ctx, 'Same scene... 8 things changed. Can you see them?', 940, 365, 23, '#ffffff', 'center', 900);

  SCENES.forEach((s, i) => {
    const x = 636 + (i % 3) * 208;
    const y = 402 + Math.floor(i / 3) * 144;
    rr(ctx, x, y, 192, 132, 18, PAPER);
    ctx.strokeStyle = shade(s.frame, 0);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(x, y, 192, 132, 18);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 34, y + 36, 22, 0, Math.PI * 2);
    ctx.fillStyle = s.accent;
    ctx.fill();
    text(ctx, String(i + 1), x + 34, y + 37, 24, '#ffffff', 'center', 900);
    text(ctx, s.name.split(' ')[0], x + 66, y + 30, 21, INK, 'left', 900);
    text(ctx, s.name.split(' ').slice(1).join(' '), x + 66, y + 54, 19, INK, 'left', 800);
    text(ctx, s.tag, x + 18, y + 88, 14, '#4b6b58', 'left', 700);
    text(ctx, '8 diffs - ' + s.seconds + 's', x + 18, y + 112, 16, LEAF, 'left', 900);
  });
  text(ctx, 'Wrong click -5s - hint -10s - combo chains raise every find', 940, 716, 19, '#4b6b58', 'center', 700);
}

// --------------------------------------------------------------- clear card
export function drawClearCard(ctx, game, scene) {
  ctx.fillStyle = 'rgba(23,53,42,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const result = game.sceneResults[game.sceneIndex];
  rr(ctx, 340, 196, 600, 408, 30, PAPER);
  ctx.lineWidth = 6;
  ctx.strokeStyle = LEAF;
  ctx.beginPath();
  ctx.roundRect(340, 196, 600, 408, 30);
  ctx.stroke();
  const cleared = result && result.cleared;
  text(ctx, cleared ? 'SCENE CLEAR!' : 'TIME UP', VIEW_W / 2, 262, 58, cleared ? LEAF : CORAL, 'center', 900);
  text(ctx, scene.name, VIEW_W / 2, 312, 28, INK, 'center', 800);
  if (result) {
    text(ctx, 'Found ' + result.found + ' / ' + result.of + ' differences', VIEW_W / 2, 366, 30, INK, 'center', 800);
    text(ctx, 'Time ' + result.secondsUsed + 's - wrong clicks ' + result.wrongs, VIEW_W / 2, 410, 24, '#4b6b58', 'center', 700);
    if (cleared) text(ctx, 'Time bonus +' + result.bonus, VIEW_W / 2, 450, 24, '#b45309', 'center', 900);
    text(ctx, 'Score ' + game.score, VIEW_W / 2, 494, 34, INK, 'center', 900);
  }
  rr(ctx, VIEW_W / 2 - 190, 524, 380, 62, 31, GOLD);
  const nextLabel = cleared
    ? (game.sceneIndex < SCENES.length - 1 ? 'NEXT SCENE' : 'SEE GRADE')
    : 'TRY AGAIN';
  text(ctx, nextLabel, VIEW_W / 2, 556, 30, INK, 'center', 900);
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(23,53,42,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  rr(ctx, 440, 300, 400, 200, 28, PAPER);
  text(ctx, 'PAUSED', VIEW_W / 2, 372, 56, INK, 'center', 900);
  text(ctx, 'Press P or click RESUME', VIEW_W / 2, 432, 24, '#4b6b58', 'center', 700);
}

// ---------------------------------------------------------------- end grade
export function drawEnd(ctx, game, drawTwinPreview, t) {
  drawBackdropPage(ctx, t);
  drawTwinPreview(ctx, 868, 216, 0.315);
  rr(ctx, 40, 36, 800, 150, 26, INK);
  text(ctx, 'THE GLASSHOUSE TWINS', 76, 82, 34, GOLD, 'left', 900);
  text(ctx, game.finishedAll ? 'All 6 scenes cleared!' : 'Run complete', 76, 134, 44, '#ffffff', 'left', 900);

  // Giant grade medallion.
  const grade = gradeFor(game);
  ctx.beginPath();
  ctx.arc(196, 348, 118, 0, Math.PI * 2);
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#b45309';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(196, 348, 96, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 5;
  ctx.stroke();
  text(ctx, grade, 196, 352, 150, INK, 'center', 900);
  text(ctx, 'GRADE', 196, 492, 26, INK, 'center', 900);

  text(ctx, 'SCORE ' + game.score, 372, 262, 46, INK, 'left', 900);
  text(ctx, 'Differences found ' + game.totalFound + ' / ' + TOTAL_DIFFERENCES, 372, 316, 27, '#33523f', 'left', 800);
  text(ctx, 'Best combo x' + Math.max(1, game.bestCombo) + ' - wrong clicks ' + game.wrongs, 372, 356, 25, '#33523f', 'left', 700);

  // Per-scene score bars.
  const maxBar = Math.max(600, ...game.sceneResults.map((r) => (r ? r.score : 0)));
  SCENES.forEach((s, i) => {
    const r = game.sceneResults[i];
    const y = 408 + i * 44;
    text(ctx, (i + 1) + ' ' + s.name, 372, y, 19, INK, 'left', 800);
    rr(ctx, 372, y + 12, 330, 16, 8, 'rgba(23,53,42,0.14)');
    if (r && r.score > 0) rr(ctx, 372, y + 12, 330 * Math.min(1, r.score / maxBar), 16, 8, r.cleared ? '#22c55e' : GOLD);
    text(ctx, r ? r.found + '/8 - ' + r.score + ' pts' : 'not played', 716, y + 20, 18, '#4b6b58', 'left', 800);
  });

  rr(ctx, 76, 660, 420, 84, 42, LEAF);
  text(ctx, 'PLAY AGAIN', 286, 703, 36, '#ffffff', 'center', 900);
  text(ctx, 'Enter or click - beat your grade', 286, 766, 19, '#4b6b58', 'center', 700);
  rr(ctx, 868, 428, 386, 64, 32, CORAL);
  text(ctx, '48 differences - 6 scenes', 1061, 461, 25, '#ffffff', 'center', 900);
  text(ctx, 'Blink-compare and the twin', 1061, 536, 21, '#33523f', 'center', 700);
  text(ctx, 'loupe found them all.', 1061, 566, 21, '#33523f', 'center', 700);
}
