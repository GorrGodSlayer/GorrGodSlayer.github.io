import { CATEGORIE } from './campi.mjs?v=b0b8a1fb';
import { el, messaggio, disegnaCampi } from './comune.js?v=b0b8a1fb';
import { candidati, mandaFoto } from './lumia.js?v=b0b8a1fb';

const modulo = document.querySelector('#modulo');
modulo.querySelectorAll('[data-campi]').forEach(d => disegnaCampi(d, {}, d.dataset.campi.split(' ')));
const richieste = CATEGORIE.slice(0, 4);
const conta = () => {
  modulo.querySelector('#conta').textContent = `${[...modulo.querySelectorAll('.zona input')].filter(i => i.files.length).length} di ${[...modulo.querySelectorAll('.zona input')].filter(i => i.required || i.files.length).length}`;
};
modulo.querySelector('#foto').append(...richieste.map(c => {
  const input = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', required: c !== 'Bikini', name: c });
  const anteprima = el('img', { alt: '', hidden: true });
  const zona = el('label', { className: 'zona' }, el('strong', { textContent: c + ' *' }), anteprima, el('span', { textContent: 'Trascina qui o sfoglia' }), input);
  input.addEventListener('change', () => {
    if (anteprima.src) URL.revokeObjectURL(anteprima.src);
    const f = input.files[0];
    anteprima.hidden = !f;
    if (f) anteprima.src = URL.createObjectURL(f); else anteprima.removeAttribute('src');
    conta();
  });
  zona.addEventListener('dragover', e => { e.preventDefault(); zona.classList.add('sopra'); });
  zona.addEventListener('dragleave', () => zona.classList.remove('sopra'));
  zona.addEventListener('drop', e => {
    e.preventDefault();
    zona.classList.remove('sopra');
    if (!e.dataTransfer.files[0]?.type.startsWith('image/')) return;
    const d = new DataTransfer();
    d.items.add(e.dataTransfer.files[0]);
    input.files = d.files;
    input.dispatchEvent(new Event('change'));
  });
  return zona;
}));
// La foto in costume serve solo a chi si candida come modella o modello; per gli altri è facoltativa.
const costume = modulo.elements.Bikini, ruolo = modulo.elements.ruolo;
const perChi = () => {
  costume.required = ['Modella', 'Modello'].includes(ruolo.value);
  costume.closest('.zona').querySelector('strong').textContent = costume.required ? 'Bikini *' : 'Bikini (facoltativa)';
  conta();
};
ruolo.addEventListener('change', perChi);
modulo.addEventListener('reset', () => setTimeout(perChi));
perChi();
modulo.addEventListener('reset', () => setTimeout(() => modulo.querySelectorAll('.zona input').forEach(i => i.dispatchEvent(new Event('change')))));

// Le foto si ricodificano per togliere posizione GPS e altri dati del telefono.
async function pulisci(file) {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, 2400 / Math.max(img.width, img.height));
  const c = el('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) });
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.9));
}

modulo.addEventListener('submit', async e => {
  e.preventDefault();
  if (!modulo.reportValidity()) return;
  const bottone = modulo.querySelector('button.btn');
  const dati = Object.fromEntries([...new FormData(modulo)].filter(([, v]) => typeof v === 'string'));
  dati.privacy = modulo.privacy.checked;
  const file = richieste.map(c => [c, modulo.elements[c].files[0]]).filter(([, f]) => f);
  if (file.some(([, f]) => f.size > 8 * 1024 * 1024)) return messaggio('Ogni foto deve stare sotto gli 8 MB.', true);
  bottone.disabled = true;
  let permesso, utente;
  try {
    messaggio('Invio in corso…');
    ({ ticket: permesso, username: utente } = await candidati(dati));
  } catch (err) { bottone.disabled = false; return messaggio(err.message, true); }
  try {
    for (const [c, f] of file) await mandaFoto(permesso, c, await pulisci(f));
    modulo.reset();
    messaggio('Candidatura inviata. Entra dall’Area riservata per caricare contratto e documento e seguire lo stato.');
    document.querySelector('.msg').append(el('br'), el('span', { textContent: 'Il tuo nome utente è' }), ' ', el('strong', { textContent: utente, translate: false }));
  } catch (err) {
    messaggio(`Candidatura registrata, ma una foto non è stata caricata (${err.message}). L’ufficio potrà aggiungerla.`, true);
  }
});
