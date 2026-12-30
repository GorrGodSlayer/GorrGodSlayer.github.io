/* Applications: the details go to Lumia first, then the photos one by one.
   Every photo is redrawn here, which also drops hidden data such as where it was taken. */
{
const main = document.querySelector('#apply-page'), form = document.querySelector('#apply');
const status = form.querySelector('#status'), btn = form.querySelector('.send .btn');
const tell = (t, more = '') => { status.replaceChildren(h('span', {}, t), typed(more)); translate(status); };
const photos = new Map();   // face, half, full, swim → JPEG

const grown = new Date(); grown.setFullYear(grown.getFullYear() - 18);
form.birth.max = grown.toLocaleDateString('en-CA');
form.birth.addEventListener('input', () => { form.birth.setCustomValidity(form.birth.value > form.birth.max ? say('Per candidarti devi avere almeno 18 anni.') : ''); });

const shrink = async file => {
  const pic = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(pic.width, pic.height)), c = document.createElement('canvas');
  c.width = Math.round(pic.width * k); c.height = Math.round(pic.height * k);
  c.getContext('2d').drawImage(pic, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('canvas')), 'image/jpeg', .88));
};
/* How much is filled in: the boxes that must be, and the photos that must be there */
const count = () => {
  const need = [...form.elements].filter(c => c.required), shots = [...form.querySelectorAll('[data-need]')];
  const done = need.filter(c => c.type === 'checkbox' ? c.checked : c.value.trim() && c.validity.valid).length + shots.filter(i => photos.has(i.name)).length;
  const part = Math.round(done / (need.length + shots.length) * 100);
  form.querySelector('progress').value = part;
  form.querySelector('.done span').textContent = `${part}%`;
  form.querySelector('.count').lastElementChild.textContent = `${photos.size}/4`;
};
form.addEventListener('input', count);
form.addEventListener('change', count);

const tiles = [...form.querySelectorAll('.shot')];
const add = async (tile, file) => {
  const { name } = tile.querySelector('input');
  try {
    const jpeg = await shrink(file);
    photos.set(name, jpeg);
    tile.querySelector('img')?.remove();
    tile.prepend(h('img', { src: URL.createObjectURL(jpeg), alt: '' }));
    tile.classList.remove('miss'); tell('');
  } catch { photos.delete(name); tile.querySelector('img')?.remove(); tell('Questa foto non si apre. Prova con un JPEG.'); }
  count();
};
for (const tile of tiles) tile.querySelector('input').addEventListener('change', e => { if (e.target.files[0]) add(tile, e.target.files[0]); });
/* Dropped photos: the first goes where it was dropped, the others in the empty places that follow */
const hover = tile => { for (const t of tiles) t.classList.toggle('over', t === tile); };
form.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); hover(e.target.closest('.shot')); } });
form.addEventListener('dragleave', e => { if (!form.contains(e.relatedTarget)) hover(null); });
form.addEventListener('drop', e => {
  const files = [...e.dataTransfer.files], here = e.target.closest('.shot');
  if (!files.length) return;
  e.preventDefault(); hover(null);
  const free = tiles.filter(t => t !== here && !photos.has(t.querySelector('input').name));
  for (const tile of [here, ...free].filter(Boolean)) { const f = files.shift(); if (!f) break; add(tile, f); }
});

const thanks = (name, username) => {
  main.replaceChildren(
    h('h1', {}, 'Candidatura inviata'),
    h('p', { className: 'sub' }, h('span', {}, 'Grazie'), typed(` ${name}. `), h('span', {}, 'Guardiamo foto e dati e ti scriviamo noi. Se ti scegliamo, ti mandiamo il contratto: firmalo e caricalo nell’Area talent.')),
    h('p', { className: 'sub' }, h('span', {}, 'Il tuo nome utente per l’Area talent sarà'), typed(` ${username}`, 'b')),
    h('p', { className: 'ask' }, h('a', { className: 'btn', href: 'index.html' }, 'Torna al sito'), h('a', { href: `${GD.lumia}/` }, 'Entra nell’Area talent')));
  translate(main); scrollTo({ top: 0, behavior: 'instant' });
};

let sent;   // the details have arrived: only photos are left
const send = async () => {
  const names = [...photos.keys()], left = [...photos];
  for (const [shot, jpeg] of left) {
    tell('Invio le foto', ` ${names.indexOf(shot) + 1}/${names.length}`);
    await lumia(`apply/${sent.ticket}/photo?shot=${shot}`, jpeg);
    photos.delete(shot);
  }
  thanks(form.first.value.trim(), sent.username);
};
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!sent) {
    const missing = [...form.querySelectorAll('[data-need]')].filter(i => !photos.has(i.name));
    for (const i of form.querySelectorAll('.shot input')) i.closest('.shot').classList.toggle('miss', missing.includes(i));
    if (missing.length) { tell('Mancano delle foto: primo piano, mezzo busto e figura intera.'); missing[0].closest('.shot').scrollIntoView({ block: 'center' }); missing[0].focus({ preventScroll: true }); return; }
  }
  btn.disabled = true;
  try {
    if (!sent) {
      tell('Un attimo…');
      const f = Object.fromEntries([...new FormData(form)].filter(([k, v]) => typeof v === 'string' && k !== 'agree'));
      sent = await lumia('apply', { ...f, agree: form.agree.checked, lang: document.documentElement.lang });
      if (!sent.ticket) return;
    }
    await send();
  } catch (err) {
    console.error(err);
    tell(why(err, sent ? 'I dati sono arrivati, ma non tutte le foto. Premi di nuovo per inviarle.' : 'Non è partita. Controlla i dati e la connessione, poi riprova.'));
    btn.disabled = false;
  }
});

const closed = () => { document.querySelector('.sub').replaceWith(h('p', { className: 'sub' }, 'In questo momento non raccogliamo candidature dal sito. Scrivici.'), h('p', { className: 'ask' }, h('a', { className: 'btn', href: `mailto:${GD.email}` }, 'Scrivici'))); translate(main); };
site.then(s => { if (s.apply) form.hidden = false; else closed(); }).catch(closed);
startLangs();
}
