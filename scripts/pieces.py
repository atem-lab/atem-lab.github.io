#!/usr/bin/env python3
"""Writes the pieces of North Star's opening for the home page, taken from North Star's page, so the home page's North
Star draws exactly what that page draws (and opens into it on the same frame):

    north-star/pieces.js      the pieces' markup builders and lists (PIECES, MORE, TONE), an ES module
    north-star/pieces.css     every rule of the page that styles a piece, under .ya (the home page's North Star)
    de/north-star/pieces.js   the same from the German page

scripts/de.py runs it after writing the German pages; run it alone after changing north-star/index.html only in a way
that leaves the German alone (it reads de/north-star/index.html as it is). Never edit what it writes by hand.

A statement may span lines (it ends at its semicolon, outside strings, comments and brackets). A statement that isn't
there, or one that doesn't end, stops the run with its name; so does a pieces.js that node (if it is installed) says
isn't valid JavaScript. Nothing is written then.
"""
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
# The statements the pieces need, in this order, from the page's module script. KIND (the German page's names of the
# kinds it shows) is taken when the page has it.
NEEDS = ('const TONE = ', 'const ic = ', 'const tab = ', 'const mini = ', 'const cardH = ', 'const evH = ', 'const CVD = ', 'const PIECES = ', 'const MORE = ')
OPTIONAL = ('const KIND = ',)
# A rule is kept when it styles a piece (and not the page round them).
WANT = re.compile(r'\.(card|tp|pill|st|ft|sq|ev|tk|bb|pn|tab|cv|in|mg|mc|mr|mm|mb|dk|hh|hi|ht|m)\b')
NOT = re.compile(r'\b(html|body)\b|\.mast|\.cap|\.hero|\.end|\.track|\.stage|\.zm|\.sp\b')
OPEN, CLOSE = '([{', ')]}'


class PiecesError(Exception):
    """A piece of North Star's page that pieces.py needs isn't there, or isn't what it can read."""


def statement(js, i, where, name):
    """The statement starting at js[i]: up to its ';' outside strings, template literals, comments and brackets (a
    newline outside them also ends it when the next line starts a new statement)."""
    stack, k, n, what = [], i, len(js), name.strip()
    pair = {')': '(', ']': '[', '}': '{'}
    while k < n:
        top, c = (stack[-1] if stack else None), js[k]
        if top == '`':  # inside a template literal everything but ${ and the closing ` is text
            if c == '\\':
                k += 2
            elif c == '`':
                stack.pop()
                k += 1
            elif js.startswith('${', k):
                stack.append('${')
                k += 2
            else:
                k += 1
            continue
        if c in '\'"':
            k += 1
            while k < n and js[k] != c:
                if js[k] == '\n':
                    raise PiecesError(f'{where}: {what} has a string that runs past its line')
                k += 2 if js[k] == '\\' else 1
        elif c == '`':
            stack.append('`')
        elif js.startswith('//', k):
            k = js.find('\n', k)
            if k < 0:
                break
            continue
        elif js.startswith('/*', k):
            k = js.find('*/', k)
            if k < 0:
                break
            k += 1
        elif c in '([{':
            stack.append(c)
        elif c in pair:
            if (top == '${' and c == '}') or top == pair[c]:
                stack.pop()
            else:
                raise PiecesError(f'{where}: {what} closes a bracket it never opened, at {js[max(i, k - 40):k + 1]!r}')
        elif c == ';' and not stack:
            return js[i:k + 1]
        elif c == '\n' and not stack:
            if re.match(r'(const|let|var|function|class|export|import)\b|}|//|/\*|</script>', js[k:].lstrip()):
                return js[i:k].rstrip()
        elif js.startswith('</script>', k):
            break
        k += 1
    raise PiecesError(f'{where}: {what} never ends (no ";" before the end of the script)')


def find(js, name, where):
    """Where `name` starts a statement in the module script (after a newline, ';' or space), or None."""
    m = re.search(r'(?:^|(?<=[\s;]))' + re.escape(name), js)
    return m.start() if m else None


