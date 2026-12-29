# import_trainer_tower.py — SEVEN ISLAND's TRAINER TOWER: its scripts, and who stands on each of its floors.
#
# Every floor runs the scripts of pokefirered's data/scripts/trainer_tower.inc, which no map file holds, so the import left
# the floors with no script at all; and the lobby's lost every `ttower_` command (the counter could not start a challenge).
# This puts both back, through tools/sinnoh_transpile.py, and works out the teams of the four challenges: the game keeps
# six POKeMON for each trainer and uses one, two or three of them by the floor (trainer_tower.c sSingleBattleChallengeMonIdxs
# and its two sisters), so only those are written. What the trainers SAY there is a string of e-Reader words; the port's
# own lines are in overworld/trainer_tower.js. No game text is written here.
#
#   python tools/import_trainer_tower.py [--check]       (MAGEPUNK66 set; --check writes nothing and fails on a difference)
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..'))
OUT = os.path.join(REPO, 'overworld', 'trainer_tower_data.json')
DECOMP = os.path.join(os.environ['MAGEPUNK66'], 'Reference', 'pokefirered')
os.environ['TRANSPILE_DECOMP'] = DECOMP
sys.path.insert(0, HERE)
import sinnoh_transpile as ST  # noqa: E402
T = ST.T

# ---- the scripts ----
# the names trainer_tower.inc gives to flags, vars and numbers (its `.equ`s and constants/trainer_tower.h)
NAMES = {
    'HIDE_TRAINER_DOUBLES1': 'FLAG_TEMP_2', 'HIDE_TRAINER_SINGLES': 'FLAG_TEMP_3', 'HIDE_TRAINER_KNOCKOUT': 'FLAG_TEMP_4',
    'HIDE_TRAINER_DOUBLES2': 'FLAG_TEMP_5', 'HIDE_OWNER': 'FLAG_TEMP_6',
    'DISABLE_SINGLES_TRIGGER': 'VAR_TEMP_E', 'DISABLE_DOUBLES_TRIGGER': 'VAR_TEMP_F',
    'CHALLENGE_TYPE_SINGLE': '0', 'CHALLENGE_TYPE_DOUBLE': '1', 'CHALLENGE_TYPE_KNOCKOUT': '2', 'CHALLENGE_TYPE_MIXED': '3',
    'CHALLENGE_STATUS_LOST': '0', 'CHALLENGE_STATUS_UNK': '1', 'CHALLENGE_STATUS_NORMAL': '2',
    'TRAINER_TOWER_TEXT_INTRO': '2', 'TRAINER_TOWER_TEXT_PLAYER_LOST': '3', 'TRAINER_TOWER_TEXT_PLAYER_WON': '4', 'TRAINER_TOWER_TEXT_AFTER': '5',
    'PLAYER_HAS_TWO_USABLE_MONS': '0',
}
TOKEN = re.compile(r'\b(' + '|'.join(sorted(NAMES, key=len, reverse=True)) + r')\b')
_open = T.open


def named(path, mode='r', **kw):
    f = _open(path, mode, **kw)
    text = '\n'.join(l for l in f.read().split('\n') if not re.match(r'\s*\.equ\b', l))
    return ST.io.StringIO(TOKEN.sub(lambda m: NAMES[m.group(1)], text))


T.open = named
_convert = T.convert
FACES = {'MOVEMENT_TYPE_FACE_' + d.upper(): d for d in ('down', 'up', 'left', 'right')}


def convert(cmd, args, pending):
    if cmd.startswith('ttower_'):
        return [{'op': 'special', 'name': 'TrainerTower', 'fn': cmd[7:], 'a': [int(a) if a.isdigit() else a for a in args]}]
    if cmd == 'special' and args[0] == 'CallTrainerTowerFunc':   # the second of two, whose number is in a var
        return [{'op': 'special', 'name': 'TrainerTower', 'fn': 'getspeech', 'a': []}]
    if cmd == 'setobjectmovementtype' and args[1] in FACES:
        return [{'op': 'face', 'who': args[0], 'dir': FACES[args[1]]}]
    return _convert(cmd, args, pending)


T.convert = convert
ENDS = ('end', 'return', 'goto')


