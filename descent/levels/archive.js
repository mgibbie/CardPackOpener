// descent/levels/archive.js — the Hidden Archive's rules for gen2.js (stage A4): laid over vaults.js (its rooms are the
// Vaults'). Nothing of the upper cave lives here; its wisps drift far from the entrance, its gold is worth twice as much,
// and the Seal of the Archive (the relic) lies at the farthest floor from the entrance.
export default String.raw`
// the gold budget (rules 13: about what the old levels gave): the templates' treasure is trimmed to it
\-gold_budget 25500

\%shop 0
\%key 1/3
\%treasure_big 0
\-treasure_val 1000
\-gold_mul 2
\-relic 1
\-wisps 3
\-wisp_far 12
\+rat 0
\+wing 0
\+spider 0
\+armour 0
\+maw 0
`;
