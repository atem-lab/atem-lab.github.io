// What a visitor does on a page, told to our own server: only after a yes, and only while it stands (consent.js loads
// this file then, and not before). It tells three things, each with words the app declares: that a page was opened, how
// long somebody stayed at which part of it, and which of our buttons was pressed. Never what is typed, nor any text.
//   const e = events({ to, app, id, page, lang, part: () => 'why', click: (el) => 'talk', still: () => true, receipt });
//   e.stop()  ends it, and what wasn't sent yet is thrown away.
const EVERY = 15_000, IDLE = 60_000; // sent this often; after so long without a sign of life nobody is reading
export function events({ to, app, id, page, lang, ours = [location.hostname], part = () => '', click = () => '', still = () => true, receipt = async () => {} }) {
  let queue = [], spent = new Map(), life = Date.now(), over = false;
  const add = (name, fields) => queue.push({ name, path: page, at: Date.now(), fields });
  const open = (first) => {
    const fields = { lang, device: matchMedia('(pointer: coarse)').matches ? 'phone' : 'computer' };
    // The site somebody came from, never the page there. From one of our own pages nothing is said.
    if (first) try { const from = document.referrer && new URL(document.referrer).hostname.replace(/^www\./, ''); if (!ours.includes(from)) fields.from = from; } catch { /* no address */ }
    add('open', fields);
  };
  const post = (events) => fetch(`${to}/event/${app}`, { method: 'POST', keepalive: true, credentials: 'omit', body: JSON.stringify({ v: 1, id, events }) }).then((r) => r.status, () => 0);
  async function send() {
    if (over) return;
    // Another tab may have taken the yes back.
    if (!still()) { stop(); return; }
    for (const [p, s] of spent) if (s > 1) add('time', { s: Math.min(3600, s), ...(p && { part: p }) });
    spent = new Map();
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
  hear(document, ['click'], (e) => { const el = e.target.closest && e.target.closest('a, button'), what = el && click(el); if (what) add('click', { on: what }); });
  const tick = setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - life < IDLE) { const p = part(); spent.set(p, (spent.get(p) || 0) + 1); } }, 1000);
  const soon = setTimeout(send, 2500), often = setInterval(send, EVERY);
  function stop() { over = true; queue = []; spent = new Map(); clearInterval(tick); clearInterval(often); clearTimeout(soon); for (const off of on) off(); }
  open(true);
  return { stop };
}
