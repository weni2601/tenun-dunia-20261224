// TENUN DUNIA — canvas renderer: woven-pattern islands, stitch bridges,
// route line, minimap/atlas, cover and win screens. All real game renders.
import { WORLD, ISLANDS, BRIDGES, LANDMARKS, CREATURES, NODES, SHARDS, NPCS, QUESTS, WEATHERS, VEHICLES } from './data-world.js';
import { questTarget } from './engine-tenun.js';

const W = 1280, H = 720;
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function panel(c, x, y, w, h, fill = 'rgba(12,26,38,.88)') {
  rr(c, x, y, w, h, 14); c.fillStyle = fill; c.fill();
  c.strokeStyle = 'rgba(255,209,102,.65)'; c.lineWidth = 2; c.stroke();
}
function text(c, s, x, y, size = 20, color = '#fff', align = 'left', weight = 700) {
  c.font = `${weight} ${size}px system-ui, sans-serif`; c.fillStyle = color;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}

export function drawWorld(c, s, view) {
  const { camX, camY, zoom, t } = view;
  const ds = 0.42 + zoom * 0.72; // decoration scale
  const sx = x => (x - camX) * zoom + W / 2, sy = y => (y - camY) * zoom + H / 2;
  // sea
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0b5e7a'); g.addColorStop(0.55, '#0a7d8c'); g.addColorStop(1, '#083f63');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(255,255,255,.20)'; c.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const wx = ((i * 173 + t * 22) % (W + 120)) - 60, wy = (i * 97) % H;
    c.beginPath(); c.arc(wx, wy, 16 + (i % 4) * 5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  }
  // unstitched rifts (glowing tear) + stitched bridges (white dashes = jahitan)
  for (const b of BRIDGES) {
    const A = ISLANDS[b.a], B = ISLANDS[b.b], done = s.stitched.has(b.id);
    c.save();
    c.strokeStyle = done ? '#fff7e0' : 'rgba(255,92,92,.85)';
    c.lineWidth = done ? 13 * zoom + 3 : 5; c.lineCap = 'round';
    c.setLineDash(done ? [26, 18] : [4, 14]); c.lineDashOffset = done ? 0 : -t * 30;
    c.beginPath(); c.moveTo(sx(A.x), sy(A.y)); c.lineTo(sx(B.x), sy(B.y)); c.stroke();
    if (done) { // gold thread over the stitches
      c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.setLineDash([]);
      c.beginPath(); c.moveTo(sx(A.x), sy(A.y)); c.lineTo(sx(B.x), sy(B.y)); c.stroke();
    }
    c.restore();
  }
  // islands with woven stripes
  for (const isl of ISLANDS) {
    const x = sx(isl.x), y = sy(isl.y), rx = isl.r * zoom, ry = isl.r * 0.78 * zoom;
    if (x + rx < -80 || x - rx > W + 80 || y + ry < -80 || y - ry > H + 80) continue;
    c.fillStyle = '#f2d38a'; c.beginPath(); c.ellipse(x, y + 8, rx, ry, 0, 0, 7); c.fill();
    c.fillStyle = `hsl(${isl.hue} 52% 42%)`; c.beginPath(); c.ellipse(x, y, rx * 0.92, ry * 0.92, 0, 0, 7); c.fill();
    c.save(); c.beginPath(); c.ellipse(x, y, rx * 0.92, ry * 0.92, 0, 0, 7); c.clip();
    for (let i = -6; i < 7; i++) { // tenun stripes
      c.fillStyle = `hsla(${(isl.hue + i * 26) % 360} 70% 55% / .34)`;
      c.fillRect(x - rx, y + i * ry * 0.16, rx * 2, ry * 0.075);
    }
    // trees / rocks deterministic
    for (let i = 0; i < 26; i++) {
      const a = i * 2.399 + isl.x, d = ((i * 37) % 80) / 100;
      const tx = x + Math.cos(a) * rx * 0.8 * d, ty = y + Math.sin(a) * ry * 0.8 * d;
      c.fillStyle = '#5b3a1e'; c.fillRect(tx - 2, ty, 4, 9 * zoom + 3);
      c.fillStyle = `hsl(${isl.hue} 60% ${30 + (i % 3) * 8}%)`;
      c.beginPath(); c.arc(tx, ty - 6, (11 + (i % 4) * 3) * zoom + 3, 0, 7); c.fill();
    }
    c.restore();
    // houses
    for (let i = 0; i < 5; i++) {
      const hx = x + Math.cos(i * 1.7 + isl.y) * rx * 0.42, hy = y + Math.sin(i * 1.7 + isl.y) * ry * 0.4;
      c.fillStyle = '#fff3d6'; c.fillRect(hx - 13 * ds, hy - 8 * ds, 26 * ds, 18 * ds);
      c.fillStyle = `hsl(${(isl.hue + 180) % 360} 65% 42%)`;
      c.beginPath(); c.moveTo(hx - 17 * ds, hy - 8 * ds); c.lineTo(hx, hy - 24 * ds); c.lineTo(hx + 17 * ds, hy - 8 * ds); c.fill();
    }
    if (zoom > 0.34) {
      text(c, isl.name, x, y - ry - 16, Math.min(24, 15 + zoom * 14), '#ffffff', 'center', 800);
      text(c, isl.biome, x, y - ry + 8, 14, '#ffe9a8', 'center', 600);
    }
  }
  // landmarks
  for (const lm of LANDMARKS) {
    const x = sx(lm.x), y = sy(lm.y);
    if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
    c.fillStyle = '#7c4a21'; c.fillRect(x - 4 * ds, y - 26 * ds, 8 * ds, 28 * ds);
    c.fillStyle = '#ffd166'; c.beginPath(); c.arc(x, y - 32 * ds, 9 * ds, 0, 7); c.fill();
    c.fillStyle = '#c0392b'; c.beginPath();
    c.moveTo(x, y - 44 * ds); c.lineTo(x + 20 * ds, y - 36 * ds); c.lineTo(x, y - 28 * ds); c.fill();
    if (zoom > 0.55) text(c, lm.name, x, y + 14, 13, '#fff', 'center', 600);
  }
  // resource nodes + shards
  for (const n of NODES) {
    if (s.collectedNodes.has(n.id)) continue;
    const x = sx(n.x), y = sy(n.y); if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
    c.fillStyle = '#ff5d8f'; c.beginPath(); c.arc(x, y, (10 + Math.sin(t * 4 + n.id) * 2) * ds, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill();
  }
  for (const sh of SHARDS) {
    if (s.shards.has(sh.id)) continue;
    const x = sx(sh.x), y = sy(sh.y); if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
    c.save(); c.translate(x, y); c.rotate(t * 2 + sh.id);
    c.fillStyle = '#ffe45e'; c.fillRect(-7, -7, 14, 14); c.restore();
  }
  // creatures wander
  for (const cr of CREATURES) {
    const isl = ISLANDS[cr.island];
    const x = sx(isl.x + Math.cos(t * 0.35 + cr.hue) * isl.r * 0.5);
    const y = sy(isl.y + Math.sin(t * 0.5 + cr.hue) * isl.r * 0.34);
    if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
    c.fillStyle = `hsl(${cr.hue} 75% 62%)`;
    c.beginPath(); c.ellipse(x, y, 13 * ds, 9 * ds, 0, 0, 7); c.fill();
    c.beginPath(); c.arc(x + 12 * ds, y - 6 * ds, 7 * ds, 0, 7); c.fill();
    c.fillStyle = '#222'; c.beginPath(); c.arc(x + 14, y - 8, 2, 0, 7); c.fill();
  }
  // NPCs
  for (const npc of NPCS) {
    const x = sx(npc.x), y = sy(npc.y);
    if (x < -50 || x > W + 50 || y < -50 || y > H + 50) continue;
    drawPerson(c, x, y, 0.85 * ds + 0.18, (npc.island * 53) % 360);
    if (zoom > 0.5) text(c, npc.name, x, y - 44, 14, '#fff', 'center', 700);
  }
  // giant loom at centre
  const lx = sx(ISLANDS[0].x), ly = sy(ISLANDS[0].y - 90);
  const ls = 0.45 + zoom * 0.8;
  c.strokeStyle = '#6b3f16'; c.lineWidth = 9 * ls;
  c.strokeRect(lx - 62 * ls, ly - 62 * ls, 124 * ls, 104 * ls);
  for (let i = 0; i < 8; i++) {
    c.fillStyle = `hsl(${i * 45} 80% 58%)`;
    c.fillRect(lx + (-56 + i * 14) * ls, ly - 56 * ls, 10 * ls, 92 * ls);
  }
  if (zoom > 0.45) text(c, 'ALAT TENUN RAKSASA', lx, ly + 62, 15, '#fff', 'center', 800);
  // route to target
  const target = questTarget(s);
  if (target && !s.won) {
    c.save(); c.strokeStyle = '#ffd166'; c.lineWidth = 4; c.setLineDash([14, 12]);
    c.lineDashOffset = -t * 46;
    c.beginPath(); c.moveTo(sx(s.x), sy(s.y)); c.lineTo(sx(target.x), sy(target.y)); c.stroke();
    c.restore();
    const tx = sx(target.x), ty = sy(target.y);
    c.fillStyle = '#ffd166'; c.beginPath(); c.arc(tx, ty, 13 + Math.sin(t * 5) * 3, 0, 7); c.fill();
    text(c, '★', tx, ty + 1, 18, '#7a4a00', 'center', 900);
    text(c, target.label, tx, ty - 30, 16, '#fff', 'center', 800);
  }
  drawPlayer(c, s, sx(s.x), sy(s.y), t, zoom);
}

function drawPerson(c, x, y, scale, hue) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 20, 15, 5, 0, 0, 7); c.fill();
  c.fillStyle = `hsl(${hue} 65% 45%)`; rr(c, -11, -4, 22, 24, 7); c.fill();
  c.fillStyle = '#f4c99b'; c.beginPath(); c.arc(0, -14, 10, 0, 7); c.fill();
  c.fillStyle = `hsl(${hue} 70% 32%)`; c.beginPath(); c.arc(0, -18, 11, Math.PI, 0); c.fill();
  c.restore();
}

