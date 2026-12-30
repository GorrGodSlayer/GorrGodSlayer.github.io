/* The five areas. Photos and equipment are the ones the office keeps in Lumia; without them the page still reads well */
{
const GROUPS = { audio: 'Audio', video: 'Video', lights: 'Luci', structures: 'Strutture', effects: 'Effetti speciali' };
site.then(s => {
  for (const [area, list] of Object.entries(s.gallery)) {
    const box = document.querySelector(`#${area} .pics`);
    if (!box || !list.length) continue;
    box.append(...list.map(p => picture(p, area)));
    box.hidden = false;
  }
  if (s.gear) {
    const stock = document.querySelector('.stock');
    stock.append(h('div', {}, Object.entries(GROUPS).filter(([k]) => s.gear[k]?.length).map(([k, name]) =>
      h('table', {}, h('caption', {}, name), h('tbody', {}, s.gear[k].map(x =>
        h('tr', {}, h('th', { scope: 'row' }, typed(x.name), x.note && typed(x.note, 'small')), typed(x.qty, 'td'))))))));
    stock.hidden = false;
  }
  translate(document.querySelector('main'));
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView({ behavior: 'instant' });   // the photos moved it
}).catch(() => {});
startLangs();
}
