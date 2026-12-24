# 🧵 TENUN DUNIA — Jahit 12 Pulau Jadi Satu Pola! 12 pulau · 36 misi · 48 landmark · 12 jembatan jahit

[![make.fun competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![make.fun rank](https://make.fun/badge/best-open-world-game-20261224-0000/weni2601/tenun-dunia-20261224/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![make.fun reward](https://make.fun/badge/best-open-world-game-20261224-0000/weni2601/tenun-dunia-20261224/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

**Twist — JAHIT DUNIANYA, BUKAN SEKADAR JELAJAHI!** The archipelago is torn.
You are Sari Penenun, the weaver with a giant needle: sail between islands,
gather thread and materials, deliver motifs for island elders, then STITCH
giant dashed bridges across the sea. Every stitch permanently redraws the
map — torn red rifts become white-and-gold woven roads — until all 12
islands are sewn into one pattern on the Giant Loom.

## Depth (implemented, counted from `game/src/data-world.js` by `verify.mjs`)
- **12 pulau · 12 biome** (Padang Tenun, Ladang Rempah, Terumbu, Hutan Pinus,
  Tanah Bara, Sawah, Pegunungan Kabut, Gurun Pasir, Rawa Lumut, Danau Cermin,
  Bukit Angin, Tebing Senja), each with woven-stripe terrain, houses, trees
- **36 misi** kampanye: 12 kumpul bahan + 12 jahit jembatan + 11 antar motif
  + 1 Pola Agung final di Alat Tenun Raksasa
- **48 landmark** (Menara Jarum, Pasar Benang, Dermaga, Sanggar Motif × 12 pulau)
- **24 makhluk** penenun berkeliaran, **18 bahan**, **36 titik bahan**,
  **36 serpih motif** tersembunyi
- **4 cara menyeberang**: jalan kaki, Perahu Layar, Layangan Raksasa (stamina),
  Kerbau Tunggang — kecepatan berubah menurut darat/laut/jembatan jahitan
- **6 cuaca** berganti, **3 mode** (Pola Agung, Jelajah Bebas, Musim Badai),
  **3 akhir** (Pola Sempurna / Pola Agung / Pola Sederhana)
- Peta dunia (P), minimap + rute emas ★ ke tugas, NPC pemberi motif di tiap
  pulau, musik pluck gamelan sintesis (N = senyap)

## Controls
WASD/arrows move · E stitch/act · F vehicle · P world map · SHIFT fast ·
ENTER start · N mute

## Measured autopilot (`node verify.mjs`)
The autopilot drives the same `step()`/`interact()` inputs as a player and
finishes the whole campaign: **won, ending Pola Agung, 12/12 bridges,
18/36 shards, 1207 steps**. Counts verified from the data tables, all JS
`node --check`, zero network calls in `game/`, screenshots are real
1280×720 Chromium renders (each ≤256 KiB).

Open `game/index.html` offline in a desktop browser, or run `node main.ts`
to build the dossier. MIT licensed — see `LICENSE`.
