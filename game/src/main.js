// Game loop: keyboard turns across 9 regions, encounter answers resolved by
// echo.js exactly as forecast, quest settled at the summit, then the changed
// return leg west. Death ends the run with its outcome on screen.
import { buildWorld, W, H, returnAmp } from './world.js';
import { priceAll } from './echo.js';
import { screenHtml } from './render.js';
import { hashSeed } from './rng.js';

const params = new URLSearchParams(location.search);
const seed = params.has('seed') ? hashSeed(params.get('seed')) : 20261216;

function newState() {
  return {
    world: buildWorld(seed), region: 0, px: 2, py: 6, hp: 12, breath: 10,
    gear: [], cleared: {}, looted: {}, blocked: {}, returning: false,
    phase: 'cover', won: false, outcome: '',
  };
}
let state = newState();

// Screenshot staging: ?shot=cover|start|return|end shows that exact screen.
const shot = params.get('shot');
if (shot === 'start') { state.phase = 'play'; state.region = 4; state.gear = ['war horn', 'felt boots']; }
if (shot === 'return') {
  state.phase = 'play'; state.region = 5; state.returning = true;
  state.gear = ['war horn', 'bone flute', 'salt pork']; state.hp = 9; state.breath = 7;
}
if (shot === 'end') {
  state.phase = 'end'; state.won = true; state.region = 0; state.returning = true;
  state.gear = ['war horn', 'bone flute', 'salt pork'];
  state.outcome = 'Quest settled, pass re-crossed through meltwater and spent echoes. '
    + 'You shouted at walls all the way home and no beast ever touched you.';
}

function draw() { document.body.innerHTML = screenHtml(state); }
draw();

function answer(i) {
  const r = state.world.regions[state.region];
  if (state.cleared[state.region] || state.phase === 'end') return;
  const terrain = state.returning ? { ...r.terrain, amp: returnAmp(r) } : r.terrain;
  const p = priceAll({ beast: r.beast, terrain, gear: state.gear, breath: state.breath })[i];
  state.hp -= p.harm;
  state.breath = Math.max(0, state.breath - p.breath);
  if (p.drop) state.gear.push(r.beast.guard);
  if (p.blocks) state.blocked[state.region] = true;
  if (p.leaves || p.answer === 'HOLD BREATH') state.cleared[state.region] = true;
  if (state.hp <= 0) {
    state.phase = 'end'; state.won = false;
    state.outcome = `Died in ${r.name}: the ${r.beast.name} found the source of the sound. Death ends the run.`;
  }
}

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'r') { state = newState(); state.phase = 'play'; return draw(); }
  if (state.phase === 'cover') state.phase = 'play';
  if (['1', '2', '3', '4'].includes(k)) { answer(+k - 1); return draw(); }
  const d = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0],
    arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] }[k];
  if (!d || state.phase === 'end') return draw();
  const r = state.world.regions[state.region];
  const nx = state.px + d[0], ny = state.py + d[1];
  if (nx > 0 && nx < W - 1 && ny > 0 && ny < H - 1 && r.grid[ny][nx] !== '#') {
    state.px = nx; state.py = ny;
  }
  if (nx === r.gearAt[0] && ny === r.gearAt[1] && !state.looted[state.region]) {
    state.looted[state.region] = true; state.gear.push(r.gear);
  }
  if (state.px >= W - 3 && state.region < 8 && !state.returning) {
    state.region++; state.px = 2; state.breath = Math.min(12, state.breath + 3);
  } else if (state.region === 8 && state.px >= W - 3 && !state.returning) {
    state.returning = true; state.breath = 12; // quest settled at summit
  } else if (state.returning && state.px <= 2 && state.region > 0) {
    state.region--; state.px = W - 4; state.breath = Math.min(12, state.breath + 3);
  } else if (state.returning && state.region === 0 && state.px <= 2) {
    state.phase = 'end'; state.won = state.hp > 0;
    state.outcome = `Quest settled (${state.world.quest.name}), changed pass re-crossed. HP ${state.hp} left.`;
  }
  draw();
});
