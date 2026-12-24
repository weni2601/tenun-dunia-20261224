// TENUN DUNIA — data tables. Every depth number in the README/cover is
// counted from these tables by the test script, never hand-claimed.
export const WORLD = { w: 4800, h: 3200 };

// 12 pulau, 8 biome. x/y = centre, r = radius (ellipse rx/ry derived).
export const ISLANDS = [
  { name: 'Pulau Benang', biome: 'Padang Tenun', x: 2400, y: 1600, r: 430, hue: 96, motif: 'Pola Awal' },
  { name: 'Pulau Kunyit', biome: 'Ladang Rempah', x: 2400, y: 520, r: 330, hue: 42, motif: 'Motif Kunyit' },
  { name: 'Pulau Karang', biome: 'Terumbu', x: 3650, y: 760, r: 320, hue: 174, motif: 'Motif Karang' },
  { name: 'Pulau Pinus', biome: 'Hutan Pinus', x: 4250, y: 1600, r: 350, hue: 138, motif: 'Motif Pinus' },
  { name: 'Pulau Bara', biome: 'Tanah Bara', x: 3650, y: 2480, r: 320, hue: 16, motif: 'Motif Bara' },
  { name: 'Pulau Padi', biome: 'Sawah', x: 2400, y: 2720, r: 340, hue: 78, motif: 'Motif Padi' },
  { name: 'Pulau Kabut', biome: 'Pegunungan Kabut', x: 1150, y: 2480, r: 330, hue: 258, motif: 'Motif Kabut' },
  { name: 'Pulau Pasir', biome: 'Gurun Pasir', x: 560, y: 1600, r: 330, hue: 36, motif: 'Motif Pasir' },
  { name: 'Pulau Lumut', biome: 'Rawa Lumut', x: 1150, y: 760, r: 320, hue: 118, motif: 'Motif Lumut' },
  { name: 'Pulau Danau', biome: 'Danau Cermin', x: 1750, y: 1050, r: 250, hue: 196, motif: 'Motif Danau' },
  { name: 'Pulau Angin', biome: 'Bukit Angin', x: 3050, y: 1050, r: 250, hue: 210, motif: 'Motif Angin' },
  { name: 'Pulau Senja', biome: 'Tebing Senja', x: 3050, y: 2150, r: 250, hue: 330, motif: 'Motif Senja' },
];

// 12 jembatan jahit: ring of 8 outer islands + 4 spokes to Pulau Benang.
export const BRIDGES = [
  [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 1],
  [0, 9], [9, 8], [0, 10], [0, 11],
].map(([a, b], i) => ({ id: i, a, b, cost: 3 }));

// 48 landmark: 4 per island, generated from these kinds with island names.
export const LANDMARK_KINDS = ['Menara Jarum', 'Pasar Benang', 'Dermaga', 'Sanggar Motif'];
export const LANDMARKS = ISLANDS.flatMap((isl, i) =>
  LANDMARK_KINDS.map((kind, k) => {
    const ang = (k / 4) * Math.PI * 2 + i * 0.7;
    return {
      name: `${kind} ${isl.name.replace('Pulau ', '')}`, kind, island: i,
      x: isl.x + Math.cos(ang) * isl.r * 0.55,
      y: isl.y + Math.sin(ang) * isl.r * 0.42,
    };
  }));

// 24 makhluk penenun (2 per island), 18 bahan, 6 cuaca, 4 cara menyeberang.
export const CREATURES = [
  'Kancil Benang', 'Burung Jarum', 'Kura Pola', 'Rusa Sutra', 'Ikan Emas Kecil', 'Kupu Tenun',
  'Monyet Kelapa', 'Bebek Sawah', 'Kelelawar Kabut', 'Unta Pasir Kecil', 'Katak Lumut', 'Elang Angin',
  'Penyu Karang', 'Landak Pinus', 'Kuda Bara', 'Kerbau Padi', 'Kambing Tebing', 'Merak Senja',
  'Bangau Danau', 'Cendrawasih Kecil', 'Musang Kopi', 'Tupai Rempah', 'Lumba Kecil', 'Ayam Hutan',
].map((name, i) => ({ name, island: i % 12, hue: (i * 47) % 360 }));