function drawPlayer(c, s, x, y, t, zoom = 1) {
  const bob = Math.sin(t * 8) * 2;
  if (s.vehicle === 'perahu') {
    c.fillStyle = '#8a5426'; c.beginPath();
    c.moveTo(x - 44, y + 16); c.lineTo(x + 44, y + 16); c.lineTo(x + 28, y + 34); c.lineTo(x - 28, y + 34); c.fill();
    c.strokeStyle = '#5b3a1e'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x, y + 14); c.lineTo(x, y - 58); c.stroke();
    c.fillStyle = '#fff7e0'; c.beginPath();
    c.moveTo(x, y - 58); c.lineTo(x + 38 * s.face, y + 8); c.lineTo(x, y + 8); c.fill();
    c.fillStyle = '#e63946'; c.beginPath();
    c.moveTo(x, y - 58); c.lineTo(x + 26 * s.face, y - 50); c.lineTo(x, y - 42); c.fill();
  }
  if (s.vehicle === 'layangan') {
    c.fillStyle = '#e63946'; c.beginPath();
    c.moveTo(x - 62, y - 34 + bob); c.lineTo(x, y - 58 + bob); c.lineTo(x + 62, y - 34 + bob);
    c.lineTo(x, y - 14 + bob); c.fill();
    c.fillStyle = '#ffd166'; c.beginPath();
    c.moveTo(x - 30, y - 30 + bob); c.lineTo(x, y - 46 + bob); c.lineTo(x + 30, y - 30 + bob);
    c.lineTo(x, y - 18 + bob); c.fill();
  }
  if (s.vehicle === 'kerbau') {
    c.fillStyle = '#6d5a4e'; c.beginPath(); c.ellipse(x, y + 14, 34, 17, 0, 0, 7); c.fill();
    c.beginPath(); c.arc(x + 34 * s.face, y + 4, 13, 0, 7); c.fill();
    c.strokeStyle = '#e8dcc3'; c.lineWidth = 5;
    c.beginPath(); c.arc(x + 34 * s.face, y - 6, 15, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
  }
  // heroine: beige hijab, blue hoodie (visible character, per brief)
  c.save(); c.translate(x, y + bob * 0.4); c.scale(s.face, 1);
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 24, 16, 5, 0, 0, 7); c.fill();
  c.fillStyle = '#274b8f'; rr(c, -6, 8, 10, 16, 4); c.fill(); rr(c, 4, 8, 10, 16, 4); c.fill();
  c.fillStyle = '#2f6fd0'; rr(c, -13, -12, 26, 26, 8); c.fill();
  c.fillStyle = '#ffd166'; c.fillRect(-13, 8, 26, 4);
  c.fillStyle = '#ead9b8'; c.beginPath(); c.arc(0, -22, 15, 0, 7); c.fill(); // hijab
  c.fillStyle = '#f4c99b'; c.beginPath(); c.arc(2, -21, 10, 0, 7); c.fill();
  c.fillStyle = '#ead9b8'; c.beginPath(); c.arc(-2, -27, 12, Math.PI * 0.95, Math.PI * 1.95); c.fill();
  c.fillStyle = '#222'; c.beginPath(); c.arc(6, -22, 1.8, 0, 7); c.fill();
  // giant needle in hand
  c.strokeStyle = '#dfe6ee'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(14, -2); c.lineTo(38, -26); c.stroke();
  c.strokeStyle = '#ffd166'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(38, -26); c.quadraticCurveTo(52, -8, 34, 8); c.stroke();
  c.restore();
  if (zoom > 0.42) text(c, 'SARI PENENUN', x, y - 52, 14, '#fff', 'center', 800);
}

