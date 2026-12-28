// braille.js — the walls written in dots: the SEALED CHAMBER and the three tombs of HOENN; MT. EMBER's RUBY PATH, RUIN
// VALLEY and the DOTTED HOLE of the SEVII ISLANDS. Their scripts lost the command that shows them (tools/import_hoenn_lost.py).
//
// A script names a wall (`msg` with the source's own label) and events.js asks here what it says: Unicode braille, which
// the text box draws as raised dots itself (dialog.js), so no font needs to have it. The walls of the two places that teach
// the alphabet show each letter beside its dots; every other one you read.
const DOTS = { A: 1, B: 12, C: 14, D: 145, E: 15, F: 124, G: 1245, H: 125, I: 24, J: 245, K: 13, L: 123, M: 134, N: 1345, O: 135,
	P: 1234, Q: 12345, R: 1235, S: 234, T: 2345, U: 136, V: 1236, W: 2456, X: 1346, Y: 13456, Z: 1356, ',': 2, '.': 256 };
const cell = ch => String.fromCharCode(0x2800 + [...String(DOTS[ch] || '')].reduce((m, d) => m | 1 << d - 1, 0));
const isCell = ch => ch >= '\u2800' && ch <= '\u28ff';

const LETTERS = { ABC: 'ABC', DEF: 'DEF', GHI: 'GHI', JKL: 'JKL', MNO: 'MNO', PQRS: 'PQRS', TUV: 'TUV', WXYZ: 'WXYZ', Comma: ',', Period: '.' };
// (what the long ones say is our own wording of it)
const WALLS = {
	GoUpHere: 'GO UP HERE.', DigHere: 'DIG HERE.',
	InThisCaveWeHaveLived: 'THIS CAVE\nWAS OUR HOME.',
	WeOweAllToThePokemon: 'ALL WE HAD,\nPOKEMON GAVE.',
	ButWeSealedThePokemonAway: 'YET WE SHUT\nTHEM AWAY.',
	WeFearedIt: 'WE WERE\nAFRAID.',
	ThoseWithCourageHope: 'COME, IF YOU\nARE BRAVE.\nCOME, IF YOU\nSTILL HOPE.',
	OpenDoorEternalPokemonWaits: 'A DOOR OPENS.\nONE WHO NEVER\nDIES IS THERE.',
	FirstWailordLastRelicanth: 'WAILORD GOES\nFIRST OF ALL.\nRELICANTH\nGOES LAST.',
	UseRockSmash: 'TWO TO THE\nLEFT.\nTWO DOWN.\nROCK SMASH.',
	RunLapAroundWall: 'KEEP BY THE\nWALL.\nGO AROUND\nIT ONCE.',
	ShineInTheMiddle: 'YOU WHO COME\nAFTER US,\nBRING LIGHT TO\nTHE CENTER.',
	Up: 'UP', Down: 'DOWN', Left: 'LEFT', Right: 'RIGHT', Cut: 'CUT',
	Everything: 'ALL THINGS', HasMeaning1: 'MATTER.', Existence: 'TO BE HERE', HasMeaning2: 'MATTERS.', BeingAlive: 'TO LIVE',
	HasMeaning3: 'MATTERS.', HaveDreams: 'DREAM ON.', UsePower: 'BE STRONG.',
	LetTheTwo: 'BRING TWO', Glittering: 'SHINING', Stones: 'STONES.', OneInRed: 'ONE IS RED.', OneInBlue: 'ONE IS BLUE.',
	ConnectThe: 'THEY JOIN', Past: 'THE PAST.', TwoFriends: 'TWO WHO', Sharing: 'SHARE', PowerOpen: 'IT OPEN', AWindowTo: 'THE WAY TO',
	ANewWorld: 'A NEW LAND', ThatGlows: 'FULL OF LIGHT.', TheNext: 'ANOTHER', WorldWaits: 'WORLD IS', ForYou: 'YOURS.',
};

// what the wall of that label says, or null: it is no wall
export function brailleText(label) {
	const name = /(?:_Braille_|^Braille_Text_)(\w+)$/.exec(label)?.[1];
	if (LETTERS[name]) return [...LETTERS[name]].map(ch => `${cell(ch)} ${ch}`).join('   ');
	return WALLS[name] ? WALLS[name].replace(/[^\n]/g, cell) : null;
}
export const hasBraille = line => [...line].some(isCell);

// one line of the text box: cells as raised dots (their empty places faint), anything between them as letters
export function drawBrailleLine(ctx, line, x, y, u) {
	const ink = ctx.fillStyle, r = 3.1 * u, step = 8 * u;
	for (const ch of line) {
		if (!isCell(ch)) { ctx.fillText(ch, x, y); x += ctx.measureText(ch).width; continue; }
		const bits = ch.charCodeAt(0) - 0x2800;
		if (bits) for (let d = 0; d < 6; d++) {
			const up = bits >> d & 1;
			ctx.globalAlpha = up ? 1 : 0.22;
			ctx.fillStyle = ink;
			ctx.beginPath();
			ctx.arc(x + r + (d > 2 ? step : 0), y - 17 * u + d % 3 * step, up ? r : r * 0.45, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.globalAlpha = 1;
		x += 26 * u;
	}
}
