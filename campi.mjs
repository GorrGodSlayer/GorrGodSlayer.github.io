// Campi del profilo: usati sia dal server (controlli) sia dalle pagine (moduli).
const maggiorenni = () => { const d = new Date(); d.setFullYear(d.getFullYear() - 18); return d.toLocaleDateString('en-CA'); };
export const CAMPI = [
  ['nome', 'Nome', 'text', true, { maxLength: 40 }],
  ['cognome', 'Cognome', 'text', true, { maxLength: 40 }],
  ['ruolo', 'Mi candido come', ['Modella', 'Modello', 'Hostess', 'Steward', 'Artista'], true],
  ['data_nascita', 'Data di nascita', 'date', true, { min: '1920-01-01', max: maggiorenni() }],
  ['citta', 'Città', 'text', true, { maxLength: 60 }],
  ['nazionalita', 'Nazionalità', 'text', true, { maxLength: 60 }],
  ['telefono', 'Telefono', 'tel', true, { maxLength: 40 }],
  ['altezza', 'Altezza (cm)', 'number', true, { min: 120, max: 220, step: .5 }],
  ['seno', 'Seno (cm)', 'number', true, { min: 50, max: 160, step: .5 }],
  ['vita', 'Vita (cm)', 'number', true, { min: 40, max: 160, step: .5 }],
  ['fianchi', 'Fianchi (cm)', 'number', true, { min: 50, max: 170, step: .5 }],
  ['scarpe', 'N° scarpe', 'number', true, { min: 30, max: 52, step: .5 }],
  ['taglia_pantaloni', 'Taglia pantaloni', 'text', true, { maxLength: 12 }],
  ['taglia_maglia', 'Taglia maglia', 'text', true, { maxLength: 12 }],
  ['occhi', 'Colore occhi', ['Azzurri', 'Verdi', 'Nocciola', 'Marroni', 'Neri', 'Grigi'], true],
  ['capelli', 'Colore capelli', ['Biondi', 'Castani', 'Neri', 'Rossi', 'Grigi', 'Rasati', 'Altro colore'], true],
  ['instagram', 'Instagram', 'text', true, { maxLength: 80 }],
  ['automunita', 'Automunita', ['Sì', 'No'], true],
  ['trasferte', 'Disponibile a trasferte', ['Sì', 'No'], true],
  ['lingue', 'Lingue', 'text', true],
  ['esperienze', 'Lavori svolti', 'area', true, { maxLength: 2000 }],
  ['talenti', 'Capacità e talenti', 'area', false, { maxLength: 1000 }],
];
export const CATEGORIE = ['Primo piano', 'Mezzo busto', 'Figura intera', 'Bikini', 'Altro'];
