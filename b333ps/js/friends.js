// b333ps/js/friends.js — the friends who are on his songs, and asking them to the studio. (Owner, 2026-12-06: "songs
// with featured artists you have to pick them up and bring them to the studio".) No DOM: a tree (talk.js) for one of them.
//
//   friendTree(name, ctx) -> a tree     ctx { left(name) -> songs with them still to record, crew() -> who is riding
//       with him, join(name), leave(name), room -> how many fit }
export function friendTree(name, ctx) {
	const along = () => ctx.crew().includes(name);
	return {
		who: name, start: 'hi',
		nodes: {
			hi: {
				says: () => (along() ? 'I\'m in. Drive. And put something good on.' : ctx.left(name) > 0 ? 'Beeps! You heading to the studio? We\'ve still got ' + ctx.left(name) + ' to lay down.' : 'We cut everything we wrote. I\'m proud of us. Go drink some water.'),
				choices: () => {
					const out = [];
					if (!along() && ctx.left(name) > 0) out.push({ text: 'Come to the studio with me', to: 'hi', needs: () => (ctx.crew().length >= ctx.room ? 'The car is full' : true), does: () => { ctx.join(name); return name + ' is riding with you'; } });
					if (along()) out.push({ text: 'Not today after all', to: 'hi', does: () => { ctx.leave(name); return name + ' got out'; } });
					out.push({ text: 'Later' });
					return out;
				},
			},
		},
	};
}
