// Marblefall's account glue (as Pair of Pears'): live broadcasting to friends and spectating reuse Micatro's publisher /
// spectator loops (micatro/js/net.js) over the game's own actions:
//   publish-marblefall {snapshot?, label, seq, over, won, replay?} -> the runner's view; presence 'marblefall:<label>'
//                      (the last push carries the run's ?replay= param: a spectator's end screen offers it)
//   marblefall-state   {username, seq}                             -> a FRIEND reads it
// Nothing here throws into the game.
import * as MP from '/battlecards/mpmode.js';
import { startPublisher as micPublisher, startSpectate as micSpectate } from '../../micatro/js/net.js';

export const isLoggedIn = () => MP.hasToken();
export const myName = () => MP.cachedState()?.username || null;
export const call = (action, body) => MP.call(action, body);
export const startPublisher = (getSnapshot, getLabel, more = {}) => micPublisher(getSnapshot, getLabel, { ...more, action: 'publish-marblefall' });   // (more.bet: spectator bets)
export const startSpectate = (username, handlers) => micSpectate(username, { ...handlers, action: 'marblefall-state' });
