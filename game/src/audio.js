// audio.js - every sound is synthesised with WebAudio oscillators.
// No audio files, no network. The context is created on first user input
// so browsers never block it, and M toggles mute.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

// One shaped note: frequency glide, attack/decay envelope, optional type.
function tone(freq, dur, type, gain, slideTo, delay) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain || 0.16, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A find chime that climbs the pentatonic ladder with the combo chain,
// so a long streak literally sounds higher.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
export function playFind(combo) {
  const base = LADDER[Math.min(combo, LADDER.length - 1)];
  tone(base, 0.34, 'sine', 0.2);
  tone(base * 1.5, 0.4, 'triangle', 0.14, null, 0.05);
  tone(base * 2, 0.3, 'sine', 0.08, null, 0.1);
}

export function playWrong() {
  tone(150, 0.28, 'sawtooth', 0.1, 82);
  tone(75, 0.3, 'sine', 0.18, 55);
}

export function playHint() {
  for (let i = 0; i < 4; i++) tone(1568 + i * 220, 0.32, 'sine', 0.07, null, i * 0.07);
}

export function playBlink(on) {
  tone(on ? 880 : 587, 0.09, 'triangle', 0.06);
}

export function playTick() {
  tone(1175, 0.06, 'square', 0.035);
}

export function playSceneClear() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
    tone(f, 0.5, 'triangle', 0.16, null, i * 0.11);
    tone(f * 2, 0.36, 'sine', 0.06, null, i * 0.11);
  });
}

export function playGameOver(won) {
  const notes = won ? [659.25, 783.99, 1046.5, 1318.51, 1568] : [392, 349.23, 293.66, 220];
  notes.forEach((f, i) => tone(f, 0.62, 'triangle', 0.16, null, i * 0.16));
}
