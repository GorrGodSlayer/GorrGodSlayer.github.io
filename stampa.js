/* Press releases: stampa.html lists them, stampa.html?c=3 shows one. Written by the office, so never translated */
{
const main = document.querySelector('#press'), id = +new URLSearchParams(location.search).get('c');
const show = (...kids) => { main.replaceChildren(...kids); translate(main); };
const text = (t, tag, props) => typed(t, tag, { lang: 'it', ...props });
startLangs();
(GD.lumia ? lumia('press') : Promise.reject(new Error('no Lumia'))).then(({ press }) => {
  const one = press.find(p => p.id === id);
  if (one) {
    document.title = `${one.title}, GD Agency`;
    return show(h('a', { className: 'back', href: 'stampa.html' }, 'Tutti i comunicati'),
      h('article', { className: 'release' }, typed(longDate(one.day), 'time', { dateTime: one.day }), text(one.title, 'h1'), one.image && picture(one.image, 'press'), text(one.text, 'div', { className: 'body' })));
  }
  if (!press.length) return show(h('h1', {}, 'Stampa'), h('p', { className: 'sub' }, 'Ancora nessun comunicato.'));
  show(h('h1', {}, 'Stampa'), h('div', { className: 'news' }, press.map(p =>
    h('a', { href: `stampa.html?c=${p.id}` }, typed(longDate(p.day), 'time', { dateTime: p.day }), text(p.title, 'b'), p.image && h('img', { src: asset(p.image), width: p.image.w, height: p.image.h, alt: '', loading: 'lazy' })))));
}).catch(e => { console.error(e); show(h('h1', {}, 'Stampa'), h('p', { className: 'sub' }, 'I comunicati non si caricano. Riprova tra poco.')); });
}
