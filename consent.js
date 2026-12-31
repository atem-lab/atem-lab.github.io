// Asks once whether we may see how somebody uses our pages, and keeps the answer. It never stands in the way: the page
// works on behind it, nothing is measured until a yes, and both answers are the same button. The answer is a cookie,
// so that every page of ours sees the same one: a no is only the word; a yes has a random number, made at that moment.
// Its look is its own (a shadow root), so it can stand in any app.
//   const c = consent({ text: 1, lang: 'en', privacy: '/privacy', onChange: (id, was) => {} }); id is the new yes's
//   number, was the one taken back; either may be ''
//   c.ask()  shows it if nobody has answered yet; c.open()  shows it again, with the answer there is; c.aside(true) lets it
//   sink out of the way, c.aside(false) brings it back. `where` is called when somebody presses the words that say where to change it later.

const DAYS = 180; // after that we ask again, whatever the answer was
const WORDS = {
  en: {
    label: 'Privacy choices',
    title: ['One cookie.', 'No ads.'], fit: [4.35, 7.5], // the lines, and how many ems wide the longest is, and both in one
    body: 'If you accept, it shows us how this site is used: pages opened, buttons clicked, forms started, where visits come from. The data is deleted after 90 days. Change your choice any time under “Privacy choices”.',
    yes: 'Accept', no: 'Reject', more: 'Details', policy: 'Privacy',
    list: [
      ['Recorded', 'Pages and sections opened and for how long, buttons and links clicked, which steps of a form you reach, errors on the page, the site or campaign you came from, language, phone or computer, first or repeat visit. All under a random number.'],
      ['Not recorded', 'Your name, your IP address, anything you type, anything you do on other sites.'],
      ['Purpose', 'Improving this site. The data is never sold or used for advertising. It is stored in Sweden, on servers Amazon Web Services runs for us.'],
      ['Duration', 'Data: 90 days. Your choice, either way: 6 months, in a cookie. If you withdraw, the data under your number is deleted.'],
      ['Legal basis', 'Your consent: § 25(1) TDDDG, Art. 6(1)(a) GDPR.'],
    ],
    now: { yes: 'Your choice: accepted.', no: 'Your choice: rejected.' }, keep: 'Close',
  },
  de: {
    label: 'Privatsphäre',
    title: ['Ein Cookie.', 'Keine Werbung.'], fit: [5.75, 10.2],
    body: 'Wenn du zustimmst, zeigt es uns, wie diese Website genutzt wird: welche Seiten geöffnet werden, was angeklickt wird, welche Formulare begonnen werden, woher Besuche kommen. Die Daten werden nach 90 Tagen gelöscht. Deine Wahl änderst du jederzeit unter „Privatsphäre“.',
    yes: 'Zustimmen', no: 'Ablehnen', more: 'Details', policy: 'Datenschutz',
    list: [
      ['Erfasst', 'Geöffnete Seiten und Abschnitte und wie lange, angeklickte Schaltflächen und Links, welche Schritte eines Formulars du erreichst, Fehler auf der Seite, die Website oder Kampagne, über die du kommst, Sprache, Handy oder Computer, erster oder wiederholter Besuch. Alles unter einer Zufallsnummer.'],
      ['Nicht erfasst', 'Dein Name, deine IP-Adresse, was du eintippst, was du auf anderen Websites tust.'],
      ['Zweck', 'Diese Website zu verbessern. Die Daten werden nie verkauft oder für Werbung genutzt. Sie liegen in Schweden, auf Servern, die Amazon Web Services für uns betreibt.'],
      ['Dauer', 'Daten: 90 Tage. Deine Wahl, so oder so: 6 Monate, in einem Cookie. Widerrufst du, werden die Daten unter deiner Nummer gelöscht.'],
      ['Rechtsgrundlage', 'Deine Einwilligung: § 25 Abs. 1 TDDDG, Art. 6 Abs. 1 lit. a DSGVO.'],
    ],
    now: { yes: 'Deine Wahl: zugestimmt.', no: 'Deine Wahl: abgelehnt.' }, keep: 'Schließen',
  },
};
const CSS = `
:host { all: initial; position: fixed; z-index: 30; right: 0; bottom: var(--foot, 0px); left: 0; pointer-events: none; --ground: #dcd8cc; --ink: #000; }
* { box-sizing: border-box; margin: 0; }
:host([data-aside]) section { transform: translateY(100%); } /* behind the phone's bar */
section { pointer-events: auto; display: flex; flex-direction: column; max-height: calc(100dvh - var(--foot, 0px) - 24px); background: var(--ground); color: var(--ink); box-shadow: 0 -2px 0 #000; transition: transform 620ms cubic-bezier(0.5, 0, 0.1, 1);
  font: 600 clamp(15px, calc(var(--u, 14px) * 1), 23px)/1.3 'Mona Sans', 'Helvetica Neue', Arial, sans-serif; font-stretch: 94%; -webkit-font-smoothing: antialiased; }
section:focus { outline: 0; }
::selection { background: var(--ink); color: var(--ground); }
.in { min-height: 0; overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--ink) transparent; padding: 18px var(--m, 18px) 20px; border-bottom: 2px solid var(--ink); font-size: clamp(15px, calc(var(--u, 14px) * 0.95), 21px); }
.in > p { max-width: 46em; } p + p { margin-top: 10px; }
.one { white-space: nowrap; } .now { font-weight: 800; }
a, .word { color: inherit; font: inherit; font-weight: 750; text-decoration: underline; text-decoration-thickness: 0.08em; text-underline-offset: 0.2em; }
.word { padding: 0; border: 0; background: none; cursor: pointer; } .more { display: flex; gap: 24px; } .more > * { display: inline-flex; align-items: center; min-height: 44px; }
:is(a, .word):hover { text-decoration-thickness: 0.16em; }
:is(a, button):focus-visible { outline: 3px solid var(--ink); outline-offset: -5px; }
dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17em), 1fr)); gap: 12px 28px; margin-top: 14px; font-weight: 500; }
dt { font-weight: 800; } dd { margin: 2px 0 0; }
[hidden] { display: none !important; }
/* The strip: one line that says it and, right beside it, the two answers, alike in everything, set into the same paper. */
.foot { flex: none; display: flex; align-items: center; justify-content: center; gap: 12px 1.8em; padding: 8px var(--m, 18px); }
.line { font-weight: 750; text-wrap: balance; } .det { position: relative; white-space: nowrap; margin-left: 0.35em; } .det::after { content: ''; position: absolute; inset: -0.8em -0.5em; }
.answers { flex: none; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.answers button { min-height: 44px; min-width: 7em; padding: 6px 1.3em; border: 0; border-radius: 0; cursor: pointer; color: var(--ground); font: 850 1em/1.2 'Mona Sans', 'Helvetica Neue', Arial, sans-serif; background: linear-gradient(#fff, #fff) no-repeat 0 0 / 0 100% var(--ink); transition: background-size 320ms cubic-bezier(0.7, 0, 0.2, 1), color 200ms 60ms; }
.answers button:is(:hover, :active) { background-size: 100% 100%; color: var(--ink); }
.answers button:focus-visible { outline: 3px solid #2de2e6; }
@media (max-width: 760px) { .foot { justify-content: space-between; gap: 12px; padding: 8px 8px 8px 18px; } .line { font-size: clamp(13px, 3.6vw, 15px); line-height: 1.25; font-stretch: 88%; text-wrap: pretty; } .answers { gap: 4px; } .answers button { min-width: 0; min-height: 46px; padding: 6px 0.9em; font-size: 14.5px; font-stretch: 92%; } }
@media (max-width: 430px) { .foot:lang(de) { display: block; padding: 10px 18px; } .foot:lang(de) .answers { margin-top: 9px; } }
`;

