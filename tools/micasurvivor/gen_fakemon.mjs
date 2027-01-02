// gen_fakemon.mjs — fakemon (the overworld's own creatures) for MicaSurvivor and Poketactica. Writes
//   micasurvivor/js/data/fakemon-sheets.js  the geometry of EVERY finished fakemon sheet (spritelab/sets/lively), as rows of
//                                           G.SPRITE_META. Poketactica's page loads this file too
//   micasurvivor/js/data/fakemon.js         the fakemon you can play in MicaSurvivor (GROUP below): their G.DEX rows, families
//                                           and Expedition League members
//   node tools/micasurvivor/gen_fakemon.mjs [--check]     (--check: exit 1 if a committed file differs)
// Then: node tools/micasurvivor/gen_ow_species.mjs (catching one in the overworld unlocks it), and copy the families into
// server/mp.mjs (MSURV_FAKEMON_FAMILY: the --server flag prints them; overworld/tests/micasurvivor_fakemon_test.mjs compares).
//
//   the id      20000 + the fakemon's number: Baashaun is -146 in the overworld's data, so 20146. A positive INTEGER like every
//               dex number (as the regional formes' 10091-10253), so it flows unchanged through saves, replays, net frames and
//               the server (which takes 20001-20999)
//   the art     spritelab/sets/lively, on the site itself (not the sprite host): "u" is the folder, "v" the sheet's version
//   gen 10      their own tab and gacha banner, "Fakemon"
//   fk: 1       marks them. The lists drawn from a FIXED seed (the Tower's bosses, the daily Pokémon, Expedition's and Dive's
//               floors) skip fk rows: a new row there would change old replays, saved runs and this week's Dive
// TO ADD MORE: a line [base, kit, abilities] in GROUP. A STAGE WITH NO FINISHED SHEET is left out, and the line goes on without it: with a
// gap in the middle the earlier stage evolves past it (Cupra -> Aurumoth, at the later level); with its first stage missing it
// starts at the first one drawn (Voltasu, not Volchik); with its last missing it stops before it.
// When such a FIRST stage gets its sheet, keep the old base as the family's root: League progress is saved under it.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { FAKEMON_EVOS } from '../../overworld/fakemon_evos.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const AROOT = process.env.MAGEPUNK_ASSET_ROOT ? path.resolve(process.env.MAGEPUNK_ASSET_ROOT) : ROOT;
const J = (r, p) => JSON.parse(fs.readFileSync(path.join(r, p), 'utf8'));
const OUT = path.join(ROOT, 'micasurvivor/js/data/fakemon.js'), OUT_SHEETS = path.join(ROOT, 'micasurvivor/js/data/fakemon-sheets.js');
const ID0 = 20000, GEN = 10;

