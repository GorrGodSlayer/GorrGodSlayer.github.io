// Mostra le immagini scelte dall'amministratore (da Lumia).
(async () => {
  let c;
  try { c = await (await import('./lumia.js?v=b0b8a1fb')).api('contenuti'); } catch { return; }
  for (const [posto, url] of Object.entries(c.immagini || {})) {
    document.querySelectorAll(`[data-img="${posto}"]`).forEach(i => {
      i.src = url;
      i.closest('figure')?.querySelector('[data-foto]')?.remove(); // la didascalia parla della foto di prima
    });
  }
  for (const box of document.querySelectorAll('[data-galleria]')) {
    const foto = c.gallerie?.[box.dataset.galleria] || [];
    if (!foto.length) continue;
    const griglia = box.querySelector('.grid');
    griglia.className = 'grid foto';
    griglia.replaceChildren(...foto.map(f => {
      const fig = document.createElement('figure');
      const img = Object.assign(document.createElement('img'), { src: f.url, alt: f.didascalia, loading: 'lazy' });
      const cap = Object.assign(document.createElement('figcaption'), { textContent: f.didascalia });
      fig.append(img, cap);
      return fig;
    }));
    box.hidden = false;
  }
})();
