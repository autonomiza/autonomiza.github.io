const button = document.querySelector('#guardar-ficha-web');
const status = document.querySelector('#estado-ficha-web');
const pdfLibrary = new URL('./vendor/jspdf-4.2.1.min.js', import.meta.url);

function loadPdfLibrary() {
  if (window.jspdf) return Promise.resolve(window.jspdf.jsPDF);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = pdfLibrary.href;
    script.onload = () => resolve(window.jspdf.jsPDF);
    script.onerror = () => { script.remove(); reject(new Error('PDF')); };
    document.head.append(script);
  });
}

function collectSheet() {
  const quote = document.querySelector('.quote');
  const read = element => element.textContent.trim();
  const adjustments = document.querySelector('[data-ficha-ajustes]');
  const amount = quote.querySelector('.amount');
  const title = read(document.querySelector('main h1'));
  const heading = read(quote.querySelector('h2'));
  let price, rows;
  if (amount) {
    price = Array.from(amount.children, read).join(' ');
    rows = [
      [read(quote.querySelector('h3')), Array.from(quote.querySelectorAll('.take li'), read)],
      ...Array.from(quote.querySelectorAll('dl > div'), row => [
        read(row.querySelector('dt')), [read(row.querySelector('dd'))]
      ])
    ];
    if (adjustments) rows.push([read(adjustments.querySelector('h3')), [read(adjustments.querySelector('p'))]]);
    rows.push([adjustments ? 'Qué no incluye' : 'Nota final', [read(quote.querySelector('.outside'))]]);
  } else {
    price = read(quote.querySelector('[data-ficha-precio]'));
    rows = Array.from(quote.querySelectorAll('p'), paragraph => {
      const label = read(paragraph.querySelector('strong'));
      return [label.replace(/:$/, ''), [read(paragraph).slice(label.length).trim()]];
    });
  }
  return {
    title, price, rows, heading,
    logo: document.querySelector('header .brand img'),
    website: new URL('/', window.location.href).href,
    email: document.querySelector('footer a[href^="mailto:"]').href.slice(7)
  };
}

async function makeSheet() {
  const sheet = collectSheet();
  const date = new Date();
  const jsPDF = await loadPdfLibrary();
  const pdf = new jsPDF({unit: 'mm', format: 'a4', compress: true});
  pdf.setProperties({title: sheet.title + ' · Autonomiza', author: 'Autonomiza', subject: 'Ficha de servicio'});
  await sheet.logo.decode();
  const canvas = document.createElement('canvas');
  canvas.width = sheet.logo.naturalWidth;
  canvas.height = sheet.logo.naturalHeight;
  canvas.getContext('2d').drawImage(sheet.logo, 0, 0);
  pdf.addImage(canvas.toDataURL(), 'PNG', 18, 15, 44, 44 * canvas.height / canvas.width);

  const ink = '#142B26', green = '#106B60', muted = '#48605A';
  function type(size, color, weight = 'normal') {
    pdf.setFont('helvetica', weight);
    pdf.setFontSize(size);
    pdf.setTextColor(color);
  }
  function rule(y) {
    pdf.setDrawColor('#B9C9C1');
    pdf.setLineWidth(0.25);
    pdf.line(18, y, 192, y);
  }

  type(29, ink, 'bold');
  pdf.text(sheet.title, 18, 46);
  if (!document.querySelector('[data-ficha-ajustes]')) {
    type(11, muted);
    pdf.text(sheet.heading, 18, 35);
  }
  type(19, green, 'bold');
  pdf.text(sheet.price, 18, 58);

  let y = 69;
  for (const [label, paragraphs] of sheet.rows) {
    rule(y);
    type(11, ink, 'bold');
    const labelLines = pdf.splitTextToSize(label, 41);
    pdf.text(labelLines, 18, y + 8, {lineHeightFactor: 1.24});
    type(11, ink);
    let baseline = y + 8;
    for (const paragraph of paragraphs) {
      const lines = pdf.splitTextToSize(paragraph, 123);
      for (const line of lines) {
        pdf.text(line, 68, baseline);
        baseline += 4.8;
      }
      baseline += 1.2;
    }
    y = Math.max(baseline, y + 8 + labelLines.length * 4.8) + 3;
  }

  rule(263);
  type(10, muted);
  pdf.text('Condiciones a fecha de ' + date.toLocaleDateString('es-ES', {dateStyle: 'long'}), 18, 272);
  type(11, green, 'bold');
  pdf.textWithLink(new URL(sheet.website).hostname, 18, 283, {url: sheet.website});
  const emailWidth = pdf.getTextWidth(sheet.email);
  pdf.textWithLink(sheet.email, 192 - emailWidth, 283, {url: 'mailto:' + sheet.email});
  const stamp = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  const name = sheet.title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-');
  pdf.save('Autonomiza-' + name + '-' + stamp + '.pdf');
}

button.hidden = false;
const label = button.lastChild;
const normalLabel = label.textContent;
let restore;
button.addEventListener('click', async () => {
  if (button.getAttribute('aria-busy') === 'true') return;
  clearTimeout(restore);
  button.removeAttribute('data-ready');
  button.setAttribute('aria-busy', 'true');
  label.textContent = 'Preparando PDF…';
  status.textContent = '';
  try {
    await makeSheet();
    button.setAttribute('data-ready', '');
    label.textContent = 'Ficha lista';
    status.classList.add('sheet-announcement');
    status.textContent = 'Ficha PDF preparada.';
    restore = setTimeout(() => {
      button.removeAttribute('data-ready');
      label.textContent = normalLabel;
      status.textContent = '';
      status.classList.remove('sheet-announcement');
    }, 2400);
  } catch (error) {
    label.textContent = normalLabel;
    status.classList.remove('sheet-announcement');
    status.textContent = 'No se ha podido preparar la ficha. Vuelve a intentarlo.';
    console.error(error);
  } finally {
    button.removeAttribute('aria-busy');
  }
});
