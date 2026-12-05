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
const crumb='<nav class="crumbs" aria-label="Ruta de navegación"><a href="'+base+'">Inicio</a><span aria-hidden="true">›</span><a href="'+url('servicios/')+'">Servicios</a><span aria-hidden="true">›</span><span aria-current="page">'+e(d.name)+'</span></nav>';
function fullVideo(demo) {
 return '<video controls playsinline preload="none" poster="'+e(demo.cover)+'"><source src="'+e(demo.video)+'" type="video/mp4"><track kind="captions" srclang="es" label="Español" src="'+e(demo.captions)+'" default></video>';
}
function introWithDemo(demo, lead) {
 if (!demo?.featuredDuration) return lead;
 const label='Ver la demo de '+e(d.name)+', '+e(demo.featuredDuration);
 return '<div class="demo-intro-row">'+lead+
  '<a class="demo-thumb" href="'+e(demo.video)+'" aria-label="'+label+'">'+
  '<img src="'+e(demo.cover)+'" width="1920" height="1080" alt="">'+
  '<span class="demo-thumb-label"><span aria-hidden="true">▶</span> Ver demo · '+e(demo.featuredDuration)+'</span></a></div>'+
  '<dialog class="demo-viewer" id="demo-completa" aria-label="Demo de '+e(d.name)+'">'+
  '<button class="demo-close" type="button" aria-label="Cerrar vídeo" autofocus>×</button>'+fullVideo(demo)+'</dialog>';
}
const lead='<p class="lead">'+d.intro.map(e).join(' <br>')+'</p>';
const hero='<div class="service-intro">'+crumb+'<h1>'+e(d.name)+'</h1>'+introWithDemo(d.demo,lead)+'<div class="service-actions">'+button('Cuéntanos tu caso')+wa+'</div></div>';
const pricePrefix=f.fixed ? '' : '<small>Desde</small>';
const price='<section class="quote"><div class="price-side"><h2>'+e(f.lead)+'</h2><p class="amount">'+pricePrefix+'<strong>'+e(f.amount)+'</strong> <span>'+e(f.tax)+'</span></p></div><div><h3>Qué incluye</h3>'+list(f.features)+'</div><dl>'+f.terms.map(([label,txt])=>'<div><dt>'+e(label)+'</dt><dd>'+e(txt)+'</dd></div>').join('')+'</dl><p class="outside">'+e(f.outside)+'</p></section>';
const existing=d.existing && section(d.existing.title,'<p>'+e(d.existing.text)+'</p><p>'+e(d.existing.offer)+'</p>'+button(d.existing.cta,'arrow'));
const delivery=d.delivery && section(d.deliveryTitle || 'Qué te llevas al publicar',list(d.delivery));
const phases=d.phases && section(d.phasesTitle || 'Cómo trabajamos','<ol class="service-phases">'+d.phases.map(([h,t,result])=>'<li><h3>'+e(h)+'</h3><p>'+e(t)+'</p><p class="receive"><strong>Qué recibes</strong> '+e(result)+'</p></li>').join('')+'</ol>');
const fit=d.audience && section(d.audienceTitle || '¿Encaja con tu negocio?','<div class="fit">'+d.audience.map(([h,t])=>'<div><h3>'+e(h)+'</h3><p>'+e(t)+'</p></div>').join('')+'</div>');
function linkAttributes(href) {
 const destination = new URL(href, 'https://autonomiza.es');
 const external = /^https?:$/.test(destination.protocol) && !['autonomiza.es', 'www.autonomiza.es'].includes(destination.hostname);
 return 'href="'+e(href)+'"' + (external ? ' target="_blank" rel="noopener noreferrer"' : '');
}
const ex=d.example;const example=ex && section(d.exampleTitle || 'Un ejemplo real','<div class="real"><h3>'+e(ex.name)+'</h3><p>'+e(ex.text)+'</p><a class="arrow" '+linkAttributes(ex.url)+'>'+e(ex.link)+' ↗</a></div>');
const faq=d.faq && section('Preguntas frecuentes',d.faq.map(([q,a])=>'<details><summary>'+e(q)+'</summary><p>'+e(a)+'</p></details>').join(''));
const related=section('Otros servicios relacionados',d.related.map(([h,t,r])=>'<article class="related"><h3><a href="'+url(r)+'">'+e(h)+' →</a></h3><p>'+e(t)+'</p></article>').join(''));
const last=section('Cómo empezamos',close+'<div class="service-actions">'+button('Cuéntanos tu caso')+wa+'</div>','service-close');
const variant = d.variant && section(d.variant.title, '<p>'+e(d.variant.text)+'</p>');
function renderDemo(demo) {
 if (!demo) return '';
 const resource = file => e(url('recursos-v2/'+file));
 const clip = '<video class="clip" width="640" height="524" muted playsinline preload="none" data-src="'+resource(demo.clip)+'" poster="'+resource(demo.poster)+'" aria-label="Escena de '+e(d.name)+'"></video>';
 const steps = '<ol class="service-phases">'+demo.steps.map(([title,text])=>'<li><h3>'+e(title)+'</h3><p>'+e(text)+'</p></li>').join('')+'</ol>';
 const full = demo.featuredDuration ? '' : '<details class="full"><summary>Ver demo completa</summary>'+fullVideo(demo)+'</details>';
 const interactive = demo.interactive ? '<a class="arrow" '+linkAttributes(demo.interactive[1])+'>'+e(demo.interactive[0])+' →</a>' : '';
 return section(demo.headline,'<p>'+e(demo.intro)+'</p>'+clip)+section('La demo paso a paso',steps+full+interactive);
}
const processExamples=(d.processExamples || []).map(([title,...paragraphs])=>section(title,paragraphs.map(text=>'<p>'+e(text)+'</p>').join(''))).join('');
const main='<main id="contenido" class="wrap service-page">'+[hero,price,variant,existing,delivery,phases,processExamples,fit,example,renderDemo(d.demo),faq,related,last].filter(Boolean).join('')+'</main>';
const currentLink='<a href="'+url('servicios/'+d.slug+'/')+'">';
const pageLayout=layout.replace(/<div class="service-links">[\s\S]*?<\/div>/,menu=>menu.replace(currentLink,currentLink.slice(0,-1)+' aria-current="page">'));
const html=pageLayout.replace(/<main id="contenido">[\s\S]*?<\/main>/,()=>main).replace(/<title>.*?<\/title>/,'<title>'+e(d.name)+' para autónomos y pymes · Autonomiza</title>').replace('</head>','<link rel="stylesheet" href="'+url('recursos-v2/ficha-servicio.css')+'"></head>').replace(/aria-current="page">Servicios/,'class="current">Servicios');
const dest=path.join(dir,'servicios',d.slug);fs.mkdirSync(dest,{recursive:true});const output=d.demo?.featuredDuration ? html.replace('recursos-v2/ficha-servicio.css"', 'recursos-v2/ficha-servicio.css?v=miniatura-2"') : html;
fs.writeFileSync(path.join(dest,'index.html'),output);
