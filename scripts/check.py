#!/usr/bin/env python3
"""Checks the site as it stands, without a browser (scripts/smoke.mjs is the one with a browser):

    python3 scripts/check.py [folder]      the folder is the site's root (default: this checkout)

Each problem is one line, "file: what is wrong"; the exit code is 1 if there is any. The site's CI runs it on every
push and pull request, next to python3 scripts/de.py --check (which says whether what scripts write is up to date).
What it checks:
- links: every address of a file on this site (href, src, content, srcset, url(), import, the manifest's icons, the
  sitemap's <loc>s, robots.txt's and llms.txt's addresses) is a file here, as GitHub Pages serves it (a folder's
  index.html, "/privacy" for privacy.html), including every /kit/<tag>/ path; an address built in a script (with ${…}
  or +) is left alone;
- anchors: "#x" and "/page#x" name an id that the page has;
- ids: no id twice in a page's markup;
- structured data: each <script type="application/ld+json"> is JSON;
- the sitemap: each <loc>'s page says that address is its canonical, and names the same hreflang alternates the sitemap
  does; every page without noindex stands in the sitemap;
- weight: no page over 120 KB (what a phone loads before it can show anything);
- scripts: node --check on every script of ours (pieces.js, legal.js, each page's inline scripts) when node is there;
- the pass head script and the ?v= stamps are what scripts/stamp.py writes;
- the language: every page with a twin has LANG_JS in its head, and 404.html chooses the language with LANG_PICK's
  words (both in scripts/de/pages.py);
- shared heads: the pages with the site's icons ask for the same icons and manifest; the legal pages (those with
  legal.css) have the same head from the icons on, apart from LANG_JS (not in the 404) and the JetBrains Mono preload,
  which a page has exactly when it shows mono text (.sub, a section number, code, .foot).
- counting: each counted page (COUNTED) shows the counting picture once, with its own name and language, and no other does.
"""
import html
import hashlib
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

HERE = pathlib.Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE / 'de'))
import stamp  # noqa: E402
import pages as de_pages  # noqa: E402

MAX_PAGE = 120 * 1024


class Site:
    def __init__(self, root):
        self.root = root
        self.host = stamp.host(root)
        self.files = stamp.files(root)
        self.pages = [f for f in self.files if f.endswith('.html') and not f.startswith('scripts/')]
        self.text = {}
        self.bad = []

    def read(self, path):
        if path not in self.text:
            self.text[path] = (self.root / path).read_text(encoding='utf-8', errors='replace')
        return self.text[path]

    def fail(self, path, msg):
        self.bad.append(f'{path}: {msg}')

    def target(self, ref, base):
        """The file an address names, as a path relative to the root; '' for an address that isn't on this site or
        can't be told (built in a script); None for one that names no file here."""
        ref = html.unescape(ref.strip())
        if ref.startswith(self.host + '/') or ref == self.host:
            ref = ref[len(self.host):] or '/'
        if not ref or re.match(r'^[a-z][a-z0-9+.-]*:', ref, re.I) or ref.startswith(('//', '#')) or '${' in ref or '+' in ref:
            return ''
        path = ref.split('#')[0].split('?')[0]
        if not path:
            return ''
        p = (self.root / path.lstrip('/')) if path.startswith('/') else (self.root / base).parent / path
        try:
            rel = p.resolve().relative_to(self.root.resolve())
        except ValueError:
            return None
        for c in (rel, rel / 'index.html', pathlib.Path(str(rel) + '.html')):
            if (self.root / c).is_file():
                return str(c)
        return None


ATTR = re.compile(r'''\s(?:href|src|content|poster|action|srcset)\s*=\s*(?:"([^"]*)"|'([^']*)')''', re.I)
REFS = [
    re.compile(r'''url\(\s*["']?([^"')\s]+)'''),
    re.compile(r'''(?:\bimport|\bfrom)\s*\(?\s*["']([^"']+)["']'''),
    re.compile(r'''"src"\s*:\s*"([^"]+)"'''),
    re.compile(r'<loc>([^<]+)</loc>'),
    # A path in a script's string: the kit's, and any of our files with an extension.
    re.compile(r'''["'`](/kit/[^"'`\s]+)["'`]'''),
    re.compile(r'''["'`](/[\w./-]+\.(?:css|js|mjs|json|png|svg|ico|webp|jpg|woff2|webmanifest|txt|xml|html))["'`]'''),
]


