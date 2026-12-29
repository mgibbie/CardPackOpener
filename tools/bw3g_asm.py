#!/usr/bin/env python3
"""BW3G's assembly read into plain dicts: labels, constants, texts and map events. Unova's importers start from it.

    python -B -I tools/bw3g_asm.py --src <BW3G checkout>      # totals; exit 1 if anything could not be read

BLACK & WHITE 3: GENESIS (AzureKeys/BW3G) is a pokecrystal hack: rgbds assembly. It is only read, never run or built.
This file is code and symbols only; the text it reads belongs in overworld/data (gitignored).

Use (nothing is read on import; -I leaves the script's folder off sys.path, so add it):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)));  import bw3g_asm as A
    A.load(src)                     # about 5 seconds; follows the build's own INCLUDEs, in the assembler's order.
                                    # gfx/ and audio/ are left out. A file the build does not include is not read
                                    # (A.not_built() lists such .asm files). Returns A.blocks. A second call starts over.

BLOCKS      A.blocks: {label: block}, in the assembler's order
    block = { 'lines': [(cmd, [args])], 'at': [line number of each], 'notes': [comment of each, or ''],
              'next': the label that comes after it in the same SECTION, or None, 'file': 'maps/X.asm', 'line': n }
    - A local label's key is `Global.local`, and `.local` inside the args is written out the same way, so an arg that is
      a label can be looked up in A.blocks as it stands. "Label.local" in the source works as well.
    - Args are the source's own words, spaces trimmed, strings still in their quotes: '"DAN@"'. Macros stay commands
      (`object_event`, `trainer`, `db`, `landmark`...), engine code stays code (`ld`, `call`...).
    - Four names are used by two of the build's object files. The maps' (or the first) keeps the name, the other has its object
      file behind it (TVText, TVText_main), and the args that mean it say so too.
    - One spelling per command: the old aliases of macros/legacy.asm are replaced (`spriteface` -> turnobject,
      `checkmorn` -> checktime MORN, `step_down` -> step DOWN, `loadfont` -> opentext, warp_def, signpost...).
    - `const`, `enum`, EQU... lines are constants, not lines of a block.
  A.ends(label)      True if the last line stops or jumps away, False if it falls through into block['next'].
  A.flow(label)      [(cmd, args, label it stands in, line number)]: the block and all it falls through into.
  A.kind(label)      'script' | 'text' | 'movement' | 'code' | 'data' | 'empty', by its first line that tells.
  A.files            {path: {'labels': [..], 'head': [(cmd, args, line)] before its first label, 'lines': count}}
  A.count(prefix)    Counter of the commands used in the files whose path starts with prefix ('maps/').
  A.SCRIPT_COMMANDS, A.MOVEMENT_COMMANDS, A.TEXT_COMMANDS: the names of each language. A.ram: labels of wram/sram/hram.

CONSTANTS   the source's own macros are carried out, so const_def, enum, shift_const, trainerclass, add_tm... all count
  A.const(name)      its value. Unknown: a problem, and None.
  A.value(expr)      any expression of numbers and constants ('1 << 3', '$0600', '%101', 'TM01 + 2', '-1'), the same way.
  A.has(name)        True if const(name) would work. No problem noted.
  A.names(prefix)    [names that start with prefix], in the order they are defined ('EVENT_', 'ENGINE_', 'SPRITE_').
                     (MAP_ also gives a few that are no maps, MAP_MUSIC...: use A.map_by_const for the list of maps.)
  A.name_of(prefix, n)  the first name with that prefix and that value, or None.
  A.trainers         {class: {trainer id: its number, from 1}}; const(class) is the class's own number. The first
                     class, TRAINER_NONE, holds the PHONECONTACT_* ids, as in the source.
  A.unsolved         {name: expression} of the few that need an address in memory (wX - wY). Asking for one is a problem.

TEXT        what overworld/data/strings holds for Johto: line, next -> newline; para, page -> blank line; cont -> a space.
            `#` stays (`#MON`): events.js normalizeText writes it out.
  A.text(label, ram={}, tokens={})       the string, or None with a problem.
  A.text_info(label, ram={}, tokens={})  { 's', 'end': 'done'|'prompt'|'text_end', 'sounds': [commands],
              'waits': n of text_waitbutton/text_pause, 'ram': [buffers used], 'open': [what has no slot of ours] }, or None.
    - text_far is followed. A piece after text_ram goes on at the cursor.
    - <PLAYER>, <PLAY_G> -> {PLAYER}; <RIVAL> -> {RIVAL}; <PKMN> -> PKMN; <......> -> the dots; <PC> <TM> <TRAINER> <ROCKET>
      -> their word; wStringBuffer3/4/5 (MEM_BUFFER_0/1/2) -> {STR_VAR_1/2/3}.
    - Anything else that is filled in at run time (wStringBuffer1, wcd49, text_decimal wScriptVar, <USER>, text_today...)
      is written `{its name}` and listed in 'open'; text() makes each one a problem. Say what it is to be with
      ram={'wStringBuffer1': '{STR_VAR_2}'} or tokens={'<USER>': '...'}.
    - A word split at a line's end is joined and the break moves behind it: "a #-" / "MON called" -> "a #MON\\ncalled".
      A real hyphen stays (HARD), and so does a dash that breaks off speech (DASH).
  A.chars(arg)       one quoted string -> (our text, True if it ended with @).
  A.strings(label)   every string of the db lines of a block, as our text: names, menu items, a dex entry (next and page
                     carry on the string before them).
  A.texts(prefix)    the labels of all text blocks in the files whose path starts with prefix.

MAPS        A.maps: {name: map}, name as in `<name>_MapScripts` (= data/maps/maps.asm, so U.our_stem(name) works)
    map = { 'const': 'ASPERTIA_GYM' (the source's MAP_ name without MAP_), 'file', 'scene_var': 'wAspertiaGymSceneID' or None,
      'scenes':    [{ 'n', 'script', 'scene': 'SCENE_DEFAULT' (from the comment behind it) or None, 'line' }],
      'callbacks': [{ 'type': 'MAPCALLBACK_TILES', 'script', 'line' }],
      'warps':     [{ 'x','y', 'to': 'ASPERTIA_CITY', 'warp': 7 (from 1; -1 = where you came from), 'line' }],
      'coords':    [{ 'x','y', 'scene': 'SCENE_DEFAULT', 'script', 'line' }],
      'bgs':       [{ 'x','y', 'func': 'BGEVENT_READ', 'script', 'line' }],
      'objects':   [{ 'n' (its number in scripts, from 2), 'const': its name in scripts or None, 'x','y', 'sprite': 'SPRITE_LASS',
                      'move': 'SPRITEMOVEDATA_..', 'rx','ry', 'h1','h2': ints as in the source (-1, or hours / MORN|DAY|NITE in h2),
                      'pal': 'PAL_NPC_RED' or '0', 'type': 'OBJECTTYPE_SCRIPT', 'sight', 'script', 'flag', 'line' }] }
    x, y, rx, ry, h1, h2, sight and warp are numbers (x, y can be below 0). 'script' and 'flag' are None for 0 or -1.
    An entry past the count the game goes by has 'beyond': True (one, in MistraltonCave1F): the game never loads it.
    PLAYER is 0 and LAST_TALKED -2 where a script names an object.
  A.map_by_const     {'ASPERTIA_GYM': 'AspertiaGym'}
  A.std              {'pokecenternurse': 'PokecenterNurseScript'}: what jumpstd / callstd run.

PROBLEMS    A.problems: Counter of (kind, what); A.say(kind, what) adds one; A.report() prints them and returns 1 or 0.
            A.notes: the same for slips of the source that were read all the same (a wrong count, a text no label leads to).
"""
import argparse
import os
import re
import sys
from collections import Counter, OrderedDict

