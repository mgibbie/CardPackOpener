// geekchess/js/ai_worker.js — runs the opponent (ai.js) off the page's thread, so the board never freezes while it thinks.
//   page: const w = new Worker('/geekchess/js/ai_worker.js', { type: 'module' });
//         w.postMessage({ id, state, level, seed });  w.onmessage = (e) => e.data  // { id, action }
import { choose } from './ai.js';
self.onmessage = (e) => {
	const { id, state, level, seed } = e.data;
	self.postMessage({ id, action: choose(state, { level, seed }) });
};
