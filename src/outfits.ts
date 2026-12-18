// Outfit items for the bunny. Layers draw in the mascot's 0-100 viewBox.
const INK = '#7a4f5a';
const S = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;

export type Slot = 'hat' | 'top' | 'boots' | 'acc';
export type Item = { id: string; name: string; slot: Slot; price: number; svg: string };

export const SLOTS: { id: Slot; label: string }[] = [
  { id: 'hat', label: 'Hats' }, { id: 'top', label: 'Clothes' }, { id: 'boots', label: 'Boots' }, { id: 'acc', label: 'Extras' },
];

const shirt = (fill: string, extra = '') =>
  `<path d="M19 70 Q50 79 81 70 C83 82 76 91 50 92 C24 91 17 82 19 70Z" fill="${fill}" ${S}/>${extra}`;
const boots = (fill: string, cuff: string) => [38, 62].map(x =>
  `<path d="M${x - 10} 94 C${x - 10} 84 ${x - 7} 82 ${x} 82 C${x + 7} 82 ${x + 10} 84 ${x + 10} 94Z" fill="${fill}" ${S}/><rect x="${x - 9}" y="82" width="18" height="4" rx="2" fill="${cuff}" ${S}/>`).join('');

export const ITEMS: Item[] = [
  // hats
  { id: 'grad', name: 'Grad cap', slot: 'hat', price: 60,
    svg: `<rect x="40" y="28" width="20" height="8" rx="2" fill="#4a3a52" ${S}/><path d="M28 28 L50 20 L72 28 L50 35Z" fill="#5b4866" ${S}/><path d="M50 27 L66 31 L66 40" fill="none" stroke="#f6c75a" stroke-width="2.5"/><circle cx="66" cy="41" r="2.5" fill="#f6c75a"/>` },
  { id: 'beret', name: 'Strawberry beret', slot: 'hat', price: 40,
    svg: `<ellipse cx="50" cy="32" rx="19" ry="7" fill="#f47a92" ${S}/><path d="M48 25 q2 -5 5 -3" fill="none" stroke="#5fae6a" stroke-width="3" stroke-linecap="round"/><circle cx="42" cy="31" r="1.3" fill="#fff"/><circle cx="52" cy="30" r="1.3" fill="#fff"/><circle cx="60" cy="33" r="1.3" fill="#fff"/>` },
  { id: 'crown', name: 'Flower crown', slot: 'hat', price: 35,
    svg: [30, 38, 46, 54, 62, 70].map((x, k) => `<circle cx="${x}" cy="${35 - Math.sin((k / 5) * Math.PI) * 3}" r="4.5" fill="${['#f7b4c6', '#fff3a6', '#bfe8ff', '#f7b4c6', '#fff3a6', '#bfe8ff'][k]}" ${S}/>`).join('') },
  { id: 'tophat', name: 'Tiny top hat', slot: 'hat', price: 50,
    svg: `<ellipse cx="50" cy="33" rx="15" ry="3.5" fill="#4a3a52" ${S}/><rect x="41" y="16" width="18" height="17" rx="2" fill="#4a3a52" ${S}/><rect x="41" y="27" width="18" height="4" fill="#f48fae"/>` },
  { id: 'bow', name: 'Big bow', slot: 'hat', price: 20,
    svg: `<path d="M60 30 L50 24 L50 36Z M60 30 L70 24 L70 36Z" fill="#f48fae" ${S}/><circle cx="60" cy="30" r="3" fill="#f7b4c6" ${S}/>` },
  // clothes
  { id: 'scrubs', name: 'Mint scrubs', slot: 'top', price: 70,
    svg: shirt('#8fd6d0', `<path d="M42 72 L50 80 L58 72" fill="none" ${S}/><rect x="58" y="80" width="10" height="7" rx="2" fill="#7cc4be" ${S}/>`) },
  { id: 'labcoat', name: 'Lab coat', slot: 'top', price: 80,
    svg: shirt('#fbfbff', `<path d="M50 74 L50 92 M40 71 L50 80 L60 71" fill="none" ${S}/><circle cx="54" cy="84" r="1.4" fill="${INK}"/><rect x="62" y="78" width="9" height="7" rx="2" fill="#e6eef7" ${S}/>`) },
  { id: 'sweater', name: 'Cozy sweater', slot: 'top', price: 45,
    svg: shirt('#f7b4c6', `<path d="M26 80 Q50 86 74 80" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 4"/>`) },
  { id: 'overalls', name: 'Overalls', slot: 'top', price: 55,
    svg: shirt('#9fc4ec', `<path d="M36 72 L38 64 M64 72 L62 64" ${S}/><rect x="42" y="78" width="16" height="9" rx="3" fill="#8ab3df" ${S}/>`) },
  // boots
  { id: 'rain', name: 'Rain boots', slot: 'boots', price: 35, svg: boots('#f6c75a', '#fff3a6') },
  { id: 'sneak', name: 'Pink sneakers', slot: 'boots', price: 40, svg: boots('#f48fae', '#fff') },
  { id: 'brown', name: 'Cozy boots', slot: 'boots', price: 30, svg: boots('#c8916a', '#f3e2cf') },
  // extras
  { id: 'steth', name: 'Stethoscope', slot: 'acc', price: 65,
    svg: `<path d="M32 66 Q34 84 50 84 Q66 84 68 66" fill="none" stroke="#6d7a8c" stroke-width="3"/><path d="M50 84 L58 90" stroke="#6d7a8c" stroke-width="3"/><circle cx="60" cy="90" r="4" fill="#c9d3df" ${S}/>` },
  { id: 'glasses', name: 'Round glasses', slot: 'acc', price: 25,
    svg: `<circle cx="38" cy="56" r="8" fill="#fff" fill-opacity=".25" ${S}/><circle cx="62" cy="56" r="8" fill="#fff" fill-opacity=".25" ${S}/><path d="M46 56 H54" ${S}/>` },
  { id: 'scarf', name: 'Striped scarf', slot: 'acc', price: 30,
    svg: `<path d="M24 68 Q50 76 76 68 L76 74 Q50 82 24 74Z" fill="#f47a92" ${S}/><path d="M62 74 L66 88 L58 88 L56 76" fill="#f47a92" ${S}/><path d="M34 72 v4 M44 74 v4 M54 74 v4" stroke="#fff" stroke-width="2"/>` },
];