SKIP = ('gfx/', 'audio/')            # pictures and music: no importer reads them here
# the objects the Makefile links together (audio, wram and gfx/ aside)
ROOTS = ('constants.asm', 'data/maps/map_data.asm', 'home.asm', 'main.asm', 'data/text/common.asm', 'data/pokemon/dex_entries.asm',
         'data/pokemon/egg_moves.asm', 'data/pokemon/evos_attacks.asm', 'engine/movie/credits.asm', 'engine/overworld/events.asm')
RAM_FILES = ('wram.asm', 'sram.asm', 'hram.asm', 'vram.asm')

DIRECTIVES = set('db dw dl ds dc.b include incbin section shift fail warn printt printv rept endr if elif else endc export global '
                 'pushs pops pusho popo opt newcharmap setcharmap charmap union nextu endu assert static_assert'.split())
OPCODES = set('adc add and bit call ccf cp cpl daa dec di ei halt inc jp jr ld ldd ldh ldi ldhl nop or pop push res ret reti rl rla '
              'rlc rlca rr rra rrc rrca rst sbc scf set sla sra srl stop sub swap xor'.split())
CONST_COMMANDS = set('const_def const shift_const enum_start enum enum_set define'.split())

TEXT_STRINGS = {'text': '', 'line': '\n', 'next': '\n', 'para': '\n\n', 'page': '\n\n', 'cont': ' '}
TEXT_ENDS = ('done', 'prompt', 'text_end')
# scripts, text, movement, code: what never goes on to the line after it
STOPS = set('end return endall reloadandreturn jump farjump ptjump jumpstd jumptext jumptextfaceplayer farjumptext describedecoration '
            'fruittree hiddengrotto rematchgift scripttalkafter returnfromcredits done prompt text_end step_end step_resume step_loop '
            'step_stop remove_object reti'.split())

# charmap.asm: what a <token> is in our strings
TOKENS = {
    '<PLAYER>': '{PLAYER}', '<PLAY_G>': '{PLAYER}', '<RIVAL>': '{RIVAL}', '<PKMN>': 'PKMN', '<PK>': 'PK', '<MN>': 'MN', '<PO>': 'PO',
    '<KE>': 'KE', '<……>': '……', '<PC>': 'PC', '<TM>': 'TM', '<TRAINER>': 'TRAINER', '<ROCKET>': 'ROCKET', '<DOT>': '.',
    '<LV>': 'Lv', '<ID>': 'ID', '<LF>': '\n', '<NEXT>': '\n', '<LINE>': '\n', '<PARA>': '\n\n', '<CONT>': ' ', '<_CONT>': ' ', '<SCROLL>': ' ',
}
RUNTIME = ('<USER>', '<TARGET>', '<ENEMY>', '<MOM>', '<RED>', '<GREEN>')      # names the battle fills in
RAM = {'wStringBuffer3': '{STR_VAR_1}', 'wStringBuffer4': '{STR_VAR_2}', 'wStringBuffer5': '{STR_VAR_3}'}
BUFFER_IDS = ('wStringBuffer3', 'wStringBuffer4', 'wStringBuffer5', 'wStringBuffer2', 'wStringBuffer1', 'wEnemyMonNick', 'wBattleMonNick')
# a word at a line's end whose hyphen is a real one
HARD = set("young- snooze- electricity- hide-and- hot- dragon- Bwa-ha- star- World- half- high- passers- super- fruit- non-".split())
# speech that breaks off, or a damaged sign: left exactly as it is
DASH = set("Wha- did- …I- GY- Walk'- PROJECT-".split())

blocks, files, maps, map_by_const = OrderedDict(), OrderedDict(), OrderedDict(), {}
trainers, std, unsolved, ram = OrderedDict(), OrderedDict(), OrderedDict(), set()
problems, notes = Counter(), Counter()
hyphens = Counter()
_obj, _renamed = {}, {}
_vals, _strs, _macros, _legacy, _charmap = OrderedDict(), {}, {}, {}, {}
_uses, _seen = Counter(), []
SCRIPT_COMMANDS, MOVEMENT_COMMANDS, TEXT_COMMANDS = set(), set(), set()
_src = None


def say(kind, what):
    problems[(kind, str(what))] += 1


def note(kind, what):
    """A slip of the source's own, that was read all the same."""
    notes[(kind, str(what))] += 1


def report():
    for (kind, what), n in sorted(notes.items()):
        print(f'  note, {kind}: {what}' + (f' (x{n})' if n > 1 else ''))
    for (kind, what), n in sorted(problems.items()):
        print(f'  ? {kind}: {what}' + (f' (x{n})' if n > 1 else ''))
    return 1 if problems else 0


