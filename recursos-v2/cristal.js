/*
 * La textura de cristal es la ilustración original. La luz, la cara posterior
 * de la letra y los reflejos se proyectan sobre ella en sus propias coordenadas.
 */
(() => {
  'use strict';
  const faq = document.querySelector('.faq-portada');
  const reduced = matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active)');
  if (!faq || !window.Path2D || !window.IntersectionObserver) return;

  const play = document.createElement('button');
  play.type = 'button';
  play.className = 'az-cristal';
  play.id = 'simbolo-autonomiza';
  play.setAttribute('aria-label','Repetir la animación del símbolo de Autonomiza');
  const surface = document.createElement('canvas');
  surface.setAttribute('aria-hidden','true');
  const ctx = surface.getContext('2d');
  if (!ctx) return;
  play.append(surface);
  faq.append(play);
  faq.classList.add('con-cristal');

  // Líneas centrales del cable turquesa y los tres filamentos de salida.
  // El pulso viaja a velocidad constante por la longitud de cada curva.
  function wire(d) {
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d', d);
    return {path, shape:new Path2D(d), length:path.getTotalLength()};
  }
  const input = wire('M9 320 C97 337 111 200 196 211 C247 214 252 260 226 290 C197 321 145 320 146 355 C149 383 190 383 220 361 C264 324 279 354 317 363 Q333 366 353 365');
  const output = [
    wire('M413 373 C448 368 492 337 549 353 C584 361 591 371 642 358 C699 343 749 344 811 346'),
    wire('M414 383 C453 376 497 345 550 364 C590 377 597 386 645 373 C708 357 751 359 811 360'),
    wire('M414 395 C454 384 498 357 549 377 C592 392 602 399 650 387 C702 375 754 372 811 375')
  ];
  const glass = new Path2D('M483 183 C519 166 564 158 600 163 C664 168 693 209 693 274 L693 402 Q693 429 669 429 L619 429 L619 392 C597 421 575 433 538 433 C489 433 456 407 456 361 C456 309 484 277 549 269 L620 260 Q618 214 570 214 Q524 215 483 242 Z M620 302 L565 310 C538 314 527 331 527 352 C527 374 541 388 563 388 C597 388 620 361 620 320 Z');
  const disk = new Path2D();
  disk.ellipse(369,386,46.6,49.3,0,0,Math.PI*2);
  const clamp = n => Math.min(1,Math.max(0,n));
  const ease = n => {const t = clamp(n); return t*t*(3-2*t)};
  const band = (t,a,b,c,d) => ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)));
  const gauss = (t,ctr,spread) => Math.exp(-(((t-ctr)/spread)**2));
  function gradient(grad,stops) {
    for (const [pos,c] of stops) grad.addColorStop(pos,c);
    return grad;
  }
  function gleam(x,y,r,alpha,shade) {
    if (alpha < .003) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = gradient(ctx.createRadialGradient(x,y,0,x,y,r),
      [[0,'#ffffff'],[.16,shade],[.5,'#28edc950'],[1,'#23e5c400']]);
    ctx.fillRect(x-r,y-r,2*r,2*r);
    ctx.restore();
  }

  function pulse(w, progress, power, tail) {
    if (progress <= 0 || progress >= 1.18) return;
    const distance = w.length * Math.min(progress,1);
    const p = w.path.getPointAtLength(distance);
    const dim = band(progress,0,.065,.95,1.18);
    ctx.save();
    ctx.globalAlpha = power*dim;
    ctx.lineCap = 'round';
    for (const [width, length, color] of [[11,1,'#2bf7dc36'],[5,.86,'#10cbb9c9'],[2.2,.52,'#efffff']]) {
      const dash = tail*length;
      ctx.setLineDash([dash,w.length+dash]);
      ctx.lineDashOffset = dash-distance;
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(w.shape);
    }
    gleam(p.x,p.y,19,.9,'#73ffe9');
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(p.x,p.y,3.8,0,2*Math.PI); ctx.fill();
    ctx.restore();
  }

  // Esfera orientada hacia el observador. El medio vector entre la luz
  // y el ojo da el punto del reflejo especular sobre su superficie.
  function sphere(dx,dy,energy,level) {
    const len=Math.hypot(dx,dy,1);
    const r=46.5/Math.sqrt(2*len*(len+1));
    const x=369+dx*r, y=386+dy*r;
    ctx.save();
    ctx.clip(disk);
    ctx.globalAlpha=level;
    ctx.fillStyle=gradient(ctx.createRadialGradient(x,y,0,369,386,50),
      [[0,'#f3ffffbb'],[.29,'#80ffe635'],[.76,'#00a39216'],[1,'#0054548e']]);
    ctx.fillRect(318,334,102,104);
    ctx.strokeStyle='#c8fff1be'; ctx.lineWidth=2; ctx.stroke(disk);
    gleam(x,y,16,.7,'#ebfffd');
    ctx.restore();
    // Dispersión de la luz dentro de la esfera y salida por cada conector.
    gleam(372,382,70,.7*energy,'#55f9de');
    for (let i=0;i<3;i++) gleam(353,365+i*18.6,12,.87*energy,'#50ffe4');
  }

  function crystal(yaw,pitch,shine,level,light) {
    if(level<.002) return;
    ctx.save();
    ctx.globalAlpha=level;
    // Se proyecta el grosor del cristal en perspectiva, dejando fija la cara
    // de la marca. Las aristas y el hueco interior comparten la misma profundidad.
    function layer(depth) {
      const scale=1040/(1040+depth);
      ctx.translate(575+depth*yaw,298+depth*pitch);
      ctx.scale(scale,scale);
      ctx.translate(-575,-298);
    }
    ctx.save();
    layer(21);
    ctx.fillStyle='#78dac233'; ctx.fill(glass,'evenodd');
    ctx.lineWidth=2; ctx.strokeStyle='#2aa3947d'; ctx.stroke(glass);
    ctx.restore();
    for(let i=1;i<=8;i++) {
      ctx.save(); layer(i*2.45);
      ctx.lineWidth=2.9;
      ctx.strokeStyle=i===7?'#dafffb90':'#32ac9d20';
      ctx.stroke(glass);
      ctx.restore();
    }
    ctx.save();
    ctx.clip(glass,'evenodd');
    const x=shine;
    ctx.fillStyle=gradient(ctx.createLinearGradient(x-105,240,x+98,315),[
      [0,'#d7fff900'],[.16,'#a1f7e52e'],[.33,'#faffff8d'],[.385,'#ffffffeb'],
      [.414,'#ffffff20'],[.44,'#ffffff05'],[.49,'#ffffff98'],[.69,'#34d4c345'],[1,'#9bfff000']
    ]);
    ctx.fillRect(450,155,255,286);
    // El destello se refracta en el cristal al cruzar el cable.
    gleam(521,352,118,.69*light,'#87ffe8');
    gleam(662,363,96,.58*light,'#c7fff7');
    ctx.lineWidth=11;
    ctx.strokeStyle='#32b19c48'; ctx.stroke(glass);
    ctx.lineWidth=5;
    ctx.strokeStyle='#edfffbce';ctx.stroke(glass);
    ctx.restore();
    ctx.strokeStyle='#1596899c'; ctx.lineWidth=1.2; ctx.stroke(glass);
    ctx.restore();
  }

  let raf=0, start=null, inside=false, seen=false, over=false, last=0;
  let x=0, y=0, fade=0, tx=0, ty=0;
  function paint() {
    const now=performance.now();
    raf=0;
    if (!inside || reduced.matches || document.hidden) return;
    const dt=Math.max(.001,Math.min(.064,(now-last)/1000));
    last=now;
    const t=start===null ? 10 : (now-start)/1000;
    if (t>3.85) start=null;
    const k=1-Math.exp(-dt*12);
    x+=(tx-x)*k; y+=(ty-y)*k; fade+=(Number(over)-fade)*k;
    const px=surface.width/820;
    ctx.setTransform(px,0,0,surface.height/298,0,-152*surface.height/298);
    ctx.clearRect(0,151,821,301);
    if(start===null && !over && fade<.003) return;
    const a=band(t,0,.52,3.05,3.84);
    const charge=gauss(t,1.64,.38);
    const transmit=gauss(t,2.52,.46);
    const strength=Math.max(a,fade*.9);
    const side= Math.sin((t*.59-.3)*Math.PI)*a;
    const dx=x*fade, dy=y*fade;
    const wave=ease((t-1.68)/1.77);
    const shine = start===null ? 567+dx*200 : 307+535*wave+dx*32;
    crystal(.42*side+.19+dx*.5,-.13+dy*.39-.12*a,shine,strength,transmit);
    pulse(input,(t-.09)/1.48,1,71);
    sphere(-.5+.96*side+dx*1.65,-.95+.34*side+dy*1.25,charge,strength);
    output.forEach((w,i) => pulse(w,(t-1.74-i*.115)/1.26,i===0?1:.66,63));
    if(start!==null || Math.abs(fade-Number(over))>.002 ||
       Math.abs(tx-x)+Math.abs(ty-y)>.002) request();
  }
  function request(){
    if(!raf && inside && !reduced.matches && !document.hidden) raf=requestAnimationFrame(paint);
  }
  function fit() {
    const ratio=Math.max(1, Math.min(1.75, (play.clientWidth||410)*(devicePixelRatio||1)/820));
    surface.width=Math.round(820*ratio); surface.height=Math.round(298*ratio);
  }
  function stop(){
    cancelAnimationFrame(raf);raf=0; start=null; over=false; fade=0;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,surface.width,surface.height);
  }
  function run(){
    if(!inside || reduced.matches || document.hidden) return;
    seen=true; start=performance.now(); request();
  }
  const observer = new IntersectionObserver(([entry])=>{
    inside=entry.isIntersecting;
    if(!inside) stop();
    else if(!seen && entry.intersectionRatio>=.38) run();
  },{threshold:[0,.38]});
  observer.observe(play);
  play.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||reduced.matches) return;
    const box=play.getBoundingClientRect();
    tx=2*clamp((e.clientX-box.left)/box.width)-1;
    ty=2*clamp((e.clientY-box.top)/box.height)-1;
    over=true; request();
  });
  const leave=()=>{ over=false; tx=ty=0; request(); };
  play.addEventListener('pointerleave',leave);
  play.addEventListener('pointercancel',leave);
  play.addEventListener('click',()=>{
    // Un toque puede llegar antes del primer aviso de visibilidad.
    inside=true; run();
  });
  if(window.ResizeObserver) new ResizeObserver(()=>{fit();request()}).observe(play);
  reduced.addEventListener('change',()=>{stop();seen=false;fit()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop(); else if(!seen) run()});
  fit();
})();
