#!/usr/bin/env node
// Loads every page of the site in headless Chrome, as GitHub Pages would serve it, and fails on what a visitor's browser
// would complain about:
//
//     node scripts/smoke.mjs [folder]        (the site's root; default: this checkout)
//
// Every page in English and German (each .html git knows, outside kit/ and scripts/), the 404 for an address that isn't
// there, and /contact and /de/contact (which the 404 sends on to the home page's form). A page fails on an uncaught
// error, a console error, a request to this site that fails or answers 400 or more, or Chrome's warning that a preload
// wasn't used. WebGL runs on SwiftShader (no GPU), as on CI; the language is en-US, so no page sends us on to German.
// And one visitor who says yes, on a server that stands in for ours: where they came from is told when they arrive, not when
// a page is loaded anew or gone back to (events.js).
// Chrome: CHROME=/path/to/chrome, else the usual install places. Needs Node 22 or later (its WebSocket).
import { createServer } from 'node:http';
import { readFile, mkdtemp, rm, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), '..'));
const WAIT_MS = 4500; // after load: Chrome says a preload went unused about 3 s after the load event
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp',
  '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.xml': 'application/xml',
};

function findChrome() {
  const chrome = process.env.CHROME || [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].find(existsSync);
  if (!chrome) throw new Error('Chrome not found: set CHROME.');
  return chrome;
}

// The site as GitHub Pages serves it: a folder's index.html, /privacy for privacy.html, 404.html (status 404) else.
const isFile = async (p) => { try { return (await stat(p)).isFile(); } catch { return false; } };
const told = []; // what the pages told the server that stands in for ours
function serve() {
  const server = createServer(async (req, res) => {
    if (req.method === 'POST') {
      let body = '';
      for await (const part of req) body += part;
      if (req.url.startsWith('/event/')) told.push(...JSON.parse(body).events);
      res.writeHead(204).end(); return;
    }
    let path;
    try { path = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
    const full = join(root, path);
    if (path.includes('\0') || (full !== root && !full.startsWith(root + sep))) { res.writeHead(403).end(); return; }
    for (const c of [full, join(full, 'index.html'), full + '.html']) {
      if (!path.endsWith('/') && c === join(full, 'index.html') && await isFile(c)) { res.writeHead(301, { location: path + '/' }).end(); return; }
      if (await isFile(c)) { res.writeHead(200, { 'content-type': types[extname(c)] || 'application/octet-stream' }).end(await readFile(c)); return; }
    }
    res.writeHead(404, { 'content-type': types['.html'] }).end(await readFile(join(root, '404.html')));
  });
  return new Promise((r) => server.listen(0, '127.0.0.1', () => r(server)));
}

function pages() {
  let files;
  try { files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '*.html'], { cwd: root, encoding: 'utf8' }).split('\n'); }
  catch { throw new Error(`${root} is not a git checkout`); }
  const out = files.filter((f) => f && !f.startsWith('kit/') && !f.startsWith('scripts/') && existsSync(join(root, f)))
    .map((f) => ({ path: f === 'index.html' ? '/' : f.endsWith('/index.html') ? '/' + f.slice(0, -10) : '/' + f.replace(/\.html$/, '') }));
  // The 404 answers an address that isn't there (status 404 for the page itself is right), and sends /contact on.
  out.push({ path: '/no-such-page', status: 404 });
  out.push({ path: '/contact?topic=privacy', status: 404, lands: '/?topic=privacy#talk' });
  out.push({ path: '/de/contact', status: 404, lands: '/de/#talk' });
  return out;
}

// Chrome DevTools Protocol over one WebSocket to the browser; each page is a session on it.
class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.calls = new Map(); this.listeners = new Map();
    ws.addEventListener('message', (e) => {
      const m = JSON.parse(e.data);
      if (m.id && this.calls.has(m.id)) { const { ok, fail } = this.calls.get(m.id); this.calls.delete(m.id); m.error ? fail(new Error(m.error.message)) : ok(m.result); }
      else if (m.method) (this.listeners.get(m.sessionId || '') || (() => {}))(m.method, m.params);
    }); }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    return new Promise((ok, fail) => this.calls.set(id, { ok, fail }));
  }
  on(sessionId, fn) { this.listeners.set(sessionId, fn); }
}