def check_links(s):
    texts = [f for f in s.files if f.endswith(('.html', '.css', '.js', '.webmanifest', '.xml')) and not f.startswith(('scripts/', '.github/'))]
    for path in texts:
        t = s.read(path)
        refs = set()
        for m in ATTR.finditer(t):
            v = m.group(1) if m.group(1) is not None else m.group(2)
            for part in (v.split(',') if 'srcset' in m.group(0).lower() else [v]):
                refs.add(part.strip().split(' ')[0])
        for rx in REFS:
            refs.update(rx.findall(t))
        for r in sorted(refs):
            if not (r.startswith(('/', './', '../')) or r.startswith(s.host)):
                continue
            if s.target(r, path) is None:
                s.fail(path, f'{r} is not a file here')
    for path in ('robots.txt', 'llms.txt'):
        if (s.root / path).is_file():
            for r in re.findall(re.escape(s.host) + r'''/[^\s)<>"'\]]*''', s.read(path)):
                if s.target(r.rstrip('.,;:'), path) is None:
                    s.fail(path, f'{r} is not a file here')


def ids_of(t):
    return re.findall(r'''\sid\s*=\s*["']([^"'$`{}]+)["']''', t)


def markup(t):
    """The page without what its <script>s and <style>s hold."""
    return re.sub(r'(<(script|style)\b[^>]*>).*?(</\2>)', r'\1\3', t, flags=re.S | re.I)


def check_anchors_and_ids(s):
    ids = {p: set(ids_of(s.read(p))) for p in s.pages}
    for p in s.pages:
        t = s.read(p)
        seen = set()
        for i in ids_of(markup(t)):
            if i in seen:
                s.fail(p, f'id="{i}" stands twice')
            seen.add(i)
        for a in re.findall(r'''\shref\s*=\s*["']#([^"']+)["']''', t):
            if a not in ids[p] and '${' not in a:
                s.fail(p, f'#{a}: no such id in the page')
        for ref, a in re.findall(r'''\shref\s*=\s*["']((?:''' + re.escape(s.host) + r''')?/[^"'#]*)#([^"']+)["']''', t):
            target = s.target(ref, p)
            if target and target in ids and a not in ids[target]:
                s.fail(p, f'{ref}#{a}: {target} has no id "{a}"')


def check_json_ld(s):
    for p in s.pages:
        for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', s.read(p), re.S):
            try:
                json.loads(m.group(1))
            except ValueError as e:
                s.fail(p, f'structured data is not JSON: {e}')


def page_of(s, url):
    """The file that serves a https://<host>/... address."""
    return s.target(url, 'index.html')


def link_tags(t, rel):
    out = []
    for tag in re.findall(r'<link\b[^>]*>', t):
        if re.search(r'''\srel\s*=\s*["']''' + rel + r'''["']''', tag):
            out.append(dict(re.findall(r'''(\w[\w-]*)\s*=\s*"([^"]*)"''', tag)))
    return out


def check_sitemap(s):
    if not (s.root / 'sitemap.xml').is_file():
        s.fail('sitemap.xml', 'missing')
        return
    listed = set()
    for url in re.findall(r'<url>(.*?)</url>', s.read('sitemap.xml'), re.S):
        loc = re.search(r'<loc>([^<]+)</loc>', url)
        if not loc:
            s.fail('sitemap.xml', 'a <url> without <loc>')
            continue
        loc = loc.group(1).strip()
        alts = set(re.findall(r'<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"\s*/>', url))
        page = page_of(s, loc)
        if not page:
            s.fail('sitemap.xml', f'{loc}: no page here serves it')
            continue
        listed.add(page)
        t = s.read(page)
        canon = [x.get('href') for x in link_tags(t, 'canonical')]
        if canon != [loc]:
            s.fail(page, f'canonical is {canon or "missing"}, the sitemap says {loc}')
        mine = {(x.get('hreflang'), x.get('href')) for x in link_tags(t, 'alternate') if 'hreflang' in x}
        if mine != alts:
            s.fail(page, f'hreflang alternates differ from sitemap.xml\'s for {loc}: the page has {sorted(mine - alts)} more, {sorted(alts - mine)} fewer')
    for p in s.pages:
        if p not in listed and not re.search(r'<meta name="robots" content="[^"]*noindex', s.read(p)):
            s.fail(p, 'not noindex, and not in sitemap.xml (a page search engines should find goes into both)')


def check_weight(s):
    for p in s.pages:
        size = (s.root / p).stat().st_size
        if size > MAX_PAGE:
            s.fail(p, f'{size / 1024:.0f} KB, over the {MAX_PAGE // 1024} KB a page may weigh')


