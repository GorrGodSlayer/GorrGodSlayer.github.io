/* The models' cards, used by the home page and talent.html. They come from Lumia (config.js),
   which only gives out the portfolios the office has approved. */

/* Build an element: h('p', { className: 'x' }, 'text', another) */
const h = (tag, props = {}, ...kids) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...kids.flat(2).filter(k => k));
  return el;
};
/* What people wrote themselves: shown as it is, never translated */
const typed = (text, tag = 'span', props = {}) => h(tag, { translate: false, ...props }, String(text));
const photo = p => `${GD.lumia}/api/public/photos/${p.id}`;

/* One card per person; the photos of the first `now` load straight away */
const faces = (people, now = 0) => people.map((p, n) =>
  h('a', { className: 'face', href: `talent.html?m=${encodeURIComponent(p.slug)}` },
    h('img', { src: photo(p.cover), width: p.cover.w, height: p.cover.h, alt: '', loading: n < now ? 'eager' : 'lazy', decoding: 'async' }),
    h('span', {}, typed(p.name, 'b'), p.city && typed(p.city))));
