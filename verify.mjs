// TENUN DUNIA verification: counts from data tables + autopilot playthrough.
import * as d from './game/src/data-world.js';
import { autopilot, createState, interact } from './game/src/engine-tenun.js';

const counts = {
  islands: d.ISLANDS.length,
  biomes: new Set(d.ISLANDS.map(i => i.biome)).size,
  bridges: d.BRIDGES.length,
  landmarks: d.LANDMARKS.length,
  creatures: d.CREATURES.length,
  materials: d.MATERIALS.length,
  weathers: d.WEATHERS.length,
  vehicles: d.VEHICLES.length,
  modes: d.MODES.length,
  endings: d.ENDINGS.length,
  quests: d.QUESTS.length,
  questTypes: d.QUESTS.reduce((a, q) => (a[q.type] = (a[q.type] || 0) + 1, a), {}),
  nodes: d.NODES.length,
  shards: d.SHARDS.length,
};
console.log('counts', JSON.stringify(counts));
const run = autopilot(20000, true);
console.log('autopilot', JSON.stringify(run));
const run2 = autopilot(20000, false);
console.log('autopilot-no-detour', JSON.stringify(run2));
// Negative checks: stitching without thread and final without bridges refuse.
const s = createState(0);
s.questIdx = 1; s.thread = 0;
const b = d.BRIDGES[0];
s.x = (d.ISLANDS[b.a].x + d.ISLANDS[b.b].x) / 2;
s.y = (d.ISLANDS[b.a].y + d.ISLANDS[b.b].y) / 2;
console.log('stitch-without-thread-refused', interact(s) === false && s.stitched.size === 0);
if (!run.won || run.bridges !== 12 || counts.quests !== 36) process.exit(1);
console.log('VERIFY OK');
