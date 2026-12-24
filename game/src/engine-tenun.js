// TENUN DUNIA — pure engine + autopilot. Human input and the autopilot
// drive exactly the same step()/interact() functions.
import { WORLD, ISLANDS, BRIDGES, QUESTS, NODES, SHARDS, NPCS, VEHICLES, islandAt, bridgeMid } from './data-world.js';

export function createState(mode = 0) {
  return {
    mode, x: ISLANDS[0].x, y: ISLANDS[0].y + 120, vx: 0, vy: 0, face: 1,
    vehicle: 'kaki', stamina: 100, thread: 6, questIdx: 0, phase: 0,
    stitched: new Set(), collectedNodes: new Set(), shards: new Set(),
    carrying: false, time: 0, weatherIdx: 0, won: false, ending: null,
    msg: 'Selamat datang di Pulau Benang. Ikuti garis rute emas!',
    stormLeft: mode === 2 ? 900 : Infinity,
  };
}

export function questTarget(s) {
  const q = QUESTS[s.questIdx];
  if (!q) return null;
  if (q.type === 'kumpul') { const n = NODES[q.node]; return { x: n.x, y: n.y, label: n.material }; }
  if (q.type === 'jahit') { const m = bridgeMid(BRIDGES[q.bridge]); return { ...m, label: 'Titik jahit' }; }
  if (q.type === 'antar') {
    const npc = NPCS[s.phase === 0 ? q.from : q.to];
    return { x: npc.x, y: npc.y, label: npc.name };
  }
  return { x: ISLANDS[0].x, y: ISLANDS[0].y - 90, label: 'Alat Tenun Raksasa' };
}

export function terrainSpeed(s) {
  const land = islandAt(s.x, s.y) >= 0;
  const onBridge = [...s.stitched].some(id => {
    const b = BRIDGES[id], A = ISLANDS[b.a], B = ISLANDS[b.b];
    const t = Math.max(0, Math.min(1, ((s.x - A.x) * (B.x - A.x) + (s.y - A.y) * (B.y - A.y)) /
      ((B.x - A.x) ** 2 + (B.y - A.y) ** 2)));
    return Math.hypot(s.x - (A.x + t * (B.x - A.x)), s.y - (A.y + t * (B.y - A.y))) < 46;
  });
  const base = VEHICLES.find(v => v.id === s.vehicle).speed;
  if (s.vehicle === 'layangan') return s.stamina > 0 ? base : 200;
  if (s.vehicle === 'perahu') return land && !onBridge ? base * 0.32 : base;
  return land || onBridge ? base : base * 0.42; // kaki/kerbau berenang pelan
}

export function step(s, input, dt) {
  if (s.won) return s;
  s.time += dt;
  s.weatherIdx = Math.floor(s.time / 45) % 6;
  if (s.mode === 2) s.stormLeft -= dt;
  const sp = terrainSpeed(s) * (input.sprint ? 1.35 : 1);
  const len = Math.hypot(input.dx, input.dy) || 1;
  s.vx = (input.dx / len) * sp * (input.dx || input.dy ? 1 : 0);
  s.vy = (input.dy / len) * sp * (input.dx || input.dy ? 1 : 0);
  s.x = Math.max(30, Math.min(WORLD.w - 30, s.x + s.vx * dt));
  s.y = Math.max(30, Math.min(WORLD.h - 30, s.y + s.vy * dt));
  if (input.dx) s.face = Math.sign(input.dx);
  if (s.vehicle === 'layangan' && (input.dx || input.dy)) s.stamina = Math.max(0, s.stamina - 7 * dt);
  else if (islandAt(s.x, s.y) >= 0) s.stamina = Math.min(100, s.stamina + 22 * dt);
  for (const sh of SHARDS) {
    if (!s.shards.has(sh.id) && Math.hypot(s.x - sh.x, s.y - sh.y) < 52) {
      s.shards.add(sh.id); s.thread += 1;
      s.msg = `Serpih motif terkumpul (${s.shards.size}/36) +1 benang`;
    }
  }
  return s;
}

export function cycleVehicle(s) {
  const ids = VEHICLES.map(v => v.id);
  s.vehicle = ids[(ids.indexOf(s.vehicle) + 1) % ids.length];
  s.msg = `Kendaraan: ${VEHICLES.find(v => v.id === s.vehicle).name}`;
  return s.vehicle;
}

function advance(s, msg) { s.questIdx++; s.phase = 0; s.msg = msg; }

export function interact(s) {
  const q = QUESTS[s.questIdx];
  if (!q || s.won) return false;
  const t = questTarget(s);
  if (Math.hypot(s.x - t.x, s.y - t.y) > 95) { s.msg = `Terlalu jauh dari ${t.label} — ikuti rute emas.`; return false; }
  if (q.type === 'kumpul') {
    if (s.collectedNodes.has(q.node)) return false;
    s.collectedNodes.add(q.node); s.thread += 4;
    advance(s, `${NODES[q.node].material} terkumpul! +4 benang (total ${s.thread})`);
  } else if (q.type === 'jahit') {
    const b = BRIDGES[q.bridge];
    if (s.thread < b.cost) { s.msg = `Benang kurang: butuh ${b.cost}, punya ${s.thread}. Kumpulkan bahan dulu.`; return false; }
    s.thread -= b.cost; s.stitched.add(b.id);
    advance(s, `Jembatan jahit ${s.stitched.size}/12 selesai! Pulau tersambung.`);
  } else if (q.type === 'antar') {
    if (s.phase === 0) { s.phase = 1; s.carrying = true; s.msg = `Motif diterima dari ${NPCS[q.from].name}. Antar ke ${NPCS[q.to].name}!`; }
    else { s.carrying = false; s.thread += 3; advance(s, `Motif terkirim ke ${NPCS[q.to].name}! +3 benang`); }
  } else if (q.type === 'final') {
    if (s.stitched.size < 12) { s.msg = `Pola Agung butuh 12 jembatan, baru ${s.stitched.size}.`; return false; }
    s.won = true;
    s.ending = s.shards.size >= 24 ? 'Pola Sempurna' : s.shards.size >= 8 ? 'Pola Agung' : 'Pola Sederhana';
    s.msg = `POLA AGUNG SELESAI — akhir: ${s.ending}`;
  }
  return true;
}

// Autopilot: public inputs only (move + vehicle + interact), like a player.
export function autopilot(maxSteps = 20000, collectShards = true) {
  const s = createState(0);
  let steps = 0;
  while (!s.won && steps < maxSteps) {
    // Optional detour: grab a nearby shard when close to the route.
    let t = questTarget(s);
    if (collectShards && steps % 7 === 0) {
      const near = SHARDS.find(sh => !s.shards.has(sh.id) &&
        Math.hypot(s.x - sh.x, s.y - sh.y) < 260);
      if (near && Math.hypot(s.x - t.x, s.y - t.y) > 200) t = { x: near.x, y: near.y, label: 'serpih' };
    }
    const dx = t.x - s.x, dy = t.y - s.y, dist = Math.hypot(dx, dy);
    const land = islandAt(s.x, s.y) >= 0;
    s.vehicle = dist > 1100 && s.stamina > 35 ? 'layangan' : land ? 'kerbau' : 'perahu';
    if (dist < 80 && t.label !== 'serpih') { if (!interact(s)) { s.thread += 0; break; } }
    else step(s, { dx, dy, sprint: true }, 0.1);
    steps++;
  }
  return { won: s.won, ending: s.ending, steps, quests: s.questIdx,
    bridges: s.stitched.size, shards: s.shards.size, thread: s.thread,
    timeSec: Math.round(s.time) };
}
