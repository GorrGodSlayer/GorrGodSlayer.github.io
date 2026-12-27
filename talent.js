/* Portfolios: talent.html lists them, talent.html?m=anna-rossi shows one.
   They are prepared and approved in Lumia (config.js); this page can only read the approved ones. */
{
const main = document.querySelector('#talents');
const slug = new URLSearchParams(location.search).get('m');

/* Build an element: h('p', { className: 'x' }, 'text', another) */
const h = (tag, props = {}, ...kids) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...kids.flat().filter(k => k));
  return el;
};
/* What people wrote themselves: shown as it is, never translated */
const typed = (text, tag = 'span', props = {}) => h(tag, { translate: false, ...props }, String(text));
const show = (...kids) => { main.replaceChildren(...kids); translate(main); };
const message = (title, text, ...more) => show(h('h1', {}, title), h('p', { className: 'sub' }, text), ...more);

const FACTS = [
  ['height', 'Altezza', 'cm'], ['bust', 'Petto', 'cm'], ['waist', 'Vita', 'cm'], ['hips', 'Fianchi', 'cm'],
  ['size', 'Taglia'], ['shoes', 'Scarpe'], ['hair', 'Capelli'], ['eyes', 'Occhi'], ['languages', 'Lingue'], ['city', 'Città']
];
const fact = (key, value, unit) => key === 'hair' || key === 'eyes' ? value   // from a fixed list, so i18n.js knows them
  : typed((typeof value === 'number' ? value.toLocaleString(document.documentElement.lang) : value) + (unit ? ` ${unit}` : ''));

/* The login link shows once Lumia answers */
const forModels = () => { for (const a of document.querySelectorAll('.for-models')) { a.href = `${GD.lumia}/#portfolio`; a.hidden = false; } };

const get = async path => {
  const r = await fetch(`${GD.lumia}/api/public/${path}`);
  if (r.ok || r.status === 404) forModels();
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
};
const photo = p => `${GD.lumia}/api/public/photos/${p.id}`;

const list = async () => {
  const people = (await get('talent'))?.talent ?? [];
  if (!people.length) return message('Talent', 'I primi portfolio arrivano presto.');
  show(h('h1', {}, 'Talent'), h('div', { className: 'faces' }, people.map((p, n) =>
    h('a', { className: 'face', href: `talent.html?m=${encodeURIComponent(p.slug)}` },
      h('img', { src: photo(p.cover), width: p.cover.w, height: p.cover.h, alt: '', loading: n < 4 ? 'eager' : 'lazy', decoding: 'async' }),
      h('span', {}, typed(p.name, 'b'), p.city && typed(p.city))))));
};

const one = async () => {
  const p = await get(`talent/${encodeURIComponent(slug)}`);
  const back = h('a', { className: 'back', href: 'talent.html' }, 'Tutti i talent');
  if (!p) return message('Questo portfolio non è online', 'Forse il link è vecchio, o la pagina è in aggiornamento.', back);
  const i = p.info;
  document.title = `${i.name}, GD Agency`;
  show(back,
    h('div', { className: 'who' },
      typed(i.name, 'h1'),
      h('div', {},
        h('dl', {}, FACTS.filter(([k]) => i[k]).map(([k, label, unit]) => h('div', {}, h('dt', {}, label), h('dd', {}, fact(k, i[k], unit))))),
        i.bio && typed(i.bio, 'p', { className: 'bio' }),
        h('p', { className: 'ask' },
          GD.email && h('a', { className: 'btn', href: `mailto:${GD.email}?subject=${encodeURIComponent(`Talent: ${i.name}`)}` }, 'Chiedi la disponibilità'),
          i.instagram && h('a', { href: `https://www.instagram.com/${encodeURIComponent(i.instagram)}/`, target: '_blank', rel: 'noopener' }, 'Instagram')))),
    h('div', { className: 'wall' }, p.photos.map(f => {
      const a = h('a', { className: 'ph', href: photo(f), style: `--r:${(f.w / f.h).toFixed(4)}` },
        h('img', { src: photo(f), width: f.w, height: f.h, alt: i.name, translate: false, loading: 'lazy', decoding: 'async' }));
      a.dataset.g = 'talent';
      return a;
    })));
};

startLangs();
if (!GD.lumia) message('Talent', 'I primi portfolio arrivano presto.');
else (slug ? one() : list()).catch(e => { console.error(e); message('Talent', 'I portfolio non si caricano. Riprova tra poco.'); });
}