// [the line's first stage, its League kit (unlocked at Lv 1 / 2 / 4 / 7), each stage's ability (one of js/systems/abilities.js)]
const GROUP = [
  ['baashaun', ['bite', 'karate-chop', 'aura-sphere', 'dark-pulse'], ['furcoat', 'furcoat', 'ironfist']],
  ['eletux', ['water-gun', 'thunder-shock', 'thunderbolt', 'hydro-pump'], ['waterabsorb', 'voltabsorb']],
  ['flager', ['ember', 'flame-wheel', 'quick-attack', 'flamethrower'], ['flashfire', 'speedboost']],
  ['chicoatl', ['razor-leaf', 'gust', 'giga-drain', 'dragon-rage'], ['chlorophyll', 'chlorophyll', 'multiscale']],
  ['cubbug', ['bug-bite', 'fairy-wind', 'string-shot', 'dazzling-gleam'], ['swarm', 'cutecharm', 'tintedlens']],
  ['fortog', ['bubble', 'sludge', 'toxic', 'hydro-pump'], ['torrent', 'poisonpoint', 'poisonpoint']],
  ['swabone', ['lick', 'bonemerang', 'karate-chop', 'shadow-ball'], ['guts', 'guts', 'moxie']],
  ['barewl', ['rock-throw', 'metal-claw', 'rock-slide', 'flash-cannon'], ['sturdy', 'battlearmor', 'moldbreaker']],
  ['glaslug', ['water-gun', 'powder-snow', 'ice-beam', 'hydro-pump'], ['slushrush', 'swiftswim']],
  ['modrille', ['mud-shot', 'bite', 'bulldoze', 'dark-pulse'], ['sandrush', 'moldbreaker']],
  ['costraw', ['poison-sting', 'confusion', 'psybeam', 'sludge'], ['poisonpoint', 'megalauncher']],
  ['jungore', ['karate-chop', 'rock-throw', 'rock-slide', 'aura-sphere'], ['solidrock', 'hugepower']],
  ['slothohm', ['thunder-shock', 'rock-throw', 'discharge', 'rock-slide'], ['static', 'adaptability']],
  ['chyinmunk', ['quick-attack', 'thunder-shock', 'body-slam', 'discharge'], ['pickup', 'runaway']],
  ['scratchet', ['quick-attack', 'karate-chop', 'aerial-ace', 'aura-sphere'], ['earlybird', 'intimidate']],
  ['ramnarok', ['flame-wheel', 'metal-claw', 'heat-wave', 'meteor-mash'], ['flamebody']],
  ['zephy', ['thunder-shock', 'powder-snow', 'thunderbolt', 'ice-beam'], ['protean']],
  ['sakurovix', ['fairy-wind', 'razor-leaf', 'dazzling-gleam', 'giga-drain'], ['regenerator']],
  // the other 114 finished creatures (owner, 2027-01-02)
  ['revenankh', ['lick', 'karate-chop', 'shadow-ball', 'aura-sphere'], ['sandveil']],
  ['flarelm', ['flame-wheel', 'vine-whip', 'fire-spin', 'giga-drain'], ['sturdy', 'battlearmor']],
  ['privatyke', ['water-gun', 'karate-chop', 'hydro-pump', 'aura-sphere'], ['technician']],
  ['kitsunoh', ['lick', 'metal-claw', 'shadow-ball', 'meteor-mash'], ['limber']],
  ['colossoil', ['mud-shot', 'bite', 'bonemerang', 'night-shade'], ['guts']],
  ['necturna', ['vine-whip', 'lick', 'giga-drain', 'shadow-ball'], ['chlorophyll']],
  ['cupra', ['bug-bite', 'confusion', 'bug-buzz', 'psycho-cut'], ['battlearmor', 'speedboost']],
  ['brattler', ['bite', 'vine-whip', 'night-shade', 'giga-drain'], ['regenerator']],
  ['volkritter', ['bubble', 'ember', 'bubble-beam', 'flamethrower'], ['moldbreaker', 'adaptability']],
  ['caimanoe', ['water-gun', 'metal-claw', 'hydro-pump', 'meteor-mash'], ['flashfire', 'guts']],
  ['pluffle', ['fairy-wind', 'hyper-voice', 'dazzling-gleam', 'aqua-ring'], ['regenerator']],
  ['kerfluffle', ['fairy-wind', 'karate-chop', 'dazzling-gleam', 'aura-sphere'], ['regenerator']],
  ['pajantom', ['dragon-rage', 'lick', 'dragon-dance', 'shadow-ball'], ['innerfocus']],
  ['mumbao', ['razor-leaf', 'fairy-wind', 'leaf-storm', 'dazzling-gleam'], ['protean', 'drought']],
  ['caribolt', ['vine-whip', 'thunder-shock', 'giga-drain', 'discharge'], ['overgrow']],
  ['smogecko', ['flame-wheel', 'mud-shot', 'fire-spin', 'bonemerang'], ['blaze', 'technician']],
  ['justyke', ['metal-claw', 'mud-shot', 'flash-cannon', 'bulldoze'], ['levitate', 'levitate']],
  ['solotl', ['ember', 'dragon-rage', 'flamethrower', 'dragon-dance'], ['regenerator']],
  ['miasmite', ['bug-bite', 'dragon-rage', 'bug-buzz', 'dragon-dance'], ['compoundeyes', 'intimidate']],
  ['chromera', ['bite', 'tackle', 'dark-pulse', 'hyper-voice'], ['protean']],
  ['monohm', ['thunder-shock', 'dragon-rage', 'thunderbolt', 'dragon-dance'], ['static', 'static', 'static']],
  ['venomicon', ['sludge', 'gust', 'toxic', 'aerial-ace'], ['solidrock']],
  ['saharascal', ['mud-shot', 'bulldoze', 'bonemerang', 'spikes'], ['waterabsorb', 'waterabsorb']],
  ['ababo', ['fairy-wind', 'flame-wheel', 'dazzling-gleam', 'fire-spin'], ['adaptability', 'intimidate', 'intimidate']],
  ['cresceidon', ['bubble', 'fairy-wind', 'bubble-beam', 'dazzling-gleam'], ['multiscale']],
  ['draggalong', ['dragon-rage', 'sludge', 'dragon-dance', 'toxic'], ['battlearmor']],
  ['orchynx', ['razor-leaf', 'metal-claw', 'leaf-storm', 'flash-cannon'], ['overgrow']],
  ['birbie', ['tackle', 'gust', 'hyper-voice', 'aerial-ace'], ['compoundeyes', 'furcoat']],
  ['tofurang', ['poison-sting', 'toxic-spikes', 'sludge', 'toxic'], ['poisonpoint']],
  ['felunge', ['quick-attack', 'swords-dance', 'body-slam', 'agility'], ['pickup', 'intimidate']],
  ['empirilla', ['karate-chop', 'swords-dance', 'aura-sphere', 'body-slam'], ['guts']],
  ['brainoar', ['bubble', 'confusion', 'bubble-beam', 'psychic'], ['innerfocus']],
  ['sponee', ['bug-bite', 'bubble', 'bug-buzz', 'agility'], ['swarm']],
  ['pajay', ['ember', 'gust', 'flamethrower', 'aerial-ace'], ['flashfire']],
  ['jerbolta', ['thunder-shock', 'mud-shot', 'thunderbolt', 'bulldoze'], ['speedboost']],
  ['comite', ['rock-throw', 'confusion', 'rock-slide', 'psychic'], ['levitate']],
  ['harylect', ['bug-bite', 'thunder-shock', 'bug-buzz', 'discharge'], ['swarm']],
  ['lunapup', ['mud-shot', 'karate-chop', 'bonemerang', 'aura-sphere'], ['guts', 'defiant']],
  ['minyan', ['bite', 'poison-sting', 'night-shade', 'sludge'], ['poisonpoint', 'moxie']],
  ['cararalm', ['vine-whip', 'mud-shot', 'giga-drain', 'bonemerang'], ['sandveil', 'chlorophyll']],
  ['corsoreef', ['bubble', 'rock-throw', 'bubble-beam', 'rock-slide'], ['roughskin']],
  ['cassnail', ['mud-shot', 'bubble', 'bulldoze', 'bubble-beam'], ['battlearmor', 'sandveil', 'sandstream']],
  ['nupin', ['razor-leaf', 'thunder-shock', 'leaf-storm', 'thunderbolt'], ['chlorophyll', 'chlorophyll']],
  ['barand', ['dragon-rage', 'body-slam', 'dragon-dance', 'heat-wave'], ['adaptability']],
  ['s51_a', ['confusion', 'metal-claw', 'psychic', 'flash-cannon'], ['megalauncher']],
  ['paraudio', ['tackle', 'confusion', 'hyper-voice', 'psychic'], ['megalauncher']],
  ['chimical', ['ember', 'sludge', 'flamethrower', 'toxic'], ['intimidate', 'intimidate']],
  ['tikiki', ['vine-whip', 'flame-wheel', 'giga-drain', 'fire-spin'], ['ironfist', 'technician']],
  ['harptera', ['bug-bite', 'wing-attack', 'bug-buzz', 'aerial-ace'], ['moxie']],
  ['snopach', ['powder-snow', 'rock-throw', 'ice-beam', 'rock-slide'], ['solidrock']],
  ['titanice', ['powder-snow', 'water-gun', 'ice-beam', 'hydro-pump'], ['snowwarning']],
  ['frynai', ['water-gun', 'metal-claw', 'hydro-pump', 'meteor-mash'], ['swiftswim', 'swiftswim']],
  ['selkid', ['bubble', 'fairy-wind', 'bubble-beam', 'dazzling-gleam'], ['cutecharm']],
  ['miasmedic', ['fairy-wind', 'poison-sting', 'dazzling-gleam', 'sludge'], ['regenerator']],
  ['winotinger', ['fairy-wind', 'karate-chop', 'dazzling-gleam', 'aura-sphere'], ['innerfocus']],
  ['ratsy', ['bite', 'quick-attack', 'night-shade', 'dark-pulse'], ['pickup', 'runaway']],
  ['antarki', ['ember', 'lick', 'flamethrower', 'hex'], ['prankster']],
  ['chupacho', ['poison-sting', 'karate-chop', 'sludge', 'aura-sphere'], ['poisonpoint', 'poisonpoint']],
  ['linkite', ['lick', 'metal-claw', 'shadow-ball', 'night-shade'], ['cutecharm']],
  ['alpico', ['powder-snow', 'fairy-wind', 'ice-beam', 'dazzling-gleam'], ['technician']],
  ['anderind', ['powder-snow', 'mud-shot', 'ice-beam', 'bonemerang'], ['snowwarning']],
  ['colarva', ['bug-bite', 'powder-snow', 'bug-buzz', 'ice-beam'], ['regenerator', 'regenerator']],
  ['fafninter', ['powder-snow', 'dragon-rage', 'ice-beam', 'dragon-dance'], ['thickfat']],
  ['stenowatt', ['thunder-shock', 'thunderbolt', 'discharge', 'agility'], ['speedboost']],
  ['hagoop', ['sludge', 'thunder-shock', 'toxic', 'thunderbolt'], ['regenerator', 'regenerator']],
  ['minicorn', ['quick-attack', 'fairy-wind', 'body-slam', 'dazzling-gleam'], ['cutecharm', 'defiant']],
  ['luxi', ['dragon-rage', 'fairy-wind', 'dragon-dance', 'dazzling-gleam'], ['luck', 'luck', 'regenerator']],
  ['praseopunk', ['confusion', 'thunder-shock', 'psychic', 'thunderbolt'], ['adaptability']],
  ['neopunk', ['confusion', 'thunder-shock', 'dream-eater', 'discharge'], ['magnetpull']],
  ['sheebit', ['mud-shot', 'bulldoze', 'bonemerang', 'spikes'], ['intimidate', 'moxie']],
  ['voltasu', ['thunder-shock', 'gust', 'thunderbolt', 'aerial-ace'], ['voltabsorb', 'drizzle']],
  ['devimp', ['flame-wheel', 'bite', 'fire-spin', 'night-shade'], ['defiant', 'intimidate']],
  ['garlikid', ['vine-whip', 'karate-chop', 'giga-drain', 'aura-sphere'], ['moxie']],
  ['baitatao', ['bubble', 'ember', 'hydro-pump', 'flamethrower'], ['intimidate']],
  ['krakanao', ['water-gun', 'bite', 'hydro-pump', 'night-shade'], ['intimidate']],
  ['ovipter', ['quick-attack', 'swords-dance', 'body-slam', 'agility'], ['pickup']],
  ['aardart', ['quick-attack', 'mud-shot', 'body-slam', 'swords-dance'], ['technician']],
  ['agnite', ['ember', 'heat-wave', 'flamethrower', 'will-o-wisp'], ['blaze']],
  ['anoleaf', ['razor-leaf', 'sludge', 'leaf-storm', 'toxic'], ['poisonpoint']],
  ['sunnydra', ['razor-leaf', 'giga-drain', 'leaf-storm', 'ember'], ['flashfire']],
];
const HOVER = new Set([-227, -265, -27, -108, -141, -184]);   // (they fly or float in their sheets: Navighast, Zephy, Aurumoth, Birbie, Pajay, Harptera; over rocks and water)

