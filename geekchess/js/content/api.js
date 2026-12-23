// geekchess/js/content/api.js — the engine's helpers that items may call during a match (engine.js fills this in as it loads).
// Content imports this, never engine.js: no import cycle, whichever module loads first.
export const API = { attacked: null, around: null };
