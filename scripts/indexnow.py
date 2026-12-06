#!/usr/bin/env python3
"""Tells search engines that use IndexNow (Bing, Yandex, Seznam, Naver…; not Google) which of our pages changed.

    python3 scripts/indexnow.py FILE...      the pages these files serve, if they stand in sitemap.xml
    python3 scripts/indexnow.py --all        every page in sitemap.xml

The GitHub Action .github/workflows/indexnow.yml runs it after each push to main, once GitHub Pages has published
that push, with the files changed since the last run that succeeded (so a push whose own run was left out, as a run
waiting behind another is when a newer one comes, still counts). Only addresses in sitemap.xml are sent (the pages we want found), so a
change to a legal page, a script or the kit sends nothing.

The key is the file at the site's root named <key>.txt, holding the key: it is public on purpose (it only proves the
site is ours) and must stay served. A new key is a new file there; remove the old one.
"""
import json
import pathlib
import re
import sys
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
HOST = 'atem-lab.com'
ENDPOINT = 'https://api.indexnow.org/indexnow'


def key():
    keys = [p for p in ROOT.glob('*.txt') if re.fullmatch(r'[0-9a-f]{32}', p.stem) and p.read_text(encoding='utf-8').strip() == p.stem]
    if len(keys) != 1:
        sys.exit(f'indexnow.py: expected one key file (<32 hex>.txt holding its own name) at the root, found {len(keys)}')
    return keys[0].stem


def pages():
    """Each address in sitemap.xml, by the file that serves it (the same mapping scripts/de.py uses)."""
    out = {}
    for path in re.findall(rf'<loc>https://{re.escape(HOST)}/([^<]*)</loc>', (ROOT / 'sitemap.xml').read_text(encoding='utf-8')):
        file = path + 'index.html' if path.endswith('/') or not path else path + '.html'
        out[file] = f'https://{HOST}/{path}'
    return out


def main(args):
    known = pages()
    urls = list(known.values()) if args == ['--all'] else [known[f] for f in args if f in known]
    if not urls:
        print('indexnow.py: no page in sitemap.xml changed; nothing sent')
        return 0
    k = key()
    body = json.dumps({'host': HOST, 'key': k, 'keyLocation': f'https://{HOST}/{k}.txt', 'urlList': urls}).encode()
    req = urllib.request.Request(ENDPOINT, data=body, headers={'Content-Type': 'application/json; charset=utf-8'})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print(f'indexnow.py: {r.status}, sent {len(urls)}: ' + ' '.join(urls))
    except urllib.error.HTTPError as e:
        # 200/202: taken. 403: the key file isn't served (yet). 422: an address isn't ours. 429: too often.
        print(f'indexnow.py: {e.code} {e.reason}: {e.read().decode(errors="replace")[:300]}', file=sys.stderr)
        return 1
    except (urllib.error.URLError, OSError) as e:
        # No answer: the name didn't resolve, the connection failed or timed out. Nothing was taken; a later run sends again.
        print(f'indexnow.py: {ENDPOINT} did not answer: {getattr(e, "reason", e)}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
