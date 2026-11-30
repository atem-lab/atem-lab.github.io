#!/usr/bin/env python3
"""Writes the German site (/de/...) from the English pages.

The English pages are the source: layout, styles and scripts are theirs. The German words live in scripts/de/, each
tied to the English it replaces. Run this after any change to an English page (scripts/kit.sh needs no rerun: it
rewrites the German pages' kit paths itself), and never edit de/ by hand:

    python3 scripts/de.py            write de/
    python3 scripts/de.py --accept   after bringing the German of a changed legal text up to date (see below)

Three ways a page gets its German, all of which stop the run and name the place when the English changed:
- pairs (scripts/de/pages.py): an English piece, its German, and how often the English stands in the page;
- blocks (scripts/de/legal.py): the legal texts, block by block (heading, paragraph, list item) in the page's order.
  scripts/de/legal.lock keeps a fingerprint of each English block: when one changes, change its German and run with
  --accept, which is the statement that the German says the same again;
- the scene North Star's page draws (scripts/de/scene.py): every quoted text in its script, by its English.
Links inside the site are pointed at /de/ here, and the language switch is turned to German.
"""
import hashlib
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE / 'de'))
import legal  # noqa: E402
import pages  # noqa: E402
import scene  # noqa: E402

LOCK = HERE / 'de' / 'legal.lock'
# Pages that exist in both languages: a link to one of them from a German page goes to its German twin.
TWINS = ('/', '/north-star/', '/impressum', '/privacy', '/terms', '/contact', '/confirm')
BLOCK = re.compile(r'<(h1|h2|p|li)((?:\s[^>]*)?)>(.*?)</\1>', re.S)


class Changed(Exception):
    pass


def pairs(text, table, where):
    wrong = []
    for en, de, times in table:
        found = text.count(en)
        if found != times:
            wrong.append(f'{where}: expected {times}, found {found}: {en[:100]!r}')
        text = text.replace(en, de)
    if wrong:
        raise Changed('\n  '.join(wrong))
    return text


def blocks(text, german, where, lock, accept):
    """The blocks inside <main>, in order, become `german`'s; each English block must still be the one last accepted."""
    start, end = text.index('<main'), text.index('</main>')
    found = list(BLOCK.finditer(text, start, end))
    if len(found) != len(german):
        raise Changed(f'{where}: {len(found)} blocks in the page, {len(german)} in German (scripts/de/legal.py)')
    prints = [hashlib.sha256(m.group(3).encode()).hexdigest()[:12] for m in found]
    if accept:
        lock[where] = prints
    elif lock.get(where) != prints:
        was = lock.get(where) or []
        moved = [f'block {i + 1}: {m.group(3)[:90]!r}' for i, (m, p) in enumerate(zip(found, prints)) if i >= len(was) or was[i] != p]
        raise Changed(f'{where}: the English changed here; bring the German in scripts/de/legal.py up to date, then run with --accept\n    ' + '\n    '.join(moved))
    out, at = [], start
    for m, de in zip(found, german):
        out.append(text[at:m.start(3)])
        out.append(de)
        at = m.end(3)
    return text[:start] + ''.join(out) + text[at:]


def links(text):
    """Links to a page with a German twin go to the twin; the language switch's own links stay as they are."""
    def one(m):
        tag, path, rest = m.group(0), m.group(2), m.group(3)
        if 'hreflang=' in tag or path not in TWINS:
            return tag
        return f'{m.group(1)}/de{path}{rest}'
    return re.sub(r'(<a\b[^>]*?href=")(/[^"?#]*)([^"]*"[^>]*>)', one, text)


def switch(text, where):
    was = '<a href="{0}" hreflang="en" lang="en" aria-current="true">EN</a><a href="/de{0}" hreflang="de" lang="de">DE</a>'
    now = '<a href="{0}" hreflang="en" lang="en">EN</a><a href="/de{0}" hreflang="de" lang="de" aria-current="true">DE</a>'
    path = next((p for p in TWINS if was.format(p) in text), None)
    if path is None:
        raise Changed(f'{where}: no language switch found')
    return text.replace(was.format(path), now.format(path)).replace('role="group" aria-label="Language"', 'role="group" aria-label="Sprache"')


def main():
    accept = '--accept' in sys.argv[1:]
    lock = json.loads(LOCK.read_text()) if LOCK.exists() else {}
    out, wrong = [], []
    for src, dst, table in pages.PAGES:
        try:
            text = (ROOT / src).read_text(encoding='utf-8')
            if pages.LANG_JS not in text:
                raise Changed(f'{src}: the language script in its head is missing or not the one in scripts/de/pages.py (LANG_JS)')
            text = pairs(text, table, src)
            if src in legal.BLOCKS:
                text = blocks(text, legal.BLOCKS[src], src, lock, accept)
            if src in scene.PAGES:
                text = scene.german(text, src, Changed)
            text = switch(links(text), src)
            if '<html lang="en">' in text:
                raise Changed(f'{src}: still says lang="en"')
            out.append((dst, text))
        except Changed as e:
            wrong.append(str(e))
    if wrong:
        print('de.py: nothing written\n  ' + '\n  '.join(wrong), file=sys.stderr)
        return 1
    for dst, text in out:
        path = ROOT / dst
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding='utf-8')
        print(f'wrote {dst}')
    if accept:
        LOCK.write_text(json.dumps(lock, indent=1) + '\n')
        print('accepted: scripts/de/legal.lock')
    return 0


if __name__ == '__main__':
    sys.exit(main())
