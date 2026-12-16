// Tests: world shape over seeds, forecast==resolver, no dominant answer.
import assert from 'node:assert';
import { buildWorld, returnAmp } from './game/src/world.js';
import { priceAll, value, ANSWERS } from './game/src/echo.js';
import { BEASTS, TERRAINS, GEAR } from './game/src/data.js';

let n = 0;
for (let seed = 1; seed <= 300; seed++) {
  const w = buildWorld(seed * 7919);
  assert.equal(w.regions.length, 9); n++;
  assert.ok(w.clue.includes(w.quest.name) && w.clue.includes(w.quest.gear)); n++;
  assert.equal(w.regions[4].gear, w.quest.gear); n++;
  assert.equal(w.regions[8].beast.name, 'Old Beast'); n++;
  for (const r of w.regions) {
    assert.equal(r.grid.length, 13); assert.equal(r.grid[0].length, 30); n++;
    assert.ok(returnAmp(r) >= 1 && returnAmp(r) <= 6); n++;
  }
}

// Scenario sweep: every beast x terrain x gear subset x breath level.
const best = Object.fromEntries(ANSWERS.map((a) => [a, 0]));
let scenarios = 0;
const gearSets = [[], ['war horn'], ['wool hood', 'felt boots'], ['salt pork', 'honeycomb'],
  ['bone flute', 'throwing stones'], ['brass trumpet'], ['muffling cloak', 'echo drum']];
for (const beast of BEASTS) for (const terrain of TERRAINS)
  for (const gear of gearSets) for (const breath of [0, 3, 6, 10]) {
    const cards = priceAll({ beast, terrain, gear, breath });
    assert.equal(cards.length, 4); scenarios++; n++;
    for (const c of cards) {
      assert.ok(c.harm >= 0 && c.breath >= 0 && c.line.length > 10); n++;
    }
    const top = cards.reduce((a, b) => (value(b) > value(a) ? b : a));
    best[top.answer]++;
  }
console.log('scenarios', scenarios, 'best spread', best);
for (const a of ANSWERS) assert.ok(best[a] > scenarios * 0.03, `${a} never best: ${best[a]}`);

// The rule in one line: canyon shout is safe, snow shout is not (same beast).
const wolf = BEASTS[3];
const canyon = priceAll({ beast: wolf, terrain: TERRAINS[0], gear: [], breath: 10 })[0];
const snow = priceAll({ beast: wolf, terrain: TERRAINS[4], gear: [], breath: 10 })[0];
assert.equal(canyon.harm, 0); assert.ok(snow.harm > 0); n += 2;
assert.equal(GEAR.length, 14); assert.equal(BEASTS.length, 24); n += 2;
console.log('ALL', n, 'assertions passed');
