#!/usr/bin/env python3
"""Unova's people, signs, item balls and scripts from Black & White 3: Genesis, in the op shapes overworld/events.js runs.

    python -B -I tools/import_unova_scripts.py --src <BW3G> [--write --before <dir>] [--check [--before <dir>]] [--additions <file>] [--out <dir>]

--out: nothing goes into overworld/data; what differs from it goes to that folder (import_unova.py has the same option).
Writes overworld/data: maps/Unova*_map.json (events on top of import_unova.build()), scripts/ and strings/Unova*.json,
UnovaCalls.json (the phone), Unova's keys of berry_trees.json and scripts/_index.json; and in the repo Unova's rows of
overworld/trades.json and overworld/unova_init_events.js. Nobody else's keys are touched (--before keeps a copy, --check
compares). The data stays off the public repo; the two repo files hold symbols and names only.

Crystal keeps what a battle, a menu or a phone call is about in memory, and one script may set it for another. Ours takes
it in one op. So a script is translated together with what it was handed (`state`): a label reached with two different
opponents is written twice, the second under a longer name. Anything unknown is printed and ends in exit code 1.
"""
import argparse, json, os, re, shutil, site, sys
from collections import Counter, OrderedDict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.append(site.getusersitepackages())  # (-I leaves it out, and import_unova.py needs PIL)
import bw3g_asm as A
import import_unova as U
import unova_own as OWN

say = U.say
notes = Counter()  # choices made for one line or another: printed, no fault
squash = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
CALLS = 'UnovaCalls'
TRADES = os.path.join(U.ROOT, 'overworld', 'trades.json')
INIT = os.path.join(U.ROOT, 'overworld', 'unova_init_events.js')
OURS = {'scripts/_index.json': None, 'berry_trees.json': re.compile(r'^Un_')}

# ---------- names ----------
ITEM = {'BERRY': 'ORAN_BERRY', 'GOLD_BERRY': 'SITRUS_BERRY', 'MYSTERYBERRY': 'LEPPA_BERRY', 'MIRACLEBERRY': 'LUM_BERRY', 'PSNCUREBERRY': 'PECHA_BERRY',
        'PRZCUREBERRY': 'CHERI_BERRY', 'BITTER_BERRY': 'PERSIM_BERRY', 'BURNT_BERRY': 'ASPEAR_BERRY', 'ICE_BERRY': 'RAWST_BERRY',
        'MINT_BERRY': 'CHESTO_BERRY', 'ELECTRIZER': 'ELECTIRIZER', 'TM_PSYCHIC_M': 'TM_PSYCHIC', 'TM_DAZZLINGLEAM': 'TM_DAZZLING_GLEAM'}
MOVE = {'PSYCHIC_M': 'PSYCHIC', 'DAZZLINGLEAM': 'DAZZLING_GLEAM'}
SPECIES = {'GENESIS_MON': 'GENESECT'}  # the source's own made-up POKeMON: GENESECT, whom the same scene turns it into, stands in
# the furniture of your room: our own decorations know these flags by their plain names
ROOM_FLAGS = {'EVENT_PLAYERS_HOUSE_2F_CONSOLE', 'EVENT_PLAYERS_HOUSE_2F_DOLL_1', 'EVENT_PLAYERS_HOUSE_2F_DOLL_2', 'EVENT_PLAYERS_HOUSE_2F_BIG_DOLL', 'EVENT_PLAYERS_ROOM_POSTER'}
# the kinds of wild battle: no way out of the Champion's Room; GENESECT's differs in its music alone
WILD_KINDS = {'BATTLETYPE_NORMAL': {}, 'BATTLETYPE_SUICUNE': {'noRun': True}, 'BATTLETYPE_GENESECT': {}}
GIFTS = ('give', 'givemon', 'giveegg')
KNOWN_FLAGS = {'ENGINE_PLAYER_IS_FEMALE': 0, 'ENGINE_CAUGHT_POKERUS': 0}  # (not the POKeDEX: Route 12 hands it over, and shops, houses and Route 13 ask for it)
VARIABLE = {'SPRITE_' + s: n for n, s in enumerate(('VIO', 'BATTLE_HOUSE_BLUE', 'MEMBERS_ROOM_BLUE', 'MEMBERS_ROOM_BROWN', 'VIRBANK_GRUNT_1', 'VIRBANK_GRUNT_2', 'VIRBANK_GRUNT_3'))}
PICTURE = {'TEACHER': 'WOMAN_2', 'TWIN': 'LITTLE_GIRL', 'BUENA': 'WOMAN_3', 'SHADOW': 'UNOVA_TRIAD', 'MYSTERYMAN': 'UNOVA_TRIAD', 'BLACK_BELT': 'BLACKBELT', 'MUSICIAN': 'SINNOH_GUITARIST',
           'HARLEQUIN': 'SINNOH_CLOWN', 'FISHING_GURU': 'OLD_MAN_1', 'CYCLIST_F': 'PICNICKER', 'LINEBACKER': 'SINNOH_WORKER', 'SLEEPING_MAN': 'OLD_MAN_LYING_DOWN',
           'PATRAT_SIDE': 'PATRAT', 'PURRLOIN_SIDE': 'PURRLOIN', 'GENESIS': 'GENESECT', 'FAN': 'UNOVA_FAN_BOULDER', 'POKE_BALL': 'POKE_BALL', 'BOULDER': 'BOULDER',
           'FRUIT_TREE': 'FRUIT_TREE', 'VIO': 'UNOVA_VIO'}
ALIAS = {'OFFICER': 'policeman', 'GRANNY': 'old_woman', 'GRAMPS': 'old_man_2', 'ROCKET': 'rocket_m', 'ROCKET_GIRL': 'rocket_f', 'GAMEBOY_KID': 'gba_kid', 'REDS_MOM': 'mom',
         'SWIMMER_GIRL': 'swimmer_f_land', 'SWIMMER_GUY': 'swimmer_m_land', 'GYM_GUIDE': 'gym_guy', 'CLERK': 'clerk'}  # trainers.js GFX_ALIAS
UNDRAWN = {'CONSOLE', 'DOLL_1', 'DOLL_2', 'BIG_DOLL', 'POKE_BALL', 'BOULDER', 'FRUIT_TREE', 'UNOVA_FAN_BOULDER'}  # drawn by items.js / decorations.js
GONE = {'SPRITE_CABLE'}  # the ropes of the bridges: part of our map pictures
MOVES = {'STILL': 'FACE_DOWN', 'STANDING_DOWN': 'FACE_DOWN', 'STANDING_UP': 'FACE_UP', 'STANDING_LEFT': 'FACE_LEFT', 'STANDING_RIGHT': 'FACE_RIGHT', 'WANDER': 'WANDER_AROUND',
         'SPINRANDOM_FAST': 'LOOK_AROUND', 'SPINRANDOM_SLOW': 'LOOK_AROUND', 'SPINCLOCKWISE': 'LOOK_AROUND', 'STRENGTH_BOULDER': 'FACE_DOWN', 'BADGE': 'FACE_DOWN', 'POKEMON': 'FACE_DOWN',
         'WALK_LEFT_RIGHT': 'WANDER_LEFT_AND_RIGHT', 'WALK_UP_DOWN': 'WANDER_UP_AND_DOWN', 'BIGDOLL': 'FACE_DOWN', 'FOUNTAIN': 'FACE_DOWN'}
# a tile that speaks for itself -> its standard script
TILE_STD = {'BOOKSHELF': 'magazinebookshelf', 'PC': 'pcscript', 'RADIO': 'radio1', 'TOWN_MAP': 'townmap', 'MART_SHELF': 'merchandiseshelf', 'TV': 'tv', 'WINDOW': 'window', 'INCENSE_BURNER': 'incenseburner'}

# ---------- scripts ----------
QUIET = set('opentext closetext waitbutton buttonsound playsound waitsfx cry pokepic closepokepic refreshscreen reloadmappart reloadmap reloadmapafterbattle dontrestartmapmusic '
            'playmusic playmapmusic musicfadeout warpsound specialsound itemnotify closewindow pocketisfull newloadmap setlasttalked loadmenu winlosstext loadtrainer '
            'loadwildmon keeptextopen'.split())
QUIET_SPECIALS = set('FadeOutMusic StubbedTrainerRankings_Healings FadeOutPalettes FadeInPalettes FadeInQuickly FadeBlackQuickly GameCornerPrizeMonCheckDex LoadUsedSpritesGFX '
                     'ReloadSpritesNoPalettes DisplayCoinCaseBalance DisplayMoneyAndCoinBalance PlaceMoneyTopRight RestartMapMusic SetPlayerPalette ReplaceKrisSprite LoadMapPalettes '
                     'PlayCurMonCry PlaySlowCry RandomPhoneMon HealMachineAnim MagnetTrain'.split())
SPECIAL = {'HealParty': 'HealParty', 'SlotMachine': 'SlotMachine', 'CardFlip': 'CardFlip', 'PlayersHousePC': 'PlayersHousePC', 'ToggleDecorationsVisibility': 'ToggleDecorationsVisibility',
           'ToggleMaptileDecorations': 'ToggleMaptileDecorations', 'PokemonCenterPC': 'UnovaPC', 'OverworldTownMap': 'UnovaTownMap', 'NameRater': 'UnovaNameRater', 'DayCareMan': 'UnovaDayCare',
           'DayCareLady': 'UnovaDayCare', 'DayCareManOutside': 'UnovaDayCare', 'MoveReminder': 'UnovaMoveReminder', 'MoveDeletion': 'UnovaMoveDeleter', 'BillsGrandfather': 'UnovaShowMon',
           'Special_HiddenPowerGuru': 'UnovaHiddenPower', 'DVChecker': 'UnovaDVChecker', 'YoungerHaircutBrother': 'UnovaHaircut', 'GetFirstPokemonHappiness': 'UnovaHappiness'}
CONTRACT_SPECIALS = set('UnovaPC UnovaRadio UnovaTownMap UnovaNameRater UnovaDayCare UnovaMoveReminder UnovaMoveDeleter UnovaMoveTutor UnovaShowMon UnovaHiddenPower UnovaDVChecker '
                        'UnovaHaircut UnovaStatExp UnovaGrotto UnovaGrottoTaken UnovaTime UnovaBadgeCount UnovaHasSpecies UnovaHappiness UnovaQuake UnovaCall UnovaHallOfFame UnovaCredits '
                        'UnovaWeekday GiveOddEgg SlotMachine CardFlip HealParty PlayersHousePC ToggleDecorationsVisibility ToggleMaptileDecorations PhoneHasContact PhoneAskNumber '
                        'PhoneRegister DescribeDecoration UnovaEvoAdvice UnovaDexCount UnovaRoomForMon UnovaSailHome UnovaLegend UnovaLegendMet UnovaLegendGone'.split())
GREET = {'MARTTYPE_STANDARD': 'Text_Mart_HowMayIHelpYou', 'MARTTYPE_BITTER': 'Text_HerbShop_Intro', 'MARTTYPE_BARGAIN': 'Text_BargainShop_Intro', 'MARTTYPE_PHARMACY': 'Text_Pharmacist_Intro',
         'MARTTYPE_BOUTIQUE': 'Text_Boutique_Intro', 'MARTTYPE_MARKET': 'Text_Market_Intro'}