// ---------- the big wardrobe ----------
const C = { pink: '#f48fae', rose: '#f47a92', peach: '#f9b98f', butter: '#f6d77a', mint: '#8fe0b0', sky: '#9fd0f0', lilac: '#c7a9f0', navy: '#5a6b9a', berry: '#b9568a', cocoa: '#a8775a', ink: '#4a3a52', snow: '#fbfbff', sage: '#a9cf9a', coral: '#f58f7c' };
type CK = keyof typeof C;
const cap = (k: string) => k[0].toUpperCase() + k.slice(1);
const add = (id: string, name: string, slot: Slot, price: number, svg: string) => ITEMS.push({ id, name, slot, price, svg });

// Hats
(['pink', 'mint', 'sky', 'lilac', 'butter', 'navy', 'coral'] as CK[]).forEach(k => add(`beanie-${k}`, `${cap(k)} beanie`, 'hat', 25,
  `<path d="M33 34 Q33 17 50 17 Q67 17 67 34Z" fill="${C[k]}" ${S}/><rect x="31" y="31" width="38" height="6" rx="3" fill="${C[k]}" ${S}/><circle cx="50" cy="15" r="4" fill="#fff" ${S}/>`));
(['rose', 'sky', 'mint', 'ink', 'butter'] as CK[]).forEach(k => add(`cap-${k}`, `${cap(k)} ball cap`, 'hat', 30,
  `<path d="M34 33 Q34 19 50 19 Q66 19 66 33Z" fill="${C[k]}" ${S}/><path d="M60 32 Q74 31 78 35 Q68 37 58 35Z" fill="${C[k]}" ${S}/><circle cx="50" cy="19" r="1.8" fill="${INK}"/>`));
