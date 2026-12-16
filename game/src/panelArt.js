// panelArt.js - draws one conservatory panel (600x560) as a rich vector
// illustration: gradient sky or night, a far silhouette layer of domes
// and treeline, god-ray light shafts, sun or moon, clouds, arched glass
// with shine and rivets, bunting, vines, tiled floor with a patterned
// rug, a shelf, themed weather (rain, snow, bubbles with reef fish and
// jellyfish, fireflies, falling leaves, dunes, crystal glow, candy
// sprinkles), then every object in the scene list with contact shadows,
// finished with a foreground frame of leaves and flowers top and bottom
// and a soft vignette. The same function paints both twins; the right
// twin simply receives mutated objects and flags.

import { PANEL_W, PANEL_H } from './scenes.js';

const FLAG_COLORS = ['#ff5d8f', '#ffb703', '#06d6a0', '#4cc9f0', '#9d4edd', '#ff8500'];

// Deterministic pseudo-random from an integer seed, for rain and sparkle.
function hash(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// Lighten (amt > 0) or darken (amt < 0) a #rrggbb colour.
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const cl = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const r = cl(((n >> 16) & 255) + amt);
  const g = cl(((n >> 8) & 255) + amt);
  const b = cl((n & 255) + amt);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

function circ(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ell(ctx, x, y, rx, ry, fill, rot) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// One pointed leaf from (x, y) pointing along angle, length len.
function leaf(ctx, x, y, angle, len, fill) {
  const tipX = x + Math.cos(angle) * len;
  const tipY = y + Math.sin(angle) * len;
  const px = Math.cos(angle + Math.PI / 2) * len * 0.22;
  const py = Math.sin(angle + Math.PI / 2) * len * 0.22;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + px, y + py, tipX, tipY);
  ctx.quadraticCurveTo(x - px, y - py, x, y);
  ctx.fillStyle = fill;
  ctx.fill();
}

// A terracotta-style pot with optional stripes (pat 1) or dots (pat 2).
function pot(ctx, x, y, w, h, color, pat) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - h);
  ctx.lineTo(x + w / 2, y - h);
  ctx.lineTo(x + w * 0.36, y);
  ctx.lineTo(x - w * 0.36, y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.save();
  ctx.clip();
  if (pat === 1) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = -2; i <= 2; i++) ctx.fillRect(x + i * w * 0.22 - 3, y - h, 6, h);
  } else if (pat === 2) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 6; i++) circ(ctx, x - w * 0.3 + (i % 3) * w * 0.3, y - h * 0.72 + Math.floor(i / 3) * h * 0.4, 4.5, 'rgba(255,255,255,0.9)');
  }
  ctx.restore();
  rr(ctx, x - w / 2 - 3, y - h - 8, w + 6, 11, 4, shade(color, -28));
}

// ---------------------------------------------------------------- backdrop

