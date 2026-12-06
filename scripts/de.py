#!/usr/bin/env python3
"""Writes the German site (/de/...) from the English pages, and everything else the pages take from somewhere else.

The English pages are the source: layout, styles and scripts are theirs. The German words live in scripts/de/, each
tied to the English it replaces. Run this after any change to a page (scripts/kit.sh runs it too), and never edit de/
by hand:

    python3 scripts/de.py            write what is out of date (and say which files it wrote)
    python3 scripts/de.py --accept   after bringing the German of a changed legal text up to date (see below)
    python3 scripts/de.py --check    write nothing: name each file that a run would change, and exit 1 if there is one
                                     (the site's CI runs this)

Three ways a page gets its German, all of which stop the run and name the place when the English changed:
- pairs (scripts/de/pages.py): an English piece, its German, and how often the English stands in the page;
- blocks (scripts/de/legal.py): the legal texts, block by block (heading, paragraph, list item) in the page's order.
  scripts/de/legal.lock keeps a fingerprint of each English block: when one changes, change its German and run with
  --accept, which is the statement that the German says the same again;
- the scene North Star's page draws (scripts/de/scene.py): every quoted text in its script, by its English.
Links inside the site are pointed at /de/ here, and the language switch is turned to German. 404.html has no twin, but
its words for choosing a language must be LANG_PICK's (scripts/de/pages.py).

Then the pieces of North Star's opening the home page draws are written from both North Star pages (scripts/pieces.py),
and every page, English and German, and site.webmanifest get their ?v= stamps and the kit's pass head script
(scripts/stamp.py says what those are).
Last, sitemap.xml gets each page's <lastmod>, in both languages: the day of the last commit that changed the page's
file, or today while the file has changes not committed yet. A second run changes nothing; a run after a commit made
on a later day than the change moves the day to the commit's. --check takes a <lastmod> from the day before that
commit's author day up to its committer day as up to date: a run just before midnight and a commit just after it, or a
commit amended or rebased later, aren't the forgotten run --check is for.
"""
import datetime
import hashlib
import json
import pathlib
import re
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE / 'de'))
import legal  # noqa: E402
import pages  # noqa: E402
import scene  # noqa: E402
sys.path.insert(0, str(HERE))
import pieces  # noqa: E402
import stamp  # noqa: E402

LOCK = HERE / 'de' / 'legal.lock'
SITEMAP = ROOT / 'sitemap.xml'
# Pages that exist in both languages: a link to one of them from a German page goes to its German twin.
TWINS = ('/', '/north-star/', '/impressum', '/privacy', '/terms', '/confirm')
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


