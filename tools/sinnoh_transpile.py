# sinnoh_transpile.py — the map-script transpiler, with the commands it drops put back, for SINNOH.
#
# Magepunk66/tools/transpile_scripts.py skips a command it does not know and prints a count at the end. That is how
# every region lost its menus, its trainer-flag questions and its elevators once (tools/gen_multichoice.mjs and
# friends put those back, for Hoenn and Kanto). Sinnoh came in after them, through the bare transpiler, and lost the
# same things again: its menus, its two-trainer battles, the lake cavern's way out, all 32 scripted warps' landing
# tiles. This wraps the transpiler's one `convert` so each command becomes its op where it stands in the script: no
# aligning afterwards.
#
# EVERY command must be answered for. It is an op (here or in the transpiler), or it is in NOTHING / LATER below with
# the reason it is not one. Anything else comes out as a `__lost` op, and tools/import_sinnoh_scripts.py stops on it.
#
#   python tools/sinnoh_transpile.py maps <maps_dir> <dest_dir>
#   python tools/sinnoh_transpile.py shared <data_dir> <out.json> <strings.json>      (MAGEPUNK66 set, as shared_transpile.py)
import io
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(os.environ['MAGEPUNK66'], 'tools'))
import transpile_scripts as T  # noqa: E402

# Commands that do nothing here, and why. (a name ending in * is a prefix)
NOTHING = {
    'the sounds, doors, windows and counters the port draws itself or leaves out': [
        'playse', 'playfanfare', 'playbgm', 'waitse', 'fanfare', 'waitfanfare', 'playmoncry', 'waitmoncry', 'fadedefaultbgm', 'fadenewbgm',
        'savebgm', 'stopse', 'opendoor', 'closedoor', 'waitdooranim', 'showmonpic', 'hidemonpic', 'textcolor', 'fadescreenspeed',
        'showmoneybox', 'hidemoneybox', 'updatemoneybox', 'showcoinsbox', 'hidecoinsbox', 'updatecoinsbox', 'incrementgamestat',
        'dofieldeffect', 'waitfieldeffect', 'setworldmapflag', 'nop1', 'nop', 'delay_', 'setobjectmovementtype', 'showcontestpainting'],
    'the once-a-day update runs on the way into a map (ow_story.js expireDailyFlags), not in a script': ['dotimebasedevents'],
    'a person moved by a scene is put back by their hide flag, and the League guards by FLAG_SINNOH_ENTERED_ELITE_FOUR': ['copyobjectxytoperm'],
    "the Battle Frontier's challenges are the port's own halls (frontier.js), not the game's facility commands": [
        'frontier_*', 'tower_*', 'arena_*', 'dome_*', 'palace_*', 'pike_*', 'pyramid_*', 'factory_*', 'apprentice_*', 'dofacilitytrainerbattle'],
    'link-cable and contest rooms': ['setwarp', 'choosecontestmon', 'contestlinktransfer', 'messageinstant', 'messageautoscroll'],
    "the scripted wild battle comes through as a special of its own (tools/stage_sinnoh.py)": ['setwildbattle', 'dowildbattle'],
    'a call into the C source with nothing to draw here': ['callnative'],
    'the people who trade are found by their label (trades.js), before their script runs': ['ingame_trade'],
    "the ice floor cracks as each step lands (overworld/gym_ice.js), with no callback to set": ['setstepcallback'],
    "FireRed's quest log: there is no playback of the last session here": ['goto_if_questlog'],
    'the settings of a field effect that is not drawn': ['setfieldeffectargument'],
    "the end of a mart's list: not a command": ['pokemartlistend'],
}
# Commands a later stage of Plans/SINNOH_PLAN.md brings in.
LATER = {
    'stage 7 (the Frontier counter and its tutors)': ['setitemandprice', 'chooseboxmon'],
}
WHY = {cmd: why for table in (NOTHING, LATER) for why, cmds in table.items() for cmd in cmds}


