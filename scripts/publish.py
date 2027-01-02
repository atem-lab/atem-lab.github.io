#!/usr/bin/env python3
"""Puts the site on AWS: a closed bucket that CloudFront gives out. The site's checks run it for each release, a tag v…
(.github/workflows/site.yml, job "publish"); what it needs there was made by atem-lab/backoffice, infra/site.ts.

    python3 scripts/publish.py             publish HEAD, then check it
    python3 scripts/publish.py --check     only check: does the address give out what HEAD has?

Published is what the commit has, never what merely lies in the folder, without notes, scripts and types. First the files
pages ask for, then the pages, then what is gone is deleted and CloudFront's copies are emptied. The check asks for every
file and for the addresses people type. By hand: sign in to the project `atem` and set AWS_PROFILE=atem-main.
Needs git and the AWS CLI. ADDRESS=https://… checks another address.
"""
import concurrent.futures
import json
import os
import pathlib
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
BUCKET = 'atem-site-files8e6940b8-gvelavuzw8nc'
DISTRIBUTION = 'E1385JKLAKQQDD'
ADDRESS = os.environ.get('ADDRESS', 'https://atem-lab.com').rstrip('/')
TYPES = {
    '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
    '.ico': 'image/vnd.microsoft.icon', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json; charset=utf-8',
}
HOME = re.compile(r'^(\.|scripts/)|/\.|(\.md|\.d\.ts)$|(^|/)(LICENSE|CNAME)$')  # stays home


def git(*args):
    return subprocess.run(['git', '-C', str(ROOT), *args], check=True, capture_output=True).stdout


def aws(*args):
    done = subprocess.run(['aws', *args, '--region', 'eu-north-1'], capture_output=True, text=True)
    if done.returncode:
        sys.exit(f'publish.py: aws {args[0]} {args[1]}: {done.stderr.strip()}')
    return done.stdout


def files():
    names = [f for f in git('ls-tree', '-r', '-z', '--name-only', 'HEAD').decode().split('\0') if f and not HOME.search(f)]
    odd = [f for f in names if pathlib.PurePath(f).suffix not in TYPES]
    if odd:
        sys.exit(f'publish.py: what kind of file is {odd[0]}? Say it in TYPES.')
    return {f: git('show', f'HEAD:{f}') for f in names}


def keep(f):
    """How long a copy lives. A kit folder, and the library's beside it, has its version in its name, so what is in it never changes. A page is asked for
    afresh at each visit, the rest lives ten minutes (a changed one has a new ?v=). CloudFront holds both a day (s-maxage):
    publishing empties it."""
    if re.match(r'kit/(events-)?v\d', f):
        return 'public, max-age=31536000, immutable'
    return 'public, max-age=0, s-maxage=86400, must-revalidate' if f.endswith('.html') else 'public, max-age=600, s-maxage=86400'


def put(there, names):
    """Each kind of file in one go: a kind and how long it lives are said for a whole folder."""
    kinds = {}
    for f in names:
        kinds.setdefault((TYPES[pathlib.PurePath(f).suffix], keep(f)), []).append(f)

    def send(kind):
        with tempfile.TemporaryDirectory() as folder:
            for f in kinds[kind]:
                to = pathlib.Path(folder, f)
                to.parent.mkdir(parents=True, exist_ok=True)
                to.write_bytes(there[f])
            aws('s3', 'cp', folder, f's3://{BUCKET}', '--recursive', '--only-show-errors', '--content-type', kind[0], '--cache-control', kind[1])
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        list(pool.map(send, kinds))


def publish(there):
    put(there, [f for f in there if not f.endswith('.html')])
    put(there, [f for f in there if f.endswith('.html')])
    held = json.loads(aws('s3api', 'list-objects-v2', '--bucket', BUCKET, '--query', 'Contents[].Key', '--output', 'json')) or []
    gone = [f for f in held if f not in there]
    for i in range(0, len(gone), 1000):
        aws('s3api', 'delete-objects', '--bucket', BUCKET, '--delete', json.dumps({'Objects': [{'Key': f} for f in gone[i:i + 1000]], 'Quiet': True}))
    made = aws('cloudfront', 'create-invalidation', '--distribution-id', DISTRIBUTION, '--paths', '/*', '--query', 'Invalidation.Id', '--output', 'text').strip()
    aws('cloudfront', 'wait', 'invalidation-completed', '--distribution-id', DISTRIBUTION, '--id', made)
    print(f'publish.py: {len(there)} files published, {len(gone)} old ones gone')


class Stay(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def ask(path):
    """(status, where it sends us on or None, what came)"""
    for left in (2, 1, 0):
        try:
            with urllib.request.build_opener(Stay).open(urllib.request.Request(ADDRESS + path, headers={'User-Agent': 'atem-publish'}), timeout=20) as a:
                return a.status, None, a.read()
        except urllib.error.HTTPError as e:
            if e.code < 500 or not left:
                return e.code, e.headers.get('Location'), e.read()
        except OSError:
            if not left:
                raise
        time.sleep(2)


def check(there):
    want = {'/' + f: (200, None, body) for f, body in there.items()}
    for f, body in there.items():
        if f.endswith('/index.html') or f == 'index.html':
            folder = '/' + f[:-len('index.html')]
            want[folder] = (200, None, body)
            if folder != '/':
                want[folder[:-1]] = (301, folder, None)
                want[folder[:-1] + '?a=1'] = (301, folder + '?a=1', None)
        elif f.endswith('.html'):
            want['/' + f[:-len('.html')]] = (200, None, body)
    for lost in ('/no-such-page', '/privacy/', '/de/no-such-page', '/README.md', '/scripts/publish.py'):
        want[lost] = (404, None, there['404.html'])
    with concurrent.futures.ThreadPoolExecutor(12) as pool:
        got = dict(zip(want, pool.map(ask, want)))
    wrong = [p for p, (status, to, body) in want.items() if got[p][0] != status or got[p][1] != to or (body is not None and got[p][2] != body)]
    for p in wrong:
        print(f'  {p}: {got[p][0]} {got[p][1] or ""} {len(got[p][2])} bytes, expected {want[p][0]} {want[p][1] or ""}'
              + (' (a new folder? write it into FOLDERS, atem-lab/backoffice site/address.js)' if want[p][0] == 301 else ''))
    print(f'publish.py: {len(want)} addresses asked at {ADDRESS}, {len(wrong)} wrong')
    return not wrong


if __name__ == '__main__':
    if sys.argv[1:] not in ([], ['--check']):
        sys.exit(__doc__)
    site = files()
    if not sys.argv[1:]:
        publish(site)
    sys.exit(0 if check(site) else 1)