# ---------------------------------------------------------------- one line

def _split_comment(line):
    """(code, comment). A ; inside a string is not a comment."""
    quoted = False
    i = 0
    while i < len(line):
        c = line[i]
        if c == '\\' and quoted:
            i += 1
        elif c == '"':
            quoted = not quoted
        elif c == ';' and not quoted:
            return line[:i].rstrip(), line[i + 1:].strip()
        i += 1
    return line.rstrip(), ''


def _split_args(s):
    """Split at the commas outside strings and brackets."""
    out, cur, depth, quoted, i = [], '', 0, False, 0
    while i < len(s):
        c = s[i]
        if quoted and c == '\\' and i + 1 < len(s):
            cur += s[i:i + 2]
            i += 2
            continue
        if c == '"':
            quoted = not quoted
        elif not quoted and c in '([':
            depth += 1
        elif not quoted and c in ')]':
            depth -= 1
        if c == ',' and not quoted and not depth:
            out.append(cur.strip())
            cur = ''
        else:
            cur += c
        i += 1
    if quoted or depth:
        say('unbalanced line', s.strip())
    if cur.strip() or out:
        out.append(cur.strip())
    return out


def _outside_strings(s, fn):
    """fn on every part of s that is not in quotes."""
    return ''.join(p if p.startswith('"') else fn(p) for p in re.split(r'("(?:\\.|[^"\\])*")', s))


_WORD = re.compile(r'(?<![\w.$%])[A-Za-z_][\w#@]*(?![\w])')


def _expand(s, table, depth=0):
    """The strings EQUS gave a name, put in place of the name."""
    if not any(w in table for w in _WORD.findall(s)):
        return s
    if depth > 20:
        say('EQUS that never ends', s)
        return s
    return _expand(_outside_strings(s, lambda p: _WORD.sub(lambda m: table.get(m.group(0), m.group(0)), p)), table, depth + 1)


# ---------------------------------------------------------------- expressions

class Unsolved(Exception):
    pass


_TOKEN = re.compile(r'\s*(?:(?P<hex>\$[0-9A-Fa-f_]+)|(?P<num>\d[\d_]*)|(?P<str>"(?:\\.|[^"\\])*")|(?P<name>\.?[A-Za-z_][\w#@.]*)|'
                    r'(?P<op><<|>>|&&|\|\||==|!=|<=|>=|[-+*/%&|^~!()<>,]))')
# loosest first, as rgbds has them: + and - bind looser than & | ^
_LEVELS = [('||',), ('&&',), ('==', '!=', '<', '>', '<=', '>='), ('+', '-'), ('&', '|', '^'), ('<<', '>>'), ('*', '/', '%')]
_OPS = {
    '||': lambda a, b: int(bool(a or b)), '&&': lambda a, b: int(bool(a and b)), '==': lambda a, b: int(a == b), '!=': lambda a, b: int(a != b),
    '<': lambda a, b: int(a < b), '>': lambda a, b: int(a > b), '<=': lambda a, b: int(a <= b), '>=': lambda a, b: int(a >= b),
    '+': lambda a, b: a + b, '-': lambda a, b: a - b, '&': lambda a, b: a & b, '|': lambda a, b: a | b, '^': lambda a, b: a ^ b,
    '<<': lambda a, b: a << b, '>>': lambda a, b: a >> b, '*': lambda a, b: a * b, '/': lambda a, b: a // b, '%': lambda a, b: a % b,
}


class _Expr:
    def __init__(self, text):
        self.text, self.toks, self.i = text, [], 0
        pos, value_before = 0, False
        text = text.rstrip()
        while pos < len(text):
            m = re.compile(r'\s*%([01][01_]*)').match(text, pos) if not value_before else None
            if m:
                self.toks.append(('num', int(m.group(1).replace('_', ''), 2)))
                pos, value_before = m.end(), True
                continue
            m = _TOKEN.match(text, pos)
            if not m:
                raise Unsolved(f'cannot read {text!r}')
            pos, kind, word = m.end(), m.lastgroup, m.group(m.lastgroup)
            if kind == 'hex':
                self.toks.append(('num', int(word[1:].replace('_', ''), 16)))
            elif kind == 'num':
                self.toks.append(('num', int(word.replace('_', ''))))
            else:
                self.toks.append((kind, word))
            value_before = kind != 'op' or word == ')'

    def peek(self):
        return self.toks[self.i] if self.i < len(self.toks) else (None, None)

    def take(self, want=None):
        t = self.peek()
        if t[0] is None or (want and t[1] != want):
            raise Unsolved(f'cannot read {self.text!r}')
        self.i += 1
        return t

    def solve(self):
        v = self.level(0)
        if self.i != len(self.toks):
            raise Unsolved(f'cannot read {self.text!r}')
        return v

    def level(self, n):
        if n == len(_LEVELS):
            return self.unary()
        v = self.level(n + 1)
        while self.peek()[0] == 'op' and self.peek()[1] in _LEVELS[n]:
            op = self.take()[1]
            w = self.level(n + 1)
            if op in '/%' and not w:
                raise Unsolved(f'divided by 0: {self.text!r}')
            v = _OPS[op](v, w)
        return v

    def unary(self):
        kind, word = self.take()
        if kind == 'num':
            return word
        if kind == 'op' and word in '-+~!':
            v = self.unary()
            return {'-': -v, '+': v, '~': ~v, '!': int(not v)}[word]
        if kind == 'op' and word == '(':
            v = self.level(0)
            self.take(')')
            return v
        if kind == 'str':
            c = word[1:-1]
            if c in _charmap:
                return _charmap[c]
            raise Unsolved(f'no character {word}')
        if kind == 'name' and self.peek() == ('op', '('):
            return self.call(word.upper())
        if kind == 'name' and word in _vals:
            return _vals[word]
        raise Unsolved(word)

    def call(self, fn):
        self.take('(')
        if fn == 'DEF':
            v = self.take()[1]
            v = int(v in _vals or v in _strs)
        elif fn in ('HIGH', 'LOW'):
            v = self.level(0)
            v = (v >> 8) & 255 if fn == 'HIGH' else v & 255
        elif fn == 'STRLEN':
            v = len(self.take()[1][1:-1])
        elif fn == 'STRCMP':
            a = self.take()[1]
            self.take(',')
            b = self.take()[1]
            v = (a > b) - (a < b)
        else:                          # BANK(label) and the like need the finished ROM
            raise Unsolved(fn + '()')
        self.take(')')
        return v