export function consent({ text = 2, lang = 'en', privacy = '/privacy', name = 'atem_choice', domain = '', onChange = () => {}, where = () => {} } = {}) {
  const w = WORDS[lang] || WORDS.en;
  const today = Math.floor(Date.now() / 86_400_000);
  // The answer, the wording it answers, the day it was given, and after a yes its number: no.1.20816, yes.1.20816.<uuid>.
  const given = () => {
    const m = new RegExp(`(?:^|; )${name}=(yes|no)\\.(\\d+)\\.(\\d+)(?:\\.([0-9a-f-]{36}))?(?:;|$)`).exec(document.cookie);
    return m && (m[1] === 'no' || m[4]) ? { yes: m[1] === 'yes', id: m[4] || '', day: +m[3], text: +m[2] } : null;
  };
  // An answer to an older text is no answer to this one.
  const read = () => { const g = given(); return g && g.text === text && g.day + DAYS > today ? g : null; };
  const write = (yes, id, day) => { document.cookie = `${name}=${yes ? 'yes' : 'no'}.${text}.${day}${id && `.${id}`}; path=/; max-age=${(day + DAYS - today) * 86400}; samesite=lax${domain && `; domain=${domain}`}${location.protocol === 'https:' ? '; secure' : ''}`; };
  // Safari keeps a cookie a script has set for 7 days only. Written again at each visit, with the days it has left, it
  // lasts for whoever comes back within a week.
  const kept = read();
  if (kept) write(kept.yes, kept.id, kept.day);
  let host, back, moves = [];
  // The strip and what makes room for it move as one: the page is laid out once, at its end, and slides there with it.
  const MOVE = { duration: 620, easing: 'cubic-bezier(0.5, 0, 0.1, 1)' };
  // The room the strip takes at the foot, for whatever must stand above it (--strip on the page; the pager measures again).
  const room = () => {
    const b = host && host.shadowRoot.querySelector('.foot');
    const on = [...document.querySelectorAll('main > .page > *, main > .hero > .block > *')].filter((e) => { const r = e.closest('.page').getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }), was = on.map((e) => e.getBoundingClientRect().top);
    moves.forEach((m) => m.cancel());
    document.documentElement.style.setProperty('--strip', (b ? b.offsetHeight : 0) + 'px'); dispatchEvent(new Event('resize'));
    const all = on.map((e, i) => was[i] - e.getBoundingClientRect().top), by = all.map((d, i) => { const up = on.indexOf(on[i].parentNode); return up < 0 ? d : d - all[up]; }); // what its parent moves by, it needn't
    moves = on.flatMap((e, i) => (Math.abs(by[i]) < 0.5 ? [] : [e.animate([{ translate: `0 ${by[i]}px` }, { translate: '0 0' }], MOVE)]));
  };
  const close = () => { if (!host) return; const h = host; host = null; h.inert = true; h.setAttribute('data-aside', ''); setTimeout(() => h.remove(), 640); room(); if (back && back.isConnected) back.focus({ preventScroll: true }); back = null; };
  function answer(yes) {
    // The same answer again changes nothing: a yes keeps its number. The number of a yes to an older text ends here too,
    // whatever the new answer is, and what was kept under it is deleted: nobody could take it back any more.
    const was = read(), before = given();
    if (!was || was.yes !== yes) {
      const id = yes ? crypto.randomUUID() : '';
      write(yes, id, today);
      onChange(id, before ? before.id : '');
    }
    close();
  }
  function show(again) {
    if (host) host.remove();
    const now = read(), el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
    host = el('div');
    const root = host.attachShadow({ mode: 'open' }), sheet = new CSSStyleSheet();
    sheet.replaceSync(CSS); root.adoptedStyleSheets = [sheet];
    const list = el('dl', {}, ...w.list.map(([t, d]) => el('div', {}, el('dt', { textContent: t }), el('dd', { textContent: d }))));
    // The strip says the wording's own first words: what it is, and what a yes is for. The whole of it is under Details.
    const line = `${w.title.join(' ')} ${w.body.slice(0, w.body.indexOf(':'))}.`;
    const at = w.body.lastIndexOf(w.label);
    // The details, folded away: today's whole wording. Asked for again, the strip opens with them and the answer there is.
    const all = el('div', { className: 'in', id: 'exactly', hidden: !again },
      ...(now ? [el('p', { className: 'now', textContent: w.now[now.yes ? 'yes' : 'no'] })] : []),
      el('p', { className: 'body' }, w.body.slice(0, at - 1), el('span', { className: 'one' }, w.body[at - 1], el('button', { type: 'button', className: 'word', textContent: w.label, onclick: () => where() }), w.body.slice(at + w.label.length))),
      list, el('div', { className: 'more' }, el('a', { href: privacy, textContent: w.policy }), ...(now ? [el('button', { type: 'button', className: 'word', textContent: w.keep, onclick: close })] : [])));
    const more = el('button', { type: 'button', className: 'word det', textContent: w.more, onclick: () => { all.hidden = !all.hidden; more.setAttribute('aria-expanded', String(!all.hidden)); } });
    more.setAttribute('aria-expanded', String(!all.hidden)); more.setAttribute('aria-controls', 'exactly');
    const box = el('section', { tabIndex: -1 }, all,
      el('div', { className: 'foot' }, el('p', { className: 'line' }, el('span', { id: 'title', textContent: line }), ' ', more),
        el('div', { className: 'answers' }, el('button', { type: 'button', textContent: w.no, onclick: () => answer(false) }), el('button', { type: 'button', textContent: w.yes, onclick: () => answer(true) }))));
    box.setAttribute('aria-labelledby', 'title'); box.lang = lang;
    root.append(box);
    // A page that turns by the wheel, the keys or a finger doesn't turn when they are used in here.
    for (const t of ['wheel', 'keydown', 'touchstart', 'touchend']) host.addEventListener(t, (e) => { if (e.key !== 'Tab') e.stopPropagation(); if (e.key === 'Escape' && read()) close(); }, { passive: true });
    document.body.prepend(host); // first in the tab order, though it stands at the foot
    room();
    box.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], MOVE);
    if (again) box.focus({ preventScroll: true });
  }
  return { choice: read, ask: () => { if (!read()) show(); }, open: (from) => { back = from || null; show(true); },
    aside: (yes) => { if (host) host.toggleAttribute('data-aside', yes); } };
}

