// Calcolo del preventivo, identico nella pagina e sul server. Importi in centesimi, IVA esclusa.
export const UNITA = {
  forfait: { nome: 'a forfait', quantita: null, giorni: false },
  persona: { nome: 'a persona', quantita: 'Persone', uno: 'persona', giorni: false },
  persona_giorno: { nome: 'a persona al giorno', quantita: 'Persone', uno: 'persona', giorni: true },
  giorno: { nome: 'al giorno', quantita: null, giorni: true },
  ora: { nome: "all'ora", quantita: 'Ore', uno: 'ora', giorni: false },
};
export function calcola(voci, scelte, iva) {
  const righe = [];
  for (const s of scelte) {
    const v = voci.find(x => x.id === s.id);
    if (!v) continue;
    const u = UNITA[v.unita];
    const quantita = u.quantita ? s.quantita : 1, giorni = u.giorni ? s.giorni : 1;
    righe.push({ nome: v.nome, unita: v.unita, prezzo: v.prezzo, quantita, giorni, importo: v.prezzo === null ? null : v.prezzo * quantita * giorni });
  }
  const imponibile = righe.reduce((t, r) => t + (r.importo || 0), 0);
  const imposta = Math.round(imponibile * iva / 100);
  return { righe, imponibile, iva, imposta, totale: imponibile + imposta, daDefinire: righe.filter(r => r.importo === null).length };
}
export const euro = c => (c / 100).toLocaleString('it-IT', { style: 'currency', currency: 'EUR', useGrouping: 'always' });