def check_scripts(s):
    node = shutil.which('node')
    if not node:
        print('check.py: node is not installed: scripts not checked', file=sys.stderr)
        return
    with tempfile.TemporaryDirectory() as d:
        jobs = []
        for f in s.files:
            if f.endswith(('.js', '.mjs')) and not f.startswith('scripts/'):
                jobs.append((f, s.read(f), True))
        for p in s.pages:
            for n, m in enumerate(re.finditer(r'<script\b([^>]*)>(.*?)</script>', s.read(p), re.S)):
                attrs, body = m.group(1), m.group(2)
                kind = re.search(r'''type\s*=\s*["']([^"']+)''', attrs)
                kind = kind.group(1) if kind else 'text/javascript'
                if 'src=' in attrs or not body.strip() or kind not in ('module', 'text/javascript'):
                    continue
                line = s.read(p).count('\n', 0, m.start(2)) + 1
                jobs.append((f'{p} (script at line {line})', body, kind == 'module'))
        for n, (where, body, module) in enumerate(jobs):
            f = pathlib.Path(d) / f'{n}.{"mjs" if module else "cjs"}'
            f.write_text(body, encoding='utf-8')
            r = subprocess.run([node, '--check', str(f)], capture_output=True, text=True)
            if r.returncode:
                err = [x for x in r.stderr.splitlines() if x.strip() and not x.startswith('Node.js') and not x.lstrip().startswith('at ')]
                s.fail(where, 'node --check: ' + ' | '.join(err[-3:]).replace(str(f.resolve()), 'here').replace(str(f), 'here'))


def check_stamps(s):
    def content(path):
        f = s.root / path
        return f.read_bytes() if f.is_file() else None
    for path in [stamp.MANIFEST] + s.pages:
        if not (s.root / path).is_file():
            continue
        t = s.read(path)
        for ref, want in stamp.stale(t, content, s.host):
            s.fail(path, f'{ref} should be asked for with {want} (run python3 scripts/de.py)')
        if path.endswith('.html'):
            try:
                if stamp.sync_pass(t, path, s.root) != t:
                    tag = stamp.kit_tags(t)[0]
                    s.fail(path, f'its pass head script is not the HEAD of kit/{tag}/src/pass.js (run python3 scripts/de.py)')
            except (ValueError, OSError) as e:
                s.fail(path, str(e))


def check_language(s):
    for src, dst, _ in de_pages.PAGES:
        for p in (src, dst):
            if (s.root / p).is_file() and de_pages.LANG_JS not in s.read(p):
                s.fail(p, 'the language script in its head is not LANG_JS (scripts/de/pages.py)')
    if (s.root / '404.html').is_file() and de_pages.LANG_PICK not in s.read('404.html'):
        s.fail('404.html', "its /contact redirect doesn't choose the language with LANG_PICK's words (scripts/de/pages.py)")


def head(t):
    return t[:t.find('</head>')] if '</head>' in t else t


MONO = re.compile(r'class="(?:sub|foot)"|<code\b|<h2\b')
JB = re.compile(r'<link rel="preload" href="/kit/[^"]+/fonts/jetbrains-mono\.woff2" as="font" type="font/woff2" crossorigin>')


def check_heads(s):
    icons = {}
    for p in s.pages:
        h = head(s.read(p))
        tags = [x for x in re.findall(r'<link\b[^>]*>', h) if re.search(r'rel="(icon|apple-touch-icon|manifest)"', x)]
        if not tags:
            continue
        icons.setdefault('north-star' if '/north-star/favicon' in ''.join(tags) else 'site', []).append((p, tags))
    for group in icons.values():
        ref, want = group[0]
        for p, tags in group[1:]:
            if tags != want:
                s.fail(p, f'its icons and manifest differ from {ref}\'s: {sorted(set(tags) ^ set(want))[:2]}')
    legal = [p for p in s.pages if '/legal.css' in head(s.read(p))]
    shared = {}
    for p in legal:
        t = s.read(p)
        h = head(t)
        if '<link rel="icon"' not in h:
            s.fail(p, 'a legal page without the site\'s icons')
            continue
        lines = [x for x in h[h.index('<link rel="icon"'):].splitlines() if x.strip() and x != de_pages.LANG_JS and not JB.fullmatch(x)]
        shared[p] = lines
        uses, has = bool(MONO.search(markup(t))), bool(JB.search(h))
        if uses and not has:
            s.fail(p, 'shows mono text but does not preload jetbrains-mono.woff2 (font-display: block: the text waits for it)')
        if has and not uses:
            s.fail(p, 'preloads jetbrains-mono.woff2 but shows no mono text (Chrome warns: preloaded but not used)')
    ref = 'privacy.html' if 'privacy.html' in shared else next(iter(shared), None)
    for p, lines in shared.items():
        if p == ref:
            continue
        if lines != shared[ref]:
            i = next((k for k, (a, b) in enumerate(zip(lines, shared[ref])) if a != b), min(len(lines), len(shared[ref])))
            mine = lines[i] if i < len(lines) else '(nothing)'
            theirs = shared[ref][i] if i < len(shared[ref]) else '(nothing)'
            s.fail(p, f'its head differs from {ref}\'s (the legal pages share theirs): {mine[:120]!r} where {ref} has {theirs[:120]!r}')