def explained(cmd):
    return cmd in WHY or any(k.endswith('*') and cmd.startswith(k[:-1]) for k in WHY)


STAGED = os.path.join(os.environ['MAGEPUNK66'], 'Reference', 'sinnoh-staged')
SOURCE = os.path.join(os.environ['MAGEPUNK66'], 'Reference', 'sinnoh-pokeemerald-expansion')
if os.environ.get('TRANSPILE_DECOMP'):   # another decomp's maps, with that decomp's own prices and menus (tools/import_hoenn_lost.py)
    STAGED = SOURCE = os.environ['TRANSPILE_DECOMP']


def read(path):
    with open(path, encoding='utf-8', errors='replace') as f:
        return f.read()


# ---- numbers: the maps' own `.set`s (the Game Corner's prices, Lounge 3's bets) and MAX_COINS ----
NUMBERS = {'MAX_COINS': 9999}
for _d in sorted(os.listdir(os.path.join(STAGED, 'data', 'maps'))):
    _p = os.path.join(STAGED, 'data', 'maps', _d, 'scripts.inc')
    if os.path.isfile(_p):
        for _m in re.finditer(r'^\s*\.(?:set|equ)\s+([A-Z][A-Z0-9_]*),\s*(\d+)\s*$', read(_p), re.M):
            if not _m.group(1).startswith('LOCALID'):   # (a person's number is their map's own)
                NUMBERS[_m.group(1)] = int(_m.group(2))


def number(tok):
    """A number, a VAR_ (read when the script runs), or a sum of the source's constants worked out here."""
    v = T.parse_int(tok)
    if isinstance(v, int) or tok.startswith('VAR_'):
        return v
    e = re.sub(r'[A-Z][A-Z0-9_]*', lambda m: str(NUMBERS.get(m.group(0), m.group(0))), tok)
    return int(eval(e, {'__builtins__': {}})) if re.fullmatch(r'[\d\s()+*-]+', e) else tok


# ---- the goods of the shops that sell decorations: a label -> its DECOR_s ----
# (VEILSTONE's three clerks sell from LILYCOVE's own lists, so Hoenn's maps are read under the staged ones)
GOODS = {}
for _root in (os.path.join(os.environ['MAGEPUNK66'], 'Reference', 'pokeemerald'), STAGED):
    for _d in sorted(os.listdir(os.path.join(_root, 'data', 'maps'))):
        _p = os.path.join(_root, 'data', 'maps', _d, 'scripts.inc')
        if os.path.isfile(_p):
            for _m in re.finditer(r'^(\w+):+[ \t]*\r?\n((?:[ \t]*\.2byte[ \t]+DECOR_\w+[ \t]*\r?\n)+)', read(_p), re.M):
                GOODS[_m.group(1)] = re.findall(r'DECOR_\w+', _m.group(2))


# ---- the menus: MULTI_* -> its choices ----
def _clean(s):
    return re.sub(r'\s+', ' ', re.sub(r'\{[^}]*\}', '', re.sub(r'\\[nlp]|\{CLEAR_TO [^}]*\}', ' ', s))).replace('$', '').strip()


def version(text):
    """A decomp's `#if defined(FIRERED)` and `.ifdef FIRERED` choices, made: FireRed's side, and the bugs fixed."""
    out, on = [], []   # on: per open choice, [is this side read, has a side been read]; None for a condition this does not read
    for line in text.split('\n'):
        m = re.match(r'\s*[.#]\s*(ifdef|ifndef|if|elif|else|endif)\b\s*(.*)', line)
        if not m:
            if all(o is None or o[0] for o in on):
                out.append(line)
            continue
        word, rest = m.groups()
        yes = bool(re.search(r'\b(FIRERED|BUGFIX)\b', rest)) != (word == 'ifndef' or '!' in rest)
        if word == 'if' and not re.match(r'!?defined\(\w+\)\s*$', rest):
            on.append(None)
        elif word in ('ifdef', 'ifndef', 'if'):
            on.append([yes, yes])
        elif word == 'endif':
            on.pop()
        elif on[-1]:
            side = not on[-1][1] and (word == 'else' or yes)
            on[-1] = [side, on[-1][1] or side]
    return '\n'.join(out)