export function drawHUD(c, s) {
  panel(c, 16, 14, 760, 54);
  const done = s.won ? 36 : s.questIdx;
  text(c, `🧵 Benang ${s.thread}   ★ Misi ${done}/36   🌉 Jahitan ${s.stitched.size}/12   ◆ Serpih ${s.shards.size}/36`, 34, 42, 21, '#fff');
  panel(c, 792, 14, 300, 54);
  text(c, `${VEHICLES.find(v => v.id === s.vehicle).name} · ${WEATHERS[s.weatherIdx]}`, 810, 42, 19, '#ffe9a8');
  // quest panel
  panel(c, 16, H - 104, 880, 88);
  const q = QUESTS[s.questIdx];
  text(c, s.won ? `🏆 ${s.ending} — dunia terjahit jadi satu pola!` : `TUGAS: ${q ? q.title : ''}`, 34, H - 76, 22, '#ffd166');
  text(c, s.msg, 34, H - 44, 18, '#eaf6ff', 'left', 600);
  panel(c, 912, H - 104, 352, 88);
  text(c, 'WASD jalan · E aksi/jahit', 930, H - 76, 18, '#fff');
  text(c, 'F kendaraan · P peta · SHIFT cepat', 930, H - 44, 18, '#fff');
  drawMinimap(c, s, 1108, 82, 156, 104);
}

