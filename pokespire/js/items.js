// pokespire/js/items.js — POKESPIRE'S HELD ITEMS (owner, 2026-12-13: "berries + classic held items"; the list is
// Pokespire's own and the owner may correct it). Each Pokemon holds one. A berry is eaten (used up for the run); any other
// item stays, and comes back after a fight even if an enemy knocked it off. An item stolen from an enemy is yours for the
// run (the owner's ruling). The effects are the ability cards' words (combat.js reads `passive` and `triggers` while the
// item is held; Embargo, Magic Room and Klutz turn it off). Prices are in Poke Dollars, which exist only inside a run.
const T = (on, fx, x = {}) => ({ on, fx, ...x });
const berry = (id, name, when, fx, text, x = {}) => ({ id, name, berry: true, when, fx, text, tier: 'common', price: 50, ...x });
const held = (id, name, tier, text, x) => ({ id, name, tier, price: tier === 'rare' ? 220 : tier === 'uncommon' ? 160 : 120, text, ...x });
const BOOST = [['charcoal', 'Charcoal', 'Fire'], ['mysticwater', 'Mystic Water', 'Water'], ['miracleseed', 'Miracle Seed', 'Grass'],
	['magnet', 'Magnet', 'Electric'], ['nevermeltice', 'Never-Melt Ice', 'Ice'], ['blackbelt', 'Black Belt', 'Fighting'],
	['poisonbarb', 'Poison Barb', 'Poison'], ['softsand', 'Soft Sand', 'Ground'], ['sharpbeak', 'Sharp Beak', 'Flying'],
	['twistedspoon', 'Twisted Spoon', 'Psychic'], ['silverpowder', 'Silver Powder', 'Bug'], ['hardstone', 'Hard Stone', 'Rock'],
	['spelltag', 'Spell Tag', 'Ghost'], ['dragonfang', 'Dragon Fang', 'Dragon'], ['blackglasses', 'Black Glasses', 'Dark'],
	['metalcoat', 'Metal Coat', 'Steel'], ['silkscarf', 'Silk Scarf', 'Normal'], ['fairyfeather', 'Fairy Feather', 'Fairy']];

