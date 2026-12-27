/* Enlarged photo: opens any link with class "ph"; photos with the same data-g follow each other */
{
const box = document.querySelector('#zoom'), big = box.querySelector('img');
let set = [], at = 0;
const show = i => {
  at = (i + set.length) % set.length;
  big.src = set[at].href;
  big.alt = set[at].querySelector('img').alt;
  box.querySelector('.tools span').textContent = `${at + 1} / ${set.length}`;
};
document.addEventListener('click', e => {
  const a = e.target.closest('.ph');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  set = [...document.querySelectorAll(`.ph[data-g="${a.dataset.g}"]`)];
  box.classList.toggle('warm', a.dataset.g === 'riad');
  show(set.indexOf(a));
  box.showModal();
});
const go = n => n ? show(at + n) : box.close();
for (const b of box.querySelectorAll('[data-go]')) b.addEventListener('click', () => go(+b.dataset.go));
box.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') go(-1);
  if (e.key === 'ArrowRight') go(1);
});
let x0 = null;
big.addEventListener('pointerdown', e => { x0 = e.pointerType === 'touch' ? e.clientX : null; });
big.addEventListener('pointerup', e => {
  if (x0 !== null && Math.abs(e.clientX - x0) > 50) go(e.clientX < x0 ? 1 : -1);
  x0 = null;
});
box.addEventListener('close', () => { set[at]?.focus({ preventScroll: true }); big.removeAttribute('src'); });
}
