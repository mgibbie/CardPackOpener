// bubblebop_modcards_others_test.mjs — the TEN MODS OF STAGE 3 THAT NEEDED NO RULING (Plans/BUBBLEBOP_MODS_OTHERS.md; owner,
// 2026-12-11: "clean ten first"): every joker and consumable of each plays a blind on the board, and the bot plays whole
// runs with all ten on (bubblebop_modcards_lib.mjs).
//   node overworld/tests/bubblebop_modcards_others_test.mjs
import { playPart } from './bubblebop_modcards_lib.mjs';
const CLEAN_TEN = ['riskofjesters', 'sylviesilly', 'milatro', 'mikas', 'olympus', 'inscrybed', 'tagteam', 'smirkeo', 'altavista', 'autumnmood'];
await playPart(1, 1, CLEAN_TEN, 8);
