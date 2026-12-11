// glossary.js — THE BOARD'S WORDS for a card written for Balatro's hand (Plans/BUBBLEBOP_PLAN.md and
// Plans/BUBBLEBOP_MODS_PLAN.md, section 5): a discard is a Bomb, a discarded card is a bubble a Bomb clears, hand size is
// chain length, the cards held in hand are the ring round the chain. Applied to a mod's own text when a card is shown,
// and by tools/bubblebop_mods_table.mjs for the owner's review table: one rule set, so the table is what the game says.

/** The glossary, applied to a card's words. -> { text, changed } */
export function glossary(t) {
	let s = String(t || '');
	s = s.replace(/hand size/gi, 'chain length');
	s = s.replace(/(\d+) discards? remaining/gi, (m, n) => `${n} Bombs left`).replace(/discards? remaining/gi, 'Bombs left').replace(/remaining discards?/gi, 'Bombs left');
	s = s.replace(/([+-]\d+) discards?\b/gi, (m, n) => `${n} Bomb${Math.abs(+n) === 1 ? '' : 's'}`);
	s = s.replace(/each discarded ([^.,;(]*?)cards?\b/gi, (m, what) => `each ${what}bubble a Bomb clears`).replace(/discarded cards?/gi, 'bubbles a Bomb clears').replace(/cards? discarded/gi, 'bubbles a Bomb clears');
	s = s.replace(/first discard/gi, 'first Bomb').replace(/when discarded/gi, 'when a Bomb clears it').replace(/is discarded/gi, 'is cleared by a Bomb').replace(/are discarded/gi, 'are cleared by a Bomb');
	s = s.replace(/per discard\b/gi, 'per Bomb used').replace(/each discard\b/gi, 'each Bomb used').replace(/\bdiscards\b/gi, 'Bombs').replace(/\bdiscard\b/gi, 'Bomb');
	s = s.replace(/cards? held in hand/gi, (m) => (/cards/i.test(m) ? 'bubbles in the ring' : 'bubble in the ring')).replace(/held in hand/gi, 'in the ring').replace(/in your hand\b/gi, 'in the ring').replace(/\bin hand\b/gi, 'in the ring');
	return { text: s, changed: s !== String(t || '') };
}
