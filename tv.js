/* Web TV: the live show comes first, then what is scheduled now, then the newest video.
   Every category has its button and its own address, such as tv.html#sport */
{
const main = document.querySelector('#tv');
const show = (...kids) => { main.replaceChildren(...kids.filter(Boolean)); translate(main); };
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
const wanted = () => decodeURIComponent(location.hash.slice(1));
let cover = null, shown = '', on = null, own = false;   // on: what the screen holds; own: the visitor chose it

const draw = d => {
  const all = d.videos, cats = [...new Set(all.map(v => v.category))];
  const air = [d.live, ...d.now].filter(Boolean);
  const first = air[0] ?? all.find(v => slug(v.category) === wanted()) ?? all[0];
  if (!first) { on = null; return show(h('h1', {}, 'Web TV'), h('p', { className: 'sub' }, 'In questo momento non c’è niente in onda.')); }
  for (const v of air) v.poster ??= cover;

  const stage = h('div', { className: 'stage' }), marks = new Map();
  const put = (v, how) => {
    on = v;
    const tag = v === d.live ? 'In diretta' : d.now.includes(v) ? 'In onda ora' : '';
    const next = d.now.includes(v) && d.now.length > 1 && (() => put(d.now[(d.now.indexOf(v) + 1) % d.now.length], how));
    stage.replaceChildren(screen(v, how, next), h('div', { className: 'about-it' }, tag && h('b', { className: 'onair' }, tag), typed(v.title, 'h2'), v.about && typed(v.about, 'p'),
      v.by && h('p', { className: 'hint' }, h('span', {}, 'Il video arriva da'), typed(` ${v.by}`))));
    for (const [x, b] of marks) if (x === v) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    translate(stage);
  };
  const button = v => {
    const b = h('button', { type: 'button' }, v.poster ? h('img', { src: asset(v.poster), alt: '', loading: 'lazy' }) : h('i'), typed(v.title, 'b'));
    b.addEventListener('click', () => { own = !air.includes(v); put(v, 'play'); stage.scrollIntoView({ block: 'center' }); });
    marks.set(v, b);
    return b;
  };
  const row = (name, list, props = {}) => h('section', { className: 'reels', ...props }, name, h('div', {}, list.map(button)));
  const rows = cats.map(c => { const s = row(typed(c, 'h2'), all.filter(v => v.category === c)); s.dataset.cat = slug(c); return s; });
  const picks = cats.length > 1 && h('nav', { className: 'jump', ariaLabel: 'Categorie' }, h('a', { href: '#tutti' }, 'Tutti'), cats.map(c => typed(c, 'a', { href: `#${slug(c)}` })));
  show(h('h1', {}, 'Web TV'), stage, air.length > 1 && row(h('h2', {}, 'In onda ora'), air), picks, ...(air.length + all.length > 1 ? rows : []));
  put(first, d.now.includes(first) ? 'quiet' : '');

  filter = () => {
    const now = rows.some(r => r.dataset.cat === wanted()) ? wanted() : 'tutti';
    for (const r of rows) r.hidden = now !== 'tutti' && r.dataset.cat !== now;
    if (picks) for (const a of picks.children) if (a.hash === `#${now}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  };
  filter();
};
let filter = () => {};
addEventListener('hashchange', () => filter());

/* Programmes start and stop by themselves, so look again every minute. What someone chose to watch is left alone */
const look = async () => {
  const d = await lumia('tv'), key = JSON.stringify(d);
  if (key === shown) return;
  const still = on && [d.live, ...d.now, ...d.videos].some(v => v?.src === on.src);
  if (shown && main.querySelector('video, iframe') && (own || still)) return;
  shown = key; own = false;
  draw(d);
};

startLangs();
(GD.lumia ? site.then(s => { cover = s.images?.tv?.id ?? null; }, () => {}).then(look) : Promise.reject(new Error('no Lumia'))).then(
  () => setInterval(() => { if (!document.hidden) look().catch(() => {}); }, 6e4),
  e => { console.error(e); show(h('h1', {}, 'Web TV'), h('p', { className: 'sub' }, 'I video non si caricano. Riprova tra poco.')); });
}
