const $ = selector => document.querySelector(selector);
// Las fotos de sección son decorativas. Si falta una, conservar el encuadre con una imagen local.
for (const photo of document.querySelectorAll('img[data-fallback]')) {
  const useFallback = () => { photo.src = photo.dataset.fallback; };
  if (photo.complete && !photo.naturalWidth) useFallback();
  else photo.addEventListener('error', useFallback, { once: true });
}

const menu = $('#menu');
const burger = $('.hamburger');
$('footer nav').innerHTML = menu.innerHTML;
$('footer [aria-current]').removeAttribute('aria-current');
function setMenu(open) {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  if (open) menu.querySelector('a').focus({ preventScroll: true });
}
burger.onclick = () => setMenu(!menu.classList.contains('open'));
document.addEventListener('click', event => {
  if (!burger.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && event.target !== burger) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    burger.focus();
  }
});
function markSection() {
  for (const link of menu.children) {
    if (link.hash === (location.hash || '#inicio')) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', markSection);
markSection();

const hero = $('.hero');
const slides = [...document.querySelectorAll('.slide')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const toggle = $('#toggle');
let index = 0, timer, playing = !motion.matches;
const indicators = slides.map((slide, i) => {
  const button = document.createElement('button');
  button.setAttribute('aria-label', 'Mostrar diapositiva ' + (i + 1));
  button.onclick = () => selectSlide(i);
  $('.indicators').append(button);
  return button;
});
function showSlide(next) {
  index = (next + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.inert = index !== i;
    slide.classList.toggle('active', index === i);
    indicators[i].setAttribute('aria-pressed', index === i);
  });
  $('#current').textContent = String(index + 1).padStart(2, '0');
}
function setPlayback(on) {
  playing = on;
  clearInterval(timer);
  if (playing && !document.hidden) timer = setInterval(() => showSlide(index + 1), 6600);
  toggle.setAttribute('aria-label', playing ? 'Pausar presentación' : 'Reproducir presentación');
  $('#toggle use').setAttribute('href', playing ? '#pause' : '#play');
}
function selectSlide(next) {
  setPlayback(false);
  showSlide(next);
  $('.sr').textContent = slides[index].querySelector('h1,h2').innerText;
}
toggle.onclick = () => setPlayback(!playing);
$('#prev').onclick = () => selectSlide(index - 1);
$('#next').onclick = () => selectSlide(index + 1);
hero.addEventListener('focusin', event => {
  if (event.target !== toggle) setPlayback(false);
});
hero.addEventListener('keydown', event => {
  if (['ArrowLeft','ArrowRight'].includes(event.key)) {
    event.preventDefault();
    if (event.target.closest('.slide')) hero.focus({preventScroll:true});
    selectSlide(index + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
let start;
hero.addEventListener('pointerdown', event => {
  if (!toggle.contains(event.target)) setPlayback(false);
  start = event;
});
hero.addEventListener('pointerup', event => {
  if (!start || start.pointerId !== event.pointerId || start.target.closest('button,a')) return;
  const dx = event.clientX - start.clientX;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(event.clientY - start.clientY)) {
    selectSlide(index + (dx < 0 ? 1 : -1));
  }
});
motion.addEventListener('change', () => setPlayback(false));
document.addEventListener('visibilitychange', () => setPlayback(playing));
showSlide(0);
setPlayback(playing);

// Referencias editoriales. Reemplazar las ilustraciones al recibir fotos autorizadas.
const lasai = 'https://lasai.com/electric-boats/';
const millikan = 'https://millikan-boats.com/nos-catamarans/';
const models = [
  ['LASAI','32 KS','Bote','Recreación','Crucero costero con espacio para pernoctar.','Eslora total de 9,65 m',lasai],
  ['Millikan Boats','M.10 Pro','Catamarán','Turismo','Catamarán electrosolar para excursiones.','Propulsión eléctrica sin motor térmico',millikan],
  ['LASAI','20 TR','Bote','Turismo','Transporte de pasajeros en aguas interiores.','Eslora total de 5,99 m',lasai],
  ['Millikan Boats','M.10 Plaisance','Catamarán','Recreación','Catamarán con techo solar.','Espacio habitable para 6 personas',millikan],
  ['LASAI','22 GL','Bote','Recreación','Navegación recreativa por la costa.','Eslora total de 6,80 m',lasai],
  ['Candela','C-8','Bote','Recreación','Embarcación eléctrica con hidroalas.','5 pasajeros y 1 piloto','https://candela.com/leisure-boats/candela-c-8/'],
  ['LASAI','30 KS','Bote','Recreación','Para travesías entre islas y zonas costeras.','Eslora total de 9,26 m',lasai],
  ['LASAI','20 CR','Bote','Recreación','Paseos en lagos, ríos y canales.','Eslora total de 5,99 m',lasai],
  ['LASAI','20 GL','Bote','Recreación','Para salidas de día en la costa.','Manga máxima de 2,22 m',lasai],
  ['Candela','P-12 Shuttle','Ferry','Transporte','Ferry eléctrico con hidroalas.','Capacidad de 30 pasajeros','https://candela.com/pro-series/p-12-shuttle/']
];
let filter = 'Todos', limit = 3;
const more = $('#more');
function renderModels() {
  const visible = models.filter(model => filter === 'Todos' || model.slice(2,4).includes(filter));
  $('#models').innerHTML = visible.slice(0,limit).map(([brand, model, type, use, description, spec, source]) => {
    const picture = type === 'Catamarán' ? 3 : type === 'Ferry' ? 2 : 0;
    return `<article>
      <img src="${slides[picture].querySelector('img').getAttribute('src')}" alt="Ilustración general de navegación eléctrica" width="1672" height="941" loading="lazy">
      <h3>${brand} ${model}</h3>
      <p>${description}<br>${spec}</p>
      <a href="${source}" target="_blank" rel="noopener" aria-label="Fuente oficial de ${brand} ${model} (nueva pestaña)">Fuente oficial ↗</a>
      <small>Disponibilidad por confirmar</small>
      <a href="#contacto" data-type="Cotización" data-model="${brand} ${model}" aria-label="Solicitar cotización de ${brand} ${model}">Solicitar cotización</a>
    </article>`;
  }).join('');
  more.hidden = visible.length <= limit;
  for (const button of $('.filters').children) button.setAttribute('aria-pressed', button.textContent === filter);
}
for (const name of ['Todos','Bote','Catamarán','Turismo','Recreación','Ferry']) {
  const button = document.createElement('button');
  button.textContent = name;
  button.onclick = () => {
    filter = name;
    limit = 3;
    renderModels();
  };
  $('.filters').append(button);
}
more.onclick = () => {
  const firstNew = limit;
  limit = models.length;
  renderModels();
  $('#models').children[firstNew].querySelector('a').focus({preventScroll:true});
};
renderModels();

const form = $('form');
const fields = form.elements;
document.addEventListener('click', event => {
  const link = event.target.closest('[data-type]');
  if (!link) return;
  fields.tipo.value = link.dataset.type;
  fields.modelo.value = link.dataset.model || '';
});
fields.contacto.oninput = () => {
  const value = fields.contacto.value.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || /^\+?\d{7,15}$/.test(value.replace(/[\s()-]/g,''));
  fields.contacto.setCustomValidity(valid ? '' : 'Ingresá un correo o teléfono válido.');
};
form.onsubmit = event => {
  event.preventDefault();
  fields.contacto.oninput();
  if (!form.reportValidity()) return;
  const message = ['Hola, Pura Volt. Me interesa solicitar ' + fields.tipo.value.toLowerCase() + '.',
    'Nombre: ' + fields.nombre.value, 'Contacto: ' + fields.contacto.value,
    'Ubicación: ' + fields.ubicacion.value, fields.modelo.value && 'Modelo: ' + fields.modelo.value,
    fields.mensaje.value].filter(Boolean).join('\n');
  window.open('https://wa.me/50672800660?text=' + encodeURIComponent(message), '_blank', 'noopener');
};
