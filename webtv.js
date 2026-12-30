// Diretta in primo piano e catalogo on demand.
import { api, el, messaggio } from './comune.js?v=b0b8a1fb';
import { sorgente } from './video.mjs?v=b0b8a1fb';

const palco = document.querySelector('#diretta');
const righe = document.querySelector('#righe');

function lettore(s) {
  if (s.tipo === 'embed') {
    const src = s.nome === 'Twitch' ? `${s.src}&parent=${location.hostname}` : s.src;
    return el('iframe', { src, allow: 'autoplay; fullscreen; picture-in-picture', allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin', title: 'Video' });
  }
  const v = el('video', { src: s.src, controls: true, autoplay: true, playsInline: true });
  v.addEventListener('error', () => {
    document.querySelector('.catalogo').hidden = false; // il messaggio sta lì, anche quando non ci sono video
    messaggio('Il video non è riproducibile in questo browser o non è disponibile.', true);
  });
  return v;
}
const avviso = s => s.tipo === 'embed' ? `Il video è di ${s.nome}: avviandolo, ${s.nome} può usare cookie propri.` : '';

const finestra = document.body.appendChild(el('dialog', { className: 'player', ariaLabel: 'Video' }));
function apri(v) {
  const s = sorgente(v.url);
  if (!s) return;
  finestra.replaceChildren(el('button', { type: 'button', className: 'close', textContent: 'Chiudi', onclick: () => finestra.close() }),
    lettore(s), el('h3', { textContent: v.titolo }), el('p', { textContent: v.descrizione }), el('p', { className: 'note', textContent: avviso(s) }));
  finestra.showModal();
}
finestra.addEventListener('close', () => finestra.replaceChildren());

function diretta(d) {
  const s = d?.attiva && sorgente(d.url);
  if (!s) return;
  const guarda = el('button', { type: 'button', className: 'btn', textContent: 'Guarda la diretta' });
  guarda.onclick = () => palco.replaceChildren(lettore(s));
  palco.replaceChildren(el('div', { className: 'palco-info' },
    el('span', { className: 'badge live', textContent: 'In diretta' }),
    el('h2', { textContent: d.titolo }), el('p', { textContent: avviso(s) }), guarda));
}

// Senza diretta né palinsesto si può guardare il video dell'agenzia.
palco.addEventListener('click', e => {
  if (e.target.closest('[data-reel]')) palco.replaceChildren(lettore({ tipo: 'file', src: 'video/reel.mp4' }));
});

function riga(categoria, video) {
  const pista = el('div', { className: 'pista' }, ...video.map(v => {
    const scheda = el('button', { type: 'button', className: 'titolo-video', disabled: !v.url },
      el('img', { src: v.locandina || 'img/tv.webp', alt: '', loading: 'lazy' }),
      el('span', {}, el('strong', { textContent: v.titolo }), el('small', { textContent: v.descrizione })));
    scheda.onclick = () => apri(v);
    return scheda;
  }));
  return el('div', { className: 'riga-video' }, el('h3', { textContent: categoria }), pista);
}

// Ordine delle sezioni; le altre categorie create dall'admin seguono.
const SEZIONI = ['Podcast', 'Sport', 'Varietà'];
const norma = t => t.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const barra = document.querySelector('#sezioni');

try {
  const tv = await api('webtv');
  diretta(tv.diretta);
  const gruppi = new Map(SEZIONI.map(n => [norma(n), { nome: n, video: [] }]));
  for (const v of tv.video) {
    const k = norma(v.categoria);
    if (!gruppi.has(k)) gruppi.set(k, { nome: v.categoria, video: [] });
    gruppi.get(k).video.push(v);
  }
  // Una sezione compare quando ha almeno un video.
  for (const [k, g] of gruppi) if (!g.video.length) gruppi.delete(k);
  document.querySelector('.catalogo').hidden = !gruppi.size;
  barra.hidden = gruppi.size < 2;
  righe.replaceChildren(...[...gruppi].map(([k, g]) => {
    const r = riga(g.nome, g.video);
    r.dataset.sezione = k.replace(/\W+/g, '-');
    return r;
  }));

  // Pulsanti di sezione; content.html#sport apre direttamente quella sezione.
  const voci = [['', 'Tutti'], ...[...gruppi].map(([k, g]) => [k.replace(/\W+/g, '-'), g.nome])];
  const scegli = chiave => {
    if (!voci.some(([k]) => k === chiave)) chiave = '';
    righe.querySelectorAll('[data-sezione]').forEach(r => { r.hidden = !!chiave && r.dataset.sezione !== chiave; });
    barra.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.chiave === chiave));
  };
  barra.replaceChildren(...voci.map(([chiave, nome]) => {
    const b = el('button', { type: 'button', textContent: nome, onclick: () => { history.replaceState(null, '', chiave ? '#' + chiave : location.pathname); scegli(chiave); } });
    b.dataset.chiave = chiave;
    return b;
  }));
  scegli(location.hash.slice(1));
  addEventListener('hashchange', () => scegli(location.hash.slice(1)));
} catch (e) { messaggio(e.message, true); }