def _solve(text):
    if not re.search(r'\bDEF\s*\(', text, re.I):
        text = _expand(text, _strs)
    return _Expr(text).solve()


def value(expr):
    """The number an expression stands for; None (and a problem) if it has none."""
    if isinstance(expr, int):
        return expr
    try:
        return _solve(expr)
    except Unsolved as e:
        say('no value', f'{expr}' + (f' ({e})' if str(e) != str(expr) else ''))
        return None


def const(name):
    return value(name)


def has(name):
    try:
        _solve(name)
        return True
    except Unsolved:
        return False


def names(prefix):
    return [n for n in _vals if n.startswith(prefix)]


def name_of(prefix, n):
    return next((k for k, v in _vals.items() if v == n and k.startswith(prefix)), None)


# ---------------------------------------------------------------- carrying out constants and their macros

_DEFINE = re.compile(r'^\s*([A-Za-z_][\w#@]*):?(\s+EQUS|\s+EQU|\s+SET|\s*=)(?=[\s"$(%-])\s*(.*)$', re.I)
_IF, _REPT = re.compile(r'^\s*(if|elif|else|endc)\b\s*(.*)$', re.I), re.compile(r'^\s*(rept|endr)\b\s*(.*)$', re.I)
_uniq = [0]
_class = [None]


class _Frame:
    """One use of a macro: its args, which `shift` moves along, and its own number."""
    def __init__(self, args):
        _uniq[0] += 1
        self.args, self.tag = list(args), str(_uniq[0])

    def fill(self, line):
        # a function, so that a backslash in an arg stays one
        line = re.sub(r'\\([1-9@])', self.one, line)
        return re.sub(r'\b_NARG\b', str(len(self.args)), line)

    def one(self, m):
        n = m.group(1)
        return self.tag if n == '@' else self.args[int(n) - 1] if int(n) <= len(self.args) else ''


def _run(lines, where, frame=None):
    """Carry out lines (no labels) as rgbds would, for the constants they define."""
    i = 0
    while i < len(lines):
        line = lines[i]
        if frame:
            if line.strip().lower() == 'shift':
                frame.args.pop(0)
                i += 1
                continue
            line = frame.fill(line)
        m, r = _IF.match(line), _REPT.match(line)
        if m and m.group(1).lower() == 'if':
            arms, depth, j = [[m.group(2), []]], 1, i + 1
            while j < len(lines):
                k = _IF.match(lines[j])
                w = k.group(1).lower() if k else ''
                depth += {'if': 1, 'endc': -1}.get(w, 0)
                if not depth:
                    break
                if depth == 1 and w in ('elif', 'else'):
                    arms.append([k.group(2) if w == 'elif' else '1', []])
                else:
                    arms[-1][1].append(lines[j])
                j += 1
            else:
                say('if without endc', where)
            for test, body in arms:
                try:
                    yes = _solve(frame.fill(test) if frame else test)
                except Unsolved as e:
                    say('if that cannot be decided', f'{where}: {test} ({e})')
                    yes = 0
                if yes:
                    _run(body, where, frame)
                    break
            i = j + 1
            continue
        if r and r.group(1).lower() == 'rept':
            body, depth, j = [], 1, i + 1
            while j < len(lines):
                k = _REPT.match(lines[j])
                depth += {'rept': 1, 'endr': -1}.get(k.group(1).lower(), 0) if k else 0
                if not depth:
                    break
                body.append(lines[j])
                j += 1
            for _ in range(value(r.group(2)) or 0):
                _run(body, where, frame)
            i = j + 1
            continue
        _run_line(line, where)
        i += 1


def _run_line(line, where):
    m = _DEFINE.match(line)
    if m:
        name, how, rest = m.group(1), m.group(2).strip().upper(), m.group(3).strip()
        name = _strs.get(name, name) if how != 'EQUS' else name
        if how == 'EQUS':
            if not re.fullmatch(r'"(?:\\.|[^"\\])*"', rest):
                say('EQUS that is not one string', f'{where}: {line.strip()}')
            _strs[name] = re.sub(r'\\(["\\])', r'\1', rest[1:-1])
            return
        if how == 'EQU' and name in _vals:
            say('constant defined twice', f'{name} ({where})')
        try:
            _vals[name] = _solve(rest)
        except Unsolved:
            unsolved[name] = rest
        return
    if not line.strip():
        return
    word, _, rest = line.strip().partition(' ') if '\t' not in line.strip() else re.match(r'(\S+)(\s*)(.*)$', line.strip()).groups()
    if word in _macros:
        _call(word, _split_args(rest), where)


def _call(name, args, where):
    if name == 'trainerclass':
        _class[0] = args[0]
        trainers[args[0]] = OrderedDict()
    _run(_macros[name], where, _Frame(args))
    if name == 'const' and _class[0] and where.startswith('constants/trainer_constants'):
        trainers[_class[0]][args[0]] = _vals[args[0]]


def _defines(name, seen=()):
    """True if this macro defines constants, itself or through another."""
    if name in CONST_COMMANDS:
        return True
    for line in _macros.get(name, ()):
        if re.search(r'\bEQUS?\b', line):
            return True
        w = (line.split() or [''])[0]
        if w in _macros and w != name and w not in seen and _defines(w, seen + (name,)):
            return True
    return False


# ---------------------------------------------------------------- files into blocks

_LABEL = re.compile(r'^([A-Za-z_][\w#@]*)?(\.(?:[\w#@]|\\@)+)?(?:(::?)|(?=\s|$))')