(['butter', 'pink', 'snow', 'sage'] as CK[]).forEach(k => add(`sun-${k}`, `${cap(k)} sun hat`, 'hat', 45,
  `<ellipse cx="50" cy="33" rx="27" ry="6" fill="${C[k]}" ${S}/><path d="M37 32 Q37 18 50 18 Q63 18 63 32Z" fill="${C[k]}" ${S}/><path d="M37 29 Q50 33 63 29" fill="none" stroke="${C.rose}" stroke-width="3"/>`));
(['sky', 'peach', 'lilac', 'sage'] as CK[]).forEach(k => add(`bucket-${k}`, `${cap(k)} bucket hat`, 'hat', 35,
  `<path d="M28 35 L36 22 Q50 17 64 22 L72 35Z" fill="${C[k]}" ${S}/><path d="M36 28 Q50 31 64 28" fill="none" ${S}/>`));
add('wizard', 'Wizard hat', 'hat', 90, `<path d="M30 34 L50 4 L70 34Z" fill="${C.lilac}" ${S}/><ellipse cx="50" cy="34" rx="24" ry="4" fill="${C.lilac}" ${S}/><path d="M45 20 l2 4 4 0 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 0Z" fill="${C.butter}"/>`);
add('chef', 'Chef hat', 'hat', 55, `<rect x="37" y="26" width="26" height="9" rx="2" fill="#fff" ${S}/><path d="M37 27 Q28 14 40 13 Q44 4 52 9 Q62 5 63 15 Q72 17 63 27Z" fill="#fff" ${S}/>`);
add('party', 'Party hat', 'hat', 30, `<path d="M40 34 L50 10 L60 34Z" fill="${C.butter}" ${S}/><path d="M44 25 L56 25 M42 30 L58 30" stroke="${C.pink}" stroke-width="3"/><circle cx="50" cy="9" r="3.5" fill="${C.pink}" ${S}/>`);
add('cowboy', 'Cowboy hat', 'hat', 60, `<path d="M22 32 Q50 42 78 32 Q74 38 50 39 Q26 38 22 32Z" fill="${C.cocoa}" ${S}/><path d="M37 33 Q36 18 44 19 L50 23 L56 19 Q64 18 63 33Z" fill="${C.cocoa}" ${S}/><path d="M37 30 Q50 33 63 30" stroke="${C.butter}" stroke-width="3" fill="none"/>`);
add('pirate', 'Pirate hat', 'hat', 65, `<path d="M26 34 Q30 18 50 18 Q70 18 74 34 Q50 28 26 34Z" fill="${C.ink}" ${S}/><circle cx="50" cy="26" r="3.5" fill="#fff"/>`);
add('goldcrown', 'Gold crown', 'hat', 120, `<path d="M36 34 L34 18 L43 26 L50 14 L57 26 L66 18 L64 34Z" fill="${C.butter}" ${S}/><circle cx="50" cy="28" r="2.5" fill="${C.rose}"/><circle cx="41" cy="30" r="1.8" fill="${C.sky}"/><circle cx="59" cy="30" r="1.8" fill="${C.mint}"/>`);
add('tiara', 'Pearl tiara', 'hat', 85, `<path d="M34 34 Q50 18 66 34" fill="none" stroke="#e3e6ee" stroke-width="4" stroke-linecap="round"/>${[38, 44, 50, 56, 62].map((x, i) => `<circle cx="${x}" cy="${30 - [2, 6, 9, 6, 2][i]}" r="2.8" fill="#fff" ${S}/>`).join('')}`);
add('halo', 'Halo', 'hat', 100, `<ellipse cx="50" cy="16" rx="15" ry="4.5" fill="none" stroke="${C.butter}" stroke-width="4"/>`);
add('nurse', 'Nurse cap', 'hat', 45, `<path d="M36 33 L38 22 L62 22 L64 33Z" fill="#fff" ${S}/><path d="M48 24 h4 v3 h3 v4 h-3 v3 h-4 v-3 h-3 v-4 h3Z" fill="${C.rose}"/>`);
add('mushcap', 'Mushroom cap', 'hat', 50, `<path d="M28 34 Q28 12 50 12 Q72 12 72 34Z" fill="${C.rose}" ${S}/><circle cx="41" cy="22" r="3.5" fill="#fff"/><circle cx="56" cy="18" r="3" fill="#fff"/><circle cx="62" cy="28" r="2.5" fill="#fff"/>`);
add('viking', 'Viking helmet', 'hat', 75, `<path d="M34 34 Q34 18 50 18 Q66 18 66 34Z" fill="#c9d3df" ${S}/><path d="M34 26 Q24 22 26 12 Q30 22 36 23Z M66 26 Q76 22 74 12 Q70 22 64 23Z" fill="#fff3d6" ${S}/>`);
add('headphones', 'Headphones', 'hat', 55, `<path d="M28 44 Q28 16 50 16 Q72 16 72 44" fill="none" stroke="${C.ink}" stroke-width="4"/><rect x="23" y="38" width="10" height="14" rx="4" fill="${C.pink}" ${S}/><rect x="67" y="38" width="10" height="14" rx="4" fill="${C.pink}" ${S}/>`);
add('sprout', 'Little sprout', 'hat', 15, `<path d="M50 30 V20" stroke="#5fae6a" stroke-width="3"/><path d="M50 22 Q40 14 40 22 Q46 26 50 22Z M50 20 Q58 10 62 18 Q56 24 50 20Z" fill="${C.mint}" ${S}/>`);
(['pink', 'butter', 'sky', 'mint'] as CK[]).forEach(k => add(`band-${k}`, `${cap(k)} headband`, 'hat', 15,
  `<path d="M30 36 Q50 22 70 36" fill="none" stroke="${C[k]}" stroke-width="6" stroke-linecap="round"/>`));

