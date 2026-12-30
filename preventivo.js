import { api, el, messaggio } from './comune.js?v=b0b8a1fb';
import { UNITA, calcola, euro } from './preventivo.mjs?v=b0b8a1fb';

const modulo = document.querySelector('#preventivo');
let listino = { voci: [], iva: 22 };

const scelte = () => [...modulo.querySelectorAll('.voce')].filter(v => v.querySelector('[type=checkbox]').checked).map(v => ({
  id: Number(v.dataset.id),
  quantita: Number(v.querySelector('[data-q]')?.value || 1),
  giorni: Number(v.querySelector('[data-g]')?.value || 1),
}));

function aggiorna() {
  const c = calcola(listino.voci, scelte().filter(s => s.quantita > 0 && s.giorni > 0), listino.iva);
  const riga = (a, b, classe = '') => el('p', { className: 'riga-stima ' + classe }, el('span', { textContent: a }), el('strong', { textContent: b }));
  const dettaglio = r => [r.nome, UNITA[r.unita].quantita ? `${r.quantita} ${r.quantita === 1 ? UNITA[r.unita].uno : UNITA[r.unita].quantita.toLowerCase()}` : '', UNITA[r.unita].giorni ? `${r.giorni} ${r.giorni === 1 ? 'giorno' : 'giorni'}` : '', r.importo === null ? '' : `× ${euro(r.prezzo)}`].filter(Boolean).join(' · ');
  const stima = document.querySelector('#stima');
  if (!c.righe.length) return stima.replaceChildren(el('p', { className: 'nota', textContent: 'Scegli almeno un servizio.' }));
  stima.replaceChildren(...c.righe.map(r => riga(dettaglio(r), r.importo === null ? 'su richiesta' : euro(r.importo))));
  if (c.righe.length > c.daDefinire) stima.append(riga('Imponibile', euro(c.imponibile)), riga(`IVA ${c.iva}%`, euro(c.imposta)), riga('Totale', euro(c.totale), 'totale'));
  if (c.daDefinire) stima.append(el('p', { className: 'nota', textContent: `Voci su richiesta escluse dal totale: ${c.daDefinire}.` }));
}

function voce(v) {
  const u = UNITA[v.unita];
  const numero = (etichetta, attributo, max) => {
    const i = el('input', { type: 'number', min: 1, max, step: 1, value: 1 });
    i.dataset[attributo] = '';
    return el('label', {}, etichetta, i);
  };
  const campi = el('div', { className: 'quantita', hidden: true }, ...(u.quantita ? [numero(u.quantita, 'q', 10000)] : []), ...(u.giorni ? [numero('Giorni', 'g', 365)] : []));
  const spunta = el('input', { type: 'checkbox' });
  spunta.addEventListener('change', () => { campi.hidden = !spunta.checked; });
  const box = el('div', { className: 'voce' },
    el('label', { className: 'scelta' }, spunta, el('span', { textContent: v.nome }), el('small', { textContent: v.prezzo === null ? 'su richiesta' : `${euro(v.prezzo)} ${u.nome}` })), campi);
  box.dataset.id = v.id;
  return box;
}

modulo.addEventListener('input', aggiorna);
modulo.addEventListener('change', aggiorna);
modulo.addEventListener('submit', async e => {
  e.preventDefault();
  if (!modulo.reportValidity()) return;
  const campo = n => modulo.elements.namedItem(n).value;
  const dati = Object.fromEntries(['nome', 'email', 'telefono', 'data', 'luogo', 'note', 'website'].map(n => [n, campo(n)]));
  try {
    await api('preventivo', 'POST', { ...dati, privacy: modulo.elements.namedItem('privacy').checked, scelte: scelte() });
    messaggio('Richiesta inviata: lo staff ti ricontatterà.');
  } catch (err) { messaggio(err.message, true); }
});

try {
  listino = await api('preventivo');
  const gruppi = [...new Set(listino.voci.map(v => v.gruppo))];
  document.querySelector('#voci').replaceChildren(...gruppi.map(g => el('fieldset', {}, el('legend', { textContent: g }), ...listino.voci.filter(v => v.gruppo === g).map(voce))));
  document.querySelector('#nota').textContent = listino.nota;
  aggiorna();
} catch (e) { messaggio(e.message, true); }