class _Walk:
    def __init__(self):
        self.glob = self.cur = self.obj = None

    def root(self, path):
        """One object file: only labels with :: are seen outside it, so two of them can use one name."""
        self.glob = self.cur = None
        self.obj = os.path.basename(path)[:-4]
        self.file(path)

    def free(self, name, path):
        if name not in blocks or _obj[name] == self.obj:
            return name
        new = f'{name}_{self.obj}'
        _renamed.setdefault(self.obj, {})[name] = new
        note('name used in two object files', f'{name}: {blocks[name]["file"]}; {new}: {path}')
        return new

    def file(self, path, consts=False):
        if path in files:
            return
        full = os.path.join(_src, path)
        if not os.path.isfile(full):
            say('no such file', path)
            return
        with open(full, encoding='utf-8') as f:
            raw = f.read().split('\n')
        info = files[path] = {'labels': [], 'head': [], 'lines': len(raw)}
        macro, body, hold = None, [], []
        for no, text in enumerate(raw, 1):
            s, note = _split_comment(text)
            if macro:
                if s.strip().lower() == 'endm':
                    self.macro(macro, body, path)
                    macro = None
                else:
                    body.append(s)
                continue
            if not s.strip():
                continue
            m = re.match(r'^\s*([A-Za-z_]\w*)::?\s+MACRO\s*$', s, re.I)
            if m:
                macro, body = m.group(1), []
                continue
            m = re.match(r'^(?:(\w+)::?)?\s*INCLUDE\s+"([^"]+)"\s*$', s, re.I)
            if m:
                if m.group(1):                                 # Label:: INCLUDE "its data"
                    self.line(path, info, no, m.group(1) + ':', note)
                if not m.group(2).startswith(SKIP):
                    self.file(m.group(2), consts or path == 'constants.asm')
                elif m.group(2) not in _seen:
                    _seen.append(m.group(2))
                continue
            if consts or path == 'constants.asm':
                hold.append(s)
                m = re.match(r'^\s*charmap\s+"([^"]+)"\s*,\s*(\S+)$', s)
                if m:
                    _charmap[m.group(1)] = int(m.group(2).replace('$', '0x'), 0)
                if _IF.match(s) or _REPT.match(s):
                    if s.split()[0].lower() not in ('endc', 'endr'):
                        continue                               # the whole of it is run at its end
                    if sum({'if': 1, 'rept': 1, 'endc': -1, 'endr': -1}.get(h.split()[0].lower(), 0) for h in hold):
                        continue
                elif re.match(r'^\s*(if|rept)\b', hold[0], re.I):
                    continue
                _run(hold, path)
                hold = []
                continue
            self.line(path, info, no, s, note)
        if macro:
            say('macro without ENDM', f'{path}: {macro}')
        if hold:
            say('if or rept without its end', path)

    def macro(self, name, body, path):
        _macros[name] = body
        if path == 'macros/legacy.asm':
            _legacy[name] = body
        for where, group in (('macros/scripts/events.asm', SCRIPT_COMMANDS), ('macros/scripts/movement.asm', MOVEMENT_COMMANDS),
                             ('macros/scripts/text.asm', TEXT_COMMANDS)):
            if path == where:
                group.add(name)

    def line(self, path, info, no, s, note):
        m = _DEFINE.match(s)
        if m:
            _run_line(s, path)
            return
        if not s[0].isspace():
            m = _LABEL.match(s)
            first = re.match(r'[\w.]+', s)
            word = first.group(0) if first else s
            if m and m.group(0) and not (m.group(3) is None and m.group(2) is None):
                if m.group(1) and m.group(2):
                    name = m.group(1) + m.group(2)
                elif m.group(2):
                    if not self.glob:
                        say('local label without a global one', f'{path}:{no} {word}')
                    name = f'{self.glob}{m.group(2)}'
                else:
                    name = self.glob = self.free(m.group(1), path)
                self.label(name, path, info, no)
                s = s[m.end():]
                if not s.strip():
                    return
            elif word.lower() not in DIRECTIVES and word not in _macros:
                say('word at the start of a line that is no label', f'{path}:{no} {word}')
                return
        s = s.strip()
        s = self.legacy(s)
        word = re.match(r'\S+', s).group(0)
        rest = s[len(word):].strip()
        if word.lower() == 'section':
            self.cur = self.glob = None
            return
        if word.lower() in DIRECTIVES or word.lower() in OPCODES:
            word = word.lower()
        elif word not in _macros and word not in _strs:
            say('unknown command', word)
        args = _split_args(rest)
        if word in _macros and _defines(word):
            _call(word, args, path)
            if word in CONST_COMMANDS:
                if not info['labels']:
                    info['head'].append((word, args, no))
                _uses[(path, word)] += 1
                return
        if self.glob:
            args = [self.local(a) for a in args]
        _uses[(path, word)] += 1
        if not info['labels']:
            info['head'].append((word, args, no))
        if self.cur:
            b = blocks[self.cur]
            b['lines'].append((word, args))
            b['at'].append(no)
            b['notes'].append(note)

    def local(self, arg):
        """.name -> Global.name"""
        if '.' not in arg:
            return arg
        return _outside_strings(arg, lambda p: re.sub(r'(?<![\w.])\.(?=[A-Za-z_0-9])', self.glob + '.', p))

    def legacy(self, s):
        """The old names of commands, and the old macros that only put the same args in another order."""
        word = re.match(r'\S+', s).group(0)
        if word in _macros and word in _legacy:
            args = _split_args(s[len(word):].strip())
            body = [b for b in _legacy[word] if b.strip()]
            if len(body) != 1:
                say('old macro that is not one line', word)
                return s
            return re.sub(r'\\([1-9])', lambda m: args[int(m.group(1)) - 1] if int(m.group(1)) <= len(args) else '', body[0]).strip()
        if word in _legacy:
            s = _legacy[word] + s[len(word):]
        return _expand(s, {k: v for k, v in _legacy.items() if k.startswith('PERSONTYPE_')}) if 'PERSONTYPE_' in s else s

    def label(self, name, path, info, no):
        if name in blocks:
            say('label defined twice', f'{name} ({path}:{no} and {blocks[name]["file"]}:{blocks[name]["line"]})')
        if self.cur:
            blocks[self.cur]['next'] = name
        blocks[name] = {'lines': [], 'at': [], 'notes': [], 'next': None, 'file': path, 'line': no}
        info['labels'].append(name)
        _obj[name] = self.obj
        self.cur = name