# The pages the backoffice counts (its server/apps.ts names the same ones: another it refuses). See README, "Counting".
COUNTED = {'index.html': '/', 'north-star/index.html': '/north-star/', 'privacy.html': '/privacy', 'terms.html': '/terms', 'impressum.html': '/impressum'}


def check_counting(s):
    want = {}
    for p, name in COUNTED.items():
        want[p] = [(name, 'en')]
        want['de/' + p] = [(name, 'de')]
    want['404.html'] = [('/404', 'en')]  # counted by itself (`lost` there); it has no German twin
    for p in s.pages:
        has = re.findall(r'api\.atem-lab\.com/view/atem-lab\.com\?page=([^&"]*)&amp;lang=(\w*)', s.read(p))
        if has != want.get(p, []):
            s.fail(p, f'counts its opening as {has or "nothing"}, not {want.get(p) or "nothing"}')


def check_errors(s):
    """Every page tells of its errors: EARLY first in its head, as the library's file has it, then errors.js (its src
    before its type: de.py and pieces.py look for North Star's own module by `<script type="module"`)."""
    asks = re.search(r"^import \{ errors \} from '/(kit/[^']+/errors\.js)';$", s.read('errors.js'), re.M)
    has = asks and (s.root / asks.group(1)).is_file() and re.search(r'"\(function\(q,h\).*?"(?=[,;])', s.read(asks.group(1)))
    if not has:
        s.fail('errors.js', 'loads no errors.js with an EARLY from below /kit/ (README, "Errors")')
        return
    early = json.loads(has.group(0))
    for p in s.pages:
        t = s.read(p)
        if not re.search(r'<meta charset="utf-8">\s*' + re.escape(f'<script>{early}</script><script src="/errors.js?v=') + r'\w+" type="module">', t):
            s.fail(p, 'doesn\'t begin its head with the library\'s EARLY and /errors.js (README, "Errors")')


# The banner's words, by the number consent() is given (`text`), as sha256. Words people answered are never edited: changed
# ones are a new number, here, in consent.js and in the backoffice's server/events.ts (TEXTS), and everyone is asked again.
WORDINGS = {'1': '5097a4cd71c44d6a', '2': '0bfb2a427da4a4d8'}


def check_consent(s):
    """Every page has the banner; its wording is one that was written down; the counting picture goes without cookies."""
    js = s.read('consent.js')
    words = re.search(r'const WORDS = \{.*?\n\};', js, re.S)
    number = re.search(r'export function consent\(\{ text = (\d+)', js)
    if not words or not number or WORDINGS.get(number.group(1)) != hashlib.sha256(words.group(0).encode()).hexdigest()[:16]:
        s.fail('consent.js', 'the banner\'s words are not the ones written down for their number (README, "Consent")')
    for p in s.pages:
        t = s.read(p)
        if not re.search(r'<script src="/consent\.js\?v=\w+" type="module"></script>', t):
            s.fail(p, 'has no /consent.js, so nobody can change their choice there')
        if 'api.atem-lab.com/view/' in t and 'crossorigin="anonymous"' not in t[t.index('api.atem-lab.com/view/'):][:300]:
            s.fail(p, 'its counting picture would carry the visitor\'s cookie: crossorigin="anonymous" is missing')


CHECKS = [check_links, check_anchors_and_ids, check_json_ld, check_sitemap, check_weight, check_scripts, check_stamps, check_language, check_heads, check_counting, check_errors, check_consent]


def main(args):
    root = pathlib.Path(args[0]).resolve() if args else HERE.parent
    s = Site(root)
    for check in CHECKS:
        check(s)
    if s.bad:
        print('\n'.join(sorted(set(s.bad))))
        print(f'check.py: {len(set(s.bad))} problem(s)', file=sys.stderr)
        return 1
    print(f'check.py: {len(s.pages)} pages, no problems')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
