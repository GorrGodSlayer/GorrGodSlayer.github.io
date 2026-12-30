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
for (const id of ['home', 'about', 'services', 'models', 'work', 'contact', 'location']) spy.observe($(`#${id}`));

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

/* One video with sound at a time */
const players = $$('video[controls]');
for (const v of players) v.addEventListener('play', () => { for (const o of players) if (o !== v && !o.muted) o.pause(); });

/* Contact details from config.js */
const todo = () => Object.assign(document.createElement('span'), { className: 'todo', textContent: 'in arrivo' });
const rows = [
  ['Email', GD.email, v => `mailto:${v}`],
  ['Telefono', GD.phone, v => `tel:${v.replace(/[^+\d]/g, '')}`],
  ['WhatsApp', GD.whatsapp ?? null, () => chat, 'Manda un messaggio'],
  ['Instagram', GD.instagram, v => `https://www.instagram.com/${encodeURIComponent(v.replace(/^@/, ''))}/`]
];
for (const [name, val, href, words] of rows) {
  if (val === null) continue;
  const div = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
  dt.textContent = name;
  dd.append(val ? Object.assign(document.createElement('a'), { href: href(val), textContent: words ?? val }) : todo());
  div.append(dt, dd);
  $('#details').append(div);
}
if (GD.vat !== null) $('#vat').append('P. IVA ', GD.vat || todo());
$('#year').textContent = new Date().getFullYear();

/* As soon as a portfolio is approved in Lumia, the models get their own section here too */
const HOME_FACES = 8;   // more than these: the rest is on talent.html
if (GD.lumia) {
  fetch(`${GD.lumia}/api/public/talent`).then(r => r.ok ? r.json() : null).then(d => {
    if (!d?.talent) return;
    if (!d.talent.length) return;
    const models = $('#models');
    $('.faces', models).append(...faces(d.talent.slice(0, HOME_FACES)));
    $('.more', models).hidden = d.talent.length <= HOME_FACES;
    models.hidden = false;
    const card = $('#talent');   // #talent is the card until there are models, then their section
    card.removeAttribute('id'); models.id = 'talent';
    if (location.hash === '#talent') models.scrollIntoView({ behavior: 'instant' });
  }).catch(() => {});   // Lumia can't be reached: the page stays as it is
}

/* Programmes the office has put on this page: under the opening photo, silent until someone turns the
   sound on, one after the other when there are several. They start and stop by themselves */
{
const air = $('#onair');
let was = '[]';
const put = (list, n) => {
  const v = list[n], many = list.length > 1;
  const names = list.map((x, i) => {
    const b = many ? typed(x.title, 'button', { type: 'button' }) : typed(x.title, 'b');
    if (many) { if (i === n) b.setAttribute('aria-current', 'true'); b.addEventListener('click', () => put(list, i)); }
    return b;
  });
  air.replaceChildren(screen(v, 'quiet', many && (() => put(list, (n + 1) % list.length))), h('p', {}, h('span', { className: 'onair' }, 'In onda ora'), names));
  translate(air);
};
const look = s => {
  const list = s.home ?? [], key = JSON.stringify(list);
  if (key === was) return;
  was = key;
  $('.now')?.remove();
  air.hidden = !list.length;
  if (!list.length) return air.replaceChildren();
  put(list, 0);
  const a = h('a', { className: 'now', href: '#onair' }, h('span', {}, 'In onda ora'), typed(list[0].title));
  $('#home').append(a); translate(a);
};
site.then(s => { look(s); setInterval(() => { if (!document.hidden) lumia('site').then(look).catch(() => {}); }, 6e4); }).catch(() => {});
}

