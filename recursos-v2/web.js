'use strict';

// La revisión comparte dominio con la web pública. Solo la versión publicada carga el medidor.
const publicWebsite = ['https://autonomiza.es', 'https://www.autonomiza.es'].includes(location.origin);
const publicBundle = new URL(document.currentScript.src).pathname === '/recursos-v2/web.js';
if (publicWebsite && publicBundle && !/^\/revision(?:[-/]|$)/i.test(location.pathname) && !document.querySelector('script[data-website-id]')) {
 const tracker = document.createElement('script');
 tracker.defer = true;
 tracker.src = 'https://estadisticas.autonomiza.es/script.js';
 tracker.dataset.websiteId = 'd01ed44f-4e35-489d-9b4b-0dfe51b00805';
 tracker.dataset.domains = 'autonomiza.es,www.autonomiza.es';
 tracker.dataset.doNotTrack = 'true';
 tracker.dataset.excludeHash = 'true';
 document.head.append(tracker);
}

const form=document.querySelector('#contact-form');
if(form){
 const opened=Date.now(); let sending=false;
 // Mostramos los errores solo bajo los campos de la pestaña activa.
 const fields = Array.from(form.querySelectorAll('[required]'));
 const feedback = new Map();
 const prompts = {
  tarea:'Cuéntanos qué te gustaría resolver.', sitio:'Escribe la dirección de tu web.',
  mejora:'Cuéntanos qué quieres conectar.', nombre:'Escribe tu nombre.',
  correo:'Escribe tu correo de respuesta.', negocio:'Elige el tipo de negocio.',
  acepta:'Acepta la política de privacidad para enviar tu consulta.'
 };
 function review(field) {
  if (!field.willValidate) return;
  const validity = field.validity;
  let message = '';
  if (validity.customError) message = field.validationMessage;
  else if (validity.valueMissing) message = prompts[field.name];
  else if (validity.typeMismatch) message = 'Revisa el correo. Por ejemplo, nombre@empresa.es.';
  else if (field.minLength > 0 && field.value.trim().length < field.minLength)
   message = 'Escribe al menos ' + field.minLength + ' caracteres.';
  else if (!validity.valid) message = 'Revisa este campo.';
  let hint = feedback.get(field);
  if (!hint && message) {
   hint = document.createElement('span');
   hint.className = 'az-hint';
   hint.id = 'aviso-' + field.name;
   hint.setAttribute('aria-hidden','true');
   if (field.type === 'checkbox') field.closest('label').after(hint);
   else field.after(hint);
   feedback.set(field,hint);
  }
  if (hint && hint.textContent !== message) hint.textContent = message;
  if (message) {
   field.setAttribute('aria-invalid','true');
   field.setAttribute('aria-describedby',hint.id);
   delete field.dataset.field;
  } else {
   field.removeAttribute('aria-invalid');
   field.removeAttribute('aria-describedby');
   field.dataset.field = 'valid';
  }
  return Boolean(message);
 }
 for (const field of fields) {
  field.addEventListener('blur',()=>review(field));
 }
 function refresh(event) {
  const field = event.target;
  if (fields.includes(field) && (field.hasAttribute('aria-invalid') || field.dataset.field || event.type === 'change')) review(field);
  if (field.name === 'origen' || field.name === 'sitio') {
   const other = form.elements.mejora;
   if (other.hasAttribute('aria-invalid') || other.dataset.field) review(other);
  }
  if (!sending && notice.dataset.state) { notice.textContent='';delete notice.dataset.state; }
 }
 form.addEventListener('input',refresh);
 form.addEventListener('change',refresh);
 form.addEventListener('reset',()=>{
  for (const field of fields) {
   field.removeAttribute('aria-invalid');
   field.removeAttribute('aria-describedby');
   delete field.dataset.field;
   if (feedback.has(field)) feedback.get(field).textContent='';
  }
 });
 const notice = form.querySelector('p[role=status]');
 function notifyContact(state,text) {
  notice.dataset.state=state;
  notice.textContent=text;
 }
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  if (sending) return;
  const invalid = fields.filter(review);
  if (invalid.length) {
   invalid[0].focus();
   return;
  }
  const data=new FormData(form), button=form.querySelector('button[type=submit]');
  const elapsed=Date.now()-opened;if(elapsed<2500){notifyContact('error','Espera un momento antes de enviar.');return;}
  const body={nombre:data.get('nombre').trim(),correo:data.get('correo').trim(),negocio:data.get('negocio'),canal:'correo',tarea:data.get('tarea').trim()+(data.get('origen')?'\nCómo nos has conocido: '+data.get('origen'):''),acepta:true,pagina:location.origin+location.pathname,empresa_web:data.get('empresa_web')||'',t:elapsed};
  if(body.nombre.length<2||data.get('tarea').trim().length<3){notifyContact('error','Revisa el nombre y la consulta.');return;}
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
  sending=true;button.disabled=true;notifyContact('sending','Enviando…');
  try{const response=await fetch('https://n8n.autonomiza.es/webhook/contacto-web-5r5ypdyed6rx',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal});
   if(!response.ok)throw Error('delivery');const result=await response.json();if(result.ok!==true||typeof result.mensaje!=='string'||!result.mensaje.trim())throw Error('confirmation');
   notifyContact('sent','Consulta recibida. Iván te responderá por correo en menos de 24 horas laborables.');form.reset();
  }catch{notifyContact('error','No hemos podido confirmar el envío. Conservamos el texto aquí. Puedes escribir a hola@autonomiza.es o usar WhatsApp.');}
  finally{clearTimeout(timeout);button.disabled=false;sending=false;}
 });
 form.querySelector('button[type="submit"]').disabled=false;
}
for(const v of document.querySelectorAll('.clip')){
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),hover=matchMedia('(hover: hover) and (pointer: fine)');let seen=false;
 function reset(){v.pause();v.removeAttribute('src');v.load();}
 function play(){if(motion.matches)return;if(!v.hasAttribute('src'))v.src=v.dataset.src;v.muted=true;v.currentTime=0;v.play().catch(reset);}
 v.addEventListener('ended',reset);v.addEventListener('mouseenter',()=>{if(seen&&hover.matches&&v.paused)play()});
 const obs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){seen=true;play();obs.disconnect();}},{threshold:.35});obs.observe(v);
 motion.addEventListener('change',()=>{if(motion.matches)reset()});
}
const serviceMenu = document.querySelector('.service-menu');
if (serviceMenu) {
 document.addEventListener('click', event => {
  if (!serviceMenu.contains(event.target)) serviceMenu.open = false;
 });
 serviceMenu.addEventListener('keydown', event => {
  if (event.key === 'Escape' && serviceMenu.open) {
   event.stopPropagation();
   serviceMenu.open = false;
   serviceMenu.querySelector('summary').focus();
  }
 });
}

