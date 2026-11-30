// descent/js/boot.js — the page's first script: which Descent is this?
//   /descent/                    the game (main.js)
//   /descent/?replay=<run>       a finished run, played back (watch.js)
//   /descent/?spectate=<friend>  a friend's run, live (watch.js)
const params = new URLSearchParams(location.search);
const mode = params.get('replay') ? 'replay' : params.get('spectate') ? 'spectate' : 'play';
if (mode === 'play') import('./main.js?v=21');
else import('./watch.js?v=11').then((W) => W.start(mode, params));
