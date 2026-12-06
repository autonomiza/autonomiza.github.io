(() => {
  const panel = document.getElementById('compartir-demo');
  if (!panel || typeof panel.showModal !== 'function') return;
  const title = panel.querySelector('#share-title');
  const whatsapp = panel.querySelector('[data-whatsapp]');
  const feedback = panel.querySelector('.share-feedback');
  const manual = panel.querySelector('.share-manual');
  let activeUrl = '';
  for (const button of document.querySelectorAll('.demo-share')) {
    button.hidden = false;
    button.addEventListener('click', () => {
      const card = button.closest('.demo-card');
      const name = card.querySelector('h2').textContent;
      const url = new URL(location.pathname, location.origin);
      url.hash = card.id;
      activeUrl = url.href;
      title.textContent = 'Compartir ' + name;
      whatsapp.href = 'https://wa.me/?text=' + encodeURIComponent('Autonomiza · ' + name + '\n' + activeUrl);
      manual.hidden = true;
      manual.value = activeUrl;
      feedback.textContent = '';
      panel.showModal();
    });
  }
  panel.querySelector('.share-close').addEventListener('click', () => panel.close());
  panel.addEventListener('click', event => {
    if (event.target !== panel) return;
    const rect = panel.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) panel.close();
  });
  panel.querySelector('[data-copy]').addEventListener('click', async () => {
    const url = activeUrl;
    try {
      await navigator.clipboard.writeText(url);
      if (panel.open && activeUrl === url) feedback.textContent = 'Enlace copiado.';
    } catch {
      if (!panel.open || activeUrl !== url) return;
      manual.hidden = false;
      manual.focus();
      manual.select();
      feedback.textContent = 'Selecciona y copia este enlace.';
    }
  });
})();
