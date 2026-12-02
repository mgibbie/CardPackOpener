// b333ps/js/sky.js — the day's weather, and the things that happen in it. (Plans/B333PS_SIMULATOR_PLAN.md stage 7:
// "Police, weather, events. Each begins and ends cleanly.") No DOM, no three.js: city.js draws the rain and tells the
// orders and the car what this says; a node test reads it.
//
// A day has no clock (owner, 2026-12-01), so the sky runs on the day's own ticks (orders.js O.clock: they cross to the
// next region with the day). What a day holds is decided by its number alone: the same day is the same everywhere.
//
//   planSky(day) -> { len (ticks: it comes round again), spells: [{ k, from, to }], events: [{ k, from, to, seed }] }
//       spells: 'rain' | 'fog' | 'snow', never two at once. events: 'rush' | 'trap', never two at once.
//       Day 1 has no weather: a first day is for learning the car.
//   skyAt(plan, tick) -> { weather ('clear' or a spell's k), event (null or its k), seed (the event's), pay, every, slow, grip, see, tint, dim, fall }
//       pay     orders offered now pay this many times more (bad weather and the rush both: everyone orders in)
//       every   the wait between offers is this many times as long (the rush: shorter)
//       slow    the app allows this many times the Speedy time (it knows the roads are bad)
//       grip    the tyres hold this much of what they do in the dry (car.js wetTune: wider turns, longer stops)
//       see     [near, far] how far the eye sees     tint: the sky's colour     dim: the light     fall: 'rain' | 'snow' | ''
//
// Every number here is a first guess: nobody has played with any of it.
import { rng } from './rig.js';

const F = Object.freeze;
export const CLEAR = F({ pay: 1, slow: 1, grip: 1, see: F([160, 520]), tint: '#8fd3ff', dim: 1, fall: '' });
export const SKY = F({
	LOOP: 20 * 60 * 60,                       // ticks before a day's sky comes round again
	DRY: 0.3,                                 // the share of days with no weather at all
	GAP: F([70, 160]), SPELL: F([60, 110]),   // seconds of clear between spells, and how long one lasts
	QUIET: F([100, 200]), EVENT: F([60, 90]), // the same for events
	FIRST: 45,                                // nothing begins in a day's first seconds
	WEATHER: F({
		rain: F({ odds: 0.5, pay: 1.25, slow: 1.1, grip: 0.5, see: F([90, 300]), tint: '#7f8b96', dim: 0.72, fall: 'rain', starts: 'Rain. Everyone is ordering in: orders pay more', ends: 'The rain has passed' }),
		fog: F({ odds: 0.25, pay: 1.1, slow: 1.15, grip: 1, see: F([26, 115]), tint: '#c3cacf', dim: 0.88, fall: '', starts: 'Fog off the bay. You cannot see the end of the street', ends: 'The fog has lifted' }),
		snow: F({ odds: 0.25, pay: 1.5, slow: 1.3, grip: 0.3, see: F([60, 220]), tint: '#dde4e8', dim: 0.95, fall: 'snow', starts: 'Snow! The bread and milk are already gone. Orders pay much more', ends: 'The snow has stopped' }),
	}),
	EVENTS: F({
		rush: F({ odds: 0.6, pay: 1.5, every: 0.4, starts: 'Dinner rush! More orders, and they pay more', ends: 'The rush is over' }),
		trap: F({ odds: 0.4, pay: 1, every: 1, starts: 'Speed trap reported', ends: 'The speed trap has packed up' }),
	}),
});
const pick = (table, x) => { let k = ''; for (k of Object.keys(table)) { x -= table[k].odds; if (x < 0) return k; } return k; };

export function planSky(day) {
	const r = rng(7919 * (day | 0) + 13), sec = ([lo, hi]) => Math.round((lo + r() * (hi - lo)) * 60), spells = [], events = [];
	const dry = r() < SKY.DRY || day <= 1;
	// (one kind of weather in a day, coming and going: a wet day is wet, a snow day is a snow day)
	const kind = pick(SKY.WEATHER, r());
	for (let t = SKY.FIRST * 60 + sec(SKY.GAP); !dry;) { const to = t + sec(SKY.SPELL); if (to > SKY.LOOP - 30 * 60) break; spells.push({ k: kind, from: t, to }); t = to + sec(SKY.GAP); }
	for (let t = SKY.FIRST * 60 + sec(SKY.QUIET), n = 0; ; n++) { const to = t + sec(SKY.EVENT); if (to > SKY.LOOP - 30 * 60) break; events.push({ k: pick(SKY.EVENTS, r()), from: t, to, seed: day * 100 + n }); t = to + sec(SKY.QUIET); }
	return { day, len: SKY.LOOP, spells, events };
}

export function skyAt(plan, tick) {
	const t = ((tick % plan.len) + plan.len) % plan.len, on = (list) => list.find((s) => t >= s.from && t < s.to) || null;
	const s = on(plan.spells), e = on(plan.events), w = s ? SKY.WEATHER[s.k] : CLEAR, ev = e ? SKY.EVENTS[e.k] : null;
	return { weather: s ? s.k : 'clear', event: e ? e.k : null, seed: e ? e.seed : 0, pay: w.pay * (ev ? ev.pay : 1), every: ev ? ev.every : 1, slow: w.slow, grip: w.grip, see: w.see, tint: w.tint, dim: w.dim, fall: w.fall };
}
