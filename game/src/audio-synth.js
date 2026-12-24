// Tiny WebAudio synth: gamelan-ish plucks, stitch pops, win arpeggio. M = mute.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur = 0.18, type = 'sine', gain = 0.12, when = 0) {
  if (muted) return;
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, a.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + when + dur);
    o.connect(g).connect(a.destination);
    o.start(a.currentTime + when); o.stop(a.currentTime + when + dur);
  } catch { /* audio is optional */ }
}
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659];
export const sfx = {
  step: () => tone(SCALE[Math.floor(Math.random() * 4)], 0.07, 'triangle', 0.03),
  collect: () => { tone(659, 0.14); tone(880, 0.18, 'sine', 0.12, 0.08); },
  stitch: () => { tone(196, 0.25, 'triangle', 0.16); tone(392, 0.3, 'sine', 0.14, 0.1); tone(587, 0.35, 'sine', 0.12, 0.2); },
  deliver: () => { tone(523, 0.15); tone(659, 0.2, 'sine', 0.12, 0.1); },
  vehicle: () => tone(330, 0.12, 'square', 0.05),
  win: () => SCALE.forEach((f, i) => tone(f, 0.4, 'sine', 0.14, i * 0.13)),
};
