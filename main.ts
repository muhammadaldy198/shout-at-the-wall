// Shout at the Wall, Not the Beast — dossier builder for the hand-in.
//
// The game in one breath: mountain beasts run toward noise, never
// toward the traveller who made it. Ground decides whether that
// helps you. A canyon throws a shout back fivefold, so the beast
// slams into the far wall and loses its guard. Deep snow eats the
// shout down to a whisper, so the beast walks straight to you.
//
// Every ordinary meeting offers four priced replies:
//   SHOUT        send the beast charging at the echo point
//   THROW VOICE  lure it away, knowing it will block the way home
//   HOLD BREATH  slip past quietly while it keeps guarding return
//   FEED IT      pay in rations for a safe, permanent departure
//
// The pass holds 24 beast kinds, 14 pieces of gear, 9 regions,
// 3 possible quests and 5 echo terrains. Gear and breath reprice
// each reply, so the right answer keeps moving with the ground.
//
// This program is only the packaging step. It copies the playable
// game and its four screenshots into the output directory, checks
// that the pieces the judge will look at are present and sane, then
// asks the vendored kit to assemble the dossier. Using the kit's
// own builder matters: the scorer rebuilds the dossier from the
// same folders and expects byte-for-byte agreement, so nothing here
// invents its own dossier format.
//
// Run it the way the grader does:
//   MAKEFUN_OUTPUT_DIR=<dir> node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_SCHEMA } from './vendor/makefun-game.ts';

// Caps handed to the kit builder. These mirror the bounty gate:
// a bounded source outline, at most four screenshots of a quarter
// megabyte each, and a game tree far smaller than the limits here.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

// The dossier itself must stay under one and a half mebibytes.
const DOSSIER_LIMIT_BYTES = 1572864;

// The four renders, in the order the contact sheet should show
// them: cover first, then the opening, the changed return leg,
// and the ending. Names sort into this order on their own.
const SCREENSHOTS = [
  '1-cover.png',
  '2-start.png',
  '3-return.png',
  '4-end.png',
];

// Every screenshot is a full desktop frame of the same size.
const SHOT_WIDTH = 1280;
const SHOT_HEIGHT = 800;

// Source modules the outline should contain, one job per file:
// seeded randomness, content tables, world building, the echo
// pricing rule, rendering, and the browser entry point.
const SOURCE_FILES = [
  'index.html',
  'src/rng.js',
  'src/data.js',
  'src/world.js',
  'src/echo.js',
  'src/render.js',
  'src/main.js',
];

function fail(message: string): never {
  throw new Error(`main.ts: ${message}`);
}

function requireFile(path: string, label: string): number {
  if (!existsSync(path)) fail(`missing ${label}: ${path}`);
  const info = statSync(path);
  if (!info.isFile()) fail(`${label} is not a file: ${path}`);
  if (info.size === 0) fail(`${label} is empty: ${path}`);
  return info.size;
}

// Read a PNG's frame size straight from its IHDR chunk. The width
// and height sit at fixed offsets after the signature, so no image
// library is needed for this one sanity check.
function pngSize(path: string): { width: number; height: number } {
  const bytes = readFileSync(path);
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < 24) fail(`screenshot too short to be a PNG: ${path}`);
  for (let i = 0; i < signature.length; i++) {
    if (bytes[i] !== signature[i]) fail(`screenshot is not a PNG: ${path}`);
  }
  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
  };
}

function checkScreenshots(root: string): void {
  for (const name of SCREENSHOTS) {
    const path = join(root, 'screenshots', name);
    const size = requireFile(path, `screenshot ${name}`);
    if (size > CAPS.screenshots.max_bytes) {
      fail(`screenshot ${name} is ${size} bytes, over the cap`);
    }
    const frame = pngSize(path);
    if (frame.width !== SHOT_WIDTH || frame.height !== SHOT_HEIGHT) {
      fail(
        `screenshot ${name} is ${frame.width}x${frame.height}, ` +
          `expected ${SHOT_WIDTH}x${SHOT_HEIGHT}`,
      );
    }
    console.log(`screenshot ${name}: ${size} bytes, ${frame.width}x${frame.height}`);
  }
}