const battle = J(AROOT, 'overworld/data/species_battle.json'), extra = J(AROOT, 'overworld/data/species_extra.json');
const lively = J(ROOT, 'spritelab/sets/lively/meta.json');
const KEY = {};
for (const [k, s] of Object.entries(battle)) if (s.num < 0 && (!KEY[s.num] || k.length < KEY[s.num].length)) KEY[s.num] = k;
const num = k => battle[k].num, idOf = k => ID0 - num(k);
const evosOf = k => ((extra[k] && extra[k].evos && extra[k].evos.length ? extra[k].evos : FAKEMON_EVOS[k]) || []);

// ---------------- the sheets ----------------
const sheets = Object.keys(lively).map(Number).filter(n => n < 0).sort((a, b) => b - a).map(n => {
  if (!KEY[n]) throw new Error('no species numbered ' + n);
  const m = lively[n];
  return [ID0 - n, { s: m.s, a: m.a, ...(HOVER.has(n) ? { hv: 1 } : {}), u: `/spritelab/sets/lively/${n}/`, v: m.v }];
});

// ---------------- the playable group (the game stats: fetch_pokedex.py's formulas, as gen_forms.mjs) ----------------
const pyRound = (x, n = 0) => { const k = 10 ** n, v = x * k, f = Math.floor(v), d = v - f; const r = Math.abs(d - 0.5) < 1e-9 ? (f % 2 === 0 ? f : f + 1) : Math.round(v); return r / k; };
const rarity = bst => (bst >= 580 ? 5 : bst >= 495 ? 4 : bst >= 410 ? 3 : bst >= 320 ? 2 : 1);
const roleOf = ([hp, atk, def, spa, spd, spe], t) => [['assault', Math.max(atk, spa)], ['defender', (def + spd) / 2],
  ['healer', hp + (t.includes('grass') || t.includes('fairy') ? 25 : 0)], ['speedster', spe]].sort((a, b) => b[1] - a[1])[0][0];
