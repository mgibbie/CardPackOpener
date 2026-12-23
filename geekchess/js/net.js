// geekchess/js/net.js — Geek Chess's account glue (as Marblefall's): calls to the server, live broadcasting and spectating over
// Micatro's publisher / spectator loops:
//   publish-geekchess {snapshot?, label, seq, over, won, replay?} -> the player's view; presence 'geekchess:<label>' (the last
//                     push carries the run's ?replay= param)
//   geekchess-state   {username, seq}                             -> a FRIEND reads it
// Nothing here throws into the game.
import * as MP from '/battlecards/mpmode.js';
import { startPublisher as micPublisher, startSpectate as micSpectate } from '../../micatro/js/net.js';
export const isLoggedIn = () => MP.hasToken();
export const myName = () => MP.cachedState()?.username || null;
export const call = (action, body) => MP.call(action, body);
export const startPublisher = (getSnapshot, getLabel, more = {}) => micPublisher(getSnapshot, getLabel, { ...more, action: 'publish-geekchess' });   // (more.bet: spectator bets)
export const startSpectate = (username, handlers) => micSpectate(username, { ...handlers, action: 'geekchess-state' });
