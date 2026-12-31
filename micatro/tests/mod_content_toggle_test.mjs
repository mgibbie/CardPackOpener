import assert from 'node:assert/strict';
import { loadMods, modOptionList } from '../js/mods/index.js';
import { newRun } from '../js/engine/run.js';
import { G, P_CENTER_POOLS, P_CENTERS, Card } from '../js/engine/core.js';
import { Tag, add_tag } from '../js/engine/tag.js';
await loadMods(['tagteam']);
const key = 'j_snoresville_tag_team';
assert(modOptionList('tagteam').some((o) => o.key === 'content:' + key && o.default === true));
newRun({ seed: 'TOGGLE', mods: ['tagteam'], modOptions: { tagteam: { ['content:' + key]: false } } });
assert(!P_CENTER_POOLS.Joker.some((c) => c.key === key));
const card = new Card(null, P_CENTERS.j_joker);
card.set_ability(P_CENTERS[key], true);
assert.equal(card.config.center.key, 'j_joker', 'disabled center cannot be introduced by transformation');
const forced = new Card(null, P_CENTERS[key]);
forced.add_to_deck(); G.jokers.emplace(forced);
assert(!forced.added_to_deck && !G.jokers.cards.includes(forced), 'directly constructed disabled content cannot enter the run');
newRun({ seed: 'TOGGLE', mods: ['tagteam'] });
assert(P_CENTER_POOLS.Joker.some((c) => c.key === key));
await loadMods(['mikas', 'betmma']);
for (const id of ['mikas', 'betmma']) {
  const entries = modOptionList(id).filter((o) => o.key.startsWith('content:'));
  const types = new Set();
  const disabled = {};
  for (const option of entries) {
    const center = P_CENTERS[option.key.slice(8)];
    if (center && ['Joker', 'Tarot', 'Spectral', 'Voucher'].includes(center.set) && !types.has(center.set)) {
      disabled[option.key] = false; types.add(center.set);
    }
  }
  assert(types.size > 0, `${id} exposes individual content`);
  newRun({ seed: 'TOGGLE', mods: [id], modOptions: { [id]: disabled } });
  for (const option of Object.keys(disabled)) {
    const center = P_CENTERS[option.slice(8)];
    assert(!(P_CENTER_POOLS[center.set] || []).includes(center), `${option} removed from its pool`);
  }
}
await loadMods(['bunco']);
const tag = modOptionList('bunco').find((o) => o.label.startsWith('Tag:'));
assert(tag, 'Bunco exposes individual tags');
newRun({ seed: 'TOGGLE', mods: ['bunco'], modOptions: { bunco: { [tag.key]: false } } });
assert(!P_CENTER_POOLS.Tag.some((c) => c.key === tag.key.slice(8)), 'disabled tag is excluded from its pool');
add_tag(new Tag(tag.key.slice(8)));
assert(!G.GAME.tags.some((t) => t.key === tag.key.slice(8)), 'disabled tag cannot be directly added');
console.log('Mod center switch: default on, disabled pool, and subsequent enabled run passed');
