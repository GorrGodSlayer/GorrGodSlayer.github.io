import { CAMPI } from './campi.mjs?v=b0b8a1fb';

export const el = (tag, proprieta = {}, ...figli) => {
  const n = Object.assign(document.createElement(tag), proprieta);
  n.append(...figli);
  return n;
};

export { api } from './lumia.js?v=b0b8a1fb';

export function messaggio(testo, errore = false) {
  const m = document.querySelector('.msg');
  m.textContent = testo;
  m.classList.toggle('errore', errore);
  if (testo) m.scrollIntoView({ block: 'nearest' });
}

export function disegnaCampi(dove, valori = {}, chiavi) {
  dove.replaceChildren(...CAMPI.filter(c => !chiavi || chiavi.includes(c[0])).map(([nome, etichetta, tipo, obbligatorio, limiti]) => {
    let input;
    if (Array.isArray(tipo)) input = el('select', {}, el('option', { value: '', textContent: 'Scegli…' }), ...tipo.map(v => el('option', { value: v, textContent: v })));
    else if (tipo === 'area') input = el('textarea', { rows: 4, maxLength: 3000 });
    else input = el('input', { type: tipo, maxLength: 120 });
    Object.assign(input, { name: nome, required: obbligatorio, value: valori[nome] ?? '' }, limiti);
    const campo = el('label', { className: tipo === 'area' ? 'largo' : '' }, etichetta + (obbligatorio ? ' *' : ''), input);
    if (nome === 'nome') campo.dataset.parola = 'Nome di battesimo *';
    return campo;
  }));
}
