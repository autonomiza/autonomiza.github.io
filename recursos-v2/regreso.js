/*
 * La selección pertenece a una entrada del historial. El relevo entre dos
 * páginas de la misma pestaña permite volver también desde Inicio o el logo.
 * Nunca se interceptan los enlaces ni se añaden entradas al historial.
 */
(() => {
  'use strict';
  const key = 'autonomizaRegreso1';
  const home = !!document.querySelector('.home .hero');
  const route = path => path.replace(/\/(?:index\.html)?$/, '') || '/';
  const entry = performance.getEntriesByType('navigation')[0];
  const cards = [...document.querySelectorAll('.home .panel > a')];
  let pending = null;

  function writeEntry(value) {
    try {
      history.replaceState({...history.state, [key]:value}, '');
      // Chrome puede restaurar una posición anterior después de pageshow.
      // Solo esta entrada de la portada tiene una posición propia.
      if (home && value && 'scrollRestoration' in history) history.scrollRestoration = 'manual';
    } catch { /* En un navegador restringido se mantiene el historial nativo. */ }
  }

  function receive() {
    try {
      const relay = JSON.parse(sessionStorage.getItem(key));
      if (!relay) return;
      sessionStorage.removeItem(key);
      if ((entry && entry.type !== 'navigate') || Date.now() - relay.time > 30000 ||
          relay.to !== route(location.pathname) || (home && (location.hash || location.search))) return;
      return relay.view;
    } catch { /* El botón Atrás sigue funcionando sin almacenamiento. */ }
  }

  const fromLink = receive();
  if (fromLink) writeEntry(fromLink);
  if (home) pending = fromLink || history.state?.[key];

  const openCase = () => document.querySelector('.case-picker .case-result:not([hidden])');
  function snapshot(link, keyboard) {
    const current = openCase();
    const item = link?.closest('.case-result');
    const card = cards.indexOf(link);
    const origin = item ? 'case' : card >= 0 ? 'panel' : '';
    const button = item && document.getElementById(item.getAttribute('aria-labelledby'));
    const target = button || link;
    return {
      y: Math.max(0, Math.round(scrollY)), width:innerWidth, height:innerHeight,
      id: current?.id || '', card, origin, keyboard,
      top: origin ? Math.round(target.getBoundingClientRect().top) : 0
    };
  }

  document.addEventListener('click', event => {
    const a = event.target.closest('a[href]');
    if (!a || event.defaultPrevented || event.button || event.altKey || event.shiftKey ||
        event.ctrlKey || event.metaKey || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    if (!/^https?:$/.test(a.protocol) || (a.origin === location.origin && route(a.pathname) === route(location.pathname))) return;
    const view = home ? snapshot(a, event.detail === 0) : history.state?.[key];
    if (home) writeEntry(view);
    if (!view?.origin || a.origin !== location.origin) return;
    try {
      sessionStorage.setItem(key, JSON.stringify({view, to:route(a.pathname), time:Date.now()}));
    } catch { /* Solo es necesario para Inicio, no para Atrás. */ }
  });

  if (!home) return;
  if (pending && 'scrollRestoration' in history) history.scrollRestoration = 'manual';

  // Guardar también si se usa el navegador, sin pulsar un enlace de la portada.
  addEventListener('pagehide', () => {
    const last = history.state?.[key];
    if (last && last.id === (openCase()?.id || '') && Math.abs(last.y - scrollY) < 2) return;
    writeEntry(snapshot(null, false));
  });

  // Volver a una demo muestra directamente su ejemplo resuelto. La próxima
  // elección del visitante vuelve a reproducir la secuencia completa.
  document.addEventListener('click', event => {
    if (event.target.closest('.case-choice')) {
      document.querySelector('.case-result.az-resuelta')?.classList.remove('az-resuelta');
    }
  }, true);

  function place(view, mark) {
    if (!view || !Number.isFinite(view.y)) return;
    const result = view.id && document.getElementById(view.id);
    const choice = result && document.getElementById(result.getAttribute('aria-labelledby'));
    const anchor = view.origin === 'case' ? choice : cards[view.card];
    const action = view.origin === 'case' && result ? result.querySelector('a') : anchor;
    if (view.origin === 'case' && result) result.classList.add('az-resuelta');
    let y = view.y;
    // Si cambió la orientación, encuadrar la misma tarjeta en el nuevo diseño.
    if (anchor && (view.width !== innerWidth || Math.abs(view.height - innerHeight) > 125)) {
      const rect = anchor.getBoundingClientRect();
      const available = Math.max(16, innerHeight - rect.height - 18);
      const top = view.width !== innerWidth ? 24 : Math.max(16, Math.min(view.top, available));
      y = Math.max(0, Math.round(scrollY + rect.top - top));
    }
    if (Math.abs(scrollY - y) > 1) window.scrollTo({top:y, behavior:'instant'});
    if (!mark) return;
    if (view.keyboard && action) {
      const box = action.getBoundingClientRect();
      (box.top >= 0 && box.bottom <= innerHeight ? action : anchor)?.focus({preventScroll:true});
    }
    if (anchor && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      anchor.classList.remove('az-regreso');
      void anchor.offsetWidth;
      anchor.classList.add('az-regreso');
      anchor.addEventListener('animationend', () => anchor.classList.remove('az-regreso'), {once:true});
    }
  }

  // Los paneles y la ilustración ya tienen sitio antes de la primera pintura.
  // Recuperar sin esperar al siguiente fotograma, incluso en pestañas ocultas.
  if (pending) document.addEventListener('DOMContentLoaded', () => place(pending, false), {once:true});
  addEventListener('pageshow', event => {
    const view = event.persisted ? history.state?.[key] : pending;
    pending = null;
    if (view) place(view, true);
  });
})();