export const ITEMS = [
	// ------------------------------------------------ berries (eaten once)
	berry('oranberry', 'Oran Berry', 'half', [{ op: 'heal', pct: 0.15 }], 'At half HP, eat it: heal 15% of your max HP.'),
	berry('sitrusberry', 'Sitrus Berry', 'half', [{ op: 'heal', pct: 0.25 }], 'At half HP, eat it: heal 25% of your max HP.', { tier: 'uncommon', price: 80 }),
	berry('lumberry', 'Lum Berry', 'status', [{ op: 'cure' }], 'When you get a status, eat it: cure it.', { tier: 'uncommon', price: 80 }),
	berry('cheriberry', 'Cheri Berry', 'status', [{ op: 'cure' }], 'When you\'re Paralyzed, eat it: cure it.', { cures: ['paralysis'] }),
	berry('chestoberry', 'Chesto Berry', 'status', [{ op: 'cure' }], 'When you fall Asleep, eat it: wake up.', { cures: ['sleep'] }),
	berry('pechaberry', 'Pecha Berry', 'status', [{ op: 'cure' }], 'When you\'re Poisoned, eat it: cure it.', { cures: ['poison', 'toxic'] }),
	berry('rawstberry', 'Rawst Berry', 'status', [{ op: 'cure' }], 'When you\'re Burned, eat it: cure it.', { cures: ['burn'] }),
	berry('aspearberry', 'Aspear Berry', 'status', [{ op: 'cure' }], 'When you\'re Frozen, eat it: thaw.', { cures: ['freeze'] }),
	berry('liechiberry', 'Liechi Berry', 'quarter', [{ op: 'gain', cond: 'strength', n: 2 }], 'At a quarter HP, eat it: gain 2 Strength.', { tier: 'uncommon', price: 80 }),
	berry('ganlonberry', 'Ganlon Berry', 'quarter', [{ op: 'gain', cond: 'dexterity', n: 2 }], 'At a quarter HP, eat it: gain 2 Dexterity.', { tier: 'uncommon', price: 80 }),
	berry('salacberry', 'Salac Berry', 'quarter', [{ op: 'drawNext', n: 2 }], 'At a quarter HP, eat it: draw 2 more cards next turn.', { tier: 'uncommon', price: 80 }),
	// ------------------------------------------------ held items (stay)
	held('leftovers', 'Leftovers', 'rare', 'At the end of your turn, heal 6% of your max HP.', { triggers: [T('turnEnd', [{ op: 'heal', pct: 0.06 }])] }),
	held('choiceband', 'Choice Band', 'rare', 'Physical attacks deal 50% more. Each turn, you can play only the first attack you play.', { passive: [{ mod: 'dmgMult', x: 1.5, category: 'Physical' }, { mod: 'choiceLock' }] }),
	held('choicespecs', 'Choice Specs', 'rare', 'Special attacks deal 50% more. Each turn, you can play only the first attack you play.', { passive: [{ mod: 'dmgMult', x: 1.5, category: 'Special' }, { mod: 'choiceLock' }] }),
	held('choicescarf', 'Choice Scarf', 'rare', 'Draw 1 more card each turn. Each turn, you can play only the first attack you play.', { passive: [{ mod: 'drawMod', n: 1 }, { mod: 'choiceLock' }] }),
	held('lifeorb', 'Life Orb', 'rare', 'Your attacks deal 30% more. Whenever you play an attack, lose 5% of your max HP.', { passive: [{ mod: 'dmgMult', x: 1.3 }], triggers: [T('attackPlayed', [{ op: 'loseHp', pct: 0.05, to: 'self' }])] }),
	held('expertbelt', 'Expert Belt', 'uncommon', 'Super-effective attacks deal 20% more.', { passive: [{ mod: 'dmgMult', x: 1.2, vs: 'superEffective' }] }),
	held('muscleband', 'Muscle Band', 'common', 'Physical attacks deal 10% more.', { passive: [{ mod: 'dmgMult', x: 1.1, category: 'Physical' }] }),
	held('wiseglasses', 'Wise Glasses', 'common', 'Special attacks deal 10% more.', { passive: [{ mod: 'dmgMult', x: 1.1, category: 'Special' }] }),
	held('focussash', 'Focus Sash', 'uncommon', 'At full HP, a hit that would knock you out leaves you at 1 HP.', { passive: [{ mod: 'surviveHit', ifFullHp: true }] }),
	held('rockyhelmet', 'Rocky Helmet', 'uncommon', 'Whenever a Physical attack hits you, deal 4 damage to the attacker.', { triggers: [T('attacked', [{ op: 'dmg', n: 4 }], { if: { category: 'Physical' } })] }),
	held('assaultvest', 'Assault Vest', 'uncommon', 'Take 20% less Special damage.', { passive: [{ mod: 'takenMult', x: 0.8, category: 'Special' }] }),
	held('quickclaw', 'Quick Claw', 'uncommon', 'Every third turn, gain 1 energy.', { triggers: [T('turnStart', [{ op: 'energy', n: 1 }], { if: { every: 3 } })] }),
	held('kingsrock', 'King\'s Rock', 'uncommon', 'Every fourth attack you play applies 1 Flinch.', { triggers: [T('attackPlayed', [{ op: 'apply', cond: 'flinch', n: 1, to: 'target' }], { every: 4 })] }),
	held('scopelens', 'Scope Lens', 'uncommon', 'Every fifth hit is a critical hit (x1.5).', { passive: [{ mod: 'crit', every: 5, x: 1.5 }] }),
	held('brightpowder', 'Bright Powder', 'common', 'At the start of your turn, gain 3 Block.', { triggers: [T('turnStart', [{ op: 'block', n: 3 }])] }),
	held('mentalherb', 'Mental Herb', 'common', 'You can\'t be Taunted, Disabled, Encored or Tormented.', { passive: ['taunt', 'disable', 'encore', 'torment'].map((cond) => ({ mod: 'noCond', cond })) }),
	held('covertcloak', 'Covert Cloak', 'common', 'Enemy attacks can\'t give you conditions.', { passive: [{ mod: 'noCond', cond: 'any', from: 'enemyAttack' }] }),
	held('safetygoggles', 'Safety Goggles', 'common', 'Weather doesn\'t hurt you, and powder cards don\'t affect you.', { passive: [{ mod: 'noWeatherDamage' }, { mod: 'immune', tag: 'powder' }] }),
	held('airballoon', 'Air Balloon', 'common', 'Immune to Ground attacks until you are hit.', { passive: [{ mod: 'immune', type: 'Ground', untilHit: true }] }),
	// ------------------------------------------------ type boosters
	...BOOST.map(([id, name, type]) => held(id, name, 'common', `${type} attacks deal 20% more.`, { type, passive: [{ mod: 'dmgMult', x: 1.2, type }] })),
];
export const ITEM = new Map(ITEMS.map((it) => [it.id, it]));
/** A fresh copy of an item for a Pokemon to hold (combat.js's item shape). */
export const itemOf = (id) => { const it = ITEM.get(id); return it ? structuredClone(it) : null; };