function checkSources(root: string): void {
  for (const name of SOURCE_FILES) {
    const path = join(root, 'game', name);
    const size = requireFile(path, `game source ${name}`);
    console.log(`source game/${name}: ${size} bytes`);
  }
}

// Copy one hand-in folder into the output directory. When the
// output already is the repository root there is nothing to copy,
// and copying a folder onto itself would only invite trouble.
function stageFolder(sourceRoot: string, outputRoot: string, name: string): void {
  const from = join(sourceRoot, name);
  const to = join(outputRoot, name);
  if (!existsSync(from)) fail(`missing ${name}/ beside main.ts`);
  if (resolve(from) === resolve(to)) return;
  cpSync(from, to, { recursive: true, force: true });
}

// Parse the finished dossier back and confirm it carries what the
// judge should see: the expected schema, the four screenshots in
// contact-sheet order with the cover first, and a source outline
// that actually mentions every module checked above. Catching a
// mismatch here is cheaper than learning about it from the scorer.
function verifyDossier(dossier: Uint8Array): void {
  const parsed = JSON.parse(Buffer.from(dossier).toString('utf8'));
  if (parsed.schema !== DOSSIER_SCHEMA) {
    fail(`dossier schema is ${String(parsed.schema)}, expected ${DOSSIER_SCHEMA}`);
  }
  if (!Array.isArray(parsed.images) || parsed.images.length !== SCREENSHOTS.length) {
    fail(`dossier should hold ${SCREENSHOTS.length} images`);
  }
  parsed.images.forEach((image: { name?: unknown }, index: number) => {
    if (image.name !== SCREENSHOTS[index]) {
      fail(`dossier image ${index} is ${String(image.name)}, expected ${SCREENSHOTS[index]}`);
    }
  });
  if (typeof parsed.text !== 'string' || parsed.text.length === 0) {
    fail('dossier text outline is empty');
  }
  for (const name of SOURCE_FILES) {
    if (!parsed.text.includes(`game/${name}`)) {
      fail(`dossier outline never mentions game/${name}`);
    }
  }
  console.log(
    `dossier check: schema ok, ${parsed.images.length} images in order, ` +
      `outline ${parsed.text.length} characters`,
  );
}

// One short summary for whoever runs the packaging step, so the
// log alone says which game was packed and what rule drives it.
function describeHandIn(): void {
  console.log('Shout at the Wall, Not the Beast');
  console.log('beasts charge sound, not you: canyon echo x5 is a weapon,');
  console.log('deep snow echo x1 gives your position away');
  console.log('answers: SHOUT / THROW VOICE / HOLD BREATH / FEED IT');
  console.log('breadth: 24 beast kinds, 14 gear, 9 regions, 3 quests, 5 echo terrains');
}

function main(): void {
  describeHandIn();
  const repoRoot = dirname(fileURLToPath(import.meta.url));
  const requested = process.env.MAKEFUN_OUTPUT_DIR?.trim();
  const outputRoot = requested ? resolve(requested) : repoRoot;

  mkdirSync(outputRoot, { recursive: true });
  stageFolder(repoRoot, outputRoot, 'game');
  stageFolder(repoRoot, outputRoot, 'screenshots');

  checkSources(outputRoot);
  checkScreenshots(outputRoot);

  const dossier = buildDossier(outputRoot, CAPS);
  if (dossier.length > DOSSIER_LIMIT_BYTES) {
    fail(`dossier is ${dossier.length} bytes, over ${DOSSIER_LIMIT_BYTES}`);
  }
  verifyDossier(dossier);

  const dossierPath = join(outputRoot, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  console.log(`dossier.json: ${dossier.length} bytes written to ${dossierPath}`);
}

main();
