// descent/js/net.js — Descent's account glue: live broadcasting to friends and spectating reuse Micatro's publisher /
// spectator loops (micatro/js/net.js) over the game's own actions:
//   publish-descent {snapshot?, label, seq, over, won, replay?} -> the runner's run; presence 'descent:<label>'
//                   (the snapshot is the run's save: a keyframe and the tape since; the watcher runs the same engine)
//   descent-state   {username, seq}                             -> a FRIEND reads it
// Nothing here throws into the game.
import * as MP from '/battlecards/mpmode.js';
import { startPublisher as micPublisher, startSpectate as micSpectate } from '../../micatro/js/net.js';

export const isLoggedIn = () => MP.hasToken();
export const myName = () => MP.cachedState()?.username || null;
export const call = (action, body) => MP.call(action, body);

export const startPublisher = (getSnapshot, getLabel, more = {}) => micPublisher(getSnapshot, getLabel, { ...more, action: 'publish-descent' });   // (more.bet: spectator bets, micatro/js/net.js)
export const startSpectate = (username, handlers) => micSpectate(username, { ...handlers, action: 'descent-state' });
