// Desde esta carpeta: node generar.cjs diseno-web.json
const fs=require('node:fs'),path=require('node:path');
const dir=path.dirname(__dirname), data=JSON.parse(fs.readFileSync(path.resolve(__dirname,process.argv[2]),'utf8'));
if(!/^[a-z0-9-]+$/.test(data.slug))throw Error('Ruta de servicio no válida');
const layout=fs.readFileSync(path.join(dir,'servicios/index.html'),'utf8'), base='/'+path.basename(dir)+'/', url=route=>base+route;
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const e=escape,list=items=>'<ul class="take">'+items.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>',button=(str,c='btn')=>'<a class="'+c+'" href="'+url('contacto/#contact-form')+'">'+e(str)+'</a>';
const wa=layout.match(/<a class="whatsapp"[\s\S]+?<\/a>/)[0];
const section=(heading,body,cls='')=>'<section class="service-section '+cls+'"><h2>'+e(heading)+'</h2><div>'+body+'</div></section>';
const close=fs.readFileSync(path.join(dir,'como-trabajo/index.html'),'utf8').match(/<h2>Cómo empezamos<\/h2>(<p>[\s\S]*?<\/p>)/)[1];
const d=data, f=d.price;
if (typeof d.description !== 'string' || !d.description.trim()) throw Error('Falta la descripción del servicio');
if (d.parent && d.parent !== 'mejorar') throw Error('Categoría de servicio no válida');
const route = ['servicios',d.parent,d.slug].filter(Boolean).join('/')+'/';
const parentCrumb = d.parent ? '<a href="'+url('servicios/'+d.parent+'/')+'">Mejora de procesos</a><span aria-hidden="true">›</span>' : '';
const crumb='<nav class="crumbs" aria-label="Ruta de navegación"><a href="'+base+'">Inicio</a><span aria-hidden="true">›</span><a href="'+url('servicios/')+'">Servicios</a><span aria-hidden="true">›</span>'+parentCrumb+'<span aria-current="page">'+e(d.name)+'</span></nav>';
function fullVideo(demo) {
 return '<video controls playsinline preload="'+(demo.preloadMetadata ? 'metadata' : 'none')+'" poster="'+e(demo.cover)+'"><source src="'+e(demo.video)+'" type="video/mp4">'+(demo.captions ? '<track kind="captions" srclang="es" label="Español" src="'+e(demo.captions)+'" default>' : '')+'</video>';
}
function demoMedia(demo,id) {
 const img='<img src="'+e(demo.cover)+'" width="1920" height="1080" alt="">';
 if (!demo.video || !demo.featuredDuration) {
  return {thumbnail:'<figure class="demo-sample">'+img+'<figcaption>Vídeo de la demo · próximamente</figcaption></figure>',dialog:''};
 }
 const label='Ver la demo de '+e(d.name)+', '+e(demo.featuredDuration);
 return {
  thumbnail:'<a class="demo-thumb" aria-haspopup="dialog" aria-controls="'+id+'" href="'+e(demo.video)+'" aria-label="'+label+'">'+img+
   '<span class="demo-thumb-label"><span aria-hidden="true">▶</span> Ver demo · '+e(demo.featuredDuration)+'</span></a>',
  dialog:'<dialog class="demo-viewer" id="'+id+'" aria-label="Demo de '+e(d.name)+'">'+
   '<button class="demo-close" type="button" aria-label="Cerrar vídeo" autofocus>×</button>'+fullVideo(demo)+'</dialog>'
 };
}
function introWithDemo(demo,lead) {
 if (!demo?.featuredDuration && !demo?.cardText) return lead;
 const media=demoMedia(demo,'demo-completa');
 return '<div class="demo-intro-row">'+lead+media.thumbnail+'</div>'+media.dialog;
}
const lead='<p class="lead">'+d.intro.map(e).join(' <br>')+'</p>';
const hero='<div class="service-intro">'+crumb+'<h1>'+e(d.name)+'</h1>'+introWithDemo(d.demo,lead)+'<div class="service-actions">'+button('Cuéntanos tu caso')+wa+'</div></div>';
const pricePrefix=f.fixed ? '' : '<small>Desde</small>';
const price=f.review ? '<section class="quote"><h2>Cómo empieza</h2><div><p><strong>Revisión inicial:</strong> '+e(f.review)+'</p><p><strong>Mantenimiento:</strong> '+e(f.maintenance)+'</p></div></section>' : '<section class="quote"><div class="price-side"><h2>'+e(f.lead)+'</h2><p class="amount">'+pricePrefix+'<strong>'+e(f.amount)+'</strong> <span>'+e(f.tax)+'</span></p></div><div><h3>Qué incluye</h3>'+list(f.features)+'</div><dl>'+f.terms.map(([label,txt])=>'<div><dt>'+e(label)+'</dt><dd>'+e(txt)+'</dd></div>').join('')+'</dl><p class="outside">'+e(f.outside)+'</p></section>';
const existing=d.existing && section(d.existing.title,'<p>'+e(d.existing.text)+'</p>'+(d.existing.offer ? '<p>'+e(d.existing.offer)+'</p>' : '')+(d.existing.cta ? button(d.existing.cta,'arrow') : ''));
const delivery=d.delivery && section(d.deliveryTitle || 'Qué te llevas al publicar',list(d.delivery));
const phases=d.phases && section(d.phasesTitle || 'Cómo trabajamos','<ol class="service-phases">'+d.phases.map(([h,t,result])=>'<li><h3>'+e(h)+'</h3><p>'+e(t)+'</p><p class="receive"><strong>Qué recibes</strong> '+e(result)+'</p></li>').join('')+'</ol>');
const fit=d.audience && section(d.audienceTitle || '¿Encaja con tu negocio?','<div class="fit">'+d.audience.map(([h,t])=>'<div><h3>'+e(h)+'</h3><p>'+e(t)+'</p></div>').join('')+'</div>');
function linkAttributes(href) {
 const destination = new URL(href, 'https://autonomiza.es');
 const external = /^https?:$/.test(destination.protocol) && !['autonomiza.es', 'www.autonomiza.es'].includes(destination.hostname);
 return 'href="'+e(href)+'"' + (external ? ' target="_blank" rel="noopener noreferrer"' : '');
}
const ex=d.example;const example=ex && section(d.exampleTitle || 'Un ejemplo real','<div class="real"><h3>'+e(ex.name)+'</h3><p>'+e(ex.text)+'</p><a class="arrow" '+linkAttributes(ex.url)+'>'+e(ex.link)+' ↗</a></div>');
const faq=d.faq && section('Preguntas frecuentes',d.faq.map(([q,a])=>'<details><summary>'+e(q)+'</summary><p>'+e(a)+'</p></details>').join(''),'faq');
const related=section('Otros servicios relacionados',d.related.map(([h,t,r])=>'<article class="related"><h3><a href="'+url(r)+'">'+e(h)+' →</a></h3>'+(t ? '<p>'+e(t)+'</p>' : '')+'</article>').join(''));
const last=section('Cómo empezamos',close+'<div class="service-actions">'+button('Cuéntanos tu caso')+wa+'</div>','service-close');
const variant = d.variant && section(d.variant.title, '<p>'+e(d.variant.text)+'</p>');
function renderDemo(demo) {
 if (!demo) return '';
 const resource = file => e(url('recursos-v2/'+file));
 const clip = !demo.clip ? '' : '<video class="clip" width="640" height="524" muted playsinline preload="none" data-src="'+resource(demo.clip)+'" poster="'+resource(demo.poster)+'" aria-label="Escena de '+e(d.name)+'"></video>';
 const steps = '<ol class="service-phases">'+demo.steps.map(([title,text])=>'<li><h3>'+e(title)+'</h3><p>'+e(text)+'</p></li>').join('')+'</ol>';
 const full = demo.featuredDuration || !demo.video ? '' : '<details class="full"><summary>Ver demo completa</summary>'+fullVideo(demo)+'</details>';
 const interactive = demo.interactive ? '<a class="arrow" '+linkAttributes(demo.interactive[1])+'>'+e(demo.interactive[0])+' →</a>' : '';
 return section(demo.headline,'<p>'+e(demo.intro)+'</p>'+clip)+section('La demo paso a paso',steps+full+interactive);
}
const processExamples=(d.processExamples || []).map(([title,...paragraphs])=>section(title,paragraphs.map(text=>'<p>'+e(text)+'</p>').join(''))).join('');
const mounted=d.mountedExamples && section('Ejemplos ya montados','<ul class="catalog-cases">'+d.mountedExamples.map(([name,route])=>'<li><a href="'+url(route)+'">'+e(name)+'</a></li>').join('')+'</ul>');
const main='<main id="contenido" class="wrap service-page">'+[hero,price,variant,existing,delivery,phases,processExamples,mounted,fit,example,renderDemo(d.demo),faq,related,last].filter(Boolean).join('')+'</main>';
const currentLink='<a href="'+url(route)+'">';
const pageLayout=layout.replace(/<div class="service-links">[\s\S]*?<\/div>/,menu=>menu.replace(currentLink,currentLink.slice(0,-1)+' aria-current="page">'));
const html=pageLayout.replace(/<meta name="description" content="[^"]*">/,()=>'<meta name="description" content="'+e(d.description)+'">').replace(/<main id="contenido">[\s\S]*?<\/main>/,()=>main).replace(/<title>.*?<\/title>/,'<title>'+e(d.name)+' para autónomos y pymes · Autonomiza</title>').replace('</head>','<link rel="stylesheet" href="'+url('recursos-v2/ficha-servicio.css')+'"></head>').replace(/aria-current="page">Servicios/,'class="current">Servicios');
const dest=path.join(dir,route);fs.mkdirSync(dest,{recursive:true});const output=d.demo?.cardText ? html.replace('recursos-v2/ficha-servicio.css"','recursos-v2/ficha-servicio.css?v=muestras-1"') : d.demo?.featuredDuration ? html.replace('recursos-v2/ficha-servicio.css"', 'recursos-v2/ficha-servicio.css?v=miniatura-2"') : html;
fs.writeFileSync(path.join(dest,'index.html'),output);

if (d.demo?.cardText) {
 const file=path.join(dir,'demos','index.html');
 const gallery=fs.readFileSync(file,'utf8');
 const start='<!-- '+d.slug+':inicio -->',end='<!-- '+d.slug+':fin -->';
 const from=gallery.indexOf(start),to=gallery.indexOf(end);
 if (from<0 || to<from) throw Error('Falta el espacio de la demo en la galería');
 const media=demoMedia(d.demo,'demo-'+d.slug);
 const card='<article class="demo-card"><h2>'+e(d.name)+'</h2><p>'+e(d.demo.cardText)+'</p>'+media.thumbnail+
  '<a class="arrow" href="'+url(route)+'">Ver el servicio de '+e(d.name.toLowerCase())+' <span aria-hidden="true">→</span></a>'+media.dialog+'</article>';
 fs.writeFileSync(file,gallery.slice(0,from+start.length)+card+gallery.slice(to));
}