// the League's challenges, by rank and in turn (gen_league.mjs ROT)
const CH = {
  common: [t => ({ k: 'runs', n: 1 }), t => ({ k: 'kot', t, n: 150 }), () => ({ k: 'zone', n: 2 })],
  uncommon: [t => ({ k: 'kot', t, n: 500 }), () => ({ k: 'guard', n: 2 }), () => ({ k: 'evo', n: 2 }), () => ({ k: 'lv', n: 20 })],
  rare: [() => ({ k: 'wins', n: 1 }), () => ({ k: 'guard', n: 6 }), () => ({ k: 'evo', n: 5 }), t => ({ k: 'kot', t, n: 1500 })],
};
const turn = { common: 0, uncommon: 0, rare: 0 };
const rows = [], members = [], family = {};
for (const [base, kit, abilities] of GROUP) {
  const line = [[base, null, 0]];
  for (let i = 0; i < line.length; i++) {
    const [k, , at] = line[i], evos = evosOf(k);
    const go = (list, at, depth) => { for (const e of list) {
      // (a stone's or a friendship's level: 30 from a two-stage line's first, 36 from a middle stage; as gen_league.mjs treeOf)
      const lv = Math.min(55, Math.max(e.type === 'level' ? +e.param : depth ? 36 : 30, at + 6));
      if (lively[num(e.target)]) line.push([e.target, k, lv]); else go(evosOf(e.target), lv, depth + 1);   // (not drawn: past it)
    } };
    go(evos, at, i);
  }
  if (abilities.length !== line.length) throw new Error(base + ': ' + line.length + ' stages, ' + abilities.length + ' abilities');
  const evo = {};
  line.forEach(([k, from, lv], i) => {
    if (!lively[num(k)]) throw new Error(k + ' has no finished sheet: start the line at its first drawn stage');
    const s = battle[k], b = s.baseStats, st = [b.hp, b.atk, b.def, b.spa, b.spd, b.spe], bst = st.reduce((x, y) => x + y, 0);
    rows.push({ dex: idOf(k), name: s.name, types: s.types.map(t => t.toLowerCase()), hp: pyRound(70 + b.hp * 0.45), spd: pyRound(78 + b.spe * 0.42),
      atk: pyRound(0.70 + Math.max(b.atk, b.spa) / 100 * 0.55, 2), rarity: rarity(bst), bst, starter: false, gen: GEN, fk: 1, ab: abilities[i], ow: k, base: st,
      ...(from ? { from: idOf(from), lv } : {}) });
    if (from) { (evo[idOf(from)] = evo[idOf(from)] || []).push([idOf(k), lv]); family[idOf(k)] = idOf(base); }
  });
  const last = rows[rows.length - 1], first = rows.find(r => r.ow === base);
  const rank = last.bst >= 535 ? 'rare' : last.bst >= 470 ? 'uncommon' : 'common';
  members.push({ dex: idOf(base), rank, role: roleOf(last.base, last.types), kit, evo, ch: CH[rank][turn[rank]++ % CH[rank].length](first.types[0]), b: 'FK' });
}
if (new Set(rows.map(r => r.dex)).size !== rows.length) throw new Error('a fakemon is listed twice');

