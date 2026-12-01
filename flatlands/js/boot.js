// flatlands/js/boot.js — which Flatlands this page is: the game, or a friend's world watched live
// (?spectate=<user>). Only that one is loaded. (There are no replays: a link to one, from before, opens the game.)
const params = new URLSearchParams(location.search);
const mode = params.get('spectate') ? 'spectate' : 'play';
if (mode === 'play') import('./main.js?v=19');
else import('./watch.js?v=6').then((W) => W.start(mode, params));