if os.environ.get('TRANSPILE_DECOMP'):   # (the transpiler reads its files through this)
    T.open = lambda path, mode='r', **kw: io.StringIO(version(read(path))) if mode == 'r' else open(path, mode, **kw)


def _menus():
    named = {}
    where = [os.path.join(STAGED, 'src', *p) for p in (('data', 'script_menu.h'), ('script_menu.c',))]   # (FireRed's are in the .c)
    src = version(read(next(p for p in where if os.path.isfile(p))))
    for m in re.finditer(r'\b(g(?:Other)?Text_\w+)\[\]\s*=\s*_\(((?:\s*"(?:[^"\\]|\\.)*")+)\s*\)', read(os.path.join(SOURCE, 'src', 'strings.c')) + src):
        named[m.group(1)] = _clean(''.join(re.findall(r'"((?:[^"\\]|\\.)*)"', m.group(2))))

    lists = {}
    for m in re.finditer(r'struct MenuAction (\w+)\[\]\s*=\s*\{(.*?)\n\};', src, re.S):
        got = re.findall(r'\{\s*(?:COMPOUND_STRING\(\s*"((?:[^"\\]|\\.)*)"\s*\)|(g(?:Other)?Text_\w+))', m.group(2))
        lists[m.group(1)] = [_clean(a) if a else named.get(b) for a, b in got]
    return {m.group(1): lists.get(m.group(2)) for m in re.finditer(r'\[(MULTI(?:CHOICE)?_\w+)\]\s*=\s*MULTICHOICE\((\w+)\)', src)}


MENUS = _menus()

BUFFERS = {'bufferspeciesname': 'species', 'bufferitemname': 'item', 'bufferitemnameplural': 'itemplural', 'buffernumberstring': 'number',
           'buffermovename': 'move', 'bufferstdstring': 'std', 'bufferdecorationname': 'decor', 'bufferstring': 'string'}
DEFEATED = {'goto_if_defeated': ('goto', True), 'call_if_defeated': ('call', True), 'goto_if_not_defeated': ('goto', False), 'call_if_not_defeated': ('call', False)}
true = lambda t: t in ('TRUE', '1')  # noqa: E731


