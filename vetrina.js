// Vetrina pubblica: i portfolio che l'ufficio ha approvato in Lumia. vetrina.html?c=hostess apre una categoria, vetrina.html?m=anna-rossi un profilo.
import { LUMIA, lumia } from './lumia.js?v=b0b8a1fb';

const CARATTERISTICHE = [['height', 'Altezza', 'cm'], ['bust', 'Seno / torace', 'cm'], ['waist', 'Vita', 'cm'], ['hips', 'Fianchi', 'cm'], ['shoes', 'Scarpe'], ['size', 'Taglia'],
  ['hair', 'Capelli'], ['eyes', 'Occhi'], ['languages', 'Lingue'], ['city', 'Città'], ['skills', 'Talenti']];
const griglia = document.querySelector('#volti'), vuoto = document.querySelector('#vuoto'), scheda = document.querySelector('#profilo');
const el = (tag, props = {}, ...figli) => { const n = Object.assign(document.createElement(tag), props); n.append(...figli); return n; };
const immagine = (f, nome) => el('img', { src: `${LUMIA}/api/public/photos/${f.id}`, width: f.w, height: f.h, alt: nome, loading: 'lazy' });

const CATEGORIE = {
  modelle: r => !r || r === 'Modella' || r === 'Modello',
  hostess: r => r === 'Hostess' || r === 'Steward',
  artisti: r => r === 'Artista',
};
const richiesta = new URLSearchParams(location.search), scelta = Object.hasOwn(CATEGORIE, richiesta.get('c') || '') ? richiesta.get('c') : '';
const cat = document.querySelector('#cat');
if (scelta === 'hostess') cat.dataset.parola = 'Hostess (più d’una)';
cat.textContent = scelta || 'volti';
document.querySelector('#pre').textContent = ['modelle', 'hostess'].includes(scelta) ? 'Le nostre' : 'I nostri';
document.querySelectorAll('.categorie a').forEach(a => {
  if ((new URL(a.href).searchParams.get('c') || '') === scelta) a.setAttribute('aria-current', 'page');
});

async function apri(slug) {
  let p;
  try { p = await lumia(`talent/${encodeURIComponent(slug)}`); }
  catch { vuoto.hidden = false; vuoto.textContent = 'I profili non sono disponibili in questo momento. Riprova tra poco.'; return; }
  const i = p.info;
  scheda.querySelector('h3').textContent = i.name;
  scheda.querySelector('.pf-ruolo').textContent = i.role || 'Modello/a';
  scheda.querySelector('dl').replaceChildren(...CARATTERISTICHE.filter(([k]) => i[k]).map(([k, nome, unita]) =>
    el('div', {}, el('dt', { textContent: nome }), el('dd', { textContent: (typeof i[k] === 'number' ? i[k].toLocaleString(document.documentElement.lang) : i[k]) + (unita ? ` ${unita}` : '') }))));
  const testo = scheda.querySelector('.pf-testo');
  testo.replaceChildren(...(i.bio ? [el('p', { textContent: i.bio, translate: false })] : []),
    ...(i.instagram ? [el('p', {}, el('a', { className: 'link', href: `https://www.instagram.com/${encodeURIComponent(i.instagram)}/`, target: '_blank', rel: 'noopener', textContent: 'Instagram' }))] : []));
  scheda.querySelector('.pf-media').replaceChildren(...p.photos.map(f => immagine(f, i.name)),
    ...(p.videos || []).map(v => el('video', { src: `${LUMIA}/api/public/videos/${v.id}#t=0.1`, controls: true, playsInline: true, preload: 'metadata' })));
  scheda.showModal();
}
scheda.querySelector('.chiudi').addEventListener('click', () => scheda.close());
scheda.addEventListener('click', e => { if (e.target === scheda) scheda.close(); });
scheda.addEventListener('close', () => scheda.querySelectorAll('video').forEach(v => v.pause()));

let persone = [], errore = false;
try { persone = (await lumia('talent')).talent.filter(p => !scelta || CATEGORIE[scelta](p.role)); } catch { errore = true; }
vuoto.hidden = persone.length > 0;
vuoto.textContent = errore ? 'I profili non sono disponibili in questo momento. Riprova tra poco.' : 'Nessun profilo pubblicato al momento.';
griglia.replaceChildren(...persone.map(p => el('button', { type: 'button', className: 'volto', onclick: () => apri(p.slug) }, immagine(p.cover, p.name), el('strong', { textContent: p.name }))));
if (richiesta.get('m')) apri(richiesta.get('m'));
