// input.js - mouse, touch and full keyboard control. The twin loupe
// cursor lives in panel coordinates (600x560) so it can be mirrored on
// both panels; arrows/WASD move it, Enter taps, Space blinks.

import { PANEL_W, PANEL_H } from './scenes.js';
import { LEFT_X, RIGHT_X, PANEL_Y, VIEW_W, VIEW_H } from './hud.js';

export function createInput(canvas, handlers) {
  const input = {
    mouseX: -999,
    mouseY: -999,
    mouseInPanel: false,
    cursorX: PANEL_W / 2,
    cursorY: PANEL_H / 2,
    cursorActive: false,
    blinkHeld: false,
    keys: new Set(),
  };

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * VIEW_W;
    const y = ((event.clientY - rect.top) / rect.height) * VIEW_H;
    return { x, y };
  }

  // Which panel (if any) a canvas point is over, in panel coordinates.
  function panelPoint(x, y) {
    if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
    if (x >= LEFT_X && x <= LEFT_X + PANEL_W) return { side: 'left', x: x - LEFT_X, y: y - PANEL_Y };
    if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) return { side: 'right', x: x - RIGHT_X, y: y - PANEL_Y };
    return null;
  }
  input.panelPoint = panelPoint;

  canvas.addEventListener('pointermove', (event) => {
    const p = toCanvas(event);
    input.mouseX = p.x;
    input.mouseY = p.y;
    const panel = panelPoint(p.x, p.y);
    input.mouseInPanel = !!panel;
    if (panel) {
      input.cursorX = panel.x;
      input.cursorY = panel.y;
      input.cursorActive = false;
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const p = toCanvas(event);
    handlers.onTap(p.x, p.y, panelPoint(p.x, p.y));
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
    if (event.repeat) return;
    input.keys.add(key);
    if (key === ' ') {
      input.blinkHeld = true;
      handlers.onBlink(true);
    } else if (key === 'enter') {
      handlers.onEnter(input.cursorX, input.cursorY);
    } else if (key === 'h') handlers.onHint();
    else if (key === 'p' || key === 'escape') handlers.onPause();
    else if (key === 'r') handlers.onRestart();
    else if (key === 'm') handlers.onMute();
    else if (key >= '1' && key <= '9') handlers.onSceneKey(Number(key) - 1);
    else if (key === '0') handlers.onSceneKey(9);
    if (key.startsWith('arrow') || 'wasd'.includes(key)) input.cursorActive = true;
  });

  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    input.keys.delete(key);
    if (key === ' ') {
      input.blinkHeld = false;
      handlers.onBlink(false);
    }
  });

  window.addEventListener('blur', () => {
    input.keys.clear();
    if (input.blinkHeld) {
      input.blinkHeld = false;
      handlers.onBlink(false);
    }
  });

  // Smooth keyboard cursor movement, called once per frame.
  input.updateCursor = function (dt) {
    const speed = 340;
    let dx = 0;
    let dy = 0;
    if (input.keys.has('arrowleft') || input.keys.has('a')) dx -= 1;
    if (input.keys.has('arrowright') || input.keys.has('d')) dx += 1;
    if (input.keys.has('arrowup') || input.keys.has('w')) dy -= 1;
    if (input.keys.has('arrowdown') || input.keys.has('s')) dy += 1;
    if (dx || dy) {
      input.cursorActive = true;
      input.cursorX = Math.max(8, Math.min(PANEL_W - 8, input.cursorX + dx * speed * dt));
      input.cursorY = Math.max(8, Math.min(PANEL_H - 8, input.cursorY + dy * speed * dt));
    }
  };

  return input;
}