def load(src):
    """Read the whole build. Returns blocks."""
    global _src
    _src = src
    for d in (blocks, files, maps, map_by_const, trainers, std, unsolved, ram, problems, notes, hyphens, _obj, _renamed, _vals, _strs, _macros, _legacy, _charmap,
              _uses, _seen, SCRIPT_COMMANDS, MOVEMENT_COMMANDS, TEXT_COMMANDS):
        d.clear()
    _uniq[0], _class[0] = 0, None
    walk = _Walk()
    walk.file(ROOTS[0], True)
    path = os.path.join(src, 'macros/legacy.asm')
    if os.path.isfile(path):
        with open(path, encoding='utf-8') as f:
            for name in re.findall(r'^(\w+)\s+EQUS\b', f.read(), re.M):
                _legacy[name] = _strs[name]
    TEXT_COMMANDS.update(list(TEXT_STRINGS) + ['done', 'prompt'])
    for r in ROOTS[1:]:
        walk.root(r)
    for label, b in blocks.items():
        new = _renamed.get(_obj[label])
        if new:
            b['lines'] = [(c, [_outside_strings(a, lambda p: _WORD.sub(lambda m: new.get(m.group(0), m.group(0)), p)) for a in args])
                          for c, args in b['lines']]
    for r in RAM_FILES:
        with open(os.path.join(src, r), encoding='utf-8') as f:
            ram.update(re.findall(r'^([A-Za-z_]\w*)::?', f.read(), re.M))
    # a constant that leaned on a later one
    for name in list(unsolved):
        try:
            _vals[name] = _solve(unsolved[name])
            del unsolved[name]
        except Unsolved:
            pass
    _load_std()
    _load_maps()
    return blocks


def not_built():
    """The .asm files of the source the build never includes (nor the ones left out as pictures and music)."""
    out = []
    for d, dirs, fs in os.walk(_src):
        for f in fs:
            p = os.path.relpath(os.path.join(d, f), _src).replace(os.sep, '/')
            if p.endswith('.asm') and p not in files and p not in RAM_FILES and not p.startswith(SKIP):
                out.append(p)
    return sorted(out)


def count(prefix=''):
    out = Counter()
    for (path, word), n in _uses.items():
        if path.startswith(prefix):
            out[word] += n
    return out


# ---------------------------------------------------------------- blocks

def _block(label):
    if label not in blocks:
        say('no such label', label)
        return None
    return blocks[label]


def _stops(cmd, args):
    if cmd in ('jp', 'jr'):
        return len(args) == 1
    if cmd == 'ret':
        return not args
    return cmd in STOPS


def ends(label):
    b = _block(label)
    return bool(b and b['lines'] and _stops(*b['lines'][-1]))


def flow(label):
    out, seen = [], set()
    while label and label not in seen:
        b = _block(label)
        if not b:
            break
        seen.add(label)
        out += [(c, a, label, n) for (c, a), n in zip(b['lines'], b['at'])]
        if b['lines'] and _stops(*b['lines'][-1]):
            break
        label = b['next']
    return out


def _starts_text(cmd):
    return cmd in TEXT_COMMANDS and cmd not in ('next', 'page')       # a printer's or a menu's string can open with next


def kind(label):
    for cmd, args, _, _ in flow(label):
        if _starts_text(cmd):
            return 'text'
        if cmd in SCRIPT_COMMANDS:
            return 'script'
        if cmd in MOVEMENT_COMMANDS:
            return 'movement'
        if cmd in OPCODES:
            return 'code'
        return 'data'
    return 'empty'


# ---------------------------------------------------------------- text

def chars(arg, tokens=None, opened=None):
    """A quoted string in our characters, and whether an @ ended it."""
    if not re.fullmatch(r'"(?:\\.|[^"\\])*"', arg):
        say('not a string', arg)
        return '', False
    s = re.sub(r'\\(["\\])', r'\1', arg[1:-1])
    s, at, after = s.partition('@')
    if after.strip('@'):                                       # names are filled up with @
        say('text behind an @', arg)
    out = ''
    for part in re.split(r'(<[^<> ]+>)', s):
        if tokens and part in tokens:
            out += tokens[part]
        elif part in TOKENS:
            out += TOKENS[part]
        elif part in RUNTIME and opened is not None:
            out += '{' + part[1:-1] + '}'
            opened.append(part)
        elif re.fullmatch(r'<[^<> ]+>', part) and (part in _charmap or re.fullmatch(r'<[A-Z_]+>', part)):
            say('text token we have no word for', part)
            out += part
        else:
            for c in part:
                if c not in _charmap and c not in 'dlmrstv':       # ('d 'l 'm 'r 's 't 'v are one character there)
                    say('character that is not in charmap.asm', c)
            out += part.replace('¯', ' ').replace('%', '')         # soft breaks in place names
    return out, bool(at)


def strings(label):
    out, going = [], False
    for cmd, args in (_block(label) or {'lines': ()})['lines']:
        if cmd != 'db' and cmd not in TEXT_STRINGS:
            going = False
            continue
        for a in args:
            if a.startswith('"'):
                s, end = chars(a)
                if going and cmd in TEXT_STRINGS:
                    out[-1] = _join(out[-1], TEXT_STRINGS[cmd], s)
                else:
                    out.append(s)
                going = not end
    return out


def _join(s, sep, piece):
    """Put a piece behind s; a word split over the two lines is made whole and the break moves behind it."""
    if sep and s.endswith('-') and piece and not piece[0].isspace():
        left = re.search(r'\S*$', s).group(0)
        if left.endswith('--') or left in DASH:
            hyphens[('dash', left)] += 1
        elif left in HARD:
            hyphens[('hard', left)] += 1
            if sep == ' ':
                return s + piece
        else:
            word, space, rest = re.match(r'(\S+)(\s*)([\s\S]*)$', piece).groups()
            hyphens[('soft', left + '/' + word)] += 1
            return s[:-1] + word + (sep + rest if rest else '')
    return s + sep + piece


