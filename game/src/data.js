// Content tables: 24 beast kinds, 14 gear pieces, 5 echo terrains, 3 quests.
// ear = how well it hears you, temper = how hard a charge hits,
// greed = how much food quiets it, guard = what it drops when it leaves.
export const BEASTS = [
  ['Cinder Lynx', 'L', 3, 2, 2, 'ember pelt'], ['Echo Bat', 'b', 5, 1, 1, 'wing membrane'],
  ['Stone Ram', 'R', 2, 4, 2, 'curled horn'], ['Pine Wolf', 'W', 4, 3, 3, 'wolf tooth'],
  ['Glacier Bear', 'B', 2, 5, 4, 'bear claw'], ['Scree Viper', 'v', 3, 2, 1, 'viper scale'],
  ['Bell Goat', 'g', 4, 2, 2, 'brass bell'], ['Mist Stag', 'S', 3, 3, 2, 'mist antler'],
  ['Cave Hound', 'h', 5, 3, 3, 'hound fang'], ['Avalanche Ox', 'O', 1, 5, 3, 'ox yoke'],
  ['Frost Fox', 'f', 4, 1, 2, 'frost tail'], ['Ridge Eagle', 'E', 4, 2, 1, 'eagle feather'],
  ['Tarn Serpent', 's', 2, 4, 2, 'tarn pearl'], ['Thorn Boar', 'P', 2, 3, 4, 'boar tusk'],
  ['Howling Marmot', 'm', 5, 1, 3, 'marmot whistle'], ['Ice Wraith', 'X', 3, 4, 1, 'wraith shard'],
  ['Ember Badger', 'd', 2, 2, 4, 'ember claw'], ['Summit Ibex', 'I', 3, 3, 2, 'ibex horn'],
  ['Gale Harrier', 'H', 4, 2, 1, 'gale feather'], ['Deep Yeti', 'Y', 2, 5, 5, 'yeti heart'],
  ['Quartz Crab', 'c', 1, 3, 2, 'quartz claw'], ['Night Owl', 'o', 5, 1, 1, 'owl eye'],
  ['Storm Mule', 'M', 3, 4, 3, 'storm shoe'], ['Old Beast', 'Ω', 3, 5, 3, 'beast crown'],
].map(([name, glyph, ear, temper, greed, guard]) => ({ name, glyph, ear, temper, greed, guard }));

// Each gear piece reprices one answer; the panel names what you carry.
export const GEAR = [
  ['war horn', 'shout +2 echo'], ['wool hood', 'hold breath -2'], ['throwing stones', 'voice free'],
  ['salt pork', 'feed -2 greed'], ['echo drum', 'shout +1, voice +1'], ['felt boots', 'hold breath -1'],
  ['honeycomb', 'feed -1 greed'], ['brass trumpet', 'shout +3, breath +1'], ['muffling cloak', 'ear -1 vs you'],
  ['bone flute', 'voice +2'], ['dried figs', 'feed -1 greed'], ['iron bell', 'voice +1, shout +1'],
  ['snow goggles', 'see echo point'], ['rope coil', 'return gate safe'],
].map(([name, note]) => ({ name, note }));

// amp = how far a shout carries here. Snow swallows sound, canyon throws it.
export const TERRAINS = [
  { name: 'canyon', glyph: 'V', amp: 5, note: 'echo x5 — shout is a weapon' },
  { name: 'blue ice', glyph: '=', amp: 4, note: 'echo x4 — sound skates' },
  { name: 'pinewood', glyph: '♣', amp: 3, note: 'echo x3 — trunks split it' },
  { name: 'scree', glyph: ':', amp: 2, note: 'echo x2 — stones clatter' },
  { name: 'deep snow', glyph: '*', amp: 1, note: 'echo x1 — snow swallows it' },
];

export const QUESTS = [
  { id: 'relic', name: 'recover the Echo Relic', verb: 'take the Relic', gear: 'war horn' },
  { id: 'curse', name: 'break the Hollow Curse', verb: 'ring the curse silent', gear: 'bone flute' },
  { id: 'beast', name: 'drive out the Old Beast', verb: 'shout the Old Beast down', gear: 'brass trumpet' },
];

export const REGION_NAMES = [
  'Gate of Breath', 'Pine Choir', 'Scree Steps', 'Blue Ice Shelf', 'Canyon Throat',
  'Snow Bowl', 'Bell Ridge', 'Tarn of Echoes', 'Summit Hollow',
];