function drawMinimap(c, s, x, y, w, h) {
  panel(c, x - 8, y - 8, w + 16, h + 16, 'rgba(8,38,58,.9)');
  const mx = wx => x + (wx / WORLD.w) * w, my = wy => y + (wy / WORLD.h) * h;
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.setLineDash([5, 4]);
  for (const b of BRIDGES) {
    if (!s.stitched.has(b.id)) continue;
    c.beginPath(); c.moveTo(mx(ISLANDS[b.a].x), my(ISLANDS[b.a].y));
    c.lineTo(mx(ISLANDS[b.b].x), my(ISLANDS[b.b].y)); c.stroke();
  }
  c.setLineDash([]);
  for (const isl of ISLANDS) {
    c.fillStyle = `hsl(${isl.hue} 65% 55%)`;
    c.beginPath(); c.arc(mx(isl.x), my(isl.y), Math.max(5, isl.r / WORLD.w * w), 0, 7); c.fill();
  }
  const t = questTarget(s);
  if (t && !s.won) { c.fillStyle = '#ffd166'; c.beginPath(); c.arc(mx(t.x), my(t.y), 6, 0, 7); c.fill(); }
  c.fillStyle = '#fff'; c.strokeStyle = '#e63946'; c.lineWidth = 3;
  c.beginPath(); c.arc(mx(s.x), my(s.y), 6, 0, 7); c.fill(); c.stroke();
}

