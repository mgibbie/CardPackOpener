// flatlands/js/net.js — Flatlands' account glue: live broadcasting to friends and spectating reuse Micatro's
// publisher / spectator loops (micatro/js/net.js) over the game's own actions:
//   publish-flatlands {snapshot?, label, seq, over, won, replay?} -> the player's world; presence 'flatlands:<label>'
//   flatlands-state   {username, seq}                             -> a FRIEND reads it
//   flatlands-marks   {marks}                                     -> the milestones this account has been paid for
// Nothing here throws into the game.
import * as MP from '/battlecards/mpmode.js';
import { startPublisher as micPublisher, startSpectate as micSpectate } from '../../micatro/js/net.js';

export const isLoggedIn = () => MP.hasToken();
export const myName = () => MP.cachedState()?.username || null;
export const call = (action, body) => MP.call(action, body);

export const startPublisher = (getSnapshot, getLabel) => micPublisher(getSnapshot, getLabel, { action: 'publish-flatlands', noBets: true });   // (no bets are taken on Flatlands: owner, 2026-12-01)
export const startSpectate = (username, handlers) => micSpectate(username, { ...handlers, action: 'flatlands-state' });
