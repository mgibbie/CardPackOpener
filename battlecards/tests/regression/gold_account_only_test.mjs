// gold_account_only_test.mjs — signed in, gold is the account's, and the browser's own counter is not counted on
// (instinctgauntlet, 2026-11-13..17: eight reports that local card gold "rolled back" on a fresh session, 125 to 6,050 at a time,
// beside a much larger "on your account" balance: "two different balances coexist").
// Since 2026-11-13 the server pays a signed-in player's gold (game.js accountGold, the gold-earn action) and that is what packs
// are bought with. The browser's magepunk_cardgold_v1 is the OFFLINE wallet; it went on adding signed-in rewards that were
// never saved to the account, so a fresh session showed it back at its last saved value.
//   * offline: earnGold counts on the browser's wallet, as before
//   * signed in (goldIsAccounts(true), set by game.js from MP_ON): earnGold leaves it exactly as it was
//   * game.js tells collection.js which it is, right where it decides MP_ON
//   node battlecards/tests/regression/gold_account_only_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };

const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
const Col = await import('../../collection.js');

mem.set('magepunk_cardgold_v1', '47250');
Col.earnGold(100);
A(Col.getGold() === 47350, 'offline: a reward is counted on the browser wallet (47,250 + 100)', Col.getGold());

A(typeof Col.goldIsAccounts === 'function', 'collection.js can be told gold is the account\'s');
Col.goldIsAccounts(true);
for (const n of [25, 100, 1000, 6050]) Col.earnGold(n);
A(mem.get('magepunk_cardgold_v1') === '47350', 'signed in: rewards leave the browser wallet exactly as it was (the account is paid instead)', mem.get('magepunk_cardgold_v1'));
Col.goldIsAccounts(false);
Col.earnGold(50);
A(Col.getGold() === 47400, 'signed out again: the wallet counts once more');

const game = fs.readFileSync(path.join(HERE, '../../game.js'), 'utf8');
A(/export const MP_ON = MPX\.mpMode\(\);\s*\r?\nCol\.goldIsAccounts\(MP_ON\);/.test(game), 'game.js sets it from MP_ON, where MP_ON is decided');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