def text_info(label, ram=None, tokens=None, _deep=0):
    ram = dict(RAM, **(ram or {}))
    if label not in blocks:
        say('no such text', label)
        return None
    info = {'s': '', 'end': None, 'sounds': [], 'waits': 0, 'ram': [], 'open': []}
    s, sep, opened = '', '', info['open']

    def fill(name, what):
        info['ram'].append(name)
        if name in ram:
            return ram[name]
        opened.append(what)
        return '{' + name + '}'

    lines = flow(label)
    for i, (cmd, args, _, no) in enumerate(lines):
        piece = None
        if cmd in TEXT_STRINGS:
            if len(args) != 1:
                say('text line with other than one string', f'{label}: {cmd} {", ".join(args)}')
                return None
            piece, stopped = chars(args[0], tokens, opened)
            sep += TEXT_STRINGS[cmd]
            if stopped and i + 1 < len(lines) and lines[i + 1][0] in list(TEXT_STRINGS)[1:]:
                say('text line behind an @', f'{label} (line {no})')
        elif cmd in TEXT_ENDS:
            info['end'] = info['end'] or cmd
            left = [c for c, _, _, _ in lines[i + 1:]]
            if left and left != ['text_end']:
                note('lines behind the end of a text, never shown', f'{label}: {left[0]}')
            break
        elif cmd == 'text_start':
            pass
        elif cmd in ('text_ram', 'text_bcd', 'text_decimal'):
            piece = fill(args[0], f'{cmd} {args[0]}')
        elif cmd == 'text_buffer':
            n = value(args[0])
            piece = fill(BUFFER_IDS[n], f'{cmd} {args[0]}') if n is not None else ''
        elif cmd == 'text_today':
            piece = fill('text_today', cmd)
        elif cmd == 'text_far':
            deep = text_info(args[0], ram, tokens, _deep + 1) if _deep < 5 else None
            if not deep:
                return None
            piece = deep['s']
            for k in ('sounds', 'ram', 'open'):
                info[k] += deep[k]
            info['waits'] += deep['waits']
            if deep['end'] != 'text_end':
                info['end'] = deep['end']
        elif cmd == 'text_dots':
            piece = '…' * (value(args[0]) or 0)
        elif cmd == 'text_low':
            sep += '\n'
        elif cmd in ('text_scroll',):
            sep += ' '
        elif cmd in ('text_waitbutton', 'text_pause', 'text_linkwaitbutton'):
            info['waits'] += 1
        elif cmd.startswith('sound_') and cmd in TEXT_COMMANDS:
            info['sounds'].append(cmd)
        elif cmd == 'text_asm':
            opened.append('text_asm')             # engine code picks the rest
            info['end'] = info['end'] or cmd
            break
        else:
            say('not a text command', f'{label}: {cmd}')
            return None
        if piece is not None:
            if piece:
                s, sep = _join(s, sep, piece), ''
    if not info['end']:
        say('text that never ends', label)
        return None
    info['s'] = re.sub(r'\n{3,}', '\n\n', s).strip('\n')
    return info


def text(label, ram=None, tokens=None):
    info = text_info(label, ram, tokens)
    if not info:
        return None
    for what in info['open']:
        say('text with something we have no slot for', f'{label}: {what}')
    return info['s']


def texts(prefix=''):
    return [k for k, b in blocks.items() if b['file'].startswith(prefix) and b['lines'] and _starts_text(b['lines'][0][0])]


# ---------------------------------------------------------------- the maps

def _load_std():
    """The std names are one enum; std_scripts.asm lists their scripts in the same order."""
    order = [ls[0][0] for ls in ([a] for c, a in blocks.get('StdScripts', {'lines': []})['lines'] if c == 'dba')]
    with open(os.path.join(_src, 'constants/std_constants.asm'), encoding='utf-8') as f:
        found = re.findall(r'^\s*enum\s+(\w+)', f.read(), re.M)
    if len(order) != len(found):
        say('std scripts', f'{len(found)} names, {len(order)} scripts')
    for name in found:
        n = _vals[name]
        if n < len(order):
            std[name] = order[n]


def _entry(where, cmd, args, spec):
    """One event line as a dict. spec: (field, is a number)..."""
    if len(args) != len(spec):
        say('event with another number of fields', f'{where}: {cmd} {", ".join(args)}')
        return None
    out = {}
    for (field, number), a in zip(spec, args):
        out[field] = value(a) if number else (None if field in ('script', 'flag') and a in ('0', '-1') else a)
    return out


_EVENTS = {
    'warp_event': ('warps', (('x', 1), ('y', 1), ('to', 0), ('warp', 1))),
    'coord_event': ('coords', (('x', 1), ('y', 1), ('scene', 0), ('script', 0))),
    'bg_event': ('bgs', (('x', 1), ('y', 1), ('func', 0), ('script', 0))),
    'object_event': ('objects', (('x', 1), ('y', 1), ('sprite', 0), ('move', 0), ('rx', 1), ('ry', 1), ('h1', 1), ('h2', 1), ('pal', 0),
                                 ('type', 0), ('sight', 1), ('script', 0), ('flag', 0))),
    'scene_script': ('scenes', (('script', 0),)),
    'callback': ('callbacks', (('type', 0), ('script', 0))),
}


