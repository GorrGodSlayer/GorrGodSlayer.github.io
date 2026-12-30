/* What the site gets from Lumia, the office's app (config.js), and what it sends there:
   prices, photo galleries, press, web TV, quote requests, applications and messages. */

/* lumia('press') reads; lumia('message', {...}) sends. A refusal arrives as an error with .say, in Italian */
const lumia = async (path, body) => {
  const file = body instanceof Blob;
  const r = await fetch(`${GD.lumia}/api/public/${path}`, body === undefined ? undefined : {
    method: 'POST', headers: { 'x-tc': '1', 'content-type': file ? body.type : 'application/json' }, body: file ? body : JSON.stringify(body)
  });
  const d = await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(new Error(`${path}: ${r.status}`), { say: r.status < 500 && r.status !== 404 && d?.error });
  return d;
};
const asset = p => `${GD.lumia}/api/public/media/${p.id ?? p}`;

/* What the office has filled in. Links to empty pages stay hidden */
const site = GD.lumia ? lumia('site') : Promise.reject(new Error('no Lumia'));
site.then(s => {
  for (const a of document.querySelectorAll('.for-models')) { a.href = `${GD.lumia}/#portfolio`; a.hidden = false; }
  for (const [name, on] of [['press', s.press], ['tv', s.tv]]) for (const a of document.querySelectorAll(`.has-${name}`)) a.hidden = !on;
}).catch(() => {});

/* WhatsApp, from config.js */
const chat = GD.whatsapp && `https://wa.me/${GD.whatsapp.replace(/\D/g, '')}`;
for (const a of document.querySelectorAll('.has-chat')) if (chat) { a.href = chat; a.hidden = false; }

/* Phone menu */
for (const a of document.querySelectorAll('#menu a')) a.addEventListener('click', () => document.querySelector('#menu').hidePopover());

/* Why something wasn't sent: the words we know in every language, or a general line */
const why = (e, general) => e.say && (document.documentElement.lang === 'it' || WORDS[e.say]) ? e.say : general;

/* Euros from whole cents, written the way each language does */
const euro = c => (c / 100).toLocaleString(document.documentElement.lang, { style: 'currency', currency: 'EUR', minimumFractionDigits: c % 100 ? 2 : 0, useGrouping: 'always' });
const longDate = d => new Date(typeof d === 'string' ? `${d}T12:00` : d).toLocaleDateString(document.documentElement.lang, { day: 'numeric', month: 'long', year: 'numeric' });

/* A photo that opens enlarged. Never shown bigger than it is */
const picture = (p, set) => {
  const a = h('a', { className: 'ph', href: asset(p), style: `--r:${(p.w / p.h).toFixed(4)};--w:${p.w}px` },
    h('img', { src: asset(p), width: p.w, height: p.h, alt: p.caption || '', translate: false, loading: 'lazy', decoding: 'async' }));
  a.dataset.g = set;
  if (!p.caption) a.setAttribute('aria-label', 'Apri la foto');
  return a;
};

/* A video: nothing is loaded from YouTube, Vimeo or Twitch until someone presses play.
   how: '' waits for a press, 'play' starts now, 'quiet' starts now without sound if it is one of our own files.
   next: what to do when it ends; without it a quiet one starts over */
const screen = (v, how = '', next = null) => {
  const box = h('div', { className: 'screen' });
  const play = quiet => {
    const el = v.kind === 'embed'
      ? h('iframe', { src: v.src + (v.by === 'Twitch' ? `&parent=${location.hostname}` : ''), title: v.title, allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin' })
      : h('video', { src: v.src.startsWith('media/') ? asset(v.src.slice(6)) : v.src, controls: true, playsInline: true, autoplay: true, muted: quiet, loop: quiet && !next });
    el.addEventListener('error', () => { box.replaceChildren(h('p', {}, 'Il video non si carica. Riprova tra poco.')); translate(box); });
    if (next) el.addEventListener('ended', next);
    box.replaceChildren(el);
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (how === 'play') play(false);
  else if (how === 'quiet' && v.kind !== 'embed' && !calm) play(true);
  else {
    const go = h('button', { type: 'button' }, h('span', {}, 'Guarda'));
    if (v.poster) go.style.backgroundImage = `url(${asset(v.poster)})`;
    go.addEventListener('click', () => play(false));
    box.append(go);
  }
  return box;
};
