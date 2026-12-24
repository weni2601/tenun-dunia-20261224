// TENUN DUNIA — input, loop, screenshot presets (?shot=cover|play|atlas|win)
import { createState, step, interact, cycleVehicle, autopilot } from './engine-tenun.js';
import { drawWorld, drawHUD, drawCover, drawAtlas, drawWin } from './render-world.js';
import { sfx, toggleMute } from './audio-synth.js';
import { ISLANDS } from './data-world.js';

const canvas = document.getElementById('g');
const c = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let s = createState(0);
let screen = 'cover'; // cover | play | atlas | win
const keys = new Set();
let lastStepSfx = 0;

function stage(name) {
  s = createState(0);
  if (name === 'cover') {
    // Mid-campaign world behind the cover: 7 bridges already stitched.
    s.stitched = new Set([0, 1, 2, 3, 4, 5, 6]);
    s.questIdx = 20; s.thread = 18; s.shards = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    s.x = ISLANDS[3].x - 520; s.y = ISLANDS[3].y + 180; s.vehicle = 'perahu';
    screen = 'cover';
  } else if (name === 'play') {
    s.stitched = new Set([0]);
    s.questIdx = 4; s.thread = 12; s.shards = new Set([0, 1, 2, 3, 4]);
    s.x = (ISLANDS[2].x + ISLANDS[3].x) / 2 - 260; s.y = (ISLANDS[2].y + ISLANDS[3].y) / 2 + 60; s.vehicle = 'perahu';
    s.msg = 'Berlayar ke titik jahit ★ lalu tekan E untuk menjahit jembatan!';
    screen = 'play';
  } else if (name === 'atlas') {
    s.stitched = new Set([0, 1, 2, 3, 4, 5, 6, 7]);
    s.questIdx = 24; s.thread = 21; s.shards = new Set(Array.from({ length: 17 }, (_, i) => i));
    s.x = ISLANDS[0].x; s.y = ISLANDS[0].y + 140;
    screen = 'atlas';
  } else if (name === 'win') {
    const r = autopilot(20000, true);
    s.stitched = new Set(Array.from({ length: 12 }, (_, i) => i));
    s.questIdx = 35; s.won = true; s.ending = r.ending;
    s.shards = new Set(Array.from({ length: r.shards }, (_, i) => i));
    s.thread = r.thread; s.time = r.timeSec;
    s.x = ISLANDS[0].x; s.y = ISLANDS[0].y + 60;
    screen = 'win';
  }
}
if (shot) stage(shot);

addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === 'enter') {
    if (screen === 'cover' || screen === 'win') { s = createState(0); screen = 'play'; }
  } else if (k === 'p' && screen !== 'cover') screen = screen === 'atlas' ? 'play' : 'atlas';
  else if (k === 'f' && screen === 'play') { cycleVehicle(s); sfx.vehicle(); }
  else if (k === 'n') toggleMute();
  else if ((k === 'e' || k === ' ') && screen === 'play') {
    const before = s.questIdx;
    if (interact(s)) {
      if (s.won) { screen = 'win'; sfx.win(); }
      else if (s.questIdx > before) sfx.stitch();
      else sfx.deliver();
    }
  }
  keys.add(k);
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('click', () => {
  if (screen === 'cover' || screen === 'win') { s = createState(0); screen = 'play'; }
});

let prev = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
  const t = now / 1000;
  if (screen === 'play' && !shot) {
    const input = {
      dx: (keys.has('d') || keys.has('arrowright') ? 1 : 0)
        - (keys.has('a') || keys.has('arrowleft') ? 1 : 0),
      dy: (keys.has('s') || keys.has('arrowdown') ? 1 : 0)
        - (keys.has('w') || keys.has('arrowup') ? 1 : 0),
      sprint: keys.has('shift'),
    };
    const shardsBefore = s.shards.size;
    step(s, input, dt);
    if (s.shards.size > shardsBefore) sfx.collect();
    if ((input.dx || input.dy) && now - lastStepSfx > 340) { sfx.step(); lastStepSfx = now; }
    if (s.won) screen = 'win';
  }
  if (screen === 'cover') drawCover(c, s, shot ? 3.2 : t);
  else if (screen === 'atlas') drawAtlas(c, s, shot ? 3.2 : t);
  else if (screen === 'win') drawWin(c, s, shot ? 3.2 : t);
  else {
    drawWorld(c, s, { camX: s.x, camY: s.y, zoom: 0.78, t: shot ? 3.2 : t });
    drawHUD(c, s);
  }
  if (!shot) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
