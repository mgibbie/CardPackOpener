// names.mjs: every name the kit makes is made here. Names go into players' saves: they are made of words, never of numbers of lines.
import { Refusal } from './read.mjs';

const refuse = (at, code, msg) => { throw new Refusal(at, code, msg); };
const bare = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/♀/g, ' F').replace(/♂/g, ' M');
/** How two words are compared: no capitals, spaces, dashes, dots, quotes or accents. */
export const norm = s => bare(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const parts = s => bare(s).replace(/['’.]/g, '').split(/[^A-Za-z0-9]+/).filter(Boolean);
/** Santalune City -> SANTALUNE_CITY */
export const key = s => parts(s).join('_').toUpperCase();
/** Santalune City -> SantaluneCity ; SHAUNA -> Shauna ; B1F -> B1F */
export const stem = s => parts(s).map(w => (/^[A-Z]{2,}$/.test(w) ? w[0] + w.slice(1).toLowerCase() : w[0].toUpperCase() + w.slice(1))).join('');

// names the engine gives a meaning of its own (DESIGN 5.1): none can arise from the prefixes, so this only guards
export const badLabel = l => /Radio$/.test(l) || /^(Sn_)?BattleFrontier_|^TrainerHill_|_BattleTent/.test(l);
export const badFlag = f => /^FLAG_DECORATION_|^FLAG_HIDE_SECRET_BASE|^FLAG_HIDE_.*KECLEON/.test(f);

export class Namer {
	constructor(R, Rs) { this.R = R; this.Rs = Rs; this.kept = new Map(); this.renamed = new Map(); this.used = new Set(); }
	/** The name that goes out: the old one, where region.txt says `renamed OLD -> NEW`. */
	as(name) { const old = this.renamed.get(name); if (old) this.used.add(name); return old || name; }
	/** A name that lives in saves or names a file. `what` is the thing itself; two things may not share a name. */
	keep(name, what, at, say) {
		const use = this.as(name), had = this.kept.get(use);
		if (had && had.what !== what) return { name: use, clash: had };
		this.kept.set(use, { what, at, say });
		return { name: use };
	}
	/** The same, but a shared name is a refusal. `say` is how the writer knows the thing. */
	own(name, what, at, say) {
		const r = this.keep(name, what, at, say), o = r.clash;
		if (o) refuse(at, 'O2', `${say} and ${o.say || 'another thing'} (${o.at?.file}:${o.at?.line}) would share one name (${r.name}); use other words`);
		return r.name;
	}
	map(place, room) { return `MAP_${this.R}_${key(place)}${room ? '_' + key(room) : ''}`; }
	stem(place, room) { return `${this.Rs}${stem(place)}${room ? '_' + stem(room) : ''}`; }
	event(w) { return `FLAG_${this.R}_EV_${key(w)}`; }
	badge(n) { return `FLAG_${this.R}_BADGE_${n}`; }
	never() { return `FLAG_${this.R}_NEVER`; }
	flag(kind, ...words) { return `FLAG_${this.R}_${[kind, ...words].filter(Boolean).map(key).join('_')}`; }
	temp(...words) { return `FLAG_TEMP_${this.R}_${words.filter(Boolean).map(key).join('_')}`; }
	vari(...words) { return `VAR_${this.R}_${words.filter(Boolean).map(key).join('_')}`; }
	tempVar(...words) { return `VAR_TEMP_${this.R}_${words.filter(Boolean).map(key).join('_')}`; }
	trainer(...words) { return `TRAINER_${this.R}_${words.filter(Boolean).map(key).join('_')}`; }
	local(...words) { return `LOCALID_${this.R}_${words.filter(Boolean).map(key).join('_')}`; }
}
