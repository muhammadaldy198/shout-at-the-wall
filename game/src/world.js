// Seeded pass: 9 connected regions west to east, one quest, one true clue,
// gear that reprices encounters, and a return leg the pass has changed.
import { makeRng } from './rng.js';
import { BEASTS, GEAR, TERRAINS, QUESTS, REGION_NAMES } from './data.js';

export const W = 30, H = 13;

export function buildWorld(seed) {
  const rng = makeRng(seed);
  const quest = QUESTS[rng.int(QUESTS.length)];
  const regions = REGION_NAMES.map((name, i) => {
    const terrain = TERRAINS[(i + rng.int(TERRAINS.length)) % TERRAINS.length];
    const grid = [];
    for (let y = 0; y < H; y++) {
      let row = '';
      for (let x = 0; x < W; x++) {
        const edge = x === 0 || y === 0 || y === H - 1 || x === W - 1;
        row += edge ? '#' : (rng.chance(0.16) ? terrain.glyph : '.');
      }
      grid.push(row);
    }
    const beast = i === 8 ? BEASTS[23] : BEASTS[rng.int(23)];
    return {
      name, terrain, grid, beast,
      beastAt: [19 + rng.int(6), 3 + rng.int(7)],
      gear: GEAR[rng.int(GEAR.length)].name,
      gearAt: [5 + rng.int(8), 2 + rng.int(9)],
      echoAt: [24 + rng.int(4), 2 + rng.int(9)],
    };
  });
  // The quest gear is guaranteed findable before the summit, and the true
  // clue in region 2 names both quest and gear — never a lying clue.
  regions[4].gear = quest.gear;
  const clue = `Cairn clue (true): ${quest.name} in Summit Hollow (9/9). `
    + `Carry the ${quest.gear}; canyon echo x5 makes a shout a weapon, deep snow x1 swallows it.`;
  return { seed, quest, clue, regions };
}

export function returnChange(region) {
  // The pass answers back: echoes settle, snow melts loud, beasts you
  // fooled sit on the gates you must re-cross.
  return region.terrain.amp <= 2
    ? 'meltwater runs: echo +2 here now'
    : 'echoes spent: echo -1 here now';
}
export function returnAmp(region) {
  return Math.max(1, Math.min(6, region.terrain.amp + (region.terrain.amp <= 2 ? 2 : -1)));
}
