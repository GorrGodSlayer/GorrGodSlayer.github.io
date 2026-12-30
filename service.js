// Service: i riquadri che hanno del materiale in elenco (area admin) si aprono.
(async () => {
  const box = document.querySelector('#materiale'), corpo = box.querySelector('tbody');
  const el = (tag, testo = '') => Object.assign(document.createElement(tag), { textContent: testo });
  function apri(card, voci) {
    box.querySelector('h3').textContent = card.querySelector('h2').textContent;
    corpo.replaceChildren(...voci.map(v => {
      const tr = el('tr'), nome = el('td', v.nome);
      if (v.nota) nome.append(el('small', v.nota));
      tr.append(nome, el('td', v.quantita));
      return tr;
    }));
    box.showModal();
  }
  box.querySelector('.chiudi').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });

  let sezioni;
  try { ({ sezioni } = await (await import('./lumia.js?v=b0b8a1fb')).api('materiale')); } catch { return; }
  document.querySelectorAll('[data-materiale]').forEach(card => {
    const voci = sezioni?.[card.dataset.materiale] || [];
    if (!voci.length) return;
    card.classList.add('apribile');
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-haspopup', 'dialog');
    card.append(Object.assign(el('span', 'Vedi il materiale'), { className: 'vedi' }));
    card.addEventListener('click', () => apri(card, voci));
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); apri(card, voci); } });
  });
})();
