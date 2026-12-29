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
:host { all: initial; position: fixed; z-index: 30; right: 0; bottom: 0; left: 0; display: flex; justify-content: flex-end; pointer-events: none; --ground: #dcd8cc; --ink: #000; }
* { box-sizing: border-box; margin: 0; }
:host([data-aside]) section { transform: translateY(101%); }
section { pointer-events: auto; transition: transform 420ms cubic-bezier(0.7, 0, 0.2, 1); display: flex; flex-direction: column; width: 400px; max-width: 100%; max-height: 100vh; max-height: 100dvh; background: var(--ground); color: var(--ink); outline: 2px solid #000;
  font: 500 15px/1.4 'Mona Sans', 'Helvetica Neue', Arial, sans-serif; font-stretch: 94%; -webkit-font-smoothing: antialiased; animation: come 520ms cubic-bezier(0.16, 1, 0.3, 1) backwards; }
@keyframes come { from { transform: translateY(100%); } }
::selection { background: var(--ink); color: var(--ground); }
.in { container-type: inline-size; min-height: 0; overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--ink) transparent; padding: 22px 24px 20px; }
/* The two lines as large as the sheet allows; on a phone, both in one line. */
h2 { font: 700 calc(100cqw / var(--two))/0.9 'Mona Sans', 'Helvetica Neue', Arial, sans-serif; font-stretch: 75%; text-transform: uppercase; white-space: nowrap; }
h2 span { display: block; }
h2:focus-visible { outline: 0; }
p { margin-top: 14px; text-wrap: pretty; }
.now { font-weight: 750; }
a, .word { color: inherit; font: inherit; font-weight: 700; text-decoration: underline; text-decoration-thickness: 0.08em; text-underline-offset: 0.2em; }
.word { padding: 0; border: 0; background: none; cursor: pointer; }
:is(a, .word):hover { text-decoration-thickness: 0.16em; }
:is(a, button):focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }
.more { display: flex; flex-wrap: wrap; gap: 8px 20px; margin-top: 12px; }
dl { margin-top: 18px; padding-top: 4px; border-top: 2px solid; }
dt { margin-top: 12px; font-weight: 750; }
dd { margin: 0; }
[hidden] { display: none; }
/* The foot of the sheet is the two answers, half and half, alike in everything. They stay while the details scroll. */
.answers { flex: none; display: grid; grid-template-columns: 1fr 1fr; border-top: 2px solid var(--ink); }
.answers button { min-height: 60px; padding: 8px 12px; border: 0; border-radius: 0; color: var(--ink); cursor: pointer; font: 900 16px/1.2 'Mona Sans', 'Helvetica Neue', Arial, sans-serif; font-stretch: 110%; text-transform: uppercase;
  background: linear-gradient(var(--ink), var(--ink)) no-repeat 0 0 / 0 100%; transition: background-size 320ms cubic-bezier(0.7, 0, 0.2, 1), color 200ms 60ms; }
.answers button + button { border-left: 2px solid var(--ink); }
.answers button:is(:hover, :active) { background-size: 100% 100%; color: var(--ground); }
.answers button:focus-visible { outline-offset: -7px; }
@media (max-width: 600px) { section { width: 100%; } .in { padding: 18px 20px 16px; } h2 { font-size: min(100cqw / var(--one), 56px); } h2 span { display: inline; } p { margin-top: 10px; } .more { margin-top: 10px; } .answers button { min-height: 56px; } }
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
  let host, back;
  const close = () => { if (!host) return; host.remove(); host = null; if (back && back.isConnected) back.focus({ preventScroll: true }); back = null; };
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
    const list = el('dl', { id: 'exactly', hidden: true }, ...w.list.flatMap(([t, d]) => [el('dt', { textContent: t }), el('dd', { textContent: d })]));
    const more = el('button', { type: 'button', className: 'word', textContent: w.more, onclick: () => { list.hidden = !list.hidden; more.setAttribute('aria-expanded', String(!list.hidden)); } });
    more.setAttribute('aria-expanded', 'false'); more.setAttribute('aria-controls', 'exactly');
    const at = w.body.lastIndexOf(w.label), title = el('h2', { id: 'title', tabIndex: -1 }, el('span', { textContent: `${w.title[0]} ` }), el('span', { textContent: w.title[1] }));
    title.style.setProperty('--two', w.fit[0]); title.style.setProperty('--one', w.fit[1]);
    const box = el('section', {},
      el('div', { className: 'in' }, title,
        ...(now ? [el('p', { className: 'now', textContent: w.now[now.yes ? 'yes' : 'no'] })] : []),
        el('p', { className: 'body' }, w.body.slice(0, at), el('button', { type: 'button', className: 'word', textContent: w.label, onclick: () => where() }), w.body.slice(at + w.label.length)),
        el('div', { className: 'more' }, more, el('a', { href: privacy, textContent: w.policy }), ...(now ? [el('button', { type: 'button', className: 'word', textContent: w.keep, onclick: close })] : [])),
        list),
      el('div', { className: 'answers' }, el('button', { type: 'button', textContent: w.no, onclick: () => answer(false) }), el('button', { type: 'button', textContent: w.yes, onclick: () => answer(true) })));
    box.setAttribute('aria-labelledby', 'title'); box.lang = lang;
    root.append(box);
    // A page that turns by the wheel, the keys or a finger doesn't turn when they are used in here.
    for (const t of ['wheel', 'keydown', 'touchstart', 'touchend']) host.addEventListener(t, (e) => { if (e.key !== 'Tab') e.stopPropagation(); if (e.key === 'Escape' && read()) close(); }, { passive: true });
    document.body.prepend(host); // first in the tab order, though it stands at the foot
    if (again) title.focus({ preventScroll: true });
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
  // On a phone the question would cover our name, which stands at the foot of the first screen: it comes with the first scroll.
  const ask = () => {
    if (innerWidth > 760) { setTimeout(now, 900); return; }
    const on = () => { if (scrollY > innerHeight * 0.25) { removeEventListener('scroll', on); now(); } };
    addEventListener('scroll', on, { passive: true }); on();
  };
  if (document.prerendering) document.addEventListener('prerenderingchange', ask, { once: true }); else ask();
}
// Somebody who said yes before is seen from here on; what is still to be deleted is told again.
const begin = () => { const was = c.choice(); if (to) settle(owed()); if (was && was.id) see(was.id, true); };
if (document.prerendering) document.addEventListener('prerenderingchange', begin, { once: true }); else begin();
