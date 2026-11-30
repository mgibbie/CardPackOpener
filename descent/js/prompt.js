// Descent: the words of the prompt at the adventurer's feet (a door, a counter, a chest, something to pick up), named
// for the buttons in hand. The solo page and the co-op page both show it.
//   promptFor(s, source) -> { text, door }     source: 'keys' | 'pad' | 'touch'; door: something here answers to Door
import { keyLabel } from '/site/input.js';
import * as E from './engine.js';
import { thingToPick } from './things.js';
import { TD } from './trade.js';

export function promptFor(s, source) {
	const at = E.doorAt(s);
	return { text: words(s, source, at), door: !!at };
}
function words(s, source, at) {
	if (s.lock > 0) return '';
	if (!at) {   // something to pick up at your feet (and empty hands)?
		if (s.p.hold || s.p.mode === 'stun' || !thingToPick(s)) return '';
		return (source === 'touch' ? 'Down + Swing' : source === 'pad' ? 'Down + B' : keyLabel('down').split('/')[0] + ' + ' + keyLabel('cancel')) + '  Pick up';
	}
	const gold = (n) => n.toLocaleString('en') + ' gold';
	const what = at.kind === 'exit' ? (at.to === 'archive' ? 'Open the sealed door' : at.to ? 'Go down to ' + E.AREAS[at.to].name.replace(/^The /, 'the ') : 'Go deeper')
		: at.kind === 'sealed' ? 'Sealed'
		: at.kind === 'buy' ? (s.p.gold >= at.th.price ? 'Buy ' + TD.ITEMS[at.th.it].name + ' · ' + gold(at.th.price) : TD.ITEMS[at.th.it].name + ' cost ' + gold(at.th.price))
		: at.kind === 'chest' ? 'Open' : at.kind === 'crypt' ? 'Open the crypt' : at.kind === 'ride' ? 'Ride' : at.kind === 'off' ? 'Get off'
		: s.layer ? 'Step back out' : at.door && at.door.kind === 'stall' ? 'Step behind (a stall)' : 'Step behind';
	return (source === 'touch' ? '🚪' : source === 'pad' ? 'R' : keyLabel('next')) + '  ' + what;
}
