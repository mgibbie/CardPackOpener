// inkwell_words.mjs — builds Inkwell's dictionary (inkwell/data/words_v1.txt) from the ENABLE word list (public
// domain): the words of 2 to 8 letters, a-z only, less a short list of slurs a watcher should not be shown.
//   node tools/inkwell_words.mjs <path to enable1.txt>
// The file is versioned by name: a run records the dictionary it was played with, so a replay checks the same words.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2];
if (!src) { console.error('usage: node tools/inkwell_words.mjs <enable1.txt>'); process.exit(1); }
// (kept rot13, so the list itself is not spelled out in the repository)
const rot13 = (s) => s.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 97 + 13) % 26) + 97));
const BLOCK = new Set(['avttre', 'avttref', 'snttbg', 'snttbgf', 'snt', 'sntf', 'xvxr', 'xvxrf', 'fcvp', 'fcvpf', 'jbc', 'jbcf', 'pbba', 'pbbaf', 'puvax', 'puvaxf', 'qntb', 'qntbf', 'xvxrf', 'uroe', 'uroerf', 'lvq', 'lvqf', 'tbbx', 'tbbxf', 'qlxr', 'qlxrf', 'ergneq', 'ergneqf', 'genaal', 'phag', 'phagf'].map(rot13));
const words = fs.readFileSync(src, 'utf8').split(/\r?\n/).map((w) => w.trim().toLowerCase()).filter((w) => /^[a-z]{2,8}$/.test(w) && !BLOCK.has(w));
const out = [...new Set(words)].sort();
fs.writeFileSync(path.join(ROOT, 'inkwell/data/words_v1.txt'), out.join('\n') + '\n');
const by = {}; for (const w of out) by[w.length] = (by[w.length] || 0) + 1;
console.log(out.length + ' words', JSON.stringify(by));
