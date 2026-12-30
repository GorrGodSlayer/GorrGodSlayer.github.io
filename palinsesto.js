// Video principale secondo il palinsesto (home e Content creation).
import { api, el } from './comune.js?v=b0b8a1fb';
import { sorgente } from './video.mjs?v=b0b8a1fb';

function lettore(programmi) {
  const box = el('div', { className: 'onda-video' });
  const titolo = el('p', { className: 'onda-titolo' });
  let n = 0;
  const mostra = () => {
    const v = programmi[n % programmi.length], s = sorgente(v.url);
    titolo.textContent = v.titolo;
    let nodo;
    if (!s) nodo = el('p', { textContent: 'Video non disponibile.' });
    else if (s.tipo === 'embed') {
      // I video di altri siti partono solo con un clic: prima non si carica nulla di loro.
      const src = s.nome === 'Twitch' ? `${s.src}&parent=${location.hostname}` : s.src;
      const guarda = el('button', { type: 'button', className: 'btn', textContent: 'Guarda il video' });
      guarda.onclick = () => box.replaceChildren(el('iframe', { src, title: v.titolo, allow: 'autoplay; fullscreen; picture-in-picture', allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin' }));
      nodo = el('div', { className: 'onda-avvio' }, guarda, el('p', { textContent: `Il video è di ${s.nome}: avviandolo, ${s.nome} può usare cookie propri.` }));
    } else {
      // Più programmi nella stessa fascia: si alternano; uno solo gira in ciclo.
      nodo = el('video', { src: s.src, controls: true, muted: true, autoplay: true, playsInline: true, loop: programmi.length === 1 });
      nodo.addEventListener('ended', () => { n++; mostra(); });
    }
    box.replaceChildren(nodo);
  };
  mostra();
  return [box, titolo];
}

const home = document.querySelector('.apertura'), palco = document.querySelector('#diretta');
const dove = home ? 'home' : 'content';
let chiave = '[]', sezione;
const originale = palco ? [...palco.childNodes] : [];

async function aggiorna() {
  let programmi;
  try { ({ programmi } = await api('palinsesto?dove=' + dove)); } catch { return; }
  const nuova = JSON.stringify(programmi);
  if (nuova === chiave) return;
  // La diretta attiva ha la precedenza sul palinsesto.
  if (palco?.querySelector('.badge.live')) return;
  chiave = nuova;
  if (home) {
    sezione?.remove();
    if (!programmi.length) return;
    sezione = el('section', { className: 'onda' }, ...lettore(programmi));
    home.after(sezione);
  } else if (programmi.length) palco.replaceChildren(lettore(programmi)[0]);
  else palco.replaceChildren(...originale);
}

// In home il pulsante porta al video in programmazione, se c'è.
document.querySelector('.apertura .due')?.addEventListener('click', e => {
  if (!e.target.closest('.reel') || !sezione?.isConnected) return;
  e.stopPropagation();
  sezione.scrollIntoView({ behavior: 'smooth', block: 'center' });
}, true);

if (home || palco) { setTimeout(aggiorna, palco ? 700 : 0); setInterval(aggiorna, 60_000); }

// Sfondo del video principale scelto dall'admin.
if (palco) api('contenuti').then(c => {
  const u = c.immagini?.['tv-sfondo'];
  if (u) palco.style.setProperty('--sfondo', `url(${u})`);
}).catch(() => {});