const menuToggle = document.querySelector('.menu-toggle');
if (menuToggle) {
 const navigation = document.getElementById(menuToggle.getAttribute('aria-controls'));
 const compact = matchMedia('(max-width: 930px)');
 function closeNavigation() {
  menuToggle.setAttribute('aria-expanded', 'false');
  if (serviceMenu) serviceMenu.open = false;
 }
 menuToggle.hidden = false;
 menuToggle.addEventListener('click', () => {
  menuToggle.classList.add('nav-used');
  if (menuToggle.getAttribute('aria-expanded') === 'true') closeNavigation();
  else menuToggle.setAttribute('aria-expanded', 'true');
 });
 document.addEventListener('click', event => {
  if (compact.matches && !navigation.contains(event.target) && !menuToggle.contains(event.target)) closeNavigation();
 });
 document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && compact.matches && menuToggle.getAttribute('aria-expanded') === 'true') {
   closeNavigation();
   menuToggle.focus();
  }
 });
 compact.addEventListener('change', closeNavigation);
}

(() => {
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const doc = document.documentElement;
 const wire = opener => {
  const id = opener.getAttribute('aria-controls') || 'demo-completa';
  const dialog = document.getElementById(id);
  if (!dialog || typeof dialog.showModal !== 'function' || dialog.classList.contains('av-player')) return;
  const intro = id === 'intro-player';
  const video = dialog.querySelector('video');
  if (intro && !video.hasAttribute('data-film')) return;
  const close = dialog.querySelector('button');
  const panel = document.createElement('div');
  const screen = document.createElement('div');
  const veil = document.createElement('div');
  panel.className = 'av-box';
  screen.className = 'av-screen';
  veil.className = 'av-veil';
  veil.setAttribute('aria-hidden','true');
  opener.setAttribute('aria-haspopup','dialog');
  opener.setAttribute('aria-controls',id);
  opener.classList.add('av-launch');
  dialog.classList.add('av-player');
  close.classList.add('av-x');
  close.autofocus = true;
  close.innerHTML = (intro ? '<span>Cerrar</span>' : '') + '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  screen.append(video);
  panel.append(close,screen);
  dialog.append(veil,panel);
  const captions = video.querySelector('track[kind="captions"]');
  if (captions) {
   const opening = document.createElement('span');
   opening.className = 'av-opening';
   opening.setAttribute('aria-hidden','true');
   panel.append(opening);
   const syncOpening = () => {
    const track = captions.track;
    const cue = track.mode === 'showing' && track.activeCues?.[0];
    const text = cue && cue.startTime === 0 ? cue.text : '';
    opening.textContent = text;
    video.classList.toggle('av-opening-active', Boolean(text));
   };
   captions.track.addEventListener('cuechange',syncOpening);
   captions.addEventListener('load',syncOpening);
   video.textTracks.addEventListener('change',syncOpening);
   syncOpening();
  }
  let closing = false, running = [], generation = 0, guard = 0;
  function clearMotion() {
   running.forEach(a => a.cancel());
   running = [];
  }
  function finish() {
   if (!dialog.open) return;
   clearTimeout(guard);
   dialog.close();
   clearMotion();
   doc.classList.remove('av-locked');
   doc.style.removeProperty('--av-scrollbar');
   video.pause();
   if (intro) {
    video.removeAttribute('src');
    video.load();
   } else if (video.readyState) video.currentTime = 0;
   opener.focus({preventScroll:true});
   closing = false;
  }
  function transition(out) {
   const ticket = ++generation;
   if (reduced.matches || typeof screen.animate !== 'function' || document.hidden || (out && running.length && !running[0].currentTime)) {
    clearMotion();
    if (out) finish();
    return;
   }
   const from = opener.getBoundingClientRect();
   const to = panel.getBoundingClientRect();
   const dx = from.left + from.width/2 - to.left - to.width/2;
   const dy = from.top + from.height/2 - to.top - to.height/2;
   const scale = Math.max(.02,from.width/to.width);
   const shift = 'translate3d('+dx+'px,'+dy+'px,0) scale('+scale+')';
   const trim = Math.max(0, (1 - from.height/(to.height*scale))*50);
   const initial = {transform:shift,clipPath:'inset('+trim+'% 0 round '+((intro?32:12)/scale)+'px)',opacity:intro ? .24 : .88};
   const end = {transform:'translate3d(0,0,0) scale(1)',clipPath:'inset(-100px -100px round 0px)',opacity:1};
   const ms = out?320:350;
   const ease = out?'cubic-bezier(.43,0,.26,1)':'cubic-bezier(.2,.8,.24,1)';
   const fade = {duration:ms,fill:'both',easing:out?'ease-in':'ease-out'};
   if (out && running.length && running[0].playState==='running' && running[0].currentTime > 0) {
    running.forEach(a => a.reverse());
   } else {
    clearMotion();
    const screenMotion = screen.animate(out ? [end,initial] : [initial,end],{duration:ms,fill:'both',easing:ease});
    const shadeMotion = veil.animate({opacity:out?[1,0]:[0,1]},fade);
    const buttonMotion = close.animate(out ? [{opacity:1},{opacity:0,offset:.34},{opacity:0}] : [{opacity:0},{opacity:0,offset:.55},{opacity:1}],fade);
    running = [screenMotion,shadeMotion,buttonMotion];
   }
   running[0].finished.then(() => {
    if (generation!==ticket) return;
    if (out) finish(); else clearMotion();
   },()=>{});
  }
  function dismiss() {
   if (!dialog.open || closing) return;
   closing=true;
   video.pause();
   guard = setTimeout(finish,520);
   transition(true);
  }
  opener.addEventListener('click', event => {
   if (opener.tagName==='A' && (event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)) return;
   event.preventDefault();
   if (dialog.open) return;
   const gutter = Math.max(0, window.innerWidth-doc.clientWidth);
   dialog.showModal();
   doc.style.setProperty('--av-scrollbar',gutter+'px');
   doc.classList.add('av-locked');
   if (intro) {
    video.muted=false;
    video.src=video.dataset.film;
   }
   video.play().catch(() => {
    if (dialog.open && !closing && video.paused) video.focus({preventScroll:true});
   });
   transition(false);
  });
  close.addEventListener('click',dismiss);
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  dialog.addEventListener('click',e=>{if(e.target===veil || e.target===dialog) dismiss()});
  window.addEventListener('pagehide',()=>{if(dialog.open) finish()});
 };
 document.querySelectorAll('.demo-thumb,.intro-film').forEach(wire);
})();

