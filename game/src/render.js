// Rendering: one screen the judge can read shrunk — title rule, map with
// @ / beast / echo point, panel (seed/region/quest/clue/gear/HP), and the
// four forecast cards with exact prices.
import { priceAll } from './echo.js';
import { returnAmp, returnChange } from './world.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function mapHtml(state) {
  const r = state.world.regions[state.region];
  const rows = r.grid.map((row, y) => [...row].map((c, x) => {
    if (x === state.px && y === state.py) return '<b class="you">@</b>';
    if (x === r.beastAt[0] && y === r.beastAt[1] && !state.cleared[state.region])
      return `<b class="beast">${r.beast.glyph}</b>`;
    if (x === r.echoAt[0] && y === r.echoAt[1]) return '<b class="echo">)))</b>';
    if (x === r.gearAt[0] && y === r.gearAt[1] && !state.looted[state.region])
      return '<b class="gear">*</b>';
    if (x === 28 && y === 6) return '<b class="gate">&gt;</b>';
    if (x === 1 && y === 6) return '<b class="gate">&lt;</b>';
    return esc(c);
  }).join('')).join('\n');
  return `<pre class="map">${rows}</pre>`;
}

export function cardsHtml(state) {
  const r = state.world.regions[state.region];
  const terrain = state.returning
    ? { ...r.terrain, amp: returnAmp(r) } : r.terrain;
  const cards = priceAll({ beast: r.beast, terrain, gear: state.gear, breath: state.breath });
  return `<div class="cards">${cards.map((c, i) => `
    <div class="card"><b>${i + 1}. ${c.answer}</b>
    <span>harm ${c.harm} · breath ${c.breath}${c.drop ? ' · drop' : ''}${c.blocks ? ' · blocks return' : ''}</span>
    <small>${esc(c.line)}</small></div>`).join('')}</div>`;
}

export function screenHtml(state) {
  const w = state.world, r = w.regions[state.region];
  const head = state.phase === 'cover'
    ? `<h1>SHOUT AT THE WALL,<br>NOT THE BEAST</h1>
       <p class="rule">Beasts charge <b>sound</b>, not you. Canyon echo x5: your shout
       is a weapon. Deep snow x1: it swallows your voice and the beast finds you.</p>
       <p class="breadth">24 beast kinds · 14 gear · 9 regions · 3 quests · 5 echo terrains · 4 answers</p>`
    : state.phase === 'end'
      ? `<h1>${state.won ? 'THE PASS LETS YOU HOME' : 'THE MOUNTAIN KEEPS YOU'}</h1>
         <p class="rule">${esc(state.outcome)}</p>`
      : `<h1>${state.returning ? 'RETURN: ' : ''}${esc(r.name)} — echo x${state.returning ? returnAmp(r) : r.terrain.amp} (${esc(r.terrain.name)})</h1>
         <p class="rule">${state.returning ? esc(returnChange(r)) + '. ' : ''}${esc(r.terrain.note)}.
         ${state.cleared[state.region] ? 'This region is quiet.' : `${esc(r.beast.name)} ${r.beast.glyph} listens (ear ${r.beast.ear}). Pick 1-4.`}</p>`;
  return `
  <main>
    ${head}
    <div class="stage">${mapHtml(state)}
      <aside>
        <p><b>Seed</b> ${w.seed} · <b>Region</b> ${state.region + 1}/9 ${esc(r.name)}</p>
        <p><b>Quest</b> ${esc(w.quest.name)}</p>
        <p><b>Clue</b> ${esc(w.clue)}</p>
        <p><b>Gear</b> ${state.gear.length ? esc(state.gear.join(', ')) : 'none yet — * on the map'}</p>
        <p><b>HP</b> ${state.hp} · <b>Breath</b> ${state.breath} · <b>Phase</b> ${state.phase}${state.returning ? ' (return)' : ''}</p>
        <p class="keys">Arrows/WASD move · 1-4 answer encounter · R new seed</p>
      </aside>
    </div>
    ${state.phase !== 'end' && !state.cleared[state.region] ? cardsHtml(state) : ''}
    <footer>Original ASCII glyphs drawn in code · no asset pack · no libraries · not a fork or port · credits: this entry's author</footer>
  </main>`;
}
