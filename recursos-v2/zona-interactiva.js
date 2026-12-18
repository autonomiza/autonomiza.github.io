(() => {
  const map = document.getElementById('mapa-cobertura');
  if (!map) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const buttons = new Map();
  let selected = '', active = '', observer;
  const clearIntro = () => {
    observer?.disconnect();
    map.classList.remove('espera','dibuja');
  };
  function light(id) {
    if (active === id) return;
    clearIntro();
    active = id;
    map.classList.toggle('con-ruta', Boolean(id));
    for (const part of map.querySelectorAll('[data-trayecto]')) {
      part.classList.toggle('activa', part.dataset.trayecto === id);
    }
  }
  function choose(id) {
    selected = id;
    for (const [key, button] of buttons) {
      if (key !== 'base') button.setAttribute('aria-pressed',String(key === selected));
    }
    light(selected);
  }
  function draw() {
    clearIntro();
    choose('');
    if (reduced.matches) return;
    // Permite volver a dibujar todas las rutas desde la base.
    void map.offsetWidth;
    map.classList.add('dibuja');
  }
  for (const place of map.querySelectorAll('[data-zona]')) {
    const id = place.dataset.zona;
    const base = id === 'base';
    const name = place.querySelector('text').textContent;
    const button = document.createElement('button');
    const [x,y,w,h] = place.dataset.area.split(' ').map(Number);
    button.type = 'button';
    button.className = 'az-punto';
    button.style.cssText = 'left:'+x/382*100+'%;top:'+y/284*100+'%;width:'+w/382*100+'%;height:'+h/284*100+'%';
    button.setAttribute('aria-label',base ? 'Miranda de Ebro. Mostrar todas las conexiones' : name+'. Resaltar la conexión desde Miranda de Ebro');
    if (!base) button.setAttribute('aria-pressed','false');
    button.addEventListener('pointerenter',event => {
      if (event.pointerType === 'mouse') light(base ? '' : id);
    });
    button.addEventListener('pointerleave',event => {
      if (event.pointerType === 'mouse') light(selected);
    });
    button.addEventListener('focus',() => {
      if (button.matches(':focus-visible')) light(base ? '' : id);
    });
    button.addEventListener('blur',() => light(selected));
    button.addEventListener('click',() => base ? draw() : choose(selected === id ? '' : id));
    buttons.set(id,button);
    map.append(button);
  }
  map.addEventListener('keydown',event => { if (event.key === 'Escape') choose(''); });
  map.addEventListener('click',event => { if (!event.target.closest('button')) choose(''); });
  reduced.addEventListener('change',clearIntro);
  if (!reduced.matches && 'IntersectionObserver' in window) {
    map.classList.add('espera');
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.intersectionRatio >= .45)) draw();
    },{threshold:.45});
    observer.observe(map);
  }
})();
