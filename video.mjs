// Riconosce gli indirizzi video ammessi (usato da server e pagine).
export function sorgente(indirizzo) {
  if (indirizzo?.tipo) return indirizzo; // Lumia l'ha già riconosciuto
  const v = String(indirizzo || '').trim();
  if (/^video\/[\w-]+\.mp4$/.test(v)) return { tipo: 'file', src: v };
  if (/^media\/[a-f0-9]{32}$/.test(v)) return { tipo: 'file', src: v };
  let u;
  try { u = new URL(v); } catch { return null; }
  if (u.protocol !== 'https:') return null;
  const host = u.hostname.replace(/^(www|m)\./, '');
  let id;
  if (host === 'youtu.be') id = u.pathname.slice(1);
  if (host === 'youtube.com') id = u.searchParams.get('v') || /^\/(?:live|embed|shorts)\/([\w-]+)/.exec(u.pathname)?.[1];
  if (/^[\w-]{11}$/.test(id || '')) return { tipo: 'embed', nome: 'YouTube', src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1` };
  if (host === 'vimeo.com' && (id = /^\/(\d+)/.exec(u.pathname)?.[1])) return { tipo: 'embed', nome: 'Vimeo', src: `https://player.vimeo.com/video/${id}?autoplay=1` };
  if (host === 'twitch.tv' && (id = /^\/(\w+)\/?$/.exec(u.pathname)?.[1])) return { tipo: 'embed', nome: 'Twitch', src: `https://player.twitch.tv/?channel=${id}&autoplay=true` };
  if (/\.(mp4|m3u8)$/i.test(u.pathname)) return { tipo: 'file', src: u.href };
  return null;
}