export function drawCover(c, s, t) {
  drawWorld(c, s, { camX: 2200, camY: 1500, zoom: 0.30, t });
  const g = c.createLinearGradient(0, 0, 760, 0);
  g.addColorStop(0, 'rgba(7,24,38,.93)'); g.addColorStop(1, 'rgba(7,24,38,0)');
  c.fillStyle = g; c.fillRect(0, 0, 820, H);
  text(c, 'TENUN DUNIA', 48, 108, 76, '#ffd166', 'left', 900);
  text(c, 'JAHIT 12 PULAU JADI SATU POLA!', 50, 162, 30, '#ffffff', 'left', 800);
  text(c, 'Dunia kepulauan robek. Kamu Sari Penenun:', 50, 208, 22, '#eaf6ff', 'left', 600);
  text(c, 'berlayar, kumpulkan benang, lalu JAHIT jembatan', 50, 240, 22, '#eaf6ff', 'left', 600);
  text(c, 'raksasa antar pulau sampai Pola Agung utuh.', 50, 272, 22, '#eaf6ff', 'left', 600);
  const chips = ['12 pulau · 12 biome', '36 misi · 48 landmark', '12 jembatan jahit',
    '24 makhluk · 18 bahan', '4 kendaraan · 6 cuaca', '3 mode · 3 akhir'];
  chips.forEach((chip, i) => {
    const x = 50 + (i % 2) * 300, y = 322 + Math.floor(i / 2) * 58;
    panel(c, x, y, 284, 46, 'rgba(255,209,102,.16)');
    text(c, chip, x + 142, y + 24, 21, '#fff', 'center', 800);
  });
  panel(c, 50, 512, 584, 64, 'rgba(230,57,70,.92)');
  text(c, '▶  ENTER — MULAI MENJAHIT DUNIA', 342, 545, 27, '#fff', 'center', 900);
  text(c, 'WASD jalan · E jahit/aksi · F perahu/layangan/kerbau · P peta', 50, 616, 19, '#cfe9ff', 'left', 600);
  text(c, 'Ikuti rute emas ★ — setiap jahitan mengubah peta selamanya.', 50, 650, 19, '#ffe9a8', 'left', 700);
}

export function drawAtlas(c, s, t) {
  drawWorld(c, s, { camX: 2400, camY: 1880, zoom: 0.205, t });
  panel(c, 24, 20, 560, 86);
  text(c, 'PETA TENUN DUNIA — 12 PULAU', 44, 50, 30, '#ffd166', 'left', 900);
  text(c, `Jahitan ${s.stitched.size}/12 · Misi ${s.won ? 36 : s.questIdx}/36 · Serpih ${s.shards.size}/36 · Benang ${s.thread}`, 44, 84, 20, '#fff');
  panel(c, 24, 548, 1232, 152);
  text(c, '12 biome · 48 landmark · 24 makhluk · 18 bahan · 6 cuaca — garis putih = jembatan terjahit · ★ = tugas berikutnya', 44, 576, 20, '#ffe9a8', 'left', 800);
  ISLANDS.forEach((isl, i) => {
    const x = 44 + (i % 6) * 205, y = 616 + Math.floor(i / 6) * 40;
    c.fillStyle = `hsl(${isl.hue} 65% 55%)`; c.beginPath(); c.arc(x + 8, y, 8, 0, 7); c.fill();
    text(c, isl.name, x + 24, y, 18, '#fff', 'left', 700);
  });
}

export function drawWin(c, s, t) {
  drawWorld(c, s, { camX: 2400, camY: 1500, zoom: 0.30, t });
  panel(c, 290, 84, 700, 552, 'rgba(10,28,42,.94)');
  text(c, '🏆 POLA AGUNG SELESAI!', 640, 142, 44, '#ffd166', 'center', 900);
  text(c, `Akhir: ${s.ending}`, 640, 192, 30, '#fff', 'center', 800);
  // woven pattern grid
  for (let r = 0; r < 6; r++) for (let col = 0; col < 12; col++) {
    c.fillStyle = `hsl(${(r * 60 + col * 30) % 360} 78% ${48 + ((r + col) % 3) * 9}%)`;
    c.fillRect(400 + col * 40, 228 + r * 34, 36, 30);
  }
  text(c, `12/12 pulau terjahit · 36/36 misi · ${s.shards.size}/36 serpih motif`, 640, 468, 24, '#eaf6ff', 'center', 800);
  text(c, `Benang tersisa ${s.thread} · waktu ${Math.floor(s.time / 60)}:${String(Math.floor(s.time % 60)).padStart(2, '0')}`, 640, 506, 22, '#cfe9ff', 'center', 600);
  text(c, 'ENTER — tenun lagi dari awal', 640, 566, 22, '#ffd166', 'center', 800);
}