// ---- atem-lab.com ----
const de = /^\/de(\/|$)/.test(location.pathname), here = location.hostname === '127.0.0.1' && new URLSearchParams(location.search);
const live = /(^|\.)atem-lab\.com$/.test(location.hostname), lang = de ? 'de' : 'en';
// Our own server. On this computer only the one named by ?api=, which is remembered while the tab is open.
if (here && here.get('api')) sessionStorage.setItem('api', here.get('api'));
const to = live ? 'https://api.atem-lab.com' : here && sessionStorage.getItem('api');
const tell = (path, body) => fetch(to + path, { method: 'POST', keepalive: true, credentials: 'omit', body: JSON.stringify({ v: 1, ...body }) }).then((r) => r.status, () => 0);
const receipt = (id) => tell('/consent/atem-lab.com', { id, text: `2-${lang}` });

// A yes taken back is kept until the server has said that everything under it is deleted, and told again at the next page.
const OWED = 'atem_delete';
const owed = () => { try { return JSON.parse(localStorage.getItem(OWED)) || []; } catch { return []; } };
const owe = (ids) => { try { if (ids.length) localStorage.setItem(OWED, JSON.stringify(ids)); else localStorage.removeItem(OWED); } catch { /* no storage: it is told once */ } };
const settle = (ids) => { for (const id of ids) tell('/consent/atem-lab.com/back', { id }).then((s) => { if (s === 204 || s === 400) owe(owed().filter((o) => o !== id)); }); };

