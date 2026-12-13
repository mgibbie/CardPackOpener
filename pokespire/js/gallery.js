// gallery.js — THE CARD GALLERY (pokespire/cards.html): every Pokespire card, to look over before the game is built (owner,
// 2026-12-12: "make a card for every Pokémon move & ability before we start developing the game more"). Read only.
import { MOVE_CARDS, ABILITY_CARDS } from './cards.js';

const TYPE_HEX = { Normal: '#a8a77a', Fire: '#ee8130', Water: '#6390f0', Electric: '#d9b100', Grass: '#7ac74c', Ice: '#68c6c3', Fighting: '#c22e28', Poison: '#a33ea1', Ground: '#c9a24b', Flying: '#a98ff3', Psychic: '#f95587', Bug: '#a6b91a', Rock: '#b6a136', Ghost: '#735797', Dragon: '#6f35fc', Dark: '#705746', Steel: '#8a8ab0', Fairy: '#d685ad' };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $ = (s) => document.querySelector(s);
let tab = 'moves';
try { const t = localStorage.getItem('pokespire_gallery_tab'); if (t === 'abilities') tab = t; } catch (e) { /* no storage */ }

const types = [...new Set(MOVE_CARDS.map((c) => c.type))].filter(Boolean).sort();
for (const t of types) $('#ps-type').insertAdjacentHTML('beforeend', `<option>${esc(t)}</option>`);

function cardHtml(c, ability) {
	const hex = TYPE_HEX[c.type] || '#5a6b70', kind = ability ? 'power' : c.kind;
	const badges = [ability ? 'Ability' : '', c.from === 'curated' ? 'Hand-made' : 'By rule', c.assumed ? 'Assumed' : '', c.exhaust ? 'Exhaust' : ''].filter(Boolean);
	return `<article class="ps-card k-${esc(kind)}${c.assumed ? ' is-assumed' : ''}" style="--tc:${hex}" data-id="${esc(c.id)}">
		<div class="ps-cost" aria-label="Costs ${c.cost} energy">${ability ? (c.cost != null ? c.cost : '') : c.cost}</div>
		<h3 class="ps-name">${esc(c.name)}</h3>
		<div class="ps-line">${ability ? 'Power · innate' : `${esc(c.type)} ${esc(kind)}`}${!ability && c.target === 'allEnemies' ? ' · all enemies' : ''}</div>
		<p class="ps-text">${esc(c.text)}</p>
		<div class="ps-badges">${badges.map((b) => `<span class="ps-badge">${esc(b)}</span>`).join('')}</div>
		${c.note ? `<details class="ps-note"><summary>In the game</summary><p>${esc(c.note)}</p></details>` : ''}
	</article>`;
}
function draw() {
	const q = $('#ps-q').value.trim().toLowerCase(), ty = $('#ps-type').value, ki = $('#ps-kind').value, co = $('#ps-cost').value, fr = $('#ps-from').value;
	const ability = tab === 'abilities', list = ability ? ABILITY_CARDS : MOVE_CARDS;
	for (const el of [$('#ps-type'), $('#ps-kind')]) el.disabled = ability;
	const shown = list.filter((c) => (!q || (c.name + ' ' + c.text).toLowerCase().includes(q)) && (ability || !ty || c.type === ty) && (ability || !ki || c.kind === ki) && (co === '' || String(c.cost) === co)
		&& (!fr || (fr === 'assumed' ? c.assumed : c.from === fr))).sort((a, b) => a.name.localeCompare(b.name));
	$('#ps-grid').innerHTML = shown.map((c) => cardHtml(c, ability)).join('') || '<p class="ps-none">No card matches.</p>';
	$('#ps-count').textContent = `${MOVE_CARDS.length} move cards and ${ABILITY_CARDS.length} ability cards · showing ${shown.length}`;
	for (const b of document.querySelectorAll('[data-tab]')) { const on = b.dataset.tab === tab; b.className = 'bal-btn ' + (on ? 'bal-blue' : 'bal-grey'); b.setAttribute('aria-selected', on ? 'true' : 'false'); }
}
for (const b of document.querySelectorAll('[data-tab]')) b.addEventListener('click', () => { tab = b.dataset.tab; try { localStorage.setItem('pokespire_gallery_tab', tab); } catch (e) { /* no storage */ } draw(); });
for (const s of ['#ps-q', '#ps-type', '#ps-kind', '#ps-cost', '#ps-from']) $(s).addEventListener('input', draw);
draw();
window.__pokespireGallery = { moves: MOVE_CARDS.length, abilities: ABILITY_CARDS.length };