export const MATERIALS = [
  'Benang Emas', 'Benang Kunyit', 'Serat Nanas', 'Kapas Kapuk', 'Sutra Liar', 'Pewarna Indigo',
  'Pewarna Mengkudu', 'Daun Pandan', 'Kulit Kayu', 'Biji Saga', 'Kerang Kecil', 'Batu Apung',
  'Getah Damar', 'Bulu Merak', 'Lidi Enau', 'Akar Wangi', 'Tanah Liat Merah', 'Pasir Besi',
];

export const WEATHERS = ['Cerah', 'Berangin', 'Gerimis', 'Kabut Pagi', 'Senja Emas', 'Malam Bintang'];
export const VEHICLES = [
  { id: 'kaki', name: 'Jalan Kaki', speed: 235 },
  { id: 'perahu', name: 'Perahu Layar', speed: 365 },
  { id: 'layangan', name: 'Layangan Raksasa', speed: 540 },
  { id: 'kerbau', name: 'Kerbau Tunggang', speed: 320 },
];
export const MODES = ['Pola Agung (kampanye)', 'Jelajah Bebas', 'Musim Badai (waktu)'];
export const ENDINGS = ['Pola Sempurna', 'Pola Agung', 'Pola Sederhana'];

// NPC givers: one per island.
export const NPCS = ISLANDS.map((isl, i) => ({
  name: ['Nenek Sari', 'Pak Kunyit', 'Bu Karang', 'Mas Pinus', 'Nyi Bara', 'Pak Padi',
    'Bu Kabut', 'Haji Pasir', 'Dik Lumut', 'Bu Danau', 'Mas Angin', 'Nyi Senja'][i],
  island: i, x: isl.x + 60, y: isl.y - 40,
}));

// Deterministic scatter: resource nodes (36) + motif shards (36).
function scatter(count, seed, ring) {
  let s = seed;
  const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  return Array.from({ length: count }, (_, i) => {
    const isl = ISLANDS[i % 12];
    const ang = rnd() * Math.PI * 2, d = isl.r * ring * (0.35 + rnd() * 0.55);
    return { id: i, island: i % 12, x: isl.x + Math.cos(ang) * d, y: isl.y + Math.sin(ang) * d * 0.78 };
  });
}
export const NODES = scatter(36, 20261224, 1).map((n, i) => ({ ...n, material: MATERIALS[i % 18] }));
export const SHARDS = scatter(36, 987654, 1.25);

// 36 misi kampanye: 12 kumpul + 12 jahit + 11 antar + 1 Pola Agung final.
// Order walks the archipelago so the route itself teaches the world.
export function buildQuests() {
  const q = [];
  const order = [0, 9, 8, 1, 2, 10, 3, 4, 11, 5, 6, 7];
  for (let step = 0; step < 12; step++) {
    const isl = order[step];
    q.push({ type: 'kumpul', island: isl, node: NODES.find(n => n.island === isl).id,
      title: `Kumpulkan ${MATERIALS[isl % 18]} di ${ISLANDS[isl].name}` });
    q.push({ type: 'jahit', bridge: step,
      title: `Jahit jembatan ${ISLANDS[BRIDGES[step].a].name} ↔ ${ISLANDS[BRIDGES[step].b].name}` });
    if (step < 11) {
      const to = order[step + 1];
      q.push({ type: 'antar', from: isl, to,
        title: `Antar motif dari ${NPCS[isl].name} ke ${NPCS[to].name}` });
    }
  }
  q.push({ type: 'final', island: 0, title: 'Tenun Pola Agung di Alat Tenun Raksasa, Pulau Benang' });
  return q; // 12 + 12 + 11 + 1 = 36
}
export const QUESTS = buildQuests();

export function islandAt(x, y) {
  for (let i = 0; i < ISLANDS.length; i++) {
    const isl = ISLANDS[i];
    const dx = (x - isl.x) / isl.r, dy = (y - isl.y) / (isl.r * 0.78);
    if (dx * dx + dy * dy <= 1) return i;
  }
  return -1;
}
export function bridgeMid(b) {
  const A = ISLANDS[b.a], B = ISLANDS[b.b];
  return { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
}
