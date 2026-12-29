// unova_walk_2_test.mjs — the second half of unova_walk_test.mjs: from the PWT to the HALL OF FAME, home with the captain,
// FLY in and out of UNOVA, and the League a second time. It starts from fixtures/unova_walk_half.json, which the first half
// checks is where it ends.
// Covers ow_unova.js, sailings.js, flydata.js, unova_lines.json and what tools/import_unova.py and unova_own.py make.
//   node overworld/tests/unova_walk_2_test.mjs
process.env.PART = '2';
await import('./unova_walk_test.mjs');
