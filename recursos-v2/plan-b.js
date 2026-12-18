(() => {
  const panel = document.getElementById('plan-b');
  if (!panel || !('ResizeObserver' in window) || !('IntersectionObserver' in window)) return;
  const normal = panel.querySelector('#pb-normal');
  const incident = panel.querySelector('#pb-incidencia');
  const track = panel.querySelector('.pb-switch');
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)');
  let visible = false, manual = !normal.checked, played = false;
  let startTimer, returnTimer;

  // El indicador sigue la anchura real de cada opción, también con zoom.
  function position() {
    const label = (normal.checked ? normal : incident).labels[0];
    track.style.setProperty('--pb-width', label.offsetWidth + 'px');
    track.style.setProperty('--pb-left', label.offsetLeft + 'px');
  }
  function select(input) {
    input.checked = true;
    position();
  }
  function cancel() {
    clearTimeout(startTimer);
    clearTimeout(returnTimer);
  }
  // Al tocar el panel o navegar con el teclado manda siempre el visitante.
  function takeControl() {
    manual = true;
    cancel();
  }
  panel.addEventListener('focusin', takeControl);
  panel.addEventListener('click', takeControl, true);
  track.addEventListener('pointerdown', takeControl);
  panel.addEventListener('change', () => { takeControl(); position(); });

  function preview() {
    if (manual || played) return;
    cancel();
    if (!motion.matches || !visible || document.hidden) {
      if (incident.checked) select(normal);
      return;
    }
    startTimer = setTimeout(() => {
      select(incident);
      returnTimer = setTimeout(() => {
        select(normal);
        played = true;
      }, 8150);
    }, 1350);
  }
  function configure() {
    position();
    panel.toggleAttribute('data-pb-motion', motion.matches);
    preview();
  }
  const sizes = new ResizeObserver(position);
  for (const label of track.querySelectorAll('label')) sizes.observe(label);
  const observer = new IntersectionObserver(([entry]) => {
    const wasVisible = visible;
    visible = entry.intersectionRatio >= (wasVisible ? .12 : .55);
    if (wasVisible !== visible) preview();
  }, {threshold:[.12,.55]});
  observer.observe(panel);
  document.addEventListener('visibilitychange', preview);
  motion.addEventListener('change', configure);
  configure();
})();
