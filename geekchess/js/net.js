// geekchess/js/net.js — Geek Chess's account glue (as Marblefall's): calls to the server, and (stage 6) live broadcasting and
// spectating over Micatro's publisher / spectator loops. Nothing here throws into the game.
import * as MP from '/battlecards/mpmode.js';
export const isLoggedIn = () => MP.hasToken();
export const myName = () => MP.cachedState()?.username || null;
export const call = (action, body) => MP.call(action, body);