function drawSunAndClouds(ctx, scene, flags, t) {
  const sx = 82, sy = 80;
  if (scene.night) {
    // Crescent moon with a sleepy face and a halo, for night scenes.
    const halo = ctx.createRadialGradient(sx, sy, 10, sx, sy, 86);
    halo.addColorStop(0, 'rgba(255,244,190,0.55)');
    halo.addColorStop(1, 'rgba(255,244,190,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(sx - 90, sy - 90, 180, 180);
    circ(ctx, sx, sy, 32, '#fff3b0');
    circ(ctx, sx + 16, sy - 10, 27, scene.sky[0]);
    circ(ctx, sx - 12, sy + 2, 3.4, '#7c4a03');
    ctx.beginPath();
    ctx.arc(sx - 14, sy + 10, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = '#7c4a03';
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let i = 0; i < 42; i++) {
      const x = hash(i + 300) * PANEL_W;
      const y = hash(i + 400) * 300;
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
      circ(ctx, x, y, 1.6 + tw * 1.8, 'rgba(255,255,220,' + (0.45 + tw * 0.55) + ')');
    }
  }
  if (flags.rays > 0) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(t * 0.05);
    ctx.fillStyle = 'rgba(255,183,3,0.85)';
    for (let i = 0; i < flags.rays; i++) {
      ctx.save();
      ctx.rotate((i / flags.rays) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(30, -6);
      ctx.lineTo(52, 0);
      ctx.lineTo(30, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  if (scene.id === 'coral') {
    // No sun underwater: a bright rippling surface band instead.
    const surf = ctx.createLinearGradient(0, 0, 0, 64);
    surf.addColorStop(0, 'rgba(220,250,255,0.95)');
    surf.addColorStop(1, 'rgba(160,240,255,0)');
    ctx.fillStyle = surf;
    ctx.fillRect(0, 0, PANEL_W, 64);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(46 + i * 86 + Math.sin(t * 2 + i * 1.8) * 8, 20 + (i % 2) * 16, 26, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
  } else if (!scene.night) {
    const halo = ctx.createRadialGradient(sx, sy, 12, sx, sy, 92);
    halo.addColorStop(0, 'rgba(255,220,90,0.55)');
    halo.addColorStop(1, 'rgba(255,220,90,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(sx - 96, sy - 96, 192, 192);
    circ(ctx, sx, sy, 29, '#ffd60a');
    circ(ctx, sx, sy, 23, '#ffe45e');
    // Smiling sun face keeps the poster friendly at thumbnail size.
    circ(ctx, sx - 8, sy - 3, 3, '#7c4a03');
    circ(ctx, sx + 8, sy - 3, 3, '#7c4a03');
    circ(ctx, sx - 15, sy + 6, 5, 'rgba(255,140,90,0.75)');
    circ(ctx, sx + 15, sy + 6, 5, 'rgba(255,140,90,0.75)');
    ctx.beginPath();
    ctx.arc(sx, sy + 3, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = '#7c4a03';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  const spots = [[210, 62, 1], [352, 48, 0.8], [470, 74, 1.1], [96, 66, 0.9], [540, 52, 0.75]];
  for (let i = 0; i < Math.min(flags.clouds, spots.length); i++) {
    const [cx, cy, cs] = spots[i];
    const drift = Math.sin(t * 0.3 + i * 1.7) * 4;
    const cloudFill = scene.night ? 'rgba(190,205,255,0.5)' : 'rgba(255,255,255,0.95)';
    ell(ctx, cx + drift, cy, 42 * cs, 17 * cs, cloudFill);
    ell(ctx, cx - 24 * cs + drift, cy + 5 * cs, 28 * cs, 13 * cs, cloudFill);
    ell(ctx, cx + 26 * cs + drift, cy + 5 * cs, 30 * cs, 14 * cs, cloudFill);
    ell(ctx, cx + drift, cy + 9 * cs, 40 * cs, 11 * cs, scene.night ? 'rgba(140,160,230,0.45)' : 'rgba(226,240,255,0.9)');
  }
}

function drawGlassArches(ctx, scene, flags) {
  const archW = PANEL_W / 3;
  for (let i = 0; i < 3; i++) {
    const x = i * archW;
    if (flags.paneTint === i) {
      ctx.fillStyle = i === 2 ? 'rgba(255,170,60,0.34)' : 'rgba(255,110,160,0.30)';
      ctx.fillRect(x + 6, 8, archW - 12, 400);
    }
    ctx.beginPath();
    ctx.moveTo(x + 10, 412);
    ctx.lineTo(x + 10, 118);
    ctx.quadraticCurveTo(x + 10, 22, x + archW / 2, 22);
    ctx.quadraticCurveTo(x + archW - 10, 22, x + archW - 10, 118);
    ctx.lineTo(x + archW - 10, 412);
    ctx.strokeStyle = scene.frame;
    ctx.lineWidth = 7;
    ctx.stroke();
    line(ctx, x + archW / 2, 26, x + archW / 2, 412, scene.frame, 4);
    line(ctx, x + 10, 210, x + archW - 10, 210, scene.frame, 4);
    line(ctx, x + 10, 316, x + archW - 10, 316, scene.frame, 3);
    // Inner highlight and brass rivets so the frame reads as real glass.
    ctx.beginPath();
    ctx.moveTo(x + 20, 412);
    ctx.lineTo(x + 20, 122);
    ctx.quadraticCurveTo(x + 20, 34, x + archW / 2, 34);
    ctx.quadraticCurveTo(x + archW - 20, 34, x + archW - 20, 122);
    ctx.lineTo(x + archW - 20, 412);
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    for (const ry of [150, 262, 372]) {
      circ(ctx, x + 10, ry, 4, '#ffd60a');
      circ(ctx, x + archW - 10, ry, 4, '#ffd60a');
    }
  }
  // Glass shine streaks.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 9;
  for (const gx of [70, 268, 468]) {
    ctx.beginPath();
    ctx.moveTo(gx, 330);
    ctx.lineTo(gx + 56, 120);
    ctx.stroke();
  }
}

function drawBunting(ctx, flags, t) {
  if (!flags.bunting) return;
  const n = flags.bunting;
  ctx.beginPath();
  ctx.moveTo(6, 18);
  ctx.quadraticCurveTo(PANEL_W / 2, 66, PANEL_W - 6, 18);
  ctx.strokeStyle = 'rgba(90,60,30,0.8)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const x = 6 + u * (PANEL_W - 12);
    const y = 18 + Math.sin(u * Math.PI) * 26 + Math.sin(t * 2 + i) * 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 13, y);
    ctx.lineTo(x + 13, y);
    ctx.lineTo(x, y + 30);
    ctx.closePath();
    ctx.fillStyle = FLAG_COLORS[i % FLAG_COLORS.length];
    ctx.fill();
  }
}

function drawVines(ctx, scene, flags, t) {
  const spots = [26, 574, 196, 404, 96, 504];
  for (let i = 0; i < Math.min(flags.vines, spots.length); i++) {
    const x = spots[i];
    const len = 96 + (i % 3) * 34;
    const sway = Math.sin(t * 1.1 + i * 2.1) * 4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + sway, len * 0.55, x + sway * 1.6, len);
    ctx.strokeStyle = '#2d6a4f';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    for (let j = 1; j <= 5; j++) {
      const u = j / 5;
      const lx = x + sway * u * 1.4;
      const ly = len * u;
      leaf(ctx, lx, ly, (j % 2 ? 0.5 : 2.6), 20, j % 2 ? '#40916c' : '#52b788');
    }
  }
}

function drawFloor(ctx, scene, flags) {
  const top = 412;
  ctx.fillStyle = scene.floorA;
  ctx.fillRect(0, top, PANEL_W, PANEL_H - top);
  const rows = 5;
  for (let r = 0; r < rows; r++) {
    const y0 = top + Math.pow(r / rows, 1.35) * (PANEL_H - top);
    const y1 = top + Math.pow((r + 1) / rows, 1.35) * (PANEL_H - top);
    const cols = 8;
    for (let c = 0; c < cols; c++) {
      const x0 = (c / cols) * PANEL_W;
      const w = PANEL_W / cols;
      if ((r + c) % 2 === 0) {
        ctx.fillStyle = scene.floorB;
        ctx.fillRect(x0, y0, w, y1 - y0);
      }
      if (flags.tileAccent === 1 && (r + c) % 2 === 1) {
        circ(ctx, x0 + w / 2, (y0 + y1) / 2, 5, scene.accent);
      }
      if (flags.tileAccent === 2 && r % 2 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(x0, y0, w, 4);
      }
    }
    line(ctx, 0, y0, PANEL_W, y0, 'rgba(120,90,50,0.35)', 2);
  }
  for (let c = 0; c <= 8; c++) line(ctx, c * PANEL_W / 8, top, c * PANEL_W / 8, PANEL_H, 'rgba(120,90,50,0.3)', 2);
  // Gloss sheen sweeping the tiles.
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  ctx.beginPath();
  ctx.moveTo(60, PANEL_H);
  ctx.lineTo(300, top);
  ctx.lineTo(430, top);
  ctx.lineTo(250, PANEL_H);
  ctx.closePath();
  ctx.fill();
  // Centre rug the foreground animals sit on, with a dotted pattern.
  ell(ctx, 300, 528, 196, 30, shade(scene.accent, 60));
  ell(ctx, 300, 528, 168, 23, shade(scene.accent, 95));
  ell(ctx, 300, 528, 120, 15, shade(scene.accent, 130));
  for (let i = 0; i < 11; i++) {
    circ(ctx, 152 + i * 30, 528 + (i % 2 ? -7 : 7), 4.5, 'rgba(255,255,255,0.8)');
  }
}

function drawShelf(ctx, scene) {
  rr(ctx, 24, 308, PANEL_W - 48, 13, 5, scene.shelf);
  rr(ctx, 24, 308, PANEL_W - 48, 5, 3, shade(scene.shelf, 45));
  for (const bx of [70, 300, 530]) {
    ctx.beginPath();
    ctx.moveTo(bx, 321);
    ctx.lineTo(bx + 22, 321);
    ctx.lineTo(bx, 344);
    ctx.closePath();
    ctx.fillStyle = shade(scene.shelf, -30);
    ctx.fill();
  }
}

function drawSceneExtras(ctx, scene, t) {
  if (scene.id === 'rain') {
    ctx.strokeStyle = 'rgba(70,140,200,0.5)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 70; i++) {
      const x = hash(i) * PANEL_W;
      const y = ((hash(i + 100) * 420 + t * 130) % 420);
      line(ctx, x, y, x - 5, y + 17, 'rgba(70,140,200,0.5)', 2.5);
    }
    ell(ctx, 150, 520, 74, 13, 'rgba(120,190,240,0.55)');
    ell(ctx, 452, 512, 88, 14, 'rgba(120,190,240,0.5)');
    ell(ctx, 150, 518, 46, 8, 'rgba(255,255,255,0.55)');
  }
  if (scene.id === 'aviary') {
    for (const [y, bend] of [[228, 18], [172, -12]]) {
      ctx.beginPath();
      ctx.moveTo(16, y);
      ctx.quadraticCurveTo(300, y + bend, 584, y - 8);
      ctx.strokeStyle = '#7c4a21';
      ctx.lineWidth = 8;
      ctx.stroke();
      for (let i = 0; i < 9; i++) leaf(ctx, 60 + i * 62, y + Math.sin(i * 2.2) * 8, i % 2 ? 0.7 : 2.4, 22, '#40916c');
    }
  }
  if (scene.id === 'butterfly') {
    ctx.beginPath();
    ctx.arc(300, 430, 292, Math.PI, Math.PI * 2);
    ctx.strokeStyle = 'rgba(157,78,221,0.5)';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(300, 430, 236, Math.PI, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  if (scene.id === 'morning') {
    ctx.fillStyle = 'rgba(255,220,110,0.20)';
    for (const off of [0, 90, 190]) {
      ctx.beginPath();
      ctx.moveTo(96 + off, 60);
      ctx.lineTo(150 + off, 40);
      ctx.lineTo(330 + off, 470);
      ctx.lineTo(230 + off, 486);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (scene.extra === 'bubbles') {
    for (let i = 0; i < 46; i++) {
      const x = hash(i + 500) * PANEL_W;
      const y = 420 - ((hash(i + 600) * 420 + t * (26 + hash(i) * 30)) % 420);
      const r = 3 + hash(i + 700) * 8;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2;
      ctx.stroke();
      circ(ctx, x - r * 0.35, y - r * 0.35, r * 0.28, 'rgba(255,255,255,0.9)');
    }
    ctx.fillStyle = 'rgba(160,240,255,0.20)';
    for (const off of [40, 210, 390]) {
      ctx.beginPath();
      ctx.moveTo(off, 0);
      ctx.lineTo(off + 60, 0);
      ctx.lineTo(off + 150, 430);
      ctx.lineTo(off + 40, 430);
      ctx.closePath();
      ctx.fill();
    }
    // Reef life behind the glass: a drifting fish school, two glowing
    // jellyfish, swaying seaweed and caustic light arcs on the sand.
    const fishCols = ['#ffd60a', '#ff8fab', '#4cc9f0', '#ff8500', '#c77dff', '#06d6a0'];
    for (let i = 0; i < 9; i++) {
      const fx = ((hash(i + 3100) * 700 + t * (14 + i * 3)) % 700) - 50;
      const fy = 90 + hash(i + 3200) * 240 + Math.sin(t * 2 + i * 2.2) * 9;
      const fs = 0.65 + hash(i + 3300) * 0.6;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(fs, fs);
      ell(ctx, 0, 0, 21, 11, fishCols[i % fishCols.length]);
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(-34, -12);
      ctx.lineTo(-34, 12);
      ctx.closePath();
      ctx.fillStyle = shade(fishCols[i % fishCols.length], -36);
      ctx.fill();
      ell(ctx, 2, -9, 9, 6, shade(fishCols[i % fishCols.length], 40), -0.5);
      circ(ctx, 12, -3, 3, '#123524');
      ctx.restore();
    }
    for (const [jx, jy, jc] of [[508, 120, '#ff8fab'], [84, 300, '#c77dff']]) {
      const pulse = 1 + Math.sin(t * 2.6 + jx) * 0.08;
      const bobY = jy + Math.sin(t * 1.4 + jx) * 10;
      ctx.save();
      ctx.translate(jx, bobY);
      ctx.scale(pulse, pulse);
      ctx.beginPath();
      ctx.arc(0, 0, 30, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(16, 12, 0, 6);
      ctx.quadraticCurveTo(-16, 12, -30, 0);
      ctx.closePath();
      ctx.fillStyle = jc;
      ctx.globalAlpha = 0.82;
      ctx.fill();
      ctx.globalAlpha = 1;
      ell(ctx, -10, -14, 11, 7, 'rgba(255,255,255,0.75)', -0.5);
      ctx.strokeStyle = jc;
      ctx.lineWidth = 4;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.moveTo(k * 11, 8);
        ctx.quadraticCurveTo(k * 11 + Math.sin(t * 3 + k) * 7, 30, k * 11 - Math.sin(t * 3 + k) * 7, 54);
        ctx.stroke();
      }
      ctx.restore();
    }
    for (let i = 0; i < 7; i++) {
      const wx = 36 + i * 88 + hash(i + 3400) * 30;
      ctx.beginPath();
      ctx.moveTo(wx, 416);
      ctx.quadraticCurveTo(wx + Math.sin(t * 1.8 + i) * 16, 356, wx + Math.sin(t * 1.8 + i + 1) * 22, 300);
      ctx.strokeStyle = 'rgba(13,148,136,0.65)';
      ctx.lineWidth = 9;
      ctx.stroke();
      leaf(ctx, wx + Math.sin(t * 1.8 + i) * 14, 348, -0.9, 30, 'rgba(20,184,166,0.7)');
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(70 + i * 96, 428 + (i % 2) * 22, 34, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
  }
  if (scene.extra === 'crystals') {
    // Giant glowing shard silhouettes in the deep background.
    const shardCols = ['rgba(76,201,240,0.5)', 'rgba(199,125,255,0.5)', 'rgba(6,214,160,0.45)', 'rgba(255,143,171,0.45)'];
    for (let i = 0; i < 8; i++) {
      const bx = 30 + i * 80 + hash(i + 3500) * 34;
      const bh = 150 + hash(i + 3600) * 190;
      const bw = 26 + hash(i + 3700) * 22;
      ctx.beginPath();
      ctx.moveTo(bx - bw, 416);
      ctx.lineTo(bx - bw * 0.3, 416 - bh * 0.72);
      ctx.lineTo(bx + Math.sin(t + i) * 3, 416 - bh);
      ctx.lineTo(bx + bw * 0.45, 416 - bh * 0.6);
      ctx.lineTo(bx + bw, 416);
      ctx.closePath();
      ctx.fillStyle = shardCols[i % shardCols.length];
      ctx.fill();
      line(ctx, bx, 416 - bh + 8, bx - bw * 0.2, 410, 'rgba(255,255,255,0.55)', 3);
    }
    for (let i = 0; i < 34; i++) {
      const x = hash(i + 3800) * PANEL_W;
      const y = 40 + hash(i + 3900) * 360;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.6 + i * 1.9));
      circ(ctx, x, y, 2.4 * tw + 1, 'rgba(190,240,255,' + (0.35 + tw * 0.6) + ')');
    }
  }
  if (scene.extra === 'sprinkles') {
    const cols = ['#ff2e88', '#ffb703', '#06d6a0', '#4cc9f0', '#9d4edd', '#ff8500'];
    for (let i = 0; i < 64; i++) {
      const x = (hash(i + 4000) * PANEL_W + Math.sin(t * 1.6 + i * 2) * 18 + PANEL_W) % PANEL_W;
      const y = (hash(i + 4100) * 440 + t * (24 + hash(i) * 30)) % 440;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 2.2 + i * 1.7);
      rr(ctx, -8, -2.6, 16, 5.2, 2.6, cols[i % cols.length]);
      ctx.restore();
    }
    // Sugar-glass rainbow arcs behind the beds.
    const bands = ['rgba(255,46,136,0.4)', 'rgba(255,183,3,0.4)', 'rgba(6,214,160,0.4)', 'rgba(76,201,240,0.4)'];
    bands.forEach((band, i) => {
      ctx.beginPath();
      ctx.arc(300, 430, 300 - i * 26, Math.PI, Math.PI * 2);
      ctx.strokeStyle = band;
      ctx.lineWidth = 20;
      ctx.stroke();
    });
  }
  if (scene.extra === 'snow') {
    for (let i = 0; i < 80; i++) {
      const x = (hash(i + 800) * PANEL_W + Math.sin(t + i) * 12 + PANEL_W) % PANEL_W;
      const y = (hash(i + 900) * 440 + t * (34 + hash(i) * 36)) % 440;
      circ(ctx, x, y, 2 + hash(i + 1000) * 3.4, 'rgba(255,255,255,0.92)');
    }
    ell(ctx, 120, 500, 130, 22, 'rgba(255,255,255,0.75)');
    ell(ctx, 480, 516, 150, 24, 'rgba(255,255,255,0.7)');
  }
  if (scene.extra === 'leaves') {
    const cols = ['#e4572e', '#f59e0b', '#dc2626', '#d97706'];
    for (let i = 0; i < 34; i++) {
      const x = (hash(i + 1100) * PANEL_W + Math.sin(t * 1.4 + i * 2) * 26 + PANEL_W) % PANEL_W;
      const y = (hash(i + 1200) * 440 + t * (30 + hash(i) * 34)) % 440;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 1.8 + i);
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 5.5, 0.6, 0, Math.PI * 2);
      ctx.fillStyle = cols[i % cols.length];
      ctx.fill();
      ctx.restore();
    }
  }
  if (scene.extra === 'fireflies' || scene.extra === 'stars') {
    for (let i = 0; i < 40; i++) {
      const x = (hash(i + 1300) * PANEL_W + Math.sin(t * 0.9 + i * 2.4) * 22 + PANEL_W) % PANEL_W;
      const y = 60 + hash(i + 1400) * 340 + Math.cos(t * 1.2 + i) * 12;
      const glow = 0.45 + 0.55 * Math.abs(Math.sin(t * 2.2 + i * 1.9));
      circ(ctx, x, y, 7 * glow, 'rgba(255,228,94,' + (0.22 * glow) + ')');
      circ(ctx, x, y, 2.8, 'rgba(255,240,160,' + glow + ')');
    }
  }
  if (scene.extra === 'dunes') {
    ctx.beginPath();
    ctx.moveTo(0, 412);
    ctx.quadraticCurveTo(170, 344, 340, 396);
    ctx.quadraticCurveTo(480, 436, 600, 380);
    ctx.lineTo(600, 412);
    ctx.closePath();
    ctx.fillStyle = 'rgba(240,190,110,0.85)';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 412);
    ctx.quadraticCurveTo(220, 376, 430, 408);
    ctx.quadraticCurveTo(540, 424, 600, 404);
    ctx.lineTo(600, 412);
    ctx.closePath();
    ctx.fillStyle = 'rgba(226,160,80,0.8)';
    ctx.fill();
  }
}

// Foreground depth frame: big soft leaves and flowers in the bottom
// corners plus a vignette, so panels read as layered illustration.
function drawForeground(ctx, scene, t) {
  const sway = Math.sin(t * 1.1) * 3;
  // Hanging leaf canopy across the top corners for depth framing.
  for (const dir of [-1, 1]) {
    const bx = dir < 0 ? -6 : PANEL_W + 6;
    for (let k = 0; k < 5; k++) {
      const a = dir < 0 ? 0.55 + k * 0.3 : Math.PI - 0.55 - k * 0.3;
      leaf(ctx, bx - sway * dir, -8, a, 84 - k * 8, k % 2 ? 'rgba(27,122,67,0.82)' : 'rgba(45,150,90,0.82)');
    }
    circ(ctx, dir < 0 ? 34 : PANEL_W - 34, 26, 9, scene.accent);
    circ(ctx, dir < 0 ? 34 : PANEL_W - 34, 26, 4.5, '#ffd60a');
  }
  for (const dir of [-1, 1]) {
    const bx = dir < 0 ? -8 : PANEL_W + 8;
    for (let k = 0; k < 6; k++) {
      const a = dir < 0 ? -0.5 - k * 0.32 : Math.PI + 0.5 + k * 0.32;
      leaf(ctx, bx + sway * dir, PANEL_H + 6, a, 92 - k * 9, k % 2 ? 'rgba(27,122,67,0.88)' : 'rgba(45,150,90,0.88)');
    }
    for (let k = 0; k < 3; k++) {
      const fx = (dir < 0 ? 26 + k * 34 : PANEL_W - 26 - k * 34) + sway;
      const fy = PANEL_H - 14 - (k % 2) * 16;
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        circ(ctx, fx + Math.cos(pa) * 8, fy + Math.sin(pa) * 8, 7.5, k % 2 ? scene.accent : '#ff8fab');
      }
      circ(ctx, fx, fy, 5.5, '#ffd60a');
    }
  }
  const vig = ctx.createRadialGradient(300, 270, 240, 300, 290, 470);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, scene.night ? 'rgba(4,10,40,0.34)' : 'rgba(60,40,10,0.16)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // Sparkle dust drifting through the light.
  for (let i = 0; i < 26; i++) {
    const x = (hash(i + 2000) * PANEL_W + t * 9) % PANEL_W;
    const y = 40 + hash(i + 2100) * 400 + Math.sin(t * 1.6 + i * 2) * 8;
    circ(ctx, x, y, 1.9, scene.night ? 'rgba(255,240,170,0.8)' : 'rgba(255,255,255,0.75)');
  }
}

export function drawBackdrop(ctx, scene, flags, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, 430);
  grad.addColorStop(0, scene.sky[0]);
  grad.addColorStop(0.55, scene.sky[1]);
  grad.addColorStop(1, scene.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // Far silhouette layer: distant glass domes and a soft treeline, so
  // every panel has three depths before the props even start.
  ctx.fillStyle = scene.night ? 'rgba(120,140,230,0.22)' : 'rgba(255,255,255,0.34)';
  for (const [dx, dr] of [[104, 92], [300, 122], [498, 96]]) {
    ctx.beginPath();
    ctx.arc(dx, 412, dr, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = scene.night ? 'rgba(160,180,255,0.3)' : 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.fillStyle = shade(scene.hill, 34);
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, 412);
  for (let i = 0; i <= 12; i++) {
    ctx.quadraticCurveTo(i * 50 + 25, 330 + hash(i + 55) * 44, (i + 1) * 50, 386 + hash(i + 66) * 20);
  }
  ctx.lineTo(600, 412);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  // God-ray shafts slanting through the glass (moon shafts at night).
  ctx.fillStyle = scene.night ? 'rgba(170,200,255,0.10)' : 'rgba(255,236,170,0.16)';
  for (const off of [-70, 120, 320]) {
    ctx.beginPath();
    ctx.moveTo(off, 0);
    ctx.lineTo(off + 74, 0);
    ctx.lineTo(off + 236, 430);
    ctx.lineTo(off + 118, 430);
    ctx.closePath();
    ctx.fill();
  }
  // Rolling hills behind the glass.
  ctx.beginPath();
  ctx.moveTo(0, 412);
  ctx.quadraticCurveTo(120, 322, 260, 384);
  ctx.quadraticCurveTo(400, 440, 520, 360);
  ctx.quadraticCurveTo(570, 330, 600, 356);
  ctx.lineTo(600, 412);
  ctx.closePath();
  ctx.fillStyle = scene.hill;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 412);
  ctx.quadraticCurveTo(180, 362, 340, 402);
  ctx.quadraticCurveTo(480, 436, 600, 392);
  ctx.lineTo(600, 412);
  ctx.closePath();
  ctx.fillStyle = shade(scene.hill, -26);
  ctx.fill();
  for (let i = 0; i < 14; i++) {
    const tx = 24 + i * 42 + hash(i + 7) * 16;
    const ty = 388 + hash(i + 21) * 18;
    circ(ctx, tx, ty - 16, 13 + hash(i) * 7, shade(scene.hill, -44));
    circ(ctx, tx - 5, ty - 22, 6, shade(scene.hill, -16));
    line(ctx, tx, ty, tx, ty - 8, '#6f4518', 4);
  }
  // Tiny wildflowers sprinkled over the near hill.
  const bloomCols = ['#ff8fab', '#ffd60a', '#ffffff', scene.accent];
  for (let i = 0; i < 30; i++) {
    const fx = 16 + hash(i + 4400) * 568;
    const fy = 384 + hash(i + 4500) * 26;
    circ(ctx, fx, fy, 3.2, bloomCols[i % bloomCols.length]);
    circ(ctx, fx, fy, 1.4, '#fff7d6');
  }
  drawSunAndClouds(ctx, scene, flags, t);
  drawSceneExtras(ctx, scene, t);
  drawGlassArches(ctx, scene, flags);
  drawFloor(ctx, scene, flags);
  drawShelf(ctx, scene);
  drawBunting(ctx, flags, t);
  drawVines(ctx, scene, flags, t);
}

// ----------------------------------------------------------------- objects
// Every painter receives (ctx, obj, t, index). obj.s scales a ~90px motif.

const PAINTERS = {
  plant(ctx, ob, t, i) {
    const sway = Math.sin(t * 1.4 + i) * 0.05;
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI / 2 + (k - 3) * 0.42 + sway;
      leaf(ctx, 0, -34, a, 62 - Math.abs(k - 3) * 7, k % 2 ? ob.c : shade(ob.c, 34));
    }
    pot(ctx, 0, 0, 56, 42, '#c96f4a', ob.pat);
  },
  fern(ctx, ob, t, i) {
    const sway = Math.sin(t * 1.2 + i * 1.3) * 0.04;
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI / 2 + (k - 4) * 0.36 + sway;
      const len = 84 - Math.abs(k - 4) * 9;
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.quadraticCurveTo(Math.cos(a) * len * 0.6, -30 + Math.sin(a) * len * 0.7, Math.cos(a) * len, -30 + Math.sin(a) * len + 16);
      ctx.strokeStyle = k % 2 ? ob.c : shade(ob.c, 40);
      ctx.lineWidth = 6;
      ctx.stroke();
      for (let j = 1; j <= 4; j++) {
        const u = j / 4;
        leaf(ctx, Math.cos(a) * len * u, -30 + Math.sin(a) * len * u + u * u * 14, a + 0.8, 15, shade(ob.c, 22));
      }
    }
    pot(ctx, 0, 0, 52, 38, '#8a5a33', ob.pat);
  },
  flowerpot(ctx, ob, t, i) {
    for (let k = 0; k < ob.n; k++) {
      const a = -Math.PI / 2 + (k - (ob.n - 1) / 2) * 0.5 + Math.sin(t * 1.6 + i + k) * 0.05;
      const fx = Math.cos(a) * 46;
      const fy = -40 + Math.sin(a) * 46;
      line(ctx, 0, -36, fx, fy, '#2d6a4f', 4);
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        circ(ctx, fx + Math.cos(pa) * 10, fy + Math.sin(pa) * 10, 9, ob.c);
      }
      circ(ctx, fx, fy, 7, '#ffd60a');
    }
    pot(ctx, 0, 0, 58, 44, shade(ob.c, -46), ob.pat);
  },
  sunflower(ctx, ob, t, i) {
    const lean = Math.sin(t * 1.1 + i) * 4;
    line(ctx, 0, -36, lean, -118, '#2d6a4f', 7);
    leaf(ctx, 0, -70, 2.7, 34, '#40916c');
    leaf(ctx, 2, -92, 0.45, 30, '#52b788');
    for (let p = 0; p < 12; p++) {
      const pa = (p / 12) * Math.PI * 2 + t * 0.1;
      ell(ctx, lean + Math.cos(pa) * 27, -128 + Math.sin(pa) * 27, 15, 8, ob.c, pa);
    }
    circ(ctx, lean, -128, 21, '#7c4a03');
    for (let k = 0; k < 9; k++) circ(ctx, lean + (hash(k + i) - 0.5) * 26, -128 + (hash(k + 40 + i) - 0.5) * 26, 2.6, '#5b3602');
    pot(ctx, 0, 0, 56, 42, '#b5651d', ob.pat);
  },
  orangetree(ctx, ob, t, i) {
    line(ctx, 0, -38, 0, -92, '#6f4518', 11);
    circ(ctx, 0, -118, 46, '#2d6a4f');
    circ(ctx, -34, -96, 32, '#40916c');
    circ(ctx, 34, -96, 32, '#40916c');
    circ(ctx, 0, -140, 34, '#52b788');
    const spots = [[-30, -126], [18, -146], [36, -104], [-8, -104], [-42, -94], [8, -122], [28, -132]];
    for (let k = 0; k < Math.min(ob.n, spots.length); k++) {
      circ(ctx, spots[k][0], spots[k][1], 10, ob.c);
      circ(ctx, spots[k][0] - 3, spots[k][1] - 3, 3.5, shade(ob.c, 70));
    }
    pot(ctx, 0, 0, 62, 46, '#a0522d', ob.pat);
  },
  bird(ctx, ob, t, i) {
    const bob = Math.sin(t * 3 + i * 2) * 3;
    ctx.translate(0, -26 + bob);
    ell(ctx, 0, 0, 27, 20, ob.c, -0.25);
    circ(ctx, 20, -14, 14, shade(ob.c, 18));
    ell(ctx, -4, 2, 17, 11, shade(ob.c, -34), -0.5);
    ctx.beginPath();
    ctx.moveTo(-22, -2);
    ctx.lineTo(-44, -14);
    ctx.lineTo(-40, 4);
    ctx.lineTo(-46, 12);
    ctx.closePath();
    ctx.fillStyle = shade(ob.c, -52);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(32, -16);
    ctx.lineTo(47, -11);
    ctx.lineTo(32, -6);
    ctx.closePath();
    ctx.fillStyle = '#ff9f1c';
    ctx.fill();
    circ(ctx, 24, -17, 3.4, '#1f2937');
    ell(ctx, 6, 9, 15, 9, 'rgba(255,255,255,0.75)', -0.2);
    line(ctx, -2, 18, -2, 28, '#7c4a03', 3.5);
    line(ctx, 10, 17, 10, 28, '#7c4a03', 3.5);
  },
  butterfly(ctx, ob, t, i) {
    const flap = 0.45 + Math.abs(Math.sin(t * 7 + i * 1.7)) * 0.55;
    ctx.translate(0, -30 + Math.sin(t * 2.2 + i) * 6);
    for (const dir of [-1, 1]) {
      ell(ctx, dir * 22 * flap, -12, 24 * flap, 16, ob.c, dir * -0.55);
      ell(ctx, dir * 18 * flap, 12, 19 * flap, 13, shade(ob.c, 42), dir * 0.5);
      circ(ctx, dir * 26 * flap, -14, 6, 'rgba(255,255,255,0.85)');
      circ(ctx, dir * 15 * flap, 12, 4.5, 'rgba(255,255,255,0.7)');
    }
    ell(ctx, 0, 0, 6, 22, '#374151');
    circ(ctx, 0, -24, 7, '#374151');
    line(ctx, 0, -28, -13, -42, '#374151', 2.5);
    line(ctx, 0, -28, 13, -42, '#374151', 2.5);
    circ(ctx, -14, -43, 3.5, ob.c);
    circ(ctx, 14, -43, 3.5, ob.c);
  },
  bee(ctx, ob, t, i) {
    ctx.translate(Math.sin(t * 2.6 + i) * 8, -34 + Math.cos(t * 3.4 + i) * 6);
    const flap = Math.sin(t * 26 + i) * 0.5;
    ell(ctx, -8, -16, 15, 8, 'rgba(255,255,255,0.8)', -0.6 + flap * 0.3);
    ell(ctx, 10, -16, 15, 8, 'rgba(255,255,255,0.8)', 0.6 - flap * 0.3);
    ell(ctx, 0, 0, 24, 17, ob.c);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 17, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#374151';
    ctx.fillRect(-14, -18, 9, 36);
    ctx.fillRect(2, -18, 9, 36);
    ctx.restore();
    circ(ctx, 15, -4, 3.2, '#1f2937');
    ctx.beginPath();
    ctx.moveTo(-23, 0);
    ctx.lineTo(-34, 3);
    ctx.lineTo(-23, 7);
    ctx.closePath();
    ctx.fillStyle = '#374151';
    ctx.fill();
  },
  clock(ctx, ob) {
    ctx.translate(0, -52);
    circ(ctx, 0, 0, 44, ob.c);
    circ(ctx, 0, 0, 37, '#fffaf0');
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      circ(ctx, Math.cos(a) * 30, Math.sin(a) * 30, k % 3 === 0 ? 3.6 : 2.2, shade(ob.c, -20));
    }
    const hourA = ((ob.n % 12) / 12) * Math.PI * 2 - Math.PI / 2;
    line(ctx, 0, 0, Math.cos(hourA) * 20, Math.sin(hourA) * 20, '#1f2937', 6);
    line(ctx, 0, 0, Math.cos(hourA + 2.2) * 28, Math.sin(hourA + 2.2) * 28, '#1f2937', 4);
    circ(ctx, 0, 0, 5, '#e63946');
    line(ctx, 0, -44, 0, -62, shade(ob.c, -30), 4);
    circ(ctx, 0, -66, 6, '#ffd60a');
  },
  gear(ctx, ob, t, i) {
    ctx.translate(0, -40);
    ctx.rotate(t * 0.35 * (i % 2 ? -1 : 1));
    ctx.fillStyle = ob.c;
    for (let k = 0; k < ob.n; k++) {
      ctx.save();
      ctx.rotate((k / ob.n) * Math.PI * 2);
      rr(ctx, -8, -52, 16, 20, 4, ob.c);
      ctx.restore();
    }
    circ(ctx, 0, 0, 40, ob.c);
    circ(ctx, 0, 0, 27, shade(ob.c, 46));
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      circ(ctx, Math.cos(a) * 17, Math.sin(a) * 17, 6, shade(ob.c, -36));
    }
    circ(ctx, 0, 0, 9, '#fff7e0');
  },
  teapot(ctx, ob) {
    ell(ctx, 0, -26, 36, 27, ob.c);
    ell(ctx, -10, -36, 16, 10, 'rgba(255,255,255,0.4)', -0.4);
    ctx.beginPath();
    ctx.moveTo(30, -34);
    ctx.quadraticCurveTo(56, -44, 58, -58);
    ctx.lineTo(44, -60);
    ctx.quadraticCurveTo(38, -46, 26, -42);
    ctx.closePath();
    ctx.fillStyle = shade(ob.c, -24);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-36, -30, 17, Math.PI * 0.5, Math.PI * 1.55);
    ctx.strokeStyle = shade(ob.c, -34);
    ctx.lineWidth = 8;
    ctx.stroke();
    ell(ctx, 0, -52, 17, 7, shade(ob.c, -30));
    circ(ctx, 0, -60, 7, '#ffd60a');
    ell(ctx, 0, -2, 30, 6, shade(ob.c, -44));
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(54, -66);
    ctx.quadraticCurveTo(48, -80, 56, -92);
    ctx.stroke();
  },
  wateringcan(ctx, ob) {
    rr(ctx, -30, -52, 58, 48, 10, ob.c);
    ctx.beginPath();
    ctx.moveTo(26, -40);
    ctx.lineTo(58, -64);
    ctx.lineTo(66, -52);
    ctx.lineTo(30, -24);
    ctx.closePath();
    ctx.fillStyle = shade(ob.c, -26);
    ctx.fill();
    ell(ctx, 63, -58, 10, 7, shade(ob.c, -48), -0.7);
    ctx.beginPath();
    ctx.arc(-32, -30, 18, Math.PI * 0.45, Math.PI * 1.6);
    ctx.strokeStyle = shade(ob.c, -36);
    ctx.lineWidth = 8;
    ctx.stroke();
    ell(ctx, -2, -52, 18, 6, shade(ob.c, -40));
    circ(ctx, -12, -30, 6, 'rgba(255,255,255,0.55)');
    for (let k = 0; k < 4; k++) circ(ctx, 74 + k * 4, -44 + k * 9, 3, 'rgba(80,170,255,0.85)');
  },
  bookstack(ctx, ob) {
    const cols = [ob.c, '#f59e0b', '#0ea5e9', '#16a34a', '#e63946'];
    for (let k = 0; k < ob.n; k++) {
      const w = 62 - k * 5;
      const y = -16 - k * 17;
      const tilt = (k % 2 ? 3 : -3);
      rr(ctx, -w / 2 + tilt, y - 8, w, 16, 3, cols[k % cols.length]);
      rr(ctx, -w / 2 + tilt + 5, y - 5, w - 10, 4, 2, 'rgba(255,255,255,0.75)');
    }
    circ(ctx, 16, -18 - ob.n * 17, 8, '#ffd60a');
  },
  bookshelf(ctx, ob) {
    rr(ctx, -44, -104, 88, 104, 5, ob.c);
    rr(ctx, -37, -97, 74, 90, 3, shade(ob.c, -42));
    const cols = ['#e63946', '#ffb703', '#06d6a0', '#4cc9f0', '#f72585', '#ff8500', '#9d4edd'];
    for (let shelf = 0; shelf < 2; shelf++) {
      const baseY = -52 + shelf * 46;
      for (let k = 0; k < ob.n; k++) {
        const h = 32 + hash(k * 3 + shelf) * 9;
        rr(ctx, -34 + k * 12, baseY - h, 9, h, 2, cols[(k + shelf * 3) % cols.length]);
      }
      rr(ctx, -37, baseY, 74, 5, 2, shade(ob.c, 30));
    }
  },
  globe(ctx, ob) {
    ctx.translate(0, -58);
    circ(ctx, 0, 0, 38, '#aee3ff');
    ell(ctx, -14, -12, 17, 12, ob.c, 0.5);
    ell(ctx, 16, 8, 15, 11, shade(ob.c, -18), -0.4);
    ell(ctx, 4, -26, 11, 7, shade(ob.c, 26), 0.2);
    ell(ctx, -4, 24, 12, 7, ob.c, 0.9);
    ctx.beginPath();
    ctx.arc(0, 0, 43, Math.PI * 0.15, Math.PI * 1.05);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 6;
    ctx.stroke();
    line(ctx, 0, 38, 0, 52, '#92400e', 8);
    ell(ctx, 0, 56, 26, 7, '#92400e');
  },
  ladder(ctx, ob) {
    ctx.rotate(0.1);
    line(ctx, -20, 0, -14, -168, ob.c, 9);
    line(ctx, 22, 0, 28, -168, ob.c, 9);
    for (let k = 0; k < 6; k++) {
      const y = -24 - k * 26;
      line(ctx, -19 + k * 1.1, y, 23 + k * 1.1, y, shade(ob.c, -30), 7);
    }
  },
  mushroom(ctx, ob) {
    rr(ctx, -13, -38, 26, 38, 9, '#fff3e0');
    ctx.beginPath();
    ctx.arc(0, -36, 40, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = ob.c;
    ctx.fill();
    if (ob.pat === 2) {
      for (const [dx, dy, r] of [[-20, -52, 7], [4, -66, 8], [22, -50, 6], [-2, -46, 5]]) {
        circ(ctx, dx, dy, r, 'rgba(255,255,255,0.92)');
      }
    } else if (ob.pat === 1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, -36, 40, Math.PI, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let k = -2; k <= 2; k++) ctx.fillRect(k * 17 - 4, -78, 8, 44);
      ctx.restore();
    }
    circ(ctx, -6, -20, 3, '#374151');
    circ(ctx, 7, -20, 3, '#374151');
    ctx.beginPath();
    ctx.arc(0, -15, 6, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    leaf(ctx, -26, -2, 2.8, 24, '#52b788');
    leaf(ctx, 26, -2, 0.35, 24, '#40916c');
  },
  snail(ctx, ob, t, i) {
    const crawl = Math.sin(t * 1.3 + i) * 3;
    ctx.translate(crawl, 0);
    ell(ctx, 4, -12, 38, 13, '#a7e8a0');
    ell(ctx, 38, -24, 13, 17, '#8fe388');
    line(ctx, 34, -38, 28, -56, '#57a773', 4);
    line(ctx, 44, -38, 48, -57, '#57a773', 4);
    circ(ctx, 27, -58, 5, '#1f2937');
    circ(ctx, 49, -59, 5, '#1f2937');
    circ(ctx, -12, -34, 27, ob.c);
    circ(ctx, -12, -34, 19, shade(ob.c, 42));
    circ(ctx, -12, -34, 12, shade(ob.c, -24));
    circ(ctx, -12, -34, 6, shade(ob.c, 60));
    circ(ctx, 42, -22, 2.8, '#1f2937');
  },
  cat(ctx, ob, t, i) {
    const tail = Math.sin(t * 2.4 + i) * 8;
    ctx.beginPath();
    ctx.moveTo(-30, -14);
    ctx.quadraticCurveTo(-58, -22, -52 + tail, -52);
    ctx.strokeStyle = shade(ob.c, -18);
    ctx.lineWidth = 11;
    ctx.stroke();
    ell(ctx, 0, -24, 34, 25, ob.c);
    circ(ctx, 30, -46, 21, ob.c);
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(30 + dir * 15 - 7, -60);
      ctx.lineTo(30 + dir * 15, -80);
      ctx.lineTo(30 + dir * 15 + 9, -60);
      ctx.closePath();
      ctx.fillStyle = ob.c;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(30 + dir * 15 - 3, -62);
      ctx.lineTo(30 + dir * 15, -73);
      ctx.lineTo(30 + dir * 15 + 5, -62);
      ctx.closePath();
      ctx.fillStyle = '#ffb3c6';
      ctx.fill();
    }
    circ(ctx, 24, -48, 3.4, '#1f2937');
    circ(ctx, 38, -48, 3.4, '#1f2937');
    circ(ctx, 31, -41, 3, '#ff5d8f');
    line(ctx, 12, -40, -2, -43, 'rgba(60,60,60,0.6)', 2);
    line(ctx, 48, -40, 62, -43, 'rgba(60,60,60,0.6)', 2);
    ell(ctx, -16, -4, 13, 7, shade(ob.c, -16));
    ell(ctx, 18, -4, 13, 7, shade(ob.c, -16));
    if (ob.c !== '#ffffff') {
      ctx.strokeStyle = shade(ob.c, -52);
      ctx.lineWidth = 5;
      for (const dx of [-16, -2, 12]) {
        ctx.beginPath();
        ctx.arc(dx, -34, 12, Math.PI * 1.15, Math.PI * 1.7);
        ctx.stroke();
      }
    }
  },
  frog(ctx, ob, t, i) {
    const hop = Math.max(0, Math.sin(t * 2 + i * 2.4)) * 5;
    ctx.translate(0, -hop);
    ell(ctx, 0, -20, 32, 23, ob.c);
    ell(ctx, 0, -12, 20, 14, '#eaffea');
    for (const dir of [-1, 1]) {
      circ(ctx, dir * 17, -42, 11, ob.c);
      circ(ctx, dir * 17, -43, 7.5, '#ffffff');
      circ(ctx, dir * 17, -43, 3.8, '#1f2937');
      ell(ctx, dir * 32, -6, 15, 8, shade(ob.c, -24), dir * 0.4);
    }
    ctx.beginPath();
    ctx.arc(0, -26, 15, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    circ(ctx, -22, -24, 6, 'rgba(255,150,170,0.8)');
    circ(ctx, 22, -24, 6, 'rgba(255,150,170,0.8)');
  },
  fishbowl(ctx, ob, t, i) {
    circ(ctx, 0, -44, 42, 'rgba(170,225,255,0.55)');
    ctx.beginPath();
    ctx.arc(0, -44, 42, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(90,160,210,0.9)';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -44, 38, Math.PI * 0.12, Math.PI * 0.88);
    ctx.lineTo(-38, -44);
    ctx.closePath();
    ctx.fillStyle = 'rgba(80,180,250,0.45)';
    ctx.fill();
    const swim = Math.sin(t * 2.2 + i) * 10;
    for (let k = 0; k < Math.max(1, ob.n); k++) {
      const fx = (k === 0 ? swim - 6 : -swim + 14);
      const fy = -40 + (k === 0 ? 8 : -12);
      const dir = k === 0 ? 1 : -1;
      ell(ctx, fx, fy, 15, 9, k === 0 ? '#ff8500' : '#ffd60a');
      ctx.beginPath();
      ctx.moveTo(fx - dir * 13, fy);
      ctx.lineTo(fx - dir * 25, fy - 9);
      ctx.lineTo(fx - dir * 25, fy + 9);
      ctx.closePath();
      ctx.fillStyle = k === 0 ? '#e36414' : '#f4b400';
      ctx.fill();
      circ(ctx, fx + dir * 8, fy - 2, 2.6, '#1f2937');
    }
    ell(ctx, 0, -4, 30, 7, '#8a5a33');
    for (let k = 0; k < 5; k++) circ(ctx, -18 + k * 9, -14 - hash(k + i) * 8, 3.4, 'rgba(255,255,255,0.8)');
    leaf(ctx, -24, -10, -1.2, 30, '#2a9d5c');
    leaf(ctx, 26, -10, -1.9, 26, '#40916c');
  },
  armchair(ctx, ob) {
    rr(ctx, -40, -96, 80, 78, 18, ob.c);
    rr(ctx, -30, -86, 60, 58, 14, shade(ob.c, 30));
    if (ob.pat === 1) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-40, -96, 80, 78, 18);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (let k = -2; k <= 2; k++) ctx.fillRect(k * 19 - 4, -98, 8, 84);
      ctx.restore();
    } else if (ob.pat === 2) {
      for (const [dx, dy] of [[-22, -74], [2, -84], [24, -70], [-12, -50], [16, -44], [-28, -36]]) {
        circ(ctx, dx, dy, 7, 'rgba(255,255,255,0.75)');
      }
    }
    rr(ctx, -48, -58, 20, 52, 10, shade(ob.c, -26));
    rr(ctx, 28, -58, 20, 52, 10, shade(ob.c, -26));
    rr(ctx, -34, -34, 68, 26, 10, shade(ob.c, 52));
    line(ctx, -30, -8, -30, 0, '#5b3a1a', 7);
    line(ctx, 30, -8, 30, 0, '#5b3a1a', 7);
    circ(ctx, 0, -62, 6, '#ffd60a');
  },
  umbrella(ctx, ob, t, i) {
    ctx.rotate(Math.sin(t * 1.3 + i) * 0.04);
    line(ctx, 0, 0, 0, -86, '#6f4518', 6);
    ctx.beginPath();
    ctx.arc(0, -84, 52, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = ob.c;
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -84, 52, Math.PI, Math.PI * 2);
    ctx.clip();
    if (ob.pat === 1) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let k = -2; k <= 2; k++) ctx.fillRect(k * 22 - 6, -140, 12, 60);
    } else if (ob.pat === 2) {
      for (const [dx, dy] of [[-34, -104], [-12, -122], [14, -120], [36, -102], [0, -98], [-24, -90], [26, -88]]) {
        circ(ctx, dx, dy, 7, 'rgba(255,255,255,0.9)');
      }
    }
    ctx.restore();
    for (let k = 0; k <= 4; k++) {
      const x = -52 + k * 26;
      circ(ctx, x, -84, 5, shade(ob.c, -34));
    }
    line(ctx, 0, -136, 0, -148, '#6f4518', 5);
    circ(ctx, 0, -150, 5, '#ffd60a');
    ctx.beginPath();
    ctx.arc(8, -2, 9, 0, Math.PI);
    ctx.strokeStyle = '#6f4518';
    ctx.lineWidth = 5;
    ctx.stroke();
  },
  telescope(ctx, ob) {
    ctx.save();
    ctx.translate(0, -78);
    ctx.rotate(-0.62);
    rr(ctx, -14, -16, 96, 30, 12, ob.c);
    rr(ctx, 62, -19, 26, 36, 8, shade(ob.c, -36));
    rr(ctx, -30, -10, 20, 18, 6, '#b45309');
    circ(ctx, 88, -1, 11, '#aee3ff');
    ctx.restore();
    line(ctx, 0, -70, -30, 0, '#6f4518', 8);
    line(ctx, 0, -70, 32, 0, '#6f4518', 8);
    line(ctx, 0, -70, 2, 0, '#8a5a33', 8);
    circ(ctx, 0, -70, 10, '#b45309');
  },
  hangingplant(ctx, ob, t, i) {
    const sway = Math.sin(t * 1.2 + i * 1.9) * 5;
    line(ctx, 0, -96, sway - 22, -18, '#8a5a33', 3);
    line(ctx, 0, -96, sway + 22, -18, '#8a5a33', 3);
    line(ctx, 0, -96, sway, -14, '#8a5a33', 3);
    ctx.save();
    ctx.translate(sway, 0);
    for (let k = 0; k < 8; k++) {
      const a = -Math.PI / 2 + (k - 3.5) * 0.5;
      leaf(ctx, 0, -16, a, 44 - Math.abs(k - 3.5) * 4, k % 2 ? ob.c : shade(ob.c, 38));
    }
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 20, -8);
      ctx.quadraticCurveTo(dir * 34, 22, dir * 26, 46);
      ctx.strokeStyle = shade(ob.c, -16);
      ctx.lineWidth = 4;
      ctx.stroke();
      leaf(ctx, dir * 28, 30, dir > 0 ? 0.6 : 2.5, 18, shade(ob.c, 24));
      leaf(ctx, dir * 26, 48, dir > 0 ? 0.9 : 2.2, 15, ob.c);
    }
    pot(ctx, 0, 2, 52, 34, '#c96f4a', ob.pat);
    ctx.restore();
  },
  grapes(ctx, ob) {
    line(ctx, 0, -70, 0, -38, '#6f4518', 5);
    leaf(ctx, 0, -52, 0.4, 34, '#40916c');
    leaf(ctx, 0, -52, 2.7, 30, '#2d6a4f');
    const rows = [[0], [-13, 13], [-20, 0, 20], [-13, 13], [0]];
    let placed = 0;
    for (let r = 0; r < rows.length && placed < ob.n; r++) {
      for (const dx of rows[r]) {
        if (placed >= ob.n) break;
        circ(ctx, dx, -30 + r * 19, 12, placed % 2 ? ob.c : shade(ob.c, 36));
        circ(ctx, dx - 4, -34 + r * 19, 3.6, 'rgba(255,255,255,0.65)');
        placed++;
      }
    }
  },
  key(ctx, ob, t, i) {
    ctx.translate(0, -34 + Math.sin(t * 2 + i) * 4);
    ctx.rotate(0.7 + Math.sin(t * 1.6 + i) * 0.08);
    ctx.beginPath();
    ctx.arc(-24, 0, 17, 0, Math.PI * 2);
    ctx.strokeStyle = ob.c;
    ctx.lineWidth = 9;
    ctx.stroke();
    line(ctx, -8, 0, 40, 0, ob.c, 9);
    line(ctx, 26, 0, 26, 16, ob.c, 8);
    line(ctx, 40, 0, 40, 20, ob.c, 8);
    circ(ctx, -24, 0, 5, shade(ob.c, -40));
  },
  cactus(ctx, ob, t, i) {
    const sway = Math.sin(t * 1.2 + i) * 2;
    rr(ctx, -17 + sway, -128, 34, 96, 17, ob.c);
    rr(ctx, -46 + sway, -96, 20, 52, 10, shade(ob.c, -14));
    rr(ctx, -46 + sway, -58, 32, 18, 9, shade(ob.c, -14));
    rr(ctx, 27 + sway, -108, 20, 60, 10, shade(ob.c, 16));
    rr(ctx, 14 + sway, -66, 32, 18, 9, shade(ob.c, 16));
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 3;
    for (const dx of [-8, 2, 11]) line(ctx, dx + sway, -120, dx + sway, -42, 'rgba(255,255,255,0.45)', 3);
    for (let k = 0; k < 8; k++) circ(ctx, sway + (hash(k + i) - 0.5) * 26, -116 + hash(k + 30 + i) * 70, 2.2, '#fff7d6');
    const blooms = [[sway, -136], [-36 + sway, -102], [37 + sway, -114]];
    for (let k = 0; k < Math.min(ob.n, blooms.length); k++) {
      const [fx, fy] = blooms[k];
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        circ(ctx, fx + Math.cos(pa) * 8, fy + Math.sin(pa) * 8, 7, '#ff5d8f');
      }
      circ(ctx, fx, fy, 5, '#ffd60a');
    }
    pot(ctx, 0, 0, 58, 40, '#c96f4a', ob.pat);
  },
  lantern(ctx, ob, t, i) {
    const sway = Math.sin(t * 1.8 + i * 1.6) * 4;
    const glow = ctx.createRadialGradient(sway, -56, 6, sway, -56, 78);
    glow.addColorStop(0, 'rgba(255,214,90,0.65)');
    glow.addColorStop(1, 'rgba(255,214,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sway - 82, -138, 164, 164);
    line(ctx, 0, -132, sway, -104, '#5b3a1a', 4);
    rr(ctx, sway - 20, -108, 40, 12, 5, '#5b3a1a');
    ctx.beginPath();
    ctx.ellipse(sway, -56, 34, 44, 0, 0, Math.PI * 2);
    ctx.fillStyle = ob.c;
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(sway, -56, 34, 44, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(120,60,10,0.55)';
    ctx.lineWidth = 3.5;
    for (const dx of [-22, -11, 0, 11, 22]) {
      ctx.beginPath();
      ctx.ellipse(sway + dx * 0.4, -56, Math.abs(dx) + 6, 44, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ell(ctx, sway, -56, 15, 30, 'rgba(255,255,230,0.85)');
    ctx.restore();
    rr(ctx, sway - 17, -16, 34, 10, 4, '#5b3a1a');
    line(ctx, sway, -6, sway + Math.sin(t * 3 + i) * 5, 16, '#e63946', 5);
    circ(ctx, sway + Math.sin(t * 3 + i) * 5, 19, 5, '#ffd60a');
  },
  pumpkin(ctx, ob) {
    ell(ctx, 0, -34, 46, 36, ob.c);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -34, 46, 36, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = shade(ob.c, -44);
    ctx.lineWidth = 4;
    for (const dx of [-30, -15, 0, 15, 30]) {
      ctx.beginPath();
      ctx.ellipse(dx * 0.5, -34, Math.abs(dx) + 8, 38, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (ob.pat === 1) {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      for (let k = -2; k <= 2; k++) ctx.fillRect(k * 19 - 4, -74, 8, 80);
    } else if (ob.pat === 2) {
      for (const [dx, dy] of [[-26, -50], [0, -62], [26, -48], [-14, -24], [16, -22]]) {
        circ(ctx, dx, dy, 6.5, 'rgba(255,255,255,0.85)');
      }
    }
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(-6, -66);
    ctx.quadraticCurveTo(0, -86, 14, -88);
    ctx.quadraticCurveTo(8, -72, 8, -64);
    ctx.closePath();
    ctx.fillStyle = '#2d6a4f';
    ctx.fill();
    leaf(ctx, 12, -80, 0.3, 26, '#40916c');
    circ(ctx, -15, -38, 4, '#5b3602');
    circ(ctx, 15, -38, 4, '#5b3602');
    ctx.beginPath();
    ctx.arc(0, -28, 13, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = '#5b3602';
    ctx.lineWidth = 4;
    ctx.stroke();
    circ(ctx, -28, -26, 6, 'rgba(255,150,120,0.8)');
    circ(ctx, 28, -26, 6, 'rgba(255,150,120,0.8)');
  },
  snowman(ctx, ob, t, i) {
    const bob = Math.sin(t * 2 + i) * 2;
    circ(ctx, 0, -28, 38, '#ffffff');
    circ(ctx, 0, -84 + bob, 27, '#ffffff');
    ell(ctx, -12, -92 + bob, 12, 8, 'rgba(190,220,250,0.8)', -0.4);
    rr(ctx, -30, -118 + bob, 60, 11, 5, '#374151');
    rr(ctx, -20, -152 + bob, 40, 36, 6, '#374151');
    rr(ctx, -20, -126 + bob, 40, 10, 4, ob.c);
    circ(ctx, -9, -90 + bob, 3.6, '#1f2937');
    circ(ctx, 9, -90 + bob, 3.6, '#1f2937');
    ctx.beginPath();
    ctx.moveTo(0, -84 + bob);
    ctx.lineTo(26, -79 + bob);
    ctx.lineTo(0, -76 + bob);
    ctx.closePath();
    ctx.fillStyle = '#f97316';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -80 + bob, 13, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 3;
    ctx.stroke();
    circ(ctx, -18, -78 + bob, 6, 'rgba(255,150,170,0.85)');
    circ(ctx, 18, -78 + bob, 6, 'rgba(255,150,170,0.85)');
    rr(ctx, -26, -66 + bob, 52, 15, 7, ob.c);
    rr(ctx, 12, -56 + bob, 15, 34, 6, shade(ob.c, -26));
    line(ctx, -34, -52, -62, -78, '#7c4a21', 6);
    line(ctx, 34, -52, 62, -84, '#7c4a21', 6);
    circ(ctx, 0, -38, 5, '#374151');
    circ(ctx, 0, -20, 5, '#374151');
  },
  coral(ctx, ob, t, i) {
    const sway = Math.sin(t * 1.5 + i * 1.8) * 3;
    const branches = [[0, -118, 15], [-32, -88, 12], [32, -94, 12], [-16, -70, 10], [18, -66, 10], [0, -84, 11]];
    for (let k = 0; k < Math.min(ob.n + 1, branches.length); k++) {
      const [dx, topY, w] = branches[k];
      ctx.beginPath();
      ctx.moveTo(dx - w / 2, -8);
      ctx.quadraticCurveTo(dx + sway, topY * 0.6, dx + sway, topY);
      ctx.quadraticCurveTo(dx + w / 2 + sway, topY * 0.6, dx + w / 2, -8);
      ctx.closePath();
      ctx.fillStyle = k % 2 ? shade(ob.c, 34) : ob.c;
      ctx.fill();
      circ(ctx, dx + sway, topY, w * 0.62, shade(ob.c, 62));
      circ(ctx, dx + sway - 3, topY - 3, 3, 'rgba(255,255,255,0.85)');
    }
    ell(ctx, 0, -6, 44, 13, '#f2d5a0');
    for (let k = 0; k < 5; k++) circ(ctx, -30 + k * 15, -10 - hash(k + i) * 6, 4.5, k % 2 ? '#ff8fab' : '#ffd60a');
  },
  jar(ctx, ob, t, i) {
    const glow = ctx.createRadialGradient(0, -46, 6, 0, -46, 74);
    glow.addColorStop(0, 'rgba(255,240,150,0.6)');
    glow.addColorStop(1, 'rgba(255,240,150,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-78, -124, 156, 156);
    rr(ctx, -34, -92, 68, 88, 16, 'rgba(200,240,255,0.4)');
    ctx.beginPath();
    ctx.roundRect(-34, -92, 68, 88, 16);
    ctx.strokeStyle = 'rgba(120,190,230,0.95)';
    ctx.lineWidth = 4;
    ctx.stroke();
    rr(ctx, -38, -104, 76, 15, 6, '#b45309');
    for (let k = 0; k < ob.n; k++) {
      const fx = Math.sin(t * 2.4 + i * 2 + k * 2.2) * 20;
      const fy = -70 + (k % 3) * 24 + Math.cos(t * 3 + k * 1.7) * 7;
      circ(ctx, fx, fy, 10, 'rgba(255,228,94,0.45)');
      circ(ctx, fx, fy, 5, ob.c);
      ell(ctx, fx - 6, fy - 6, 7, 4, 'rgba(255,255,255,0.85)', -0.6);
      ell(ctx, fx + 6, fy - 6, 7, 4, 'rgba(255,255,255,0.85)', 0.6);
    }
    line(ctx, -24, -84, -24, -20, 'rgba(255,255,255,0.7)', 5);
  },
  pine(ctx, ob, t, i) {
    line(ctx, 0, 0, 0, -34, '#6f4518', 12);
    const tiers = [[58, -30], [46, -72], [34, -110], [21, -144]];
    tiers.forEach(([w, y], k) => {
      ctx.beginPath();
      ctx.moveTo(-w, y);
      ctx.quadraticCurveTo(0, y - 58, w, y);
      ctx.quadraticCurveTo(0, y + 14, -w, y);
      ctx.closePath();
      ctx.fillStyle = k % 2 ? shade(ob.c, 30) : ob.c;
      ctx.fill();
      ell(ctx, -w * 0.4, y - 18, w * 0.42, 8, 'rgba(255,255,255,0.85)', -0.25);
    });
    const spots = [[-30, -52], [24, -66], [-16, -94], [18, -108], [0, -132], [-34, -36], [34, -42]];
    const cols = ['#e63946', '#ffd60a', '#4cc9f0', '#ff8fab'];
    for (let k = 0; k < Math.min(ob.n, spots.length); k++) {
      circ(ctx, spots[k][0], spots[k][1], 7, cols[k % cols.length]);
      circ(ctx, spots[k][0] - 2, spots[k][1] - 2, 2.4, 'rgba(255,255,255,0.9)');
    }
    const tw = 0.7 + 0.3 * Math.sin(t * 4 + i);
    ctx.save();
    ctx.translate(0, -168);
    ctx.scale(tw, tw);
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5;
      const r = k % 2 ? 7 : 16;
      if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffd60a';
    ctx.fill();
    ctx.restore();
  },
  seahorse(ctx, ob, t, i) {
    const bob = Math.sin(t * 2.2 + i * 2) * 6;
    ctx.translate(0, -52 + bob);
    ctx.beginPath();
    ctx.moveTo(6, -38);
    ctx.quadraticCurveTo(34, -30, 30, -4);
    ctx.quadraticCurveTo(27, 22, 2, 34);
    ctx.quadraticCurveTo(-26, 46, -30, 24);
    ctx.quadraticCurveTo(-32, 8, -14, 10);
    ctx.quadraticCurveTo(-2, 12, -4, 0);
    ctx.quadraticCurveTo(-6, -18, 6, -38);
    ctx.closePath();
    ctx.fillStyle = ob.c;
    ctx.fill();
    ell(ctx, 12, 2, 15, 24, shade(ob.c, 44), 0.25);
    ctx.strokeStyle = shade(ob.c, -40);
    ctx.lineWidth = 3.5;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.arc(6, -22 + k * 17, 19 - k * 2, -0.4, 1.5);
      ctx.stroke();
    }
    for (let k = 0; k < 5; k++) {
      const a = -1.9 + k * 0.55;
      leaf(ctx, -8 + Math.cos(a) * 16, -8 + Math.sin(a) * 30, a + 2.6, 20, shade(ob.c, -30));
    }
    ell(ctx, -16, -6, 16, 9, 'rgba(255,255,255,0.65)', -0.7);
    circ(ctx, 14, -34, 12, shade(ob.c, 22));
    rr(ctx, 22, -38, 24, 9, 4, shade(ob.c, -18));
    circ(ctx, 16, -37, 3.6, '#1f2937');
    circ(ctx, 8, -48, 5, shade(ob.c, -30));
    circ(ctx, 20, -46, 4, shade(ob.c, -30));
  },
  crystal(ctx, ob, t, i) {
    const glow = ctx.createRadialGradient(0, -62, 6, 0, -62, 92);
    glow.addColorStop(0, 'rgba(190,240,255,0.55)');
    glow.addColorStop(1, 'rgba(190,240,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-96, -158, 192, 192);
    const shards = [[0, -138, 24], [-38, -96, 17], [38, -104, 18], [-18, -72, 13], [20, -66, 12], [0, -88, 15]];
    for (let k = 0; k < Math.min(ob.n + 1, shards.length); k++) {
      const [dx, topY, w] = shards[k];
      const lean = Math.sin(t * 1.6 + i + k) * 2;
      // Left facet bright, right facet deep, white edge light between.
      ctx.beginPath();
      ctx.moveTo(dx - w, -6);
      ctx.lineTo(dx + lean, topY);
      ctx.lineTo(dx + lean, -6);
      ctx.closePath();
      ctx.fillStyle = shade(ob.c, 52);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(dx + lean, topY);
      ctx.lineTo(dx + w, -6);
      ctx.lineTo(dx + lean, -6);
      ctx.closePath();
      ctx.fillStyle = shade(ob.c, -34);
      ctx.fill();
      line(ctx, dx + lean, topY + 4, dx + lean, -10, 'rgba(255,255,255,0.85)', 3);
      circ(ctx, dx + lean, topY + 12, 3.4, 'rgba(255,255,255,0.95)');
    }
    ell(ctx, 0, -5, 50, 13, '#5b4a8a');
    ell(ctx, 0, -8, 38, 9, '#7b6ab0');
    for (let k = 0; k < 6; k++) circ(ctx, -36 + k * 15, -10 - hash(k + i) * 5, 3.6, k % 2 ? '#c77dff' : '#4cc9f0');
  },
  candy(ctx, ob, t, i) {
    const sway = Math.sin(t * 1.5 + i * 1.8) * 0.05;
    ctx.save();
    ctx.rotate(sway);
    line(ctx, 0, -6, 0, -84, '#ffffff', 11);
    line(ctx, 0, -6, 0, -84, 'rgba(201,24,74,0.35)', 4);
    // Swirled lollipop head: ob.n candy rings, so count diffs read clearly.
    circ(ctx, 0, -116, 44, ob.c);
    const ringCols = ['#ffffff', shade(ob.c, 58), '#ffd60a', shade(ob.c, -30), '#ffffff'];
    for (let k = 0; k < Math.min(ob.n + 1, 5); k++) {
      ctx.beginPath();
      ctx.arc(0, -116, 44 - k * 9, t * 0.7 + k * 1.4, t * 0.7 + k * 1.4 + Math.PI * 1.45);
      ctx.strokeStyle = ringCols[k % ringCols.length];
      ctx.lineWidth = 7.5;
      ctx.stroke();
    }
    circ(ctx, 0, -116, 8, '#ffffff');
    ell(ctx, -16, -134, 15, 8, 'rgba(255,255,255,0.65)', -0.6);
    ctx.restore();
    // Wrapped sweets scattered at the base.
    for (const [dx, dc] of [[-38, '#ffb703'], [38, '#06d6a0']]) {
      circ(ctx, dx, -14, 11, dc);
      ctx.beginPath();
      ctx.moveTo(dx - 10, -14);
      ctx.lineTo(dx - 24, -22);
      ctx.lineTo(dx - 22, -6);
      ctx.closePath();
      ctx.fillStyle = shade(dc, 40);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(dx + 10, -14);
      ctx.lineTo(dx + 24, -22);
      ctx.lineTo(dx + 22, -6);
      ctx.closePath();
      ctx.fillStyle = shade(dc, 40);
      ctx.fill();
    }
    pot(ctx, 0, 0, 54, 36, '#ff8fab', ob.pat);
  },
  birdcage(ctx, ob, t, i) {
    line(ctx, 0, -150, 0, -128, '#6f4518', 4);
    circ(ctx, 0, -154, 7, ob.c);
    ctx.beginPath();
    ctx.arc(0, -84, 44, Math.PI, Math.PI * 2);
    ctx.strokeStyle = ob.c;
    ctx.lineWidth = 6;
    ctx.stroke();
    for (let k = -3; k <= 3; k++) {
      const x = k * 13;
      const topY = -84 - Math.sqrt(Math.max(0, 44 * 44 - x * x));
      line(ctx, x, topY, x, -18, ob.c, 4);
    }
    line(ctx, -44, -84, 44, -84, ob.c, 5);
    rr(ctx, -48, -20, 96, 14, 6, shade(ob.c, -26));
    line(ctx, -30, -46, 30, -46, '#8a5a33', 6);
    if (ob.n > 0) {
      ctx.save();
      ctx.translate(2, -44);
      ctx.scale(0.72, 0.72);
      PAINTERS.bird(ctx, { c: '#ff5d8f' }, t, i);
      ctx.restore();
    }
    circ(ctx, 30, -30, 8, '#ffd60a');
  },
};

// Paint one full panel into ctx, which must already be translated to the
// panel's top-left corner. Objects are depth-sorted by base y.
export function drawPanel(ctx, scene, objects, flags, t) {
  drawBackdrop(ctx, scene, flags, t);
  const order = objects.map((ob, i) => [ob, i]).sort((a, b) => a[0].y - b[0].y);
  for (const [ob, i] of order) {
    if (ob.sh) {
      ell(ctx, ob.x + 5, ob.y + 5, 44 * ob.s, 10 * ob.s, 'rgba(70,50,20,0.20)');
      ell(ctx, ob.x, ob.y + 3, 32 * ob.s, 7.5 * ob.s, 'rgba(50,35,15,0.28)');
    }
    ctx.save();
    ctx.translate(ob.x, ob.y);
    ctx.scale((ob.flip ? -1 : 1) * ob.s, ob.s);
    PAINTERS[ob.t](ctx, ob, t, i);
    ctx.restore();
  }
  drawForeground(ctx, scene, t);
  // Inner frame so each twin reads as a framed picture.
  ctx.strokeStyle = scene.frame;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, PANEL_W - 6, PANEL_H - 6);
}