STAT = {1: 'atk', 3: 'spe', 4: 'spa'}
# what a text shows out of memory that no script line put there -> our string
RAM = {'ReportHiddenPowerText': {'wStringBuffer1': '{STR_VAR_2}', 'wStringBuffer3': '{STR_VAR_1}'}}
# who follows whom starts one step behind: which way that first step goes
FIRST_STEP = {'StartChampionBattleScript.start_battle': 'up', 'HallOfFame_MapScripts.EnterHallOfFameScript': 'up', 'DragonspiralTowerRoofScript': 'down'}
# lines of the source we do another way: label -> (first command to go, its first argument, what comes instead)
PATCH = {'MeetMomScript': ('writetext', 'WhatDayIsItText', [('jump', ['MeetMomScript.DayOfWeekDone'])]),  # the clock is the real one: nobody has to set it
         'InitializeEventsScript': (None, None, [('end', [])]),        # laid down by ow_unova.js from unova_init_events.js
         'StrengthBoulderScript': (None, None, [('end', [])]),         # main.js pushes boulders
         'SmashRockScript': (None, None, [('end', [])])}
STATE = ('win', 'lose', 'foe', 'btype', 'last', 'caller', 'call', 'menu', 'jb', 'var')
JUMPS = {'jump', 'farjump', 'priorityjump'}
CALL = {'scall', 'farscall'}
STOP = {'end', 'return', 'endall', 'jump', 'farjump', 'priorityjump', 'credits', 'returnfromcredits', 'describedecoration', 'trade', 'fruittree', 'hiddengrotto', 'rematchgift'}
IFS = {'iftrue', 'iffalse', 'ifequal', 'ifnotequal', 'ifgreater', 'ifless'}
ANSWERS = set('checkevent checkflag checkitem checkcode checkmoney checkcoins checktime checkscene checkmapscene checkphonecall checkcellnum askforphonenumber checkpoke yesorno random '
              'writebyte copybytetovar addvar giveitem verbosegiveitem takeitem givepoke giveegg elevator verticalmenu startbattle hiddengrotto checkjustbattled rematchgift'.split())
OPS = set('faceplayer face setflag clearflag flagvar setvar addvar copyvar give takeitem givemon giveegg wildbattle hideobj showobj setobjxy openmart changeblock checkmoney removemoney '
          'getpartysize checkcoins takecoins givecoins setdynamicwarp buffer menupush menu prompt hasitem random special goto call return end branch warpcheck warpxy warp trainerbattle msg '
          'move wait setweather'.split())


def script_label(label):
    s = 'Un_' + label
    return s + '_' if s.endswith('Radio') else s


def flag(sym):
    if sym in ROOM_FLAGS or re.match(r'EVENT_TEMPORARY_UNTIL_MAP_RELOAD_\d+$', sym):
        return sym
    m = re.match(r'(EVENT|ENGINE)_(\w+)$', sym)
    if not m or not A.has(sym):
        say('unknown flag', sym)
        return sym
    return f'{m[1]}_UNOVA_{m[2]}'


def memory(name):
    return 'VAR_UNOVA_' + re.sub(r'^w', '', name).upper()


def scene_var(name):
    return 'VAR_SCENE_' + U.our_stem(name)


class Names:
    """the source's symbols -> ours, looked up in our own data"""
    def __init__(self):
        self.species = {squash(k): k for k in load('species_battle.json') if not k.startswith('_')}
        self.moves = set(load('moves_battle.json'))
        self.teams = load('trainer_teams.json')
        with open(os.path.join(U.ROOT, 'overworld', 'bag.js'), encoding='utf-8') as f:
            self.items = set(re.findall(r"^\t'?([a-z0-9]+)'?:\s*\{ name:", f.read(), re.M))
        self.people = {f[:-4] for f in U.listing('people') if f.endswith('.png')}
        self.walkers = {squash(f[:-4]) for f in U.listing('pokemon_ow')}

    def has_item(self, ours):
        k = ours.replace('ITEM_', '', 1)
        m = re.match(r'(TM|HM)_(\w+)$', k)
        return squash(m[2]) in self.moves if m else squash(k) in self.items

    def item(self, sym, where):
        i = 'ITEM_' + ITEM.get(sym, sym)
        if not A.has(sym) and not re.match(r'(TM|HM)_', sym) or not self.has_item(i):
            say('unknown item', f'{sym} ({where})')
        return i

    def mon(self, sym, where):
        s = SPECIES.get(sym, sym)
        if squash(s) not in self.species:
            say('unknown species', f'{sym} ({where})')
        return 'SPECIES_' + s

    def move(self, sym, where):
        m = MOVE.get(sym, sym)
        if squash(m) not in self.moves:
            say('unknown move', f'{sym} ({where})')
        return 'MOVE_' + m

    def trainer(self, cls, tid, where):
        key = f'UNOVA_{cls}_{tid}'
        if key not in self.teams:
            say('trainer without a team', f'{key} ({where})')
        return key

    def drawn(self, gfx):
        k = re.sub('^OBJ_EVENT_GFX_', '', gfx)
        return (k in UNDRAWN or k.lower() in self.people or ALIAS.get(k) in self.people or squash(k) in self.walkers
                or bool(re.match(r'VAR_UN[0-6]$', k)))

    def picture(self, sprite, pal='', variable=True):
        k = re.sub('^SPRITE_', '', sprite)
        if variable and sprite in VARIABLE:
            return f'OBJ_EVENT_GFX_VAR_UN{VARIABLE[sprite]}'
        if k in PICTURE:
            k = PICTURE[k]
        elif re.match(r'BADGE_\d$', k):
            k = 'UNOVA_' + k + ('_G' if 'TREE' in str(pal) else '')
        elif k in UNDRAWN or k in ALIAS or k.lower() in self.people:
            pass
        elif 'unova_' + k.lower() in self.people:
            k = 'UNOVA_' + k
        elif 'sinnoh_' + k.lower() in self.people:
            k = 'SINNOH_' + k
        gfx = 'OBJ_EVENT_GFX_' + k
        if not self.drawn(gfx):
            say('no picture', f'{sprite} -> {gfx}')
        return gfx


def load(name):
    with open(U.data(name), encoding='utf-8') as f:
        return json.load(f)


# ---------- the source's lines, made plain ----------
_plain = {}


def plain(label):
    """the block's commands: standard scripts by their own label, two-in-one commands apart, nothing behind a stop, a fall-through as a jump"""
    if label in _plain:
        return _plain[label]
    out = _plain[label] = []
    b = A.blocks.get(label)
    if b is None or A.kind(label) not in ('script', 'empty'):
        say('missing label', label)
        return out
    lines = list(b['lines'])
    if label in PATCH:
        cmd, arg, new = PATCH[label]
        at = next((i for i, (c, a) in enumerate(lines) if c == cmd and a[:1] == [arg]), None) if cmd else 0
        if at is None:
            say('line to change is not there', f'{label}: {cmd} {arg}')
        else:
            lines = lines[:at] + new
            notes[f'{label}: changed by hand'] += 1
    for c, a in lines:
        if c in ('jumpstd', 'callstd'):
            if a[0] not in A.std:
                say('unknown standard script', f'{a[0]} ({label})')
                continue
            out.append(('jump' if c == 'jumpstd' else 'scall', [A.std[a[0]]]))
        elif c in ('jumptext', 'jumptextfaceplayer', 'farjumptext', 'jumpopenedtext'):
            if c == 'jumptextfaceplayer':
                out.append(('faceplayer', []))
            out += [('writetext', a), ('end', [])]
        else:
            out.append(({'farwritetext': 'writetext', 'priorityjump': 'jump', 'farjump': 'jump', 'farscall': 'scall', 'endall': 'end'}.get(c, c), a))
        if out[-1][0] in STOP:
            return out
    if b.get('next') and A.kind(b['next']) in ('script', 'empty'):
        out.append(('jump', [b['next']]))
    else:
        say('script runs off its end', label)
        out.append(('end', []))
    return out


def targets(c, a):
    return [a[-1]] if c in IFS or c in ('jump', 'scall') else []


def touches(c, a):
    """(what the line reads of the state, what it sets)"""
    r, w = set(), set()
    if 'LAST_TALKED' in a or c == 'faceplayer':
        r.add('last')
    if c in IFS or c in ('addvar', 'copyvartobyte'):
        r.add('res')
    if c in ANSWERS or c == 'special':
        w |= {'res', 'var'}
    if c == 'winlosstext': w |= {'win', 'lose'}
    elif c in ('loadtrainer', 'loadwildmon'): w.add('foe')
    elif c == 'setlasttalked': w.add('last')
    elif c == 'loadmenu': w.add('menu')
    elif c == 'verticalmenu': r.add('menu')
    elif c in ('writecode', 'loadvar') and a[0] == 'VAR_BATTLETYPE': w.add('btype')
    elif c in ('writecode', 'loadvar') and a[0] == 'VAR_CALLERID': w.add('caller')
    elif c == 'checkcode' and a[0] == 'VAR_CALLERID': r.add('caller')
    elif c == 'checkcode' and a[0] == 'VAR_SPECIALPHONECALL': r.add('call')
    elif c in ('checkjustbattled', 'endifjustbattled'): r.add('jb')
    elif c == 'startbattle':
        r |= {'win', 'lose', 'foe', 'btype'}
        w.add('btype')
    elif c == 'special' and a[0] in ('MoveTutor', 'CheckStatExp', 'MapRadio'): r.add('var')
    return r, w


class Flow:
    """what every reachable label needs to know when it is entered, and what it may have changed when it comes back"""
    def __init__(self, roots):
        self.need, self.change, self.after, seen, todo = {}, {}, {}, set(), [r for r in roots if r]
        self.called = set()
        while todo:
            l = todo.pop()
            if l in seen:
                continue
            seen.add(l)
            for c, a in plain(l):
                todo += targets(c, a)
                if c == 'scall':
                    self.called.add(a[0])
        reach = lambda l, got: [reach(t, got) for c, a in plain(l) for t in targets(c, a) if t not in got and not got.add(t)]
        inside = set(self.called)
        for l in list(self.called):
            reach(l, inside)
        self.called = inside
        for l in seen:
            self.need[l], self.change[l] = set(), set()
        again = True
        while again:
            again = False
            for l in seen:
                n, after = {'res'} if l in self.called else set(), {}
                ch = set(self.change[l])
                for i in range(len(plain(l)) - 1, -1, -1):
                    c, a = plain(l)[i]
                    after[i] = set(n)
                    r, w = touches(c, a)
                    ch |= w
                    if c in STOP and c != 'jump':
                        n = {'res'} if l in self.called else set()
                    elif c == 'jump':
                        n = set(self.need[a[0]])
                    n = (n - w) | r
                    for t in targets(c, a):
                        n |= self.need[t]
                        ch |= self.change[t]
                self.after[l] = after
                if n != self.need[l] or ch != self.change[l]:
                    self.need[l], self.change[l], again = n, ch, True


