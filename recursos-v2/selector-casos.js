(() => {
  const section = document.querySelector('.start-cases');
  if (!section) return;
  const cards = [...section.querySelectorAll('li')];
  const wide = window.matchMedia('(min-width: 900px)');
  const buttons = [];
  const panels = [];
  function select(index) {
    cards.forEach((card, i) => {
      const open = i === index;
      buttons[i].setAttribute('aria-expanded', String(open));
      panels[i].hidden = !open;
      card.classList.toggle('is-selected', open);
      buttons[i].querySelector('.case-arrow').textContent = open ? '−' : '+';
    });
  }
  cards.forEach((card, index) => {
    const link = card.querySelector('a');
    const panel = card.querySelector('template').content.firstElementChild.cloneNode(true);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'case-choice';
    button.append(...link.childNodes);
    button.id = panel.id + '-selector';
    button.setAttribute('aria-controls', panel.id);
    panel.setAttribute('aria-labelledby', button.id);
    link.replaceWith(button);
    card.append(panel);
    buttons.push(button);
    panels.push(panel);
    button.addEventListener('click', () => {
      const collapse = !wide.matches && button.getAttribute('aria-expanded') === 'true';
      select(collapse ? -1 : index);
      if (!wide.matches && button.getBoundingClientRect().bottom < 0) button.scrollIntoView({block:'start'});
    });
  });
  section.classList.add('case-picker');
  // El mismo estado controla la tarjeta abierta, el signo y aria-expanded.
  const prior = history.state?.autonomizaRegreso1;
  const restored = panels.findIndex(panel => panel.id === prior?.id);
  select(restored >= 0 ? restored : wide.matches ? 2 : -1);
  wide.addEventListener('change', () => {
    if (wide.matches && panels.every(panel => panel.hidden)) select(2);
  });
})();
