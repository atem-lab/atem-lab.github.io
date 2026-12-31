// The phone's bar under the thumb with its menu, and the products' names on the start.
// The page's own script turns the pages and says which is on screen (atem:at); this asks it to go (atemGo).
import { typeName } from '/kit/v0.23.1/src/name.js';
const $ = (s, r = document) => r.querySelector(s), root = document.documentElement, phone = matchMedia('(max-width: 760px)');
const buzz = (ms) => navigator.vibrate?.(ms);

// On the first screen the stone leans to a product as its name is pointed at.
for (const a of document.querySelectorAll('.wd a')) {
  const c = a.hash === '#north-star' ? '#2de2e6' : '#e8264f', on = () => window.tone?.(c), off = () => window.tone?.(window.hue);
  a.addEventListener('pointerenter', on); a.addEventListener('pointerleave', off); a.addEventListener('focus', on); a.addEventListener('blur', off);
}

// ---------------------------------------------------------------- the bar
{
  const bar = $('#tb'), peek = $('.tb-peek'), marks = $('.tb-marks'), openB = $('#tb-open'), menu = $('#menu'), tones = { 'north-star': '#2de2e6', orrery: '#e8264f' }, typer = typeName($('.name', openB));
  // The sections and what they are called, in the page's language: the menu's own links.
  const S = [...menu.querySelectorAll('.menu-links a')].map((a) => [a.hash.slice(1), a.firstChild.data.trim(), tones[a.hash.slice(1)]]);
  marks.innerHTML = S.map(([, , c]) => `<i${c ? ` style="--tone:${c}"` : ''}></i>`).join('');
  let cur = -1;
  const at = (id) => {
    const i = S.findIndex((s) => s[0] === id); if (i < 0 || i === cur) return; cur = i;
    if (id === 'top') typer.to(null); else if (id === 'north-star') typer.to('ns'); else if (id === 'orrery') typer.to('orrery'); else typer.say(S[i][1]);
    [...marks.children].forEach((m, k) => m.classList.toggle('cur', k === i)); openB.setAttribute('aria-label', `${openB.dataset.at} ${S[i][1]}.`);
    for (const a of menu.querySelectorAll('.menu-links a')) a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  };
  // Behind words the phone's stone, which is denser, steps back; on the first screen it is all there.
  const dim = (id) => window.atemField?.setDim(phone.matches ? { top: 1, 'north-star': 0.72, orrery: 0.66 }[id] || 0.58 : 1);
  addEventListener('atem:at', (e) => { at(e.detail); dim(e.detail); }); phone.addEventListener('change', () => dim(S[cur][0]));
  at($('.bar nav .pn[aria-current=true]')?.hash.slice(1) || 'top'); dim(S[cur][0]);

  // A tap opens the menu; a sideways swipe pulls the next section's colour over the bar and goes there.
  let x0 = 0, y0 = 0, on = false, live = false, to = -1, moved = false, d = 0, t0 = 0;
  bar.addEventListener('pointerdown', (e) => { if (e.button) return; x0 = e.clientX; y0 = e.clientY; live = true; on = moved = false; d = 0; t0 = e.timeStamp; peek.getAnimations().forEach((a) => a.cancel()); });
  bar.addEventListener('pointermove', (e) => {
    if (!live) return; d = e.clientX - x0;
    if (!on) { if (Math.abs(d) < 9 || Math.abs(d) < Math.abs(e.clientY - y0)) return; on = moved = true; try { bar.setPointerCapture(e.pointerId); } catch { /* gone */ } }
    const n = cur + (d < 0 ? 1 : -1), s = S[n], w = bar.clientWidth, p = Math.min(1, Math.abs(d) * (s ? 1.5 : 0.15) / w); to = s ? n : -1;
    peek.classList.toggle('back', d > 0); peek.style.setProperty('--pc', s ? s[2] || 'var(--paper)' : '#3b3b3d'); peek.firstChild.textContent = s ? s[1] : ''; peek.style.transform = `translateX(${d < 0 ? 100 - p * 100 : p * 100 - 100}%)`;
  });
  const up = (e) => {
    if (!live) return; live = false; if (!on) return;
    const sg = d < 0 ? 1 : -1, ok = e.type === 'pointerup' && to >= 0 && (Math.abs(d) > bar.clientWidth * 0.2 || (Math.abs(d) > 30 && Math.abs(d) / (e.timeStamp - t0) > 0.45)), from = peek.style.transform; peek.style.transform = '';
    if (!ok) { peek.animate([{ transform: from }, { transform: `translateX(${sg * 100}%)` }], { duration: 260, easing: 'cubic-bezier(.3,.7,.2,1)' }); return; }
    buzz(8); window.atemGo(S[to][0]);
    peek.animate([{ transform: from }, { transform: 'none', offset: 0.28 }, { transform: 'none', offset: 0.6, easing: 'cubic-bezier(.7,0,.2,1)' }, { transform: `translateX(${sg * -100}%)` }], { duration: 950, easing: 'cubic-bezier(.3,.7,.2,1)' });
  };
  bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
  openB.addEventListener('click', (e) => { if (moved && e.detail) { moved = false; return; } root.style.overflow = 'hidden'; menu.showModal(); menu.offsetHeight; menu.classList.add('up'); });
  let shutting = null;
  const shut = () => (!menu.open ? Promise.resolve() : (shutting ||= new Promise((r) => { menu.classList.remove('up'); setTimeout(() => { menu.close(); root.style.overflow = ''; shutting = null; r(); }, 300); })));
  menu.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
  menu.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a) { e.preventDefault(); e.stopPropagation(); shut().then(() => { if (a.hash !== '#choices') return window.atemGo(a.hash.slice(1)); if (location.hash === '#choices') history.replaceState(null, '', location.pathname + location.search); location.hash = 'choices'; }); return; }
    if (e.target === menu && e.clientY < menu.getBoundingClientRect().top) shut();
  });
  $('#menu-close').addEventListener('click', shut); phone.addEventListener('change', shut);
  const g = $('.menu-grab'); let gy = null, gd = 0;
  g.addEventListener('pointerdown', (e) => { gy = e.clientY; gd = 0; g.setPointerCapture(e.pointerId); menu.classList.add('held'); });
  g.addEventListener('pointermove', (e) => { if (gy != null) menu.style.setProperty('--drag', (gd = Math.max(0, e.clientY - gy)) + 'px'); });
  const let_ = () => { if (gy == null) return; gy = null; menu.classList.remove('held'); if (gd > 70) shut(); menu.offsetHeight; menu.style.removeProperty('--drag'); };
  g.addEventListener('pointerup', let_); g.addEventListener('pointercancel', let_);
}

// ---------------------------------------------------------------- the start: the products' line stands level with the words' own
{ const lead = document.querySelector('.hero .lead'), wd = document.querySelector('.wd'); if (lead && wd) new ResizeObserver(() => wd.style.setProperty('--lead', lead.offsetHeight + 'px')).observe(lead); }
