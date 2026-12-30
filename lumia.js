// Questo sito sta su GitHub, che non ha un server: prezzi, foto, comunicati, video e profili arrivano da Lumia,
// il gestionale dell'ufficio, e lì finiscono preventivi, messaggi e candidature.
export const LUMIA = 'https://lumia.rogatski.com';

// lumia('press') legge; lumia('message', {...}) invia.
export async function lumia(percorso, corpo) {
  const file = corpo instanceof Blob;
  let r;
  try {
    r = await fetch(`${LUMIA}/api/public/${percorso}`, corpo === undefined ? undefined : {
      method: 'POST', headers: { 'x-tc': '1', 'content-type': file ? corpo.type : 'application/json' }, body: file ? corpo : JSON.stringify(corpo) });
  } catch { throw new Error('Server non raggiungibile.'); }
  const out = await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(new Error((r.status < 500 && r.status !== 404 && out?.error) || 'Server non raggiungibile.'), { codice: r.status });
  return out;
}
export const media = id => `${LUMIA}/api/public/media/${id}`;

const UNITA = { flat: 'forfait', person: 'persona', person_day: 'persona_giorno', day: 'giorno', hour: 'ora' };
const POSTI = { hero: 'copertina', talent: 'cover-talent', video: 'cover-content', tv: 'tv-sfondo' };
const MATERIALE = { audio: 'audio', video: 'video', lights: 'luci', structures: 'strutture', effects: 'effetti' };
const video = v => v.kind === 'embed' ? { tipo: 'embed', nome: v.by, src: v.src }
  : { tipo: 'file', src: v.src.startsWith('media/') ? media(v.src.slice(6)) : v.src };
const rinomina = (dati, nomi, fai) => Object.fromEntries(Object.entries(nomi).filter(([k]) => dati?.[k]).map(([k, n]) => [n, fai(dati[k])]));

const LEGGI = {
  async contenuti() {
    const s = await lumia('site');
    return { immagini: rinomina(s.images, POSTI, m => media(m.id)),
      gallerie: Object.fromEntries(Object.entries(s.gallery).map(([k, foto]) => [k, foto.map(f => ({ url: media(f.id), didascalia: f.caption }))])) };
  },
  async materiale() {
    return { sezioni: rinomina((await lumia('site')).gear, MATERIALE, voci => voci.map(v => ({ nome: v.name, quantita: v.qty, nota: v.note }))) };
  },
  async palinsesto(q) {
    const programmi = q.get('dove') === 'home' ? (await lumia('site')).home : (await lumia('tv')).now;
    return { programmi: programmi.map(v => ({ titolo: v.title, url: video(v) })) };
  },
  async webtv() {
    const { live, videos } = await lumia('tv');
    return { diretta: live && { attiva: true, titolo: live.title, url: video(live) },
      video: videos.map(v => ({ titolo: v.title, descrizione: v.about, categoria: v.category, url: video(v), locandina: v.poster && media(v.poster) })) };
  },
  async comunicati() {
    return (await lumia('press')).press.map(c => ({ id: c.id, titolo: c.title, data: c.day, testo: c.text, immagine: c.image && media(c.image.id) }));
  },
  async preventivo() {
    const { vat, note, items } = await lumia('quote');
    return { iva: vat, nota: note, voci: items.map(v => ({ id: v.id, gruppo: v.group, nome: v.name, unita: UNITA[v.unit], prezzo: v.price })) };
  },
};
const lang = () => document.documentElement.lang;
const INVIA = {
  preventivo: d => lumia('quote', { name: d.nome, email: d.email, phone: d.telefono, day: d.data, place: d.luogo, notes: d.note, website: d.website, lang: lang(),
    chosen: d.scelte.map(s => ({ id: s.id, qty: s.quantita, days: s.giorni })) }),
  contatto: d => lumia('message', { name: d.nome, email: d.email, text: d.testo, website: d.website, lang: lang() }),
};
// Le pagine chiedono le stesse cose che chiederebbero al server del progetto.
export const api = (percorso, metodo = 'GET', dati) => {
  const [nome, q] = percorso.split('?');
  return metodo === 'GET' ? LEGGI[nome](new URLSearchParams(q)) : INVIA[nome](dati);
};

// Candidatura: prima i dati, poi le foto una per una.
const FOTO = { 'Primo piano': 'face', 'Mezzo busto': 'half', 'Figura intera': 'full', Bikini: 'swim' };
const CAMPI = { nome: 'first', cognome: 'last', ruolo: 'role', data_nascita: 'birth', citta: 'city', nazionalita: 'nationality', telefono: 'phone', altezza: 'height', seno: 'bust', vita: 'waist',
  fianchi: 'hips', scarpe: 'shoes', taglia_maglia: 'size', taglia_pantaloni: 'trousers', capelli: 'hair', occhi: 'eyes', instagram: 'instagram', automunita: 'car', trasferte: 'travel', lingue: 'languages',
  esperienze: 'experience', talenti: 'skills', email: 'email', password: 'password', website: 'website' };
export const candidati = d => lumia('apply', { ...Object.fromEntries(Object.entries(CAMPI).map(([k, n]) => [n, d[k]])), agree: d.privacy, lang: lang() });
export const mandaFoto = (permesso, categoria, foto) => lumia(`apply/${permesso}/photo?shot=${FOTO[categoria]}`, foto);
