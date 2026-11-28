# tools/rainbowpets_gen_pets.py: writes rainbowpets/js/pets.js from the owner's Rainbow Pets sheet.
#   python tools/rainbowpets_gen_pets.py
# The Starters tab gives the 42 Pets (numbers 1-42, kept in order). The Gen 3 tab gives Pet Powers: a Gen 3 Pet that
# shares a Starter's name lends that Starter its powers (and its second form); one that does not is added after them
# (43 on), in sheet order. The sheet has each power's name and effect but NOT its color banner or its type: those are
# ASSUMED below (owner 2026-11-28: "make assumptions for color banner and type"). Change them here and re-run.
import csv, io, json, re, sys, urllib.request

SHEET = '12Q740cV8ZELmOIAugUmjp2mAscBjWrmmuJEJGmDLOOI'
TABS = {'starters': 1329886457, 'gen3': 390341559}
OUT = 'rainbowpets/js/pets.js'

# power name -> (type, banner). type: quick | constant | ifthen. banner: a Canvas color, or None (always on).
# The rules used to pick them: a Quick power's banner is a color 1 paint away and NOT the Pet's printed color (so it does
# not go off at the start); a power whose text already has its own condition ("If ... :") or that only makes sense at once
# after a transform has no banner; If/Then = the text has "If ...:", Constant = a lasting "can't" / "can", else Quick.
ASSUMED = {
	'Healing Sting': ('quick', 'R'), 'Health Care': ('constant', 'B'),
	'Darkness': ('ifthen', None), 'Helping Spores': ('quick', 'P'),
	'Normal Fire': ('quick', 'R'), 'Magic Fire': ('quick', 'P'), 'Magic Force Field': ('quick', None),
	'Healing Powers': ('quick', 'B'), 'Upstander': ('ifthen', 'P'),
	'Sweet Scent': ('ifthen', 'R'), 'Sunny Day': ('constant', 'O'),
	'Love Bomb': ('quick', 'G'), 'Teleportation': ('quick', 'B'), 'Sushi Bomb': ('quick', 'R'), 'Bamboo Sword': ('quick', 'O'),
	'Cloud Walk': ('quick', 'G'), 'Little footprints': ('ifthen', 'B'),
	'Ice Power': ('quick', 'B'), 'Egg Shell': ('ifthen', 'P'),
	'Earth Protector': ('ifthen', 'Y'), 'Dino Might': ('quick', 'G'),
	'Training Food Wizards': ('quick', 'G'), 'Ultimate Potion': ('quick', 'B'),
	'Hide': ('quick', 'G'), 'Secret Dance': ('ifthen', None),
	'Colorful Light': ('quick', 'R'), 'Sundown': ('quick', 'Y'), 'Shadow Sneak': ('constant', None), 'Dark Star Pattern': ('constant', 'P'),
	'Floating Carrot': ('quick', 'R'), 'Fly Around': ('constant', 'Y'),
	'Electric Force Field': ('ifthen', 'G'), 'Lightning Strike': ('quick', 'Y'), 'Bubble Charge': ('quick', None), 'Lightning Shield': ('ifthen', None),
}

def rows(gid):
	url = f'https://docs.google.com/spreadsheets/d/{SHEET}/export?format=csv&gid={gid}'
	with urllib.request.urlopen(url) as r: text = r.read().decode('utf8')
	return list(csv.reader(io.StringIO(text)))[1:]

def clean(s): return re.sub(r';t\b', "'t", (s or '').strip()).replace('beause', 'because').replace('’', "'")
def key(name): w = re.findall(r'[A-Za-z]+', name); return w[0].lower() + ''.join(x.capitalize() for x in w[1:])
def powers(r, at):
	out = []
	for i in (0, 2):
		name, text = clean(r[at + i]), clean(r[at + i + 1])
		if not name: continue
		if name not in ASSUMED: sys.exit(f'no assumed banner/type for the power "{name}": add it to ASSUMED')
		t, b = ASSUMED[name]
		p = {'key': key(name), 'name': name, 'text': text, 'type': t, 'banner': b}
		if 'transform' in text.lower(): p['transform'] = True
		out.append(p)
	return out

def pet(r):
	p = {'name': clean(r[1]), 'by': clean(r[2]), 'form': int(r[3] or 0), 'c': [r[4], r[5]]}
	pw = powers(r, 6)
	if pw: p['powers'] = pw
	if clean(r[10]): p['blurb'] = clean(r[10])
	if clean(r[11]):
		alt = {'name': clean(r[11]), 'c': [r[13], r[14]], 'powers': powers(r, 15)}
		if clean(r[19]): alt['blurb'] = clean(r[19])
		p['alt'] = alt
	return p

starters = [pet(r) for r in rows(TABS['starters']) if r[1].strip()]
gen3 = [pet(r) for r in rows(TABS['gen3']) if r[1].strip() and r[6].strip()]
byname = {p['name']: p for p in starters}
notes = []
for g in gen3:
	s = byname.get(g['name'])
	if s:   # (the Starter keeps its number and printed colors; it gains the powers, second form and blurb)
		if s['c'] != g['c'] or s['by'] != g['by']: notes.append(f"{g['name']}: Gen 3 says {g['by']} {'+'.join(g['c'])}, Starters {s['by']} {'+'.join(s['c'])}; kept the Starter's")
		s['powers'] = g['powers']
		if g.get('alt'): s['alt'] = g['alt']
		if g.get('blurb'): s['blurb'] = g['blurb']
	else: starters.append(g)
for c in (p['c'] + (p['alt']['c'] if p.get('alt') else []) for p in starters):
	for x in c:
		if x not in 'ROYGBPWK' or not x: sys.exit('a bad color: ' + repr(c))

lines = [f'\t{json.dumps(dict(n=i + 1, **p), ensure_ascii=False)},' for i, p in enumerate(starters)]
head = '''// pets.js — the Rainbow Pets (game by Daniel Espinoza). One row of the owner's sheet each: its number, its name, the
// young artist who made it (`by`), and its two printed color symbols. R O Y G B P are the rainbow; W is white, K black.
// `powers` are the full game's Pet Powers (played with the Pet Powers option): { key, name, text, type: quick | constant |
// ifthen, banner: the color that turns it on (null: always on), transform? }. `alt` is a 2-sided Pet's other form.
// The sheet gives powers' names and effects only: their banners and types are ASSUMED (tools/rainbowpets_gen_pets.py).
// GENERATED by tools/rainbowpets_gen_pets.py from the sheet (Starters + Gen 3 tabs); never edit a row by hand.
'''
body = 'export const PETS = Object.freeze([\n' + '\n'.join(lines) + "\n].map((p) => Object.freeze({ ...p, id: 'p' + p.n })));\nexport const petById = (id) => PETS.find((p) => p.id === id) || null;\n"
open(OUT, 'w', encoding='utf8', newline='\r\n').write(head + body)
print(len(starters), 'pets;', sum(1 for p in starters if p.get('powers')), 'with powers')
for n in notes: print('note:', n)