async function launch() {
  const dir = await mkdtemp(join(tmpdir(), 'smoke-'));
  const args = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check',
    '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--lang=en-US', '--window-size=1280,900', '--mute-audio',
    '--disable-features=BackForwardCache', // a page gone back to is loaded anew, as it is when a browser has no room to keep it
    ...(process.platform === 'linux' ? ['--no-sandbox'] : []), 'about:blank'];
  const chrome = spawn(findChrome(), args, { stdio: 'ignore', env: { ...process.env, LANG: 'en_US.UTF-8', LANGUAGE: 'en_US' } });
  const file = join(dir, 'DevToolsActivePort');
  for (let i = 0; i < 300 && !existsSync(file); i++) await new Promise((r) => setTimeout(r, 100));
  if (!existsSync(file)) { chrome.kill(); throw new Error('Chrome did not start'); }
  let port, path;
  for (let i = 0; i < 50 && !path; i++) { [port, path] = readFileSync(file, 'utf8').split('\n'); if (!path) await new Promise((r) => setTimeout(r, 100)); }
  const ws = new WebSocket(`ws://127.0.0.1:${port}${path}`);
  await new Promise((ok, fail) => { ws.addEventListener('open', ok, { once: true }); ws.addEventListener('error', fail, { once: true }); });
  return { cdp: new CDP(ws), close: async () => { ws.close(); chrome.kill(); await new Promise((r) => setTimeout(r, 300)); await rm(dir, { recursive: true, force: true }); } };
}

async function visit(cdp, origin, page) {
  const problems = [];
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  let loaded, mainId;
  const documents = [], urls = new Map();
  const load = new Promise((r) => { loaded = r; });
  const local = (u) => u.startsWith(origin);
  cdp.on(sessionId, (method, p) => {
    if (method === 'Page.loadEventFired') loaded();
    else if (method === 'Runtime.exceptionThrown') problems.push('uncaught: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n')[0]);
    else if (method === 'Runtime.consoleAPICalled' && (p.type === 'error' || p.type === 'assert')) problems.push('console.' + p.type + ': ' + p.args.map((a) => a.value ?? a.description ?? '').join(' '));
    else if (method === 'Log.entryAdded') {
      const e = p.entry;
      // A request's own failure is reported (once) from the network events below.
      // The counting picture is given to atem-lab.com alone, so a copy of the site here is refused it: as it should be.
      const counting = e.text.startsWith("Access to image at 'https://api.atem-lab.com/view/");
      if (e.level === 'error' && e.source !== 'network' && !counting) problems.push(`${e.source} error: ${e.text}`);
      if (e.level === 'warning' && /preload/i.test(e.text)) problems.push(`preload warning: ${e.text}`);
    } else if (method === 'Network.requestWillBeSent') {
      urls.set(p.requestId, p.request.url);
      if (p.type === 'Document') { mainId ??= p.requestId; documents.push(p.request.url.slice(origin.length) + (p.request.urlFragment || '')); }
    }
    else if (method === 'Network.responseReceived' && local(p.response.url) && p.response.status >= 400) {
      if (!(p.requestId === mainId && page.status === p.response.status)) problems.push(`${p.response.status} ${p.response.url.slice(origin.length)}`);
    } else if (method === 'Network.loadingFailed' && !p.canceled && local(urls.get(p.requestId) || origin)) {
      problems.push(`request failed (${p.errorText}): ${(urls.get(p.requestId) || page.path).slice(origin.length)}`);
    }
  });
  for (const d of ['Page', 'Runtime', 'Log', 'Network']) await cdp.send(`${d}.enable`, {}, sessionId);
  const nav = await cdp.send('Page.navigate', { url: origin + page.path }, sessionId);
  if (nav.errorText) problems.push(`navigation: ${nav.errorText}`);
  await Promise.race([load, new Promise((r) => setTimeout(r, 30000))]);
  await new Promise((r) => setTimeout(r, WAIT_MS));
  const ev = async (expression) => (await cdp.send('Runtime.evaluate', { expression, returnByValue: true }, sessionId)).result.value;
  // (The page it lands on may tidy its address at once: the request it was loaded with is what counts.)
  if (page.lands && !documents.includes(page.lands)) problems.push(`sent on to ${documents.slice(1).join(', ') || 'nowhere'}, not ${page.lands}`);
  if (page.status === 404 && !page.lands && !(await ev("document.title.startsWith('Not found')"))) problems.push('the 404 page was not shown');
  // Each font the page preloads is one it draws text in: the @font-face that names the file, and a face of that family
  // the page has loaded. (Headless Chrome doesn't always say "preloaded but not used", so it is asked here.)
  problems.push(...await ev(`(() => {
    const rules = [], out = [];
    const walk = (sheet) => { let rs; try { rs = sheet.cssRules; } catch { return; }
      for (const r of rs) { if (r instanceof CSSFontFaceRule) rules.push(r); else if (r.styleSheet) walk(r.styleSheet); } };
    for (const s of document.styleSheets) walk(s);
    for (const l of document.querySelectorAll('link[rel=preload][as=font]')) {
      const file = new URL(l.href).pathname.split('/').pop();
      const rule = rules.find((r) => r.style.getPropertyValue('src').includes(file));
      if (!rule) { out.push('preloads ' + file + ', which no @font-face of the page uses'); continue; }
      const family = rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
      if (![...document.fonts].some((f) => f.family.replace(/["']/g, '') === family && f.status === 'loaded'))
        out.push('preloads ' + file + ' but draws no text in ' + family + ' (preloaded but not used)');
    }
    return out;
  })()`));
  await cdp.send('Target.closeTarget', { targetId });
  return problems;
}

