{
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const play = v => v.play().catch(() => {});

/* Bar: clear while the hero is behind it; the current section is marked */
new IntersectionObserver(([e]) => root.classList.toggle('over', e.isIntersecting), { rootMargin: '-60px 0px 0px' }).observe($('#home'));
const links = $$('.links a');
const spy = new IntersectionObserver(es => {
  for (const e of es) if (e.isIntersecting) for (const a of links) {
    if (a.hash === `#${e.target.id}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  }
}, { rootMargin: '-45% 0px -50%' });
for (const id of ['home', 'about', 'services', 'work', 'contact', 'location']) spy.observe($(`#${id}`));
for (const a of $$('#menu a')) a.addEventListener('click', () => $('#menu').hidePopover());

/* Silent clips run only while visible, and not at all with reduced motion */
if (calm) $('.blob').pauseAnimations();
else {
  const seen = new IntersectionObserver(es => { for (const { target: v, isIntersecting: on } of es) on ? play(v) : v.pause(); }, { threshold: .3 });
  for (const v of $$('[data-auto]')) seen.observe(v);
  for (const v of $$('[data-hover]')) {
    const c = v.closest('.card');
    c.addEventListener('pointerenter', () => play(v));
    c.addEventListener('pointerleave', () => v.pause());
  }
}

/* Move across a card to leaf through that project's photos */
for (const c of $$('[data-set]')) {
  const names = c.dataset.set.split(' ');
  let pics;
  const bar = c.appendChild(document.createElement('i'));
  bar.style.setProperty('--n', names.length);
  c.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    pics ??= names.map((n, i) => {
      if (!i) return null;                       // the first one is already on the card
      const p = new Image();
      p.className = 'flip'; p.alt = ''; p.hidden = true; p.src = `media/${n}-800.webp`;
      c.insertBefore(p, $('span', c));
      return p;
    });
    const r = c.getBoundingClientRect();
    const k = Math.min(names.length - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * names.length)));
    bar.style.setProperty('--k', k);
    if (!k || pics[k].complete) pics.forEach((p, i) => { if (p) p.hidden = i !== k; });
  });
  c.addEventListener('pointerleave', () => pics?.forEach(p => { if (p) p.hidden = true; }));
}

/* Projects open over the page and have their own address (#chiello, #riad ...) */
const projects = new Map($$('.project').map(d => [`#${d.id}`, d]));
let pushed = false;
const sync = () => {
  const want = projects.get(location.hash);
  for (const d of projects.values()) if (d.open && d !== want) d.close();
  if (want && !want.open) { want.showModal(); want.scrollTop = 0; }
  root.style.overflow = want ? 'hidden' : '';
};
for (const a of $$('a[href^="#"]')) if (projects.has(a.hash)) a.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  history.pushState(null, '', a.hash); pushed = true; sync();
});
const leave = () => {
  if (pushed) { pushed = false; history.back(); }
  else { history.replaceState(null, '', location.pathname + location.search); sync(); }
};
for (const d of projects.values()) {
  $('[data-close]', d).addEventListener('click', leave);
  d.addEventListener('cancel', e => { if (e.target === d) { e.preventDefault(); leave(); } });
  d.addEventListener('close', e => { if (e.target === d) for (const v of $$('video', d)) v.pause(); });
}
addEventListener('popstate', sync);
sync();

/* Reel */
const reel = $('#reel'), film = $('video', reel);
$('[data-open=reel]').addEventListener('click', () => { reel.showModal(); film.currentTime = 0; play(film); });
$('[data-close]', reel).addEventListener('click', () => reel.close());
reel.addEventListener('close', () => film.pause());

/* Enlarged photo */
const box = $('#zoom'), big = $('img', box);
let set = [], at = 0;
const show = i => {
  at = (i + set.length) % set.length;
  big.src = set[at].href;
  big.alt = $('img', set[at]).alt;
  $('.tools span', box).textContent = `${at + 1} / ${set.length}`;
};
for (const a of $$('.ph')) a.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  set = $$(`.ph[data-g="${a.dataset.g}"]`);
  box.classList.toggle('warm', a.dataset.g === 'riad');
  show(set.indexOf(a));
  box.showModal();
});
const go = n => n ? show(at + n) : box.close();
for (const b of $$('[data-go]', box)) b.addEventListener('click', () => go(+b.dataset.go));
box.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') go(-1);
  if (e.key === 'ArrowRight') go(1);
});
let x0 = null;
big.addEventListener('pointerdown', e => { x0 = e.pointerType === 'touch' ? e.clientX : null; });
big.addEventListener('pointerup', e => {
  if (x0 !== null && Math.abs(e.clientX - x0) > 50) go(e.clientX < x0 ? 1 : -1);
  x0 = null;
});
box.addEventListener('close', () => { set[at]?.focus({ preventScroll: true }); big.removeAttribute('src'); });

/* One video with sound at a time */
const players = $$('video[controls]');
for (const v of players) v.addEventListener('play', () => { for (const o of players) if (o !== v && !o.muted) o.pause(); });

/* Contact details from config.js */
const todo = () => Object.assign(document.createElement('span'), { className: 'todo', textContent: 'coming soon' });
const rows = [
  ['Email', GD.email, v => `mailto:${v}`],
  ['Phone', GD.phone, v => `tel:${v.replace(/[^+\d]/g, '')}`],
  ['Instagram', GD.instagram, v => `https://www.instagram.com/${encodeURIComponent(v.replace(/^@/, ''))}/`]
];
for (const [name, val, href] of rows) {
  if (val === null) continue;
  const div = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
  dt.textContent = name;
  dd.append(val ? Object.assign(document.createElement('a'), { href: href(val), textContent: val }) : todo());
  div.append(dt, dd);
  $('#details').append(div);
}
if (GD.vat !== null) $('#vat').append('VAT no. ', GD.vat || todo());
$('#year').textContent = new Date().getFullYear();

/* The Talent card preselects its box in the form */
for (const a of $$('[data-pick]')) a.addEventListener('click', () => { $(`.pick input[value="${a.dataset.pick}"]`).checked = true; });

/* The form writes an email in the visitor's own mail app; the site sends and stores nothing */
const compose = d => {
  const colon = root.lang === 'fr' ? '\u00a0: ' : ': ';
  const what = d.getAll('service').map(say).join(', ');
  const facts = [['Services', what], ['When', d.get('when')], ['Where', d.get('where')]]
    .filter(([, v]) => v).map(([k, v]) => say(k) + colon + v).join('\r\n');
  const body = [d.get('message'), facts, d.get('name')].filter(Boolean).join('\r\n\r\n');
  const subject = say('New project') + (what && colon + what);
  return `mailto:${GD.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};
$('#brief').addEventListener('submit', e => {
  e.preventDefault();
  const tell = (...words) => { $('#status').replaceChildren(...words); translate($('#status')); };
  if (!GD.email) { tell('GD Agency’s email address is missing: add it in config.js.'); return; }
  location.href = compose(new FormData(e.target));
  tell('If your email app didn’t open, write to', ` ${GD.email}.`);
});

/* Language switch, in the bar and in the phone menu */
const flags = $$('[data-lang]');
const mark = () => { for (const b of flags) b.setAttribute('aria-pressed', b.dataset.lang === root.lang); };
for (const b of flags) b.addEventListener('click', () => { setLang(b.dataset.lang); mark(); });
translate();
mark();
root.classList.remove('wait');
}
