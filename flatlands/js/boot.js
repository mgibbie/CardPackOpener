// flatlands/js/boot.js — which Flatlands this page is: the game, a replay of it (?replay=<id>), or a friend's
// world watched live (?spectate=<user>). Only that one is loaded.
const params = new URLSearchParams(location.search);
const mode = params.get('replay') ? 'replay' : params.get('spectate') ? 'spectate' : 'play';
if (mode === 'play') import('./main.js?v=16');
else import('./watch.js?v=4').then((W) => W.start(mode, params));
