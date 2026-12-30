/* Portfolios: talent.html lists them, talent.html?c=hostess only one kind, talent.html?m=anna-rossi shows one.
   They are prepared and approved in Lumia (config.js); this page can only read the approved ones. */
{
const main = document.querySelector('#talents');
const slug = new URLSearchParams(location.search).get('m');

const show = (...kids) => { main.replaceChildren(...kids.filter(Boolean)); translate(main); };
const join = () => h('p', { className: 'ask' }, h('span', {}, 'Vuoi lavorare con noi?'), h('a', { href: 'candidatura.html' }, 'Candidati'));
const message = (title, text, ...more) => show(h('h1', {}, title), h('p', { className: 'sub' }, text), ...more);

const KINDS = [['modelle', 'Modelle e modelli', ['Modella', 'Modello', '']], ['hostess', 'Hostess e steward', ['Hostess', 'Steward']], ['artisti', 'Artisti', ['Artista']]];
const FACTS = [
  ['role', 'Categoria'],
  ['height', 'Altezza', 'cm'], ['bust', 'Petto', 'cm'], ['waist', 'Vita', 'cm'], ['hips', 'Fianchi', 'cm'],
  ['size', 'Taglia'], ['shoes', 'Scarpe'], ['hair', 'Capelli'], ['eyes', 'Occhi'], ['languages', 'Lingue'], ['city', 'Città'], ['skills', 'Cosa sa fare']
];
const fact = (key, value, unit) => ['role', 'hair', 'eyes'].includes(key) ? value   // from a fixed list, so i18n.js knows them
  : typed((typeof value === 'number' ? value.toLocaleString(document.documentElement.lang) : value) + (unit ? ` ${unit}` : ''));

const get = async path => {
  const r = await fetch(`${GD.lumia}/api/public/${path}`);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
};

const list = async () => {
  const people = (await get('talent'))?.talent ?? [];
  if (!people.length) return;   // nobody approved yet: only the title that is already on the page
  const kinds = KINDS.map(([c, name, roles]) => [c, name, people.filter(p => roles.includes(p.role ?? ''))]).filter(([, , list]) => list.length);
  const box = h('div', { className: 'faces' });
  const picks = kinds.length > 1 && h('nav', { className: 'jump', ariaLabel: 'Categorie' }, [['', 'Tutti'], ...kinds].map(([c, name]) => {
    const a = h('a', { href: c ? `talent.html?c=${c}` : 'talent.html' }, name);
    a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); history.replaceState(null, '', a.href); pick(c); });
    a.dataset.c = c;
    return a;
  }));
  const pick = c => {
    const one = kinds.find(k => k[0] === c);
    box.replaceChildren(...faces(one ? one[2] : people, 4));
    if (picks) for (const a of picks.children) if (a.dataset.c === (one ? c : '')) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  };
  pick(new URLSearchParams(location.search).get('c'));
  show(h('h1', {}, 'Talent'), picks, box, join());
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
    p.videos?.length && h('div', { className: 'clips' }, p.videos.map(v => h('video', { src: `${GD.lumia}/api/public/videos/${v.id}#t=0.1`, controls: true, playsInline: true, preload: 'metadata', ariaLabel: `Video, ${i.name}` }))),
    h('div', { className: 'wall' }, p.photos.map(f => {
      const a = h('a', { className: 'ph', href: photo(f), style: `--r:${(f.w / f.h).toFixed(4)}` },
        h('img', { src: photo(f), width: f.w, height: f.h, alt: i.name, translate: false, loading: 'lazy', decoding: 'async' }));
      a.dataset.g = 'talent';
      return a;
    })));
};

startLangs();
if (GD.lumia) (slug ? one() : list()).catch(e => { console.error(e); message('Talent', 'I portfolio non si caricano. Riprova tra poco.'); });
}
