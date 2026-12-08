#!/usr/bin/env python3
"""Keeps what the pages ask for in step with what is there: run by scripts/de.py (every run) and scripts/kit.sh.

    python3 scripts/stamp.py           rewrite the pages (English and German) and site.webmanifest where needed
    python3 scripts/stamp.py --check   say what would change, write nothing (exit 1 if anything would)

Two things:
- ?v=: every address of one of our own files (not the kit's, which has a folder per version) that a page or the
  manifest asks for by its path ("/legal.css") or by its whole address ("https://atem-lab.com/og.png"), as a .css, .js,
  .webmanifest, .ico, .svg or .png, carries ?v=<the first 8 hex of its content's sha256>. A file that changes is
  therefore asked for at a new address, and no browser or link preview keeps the old one. The manifest is stamped first:
  its own ?v= follows its icons'.
- the pass's head script: a page that loads the kit's pass.js has, in its <head>, the script pass.js exports as HEAD
  (the kit's README says why), exactly as the kit version the page asks for has it. It is written here from
  kit/<tag>/src/pass.js, so a new kit (a new hold duration, say) can't leave a page with the old one.
scripts/check.py fails a commit whose pages differ from what this writes.
"""
import hashlib
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
MANIFEST = 'site.webmanifest'


def host(root=ROOT):
    cname = root / 'CNAME'
    return 'https://' + (cname.read_text(encoding='utf-8').strip() if cname.is_file() else 'atem-lab.com')


def files(root=ROOT):
    """The site's files outside kit/, as paths relative to root: what git has, and new files it doesn't ignore (so
    .demo/ and other ignored folders never count); every file but .git's when root isn't a git checkout."""
    try:
        out = subprocess.run(['git', 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], cwd=root,
                             capture_output=True, check=True).stdout.decode('utf-8').split('\0')
        names = sorted({f for f in out if f and (root / f).is_file()})
    except (OSError, subprocess.CalledProcessError):
        names = sorted(str(p.relative_to(root)) for p in root.rglob('*') if p.is_file() and not any(x.startswith('.') for x in p.relative_to(root).parts))
    return [f for f in names if not f.startswith('kit/')]


def pages(root=ROOT):
    return [f for f in files(root) if f.endswith('.html') and not f.startswith('scripts/')]


# An address of one of our own files right after a quote or a parenthesis: by its path (not under /kit/) or by the
# site's whole address, with the ?v= it has (if any).
def ref_pattern(site):
    return re.compile(r'''(?<=["'(])((?:''' + re.escape(site) + r''')?/(?!kit/)(?:[\w-]+/)*[\w.-]+\.(?:css|js|webmanifest|ico|svg|png))(\?v=[\w.-]*)?(?=["')#])''')


def digest(data):
    return hashlib.sha256(data).hexdigest()[:8]


def stamp(text, content, site):
    """text with each address of our own files stamped ?v=<hash>; content(path) gives a file's bytes (None: no file)."""
    def one(m):
        path = m.group(1)[len(site):] if m.group(1).startswith(site) else m.group(1)
        data = content(path.lstrip('/'))
        return m.group(0) if data is None else f'{m.group(1)}?v={digest(data)}'
    return ref_pattern(site).sub(one, text)


def stale(text, content, site):
    """Each address in text whose ?v= is missing or isn't its file's hash: [(address as written, the right ?v=)]."""
    out = []
    for m in ref_pattern(site).finditer(text):
        path = m.group(1)[len(site):] if m.group(1).startswith(site) else m.group(1)
        data = content(path.lstrip('/'))
        if data is not None and m.group(2) != f'?v={digest(data)}':
            out.append((m.group(0), f'?v={digest(data)}'))
    return out


KIT = re.compile(r'''["'(]/kit/(v\d+\.\d+\.\d+[\w.-]*)/''')
# The head script as the kit's pass.js has it (HEAD), as it stands in a page.
PASS = re.compile(r"<script>(addEventListener\('pagereveal',function\(e\)\{var v=e\.viewTransition;window\.atemReveal=.*?)</script>", re.S)


def kit_tags(text):
    return sorted(set(KIT.findall(text)))


def pass_head(tag, root=ROOT):
    """The HEAD that kit/<tag>/src/pass.js exports."""
    js = (root / 'kit' / tag / 'src' / 'pass.js').read_text(encoding='utf-8')
    m = re.search(r'^export const HEAD = ("(?:[^"\\]|\\.)*");$', js, re.M)
    if not m:
        # From v0.17.0 the kit's files are made small (its min.zip): HEAD is a short name, exported as HEAD.
        name = re.search(r'export\{[^}]*?\b([\w$]+) as HEAD\b', js)
        m = name and re.search(r'(?<![\w$.])' + re.escape(name.group(1)) + r'=("(?:[^"\\]|\\.)*")', js)
    if not m:
        raise ValueError(f'kit/{tag}/src/pass.js exports no HEAD = "..."')
    return json.loads(m.group(1))


def uses_pass(text):
    return re.search(r'''["']/kit/[^/]+/src/pass\.js["']''', text) is not None


def sync_pass(text, where, root=ROOT):
    """The page's pass head script as its kit tag's pass.js has it. A page that loads pass.js without one stops it."""
    if not uses_pass(text):
        return text
    tags = kit_tags(text)
    if len(tags) != 1:
        raise ValueError(f'{where}: asks for {len(tags)} kit versions ({", ".join(tags) or "none"}), not one')
    head = pass_head(tags[0], root)
    found = PASS.findall(text)
    if len(found) != 1:
        raise ValueError(f"{where}: loads pass.js but has {len(found)} of its head scripts (<script>addEventListener('pagereveal',…window.atemReveal…</script>), not one")
    return PASS.sub(lambda m: f'<script>{head}</script>', text, count=1)


def build(root=ROOT, override=None):
    """{path: new text} for the manifest and every page that this would change. override: {path: text} of files to
    take as they will be (de.py's new pages and pieces) instead of as they are on disk."""
    override = dict(override or {})
    site = host(root)

    def content(path):
        if path in override:
            return override[path].encode('utf-8')
        f = root / path
        return f.read_bytes() if f.is_file() else None

    out = {}
    names = [MANIFEST] if (root / MANIFEST).is_file() or MANIFEST in override else []
    names += sorted(set(pages(root)) | {p for p in override if p.endswith('.html')})
    for path in names:
        text = override[path] if path in override else (root / path).read_text(encoding='utf-8')
        new = text
        if path.endswith('.html'):
            new = sync_pass(new, path, root)
        new = stamp(new, content, site)
        if path == MANIFEST:
            override[MANIFEST] = new  # the pages' ?v= for the manifest is its new content's
        if new != text or path in override:
            out[path] = new
    return out


def main(args):
    check = '--check' in args
    try:
        out = build()
    except (ValueError, OSError) as e:
        print(f'stamp.py: nothing written\n  {e}', file=sys.stderr)
        return 1
    changed = [p for p, t in out.items() if (ROOT / p).read_text(encoding='utf-8') != t]
    for p in changed:
        if check:
            print(f'stamp.py: {p} is not up to date')
        else:
            (ROOT / p).write_text(out[p], encoding='utf-8')
            print(f'wrote {p}')
    return 1 if check and changed else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
