// Lingue del sito. I testi nascono in italiano; inglese, francese e tedesco stanno in parole.mjs, che si carica solo se serve.
// Un testo senza traduzione, per esempio un comunicato scritto dall'ufficio, resta in italiano.
(() => {
  const LINGUE = ['it', 'en', 'fr', 'de'];
  const ATTRIBUTI = ['alt', 'aria-label', 'title', 'placeholder'];
  const SALTA = 'script, style, noscript, textarea, [translate=no]';
  const html = document.documentElement;
  const visti = new WeakMap(); // per ogni testo: com'era in italiano e che cosa mostra ora
  let traduci = t => t, dizionario;

  // chiave: la voce da cercare quando la stessa parola italiana ha traduzioni diverse (data-parola nell'HTML).
  function voce(nodo, nome, ora, scrivi, chiave) {
    const v = visti.get(nodo) || {};
    if (v[nome]?.ora !== ora) v[nome] = { it: ora };
    const detto = traduci(chiave || v[nome].it);
    const nuovo = v[nome].ora = detto === chiave ? v[nome].it : detto;
    visti.set(nodo, v);
    if (nuovo !== ora) scrivi(nuovo);
  }
  const testo = n => { if (n.parentElement && !n.parentElement.closest(SALTA)) voce(n, 'testo', n.nodeValue, t => { n.nodeValue = t; }, n.parentElement.dataset.parola); };
  const attributi = e => {
    if (e.closest(SALTA)) return;
    for (const a of e.matches('meta[name=description]') ? ['content'] : ATTRIBUTI) if (e.hasAttribute(a)) voce(e, a, e.getAttribute(a), t => e.setAttribute(a, t));
  };
  function passa(radice) {
    if (radice.nodeType === Node.TEXT_NODE) return testo(radice);
    if (radice.nodeType !== Node.ELEMENT_NODE) return;
    attributi(radice);
    const giro = document.createTreeWalker(radice, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n; (n = giro.nextNode());) n.nodeType === Node.TEXT_NODE ? testo(n) : attributi(n);
  }
  // Anche ciò che le pagine scrivono dopo (moduli, prezzi, messaggi) passa di qui prima di comparire.
  const osserva = new MutationObserver(cambi => {
    for (const c of cambi) {
      if (c.type === 'childList') c.addedNodes.forEach(passa);
      else if (c.type === 'characterData') testo(c.target);
      else attributi(c.target);
    }
  });

  async function usa(lingua) {
    if (lingua !== 'it' && !dizionario) {
      try { dizionario = await import('./parole.mjs?v=b0b8a1fb'); } catch { lingua = 'it'; }
    }
    traduci = lingua === 'it' ? t => t : dizionario.traduttore(lingua);
    html.lang = lingua;
    const scelta = document.querySelector('.lingua');
    if (scelta) scelta.value = lingua;
    passa(html);
    osserva.observe(html, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ATTRIBUTI });
  }
  function voluta() {
    let salvata;
    try { salvata = localStorage.getItem('gd-lang'); } catch {}
    return [new URLSearchParams(location.search).get('lang'), salvata].find(l => LINGUE.includes(l)) || 'it';
  }
  function scegli(lingua) {
    try { localStorage.setItem('gd-lang', lingua); } catch {}
    const u = new URL(location.href);
    if (u.searchParams.has('lang')) { u.searchParams.set('lang', lingua); history.replaceState(history.state, '', u); }
    usa(lingua);
  }

  // Chi ha scelto un'altra lingua non vede prima l'italiano.
  const inizio = voluta();
  if (inizio !== 'it') {
    html.classList.add('traduzione');
    setTimeout(() => html.classList.remove('traduzione'), 2500);
    import('./parole.mjs?v=b0b8a1fb').catch(() => {});
  }
  document.addEventListener('DOMContentLoaded', async () => {
    const scelta = Object.assign(document.createElement('select'), { className: 'lingua', ariaLabel: 'Lingua / Language', translate: false });
    scelta.append(...LINGUE.map(l => new Option(l.toUpperCase(), l)));
    scelta.addEventListener('change', () => scegli(scelta.value));
    document.querySelector('header > .azioni')?.before(scelta);
    if (inizio !== 'it') await usa(inizio);
    html.classList.remove('traduzione');
  });
  addEventListener('pageshow', e => { if (e.persisted && voluta() !== html.lang) usa(voluta()); });
})();
