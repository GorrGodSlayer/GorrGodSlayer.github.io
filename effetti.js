// Foto delle gallerie da ingrandire e avanzamento del modulo di candidatura.
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const crea = (tag, className, testo = '') => Object.assign(document.createElement(tag), { className, textContent: testo });

  // Gallerie: clic per ingrandire, frecce per sfogliare.
  if ($('[data-galleria]')) {
    const box = document.body.appendChild(crea('dialog', 'zoom'));
    box.setAttribute('aria-label', 'Foto ingrandita');
    const foto = box.appendChild(crea('img', ''));
    const comandi = box.appendChild(crea('div', 'controls'));
    let elenco = [], n = 0;
    const mostra = i => { n = (i + elenco.length) % elenco.length; foto.src = elenco[n].src; foto.alt = elenco[n].alt; };
    [['‹', 'Precedente', () => mostra(n - 1)], ['Chiudi', 'Chiudi', () => box.close()], ['›', 'Successiva', () => mostra(n + 1)]].forEach(([testo, etichetta, fn]) => {
      const b = comandi.appendChild(crea('button', 'btn vuoto', testo));
      b.type = 'button';
      b.ariaLabel = etichetta;
      b.onclick = fn;
    });
    box.addEventListener('keydown', ev => { if (ev.key === 'ArrowLeft') mostra(n - 1); if (ev.key === 'ArrowRight') mostra(n + 1); });
    box.addEventListener('click', ev => { if (ev.target === box) box.close(); });
    const apri = img => { elenco = [...img.closest('.grid').querySelectorAll('img')]; mostra(elenco.indexOf(img)); box.showModal(); };
    document.addEventListener('click', ev => { const img = ev.target.closest('[data-galleria] img'); if (img) apri(img); });
    document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.matches('[data-galleria] img')) apri(ev.target); });
    const accessibili = () => $$('[data-galleria] img').forEach(i => { i.tabIndex = 0; });
    $$('[data-galleria]').forEach(g => new MutationObserver(accessibili).observe(g, { childList: true, subtree: true }));
    accessibili();
  }

  // Modulo di iscrizione: percentuale di completamento.
  const modulo = $('#modulo');
  if (modulo) {
    const stato = crea('div', 'completamento');
    const linea = stato.appendChild(crea('progress', ''));
    const testo = stato.appendChild(crea('span', ''));
    linea.max = 100;
    linea.ariaLabel = 'Modulo completato';
    modulo.prepend(stato);
    const conta = () => {
      const campi = [...modulo.elements].filter(c => c.required);
      const fatti = campi.filter(c => c.type === 'checkbox' ? c.checked : c.type === 'file' ? c.files.length : c.value.trim() && c.validity.valid).length;
      linea.value = campi.length ? Math.round(fatti / campi.length * 100) : 0;
      testo.textContent = `${linea.value}% completato`;
    };
    modulo.addEventListener('input', conta);
    modulo.addEventListener('change', conta);
    modulo.addEventListener('reset', () => setTimeout(conta));
    addEventListener('load', conta);
  }
})();