# ---------- one file of scripts ----------
class Writer:
    def __init__(self, names, flow, stem, m=None, built=None, landmark=''):
        self.N, self.flow, self.stem, self.m, self.built, self.landmark = names, flow, stem, m, built, landmark
        self.scripts, self.strings, self.made, self.todo = OrderedDict(), OrderedDict(), {}, []
        self.trades, self.trees = {}, {}
        self.objects = {o['const']: o for o in m['objects']} if m else {}
        self.edits = OrderedDict()

    # ----- texts
    def text(self, label, ram=None):
        key = 'Un_Text_' + label
        if key not in self.strings:
            if label not in A.blocks:
                say('missing text', f'{label} ({self.stem})')
                return key
            ram = ram or RAM.get(label)
            t = A.text(label, ram=ram) if ram else A.text(label)
            if t is None:
                say('unreadable text', f'{label} ({self.stem})')
                t = ''
            if label in OWN.WORDS:
                wrong, right = OWN.WORDS[label]
                t, n = re.subn(rf'\b{wrong}\b', right, t)
                if n != 1: say('a word to mend is not there', f'{label}: {wrong} ({n})')
            self.strings[key] = OWN.LINES.get(key, t)
        return key

    def made_up(self, s):
        for k, v in self.made.items():
            if v == s:
                return k
        k = f'Un_Text_{self.stem}_s{len(self.made)}'
        self.made[k] = self.strings[k] = s
        return k

    def msg(self, label, ram=None):
        k = self.text(label, ram)
        return [{'op': 'msg', 'text': k}] if self.strings.get(k) else []

    # ----- labels
    def label(self, label, state):
        """the name of `label` entered with `state`; the script is written if it is not there yet"""
        need = self.flow.need.get(label)
        if need is None:
            say('missing label', label)
            need = set()
        st = {k: v for k, v in state.items() if k in need and v is not None}
        name = script_label(label)
        if st:
            name += '__' + '_'.join(re.sub(r'\W|_', '', '/'.join(v) if isinstance(v, tuple) else str(v)) for v in (st[k] for k in STATE if k in st))
            if name.endswith('Radio'):
                name += '_'
        if name not in self.scripts:
            self.scripts[name] = None
            self.todo.append((name, label, st))
        return name

    def run(self):
        while self.todo:
            name, label, st = self.todo.pop(0)
            self.scripts[name] = self.block(name, label, dict(st))

    def sub(self, name, ops):
        self.scripts[name] = ops
        return name

    # ----- people
    def who(self, sym, st, where):
        if sym in ('PLAYER', '0'):
            return 'PLAYER'
        if sym in ('LAST_TALKED', '-2'):
            return st.get('last') and self.who(st['last'], {}, where) or 'VAR_LAST_TALKED'
        if sym in self.objects:
            return self.objects[sym]['id']
        n = A.value(sym) if A.has(sym) or sym.isdigit() else None
        o = next((o for o in self.objects.values() if o['n'] == n), None)
        if o:
            notes[f'{where}: {sym} is another map\'s name for {o["const"]}'] += 1
            return o['id']
        say('person who is not there', f'{sym} ({where})')
        return sym

    def steps(self, label):
        out, fixed, facing = [], None, None
        got = [(x[0], x[1]) for x in A.flow(label)] if label in A.blocks else []
        if not got:
            say('missing movement', label)
        for c, a in got:
            if c == 'step_end':
                break
            d = a[0].lower() if a else None
            mode = {'step': 'walk', 'big_step': 'fast', 'slow_step': 'slow', 'turn_head': 'face'}.get(c)
            if mode:
                out.append({'dir': d, 'mode': mode})
                if fixed is None or mode == 'face':
                    facing = d
                elif fixed == '?':
                    fixed = {'up': 'down', 'down': 'up', 'left': 'right', 'right': 'left'}[d]  # walking backwards
            elif c == 'fix_facing':
                fixed = facing or '?'
            elif c == 'remove_fixed_facing':
                if fixed and fixed != '?':
                    out.append({'dir': fixed, 'mode': 'face'})
                    facing = fixed
                    notes[f'{label}: walks backwards; ours turns, and turns back at the end'] += 1
                fixed = None
            elif c in ('show_object', 'hide_object'):
                out.append({'mode': 'invisible', 'v': c == 'hide_object'})
            elif c in ('step_sleep', 'step_wait_end'):
                out.append({'mode': 'delay', 'frames': A.value(a[0])})
            elif c not in ('teleport_from', 'teleport_to', 'set_sliding', 'remove_sliding'):
                say('unknown movement', f'{c} ({label})')
        return out

    # ----- the translation
    def block(self, name, label, st):
        ops, lines, after = [], plain(label), self.flow.after[label]
        put = lambda op, **k: ops.append(dict(op=op, **k))
        res = lambda v: put('setvar', var='VAR_RESULT', value=v)
        known = A.value(st['var']) if 'var' in st else None  # the answer, where it can only be one
        test, where, leader, i = None, f'{self.stem}: {label}', None, -1
        num = lambda s: A.value(s)
        while i + 1 < len(lines):
            i += 1
            c, a = lines[i]
            live = 'res' in after[i]
            if c in QUIET:
                if c == 'winlosstext': st['win'], st['lose'] = a[0], None if a[1] == '0' else a[1]
                elif c in ('loadtrainer', 'loadwildmon'): st['foe'] = (c, *a)
                elif c == 'setlasttalked': st['last'] = a[0]
                elif c == 'loadmenu': st['menu'] = a[0]
                continue
            if c in IFS:
                if known is not None:
                    v = num(a[0]) if len(a) > 1 else 0
                    hit = {'iftrue': known != 0, 'iffalse': known == 0, 'ifequal': known == v, 'ifnotequal': known != v, 'ifgreater': known > v, 'ifless': known < v}[c]
                    if hit:
                        put('goto', label=self.label(a[-1], st))
                        return ops
                    continue
                if test and c in ('iftrue', 'iffalse'):
                    cond = {'flag': test, 'state': c == 'iftrue'}
                else:
                    if len(a) > 1 and squash(a[0]) in self.N.species and a[0] in A.names_of_species:
                        v = self.N.mon(a[0], where)
                    else:
                        v = num(a[0]) if len(a) > 1 else 0
                    cond = {'var': 'VAR_RESULT', 'cmp': {'iftrue': 'ne', 'iffalse': 'eq', 'ifequal': 'eq', 'ifnotequal': 'ne', 'ifgreater': 'gt', 'ifless': 'lt'}[c], 'value': v}
                put('branch', kind='goto', cond=cond, label=self.label(a[-1], {**st, 'var': None}))
                continue
            if c in ANSWERS or c == 'special' or c == 'scall':
                test, known = None, None
            if c == 'jump':
                put('goto', label=self.label(a[0], st))
            elif c == 'scall':
                put('call', label=self.label(a[0], st))
                for k in self.flow.change.get(a[0], ()):
                    if k in STATE and k != 'last' and k in after[i]:
                        say('state set by a called script', f'{k}: {a[0]} ({where})')
            elif c in ('end', 'return'):
                put(c)
            elif c == 'writetext':
                ops += self.msg(a[0])
            elif c == 'yesorno':
                put('prompt')
            elif c == 'faceplayer':
                if st.get('last'):
                    notes[f'{where}: faceplayer after setlasttalked {st["last"]}'] += 1
                put('faceplayer')
            elif c in ('checkevent', 'checkflag'):
                if a[0] in KNOWN_FLAGS:
                    known = KNOWN_FLAGS[a[0]]
                    if live: res(known)
                    continue
                test = flag(a[0])
                # the answer itself only where something else than the very next tests reads it
                j = i
                while j + 1 < len(lines) and lines[j + 1][0] in ('iftrue', 'iffalse'):
                    j += 1
                if j == i or 'res' in after[j] or any('res' in self.flow.need[lines[k][1][-1]] for k in range(i + 1, j + 1)):
                    if live: put('flagvar', flag=test, store='VAR_RESULT')
            elif c in ('setevent', 'setflag'):
                put('setflag', flag=flag(a[0]))
            elif c in ('clearevent', 'clearflag'):
                put('clearflag', flag=flag(a[0]))
            elif c == 'setscene':
                put('setvar', var=scene_var(self.m['name']), value=num(a[0]))
            elif c == 'setmapscene':
                n = self.map_name(a[0], where)
                if n: put('setvar', var=scene_var(n), value=num(a[1]))
            elif c == 'checkscene':
                put('copyvar', dst='VAR_RESULT', src=scene_var(self.m['name']))
            elif c == 'checkmapscene':
                put('copyvar', dst='VAR_RESULT', src=scene_var(self.map_name(a[0], where)))
            elif c == 'writebyte':
                res(num(a[0]))
                known, st['var'] = num(a[0]), a[0]
            elif c == 'addvar':
                put('addvar', var='VAR_RESULT', value=num(a[0]))
            elif c == 'copybytetovar':
                put('copyvar', dst='VAR_RESULT', src='VAR_UNOVA_EVO_WHEN' if a[0] in ('wStringBuffer4', 'wStringBuffer5') and self.stem == CALLS else memory(a[0]))
            elif c == 'copyvartobyte':
                put('copyvar', dst=memory(a[0]), src='VAR_RESULT')
            elif c in ('loadvar', 'writecode'):
                if a[0] == 'VAR_BATTLETYPE': st['btype'] = None if a[1] in ('BATTLETYPE_NORMAL', '0') else a[1]
                elif a[0] == 'VAR_CALLERID': st['caller'] = a[1]
                elif a[0].startswith('w'): put('setvar', var=memory(a[0]), value=num(a[1]))
                else: say('unknown variable', f'{c} {a[0]} ({where})')
            elif c == 'checkcode':
                if a[0] == 'VAR_FACING': ops += [{'op': 'copyvar', 'dst': 'VAR_RESULT', 'src': 'VAR_FACING'}, {'op': 'addvar', 'var': 'VAR_RESULT', 'value': -1}]  # (ours count from 1)
                elif a[0] == 'VAR_PARTYCOUNT': put('getpartysize')
                elif a[0] == 'VAR_WEEKDAY': put('special', name='UnovaWeekday')
                elif a[0] == 'VAR_BADGES': put('special', name='UnovaBadgeCount')
                elif a[0] in ('VAR_CALLERID', 'VAR_SPECIALPHONECALL'):
                    k = 'caller' if a[0] == 'VAR_CALLERID' else 'call'
                    if not st.get(k): say('nobody said who is on the phone', where)
                    else: known = num(st[k])
                else: say('unknown variable', f'{c} {a[0]} ({where})')
            elif c == 'checkphonecall':
                known = 0
                if live: res(0)
            elif c == 'checkjustbattled':
                known = 1 if st.get('jb') else 0
                if live: res(known)
            elif c == 'endifjustbattled':
                if st.get('jb'):
                    put('end')
                    return ops
            elif c == 'checktime':
                put('special', name='UnovaTime', mask=num(a[0]))
            elif c == 'checkitem':
                put('hasitem', item=self.N.item(a[0], where), count=num(a[1]) if len(a) > 1 else 1, store='VAR_RESULT')
            elif c == 'checkpoke':
                put('special', name='UnovaHasSpecies', species=self.N.mon(a[0], where))
            elif c == 'checkmoney':
                put('checkmoney', amount=num(a[1]), crystal=True)
            elif c == 'takemoney':
                put('removemoney', amount=num(a[1]))
            elif c in ('checkcoins', 'takecoins', 'givecoins'):
                put(c, amount=num(a[0]))
            elif c == 'random':
                put('random', max=num(a[0]))
            elif c == 'giveitem':
                put('give', item=self.N.item(a[0], where), count=num(a[1]) if len(a) > 1 else 1)
            elif c == 'verbosegiveitem':
                it = self.N.item(a[0], where)
                ops += [{'op': 'buffer', 'dst': 'STR_VAR_2', 'kind': 'item', 'src': it}, {'op': 'give', 'item': it, 'count': num(a[1]) if len(a) > 1 else 1}]
                ops += self.msg('ReceivedItemText_events')
                if live: res(1)
            elif c == 'takeitem':
                it, n = self.N.item(a[0], where), num(a[1]) if len(a) > 1 else 1
                if live: put('hasitem', item=it, count=n, store='VAR_RESULT')
                put('takeitem', item=it, count=n)
            elif c == 'givepoke':
                put('givemon', species=self.N.mon(a[0], where), level=num(a[1]), **({'item': self.N.item(a[2], where)} if len(a) > 2 and a[2] not in ('NO_ITEM', '0') else {}))
                if live and self.reads(lines, i): say('result of givepoke is read', where)
            elif c == 'giveegg':
                put('giveegg', species=self.N.mon(a[0], where), level=num(a[1]))
                if live and self.reads(lines, i): say('result of giveegg is read', where)
            elif c in ('itemtotext', 'pokenamemem', 'stringtotext', 'trainertotext', 'mapnametotext'):
                dst = 'STR_VAR_%d' % (num(a[-1]) + 1)
                if c == 'itemtotext': put('buffer', dst=dst, kind='item', src=self.N.item(a[0], where))
                elif c == 'pokenamemem': put('buffer', dst=dst, kind='species', src=self.N.mon(a[0], where))
                elif c == 'stringtotext': put('buffer', dst=dst, kind='string', src=self.made_up(''.join(A.strings(a[0]))))
                elif c == 'mapnametotext': put('buffer', dst=dst, kind='string', src=self.made_up(self.landmark))
                else: put('buffer', dst=dst, kind='string', src=self.made_up(self.N.teams.get(self.N.trainer(a[0], a[1], where), {}).get('name') or '?'))
            elif c == 'verticalmenu':
                lines_ = self.menu(st.get('menu'), where)
                for k, t in enumerate(lines_):
                    put('menupush', text=self.made_up(t), id=k + 1)
                put('menu', b=0)
            elif c == 'elevator':
                ops += self.elevator(name, a[0], where)
            elif c == 'pokemart':
                ops += self.mart(a, where)
            elif c == 'startbattle':
                foe = st.get('foe')
                if not foe:
                    say('battle against nobody', where)
                    continue
                if foe[0] == 'loadwildmon':
                    kind = st.get('btype') or 'BATTLETYPE_NORMAL'
                    if kind not in WILD_KINDS: say('unknown kind of wild battle', f'{kind} ({where})')
                    put('wildbattle', species=self.N.mon(foe[1], where), level=num(foe[2]), **({'noCatch': True} if foe[1] in SPECIES else {}), **WILD_KINDS.get(kind, {}))
                    if live: res(0)
                else:
                    lose = st.get('btype') == 'BATTLETYPE_CANLOSE'
                    op = {'op': 'trainerbattle', 'args': ['TRAINER_' + self.N.trainer(foe[1], foe[2], where)] + ([self.text(st['win'])] if st.get('win') else [])}
                    if not st.get('win'): say('battle without a last word', where)
                    if lose: op.update(canLose=True, lose=self.text(st['lose']) if st.get('lose') else None)
                    ops.append(op)
                    if live and not lose: res(0)
                st['btype'] = None
            elif c == 'changeblock':
                ops.append(self.edit(num(a[0]), num(a[1]), num(a[2]), where))
            elif c == 'turnobject':
                put('face', who=self.who(a[0], st, where), dir=a[1].lower())
            elif c == 'applymovement':
                s, w = self.steps(a[1]), self.who(a[0], st, where)
                if s: put('move', who=w, steps=s)
                if leader and a[0] == leader[0]:
                    go = [x for x in s if x['mode'] in ('walk', 'fast', 'slow')]
                    if label not in FIRST_STEP: say('nobody knows where the follower stands', where)
                    put('move', who=self.who(leader[1], st, where), steps=[{'dir': FIRST_STEP.get(label, 'up'), 'mode': go[0]['mode']}] + go[:-1])
            elif c in ('follow', 'stopfollow'):
                leader = a if c == 'follow' else None
            elif c in ('appear', 'disappear'):
                put('showobj' if c == 'appear' else 'hideobj', who=self.who(a[0], st, where))
            elif c == 'moveobject':
                put('setobjxy', who=self.who(a[0], st, where), x=num(a[1]), y=num(a[2]))
            elif c == 'variablesprite':
                put('setvar', var=f'VAR_OBJ_GFX_ID_UN{VARIABLE[a[0]]}', value=self.N.picture(a[1], variable=False))
            elif c == 'showemote':
                put('wait', frames=num(a[2]))
            elif c == 'pause':
                put('wait', frames=num(a[0]) * 2)
            elif c == 'wait':
                put('wait', frames=num(a[0]) * 6)
            elif c == 'earthquake':
                put('special', name='UnovaQuake', frames=num(a[0]) & 63)
            elif c == 'warp':
                if a[0] == 'NONE': put('warp', map='NONE', warp=0, x=0, y=0, coord=True)
                else:
                    self.map_name(a[0], where)
                    put('warpxy', map=U.our_id(a[0]), x=num(a[1]), y=num(a[2]))
                return ops
            elif c == 'warpcheck':
                put('warpcheck')
            elif c == 'specialphonecall':
                if a[0] != 'SPECIALCALL_NONE':
                    put('special', name='UnovaCall', call=a[0].replace('SPECIALCALL_', ''))
            elif c in ('checkcellnum', 'askforphonenumber', 'addcellnum'):
                put('special', name={'checkcellnum': 'PhoneHasContact', 'askforphonenumber': 'PhoneAskNumber', 'addcellnum': 'PhoneRegister'}[c], contact='UNOVA:' + a[0].replace('PHONE_', '', 1))
            elif c == 'describedecoration':
                ops += [{'op': 'special', 'name': 'DescribeDecoration', 'which': a[0]}, {'op': 'end'}]
            elif c == 'halloffame':
                ops += [{'op': 'special', 'name': 'UnovaHallOfFame'}, {'op': 'special', 'name': 'UnovaCredits'}]
            elif c in ('credits', 'returnfromcredits'):
                if c == 'credits': put('special', name='UnovaCredits')
                ops += [{'op': 'showobj', 'who': 'PLAYER'}, {'op': 'warpxy', 'map': U.our_id('PLAYERS_HOUSE_2F'), 'x': 3, 'y': 3}]
            elif c == 'trade':
                self.trades[label] = a[0]
                put('end')
                return ops  # trades.js answers for the whole script
            elif c == 'fruittree':
                self.trees[name] = a[0]
                put('end')
                return ops  # items.js draws and picks it
            elif c == 'hiddengrotto':
                ops += self.grotto(name, a, where)
                return ops
            elif c == 'rematchgift':
                ops += self.gift(name, a[0], where)
                return ops
            elif c == 'usestonetable':
                pass  # the map's `_boulders`
            elif c == 'callasm':
                if a[0] == 'Cheren_GetMonEvoData': put('special', name='UnovaEvoAdvice')
                elif not re.search(r'LoadBuffers$|^ReanchorBGMap_NoOAMUpdate$|^ReloadMapPart$', a[0]): say('unknown routine', f'{a[0]} ({where})')
            elif c == 'special':
                ops += self.special(a[0], st, label, where)
                if a[0] == 'CheckPokerus':
                    known = 0
                    if live: res(0)
            else:
                say('unknown command', f'{c} {", ".join(map(str, a))} ({where})')
        return ops

    def reads(self, lines, i):
        """is the answer of line i really read, or only kept in case a caller looks?"""
        for c, a in lines[i + 1:]:
            r, w = touches(c, a)
            if 'res' in r: return True
            if 'res' in w or c in ('end', 'return'): return False
        return False

    def map_name(self, const, where):
        n = A.map_by_const.get(const)
        n = n['name'] if isinstance(n, dict) else n
        if not n:
            say('unknown map', f'{const} ({where})')
        return n

    def special(self, s, st, label, where):
        if s in QUIET_SPECIALS or s == 'CheckPokerus':
            return []
        if s in SPECIAL:
            return [{'op': 'special', 'name': SPECIAL[s]}]
        if s in ('MoveTutor', 'MapRadio', 'CheckStatExp') and not st.get('var'):
            say('special that was not told what', f'{s} ({where})')
            return []
        if s == 'MoveTutor':
            return [{'op': 'special', 'name': 'UnovaMoveTutor', 'move': self.N.move(st['var'], where)}]
        if s == 'MapRadio':
            return [{'op': 'special', 'name': 'UnovaRadio', 'channel': st['var']}]
        if s == 'CheckStatExp':
            # stat experience, high byte first, set by the callasm before it; ours are EVs: the same gain is its square root
            asm = [a[0] for c, a in A.blocks[label]['lines'] if c == 'callasm']
            hi = next((A.value(x[1]) for l in asm for c, x in A.blocks[l]['lines'] if c == 'ld' and x[0] == 'a'), None)
            if hi is None or A.value(st['var']) not in STAT:
                say('stat experience not understood', where)
                return []
            return [{'op': 'special', 'name': 'UnovaStatExp', 'stat': STAT[A.value(st['var'])], 'need': int((hi * 256) ** .5) // 4 * 4}]
        if s == 'ProfOaksPCBoot':
            rows = [(A.value(a[0]), a[2]) for c, a in A.blocks['OakRatings']['lines'] if c == 'rating']
            ops = [{'op': 'special', 'name': 'UnovaDexCount'}] + self.msg('OakPCText2')
            for n, t in rows[:-1]:
                k = f'{script_label(label)}.__{t}'
                ops.append({'op': 'branch', 'kind': 'goto', 'cond': {'var': 'VAR_RESULT', 'cmp': 'le', 'value': n}, 'label': self.sub(k, None)})
            # each rating goes on with the rest of the script
            rest = f'{script_label(label)}.__rated'
            for n, t in rows[:-1]:
                self.sub(f'{script_label(label)}.__{t}', self.msg(t) + [{'op': 'goto', 'label': rest}])
            ops += self.msg(rows[-1][1]) + [{'op': 'goto', 'label': rest}]
            tail = f'{label}.__rated'
            self.flow.need[tail], self.flow.change[tail] = set(self.flow.need[label]), set()
            at = next(i for i, (c, a) in enumerate(plain(label)) if c == 'special' and a[0] == s)
            _plain[tail] = plain(label)[at + 1:]
            self.flow.after[tail] = {i - at - 1: v for i, v in self.flow.after[label].items() if i > at}
            self.scripts[rest] = self.block(rest, tail, st)
            return ops + ['cut']
        say('unknown special', f'{s} ({where})')
        return []

    def menu(self, header, where):
        if not header:
            say('menu without lines', where)
            return []
        data = next((a[0] for c, a in A.blocks[header]['lines'] if c == 'dw'), None)
        rows = A.blocks[data]['lines'] if data in A.blocks else []
        out = [A.chars(a[0])[0] for c, a in rows if c == 'db' and a[0].startswith('"')]
        if not out or len(out) != A.value(rows[1][1][0]):
            say('menu not understood', f'{header} ({where})')
        return out

    def elevator(self, name, data, where):
        floors = [a for c, a in A.blocks[data]['lines'] if c == 'elevfloor']
        names = A.blocks['ElevatorFloorNames']['lines']
        ops, picks = [], []
        for i, (fl, warp, to) in enumerate(floors, 1):
            m = self.map_name(to, where)
            sub = self.sub(f'{name}.__floor{i}', [{'op': 'setdynamicwarp', 'map': U.our_id(to), 'warp': A.value(warp) - 1}, {'op': 'setvar', 'var': 'VAR_RESULT', 'value': 1}, {'op': 'return'}])
            w = A.maps[m]['warps'][A.value(warp) - 1]
            self.scripts[sub][0].update(x=w['x'], y=w['y'])
            ops.append({'op': 'menupush', 'text': self.made_up(''.join(A.strings(names[A.value(fl)][1][0]))), 'id': i})
            picks.append({'op': 'branch', 'kind': 'call', 'cond': {'var': 'VAR_RESULT', 'cmp': 'eq', 'value': i}, 'label': sub})
        return ops + [{'op': 'menu', 'b': 0}] + picks

    def mart(self, a, where):
        table = A.blocks['Marts']['lines']
        n = A.value(a[1])
        if a[0] not in GREET or n is None or n >= len(table):
            say('unknown shop', f'{a} ({where})')
            return []
        rows = [x for c, r in A.blocks[table[n][1][0]]['lines'] if c == 'db' for x in r]
        items = [self.N.item(x, where) for x in rows[1:] if x != '-1']
        if len(items) != A.value(rows[0]):
            notes[f'{a[1]}: the source counts {A.value(rows[0])} goods and lists {len(items)}'] += 1
        op = {'op': 'openmart', 'items': items}
        k = self.text(GREET[a[0]])
        if self.strings.get(k): op['greet'] = k
        return [op]

    def grotto_items(self, tier):
        return [self.N.item(a[0], tier) for c, a in A.blocks['HiddenGrottoItemsTier' + tier[-1]]['lines'] if c == 'db']

    def grotto(self, name, a, where):
        gid, items = a[0].replace('HIDDENGROTTO_', ''), self.grotto_items(a[1])
        if len(items) != 16: say('grotto without 16 finds', where)
        empty = self.sub(name + '.__empty', self.msg('GrottoEmptyText') + [{'op': 'end'}])
        return ([{'op': 'special', 'name': 'UnovaGrotto', 'id': gid, 'items': items}] + self.msg('FoundHiddenGrottoText')
                + [{'op': 'branch', 'kind': 'goto', 'cond': {'var': 'VAR_RESULT', 'cmp': 'eq', 'value': 0}, 'label': empty}] + self.msg('GrottoItemText')
                + [{'op': 'give', 'item': 'VAR_UNOVA_ITEM', 'count': 1}] + self.msg('ObtainedGrottoItemText') + [{'op': 'special', 'name': 'UnovaGrottoTaken', 'id': gid}, {'op': 'end'}])

    def gift(self, name, tier, where):
        """a present after a rematch: one of the finds of that tier"""
        ops, items = [{'op': 'random', 'max': 16}], self.grotto_items(tier)
        for n, it in enumerate(items):
            sub = self.sub(f'{name}.__gift{n}', [{'op': 'setvar', 'var': 'VAR_UNOVA_ITEM', 'value': it}, {'op': 'buffer', 'dst': 'STR_VAR_1', 'kind': 'item', 'src': it}, {'op': 'return'}])
            ops.append({'op': 'branch', 'kind': 'call', 'cond': {'var': 'VAR_RESULT', 'cmp': 'eq', 'value': n}, 'label': sub})
        return ops + self.msg('ObtainedTrainerGiftText') + [{'op': 'give', 'item': 'VAR_UNOVA_ITEM', 'count': 1}, {'op': 'setvar', 'var': 'VAR_RESULT', 'value': 1}, {'op': 'end'}]

    def edit(self, x, y, block, where):
        _, layout, sh, _ = self.built
        w, h = layout['width'], layout['height']
        if block is None or block >= len(sh.quads) or x % 2 or y % 2 or not (0 <= x < w and 0 <= y < h):
            say('block change that does not fit', f'{x},{y} {block} ({where})')
            return {'op': 'changeblock', 'x': x, 'y': y, 'cells': []}
        self.edits[(x, y)] = True
        op = {'op': 'changeblock', 'x': x, 'y': y, 'cells': [mt | (U.SOLID if sh.solid(block, k) else 0) for mt, k, _ in sh.quads[block]]}
        self.with_walls.setdefault((x, y), []).append((op, [U.EDGES.get(k, 0) for _, k, _ in sh.quads[block]]))
        return op

    with_walls = None

    # ----- a map's events
    def trainer(self, label, a, where):
        """first meeting, and the talk after it"""
        cls, tid, ev, seen, beaten, loss, then = a
        ops = [{'op': 'trainerbattle', 'args': ['TRAINER_' + self.N.trainer(cls, tid, where), self.text(seen), self.text(beaten)]}, {'op': 'setflag', 'flag': flag(ev)}]
        if plain(then)[:1] == [('endifjustbattled', [])]: ops.append({'op': 'end'})
        else: ops.append({'op': 'goto', 'label': self.label(then, {'jb': 1})})
        name = script_label(label)
        self.scripts[name] = ops
        self.scripts[name + '.__after'] = [{'op': 'goto', 'label': self.label(then, {})}]
        return name, flag(ev)


def row(lines, cmd, n):
    return [a for c, a in lines if c == cmd][n]


def flags_of(o):
    return flag(o['flag']) if o['flag'] else '0'


def write_map(N, flow, name, built, m, info):
    mp, layout, sh, kinds = built
    stem = mp['name']
    W = Writer(N, flow, stem, m, built, info['landmark_name'])
    W.with_walls = {}
    m['name'] = name
    kept = []
    for o in m['objects']:
        o['id'] = o['const'] or f"{stem}_{o['n']}"
        if o.get('beyond') or not (0 <= o['x'] < layout['width'] and 0 <= o['y'] < layout['height']):
            # (stand-ins for people of the map next door, so that the old screen had them at the seam; ours draws the neighbours themselves)
            notes[f"{name}: {o['const']} stands off the map, left out"] += 1
        elif o['sprite'] in GONE: notes['ropes of a bridge, left out'] += 1
        else: kept.append(o)
    ids = Counter(o['id'] for o in kept)
    for k, n in ids.items():
        if n > 1: say('two people of one name', f'{name}: {k}')
    # people
    for o in kept:
        where = f"{name}: {o['id']}"
        move = MOVES.get(o['move'].replace('SPRITEMOVEDATA_', ''))
        if not move: say('unknown way to stand', f"{o['move']} ({where})")
        e = {'local_id': o['id'], 'type': 'object', 'graphics_id': N.picture(o['sprite'], o['pal']), 'x': o['x'], 'y': o['y'], 'elevation': 3, 'movement_type': f'MOVEMENT_TYPE_{move}',
             'movement_range_x': 0, 'movement_range_y': 0, 'trainer_type': 'TRAINER_TYPE_NONE', 'trainer_sight_or_berry_tree_id': '0', 'script': '0x0', 'flag': flags_of(o)}
        if move and move.startswith('WANDER'):
            e['movement_range_x'], e['movement_range_y'] = A.value(o['rx']) + 1, A.value(o['ry']) + 1
        h1, h2 = A.value(o['h1']), A.value(o['h2'])
        if h1 == -1 and h2 != -1: e['time_mask'] = h2
        elif h1 != -1: e['hours'] = [h1, h2]
        s = o['script']
        if s:
            b = A.blocks.get(s)
            first = b['lines'][0] if b and b['lines'] else (None, [])
            if o['type'] == 'OBJECTTYPE_TRAINER':
                if first[0] != 'trainer': say('trainer without a battle', where)
                else:
                    e['script'], e['beat'] = W.trainer(s, first[1], where)
                    e['trainer_type'], e['trainer_sight_or_berry_tree_id'] = 'TRAINER_TYPE_NORMAL', str(A.value(o['sight']))
            elif o['type'] == 'OBJECTTYPE_ITEMBALL':
                if first[0] != 'itemball': say('item ball without an item', where)
                else:
                    e['script'], e['trainer_sight_or_berry_tree_id'] = 'Common_EventScript_FindItem', N.item(first[1][0], where)
                    if len(first[1]) > 1: say('item ball with a count', where)
            else:
                e['script'] = W.label(s, {})
        elif o['type'] == 'OBJECTTYPE_TRAINER': say('trainer without a script', where)
        mp['object_events'].append(e)
    # signs, hidden items
    spoken = set()
    for g in m['bgs']:
        where, x, y, kind = f"{name}: sign {g['x']},{g['y']}", g['x'], g['y'], g['func'].replace('BGEVENT_', '')
        spoken.add((x, y))
        first = (A.blocks.get(g['script']) or {'lines': []})['lines'][:1] or [(None, [])]
        if kind == 'ITEM':
            if first[0][0] != 'hiddenitem':
                say('hidden item without an item', where)
                continue
            it, ev = first[0][1]
            mp['bg_events'].append({'type': 'hidden_item', 'x': x, 'y': y, 'elevation': 3, 'item': N.item(it, where), 'flag': flag(ev), 'quantity': 1, 'underfoot': False})
            continue
        e = {'type': 'sign', 'x': x, 'y': y, 'elevation': 0, 'player_facing_dir': 'BG_EVENT_PLAYER_FACING_ANY'}
        if kind in ('UP', 'DOWN', 'LEFT', 'RIGHT'): e['facing'] = kind.lower()
        elif kind in ('IFSET', 'IFNOTSET'):
            if first[0][0] != 'conditional_event': say('sign without its flag', where)
            else:
                e['flag'], e['flagSet'] = flag(first[0][1][0]), kind == 'IFSET'
                g = {**g, 'script': first[0][1][1]}
        elif kind != 'READ': say('unknown sign', f'{kind} ({where})')
        e['script'] = W.label(g['script'], {})
        mp['bg_events'].append(e)
    # shelves, windows and machines that speak without an event of their own
    for y, r in enumerate(kinds):
        for x, k in enumerate(r):
            if k in TILE_STD and (x, y) not in spoken:
                mp['bg_events'].append({'type': 'sign', 'x': x, 'y': y, 'elevation': 0, 'player_facing_dir': 'BG_EVENT_PLAYER_FACING_ANY', 'script': W.label(A.std[TILE_STD[k]], {})})
                notes[f'tiles that speak for themselves: {k}'] += 1
    # tiles that start a scene
    for t in m['coords']:
        e = {'x': t['x'], 'y': t['y'], 'elevation': 0}
        n = A.value(t['scene'])
        if n != -1: e['var'], e['var_value'] = scene_var(name), str(n)
        e['script'] = W.label(t['script'], {})
        mp['coord_events'].append(e)
    head = {}
    scenes = [(s['n'], s['script']) for s in m['scenes'] if plain(s['script'])[0][0] != 'end']
    if scenes:
        if not m['scene_var']: say('scenes that nothing counts', name)
        head['onFrame'] = [{'var': scene_var(name), 'value': n, 'label': W.label(s, {})} for n, s in scenes]
    back = [W.label(c['script'], {}) for c in m['callbacks']]
    # boulders that fall into a hole
    boulders = []
    for c in m['callbacks']:
        for cmd, a in A.blocks[c['script']]['lines']:
            if cmd != 'usestonetable': continue
            for c2, r in A.blocks[a[0]]['lines']:
                if c2 != 'stonetable': continue
                w, o = m['warps'][A.value(r[0]) - 1], W.objects.get(r[1])
                if not o:
                    say('hole for a boulder that is not there', f'{name}: {r[1]}')
                    continue
                boulders.append({'x': w['x'], 'y': w['y'], 'who': o['id'], 'flag': flags_of(o), 'label': W.label(r[2], {})})
                if not o['flag']: say('boulder with no flag', f"{name}: {o['id']}")
    W.run()
    # a map that rebuilds itself starts from its own ground each time it is entered
    if W.edits:
        ground = []
        q = layout['map']
        for x, y in W.edits:
            op = {'op': 'changeblock', 'x': x, 'y': y, 'cells': [q[y + j][x + i] for j in (0, 1) for i in (0, 1)]}
            W.with_walls[(x, y)].append((op, [U.EDGES.get(kinds[y + j][x + i], 0) for j in (0, 1) for i in (0, 1)]))
            ground.append(op)
        for them in W.with_walls.values():
            if any(any(w) for _, w in them):
                for op, w in them: op['walls'] = w
                notes['blocks whose edges change too (`walls`)'] += 1
        head['onTransition'] = W.sub(f'Un_{name}.__setup', ground + [{'op': 'call', 'label': l} for l in back] + [{'op': 'end'}])
    elif back:
        head['onTransition'] = W.sub(f'Un_{name}.__setup', [{'op': 'call', 'label': l} for l in back] + [{'op': 'end'}])
    if boulders: mp['_boulders'] = boulders
    for e in mp['warp_events']:
        if e['dest_warp_id'] == '-1':
            if 'Elevator' not in name: say('door to where you came from', name)
            e['dest_map'], e['dest_warp_id'] = 'MAP_DYNAMIC', 'WARP_ID_DYNAMIC'
    finish(W)
    OWN.lay_over(name, mp, head, W, scene_var(name), say)
    once(W, mp['name'], [f['label'] for f in head.get('onFrame', [])] + [e['script'] for e in mp['coord_events']] + OWN.ONCE.get(name, []))
    one_breath(W, mp)
    handed(W)
    scripts = OrderedDict([('__map__', head)] if head else [])
    scripts.update(W.scripts)
    return mp, scripts, W


def write_room(N, flow, stem):
    """one of the eight rooms that are ours alone: tools/unova_rooms.py draws them and writes their map files, the scenes are tools/unova_own_legends.py's"""
    W, head = Writer(N, flow, stem), OrderedDict()
    OWN.lay_over(stem, load(f'maps/{stem}_map.json'), head, W, scene_var(stem), say)
    return OrderedDict([*([('__map__', head)] if head else []), *W.scripts.items()]), W.strings


def finish(W):
    for n, ops in W.scripts.items():
        if ops is None:
            say('label never written', f'{W.stem}: {n}')
            continue
        if 'cut' in ops: del ops[ops.index('cut'):]


def write_calls(N, flow):
    """the phone: who rings you (Un_Call_<CALL>), and what they say when you ring them (Un_Callee_<WHO>)"""
    W = Writer(N, flow, CALLS)
    rows = [a for c, a in A.blocks['PhoneContacts']['lines'] if c == 'phone' and a[4] != 'UnusedPhoneScript']
    for a in rows:
        who = a[4].replace('PhoneCalleeScript', '')
        ph = next((p for p in A.names('PHONE_') if p.endswith('_' + who.upper()) and not p.startswith('PHONE_CONTACT')), None)
        if who == 'Bill': continue  # nobody gives you his number here
        if not ph:
            say('phone friend without a number', who)
            continue
        W.scripts['Un_Callee_' + ph.replace('PHONE_', '')] = [{'op': 'goto', 'label': W.label(a[4], {'caller': ph})}]
        if a[1] in ('PHONECONTACT_MOM', 'PHONECONTACT_CHEREN', 'PHONECONTACT_BIANCA'):
            for c in A.names('SPECIALCALL_'):
                if c.startswith(f'SPECIALCALL_{who.upper()}_'):
                    W.scripts['Un_Call_' + c.replace('SPECIALCALL_', '')] = [{'op': 'goto', 'label': W.label(a[6], {'call': c, 'caller': ph})}]
    W.run()
    finish(W)
    OWN.lay_over_calls(W, say)
    return W


def landmarks():
    out = []
    for c, a in A.blocks['Landmarks']['lines']:
        out.append(re.sub(r'\s+', ' ', re.sub(r'[%¬\n]', ' ', ''.join(A.strings(a[2])))).strip())
    return out


def trade_rows(found):
    out, npcs = OrderedDict(), OrderedDict()
    table = [a for c, a in A.blocks['NPCTrades']['lines'] if c == 'npctrade']
    for stem, label, const in found:
        n = A.value(const)
        a = table[n]
        # (NPC_TRADE rows: dialogue, wanted, given, nickname, 2 of genes, item, trainer number, trainer, sex)
        key = 'INGAME_TRADE_UN_' + const.replace('NPC_TRADE_', '')
        clean = lambda s: A.chars(s)[0].replace('@', '').strip()
        N = trade_rows.names
        r = OrderedDict(source='unova', want=N.species[squash(N.mon(a[1], const)[8:])], give=N.species[squash(N.mon(a[2], const)[8:])], nickname=clean(a[3]), otName=clean(a[8]), otId=A.value(a[7]))
        r['heldItem'] = squash(N.item(a[6], const)[5:])
        out[key] = r
        npcs[f'{stem}:Un_{label}'] = key
    return out, npcs


def start_state(N, used):
    """what a new game of the source has set"""
    lines = A.blocks['InitializeEventsScript']['lines']
    l, first = 'InitializeEventsScript', []
    for c, a, *_ in A.flow(l):
        first.append((c, a))
    flags, sprites, idle = [], OrderedDict(), 0
    for c, a in first:
        if c in ('setevent', 'setflag'):
            f = flag(a[0])
            if f in ROOM_FLAGS: continue  # (your room sees to its own furniture)
            if f in used: flags.append(f)
            else: idle += 1
        elif c == 'variablesprite':
            if a[0] in VARIABLE: sprites[f'VAR_OBJ_GFX_ID_UN{VARIABLE[a[0]]}'] = N.picture(a[1], variable=False)
            else: say('unknown variable person', a[0])
        elif c not in ('end', 'return'): say('unknown start', c)
    flags.append('EVENT_UNOVA_INITIALIZED_EVENTS')
    print(f'start state: {len(flags)} flags, {len(sprites)} variable people ({idle} flags that nothing in Unova reads left out)')
    return list(OrderedDict.fromkeys(flags)), sprites


def build(src):
    A.load(src)
    maps = U.load_maps(src)
    built, _ = U.build(src)
    U.problems.clear()  # (the map importer's own remarks)
    N = trade_rows.names = Names()
    A.names_of_species = species_names(src)
    marks = landmarks()
    roots = [A.std[s] for s in TILE_STD.values()]
    for n in built:
        m = A.maps[n]
        roots += [s['script'] for s in m['scenes'] + m['callbacks'] + m['coords']]
        for c in m['callbacks']:
            for cmd, a in A.blocks[c['script']]['lines']:
                if cmd == 'usestonetable': roots += [r[2] for c2, r in A.blocks[a[0]]['lines'] if c2 == 'stonetable']
        for s in [o['script'] for o in m['objects'] if o['script']] + [g['script'] for g in m['bgs']]:
            first = (A.blocks.get(s) or {'lines': []})['lines'][:1] or [(None, [])]
            if first[0][0] == 'trainer': roots.append(first[0][1][6])
            elif first[0][0] == 'conditional_event': roots.append(first[0][1][1])
            elif first[0][0] not in ('itemball', 'hiddenitem'): roots.append(s)
    roots += [a[k] for c, a in A.blocks['PhoneContacts']['lines'] if c == 'phone' and 'Unused' not in a[4] and 'Bill' not in a[4] for k in (4, 6)]
    flow = Flow(roots)
    out, trees, trades = OrderedDict(), OrderedDict(), []
    for n, b in built.items():
        info = {'landmark_name': marks[A.value(maps[n]['landmark'])]}
        mp, scripts, W = write_map(N, flow, n, b, A.maps[n], info)
        out[mp['name']] = {'map': mp, 'scripts': scripts, 'strings': W.strings}
        for label, tree in W.trees.items():
            row_ = [x for c, a in A.blocks['FruitTreeItems']['lines'] if c == 'db' for x in a][A.value(tree) - A.value(A.names('FRUITTREE_')[0])]
            trees[label] = squash(N.item(row_, label)[5:])
        trades += [(mp['name'], l, t) for l, t in W.trades.items()]
    calls = write_calls(N, flow)
    out[CALLS] = {'scripts': calls.scripts, 'strings': calls.strings}
    for stem in OWN.LEGENDS.ROOMS:
        scripts, strings = write_room(N, flow, stem)
        out[stem] = {'scripts': scripts, 'strings': strings}
    # Crystal's `end` in a called script hands back to the caller, as its `return` does. `return` always does so here; `end` only
    # where the program carries a mark, which the phone and a battle resumed after a reload both lose.
    for f in out.values():
        for ops in f['scripts'].values():
            if isinstance(ops, list):
                for o in ops:
                    if o['op'] == 'end': o['op'] = 'return'
    used = set(re.findall(r'(?:EVENT|ENGINE)_\w+', json.dumps([[v.get('map'), v['scripts']] for v in out.values()])))
    return N, out, trees, trade_rows(trades), start_state(N, used)


def species_names(src):
    """the constants of the source that are POKeMON"""
    with open(os.path.join(src, 'constants', 'pokemon_constants.asm'), encoding='utf-8') as f:
        return set(re.findall(r'^\s+const\s+(\w+)', f.read(), re.M))


def once(W, stem, roots):
    """a scene that starts by itself starts again when the game is closed in the middle of it: what it hands over gets a flag of
    its own, set in the same breath, so the second run hands over nothing"""
    seen, todo = set(), list(roots)
    while todo:
        l = todo.pop()
        if l in seen or not isinstance(W.scripts.get(l), list): continue
        seen.add(l)
        ops, given = W.scripts[l], Counter()
        todo += [op['label'] for op in ops if 'label' in op]
        for i, op in enumerate(ops):
            if op['op'] not in GIFTS: continue
            what = re.sub(r'^(ITEM|SPECIES)_', '', op.get('item') if op['op'] == 'give' else op['species'])
            given[what] += 1
            if given[what] > 1: say('scene that gives the same thing twice', f'{l}: {what}')
            after = next((o for o in ops[i + 1:] if o['op'] in ('branch', 'setvar', 'copyvar')), {})
            if after.get('cond', {}).get('var') == 'VAR_RESULT': say('scene that reads whether its gift fitted', l)
            f = f'EVENT_UNOVA_GIVEN_{re.sub("(?<=[a-z0-9])(?=[A-Z])", "_", stem[5:]).upper()}_{what}'
            ops[i] = {'op': 'branch', 'kind': 'call', 'cond': {'flag': f, 'state': False}, 'label': W.sub(f'{l}.__give{i}', [op, {'op': 'setflag', 'flag': f}, {'op': 'return'}])}
            notes['gifts of scenes that are given once'] += 1


LEADER_BEATEN = re.compile(r'EVENT_UNOVA_BEAT_\w+$')
A_BADGE = re.compile(r'ENGINE_UNOVA_\w+BADGE$')
KEPT = ('setflag', 'clearflag', 'takeitem', 'removemoney', 'takecoins', 'addvar', 'setvar')   # what a save keeps


def keeps(op):
    return op['op'] in KEPT and op.get('var') != 'VAR_RESULT' or op.get('name') == 'UnovaGrottoTaken'


def only_words(S, ops):
    """does this stretch only speak and wait?"""
    return all(o['op'] in ('msg', 'wait', 'buffer', 'return', 'end') or o.get('name') == 'UnovaQuake' or
               o['op'] in ('call', 'goto') and only_words(S, S[o['label']]) for o in ops)


def hands_over(ops, i):
    """a gift, or the win that a badge comes with"""
    return ops[i]['op'] in GIFTS or ops[i]['op'] == 'setflag' and bool(LEADER_BEATEN.match(ops[i]['flag'])) and any(A_BADGE.match(o.get('flag', '')) for o in ops)


def breath(S, ops, i, flags):
    """what follows ops[i] and is kept by a save though words stand before it: (its places, a flag for each person who goes)"""
    late, gone, spoken = [], [], False
    for j in range(i + 1, len(ops)):
        o = ops[j]
        if keeps(o):
            if spoken: late.append(j)
        elif o['op'] in ('msg', 'wait') or o.get('name') == 'UnovaQuake' or o['op'] == 'call' and only_words(S, S[o['label']]): spoken = True
        elif o['op'] == 'hideobj':
            f = flags.get(o['who'], '0')
            if spoken and f != '0' and not any(q.get('flag') == f for q in ops[i:j]): gone.append({'op': 'setflag', 'flag': f})
        elif o['op'] in ('buffer', 'setvar'): pass
        # `there was no room for it`: the BAG always has room, and the line before has said so
        elif o['op'] == 'branch' and o['cond'].get('var') == 'VAR_RESULT' and o['cond']['value'] == 0 and ops[j - 1] == {'op': 'setvar', 'var': 'VAR_RESULT', 'value': 1}: pass
        else: break
    return late, gone


def one_breath(W, mp):
    """a gift, a badge, and what says that you have had it. The source says `received!` in between, and a game closed at that box
    would give it again, or never (a leader who is beaten hands over no badge): all that a save keeps goes before the words"""
    flags = {o['local_id']: o['flag'] for o in mp['object_events']}
    S, tails = W.scripts, set()
    for l, ops in list(S.items()):
        i = -1
        while isinstance(ops, list) and i + 1 < len(ops):
            i += 1
            if not hands_over(ops, i): continue
            # the tail that many gifts share can start with the flag or the price: each gets its own
            last = next((j for j in range(i + 1, len(ops)) if ops[j]['op'] == 'goto'), None)
            if last is not None and keeps(S[ops[last]['label']][0]) and any(o['op'] == 'msg' for o in ops[i:last]):
                tails.add(ops[last]['label'])
                ops[last:] = json.loads(json.dumps(S[ops[last]['label']]))
            # (a shop asks whether it fitted first: kept only once it did)
            fits = ops[i + 1] if i + 1 < len(ops) else {}
            if fits.get('op') == 'branch' and fits['cond'] == {'var': 'VAR_RESULT', 'cmp': 'eq', 'value': 0}: i += 1
            late, gone = breath(S, ops, i, flags)
            if not late and not gone: continue
            moved = [ops[j] for j in late] + gone
            for j in reversed(late): del ops[j]
            ops[i + 1:i + 1] = moved
            notes['gifts and badges that are told of after they are kept'] += 1
    # (the shared tails nobody comes to now)
    for l in tails - {o['label'] for ops in S.values() if isinstance(ops, list) for o in ops if 'label' in o}: del S[l]


def handed(W):
    """`do you have the PASS`: a visitor may have one from KANTO. What UNOVA itself gave is asked for, so its story keeps its order"""
    for l, ops in W.scripts.items():
        if not isinstance(ops, list): continue
        for i, op in enumerate(ops):
            if op['op'] != 'hasitem' or op['item'] not in OWN.HANDED: continue
            no = ops[i + 1] if i + 1 < len(ops) else {}
            if no.get('op') != 'branch' or no['cond'] != {'var': 'VAR_RESULT', 'cmp': 'eq', 'value': 0}:
                say('asks for a thing that KANTO gives too', f'{l}: {op["item"]}')
                continue
            ops[i:i + 2] = [dict(no, cond={'flag': OWN.HANDED[op['item']], 'state': False})]
            notes['things a visitor may bring from KANTO, asked for by the flag of UNOVA giving its own'] += 1


# ---------- files ----------
def dumps(o):
    return json.dumps(o, ensure_ascii=False, separators=(',', ':'))


def put_file(path, s):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(s)


def read_file(path):
    with open(path, encoding='utf-8', newline='') as f:
        return f.read()


def js_state(flags, sprites):
    return ("// unova_init_events.js — what a new game of UNOVA's source has set before its first step: its event flags, and whose\n"
            '// picture each of its variable people wears. Written by tools/import_unova_scripts.py; laid down once by ow_unova.js\n// seedUnova.\n'
            'export const UNOVA_INIT_EVENTS = [\n' + ''.join(f"\t'{f}',\n" for f in flags) + '];\n'
            'export const UNOVA_INIT_VARS = {\n' + ''.join(f"\t{k}: '{v}',\n" for k, v in sprites.items()) + '};\n')


def tree_text(rows):
    return '{\n' + ',\n'.join(f'{json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False)}' for k, v in rows.items()) + '\n}'


def write(out, trees, trades, start, before):
    put_data = lambda name, s: U.put(name, s.encode('utf-8'))
    shared = [(U.data(k), k.replace('/', '_')) for k in OURS] + [(TRADES, 'trades.json')]
    os.makedirs(before, exist_ok=True)
    for path, k in shared:
        if not os.path.exists(os.path.join(before, k)): shutil.copy2(path, os.path.join(before, k))
    for stem, f in out.items():
        if 'map' in f:
            p = U.data(f'maps/{stem}_map.json')
            if os.path.exists(p):
                old, new = json.loads(read_file(p)), f['map']
                theirs = lambda m: {k: v for k, v in m.items() if k not in ('object_events', 'coord_events', 'bg_events', 'warp_events', '_boulders')}
                if theirs(old) != theirs(new): say('map file differs from what import_unova.py builds', stem)
            put_data(f'maps/{stem}_map.json', dumps(f['map']))
        put_data(f'scripts/{stem}.json', dumps(f['scripts']))
        put_data(f'strings/{stem}.json', dumps(f['strings']))
    p = U.data('scripts/_index.json')
    put_data('scripts/_index.json', dumps(sorted({s for s in json.loads(read_file(p)) if not s.startswith('Unova')} | set(out))))
    p = U.data('berry_trees.json')
    raw = read_file(p)
    crlf, raw = '\r\n' in raw, raw.replace('\r\n', '\n')
    rows = OrderedDict((k, v) for k, v in json.loads(raw, object_pairs_hook=OrderedDict).items() if not k.startswith('Un_'))
    end = raw[raw.rindex('}') + 1:]
    if raw != tree_text(json.loads(raw, object_pairs_hook=OrderedDict)) + end: say('berry_trees.json is laid out another way', 'not written')
    else:
        rows.update(trees)
        put_data('berry_trees.json', (tree_text(rows) + end).replace('\n', '\r\n' if crlf else '\n'))
    raw = read_file(TRADES)
    t = json.loads(raw, object_pairs_hook=OrderedDict)
    if raw.rstrip('\r\n') != dumps(t): say('trades.json is laid out another way', 'not written')
    else:
        t['trades'] = OrderedDict([(k, v) for k, v in t['trades'].items() if v.get('source') != 'unova'] + list(trades[0].items()))
        t['npcs'] = OrderedDict([(k, v) for k, v in t['npcs'].items() if not v.startswith('INGAME_TRADE_UN_')] + list(trades[1].items()))
        put_file(TRADES, dumps(t) + raw[len(raw.rstrip('\r\n')):])
    put_file(INIT, js_state(*start).replace('\n', '\r\n') if '\r\n' in read_file(INIT) else js_state(*start))
    print('written to', U.OUT or U.DATA)


# ---------- the check: only what is on the disk, against the source counted from its bare text ----------
def check(src, before, additions):
    bad = Counter()
    miss = lambda kind, what: bad.update([(kind, what)])
    N, sources = Names(), U.script_files(src)
    names = [n for n in U.load_maps(src) if os.path.exists(U.data(f'maps/{U.our_stem(n)}_map.json'))]
    index, byid = load('map_index.json'), {}
    maps = {n: load(f'maps/{U.our_stem(n)}_map.json') for n in names}
    rooms = {s: load(f'maps/{s}_map.json') for s in OWN.LEGENDS.ROOMS}
    for mp in [*maps.values(), *rooms.values()]: byid[mp['id']] = mp
    specials = set(CONTRACT_SPECIALS)
    extra = read_file(additions) if additions and os.path.exists(additions) else ''
    trees, listed = load('berry_trees.json'), set(load('scripts/_index.json'))
    trades = json.loads(read_file(TRADES))
    count, texts_used = Counter(), 0

    def program(stem, mp):
        nonlocal texts_used
        S, T = load(f'scripts/{stem}.json'), load(f'strings/{stem}.json')
        if stem not in listed: miss('not in _index.json', stem)
        head = S.get('__map__', {})
        people = {o['local_id'] for o in mp['object_events']} if mp else set()
        used = set()

        def text(k, where):
            used.add(k)
            if not isinstance(T.get(k), str) or not T[k]: miss('text that is not there', f'{where}: {k}')

        def goes(k, where):
            if k not in S or not isinstance(S[k], list): miss('label that is not there', f'{where}: {k}')
        for l in [f['label'] for f in head.get('onFrame', [])] + ([head['onTransition']] if head.get('onTransition') else []): goes(l, stem)
        for f in head.get('onFrame', []):
            if not isinstance(f['value'], int): miss('scene number that is no number', stem)
        reached, todo = set(), [f['label'] for f in head.get('onFrame', [])] + [head.get('onTransition')]
        flags = {o['local_id']: o['flag'] for o in mp['object_events']} if mp else {}
        if mp:
            for e in mp['object_events'] + mp['bg_events'] + mp['coord_events']:
                k = e.get('script')
                if not k or k in ('0x0', 'Common_EventScript_FindItem'): continue
                goes(k, stem)
                todo.append(k)
                if e.get('trainer_type') == 'TRAINER_TYPE_NORMAL':
                    goes(k + '.__after', stem)
                    todo.append(k + '.__after')
            todo += [b['label'] for b in mp.get('_boulders', [])] + OWN.CALLED.get(stem[5:], [])
        else: todo += [k for k in S if re.match('Un_Call(ee)?_', k)]
        for l, ops in S.items():
            if l == '__map__': continue
            if l.endswith('Radio') or '_Text_' in l or '_EventScript_' in l: miss('label events.js would misread', l)
            if not ops or ops[-1]['op'] not in ('end', 'return', 'goto', 'warpxy', 'warp'): miss('script that runs off its end', f'{stem}: {l}')
            for i, op in enumerate(ops):
                k, where = op['op'], f'{stem}: {l}'
                if hands_over(ops, i) and any(breath(S, ops, i, flags)): miss('told of before a save keeps it', where)
                count[k] += 1
                if k not in OPS: miss('op nobody runs', f'{where}: {k}')
                if 'label' in op: goes(op['label'], where)
                if k == 'msg': text(op['text'], where)
                if k == 'menupush': text(op['text'], where)
                if k == 'buffer' and op['kind'] == 'string': text(op['src'], where)
                if k == 'openmart':
                    if op.get('greet'): text(op['greet'], where)
                    if not op['items']: miss('empty shop', where)
                if k == 'trainerbattle':
                    if op['args'][0].replace('TRAINER_', '', 1) not in N.teams: miss('trainer without a team', op['args'][0])
                    for t in op['args'][1:] + ([op['lose']] if op.get('lose') else []): text(t, where)
                for it in op.get('items', []) + [op[f] for f in ('item',) if f in op] + ([op['src']] if k == 'buffer' and op['kind'] == 'item' else []):
                    if it != 'VAR_UNOVA_ITEM' and not N.has_item(it): miss('item we do not have', f'{where}: {it}')
                sp = op.get('species') or (op['src'] if k == 'buffer' and op['kind'] == 'species' else None)
                if k == 'branch' and str(op['cond'].get('value')).startswith('SPECIES_'): sp = op['cond']['value']
                if sp and squash(sp.replace('SPECIES_', '')) not in N.species: miss('species we do not have', f'{where}: {sp}')
                if 'move' in op and squash(op['move'].replace('MOVE_', '')) not in N.moves: miss('move we do not have', f'{where}: {op["move"]}')
                if 'who' in op and op['who'] not in people | {'PLAYER', 'VAR_LAST_TALKED'}: miss('person who is not there', f'{where}: {op["who"]}')
                if k in ('warpxy', 'setdynamicwarp') or k == 'warp' and op['map'] != 'NONE':
                    if op['map'] not in byid or op['map'] not in index: miss('map that is not there', f'{where}: {op["map"]}')
                    elif k == 'setdynamicwarp' and op['warp'] >= len(byid[op['map']]['warp_events']): miss('door that is not there', where)
                if k == 'special':
                    count['special ' + op['name']] += 1
                    if op['name'] not in specials and not re.search(r'\b' + op['name'] + r'\b', extra): miss('special nobody knows', f'{where}: {op["name"]}')
                if k == 'setvar' and op['var'].startswith('VAR_SCENE_') and op['var'] not in OWN.SCENES and op['var'][10:] not in {m['name'] for m in [*maps.values(), *rooms.values()]}: miss('scene of a map that is not there', f'{where}: {op["var"]}')
                if k == 'setvar' and op['var'].startswith('VAR_OBJ_GFX') and not N.drawn(op['value']): miss('no picture', op['value'])
                if k == 'changeblock' and len(op['cells']) != 4: miss('block change without four cells', where)
                for f in [op.get('flag'), op.get('cond', {}).get('flag')]:
                    if f and not re.match(r'(EVENT|ENGINE)_UNOVA_\w+$|EVENT_TEMPORARY_UNTIL_MAP_RELOAD_\d+$', f) and f not in ROOM_FLAGS: miss('flag without our name', f'{where}: {f}')
        while todo:
            l = todo.pop()
            if not l or l in reached or l not in S: continue
            reached.add(l)
            todo += [op['label'] for op in S[l] if 'label' in op]
        for l in S:
            if l not in reached and l != '__map__': miss('label nobody comes to', f'{stem}: {l}')
        for t in T:
            if t not in used and T[t]: miss('text nobody says', f'{stem}: {t}')
        texts_used += len(used)
        return S

    for n, mp in maps.items():
        S = program(mp['name'], mp)
        # the same events counted from the file itself
        asm = [l.strip() for l in U.code(U.read(src, 'maps', sources[n]))]
        raw = Counter(l.split()[0] for l in asm if l)
        size = load(f"layouts/{mp['layout']}.json")
        gone = n == 'MistraltonCave1F'
        for l in asm:
            if l.startswith('object_event'):
                x, y, sprite = [s.strip() for s in l[12:].split(',')[:3]]
                gone += sprite in GONE or not (0 <= int(x) < size['width'] and 0 <= int(y) < size['height'])
        speaks = sum(1 for e in mp['bg_events'] if e.get('script') in {script_label(A.std[s]) for s in TILE_STD.values()} and not e.get('facing')) if A.std else 0
        raw.update(OWN.LEGENDS.ADDED.get(n, {}))
        for what, have, want in (('object_event', len(mp['object_events']), raw['object_event'] - gone), ('coord_event', len(mp['coord_events']), raw['coord_event'] + OWN.TILES.get(n, 0)),
                                 ('warp_event', len(mp['warp_events']), raw['warp_event'])):
            if have != want: miss('count differs from the source', f'{n}: {what} {have}, source {want}')
        if not raw['bg_event'] <= len(mp['bg_events']) <= raw['bg_event'] + speaks: miss('count differs from the source', f"{n}: bg_event {len(mp['bg_events'])}, source {raw['bg_event']} + up to {speaks}")
        count['people'] += len(mp['object_events'])
        count['signs and hidden items'] += len(mp['bg_events'])
        count['scene tiles'] += len(mp['coord_events'])
        for o in mp['object_events']:
            where = f"{n}: {o['local_id']}"
            if not (0 <= o['x'] < size['width'] and 0 <= o['y'] < size['height']): miss('person off the map', where)
            if not N.drawn(o['graphics_id']): miss('no picture', f"{where}: {o['graphics_id']}")
            if o['script'] == 'Common_EventScript_FindItem':
                count['item balls'] += 1
                if not N.has_item(o['trainer_sight_or_berry_tree_id']): miss('item we do not have', where)
                if o['flag'] == '0': miss('item ball that never goes', where)
            if o['trainer_type'] == 'TRAINER_TYPE_NORMAL':
                count['trainers'] += 1
                if not o.get('beat', '').startswith('EVENT_UNOVA_'): miss('trainer without `beat`', where)
            if 'FRUIT_TREE' in o['graphics_id'] and not trees.get(o['script']): miss('tree without a berry', where)
        scene, todo = set(), [f['label'] for f in S.get('__map__', {}).get('onFrame', [])] + [e['script'] for e in mp['coord_events']]
        while todo:
            l = todo.pop()
            if l in scene or l not in S: continue
            scene.add(l)
            todo += [op['label'] for op in S[l] if 'label' in op]
            if '.__give' not in l and any(op['op'] in GIFTS for op in S[l]): miss('gift a reload gives again', f'{n}: {l}')
        for g in mp['bg_events']:
            if g['type'] == 'hidden_item':
                count['hidden items'] += 1
                if not N.has_item(g['item']): miss('item we do not have', f"{n}: {g['item']}")
        for e in mp['warp_events']:
            if 'on' in e:
                count['doors that come and go with their block'] += 1
                x, y, bx, by = e['x'], e['y'], e['x'] & ~1, e['y'] & ~1
                states = {size['map'][y][x]} | {op['cells'][(y - by) * 2 + x - bx] for l, ops in S.items() if l != '__map__' for op in ops if op['op'] == 'changeblock' and (op['x'], op['y']) == (bx, by)}
                if not e['on'] or not set(e['on']) < states: miss('door tied to a ground it never has', f"{n}: ({x},{y})")
            if e['dest_map'] == 'MAP_DYNAMIC': continue
            if e['dest_map'] not in byid: miss('map that is not there', f"{n}: {e['dest_map']}")
        for b in mp.get('_boulders', []):
            count['holes for boulders'] += 1
            o = next((o for o in mp['object_events'] if o['local_id'] == b['who']), None)
            if not o or 'BOULDER' not in o['graphics_id'] or b['label'] not in S or b['flag'] != o['flag'] or b['flag'] == '0': miss('hole that does not work', f"{n}: {b['who']}")
    for stem, mp in rooms.items():
        if any(e.get('script') for e in mp['object_events'] + mp['bg_events'] + mp['coord_events']): program(stem, mp)
        for e in mp['object_events']:
            if not N.drawn(e['graphics_id']): miss('no picture', f"{stem}: {e['local_id']}")
        for e in mp['warp_events']:
            if e['dest_map'] not in byid or int(e['dest_warp_id']) >= len(byid[e['dest_map']]['warp_events']): miss('map that is not there', f"{stem}: {e['dest_map']} {e['dest_warp_id']}")
    for n in [*OWN.LEGENDS.MAPS, *OWN.LEGENDS.ADDED]:
        if n not in maps and n not in rooms: miss('scene of a map that is not there', n)
    calls = program(CALLS, None)
    stems = {mp['name'] for mp in maps.values()} | {CALLS} | {s for s in rooms if s in listed}
    for d in ('scripts', 'strings'):
        for f in U.listing(d):
            if f.startswith('Unova') and f[:-5] not in stems: miss('file of no map', f'{d}/{f}')
    asked = {op['call'] for s in stems for l, ops in load(f'scripts/{s}.json').items() if l != '__map__' for op in ops if op.get('name') == 'UnovaCall'}
    for c in asked:
        if 'Un_Call_' + c not in calls: miss('call nobody makes', c)
    for k, t in trades['trades'].items():
        if t.get('source') == 'unova' and (t['want'] not in N.species.values() or t['give'] not in N.species.values() or t['heldItem'] not in N.items): miss('trade we cannot make', k)
    for k, t in trades['npcs'].items():
        if k.startswith('Unova'):
            stem, l = k.split(':')
            if t not in trades['trades'] or l not in load(f'scripts/{stem}.json'): miss('trade nobody offers', k)
            count['trades'] += 1
    init = read_file(INIT).replace('\r\n', '\n')
    count['flags set at the start'] = len(re.findall(r"^\t'EVENT_UNOVA_\w+',$", init, re.M))
    if len(re.findall(r'^\tVAR_OBJ_GFX_ID_UN\d:', init, re.M)) != 7: miss('start state', 'not seven variable people')
    if before:
        for path, k, ours in ((U.data('scripts/_index.json'), 'scripts__index.json', None), (U.data('berry_trees.json'), 'berry_trees.json', 'Un_'), (TRADES, 'trades.json', None)):
            old, new = json.loads(read_file(os.path.join(before, k))), json.loads(read_file(path))
            if isinstance(old, list): old, new = [s for s in old if not s.startswith('Unova')], [s for s in new if not s.startswith('Unova')]
            elif ours: old, new = [x for x in old.items() if not x[0].startswith(ours)], [x for x in new.items() if not x[0].startswith(ours)]
            else:
                rest = lambda t: [[x for x in t['trades'].items() if x[1].get('source') != 'unova'], [x for x in t['npcs'].items() if not x[1].startswith('INGAME_TRADE_UN_')], [q for q in t if q not in ('trades', 'npcs')]]
                old, new = rest(old), rest(new)
            print(f'{k}: the keys of others are', 'the same' if old == new else 'CHANGED')
            if old != new: miss('keys of others changed', k)
    print(f'{len(maps)} maps, {texts_used} texts in use')
    print(', '.join(f'{k} {v}' for k, v in sorted(count.items())))
    for (k, w), n in sorted(bad.items()): print(f'  BAD {k}: {w}' + (f' (x{n})' if n > 1 else ''))
    print('check:', 'FAILED, %d faults' % len(bad) if bad else 'all right')
    return not bad


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    ap.add_argument('--write', action='store_true')
    ap.add_argument('--check', action='store_true')
    ap.add_argument('--before', help='the folder that keeps the shared files as they were')
    ap.add_argument('--additions', help='the list of specials asked for beside the contract')
    ap.add_argument('--out', help='write there, not into overworld/data')
    a = ap.parse_args()
    U.OUT = a.out
    if a.write and not a.before: ap.error('--write needs --before')
    if a.write or not a.check:
        N, out, trees, trades, start = build(a.src)
        n = Counter(op['op'] for f in out.values() for l, ops in f['scripts'].items() if l != '__map__' for op in ops)
        print(f"{sum(1 for f in out.values() if 'map' in f)} maps, {sum(len(f['scripts']) for f in out.values())} labels, {sum(n.values())} ops, {sum(len(f['strings']) for f in out.values())} texts, {len(trees)} trees, {len(trades[0])} trades")
        for k, v in sorted(notes.items()): print(f'  note {k}' + (f' (x{v})' if v > 1 else ''))
        wrong = [(k, w, v) for src_ in (A.problems, U.problems) for (k, w), v in sorted(src_.items())]
        for k, w, v in wrong: print(f'  PROBLEM {k}: {w}' + (f' (x{v})' if v > 1 else ''))
        if wrong:
            print(len(wrong), 'problems: nothing written')
            sys.exit(1)
        if a.write:
            write(out, trees, trades, start, a.before)
            for (k, w), v in sorted(U.problems.items()): print(f'  PROBLEM {k}: {w}')
            if U.problems: sys.exit(1)
    if a.check:
        if not A.std: A.load(a.src)
        if not check(a.src, a.before, a.additions): sys.exit(1)


if __name__ == '__main__':
    main()
