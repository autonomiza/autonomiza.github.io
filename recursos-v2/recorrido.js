(() => {
  const list = document.querySelector('#recorrido .service-phases');
  if (!list || !('ResizeObserver' in window)) return;
  const steps = Array.from(list.children);
  if (steps.length < 2) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let stops, length, focus, active = -1, frame = 0, pos = 0, target = 0, last = 0;
  function paint(now) {
    frame = 0;
    const dt = last ? Math.min(64,now - last) : 16;
    last = now;
    pos += (target - pos) * (1 - Math.exp(-dt / 85));
    if (Math.abs(target - pos) < .4 || reduce.matches) pos = target;
    list.style.setProperty('--travel',pos.toFixed(2)+'px');
    let index = 0;
    while (index+1 < stops.length && pos >= stops[index+1]-15) index++;
    if (index !== active) {
      active = index;
      steps.forEach((step,i) => {
        step.classList.toggle('is-current',i===active);
        step.classList.toggle('is-past',i<active);
      });
    }
    if (pos !== target) frame = requestAnimationFrame(paint);
    else last = 0;
  }
  function update() {
    const top = list.getBoundingClientRect().top;
    const y = focus - top;
    target = reduce.matches ? length : Math.min(length,Math.max(0,y));
    if (!frame && (target !== pos || active < 0)) frame = requestAnimationFrame(paint);
  }
  function measure() {
    const section = list.closest('#recorrido');
    const start = list.getBoundingClientRect().top - section.getBoundingClientRect().top;
    const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
    const mid = steps[0].querySelector('h3').getBoundingClientRect().height / 2;
    stops = steps.map(step => step.offsetTop);
    // El enlace directo abre el recorrido a mitad del primer tramo.
    focus = Math.min(document.documentElement.clientHeight * .39 - mid, margin + start + stops[1] / 2);
    length = stops[stops.length-1];
    list.style.setProperty('--length',length+'px');
    list.classList.add('is-guided');
    update();
  }
  measure();
  const ro = new ResizeObserver(measure);
  ro.observe(list);
  ro.observe(document.body);
  window.addEventListener('resize',measure);
  window.addEventListener('pageshow',update);
  window.addEventListener('scroll',update,{passive:true});
  reduce.addEventListener('change',update);
})();
