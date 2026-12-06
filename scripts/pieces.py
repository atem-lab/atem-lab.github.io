#!/usr/bin/env python3
"""Writes the pieces of North Star's opening for the home page, taken from North Star's page, so the home page's North
Star draws exactly what that page draws (and opens into it on the same frame):

    north-star/pieces.js      the pieces' markup builders and lists (PIECES, MORE, TONE), an ES module
    north-star/pieces.css     every rule of the page that styles a piece, under .ya (the home page's North Star)
    de/north-star/pieces.js   the same from the German page

scripts/de.py runs it after writing the German pages; run it alone after changing north-star/index.html only in a way
that leaves the German alone (it reads de/north-star/index.html as it is). Never edit what it writes by hand.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
# The statements the pieces need, each one line of the page's script.
NEEDS = ('const TONE = ', 'const ic = ', 'const tab = ', 'const mini = ', 'const cardH = ', 'const evH = ', 'const CVD = ', 'const PIECES = ', 'const MORE = ')
# A rule is kept when it styles a piece (and not the page round them).
WANT = re.compile(r'\.(card|tp|pill|st|ft|sq|ev|tk|bb|pn|tab|cv|in|mg|mc|mr|mm|mb|dk|hh|hi|ht|m)\b')
NOT = re.compile(r'\b(html|body)\b|\.mast|\.cap|\.hero|\.end|\.track|\.stage|\.zm|\.sp\b')


def script(page):
    js = page[page.index('<script type="module"'):]
    out = []
    for start in NEEDS:
        i = js.index(start)
        # The German page names the kinds it shows (KIND) on TONE's line, before it: take the line whole.
        line_start = js.rindex('\n', 0, i) + 1
        if start == 'const TONE = ' and 'const KIND = ' in js[line_start:i]:
            i = js.index('const KIND = ', line_start)
        out.append(js[i:js.index('\n', i)].strip())
    return "// Written by scripts/pieces.py from North Star's page: the pieces of its opening, as that page builds them.\n" + '\n'.join(out) + '\nexport { PIECES, MORE, TONE };\n'


def styles(page):
    css = page[page.index('<style>') + 7:page.index('</style>')]
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    out, buf, i = [], '', 0
    while i < len(css):
        c = css[i]
        if c == '@':
            # an at-block (media, keyframes) is left out whole
            j = css.index('{', i)
            d, k = 1, j + 1
            while d:
                d += {'{': 1, '}': -1}.get(css[k], 0)
                k += 1
            i, buf = k, ''
            continue
        if c == '{':
            sel, j = buf.strip(), css.index('}', i)
            if WANT.search(sel) and not NOT.search(sel):
                out.append(','.join('.ya ' + x.strip() for x in sel.split(',')) + '{' + css[i + 1:j] + '}')
            buf, i = '', j + 1
            continue
        buf += c
        i += 1
    return "/* Written by scripts/pieces.py from North Star's page: its rules for the pieces of its opening, under .ya. */\n" + '\n'.join(out) + '\n'


def write(path, text):
    path = ROOT / path
    if not path.exists() or path.read_text(encoding='utf-8') != text:
        path.write_text(text, encoding='utf-8')
        print(f'wrote {path.relative_to(ROOT)}')


def main():
    en = (ROOT / 'north-star/index.html').read_text(encoding='utf-8')
    write('north-star/pieces.js', script(en))
    write('north-star/pieces.css', styles(en))
    de = ROOT / 'de/north-star/index.html'
    if de.exists():
        write('de/north-star/pieces.js', script(de.read_text(encoding='utf-8')))
    return 0


if __name__ == '__main__':
    sys.exit(main())