def labels(path):
    unhandled = {}
    try:
        parsed, moves = T.parse_scripts(path, unhandled)
    except TypeError:
        parsed, moves = T.parse_scripts(path)
    out = T.transpile_map(parsed, moves, unhandled)
    names = [k for k in parsed if k in out and k != '__map__']
    for k, after in zip(names, names[1:]):   # a label with no end runs on into the next one
        last = parsed[k][-1][0] if parsed[k] else ''
        if out[k] and out[k][-1]['op'] not in ENDS and last != 'waitstate':
            out[k] = [*out[k], {'op': 'goto', 'label': after}]
    return out


shared = labels(os.path.join(DECOMP, 'data', 'scripts', 'trainer_tower.inc'))
first = {}   # 1F's file holds the scripts of the people on every floor
for f in ('1F', '2F', 'Roof', 'Elevator', 'Lobby'):
    first[f] = labels(os.path.join(DECOMP, 'data', 'maps', 'TrainerTower_' + f, 'scripts.inc'))


def step(d, mode='walk'):
    return {'dir': d, 'mode': mode}


# a movement here runs on into the next one, and the transpiler reads one label of it: the four that do, whole
STEPS = {
    'TrainerTower_Movement_SingleTrainerApproach': [step('left')] * 4,
    'TrainerTower_Movement_RightKnockoutTrainerApproach': [step('left')] * 3,
    'TrainerTower_Movement_DoublesTrainer2OutOfWay': [step('right'), step('up'), step('down', 'face')],
}
# lines and calls the port has no use for: a var for a function number, the bag pocket's name, its text colours
DROP = ({'op': 'setvar', 'var': 'VAR_0x8004', 'value': 'TRAINER_TOWER_FUNC_GET_SPEECH'}, {'op': 'msg', 'text': 'Text_PutItemAway'},
        {'op': 'call', 'label': 'EventScript_RestorePrevTextColor'}, {'op': 'buffer', 'kind': 'std', 'dst': 'STR_VAR_3', 'src': 'STDSTRING_ITEMS_POCKET'})


def tidy(group, skip=()):
    out = {}
    for k, ops in group.items():
        if k == '__map__' or k in skip:
            continue
        out[k] = []
        for op in ops:
            if op in DROP:
                continue
            if '__lost' in json.dumps(op):
                raise SystemExit(f'{k}: a command was lost: {op}')
            out[k].append({**op, 'steps': STEPS[op['movement']]} if op.get('movement') in STEPS else op)
    return out


# the clerk keeps the shelf of mart_extras.js, the nurse her own scene
lobby = tidy(first['Lobby'], ('TrainerTower_Lobby_EventScript_MartClerk', 'TrainerTower_Lobby_Mart_Items', 'TrainerTower_Lobby_EventScript_Nurse'))
people = {**tidy(first['1F']), **tidy(first['2F'])}
floor = {**tidy(shared), **people, '__map__': {
    'onResume': 'TrainerTower_OnResume', 'onTransition': 'TrainerTower_OnTransition',
    'onFrame': [{'var': 'VAR_TEMP_2', 'value': 0, 'label': 'TrainerTower_EventScript_EnterFloor'}]}}
roof = {**tidy(shared), **people, **tidy(first['Roof']), '__map__': {'onResume': 'TrainerTower_OnResume', 'onFrame': []}}


# ---- the teams ----
def source(name):
    with _open(os.path.join(DECOMP, 'src', name), encoding='utf-8') as f:
        return f.read()


tower_c, sets_c = source('trainer_tower.c'), source('trainer_tower_sets.c')
NATURES = ('hardy lonely brave adamant naughty bold docile relaxed impish lax timid hasty serious jolly naive modest mild quiet '
           'bashful rash calm gentle sassy careful quirky').split()
GFX1 = {c: g for g, c in re.findall(r'\{OBJ_EVENT_GFX_(\w+),\s*FACILITY_CLASS_(\w+),\s*(?:FE)?MALE\}', tower_c)}
GFX2 = {c: [a, b] for a, b, c in re.findall(r'\{OBJ_EVENT_GFX_(\w+),\s*OBJ_EVENT_GFX_(\w+),\s*FACILITY_CLASS_(\w+),', tower_c)}


def table(name):
    body = tower_c[tower_c.index(name + '['):]
    return [[int(n) for n in re.findall(r'\d+', row)] for row in re.findall(r'\{([\d, ]+)\}', body[body.index('{') + 1:body.index('};')])]