// Clothes
(['rose', 'butter', 'sky', 'lilac', 'sage', 'navy', 'peach', 'snow'] as CK[]).forEach(k => add(`tee-${k}`, `${cap(k)} tee`, 'top', 30, shirt(C[k])));
(['pink', 'mint', 'sky', 'butter', 'coral'] as CK[]).forEach(k => add(`stripe-${k}`, `${cap(k)} striped tee`, 'top', 40,
  shirt('#fff', `<path d="M21 76 Q50 84 79 76 M22 83 Q50 90 78 83" fill="none" stroke="${C[k]}" stroke-width="4"/>`)));
(['lilac', 'sage', 'navy', 'rose', 'cocoa'] as CK[]).forEach(k => add(`hoodie-${k}`, `${cap(k)} hoodie`, 'top', 60,
  shirt(C[k], `<path d="M36 70 Q50 80 64 70" fill="none" ${S}/><path d="M46 76 v7 M54 76 v7" stroke="#fff" stroke-width="2"/><rect x="40" y="83" width="20" height="6" rx="3" fill="none" ${S}/>`)));
(['pink', 'sky', 'butter', 'lilac', 'mint'] as CK[]).forEach(k => add(`dress-${k}`, `${cap(k)} dress`, 'top', 55,
  `<path d="M30 70 Q50 78 70 70 L80 93 Q50 98 20 93Z" fill="${C[k]}" ${S}/><path d="M24 88 Q50 94 76 88" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 4"/>`));
(['cocoa', 'navy', 'sage'] as CK[]).forEach(k => add(`vest-${k}`, `${cap(k)} sweater vest`, 'top', 50,
  shirt('#fff', `<path d="M28 72 Q50 80 72 72 L72 90 Q50 93 28 90Z" fill="${C[k]}" ${S}/><path d="M42 72 L50 82 L58 72" fill="#fff" ${S}/>`)));
