// fight_replay_label_test.mjs — a run's fight replay is labelled for ITS fight (instinctgauntlet, 2026-11-17: "Lorequest fight replay
// metadata labels a won Nissa fight as a loss").
// The label ("Fight N — <enemy> (win|loss)") was worked out after the tape's upload, from the run as it then stood. A slow upload
// (the tester often had server trouble) finished after the run had moved on: the previous fight's tape, a loss, took the next
// fight's number and enemy, "Fight 8 — Nissa (loss)", though Fight 8 against Nissa was won. Now finalizeReplay works it out at
// once, while the run still names this fight (recordRunResult only marks a pending result; it moves no counter), and hands it on.
//   node battlecards/tests/regression/fight_replay_label_test.mjs
import fs from 'fs';
import * as RunRep from '../../runreplay.js';

let pass = 0, fail = 0;
const ok = (l, c, x) => { if (c) { pass++; console.log('ok  - ' + l); } else { fail++; console.log('FAIL: ' + l + (x != null ? '  ' + JSON.stringify(x) : '')); } };
const src = fs.readFileSync(new URL('../../game_replays.js', import.meta.url), 'utf8');

const fin = src.slice(src.indexOf('export function finalizeReplay'), src.indexOf('export async function stashRunFightReplay'));
ok('finalizeReplay works the label out before the upload starts, and hands it on', /label = RunRep\.fightLabel\(run, result\)/.test(fin) && /stashRunFightReplay\(result, label\)/.test(fin), fin.slice(0, 200));
const stash = src.slice(src.indexOf('export async function stashRunFightReplay'));
const uploadAt = stash.indexOf('uploadReplay('), useAt = stash.indexOf('label: label ||');
ok("the upload's own handler uses that label, and only falls back to the run as it then stands", uploadAt > 0 && useAt > uploadAt, { uploadAt, useAt });

// the label itself: the run at 5 wins / 2 losses, its enemy Nissa, is at Fight 8
ok('a run at 5W2L against Nissa labels "Fight 8 — Nissa (win)"', RunRep.fightLabel({ wins: 5, losses: 2, enemy: { name: 'Nissa' } }, 'win') === 'Fight 8 — Nissa (win)', RunRep.fightLabel({ wins: 5, losses: 2, enemy: { name: 'Nissa' } }, 'win'));
// and the case reported: an F7 loss labelled after the run moved to Fight 8 / Nissa would have read "Fight 8 — Nissa (loss)"
ok('(labelled late, the F7 loss would read "Fight 8 — Nissa (loss)": the report)', RunRep.fightLabel({ wins: 5, losses: 2, enemy: { name: 'Nissa' } }, 'loss') === 'Fight 8 — Nissa (loss)');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
