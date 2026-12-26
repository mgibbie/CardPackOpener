// designwiki/games/descent_lives.js — what lives where in Descent, and how often: counted from levels the game's own
// generator made (the test counts again, and fails when the game has moved on). Nothing of the secret route is here.
//
// LIVES: area -> { thing kind (descent/js/things.js KINDS): how many a level has on average }
export const LIVES = Object.freeze({
  roots: { rat: 2.4, wing: 2.8, spider: 2, maw: 0.8, pal: 1, strider: 0.25, keeper: 0.25, pot: 6.3, rock: 3.8, skull: 1.9, chest: 0.5, box: 0.4 },
  cisterns: { eel: 2.1, grasp: 1.1, rat: 1, wing: 3.2, spider: 1.8, pal: 1, strider: 0.33, keeper: 0.25, pot: 5.9, rock: 2.9, skull: 1.7, chest: 0.5, box: 0.33 },
  forge: { ember: 1.4, rat: 0.7, wing: 3.1, spider: 2, pal: 1, strider: 0.33, keeper: 0.25, pot: 3.9, rock: 3, skull: 1.7, chest: 0.5, box: 0.33 },
  vaults: { armour: 3.8, rat: 1.2, wing: 1.9, spider: 1.4, pal: 1, strider: 0.33, keeper: 0.25, pot: 5.6, rock: 3.8, skull: 2.7, chest: 0.5, box: 1 },
  hollows: { sporeling: 1.5, moth: 2, slug: 0.4, spitter: 0.4, shambler: 0.33, mycelid: 1.6, beetle: 0.5, toad: 0.6, maw: 0.45, rat: 0.6, wing: 1, spider: 1, pal: 1, strider: 0.33, keeper: 0.25, pot: 6.9, rock: 2.6, skull: 1.9, chest: 0.5, box: 0.33, puff: 3 },
  frost: { rimewing: 3, seal: 2, lurker: 2, brute: 0.85, wraith: 2, spinner: 2, crab: 2, tortoise: 1, rat: 0.8, wing: 2, spider: 1.3, pal: 1, strider: 0.33, keeper: 0.25, pot: 3.6, rock: 3.2, skull: 2.2, chest: 0.5, box: 0.33, icicle: 7 },
  crystal: { mole: 2, golem: 0.85, sapper: 1, glint: 3, miner: 1, worm: 1.8, ram: 1, slime: 2, rat: 1.4, wing: 1.2, spider: 1.3, pal: 1, strider: 0.33, keeper: 0.25, pot: 3.8, rock: 3.5, skull: 1.8, chest: 0.5, box: 0.33, cart: 1.6 },
  clockwork: { cogling: 3, hopper: 1, turret: 1, roller: 1, sentry: 0.85, drone: 1, boiler: 1, magnet: 1, rat: 1, wing: 2.9, spider: 2.1, pal: 1, strider: 0.33, keeper: 0.25, pot: 3.9, rock: 3.1, skull: 1.8, chest: 0.5, box: 0.37 },
});
/** The gold lying loose on a level of each area, on average (veins, chests and lockboxes come on top). */
export const LOOSE = Object.freeze({ roots: 1200, cisterns: 1100, forge: 1100, vaults: 16000, hollows: 1300, frost: 1500, crystal: 1800, clockwork: 1400 });

/** What a stall adds to every price for each level below the run's first (gen2.js sets it; the test holds it). */
export const PRICE_UP = 250;

const ALL = Object.freeze(Object.keys(LIVES));
/** Codex trap -> the areas it is found in. */
export const TRAP_IN = Object.freeze({
  spikes: ALL, arrow: ALL, crumble: ALL, slab: ['vaults'], stone: ['vaults'], vent: ['forge', 'clockwork'], press: ['forge', 'clockwork'], cap: ['hollows'], belt: ['clockwork'], gate: ['clockwork'], saw: ['clockwork'],
  laser: ['crystal'], mirror: ['crystal'], cart: ['crystal'], cavein: ['crystal'], ice: ['frost'], icicle: ['frost'], mould: ['hollows'], puff: ['hollows'], water: ['cisterns', 'hollows', 'frost'], current: ['cisterns'], magma: ['forge'],
});
/** Codex creature -> its kind in the engine, where the two names differ. */
export const KIND = Object.freeze({ skateseal: 'seal', hound: 'pal', owl: 'pal', cat: 'pal', enforcer: 'keeper' });
export const kindOf = (id) => KIND[id] || id;
/** The areas a creature lives in: [area, how many a level] */
export const homes = (id) => ALL.filter((a) => LIVES[a][kindOf(id)]).map((a) => [a, LIVES[a][kindOf(id)]]);
