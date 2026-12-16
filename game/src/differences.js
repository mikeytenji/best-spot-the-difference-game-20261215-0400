// differences.js - turns a scene definition into the two twins and answers
// "did that click land on a planted difference?". The left panel always
// shows the scene as authored; the right panel applies each mutation.

import { PANEL_W, PANEL_H } from './scenes.js';

// Where a difference is centred, in panel coordinates. Object differences
// sit a little above the object's base, where its body is drawn.
export function diffCentre(scene, diff) {
  if (diff.flag) return { x: diff.x, y: diff.y, r: diff.r };
  const ob = scene.objects[diff.obj];
  const lifts = {
    hangingplant: 6, grapes: 26, orangetree: 92, sunflower: 96, ladder: 88,
    armchair: 56, birdcage: 82, umbrella: 84, clock: 52, gear: 40,
    bookshelf: 56, telescope: 62, globe: 58, fern: 58, plant: 56,
    cactus: 84, lantern: 56, pumpkin: 36, snowman: 76, coral: 66,
    jar: 48, pine: 92, seahorse: 52, crystal: 72, candy: 96,
  };
  const lift = (lifts[ob.t] !== undefined ? lifts[ob.t] : 44) * ob.s;
  return { x: ob.x, y: Math.max(30, ob.y - lift), r: diff.r };
}

// The right twin's object list: a deep copy with every object mutation in.
export function buildRightObjects(scene) {
  const objects = scene.objects.map((ob) => Object.assign({}, ob));
  const removed = new Set();
  for (const diff of scene.diffs) {
    if (diff.flag) continue;
    const ob = objects[diff.obj];
    switch (diff.kind) {
      case 'remove': removed.add(diff.obj); break;
      case 'recolor': ob.c = diff.to; break;
      case 'move': ob.x += diff.dx; ob.y += diff.dy; break;
      case 'scale': ob.s = ob.s * diff.to; break;
      case 'flip': ob.flip = !ob.flip; break;
      case 'count': ob.n = diff.to; break;
      case 'pattern': ob.pat = diff.to; break;
      case 'shadow': ob.sh = false; break;
    }
  }
  return objects.filter((_, i) => !removed.has(i));
}

// The right twin's backdrop flags.
export function buildRightFlags(scene) {
  const flags = Object.assign({}, scene.flags);
  for (const diff of scene.diffs) {
    if (diff.flag) flags[diff.flag] = diff.to;
  }
  return flags;
}

// Index of the unfound difference under panel point (x, y), or -1.
// The nearest centre wins so overlapping radii stay fair.
export function hitDifference(scene, found, x, y) {
  let best = -1;
  let bestDist = Infinity;
  scene.diffs.forEach((diff, i) => {
    if (found[i]) return;
    const c = diffCentre(scene, diff);
    const d = Math.hypot(x - c.x, y - c.y);
    if (d <= c.r && d < bestDist) {
      best = i;
      bestDist = d;
    }
  });
  return best;
}

// Sanity report used by the local tests: every difference must sit inside
// the panel with a fair radius, and every scene must plant exactly eight.
export function validateScene(scene) {
  const problems = [];
  if (scene.diffs.length !== 8) problems.push(scene.id + ' has ' + scene.diffs.length + ' diffs');
  scene.diffs.forEach((diff, i) => {
    const c = diffCentre(scene, diff);
    if (c.x < 16 || c.x > PANEL_W - 16 || c.y < 16 || c.y > PANEL_H - 16) {
      problems.push(scene.id + ' diff ' + i + ' centre outside panel');
    }
    if (c.r < 28 || c.r > 54) problems.push(scene.id + ' diff ' + i + ' radius ' + c.r);
    if (!diff.flag && !scene.objects[diff.obj]) problems.push(scene.id + ' diff ' + i + ' bad object');
  });
  // No two centres may sit so close that one click is ambiguous, and the
  // relic must stay clear of every difference centre.
  for (let i = 0; i < scene.diffs.length; i++) {
    for (let j = i + 1; j < scene.diffs.length; j++) {
      const a = diffCentre(scene, scene.diffs[i]);
      const b = diffCentre(scene, scene.diffs[j]);
      if (Math.hypot(a.x - b.x, a.y - b.y) < 56) {
        problems.push(scene.id + ' diffs ' + i + '/' + j + ' centres too close');
      }
    }
    if (scene.relic) {
      const c = diffCentre(scene, scene.diffs[i]);
      if (Math.hypot(c.x - scene.relic.x, c.y - scene.relic.y) < 64) {
        problems.push(scene.id + ' relic overlaps diff ' + i);
      }
    }
  }
  return problems;
}
