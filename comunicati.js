import { api, el, messaggio } from './comune.js?v=b0b8a1fb';

const box = document.querySelector('#comunicati');
try {
  const lista = await api('comunicati');
  box.replaceChildren(...lista.map(c => el('article', { className: 'comunicato' },
    el('p', { className: 'nota', textContent: new Date(c.data).toLocaleDateString('it-IT', { dateStyle: 'long' }) }),
    el('h3', { textContent: c.titolo }),
    ...(c.immagine ? [el('img', { src: c.immagine, alt: '' })] : []),
    el('p', { className: 'corpo', textContent: c.testo }))));
  if (!lista.length) box.append(el('p', { className: 'nota', textContent: 'Nessun comunicato pubblicato al momento.' }));
} catch (e) { messaggio(e.message, true); }