def git(*args):
    return subprocess.run(['git', *args], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()


def lastmod(path, pending, was, check):
    """The day the file last changed: today while it has changes git has not committed (or this run is about to make
    some: `pending`), else its last commit's day. With check, `was` (the day the sitemap says) is kept when it lies
    from the day before that commit's author day to its committer day."""
    if pending or git('status', '--porcelain', '--', str(path)):
        return datetime.date.today().isoformat()
    days = git('log', '-1', '--format=%as %cs', '--', str(path)).split()
    if not days:
        return ''
    if check and was:
        author, committer = (datetime.date.fromisoformat(d) for d in days)
        try:
            if min(author, committer) - datetime.timedelta(days=1) <= datetime.date.fromisoformat(was) <= committer:
                return was
        except ValueError:
            pass
    return days[1]


def sitemap(pending=(), check=False):
    """sitemap.xml with every <url> saying when its page last changed (the file its address serves), right after its
    <loc>. pending: the files this run changes (or, with check, would)."""
    def one(m):
        old = re.search(r'<lastmod>(.*?)</lastmod>', m.group(0))
        url = re.sub(r'\n[ \t]*<lastmod>.*?</lastmod>', '', m.group(0))
        loc = re.search(r'\n([ \t]*)<loc>https://[^/]+/([^<]*)</loc>', url)
        if loc is None:
            raise Changed('sitemap.xml: a <url> without a <loc> on a line of its own')
        path = loc.group(2)
        name = path + 'index.html' if path.endswith('/') or not path else path + '.html'
        file = ROOT / name
        day = lastmod(file, name in pending, old and old.group(1), check) if file.is_file() else ''
        if not day:
            raise Changed(f'sitemap.xml: {loc.group(0).strip()} has no page here that git knows ({name})')
        return url[:loc.end()] + f'\n{loc.group(1)}<lastmod>{day}</lastmod>' + url[loc.end():]
    return re.sub(r'<url>.*?</url>', one, SITEMAP.read_text(encoding='utf-8'), flags=re.S)


def build(accept):
    """{path: text} of every file this run writes (whether or not it differs from what is there), and the lock."""
    lock = json.loads(LOCK.read_text(encoding='utf-8')) if LOCK.exists() else {}
    out, wrong = {}, []
    if pages.LANG_PICK not in (ROOT / '404.html').read_text(encoding='utf-8'):
        wrong.append("404.html: its /contact redirect doesn't choose the language with LANG_PICK's words (scripts/de/pages.py)")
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
            out[dst] = text
        except Changed as e:
            wrong.append(str(e))
    if wrong:
        raise Changed('\n  '.join(wrong))
    # The home page's North Star draws North Star's page's pieces: from both languages' pages, as this run writes them.
    try:
        out.update(pieces.build((ROOT / 'north-star/index.html').read_text(encoding='utf-8'), out['de/north-star/index.html']))
    except pieces.PiecesError as e:
        raise Changed(f'pieces.py: {e}')
    # Then the ?v= stamps and the pass head script, in every page (these German ones as written here) and the manifest.
    try:
        out.update(stamp.build(ROOT, out))
    except ValueError as e:
        raise Changed(f'stamp.py: {e}')
    return out, lock


def main(args=None):
    args = sys.argv[1:] if args is None else args
    accept, check = '--accept' in args, '--check' in args
    try:
        out, lock = build(accept)
    except (Changed, OSError) as e:
        print(f'de.py: nothing written\n  {e}', file=sys.stderr)
        return 1
    if accept:
        out[str(LOCK.relative_to(ROOT))] = json.dumps(lock, indent=1) + '\n'
    changed = [p for p, t in out.items() if not (ROOT / p).is_file() or (ROOT / p).read_text(encoding='utf-8') != t]
    if not check:
        for path in changed:
            (ROOT / path).parent.mkdir(parents=True, exist_ok=True)
            (ROOT / path).write_text(out[path], encoding='utf-8')
            print(f'wrote {path}')
    # Last, once the pages are written: a page this run changed counts as changed today.
    try:
        new = sitemap(changed if check else (), check)
    except (Changed, OSError, subprocess.CalledProcessError) as e:
        print(f'de.py: sitemap.xml left as it was: {e}', file=sys.stderr)
        return 1
    if new != SITEMAP.read_text(encoding='utf-8'):
        changed.append('sitemap.xml')
        if not check:
            SITEMAP.write_text(new, encoding='utf-8')
            print('wrote sitemap.xml')
    if check:
        if changed:
            print('de.py --check: not up to date (run python3 scripts/de.py and commit what it writes):\n  ' + '\n  '.join(changed), file=sys.stderr)
            for path in changed:
                if path == 'sitemap.xml':
                    print(diff(SITEMAP.read_text(encoding='utf-8'), new, path), file=sys.stderr)
                elif (ROOT / path).is_file():
                    print(diff((ROOT / path).read_text(encoding='utf-8'), out[path], path), file=sys.stderr)
            return 1
        print('de.py --check: everything is up to date')
    return 0


def diff(a, b, path, lines=12):
    """The first lines of a diff, each cut short: enough to see what differs."""
    import difflib
    d = [x[:160] for x in difflib.unified_diff(a.splitlines(), b.splitlines(), path, path + ' (as de.py writes it)', n=0, lineterm='')]
    return '\n'.join(d[:lines] + ([f'  … {len(d) - lines} more lines'] if len(d) > lines else []))


if __name__ == '__main__':
    sys.exit(main())
