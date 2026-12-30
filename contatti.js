import { api, messaggio } from './comune.js?v=b0b8a1fb';

const modulo = document.querySelector('#contatto');
modulo.addEventListener('submit', async e => {
  e.preventDefault();
  if (!modulo.reportValidity()) return;
  const bottone = modulo.querySelector('button');
  bottone.disabled = true;
  try {
    await api('contatto', 'POST', { ...Object.fromEntries(new FormData(modulo)), privacy: modulo.elements.privacy.checked });
    modulo.reset();
    messaggio('Messaggio inviato: ti risponderemo al più presto.');
  } catch (err) { messaggio(err.message, true); }
  bottone.disabled = false;
});
