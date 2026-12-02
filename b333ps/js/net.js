// b333ps/js/net.js — b333ps simulator's account glue: a drive is shown live to friends, and a friend's is watched, on
// the site's own live channel (micatro/js/net.js) over this game's actions:
//   publish-b333ps {snapshot?, label, seq, over, won}   -> the player's drive; presence 'b333ps:<label>'
//   b333ps-state   {username, seq}                      -> a FRIEND reads it
//   b333ps-save-get / b333ps-save-put {save}            -> the career, kept on the account as well as the device
// No replay is kept and nothing is wagered on a drive (owner, 2026-12-01). Nothing here throws into the game.
// Loaded only for a signed-in player or a watcher (city.js): someone playing signed out fetches none of it.
import * as MP from '/battlecards/mpmode.js';
import { startPublisher as micPublisher, startSpectate as micSpectate } from '../../micatro/js/net.js';

export const isLoggedIn = () => MP.hasToken();
export const myName = () => (MP.cachedState() && MP.cachedState().username) || null;
export const call = (action, body) => MP.call(action, body);

export const startPublisher = (getSnapshot, getLabel) => micPublisher(getSnapshot, getLabel, { action: 'publish-b333ps', noBets: true });
export const startSpectate = (username, handlers) => micSpectate(username, { ...handlers, action: 'b333ps-state' });