add('suit', 'Tiny suit', 'top', 90, shirt(C.ink, `<path d="M40 71 L50 86 L60 71" fill="#fff" ${S}/><path d="M50 76 L47 82 L50 88 L53 82Z" fill="${C.rose}"/>`));
add('kimono', 'Flower kimono', 'top', 85, shirt(C.pink, `<path d="M38 70 L56 92 M62 70 L52 82" fill="none" stroke="#fff" stroke-width="4"/><rect x="24" y="80" width="52" height="5" fill="${C.butter}" ${S}/>`));
add('raincoat', 'Raincoat', 'top', 65, shirt(C.butter, `<path d="M50 74 V92" ${S}/>${[78, 84, 90].map(y => `<circle cx="54" cy="${y}" r="1.4" fill="${INK}"/>`).join('')}`));
add('jersey', 'Sports jersey', 'top', 50, shirt(C.sky, `<text x="50" y="88" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">23</text>`));
add('apron', 'Baker apron', 'top', 40, shirt('#fff', `<path d="M38 74 H62 L60 92 H40Z" fill="${C.peach}" ${S}/><rect x="45" y="82" width="10" height="6" rx="2" fill="#fff" ${S}/>`));
add('heartsweater', 'Heart sweater', 'top', 70, shirt(C.rose, `<path d="M50 90 C40 82 42 76 46 76 C48 76 50 78 50 80 C50 78 52 76 54 76 C58 76 60 82 50 90Z" fill="#fff"/>`));
add('starsweater', 'Star sweater', 'top', 70, shirt(C.navy, `<path d="M50 74 l3 6 6 1 -4.5 4 1 6 -5.5 -3 -5.5 3 1 -6 -4.5 -4 6 -1Z" fill="${C.butter}"/>`));

// Boots
(['mint', 'sky', 'lilac', 'rose', 'ink', 'snow', 'coral', 'navy', 'sage', 'butter'] as CK[]).forEach(k => add(`boot-${k}`, `${cap(k)} boots`, 'boots', 25, boots(C[k], '#fff')));
add('goldboots', 'Gold boots', 'boots', 90, boots(C.butter, C.rose));
add('slippers', 'Bunny slippers', 'boots', 45, boots('#fff', C.pink) + [38, 62].map(x => `<path d="M${x - 4} 83 q-2 -8 1 -9 q2 1 1 9 M${x + 4} 83 q2 -8 -1 -9 q-2 1 -1 9" fill="#fff" ${S}/>`).join(''));
add('skates', 'Roller skates', 'boots', 70, boots(C.pink, '#fff') + [38, 62].map(x => `<circle cx="${x - 6}" cy="96" r="2.5" fill="${C.butter}" ${S}/><circle cx="${x + 6}" cy="96" r="2.5" fill="${C.butter}" ${S}/>`).join(''));

// Extras
(['pink', 'navy', 'rose', 'butter', 'mint'] as CK[]).forEach(k => add(`bowtie-${k}`, `${cap(k)} bow tie`, 'acc', 20,
  `<path d="M50 70 L41 65 L41 75Z M50 70 L59 65 L59 75Z" fill="${C[k]}" ${S}/><circle cx="50" cy="70" r="2.5" fill="${C[k]}" ${S}/>`));
