// descent/js/boot.js — the page's first script: which Descent is this?
//   /descent/                    the game (main.js)
//   /descent/?replay=<run>       a finished run, played back (watch.js)
//   /descent/?spectate=<friend>  a friend's run, live (watch.js)
//   /descent/?coop=1             play together: make or join a room (coopmode.js)
//   /descent/?room=<CODE>        play together: that room
const params = new URLSearchParams(location.search);
const mode = params.get('replay') ? 'replay' : params.get('spectate') ? 'spectate' : params.get('room') || params.get('coop') ? 'coop' : 'play';
if (mode === 'play') import('./main.js?v=22');
else if (mode === 'coop') import('./coopmode.js?v=1').then((C) => C.start(params));
else import('./watch.js?v=12').then((W) => W.start(mode, params));