// El contenido está visible incluso si falla la animación o se llega desde un enlace directo.
(() => {
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 if (motion.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
 const pending = new Set();
 const active = new Set();
 function reveal(el, photo) {
  if (motion.matches || el.matches(':focus-within,:target') || el.querySelector(':target')) return;
  const effect = el.animate(photo ?
   [{opacity:.62,transform:'translateY(4px)'},{opacity:1,transform:'none'}] :
   [{opacity:.68,transform:'translateY(9px)'},{opacity:1,transform:'none'}],
   {duration:photo ? 480 : 350,easing:'cubic-bezier(.2,.7,.25,1)'});
  active.add(effect);
  effect.onfinish = effect.oncancel = () => active.delete(effect);
 }
 const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
   if (!entry.isIntersecting) continue;
   const el = entry.target;
   observer.unobserve(el);
   pending.delete(el);
   if (entry.boundingClientRect.top < 0 || motion.matches) continue;
   const photo = el.matches('img');
   if (!photo && entry.boundingClientRect.top < innerHeight * .42) continue;
   if (photo && !el.complete) el.addEventListener('load',()=>reveal(el,true),{once:true});
   else reveal(el,photo);
  }
  if (!pending.size) observer.disconnect();
 },{rootMargin:'0px 0px -3% 0px'});
 const targets = document.querySelectorAll([
  '.start-cases','.founder-copy','.founder-area','main .block.ruled:not(.founder):not(.start-cases)',
  '.service-page > .quote','.service-page > .service-section:not(#recorrido)',
  '.demo-index .demo-card','.method-page > .block:not(.ruled):not(:first-child)',
  '.founder-photo','.story-photo img','.contact-person .portrait'
 ].join(','));
 for (const el of targets) {pending.add(el);observer.observe(el)}
 motion.addEventListener('change',()=>{
  if (!motion.matches) return;
  observer.disconnect();
  pending.clear();
  active.forEach(effect=>effect.cancel());
 });
})();

// Conserva el comportamiento nativo de details en navegadores sin interpolación de altura.
(() => {
 if (CSS.supports('interpolate-size:allow-keywords') && CSS.supports('selector(details::details-content)')) return;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 if (!Element.prototype.animate) return;
 for (const box of document.querySelectorAll('.faq details')) {
  const title = box.querySelector('summary');
  let anim = null, opening = false;
  title.addEventListener('click',event=>{
   if (reduced.matches || event.defaultPrevented) return;
   event.preventDefault();
   const start = box.getBoundingClientRect().height;
   opening = anim ? !opening : !box.open;
   if (anim) anim.cancel();
   box.open = true;
   const end = opening ? box.offsetHeight : title.offsetHeight + box.offsetHeight - box.clientHeight;
   anim = box.animate([{height:start+'px',overflow:'hidden'},{height:end+'px',overflow:'hidden'}],{duration:220,easing:'ease-out'});
   anim.onfinish = () => { box.open = opening;anim = null; };
  });
 }
})();