const S = JSON.stringify;
const sheetsJs = `/* ============ data/fakemon-sheets.js — GENERATED by tools/micasurvivor/gen_fakemon.mjs, do not edit by hand ============
 * The ${sheets.length} fakemon with a finished Mystery Dungeon sheet (spritelab/sets/lively), as G.SPRITE_META rows: 20000 + the fakemon's
 * number (Baashaun, -146: 20146). Like the other rows, plus: u the folder of its sheets (on the site itself) · v their version.
 * Loaded right after sprites-meta.js, by MicaSurvivor (2D and 3D) and Poketactica. G.sheetUrl(row, dex, anim, shiny, root): where a
 * sheet is, for any row (root: the folder of MicaSurvivor's assets, as the page sees it).
 */
Object.assign(G.SPRITE_META, {
${sheets.map(([d, m]) => '  ' + d + ': ' + S(m)).join(',\n')}
});
G.sheetUrl = (m, dex, anim, shiny, root) => (m && m.u ? m.u + anim + '.png?v=' + m.v
  : root + 'pokemon/' + ((m && m.al) || dex) + '/' + (m && m.src ? m.src + '/' : '') + (shiny ? 's/' : '') + anim + '.png');
`;
const js = `/* ============ data/fakemon.js — GENERATED by tools/micasurvivor/gen_fakemon.mjs, do not edit by hand ============
 * The ${rows.length} fakemon (${members.length} lines) you can play in MicaSurvivor, each an entry of its own in G.DEX (after the species and the formes)
 * and in the collection (save.owned). The row is a forme's (js/data/forms.js), plus:
 *   dex 20000 + its number · gen ${GEN} ("Fakemon": its tab and banner) · fk 1 (a fakemon: the fixed-seed lists skip it) · ab its
 *   ability (js/systems/abilities.js) · ow its overworld id
 * G.FAKEMON_LEAGUE: their Expedition League members (js/expedition/league-data.js's shape; js/systems/forms.js patchLeague adds them).
 * Loaded after pokedex.js, families.js and forms.js; the art is js/data/fakemon-sheets.js.
 */
G.FAKEMON = [
${rows.map(r => '  ' + S(r)).join(',\n')}
];
G.FAKEMON_LEAGUE = [
${members.map(m => '  ' + S(m)).join(',\n')}
];
(() => {
  const FAM = ${S(family)};
  for (const p of G.FAKEMON) { G.DEX.push(p); G.DEX_BY[p.dex] = p; if (G.FAMILY && FAM[p.dex]) G.FAMILY[p.dex] = FAM[p.dex]; }
})();
`;
if (process.argv.includes('--server')) { console.log(rows.map(r => r.dex + ':' + (family[r.dex] || r.dex)).join(',')); process.exit(0); }
const check = process.argv.includes('--check');
let bad = 0;
for (const [f, t] of [[OUT_SHEETS, sheetsJs], [OUT, js]]) {
  if (!check) { fs.writeFileSync(f, t); continue; }
  if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') !== t) { bad++; console.log(path.basename(f) + ' is out of date: run node tools/micasurvivor/gen_fakemon.mjs'); }
}
const inn = new Set(rows.map(r => r.ow)), out = Object.keys(lively).map(Number).filter(n => n < 0 && !inn.has(KEY[n])).map(n => KEY[n]);
if (out.length) console.log('finished but not playable: ' + out.join(', '));
const n = {}; for (const r of rows) n[r.rarity] = (n[r.rarity] || 0) + 1;
console.log(`${sheets.length} sheets; ${rows.length} playable fakemon in ${members.length} lines; by rarity ${S(n)}; types ${new Set(rows.flatMap(r => r.types)).size}`);
process.exit(bad ? 1 : 0);
