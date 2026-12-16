// The one rule: beasts charge sound, not you. Every ordinary encounter is
// four priced answers, and the forecast card IS the resolver — one function,
// so what the card promises is exactly what happens.
export const ANSWERS = ['SHOUT', 'THROW VOICE', 'HOLD BREATH', 'FEED IT'];

export function priceAll(ctx) {
  return ANSWERS.map((a) => price(a, ctx));
}

export function price(answer, ctx) {
  const { beast, terrain, gear, breath } = ctx;
  const has = (n) => gear.includes(n);
  const amp = terrain.amp
    + (has('war horn') ? 2 : 0) + (has('echo drum') ? 1 : 0)
    + (has('brass trumpet') ? 3 : 0) + (has('iron bell') ? 1 : 0);
  const ear = Math.max(0, beast.ear - (has('muffling cloak') ? 1 : 0));

  if (answer === 'SHOUT') {
    // It charges the echo point. Loud ground: it hits rock and drops its
    // guard. Quiet ground: the echo dies beside you and it finds the source.
    const hitsRock = amp >= ear + 1;
    return {
      answer, harm: hitsRock ? 0 : beast.temper, breath: 2 + (has('brass trumpet') ? 1 : 0),
      drop: hitsRock, blocks: false, leaves: hitsRock,
      line: hitsRock
        ? `echo x${amp}: it charges the far wall, drops ${beast.guard}`
        : `echo x${amp} too weak: it charges YOU for ${beast.temper}`,
    };
  }
  if (answer === 'THROW VOICE') {
    // Your voice lands across the region; it goes to investigate and stays
    // there — gone now, but sitting on your road home.
    const reach = amp + (has('bone flute') ? 2 : 0) + (has('echo drum') ? 1 : 0) + (has('iron bell') ? 1 : 0);
    const fooled = reach >= ear + 1;
    return {
      answer, harm: fooled ? 0 : 1, breath: has('throwing stones') ? 0 : 1,
      drop: fooled, blocks: fooled, leaves: fooled,
      line: fooled
        ? `voice lands x${reach} away: it drops ${beast.guard}, leaves — blocks return`
        : `voice x${reach} too near: it snaps at the sound, 1 harm`,
    };
  }
  if (answer === 'HOLD BREATH') {
    // Silent feet past a listening beast. Costs breath by its ear; it never
    // leaves, so the way home stays guarded.
    const cost = Math.max(0, ear - 1 - (has('wool hood') ? 2 : 0) - (has('felt boots') ? 1 : 0));
    const heard = breath < cost;
    return {
      answer, harm: heard ? beast.temper : 0, breath: cost,
      drop: false, blocks: true, leaves: false,
      line: heard
        ? `needs ${cost} breath, you have ${breath}: it hears you gasp`
        : `silent: ${cost} breath, past it — it still guards the return`,
    };
  }
  // FEED IT: greed is the price, food gear pays it down. It eats, leaves,
  // and drops its guard — the only answer that is safe everywhere, if fed.
  const price_ = Math.max(0, beast.greed + 3 - (has('salt pork') ? 2 : 0)
    - (has('honeycomb') ? 1 : 0) - (has('dried figs') ? 1 : 0));
  return {
    answer, harm: 0, breath: price_, drop: true, blocks: false, leaves: true,
    line: price_ === 0
      ? `your food covers its greed: it eats, leaves ${beast.guard}`
      : `feed it: ${price_} breath of rations, it leaves ${beast.guard}`,
  };
}

// Test-only valuation: is any answer dominant across the scenario space?
export function value(p) {
  return -p.harm * 3 - p.breath + (p.drop ? 2 : 0) - (p.blocks ? 1.5 : 0) + (p.leaves ? 0.5 : 0);
}