add('sunnies', 'Sunglasses', 'acc', 35, `<rect x="29" y="51" width="17" height="10" rx="4" fill="${C.ink}" ${S}/><rect x="54" y="51" width="17" height="10" rx="4" fill="${C.ink}" ${S}/><path d="M46 55 H54" ${S}/>`);
add('heartglasses', 'Heart glasses', 'acc', 45, [38, 62].map(x => `<path d="M${x} 63 C${x - 10} 56 ${x - 8} 49 ${x - 4} 49 C${x - 2} 49 ${x} 51 ${x} 53 C${x} 51 ${x + 2} 49 ${x + 4} 49 C${x + 8} 49 ${x + 10} 56 ${x} 63Z" fill="${C.pink}" fill-opacity=".8" ${S}/>`).join('') + `<path d="M46 54 H54" ${S}/>`);
add('starglasses', 'Star glasses', 'acc', 45, [38, 62].map(x => `<path d="M${x} 47 l2.5 5.5 6 .5 -4.5 4 1.5 6 -5.5 -3 -5.5 3 1.5 -6 -4.5 -4 6 -.5Z" fill="${C.butter}" fill-opacity=".85" ${S}/>`).join('') + `<path d="M46 55 H54" ${S}/>`);
add('monocle', 'Monocle', 'acc', 40, `<circle cx="62" cy="56" r="8" fill="#fff" fill-opacity=".25" stroke="${C.butter}" stroke-width="3"/><path d="M68 62 Q72 72 66 80" fill="none" stroke="${C.butter}" stroke-width="1.5"/>`);
add('pearls', 'Pearl necklace', 'acc', 60, [30, 36, 43, 50, 57, 64, 70].map((x, i) => `<circle cx="${x}" cy="${68 + [0, 3, 5, 6, 5, 3, 0][i]}" r="3" fill="#fff" ${S}/>`).join(''));
add('locket', 'Heart locket', 'acc', 45, `<path d="M34 66 Q50 78 66 66" fill="none" stroke="${C.butter}" stroke-width="2"/><path d="M50 82 C44 77 45 73 48 73 C49 73 50 74 50 75 C50 74 51 73 52 73 C55 73 56 77 50 82Z" fill="${C.butter}" ${S}/>`);
add('badge', 'Doctor badge', 'acc', 50, `<rect x="58" y="74" width="14" height="10" rx="2" fill="#fff" ${S}/><path d="M63 77 h4 M61 80 h8" stroke="${C.sky}" stroke-width="2"/>`);
add('blush', 'Extra blush', 'acc', 15, `<ellipse cx="32" cy="64" rx="7" ry="4" fill="${C.pink}" opacity=".7"/><ellipse cx="68" cy="64" rx="7" ry="4" fill="${C.pink}" opacity=".7"/>`);
add('mask', 'Surgical mask', 'acc', 40, `<path d="M36 60 Q50 56 64 60 L62 72 Q50 76 38 72Z" fill="${C.sky}" ${S}/><path d="M40 64 H60 M40 68 H60" stroke="#fff" stroke-width="1.5"/><path d="M36 61 L28 58 M64 61 L72 58" ${S}/>`);
add('backpack', 'Backpack straps', 'acc', 35, `<path d="M34 68 L38 92 M66 68 L62 92" stroke="${C.rose}" stroke-width="4" stroke-linecap="round"/>`);
add('cape', 'Hero cape', 'acc', 80, `<path d="M26 68 Q50 74 74 68 L82 96 Q50 100 18 96Z" fill="${C.rose}" opacity=".85" ${S}/>`);
add('flowerpin', 'Flower pin', 'acc', 20, `${[0, 72, 144, 216, 288].map(a => `<circle cx="${66 + Math.cos(a * Math.PI / 180) * 3.5}" cy="${76 + Math.sin(a * Math.PI / 180) * 3.5}" r="2.8" fill="${C.pink}" ${S}/>`).join('')}<circle cx="66" cy="76" r="2" fill="${C.butter}"/>`);
(['pink', 'sky', 'butter'] as CK[]).forEach(k => add(`balloon-${k}`, `${cap(k)} balloon`, 'acc', 25,
  `<path d="M78 80 Q82 60 86 40" fill="none" stroke="${INK}" stroke-width="1.5"/><ellipse cx="86" cy="32" rx="9" ry="11" fill="${C[k]}" ${S}/>`));

export const itemById = (id?: string) => ITEMS.find(i => i.id === id);
// Draw order: boots, top, extras, hat.
export function outfitLayers(wear: Partial<Record<Slot, string>>): string {
  return (['boots', 'top', 'acc', 'hat'] as Slot[]).map(s => itemById(wear[s])?.svg ?? '').join('');
}
