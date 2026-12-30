/* The estimate. The price list is kept by the office in Lumia; the total here is a preview,
   and the numbers on the final sheet are worked out again there. */
{
const main = document.querySelector('#quote-page'), form = document.querySelector('#quote');
const UNITS = {   // how a price is counted: what to ask, and how it reads
  flat: { text: 'a forfait', ask: [] },
  person: { text: 'a persona', ask: [['qty', 'Persone']] },
  person_day: { text: 'a persona, al giorno', ask: [['qty', 'Persone'], ['days', 'Giorni']] },
  day: { text: 'al giorno', ask: [['days', 'Giorni']] },
  hour: { text: 'all’ora', ask: [['qty', 'Ore']] }
};
const MAX = { qty: 10000, days: 365 };
const slug = t => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-');
const chosen = new Map();   // id → { qty, days }
let list;

const amounts = [];          // each language writes euros differently: these write them again
const price = i => {
  if (i.price === null) return h('b', {}, 'su richiesta');
  const b = typed(euro(i.price), 'b');
  amounts.push(() => { b.textContent = euro(i.price); });
  return [b, h('span', {}, UNITS[i.unit].text)];
};
const amount = i => i.price * chosen.get(i.id).qty * chosen.get(i.id).days;

const stepper = (item, key, label) => {
  const input = h('input', { type: 'text', inputMode: 'numeric', value: 1, autocomplete: 'off' });
  const set = n => { const v = chosen.get(item.id); v[key] = Math.min(MAX[key], Math.max(1, Math.round(n) || 1)); sum(); return v[key]; };
  input.addEventListener('input', () => set(+input.value));
  input.addEventListener('blur', () => { input.value = set(+input.value); });
  const move = (by, sign, name) => { const b = h('button', { type: 'button', ariaLabel: name }, sign); b.addEventListener('click', () => { input.value = set(chosen.get(item.id)[key] + by); }); return b; };
  return h('label', { className: 'step' }, h('span', {}, label), h('span', { className: 'dial' }, move(-1, '−', 'Meno'), input, move(1, '+', 'Più')));
};
const row = item => {
  const box = h('input', { type: 'checkbox' }), how = h('div', { className: 'how', hidden: true });
  const el = h('div', { className: 'item' }, h('label', { className: 'pickme' }, box, h('span', { className: 'nm' }, item.name), h('span', { className: 'pr' }, price(item))), how);
  box.addEventListener('change', () => {
    if (box.checked) {
      chosen.set(item.id, { qty: 1, days: 1 });
      how.replaceChildren(...UNITS[item.unit].ask.map(([k, l]) => stepper(item, k, l)));
      translate(how);
    } else chosen.delete(item.id);
    how.hidden = !box.checked || !how.children.length;
    sum();
  });
  return el;
};

/* The running total */
const sum = () => {
  const items = list.items.filter(i => chosen.has(i.id)), priced = items.filter(i => i.price !== null);
  const net = priced.reduce((t, i) => t + amount(i), 0), tax = Math.round(net * list.vat / 100), box = document.querySelector('.sum');
  box.classList.toggle('on', items.length > 0);
  if (!items.length) box.replaceChildren(h('h2', {}, 'Totale'), h('p', {}, 'Scegli almeno una voce: qui vedi subito quanto costa.'));
  else box.replaceChildren(
    h('h2', {}, 'Totale'),
    typed(euro(net + tax), 'p', { className: 'big' }),
    h('p', {}, h('span', {}, 'IVA inclusa'), items.length > priced.length && h('span', {}, ', esclusi i prezzi su richiesta')),
    h('ul', {}, items.map(i => h('li', {}, h('span', {}, i.name), i.price === null ? h('span', {}, 'su richiesta') : typed(euro(amount(i)))))),
    h('a', { className: 'btn', href: '#who' }, 'Continua'));
  translate(box);
};

/* The sheet with the prices, to print or save */
const ONE = { Persone: 'persona', Giorni: 'giorno', Ore: 'ora' };
const count = l => {
  const parts = UNITS[l.unit].ask.map(([k, name]) => [typed(`${l[k]} `), h('span', {}, l[k] === 1 ? ONE[name] : name.toLowerCase())]);
  if (l.price !== null) parts.push([typed(euro(l.price))]);
  return parts.flatMap((p, n) => n ? [typed(' × '), ...p] : p);
};
const sheet = q => {
  const row = (label, value, cls = '') => h('tr', { className: cls }, h('th', { scope: 'row', colSpan: 2 }, label), value);
  const info = [['Per', q.name], ['Email', q.email], ['Telefono', q.phone], ['Luogo', q.place]].filter(([, v]) => v).map(([k, v]) => h('div', {}, h('dt', {}, k), typed(v, 'dd')));
  if (q.day) info.push(h('div', {}, h('dt', {}, 'Data dell’evento'), typed(longDate(q.day), 'dd')));
  const print = h('button', { className: 'btn', type: 'button' }, 'Stampa o salva in PDF');
  print.addEventListener('click', () => window.print());
  main.replaceChildren(
    h('div', { className: 'done' },
      h('h1', {}, 'Ecco il tuo preventivo'),
      h('p', { className: 'sub' }, h('span', {}, 'L’abbiamo ricevuto anche noi. Ti rispondiamo a'), typed(` ${q.email}`)),
      h('p', { className: 'ask' }, print,
        h('a', { href: `mailto:${GD.email}?subject=${encodeURIComponent(`${say('Preventivo n.')} ${q.number}`)}` }, 'Scrivici'),
        h('a', { href: 'preventivo.html' }, 'Fanne un altro'))),
    h('article', { className: 'sheet' },
      h('header', {}, h('img', { src: 'logo.svg', width: 1161, height: 203, alt: 'GD Agency', translate: false }), h('p', {}, h('b', {}, 'Preventivo n.'), typed(` ${q.number}`, 'b'), typed(longDate(q.at)))),
      h('dl', {}, info),
      h('table', {},
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Servizio'), h('th', { scope: 'col' }, 'Quantità'), h('th', { scope: 'col' }, 'Importo'))),
        h('tbody', {}, q.lines.map(l => h('tr', {}, h('th', { scope: 'row' }, h('span', {}, l.name)), h('td', {}, count(l)), l.amount === null ? h('td', {}, 'su richiesta') : typed(euro(l.amount), 'td')))),
        h('tfoot', {}, row('Imponibile', typed(euro(q.net), 'td')), row(h('span', {}, h('span', {}, 'IVA'), typed(` ${q.vat}%`)), typed(euro(q.tax), 'td')), row('Totale', typed(euro(q.total), 'td'), 'total'))),
      q.notes && typed(q.notes, 'p', { className: 'notes' }),
      q.note && h('p', { className: 'note' }, q.note),
      h('footer', {}, typed('Work in Events S.r.l.s. · P. IVA 15489821007'), typed(`Via Gaetano Giardino 3, 20123 Milano · ${GD.email} · ${GD.phone}`))));
  translate(main);
  scrollTo({ top: 0, behavior: 'instant' });
  main.querySelector('h1').tabIndex = -1; main.querySelector('h1').focus({ preventScroll: true });
};

form.addEventListener('submit', async e => {
  e.preventDefault();
  const status = form.querySelector('#status'), btn = form.querySelector('.send .btn');
  const tell = t => { status.textContent = t; translate(status); };
  if (!chosen.size) { tell('Scegli prima almeno una voce.'); form.querySelector('.menu input').focus(); return; }
  btn.disabled = true; tell('Un attimo…');
  try {
    const f = Object.fromEntries(new FormData(form));
    const q = await lumia('quote', { ...f, lang: document.documentElement.lang, chosen: [...chosen].map(([id, v]) => ({ id, ...v })) });
    if (q.lines) sheet(q);
  } catch (err) { tell(why(err, 'Non è partito. Riprova tra poco, oppure scrivici.')); btn.disabled = false; }
});

const sorry = () => { document.querySelector('.sub').replaceWith(h('p', { className: 'sub' }, 'Il listino non si carica. Scrivici e lo prepariamo noi.'), h('p', { className: 'ask' }, h('a', { className: 'btn', href: `mailto:${GD.email}` }, 'Scrivici'))); translate(main); };
(GD.lumia ? lumia('quote') : Promise.reject(new Error('no Lumia'))).then(d => {
  if (!d.items.length) return sorry();
  list = d;
  const groups = [...new Set(d.items.map(i => i.group))];
  form.querySelector('.menu').append(...groups.map(g => h('section', { id: slug(g) }, h('h2', {}, g), d.items.filter(i => i.group === g).map(row))));
  form.hidden = false;
  sum(); translate(form);
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
}).catch(e => { console.error(e); sorry(); });
startLangs();
for (const b of document.querySelectorAll('[data-lang]')) b.addEventListener('click', () => { if (list && form.isConnected) { for (const again of amounts) again(); sum(); } });
}
