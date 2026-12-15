// gameState.js - the rules of The Glasshouse Twins: scene flow, timer,
// score, combo chain, hints and grading. Rendering and input live in
// hud.js / input.js; this module only moves numbers and flags.

import { SCENES } from './scenes.js';
import { hitDifference } from './differences.js';

export const WRONG_TIME_PENALTY = 5;
export const HINT_TIME_PENALTY = 10;
export const HINT_SCORE_PENALTY = 150;
export const COMBO_WINDOW = 6;

export function createGame() {
  return {
    screen: 'title', // title | play | clear | end
    paused: false,
    sceneIndex: 0,
    unlocked: 1,
    found: [],
    timeLeft: 0,
    score: 0,
    combo: 0,
    comboTimer: 0,
    bestCombo: 0,
    streak: 0,
    hintsLeft: 0,
    hintIndex: -1,
    hintTimer: 0,
    wrongs: 0,
    totalFound: 0,
    toast: '',
    toastTimer: 0,
    sceneResults: [], // {name, found, secondsUsed, wrongs, score}
    sceneScoreStart: 0,
    sceneWrongsStart: 0,
    finishedAll: false,
  };
}

export function startRun(game) {
  const fresh = createGame();
  Object.assign(game, fresh);
  startScene(game, 0);
}

export function startScene(game, index) {
  const scene = SCENES[index];
  game.screen = 'play';
  game.paused = false;
  game.sceneIndex = index;
  game.found = scene.diffs.map(() => false);
  game.timeLeft = scene.seconds;
  game.combo = 0;
  game.comboTimer = 0;
  game.hintsLeft = scene.hints;
  game.hintIndex = -1;
  game.hintTimer = 0;
  game.sceneScoreStart = game.score;
  game.sceneWrongsStart = game.wrongs;
  game.toast = scene.name + ' - find 8 differences';
  game.toastTimer = 2.6;
}

export function remaining(game) {
  return game.found.filter((f) => !f).length;
}

// A click (or Enter press) at panel coordinates. Returns what happened
// so main.js can fire particles and sounds: 'find' | 'wrong' | 'ignore'.
export function tapPanel(game, x, y) {
  if (game.screen !== 'play' || game.paused) return { kind: 'ignore' };
  const scene = SCENES[game.sceneIndex];
  const hit = hitDifference(scene, game.found, x, y);
  if (hit >= 0) {
    game.found[hit] = true;
    game.totalFound++;
    game.combo = game.comboTimer > 0 ? game.combo + 1 : 1;
    game.comboTimer = COMBO_WINDOW;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    game.streak++;
    const gained = 100 + (game.combo - 1) * 40;
    game.score += gained;
    if (game.hintIndex === hit) game.hintIndex = -1;
    game.toast = scene.diffs[hit].label + '  +' + gained;
    game.toastTimer = 2.4;
    if (remaining(game) === 0) finishScene(game, true);
    return { kind: 'find', index: hit, gained, combo: game.combo };
  }
  game.wrongs++;
  game.streak = 0;
  game.combo = 0;
  game.comboTimer = 0;
  game.timeLeft = Math.max(0, game.timeLeft - WRONG_TIME_PENALTY);
  game.toast = 'Not a difference: -' + WRONG_TIME_PENALTY + ' seconds';
  game.toastTimer = 1.8;
  if (game.timeLeft <= 0) finishScene(game, false);
  return { kind: 'wrong' };
}

// Spend a hint: reveal one unfound difference with a pulsing ring.
export function useHint(game) {
  if (game.screen !== 'play' || game.paused) return -1;
  if (game.hintsLeft <= 0) {
    game.toast = 'No hints left in this scene';
    game.toastTimer = 1.6;
    return -1;
  }
  const scene = SCENES[game.sceneIndex];
  const open = scene.diffs.map((_, i) => i).filter((i) => !game.found[i]);
  if (!open.length) return -1;
  game.hintsLeft--;
  game.score = Math.max(0, game.score - HINT_SCORE_PENALTY);
  game.timeLeft = Math.max(1, game.timeLeft - HINT_TIME_PENALTY);
  game.hintIndex = open[Math.floor(Math.random() * open.length)];
  game.hintTimer = 3.2;
  game.toast = 'Hint ring shown: -' + HINT_TIME_PENALTY + 's, -' + HINT_SCORE_PENALTY + ' pts';
  game.toastTimer = 2;
  return game.hintIndex;
}

function finishScene(game, cleared) {
  const scene = SCENES[game.sceneIndex];
  const foundCount = game.found.filter(Boolean).length;
  let bonus = 0;
  if (cleared) {
    bonus = Math.round(game.timeLeft) * 10;
    game.score += bonus;
    game.unlocked = Math.max(game.unlocked, Math.min(SCENES.length, game.sceneIndex + 2));
  }
  game.sceneResults[game.sceneIndex] = {
    name: scene.name,
    found: foundCount,
    of: scene.diffs.length,
    secondsUsed: Math.round(scene.seconds - game.timeLeft),
    wrongs: game.wrongs - game.sceneWrongsStart,
    score: game.score - game.sceneScoreStart,
    cleared,
    bonus,
  };
  game.finishedAll = cleared && game.sceneIndex === SCENES.length - 1;
  game.screen = game.finishedAll ? 'end' : 'clear';
  game.lastCleared = cleared;
}

// Advance after the clear card: next scene, retry, or the final grade.
export function advance(game) {
  if (game.screen === 'clear') {
    if (game.lastCleared && game.sceneIndex < SCENES.length - 1) {
      startScene(game, game.sceneIndex + 1);
    } else if (!game.lastCleared) {
      startScene(game, game.sceneIndex);
    } else {
      game.screen = 'end';
    }
  }
}

// Per-frame clock. Returns 'timeout' on the frame the timer dies.
export function tickClock(game, dt) {
  if (game.toastTimer > 0) game.toastTimer -= dt;
  if (game.screen !== 'play' || game.paused) return null;
  game.timeLeft -= dt;
  if (game.comboTimer > 0) {
    game.comboTimer -= dt;
    if (game.comboTimer <= 0) game.combo = 0;
  }
  if (game.hintTimer > 0) {
    game.hintTimer -= dt;
    if (game.hintTimer <= 0) game.hintIndex = -1;
  }
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    finishScene(game, false);
    return 'timeout';
  }
  return null;
}

export function gradeFor(game) {
  const maxScore = 48 * 100 + 6 * 900;
  const ratio = game.score / maxScore;
  if (game.finishedAll && ratio > 0.62) return 'S';
  if (ratio > 0.5) return 'A';
  if (ratio > 0.36) return 'B';
  if (ratio > 0.2) return 'C';
  return 'D';
}
