// Menu (tutte le pagine).
const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', nav.classList.toggle('open')));

// Home: video di presentazione.
const player = document.querySelector('.player');
if (player) {
  const video = player.querySelector('video');
  document.querySelector('.reel').addEventListener('click', () => {
    player.showModal();
    video.play().catch(() => {});
  });
  player.querySelector('.close').addEventListener('click', () => player.close());
  player.addEventListener('click', e => { if (e.target === player) player.close(); });
  player.addEventListener('close', () => video.pause());
}

// Home: scorrendo, la foto dietro lo slogan si schiarisce e si allarga fino a mostrarsi tutta.
const foto = document.querySelector('.apertura > figure');
if (foto) {
  const segui = () => foto.style.setProperty('--p', Math.min(1, Math.max(0, scrollY / (foto.offsetHeight * .85))).toFixed(3));
  addEventListener('scroll', segui, { passive: true });
  addEventListener('resize', segui);
  segui();
}

// Home: i riquadri di "Volti, spazi, storie" salgono al loro posto la prima volta che si vedono.
if (document.querySelector('.storie') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const arriva = new IntersectionObserver(voci => voci.forEach(v => {
    if (v.isIntersecting) { v.target.classList.remove('sotto-riga'); arriva.unobserve(v.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.titolo, .tessera').forEach(e => { e.classList.add('sotto-riga'); arriva.observe(e); });
}