PICKS = [table(n) for n in ('sSingleBattleChallengeMonIdxs', 'sDoubleBattleChallengeMonIdxs', 'sKnockoutChallengeMonIdxs')]
flat = lambda sym: sym.split('_', 1)[1].lower().replace('_', '')
EVS = (('hp', 'hp'), ('attack', 'atk'), ('defense', 'def'), ('speed', 'spe'), ('spAttack', 'spa'), ('spDefense', 'spd'))


def class_name(c):
    c = re.sub(r'^RS_', '', c)
    return re.sub(r'_[MF]$', '', c).replace('PKMN', 'POKéMON').replace('POKEMANIAC', 'POKéMANIAC').replace('POKEFAN', 'POKéFAN').replace('_AND_', ' & ').replace('_', ' ')


def mon(text):
    field = lambda n: re.search(r'\.' + n + r' = ([^\n]+?),?(?:\s*//[^\n]*)?\n', text)
    num = lambda n: int(field(n).group(1), 0) if field(n) else 0
    out = {'s': flat(field('species').group(1)), 'nature': NATURES[num('personality') % 25], 'slot': num('abilityNum'),
           'iv': num('hpIV'), 'moves': [flat(m) for m in re.findall(r'MOVE_\w+', field('moves').group(1)) if m != 'MOVE_NONE'] if field('moves') else []}
    if len({num(a + 'IV') for a, _ in EVS}) != 1:
        raise SystemExit('IVs differ within a POKeMON: ' + text[:80])
    evs = {b: num(a + 'EV') for a, b in EVS if num(a + 'EV')}
    if evs:
        out['ev'] = evs
    item = field('heldItem')
    if item and item.group(1) != 'ITEM_NONE':
        out['item'] = flat(item.group(1))
    return out


def tower_floor(name, i):
    text = sets_c[sets_c.index(f' {name} = {{'):]
    text = text[:text.index('.checksum')]
    kind = ('SINGLE', 'DOUBLE', 'KNOCKOUT').index(re.search(r'CHALLENGE_TYPE_(\w+)', text).group(1))
    out = {'type': kind, 'prize': flat(re.search(r'\.prize = (\w+)', text).group(1)), 'trainers': []}
    for t, body in enumerate(text.split('.name = _("')[1:][:(1, 2, 3)[kind]]):
        cls = re.search(r'FACILITY_CLASS_(\w+)', body).group(1)
        mons = body.split('.species = ')[1:7]
        mons = ['.species = ' + m for m in mons]
        picks = PICKS[kind][i]
        who = {'name': body[:body.index('"')], 'cls': class_name(cls), 'gfx': (GFX2.get(cls, ['YOUNGSTER'] * 2)[t] if kind == 1 else GFX1.get(cls, 'YOUNGSTER')),
               'mons': [mon(mons[k]) for k in (picks if kind == 0 else [picks[t]])]}
        out['trainers'].append(who)
    return out


tables = tower_c + sets_c
names = re.search(r'gTrainerTowerFloors\[[^=]*=\s*\{(.*?)\n\};', tables, re.S).group(1)
rows = [re.findall(r'sTrainerTowerFloor_\w+', r) for r in re.findall(r'\{([^{}]*)\}', names)]
if [len(r) for r in rows] != [8] * 4:
    raise SystemExit(f'the table of floors was not read: {rows}')
teams = [[tower_floor(n, i) for i, n in enumerate(row)] for row in rows]

if '--print' in sys.argv:
    for name, group in (('SHARED', shared), *first.items()):
        print('=====', name)
        for k, v in group.items():
            print(k, json.dumps(v, ensure_ascii=False))
    sys.exit()

data = {'generated': 'tools/import_trainer_tower.py', 'lobby': lobby, 'floor': floor, 'roof': roof, 'teams': teams}
text = json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n'
if '--check' in sys.argv:
    with _open(OUT, encoding='utf-8') as f:
        same = f.read() == text
    print('trainer_tower_data.json is', 'up to date' if same else 'NOT what this script makes')
    sys.exit(0 if same else 1)
with _open(OUT, 'w', encoding='utf-8', newline='\n') as f:
    f.write(text)
print(f'trainer_tower_data.json: {len(floor)} labels on a floor, {len(lobby)} in the lobby, {sum(len(t["trainers"]) for m in teams for t in m)} trainers')
