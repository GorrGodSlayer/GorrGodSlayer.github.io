/* Language: ?lang=en in the address, then the visitor's last choice, then Italian */
{
  let last; try { last = localStorage.getItem('gd-lang'); } catch {}
  const asked = new URLSearchParams(location.search).get('lang');
  const lang = [asked, last, 'it'].find(l => ['it', 'en', 'fr', 'de'].includes(l));
  document.documentElement.lang = lang;
  if (lang === asked) try { localStorage.setItem('gd-lang', lang); } catch {}   // the next pages follow
  if (lang !== 'it') document.documentElement.classList.add('wait');   // until the page has been translated
}