// One visitor, step by step; each step is over once the page it leads to has told that it was opened.
async function arrivals(cdp, origin) {
  const problems = [], google = 'https://www.google.com/';
  const { browserContextId } = await cdp.send('Target.createBrowserContext');
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  await cdp.send('Page.enable', {}, sessionId);
  let loaded = () => {};
  cdp.on(sessionId, (method) => { if (method === 'Page.loadEventFired') loaded(); });
  const go = async (act) => { const load = new Promise((ok) => { loaded = ok; }); await act(); await Promise.race([load, new Promise((r) => setTimeout(r, 15000))]); };
  const run = (expression) => cdp.send('Runtime.evaluate', { expression, awaitPromise: true }, sessionId);
  const to = (path, referrer) => () => cdp.send('Page.navigate', { url: origin + path, ...(referrer && { referrer, referrerPolicy: 'unsafeUrl' }) }, sessionId);
  const opened = async (what, path, from) => {
    let e;
    for (let i = 0; i < 100 && !(e = told.find((x) => x.name === 'open')); i++) await new Promise((r) => setTimeout(r, 100));
    told.length = 0;
    if (!e || e.path !== path || e.fields.from !== from) problems.push(`${what}: told ${e ? `${e.path} from ${e.fields.from}` : 'nothing'}, not ${path} from ${from}`);
  };
  await go(to(`/privacy?api=${origin}`, google));
  await go(() => cdp.send('Page.reload', {}, sessionId));
  await run("document.querySelector('footer nav a[role=button]').click(); new Promise((r) => setTimeout(r, 300)).then(() => document.body.firstElementChild.shadowRoot.querySelector('.answers button:last-child').click())");
  await opened('a yes given after loading anew', '/privacy', 'google.com');
  await go(() => cdp.send('Page.reload', {}, sessionId));
  await opened('loaded anew', '/privacy', undefined);
  await go(() => run("location.href = '/impressum'"));
  await opened('on to another page of ours', '/impressum', undefined);
  await go(() => run('history.back()'));
  await opened('gone back', '/privacy', undefined);
  await go(to('/terms', google));
  await opened('arrived again', '/terms', 'google.com');
  await cdp.send('Target.disposeBrowserContext', { browserContextId });
  return problems;
}

const server = await serve();
const origin = `http://127.0.0.1:${server.address().port}`;
const { cdp, close } = await launch();
const list = pages();
let failed = 0;
try {
  const queue = [...list];
  const results = new Map();
  const visitor = { path: 'a visitor who said yes' };
  const one = arrivals(cdp, origin).then((p) => results.set(visitor, p));
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let page; (page = queue.shift());) results.set(page, await visit(cdp, origin, page));
  }));
  await one;
  for (const page of [...list, visitor]) {
    const problems = [...new Set(results.get(page))];
    if (problems.length) failed++;
    console.log(`${problems.length ? 'FAIL' : 'ok  '} ${page.path}${problems.map((p) => '\n       ' + p.slice(0, 300)).join('')}`);
  }
} finally {
  await close();
  server.close();
}
console.log(failed ? `smoke.mjs: ${failed} of ${list.length} pages failed` : `smoke.mjs: ${list.length} pages, no problems`);
process.exit(failed ? 1 : 0);