def script(page, where='north-star/index.html'):
    if '<script type="module"' not in page:
        raise PiecesError(f'{where}: no <script type="module">')
    js = page[page.index('<script type="module"'):]
    js = js[js.index('>') + 1:]
    out = []
    for name in OPTIONAL + NEEDS:
        i = find(js, name, where)
        if i is None:
            if name in OPTIONAL:
                continue
            raise PiecesError(f'{where}: its module script has no "{name.strip()}" (scripts/pieces.py NEEDS it)')
        out.append(statement(js, i, where, name))
    return "// Written by scripts/pieces.py from North Star's page: the pieces of its opening, as that page builds them.\n" + '\n'.join(out) + '\nexport { PIECES, MORE, TONE };\n'


def rules(css, where):
    """The top-level rules of a style sheet as (selector, body), comments and at-blocks (media, keyframes) left out;
    braces and semicolons inside strings don't count."""
    out, i, n, start = [], 0, len(css), 0

    def skip_string(k):
        q = css[k]
        k += 1
        while k < n and css[k] != q:
            k += 2 if css[k] == '\\' else 1
        if k >= n:
            raise PiecesError(f'{where}: a string in its <style> never closes')
        return k + 1

    def block_end(k):
        """The index after the } that closes the { at css[k]."""
        depth, k = 1, k + 1
        while k < n and depth:
            c = css[k]
            if c in '\'"':
                k = skip_string(k)
                continue
            depth += {'{': 1, '}': -1}.get(c, 0)
            k += 1
        if depth:
            raise PiecesError(f'{where}: a {{ in its <style> is never closed')
        return k

    while i < n:
        c = css[i]
        if c in '\'"':
            i = skip_string(i)
        elif c == '@' and not css[start:i].strip():
            j = i
            while j < n and css[j] not in '{;':
                j = skip_string(j) if css[j] in '\'"' else j + 1
            i = block_end(j) if j < n and css[j] == '{' else j + 1
            start = i
        elif c == '{':
            j = block_end(i)
            out.append((css[start:i].strip(), css[i + 1:j - 1]))
            i = start = j
        elif c == '}':
            raise PiecesError(f'{where}: a }} in its <style> closes nothing')
        else:
            i += 1
    return out


def styles(page, where='north-star/index.html'):
    if '<style>' not in page:
        raise PiecesError(f'{where}: no <style>')
    css = page[page.index('<style>') + 7:page.index('</style>')]
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    out = []
    for sel, body in rules(css, where):
        if WANT.search(sel) and not NOT.search(sel):
            out.append(','.join('.ya ' + x.strip() for x in sel.split(',')) + '{' + body + '}')
    return "/* Written by scripts/pieces.py from North Star's page: its rules for the pieces of its opening, under .ya. */\n" + '\n'.join(out) + '\n'


def node_check(text, where):
    """node --check on a pieces.js, when node is installed: a statement cut short fails here, not in a visitor's browser."""
    node = shutil.which('node')
    if not node:
        return
    with tempfile.TemporaryDirectory() as d:
        f = pathlib.Path(d) / 'pieces.mjs'
        f.write_text(text, encoding='utf-8')
        r = subprocess.run([node, '--check', str(f)], capture_output=True, text=True)
    if r.returncode:
        msg = r.stderr.replace(str(f.resolve()), where).replace(str(f), where).strip()
        raise PiecesError(f'{where}: node --check fails:\n{msg}')


def build(en, de=None):
    """{path: text} of what pieces.py writes, from the English (and, if given, the German) North Star page."""
    out = {'north-star/pieces.js': script(en), 'north-star/pieces.css': styles(en)}
    if de is not None:
        out['de/north-star/pieces.js'] = script(de, 'de/north-star/index.html')
    for path in ('north-star/pieces.js', 'de/north-star/pieces.js'):
        if path in out:
            node_check(out[path], path)
    return out


def write(path, text):
    path = ROOT / path
    if not path.exists() or path.read_text(encoding='utf-8') != text:
        path.write_text(text, encoding='utf-8')
        print(f'wrote {path.relative_to(ROOT)}')


def main():
    en = (ROOT / 'north-star/index.html').read_text(encoding='utf-8')
    de = ROOT / 'de/north-star/index.html'
    try:
        out = build(en, de.read_text(encoding='utf-8') if de.exists() else None)
    except PiecesError as e:
        print(f'pieces.py: nothing written\n  {e}', file=sys.stderr)
        return 1
    for path, text in out.items():
        write(path, text)
    return 0


if __name__ == '__main__':
    sys.exit(main())
