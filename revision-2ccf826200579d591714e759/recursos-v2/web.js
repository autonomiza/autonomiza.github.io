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
 form.addEventListener('submit',async e=>{
  e.preventDefault(); if(sending||!form.reportValidity())return;
  const data=new FormData(form), status=form.querySelector('[role=status]'),button=form.querySelector('button');
  const elapsed=Date.now()-opened;if(elapsed<2500){status.textContent='Espera un momento antes de enviar.';return;}
  const body={nombre:data.get('nombre').trim(),correo:data.get('correo').trim(),negocio:data.get('negocio'),canal:'correo',tarea:data.get('tarea').trim()+(data.get('origen')?'\nCómo nos has conocido: '+data.get('origen'):''),acepta:true,pagina:location.origin+location.pathname,empresa_web:data.get('empresa_web')||'',t:elapsed};
  if(body.nombre.length<2||data.get('tarea').trim().length<3){status.textContent='Revisa el nombre y la consulta.';return;}
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
  sending=true;button.disabled=true;status.textContent='Enviando…';
  try{const response=await fetch('https://n8n.autonomiza.es/webhook/contacto-web-5r5ypdyed6rx',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal});
   if(!response.ok)throw Error('delivery');const result=await response.json();if(result.ok!==true||typeof result.mensaje!=='string'||!result.mensaje.trim())throw Error('confirmation');
   status.textContent='Consulta recibida. Iván te responderá por correo en menos de 24 horas laborables.';form.reset();
  }catch{status.textContent='No hemos podido confirmar el envío. Conservamos el texto aquí. Puedes escribir a hola@autonomiza.es o usar WhatsApp.';}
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

for (const opener of document.querySelectorAll('.demo-thumb')) {
 const dialogId = opener.getAttribute('aria-controls') || 'demo-completa';
 const demoDialog = document.getElementById(dialogId);
 if (!demoDialog || typeof demoDialog.showModal !== 'function') continue;
 const video = demoDialog.querySelector('video');
 opener.setAttribute('aria-haspopup', 'dialog');
 opener.setAttribute('aria-controls', demoDialog.id);
 opener.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  demoDialog.showModal();
  video.play().catch(() => video.focus());
 });
 demoDialog.querySelector('.demo-close').addEventListener('click', () => demoDialog.close());
 demoDialog.addEventListener('click', event => {
  if (event.target !== demoDialog) return;
  const rect = demoDialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) demoDialog.close();
 });
 demoDialog.addEventListener('close', () => {
  video.pause();
  video.currentTime = 0;
  opener.focus({preventScroll:true});
 });
}