def _load_maps():
    consts = {}
    for label in files.get('data/maps/attributes.asm', {'labels': []})['labels']:
        for cmd, args in blocks[label]['lines']:
            if cmd == 'map_attributes':
                consts[args[0]] = args[1]
    for cmd, args in [ln for f in ('data/maps/attributes.asm',) for ln in ((c, a) for c, a, _ in files.get(f, {'head': []})['head'])]:
        if cmd == 'map_attributes':
            consts[args[0]] = args[1]
    scene_vars = {a[0]: a[1] for c, a in blocks.get('MapScenes', {'lines': []})['lines'] if c == 'scene_var'}
    for label in [k for k in blocks if k.endswith('_MapScripts')]:
        name = label[:-len('_MapScripts')]
        b = blocks[label]
        m = {'const': consts.get(name), 'file': b['file'], 'scene_var': scene_vars.get(consts.get(name)), 'scenes': [], 'callbacks': [],
             'warps': [], 'coords': [], 'bgs': [], 'objects': []}
        if name not in consts:
            say('map without attributes', name)
        # the object names stand on top of the file, numbered by const_def
        who, n = {}, 0
        for cmd, args, _ in files[b['file']]['head']:
            if cmd == 'const_def':
                n = value(args[0]) if args else 0
            elif cmd == 'const':
                who[n] = args[0]
                n += 1
            else:
                say('line on top of a map', f'{b["file"]}: {cmd}')
        claimed = Counter()
        for part in (label, name + '_MapEvents'):
            if part not in blocks:
                say('map without its events', part)
                continue
            pb = blocks[part]
            for (cmd, args), at, remark in zip(pb['lines'], pb['at'], pb['notes']):
                where = f'{pb["file"]}:{at}'
                if cmd in _EVENTS:
                    field, spec = _EVENTS[cmd]
                    e = _entry(where, cmd, args, spec)
                    if not e:
                        continue
                    e['line'] = at
                    if cmd == 'scene_script':
                        e['n'] = len(m['scenes'])
                        word = re.match(r'SCENE_\w+', remark)
                        e['scene'] = word.group(0) if word else None
                    elif cmd == 'object_event':
                        e['n'] = len(m['objects']) + 2
                        e['const'] = who.pop(e['n'], None)
                    m[field].append(e)
                elif cmd == 'db':
                    k = {'scene scripts': 'scenes', 'callbacks': 'callbacks', 'warp events': 'warps', 'coord events': 'coords',
                         'bg events': 'bgs', 'object events': 'objects'}.get(remark.strip())
                    if k:
                        claimed[k] = value(args[0])
                    elif remark.strip() != 'filler':
                        say('line in a map\'s events', f'{where}: {cmd} {", ".join(args)}')
                else:
                    say('line in a map\'s events', f'{where}: {cmd}')
        for k in ('scenes', 'callbacks', 'warps', 'coords', 'bgs', 'objects'):
            if k not in claimed:
                say('map without a count', f'{name}: {k}')
            elif claimed[k] != len(m[k]):                      # the game goes by the count
                note('map whose count is not its list', f'{name}: {claimed[k]} {k}, {len(m[k])} listed')
                for e in m[k][claimed[k]:]:
                    e['beyond'] = True
        for n, w in who.items():
            say('object name without an object', f'{name}: {w} ({n})')
        maps[name] = m
        if m['const']:
            map_by_const[m['const']] = name


# ---------------------------------------------------------------- totals

def _check_names(prefixes):
    """Every word in the args of these files and of every script must be a label, a constant or a place in memory."""
    known = set(blocks) | set(_vals) | set(_strs) | set(unsolved) | ram | set(_macros)
    # a map's name without MAP_, a phone or flag macro's own word: made into one by the macro
    maps_too = {n[4:] for n in _vals if n.startswith('MAP_')}
    n = 0
    for label, b in blocks.items():
        if not (b['file'].startswith(prefixes) and kind(label) != 'code' or kind(label) == 'script'):
            continue
        for (cmd, args), at in zip(b['lines'], b['at']):
            for a in args:
                if a.startswith('"'):
                    continue
                for w in re.findall(r'(?<![\w.$%])[A-Za-z_][\w.]*', a):
                    n += 1
                    if w not in known and w not in maps_too and cmd not in OPCODES and cmd != 'incbin':
                        say('word nobody defines', f'{w} ({b["file"]}:{at} {cmd})')
    return n


SPOKEN = ('maps/', 'data/phone/', 'engine/phone/', 'data/text/std_text.asm')      # where scripts keep their text


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--src', required=True, help='a checkout of AzureKeys/BW3G')
    ap.add_argument('--commands', action='store_true', help='print every command, not only those of the maps')
    ap.add_argument('--hyphens', action='store_true', help='print the words split at a line\'s end (the source\'s own words)')
    a = ap.parse_args()
    sys.stdout.reconfigure(encoding='utf-8')
    load(a.src)
    kinds = Counter(kind(k) for k in blocks)
    print(f'files {len(files)} read, {len(_seen)} of pictures and music left out, {len(not_built())} not in the build')
    print(f'labels {len(blocks)}: ' + ', '.join(f'{k} {n}' for k, n in kinds.most_common()))
    print(f'constants {len(_vals)} with a value, {len(unsolved)} that need an address: {", ".join(unsolved)}')
    print(f'trainer classes {len(trainers)}, trainers {sum(len(v) for v in trainers.values())}; std scripts {len(std)}; memory labels {len(ram)}')
    print(f'maps {len(maps)}: ' + ', '.join(f'{k} {sum(len(m[k]) for m in maps.values())}'
                                            for k in ('scenes', 'callbacks', 'warps', 'coords', 'bgs', 'objects')))
    print(f'object types: {dict(Counter(o["type"] for m in maps.values() for o in m["objects"]))}')
    print(f'words checked in the scripts\' args: {_check_names(SPOKEN)}')
    spoken, other, slots, far = 0, 0, Counter(), Counter()
    for label in texts():
        spoken_here = blocks[label]['file'].startswith(SPOKEN)
        info = text_info(label)
        if not info:
            continue
        spoken += spoken_here
        other += not spoken_here
        for o in info['open']:
            (slots if spoken_here else far)[o] += 1
        if spoken_here and re.match(r'[!,.?;:](?![!,.?;:])', info['s']):
            print(f'  (opens on a lone mark, normalizeText puts the player\'s name there: {label})')
    print(f'texts {spoken + other}: {spoken} spoken (maps, phone, std), {other} in the engine\'s own files')
    print(f'  no slot of ours, spoken: {dict(slots)}')
    print(f'  no slot of ours, engine: {dict(far)}')
    print('  hyphens at a line\'s end: ' + ', '.join(f'{k} {sum(n for (h, _), n in hyphens.items() if h == k)}' for k in ('soft', 'hard', 'dash')))
    if a.hyphens:
        for k in ('soft', 'hard', 'dash'):
            print(f'  {k}: ' + '  '.join(sorted(w for h, w in hyphens if h == k)))
    c = count('' if a.commands else 'maps/')
    print(f'commands {"everywhere" if a.commands else "in maps/"}: {len(c)} names, {sum(c.values())} lines')
    print('  ' + '  '.join(f'{k} {n}' for k, n in c.most_common()))
    print(f'problems: {len(problems)}')
    return report()


if __name__ == '__main__':
    sys.exit(main())