// What we may see after a yes. The names are declared in the backoffice (server/apps.ts); it refuses any other.
const at = location.pathname.replace(/^\/de(?=\/)/, '').replace(/(index)?\.html$/, '');
const parts = [...document.querySelectorAll('main > section.page[id]')];
const part = () => (parts.find((p) => { const b = p.getBoundingClientRect(); return b.top <= innerHeight / 2 && b.bottom > innerHeight / 2; }) || { id: '' }).id;
const click = (el) => {
  if (el.closest('.lang')) return 'language';
  if (el.matches('button')) return el.type === 'submit' ? 'send' : el.matches('.yo-who') ? 'orrery-switch' : '';
  const u = new URL(el.href, location.href), path = u.pathname.replace(/^\/de(?=\/)/, '');
  if (u.origin === location.origin) return /^#(top|why|north-star|orrery|who|talk)$/.test(u.hash) ? u.hash.slice(1) : { '/': 'home', '/north-star/': 'north-star-page', '/privacy': 'privacy', '/terms': 'terms', '/impressum': 'impressum' }[path] || '';
  return { 'north-star.atem-lab.com': 'north-star-app', 'www.linkedin.com': 'linkedin', 'atahankilc.github.io': 'website', 'www.manageandmore.de': 'partner', 'www.unternehmertum.de': 'partner' }[u.hostname] || '';
};
// The forms whose steps we may see, by the id each has on the page.
const form = (el) => ({ msg: 'contact' })[el.form && el.form.id] || '';
let seen = null;
async function see(id, before = false) {
  if (!to || !/^\/(north-star\/|privacy|terms|impressum)?$/.test(at)) return;
  const { events } = await import('/events.js');
  const still = () => (c.choice() || {}).id === id;
  if (still() && !seen) seen = events({ to, app: 'atem-lab.com', id, page: at, lang, ours: [location.hostname, 'atem-lab.com', 'north-star.atem-lab.com'], part, click, form, still, receipt: () => receipt(id), before });
}
const c = consent({ lang, onChange: (id, was) => {
  if (was) { if (seen) seen.stop(); seen = null; if (to) { owe([...owed(), was]); settle([was]); } }
  if (id && to) receipt(id).then(() => see(id));
}, where: () => point(), privacy: de ? '/de/privacy' : '/privacy', domain: live ? 'atem-lab.com' : '' });
// The way back to the question, beside the legal links of every page.
const ways = [];
for (const nav of document.querySelectorAll('footer nav:not(.lang)')) {
  const a = Object.assign(document.createElement('a'), { href: '#', textContent: WORDS[de ? 'de' : 'en'].label });
  a.setAttribute('role', 'button');
  a.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); c.open(a); });
  a.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); e.stopPropagation(); a.click(); } });
  nav.append(a); ways.push(a);
}
// The banner names that way back: pressed there, the page goes to it, the banner steps aside, and it blinks like our cursor.
function point() {
  const a = ways[0];
  if (!a) return;
  const ink = getComputedStyle(a).color, dark = (ink.match(/[\d.]+/g) || [0]).slice(0, 3).reduce((n, v) => n + +v, 0) < 383;
  const on = { backgroundColor: ink, color: dark ? '#fff' : '#000', boxShadow: `0 0 0 6px ${ink}` }, off = { backgroundColor: 'transparent', color: ink, boxShadow: '0 0 0 6px transparent' };
  c.aside(true);
  const back = setTimeout(() => c.aside(false), 6000); // should the page never get there
  const there = new IntersectionObserver(([e]) => {
    if (e.intersectionRatio < 0.9) return;
    there.disconnect(); clearTimeout(back);
    const blink = a.animate([{ ...on, easing: 'steps(1)' }, { ...off, offset: 0.5, easing: 'steps(1)' }, off], { duration: 560, iterations: 4, delay: 250 });
    blink.onfinish = () => c.aside(false);
  }, { threshold: [0.9, 1] });
  there.observe(a);
  a.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
// An address that ends in #choices (the privacy policy links to it) opens the banner wherever it is.
const choices = () => { if (location.hash === '#choices') c.open(); };
addEventListener('hashchange', choices);
document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href$="#choices"]'); if (a && new URL(a.href).pathname === location.pathname && location.hash === '#choices') c.open(a); });
if (document.prerendering) document.addEventListener('prerenderingchange', choices, { once: true }); else choices();
// Asked only on the home page and North Star's; whoever reads the policy or the Impressum is left alone. A page made
// ready before anyone sees it (prerendered) asks once it is seen.
if (/^(\/de)?\/(north-star\/)?(index\.html)?$/.test(location.pathname)) {
  const now = () => (here && here.has('ask') ? c.open() : c.ask());
  // On a phone North Star's page has its name and ways at the foot of the first screen: the question comes with the first
  // scroll. The home page makes room for it (--strip) and is asked at once.
  const ask = () => {
    if (innerWidth > 760 || document.querySelector('.tb')) { setTimeout(now, 900); return; }
    const on = () => { if (scrollY > innerHeight * 0.25) { removeEventListener('scroll', on); now(); } };
    addEventListener('scroll', on, { passive: true }); on();
  };
  if (document.prerendering) document.addEventListener('prerenderingchange', ask, { once: true }); else ask();
}
// Somebody who said yes before is seen from here on; what is still to be deleted is told again.
const begin = () => { const was = c.choice(); if (to) settle(owed()); if (was && was.id) see(was.id, true); };
if (document.prerendering) document.addEventListener('prerenderingchange', begin, { once: true }); else begin();