def restore(cmd, a, pending):
    """The ops of a command the transpiler drops or cuts short; None: nothing to add here."""
    if cmd in ('msgbox', 'message') and a:
        pending['asked'] = a[0]   # (the question a menu under it repeats)
        return None
    # someone who walks with you (overworld/sinnoh_partners.js): who, how they may travel, what they say, whose team
    if cmd == 'setfollowernpc':
        return [{'op': 'partner', 'who': a[0], 'script': None if a[2] == '0' else a[2], 'partner': a[3]}]
    if cmd in ('destroyfollowernpc', 'checkfollowernpc', 'facefollowernpc'):
        return [{'op': {'d': 'partnerleave', 'c': 'haspartner', 'f': 'facepartner'}[cmd[0]]}]
    if cmd in ('warp', 'warpteleport', 'warpsilent', 'warpdoor', 'warphole') and len(a) >= 3:
        # MAP, x, y is a tile; MAP, door, x, y a door with the tile behind it (tools/fix_script_warps.mjs does the
        # same for the other regions). WARP_ID_NONE is no door at all.
        if len(a) == 3 or a[1] == 'WARP_ID_NONE':
            return [{'op': 'warp', 'map': a[0], 'warp': number(a[-2]), 'x': number(a[-2]), 'y': number(a[-1]), 'coord': True}]
        return [{'op': 'warp', 'map': a[0], 'warp': number(a[1]), 'x': number(a[2]), 'y': number(a[3])}]
    if re.match(r'trainerbattle_two_trainers(_sn)?$', cmd):   # A, what A says on losing, B, what B says
        return [{'op': 'battle2', 'a': a[0], 'loseA': a[1], 'b': a[2], 'loseB': a[3], **({'partner': True} if cmd.endswith('_sn') else {})}]
    if cmd in ('multichoice', 'multichoicedefault', 'multichoicegrid'):
        op = {'op': 'multichoice', 'list': a[2], 'options': MENUS.get(a[2]), 'ignoreB': true(a[3] if cmd == 'multichoice' else a[4])}
        if not op['options'] or None in op['options']:
            return [{'op': '__lost', 'cmd': cmd + ' ' + a[2]}]
        if cmd == 'multichoicedefault':
            op['default'] = number(a[3])
        if cmd == 'multichoicegrid':
            op['cols'] = number(a[3])
        return [{**op, **({'prompt': pending['asked']} if pending.get('asked') else {})}]
    if cmd == 'dynmultipush':
        return [{'op': 'menupush', 'text': a[0], 'id': number(a[1])}]
    if cmd == 'dynmultistack':     # left, top, ignoreB, rows shown, sort, first, callbacks
        return [{'op': 'menu', 'ignoreB': true(a[2]), **({'prompt': pending['asked']} if pending.get('asked') else {})}]
    if cmd == 'dynmultichoice':    # left, top, ignoreB, rows shown, first, callbacks, the choices
        return [{'op': 'menupush', 'text': t, 'id': i} for i, t in enumerate(a[6:])] + restore('dynmultistack', a[:3], pending)
    if cmd in BUFFERS:
        src = a[1] if BUFFERS[cmd] != 'number' else number(a[1])
        return [{'op': 'buffer', 'kind': BUFFERS[cmd], 'dst': a[0], 'src': src}]
    if cmd in ('setflashlevel', 'animateflash'):   # how much of a dark room you see: 0 all of it, 7 the least
        return [{'op': 'flashlevel', 'level': number(a[0]), **({'animate': True} if cmd == 'animateflash' else {})}]
    if cmd == 'moverotatingtileobjects':   # everybody on the colour slides and turns (overworld/ow_tiles.js)
        return [{'op': 'rotatetiles', 'colour': number(a[0])}]
    if cmd in ('initrotatingtilepuzzle', 'turnrotatingtileobjects', 'freerotatingtilepuzzle'):
        return []
    if cmd == 'warpmossdeepgym':   # its pads: the room is not loaded again, so everybody stays where they are
        return [{'op': 'warp', 'map': a[0], 'warp': number(a[1]), 'x': number(a[1]), 'y': number(a[2]), 'coord': True}]
    if cmd in ('braillemsgbox', 'braillemessage', 'braillemessage_wait'):   # a wall written in dots (overworld/braille.js)
        return [{'op': 'msg', 'text': a[0]}]
    if cmd == 'closebraillemessage':
        return []
    if cmd == 'setweather':        # (at once: `doweather`, which shows it, has nothing left to do)
        return [{'op': 'setweather', 'weather': {'0': 'WEATHER_NONE'}.get(a[0], a[0])}]
    if cmd == 'doweather':
        return []
    if cmd == 'chooseboxmon' and a[:1] == ['SELECT_PC_MON_MOVE_TUTOR']:   # (the move is in VAR_0x8005)
        return [{'op': 'special', 'name': 'ChooseMonForMoveTutor'}]
    if cmd == 'bufferleadmonspeciesname':
        return [{'op': 'buffer', 'kind': 'leadspecies', 'dst': a[0]}]
    if cmd in ('checkmoney', 'removemoney'):
        return [{'op': cmd, 'amount': number(a[0])}]
    if cmd == 'checkcoins':        # (Emerald's own: how many there are, into a var)
        return [{'op': 'coincount', 'store': a[0]}]
    if cmd in ('addcoins', 'removecoins'):
        return [{'op': 'givecoins' if cmd == 'addcoins' else 'takecoins', 'amount': number(a[0])}]
    if cmd == 'playslotmachine':
        return [{'op': 'slots'}]
    if cmd in DEFEATED:
        a = ' '.join(a).split()     # (the source leaves the comma out once: Rocket Hideout B1F)
        return [{'op': 'branch', 'kind': DEFEATED[cmd][0], 'cond': {'trainer': a[0], 'state': DEFEATED[cmd][1]}, 'label': a[1]}]
    if cmd in ('settrainerflag', 'cleartrainerflag'):
        return [{'op': cmd, 'trainer': a[0]}]
    if cmd == 'getpartysize':
        return [{'op': 'getpartysize'}]
    if cmd == 'giveegg':
        return [{'op': 'giveegg', 'species': a[0]}]
    if cmd == 'checkitem' and len(a) > 1:
        return [{'op': 'hasitem', 'item': a[0], 'count': number(a[1]), 'store': 'VAR_RESULT'}]
    if cmd == 'finditem':
        return [{'op': 'finditem', 'item': a[0], 'count': number(a[1]) if len(a) > 1 else 1}]
    if cmd == 'setdynamicwarp':
        return [{'op': 'setdynamicwarp', 'map': a[0], **({'warp': number(a[1])} if len(a) == 2 else {'x': number(a[-2]), 'y': number(a[-1])} if len(a) > 2 else {})}]
    if cmd == 'setmaplayoutindex':
        return [{'op': 'setmaplayout', 'layout': a[0]}]
    if cmd == 'getplayerxy':
        return [{'op': 'getplayerxy', 'x': a[0], 'y': a[1]}]
    if cmd == 'gettime':
        return [{'op': 'gettime'}]
    if cmd == 'checkdecorspace':
        return [{'op': 'decorspace', 'decor': a[0]}]
    if cmd in ('adddecoration', 'givedecoration'):   # (the second says so)
        return [{'op': 'givedecor', 'decor': a[0], **({'say': True} if cmd == 'givedecoration' else {})}]
    if cmd in ('pokemartdecoration', 'pokemartdecoration2'):   # (they differ only in the words on the shop's window)
        return [{'op': 'decormart', 'items': GOODS[a[0]]}] if a[0] in GOODS else [{'op': '__lost', 'cmd': cmd + ' ' + a[0]}]
    if cmd == 'pokenavcall':
        return [{'op': 'msg', 'text': a[0]}]
    if cmd == 'getpokenewsactive':  # (no POKéNEWS here: never on. But LILYCOVE's roof sells what no other shop has only
        # while the news calls a sale, so there the sale is always on)
        return [{'op': 'setvar', 'var': 'VAR_RESULT', 'value': int(a[:1] == ['POKENEWS_LILYCOVE'])}]
    return None


plain = T.convert


def convert(cmd, args, pending):
    ops = restore(cmd, args, pending)
    if ops is not None:
        return ops
    ops = plain(cmd, args, pending)
    if not ops:
        return ops or [] if cmd in ('compare', 'switch') or explained(cmd) else [{'op': '__lost', 'cmd': ' '.join([cmd] + args)}]
    for o in ops:   # `goto_if_ge VAR_TEMP_1, (MAX_COINS + 1 - 50)`: a sum nothing works out when the script runs
        c = o.get('cond') or {}
        if isinstance(c.get('value'), str) and c['value'].startswith('('):
            c['value'] = number(c['value'])
    return ops


T.convert = convert

if __name__ == '__main__':
    mode = sys.argv.pop(1)
    if mode == 'maps':
        T.main()
    else:
        import shared_transpile
        shared_transpile.main()
