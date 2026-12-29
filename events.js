// What a visitor does on a page, told to our own server: only after a yes, and only while it stands (consent.js loads
// this file then, and not before). What it tells has words the app declares: that a page was opened and by which
// campaign's link, how long somebody stayed at which part of it, which of our buttons was pressed and which site a link
// led to, how far they got in a form, and which error of ours they met. Never what is typed, nor any text.
//   const e = events({ to, app, id, page, lang, part: () => 'why', click: (el) => 'talk', form: (el) => 'contact', still: () => true, receipt });
// A page says what became of a form: document.dispatchEvent(new CustomEvent('atem:form', { detail: { form, step } })), step
// 'sent', 'failed' or 'stopped' (then with the `field` that stopped it). Errors come from self.atemTold (errors.js).
// `before` says that the yes is older than this page.
//   e.stop()  ends it, and what wasn't sent yet is thrown away.
const EVERY = 15_000, IDLE = 60_000; // sent this often; after so long without a sign of life nobody is reading
export function events({ to, app, id, page, lang, ours = [location.hostname], part = () => '', click = () => '', form = () => '', still = () => true, receipt = async () => {}, before = false }) {
  let queue = [], spent = new Map(), life = Date.now(), over = false;
  const add = (name, fields) => queue.push({ name, path: page, at: Date.now(), fields });
  // The site a link leaves for, if it isn't one of ours.
  const away = (el) => { try { const u = new URL(el.href), h = u.hostname.replace(/^www\./, ''); return /^https?:$/.test(u.protocol) && !ours.includes(h) ? h : ''; } catch { return ''; } };
  // A page loaded anew, or gone back to, still names the site it was first reached from: nobody arrived again, and it was
  // told then. Unless the yes came only now: then nothing was told yet.
  const how = (performance.getEntriesByType('navigation')[0] || {}).type, arrived = !before || (how !== 'reload' && how !== 'back_forward');
  const open = (first) => {
    const fields = { lang, device: matchMedia('(pointer: coarse)').matches ? 'phone' : 'computer' };
    // The site somebody came from, never the page there. From one of our own pages nothing is said.
    if (first) try { const from = document.referrer && new URL(document.referrer).hostname.replace(/^www\./, ''); if (!ours.includes(from)) fields.from = from; } catch { /* no address */ }
    // The names a link of ours has: ?utm_source=linkedin&utm_campaign=launch. Anything that isn't a plain name is left out.
    if (first) for (const [k, p] of [['via', 'utm_source'], ['campaign', 'utm_campaign']]) { const v = (new URLSearchParams(location.search).get(p) || '').toLowerCase(); if (/^[a-z0-9][a-z0-9._-]{0,39}$/.test(v)) fields[k] = v; }
    add('open', fields);
  };
  const post = (events) => fetch(`${to}/event/${app}`, { method: 'POST', keepalive: true, credentials: 'omit', body: JSON.stringify({ v: 1, id, events }) }).then((r) => r.status, () => 0);
  async function send() {
    if (over) return;
    // Another tab may have taken the yes back.
    if (!still()) { stop(); return; }
    for (const [p, s] of spent) if (s > 1) add('time', { s: Math.min(3600, s), ...(p && { part: p }) });
    spent = new Map();
    for (const { kind, at } of (self.atemTold || []).splice(0)) add('error', { kind, at: at.slice(0, 1) });
    const now = Date.now(), some = queue.splice(0, 40).map(({ at, ...e }) => ({ ...e, ago: Math.min(86_400_000, Math.max(0, now - at)) }));
    if (!some.length) return;
    // The server has no such yes: it never heard of it. It is told once more, and then this.
    if (await post(some) === 404 && !over) { await receipt(); if (!over && still() && await post(some) === 404) stop(); }
  }
  const on = [];
  const hear = (target, types, fn) => { for (const t of types) { target.addEventListener(t, fn, { passive: true, capture: true }); on.push(() => target.removeEventListener(t, fn, { capture: true })); } };
  hear(window, ['pointermove', 'pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart'], () => { life = Date.now(); });
  hear(window, ['pagehide'], send);
  hear(window, ['pageshow'], (e) => { if (e.persisted) open(false); });
  hear(document, ['visibilitychange'], () => { if (document.visibilityState === 'hidden') send(); });
  hear(document, ['click'], (e) => { const el = e.target.closest && e.target.closest('a, button'), what = el && click(el), to = el && away(el); if (what || to) add('click', { ...(what && { on: what }), ...(to && { to }) }); });
  const begun = new Set();
  hear(document, ['input'], (e) => { const f = form(e.target); if (f && !begun.has(f)) { begun.add(f); add('form', { form: f, step: 'started' }); } });
  hear(document, ['atem:form'], ({ detail: { form: f, step, field } }) => { add('form', { form: f, step, ...(field && { field }) }); if (step === 'sent') begun.delete(f); });
  const tick = setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - life < IDLE) { const p = part(); spent.set(p, (spent.get(p) || 0) + 1); } }, 1000);
  const soon = setTimeout(send, 2500), often = setInterval(send, EVERY);
  function stop() { over = true; queue = []; spent = new Map(); clearInterval(tick); clearInterval(often); clearTimeout(soon); for (const off of on) off(); }
  open(arrived);
  return { stop };
}