/* Pictures the office has changed (Lumia, Foto). They are remembered, so the next visit starts with them.
   One that doesn't load leaves the original where it is */
{
const SPOTS = {
  ...Object.fromEntries([1, 2, 3, 4, 5].map(n => [`about${n}`, `.scatter img:nth-child(${n})`])),
  shop: '.svc.shop > :first-child', talent: '.svc.talent > :first-child', video: '.svc.video > :first-child', team: '.svc.process > :first-child',
  ...Object.fromEntries([1, 2, 3].map(n => [`blob${n}`, `.blob image:nth-of-type(${n})`]))
};
const first = new Map(), ready = async p => { const i = new Image(); i.src = asset(p); await i.decode(); return asset(p); };
const dress = images => {
  const hero = $('#home');
  if (images.hero && images['hero-heat']) Promise.all([ready(images.hero), ready(images['hero-heat'])]).then(([photo, heat]) => {
    hero.style.setProperty('--photo', `url(${photo})`); hero.style.setProperty('--heat', `url(${heat})`);
    hero.classList.add('own'); $('.photo').setAttribute('role', 'presentation');
  }).catch(() => {});
  else hero.classList.remove('own');
  for (const [spot, where] of Object.entries(SPOTS)) {
    const p = images[spot], card = $(where).closest('.svc');
    if (!p) { if (first.has(spot)) { $(where).replaceWith(first.get(spot)); card?.classList.remove('own'); } continue; }
    ready(p).then(src => {
      const old = $(where);
      if (!first.has(spot)) first.set(spot, old);
      let el;
      if (spot.startsWith('blob')) { // covers the moving shape from edge to edge
        el = old.cloneNode();
        for (const [k, v] of Object.entries({ href: src, x: -30, y: -30, width: 460, height: 460, preserveAspectRatio: 'xMidYMid slice' })) el.setAttribute(k, v);
      } else el = h('img', { src, width: p.w, height: p.h, alt: '' });
      old.replaceWith(el); card?.classList.add('own');
    }).catch(() => {});
  }
};
let last = '{}';
try { last = localStorage.getItem('gd-images') || last; if (last !== '{}') dress(JSON.parse(last)); } catch { last = '{}'; }
site.then(({ images = {} }) => {
  const now = JSON.stringify(images);
  if (now === last) return;
  dress(images);
  try { if (now === '{}') localStorage.removeItem('gd-images'); else localStorage.setItem('gd-images', now); } catch {}
}).catch(() => {});
}

/* The form goes to the office in Lumia. If Lumia can't be reached, the visitor's own mail app opens instead */
const compose = d => {
  const colon = root.lang === 'fr' ? '\u00a0: ' : ': ';
  const what = d.getAll('service').map(say).join(', ');
  const facts = [['Servizi', what], ['Quando', d.get('when')], ['Dove', d.get('where')]]
    .filter(([, v]) => v).map(([k, v]) => say(k) + colon + v).join('\r\n');
  const body = [d.get('message'), facts, d.get('name')].filter(Boolean).join('\r\n\r\n');
  const subject = say('Nuovo progetto') + (what && colon + what);
  return `mailto:${GD.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};
$('#brief').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target, d = new FormData(form), btn = $('.btn', form);
  const tell = (text, more = '') => { $('#status').replaceChildren(h('span', {}, text), typed(more)); translate($('#status')); };
  btn.disabled = true; tell('Un attimo…');
  try {
    if (!GD.lumia) throw new Error('no Lumia');
    await lumia('message', { name: d.get('name'), email: d.get('email'), text: d.get('message'), services: d.getAll('service'), when: d.get('when'), where: d.get('where'), website: d.get('website'), lang: root.lang });
    tell('Messaggio inviato. Ti rispondiamo a', ` ${d.get('email')}`);
    form.reset();
  } catch (err) {
    if (err.say) tell(why(err, 'Non è partito. Controlla i dati e riprova.'));
    else { location.href = compose(d); tell('Il modulo non risponde, quindi si apre la tua app di posta. Se non si apre, scrivici a', ` ${GD.email}`); }
  }
  btn.disabled = false;
});

startLangs();
}
