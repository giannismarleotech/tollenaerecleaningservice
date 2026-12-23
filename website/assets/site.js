'use strict';
// Gebruik de Belgische datum, ook voor bezoekers in een andere tijdzone.
function updateCopyrightYear() {
  const stamp = document.querySelector('.copyright-year');
  if (!stamp) return;
  const year = new Intl.DateTimeFormat('nl-BE', { year:'numeric', timeZone:'Europe/Brussels' }).format(new Date());
  stamp.textContent = year;
  stamp.dateTime = year;
}
updateCopyrightYear();
window.addEventListener('pageshow', updateCopyrightYear);
document.addEventListener('visibilitychange', updateCopyrightYear);
window.setInterval(updateCopyrightYear, 60000);

const toggle = document.querySelector('.toggle');
const header = document.querySelector('.masthead');
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.querySelector('span').textContent = open ? 'Sluiten' : 'Menu';
}
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') === 'false'));
document.addEventListener('click', event => {
  if (!header.contains(event.target) || event.target.closest('a')) setMenu(false);
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    toggle.focus();
  }
});
window.addEventListener('pageshow', () => setMenu(false));

// Foto's blijven als gewone links werken wanneer de browser geen dialoogvensters ondersteunt.
const viewer = document.querySelector('#viewer');
if (viewer && typeof viewer.showModal === 'function') {
  const links = Array.from(document.querySelectorAll('.photo'));
  const picture = viewer.querySelector('img');
  const count = viewer.querySelector('[aria-live]');
  let current = 0;
  let startX, startY;
  function showPhoto(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    picture.src = link.href;
    picture.alt = link.querySelector('img').alt;
    count.textContent = (current + 1) + ' / ' + links.length;
  }
  links.forEach((link, index) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showPhoto(index);
    viewer.showModal();
  }));
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.querySelector('.prev').addEventListener('click', () => showPhoto(current - 1));
  viewer.querySelector('.next').addEventListener('click', () => showPhoto(current + 1));
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') showPhoto(current + 1);
    if (event.key === 'ArrowLeft') showPhoto(current - 1);
  });
  picture.addEventListener('touchstart', event => {
    startX = event.touches.length === 1 ? event.touches[0].clientX : null;
    startY = event.touches[0].clientY;
  }, {passive:true});
  picture.addEventListener('touchend', event => {
    if (startX == null) return;
    const dx = event.changedTouches[0].clientX - startX;
    const dy = event.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) showPhoto(current + (dx < 0 ? 1 : -1));
    startX = null;
  }, {passive:true});
}

// De bezoeker controleert en verstuurt de aanvraag in de eigen e-mailapp.
const form = document.querySelector('#aanvraag');
if (form) {
  const appointment = new URLSearchParams(window.location.search).get('dienst') === 'ramen-wassen';
  if (appointment) {
    document.title = 'Afspraak voor ramen wassen | Tollenaere Cleaning Service';
    document.querySelector('.invitation h1').textContent = 'Ramen laten wassen';
    document.querySelector('.invitation p').textContent = 'Geef uw gemeente en een voorkeursmoment door. Uw afspraak ligt vast zodra wij het tijdstip met u hebben bevestigd.';
    form.querySelector('#voorkeur').hidden = false;
    form.elements.voorkeur.disabled = false;
    form.elements.bericht.placeholder = 'Uw gemeente en eventuele praktische informatie';
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const lines = [
      'Beste,', '', appointment ? 'Ik wil graag een afspraak aanvragen om mijn ramen te laten wassen.' : 'Ik zou graag een vrijblijvende prijsofferte aanvragen.', '',
      ...(appointment && data.get('voorkeur').trim() ? ['Voorkeursmoment: ' + data.get('voorkeur').trim()] : []),
      data.get('bericht').trim(), '',
      'Naam: ' + [data.get('voornaam').trim(), data.get('achternaam').trim()].filter(Boolean).join(' '),
      'E-mail: ' + data.get('email').trim(),
      'Telefoon: ' + data.get('telefoon').trim()
    ];
    const subject = encodeURIComponent(appointment ? 'Afspraakaanvraag ramen wassen – Tollenaere Cleaning Service' : 'Vrijblijvende prijsofferte via de website');
    const body = encodeURIComponent(lines.join('\r\n'));
    const draft = form.getAttribute('action') + '?subject=' + subject + '&body=' + body;
    const status = form.querySelector('.form-info');
    status.textContent = 'Verzend de aanvraag in uw mailprogramma. Opent het niet? Mail rechtstreeks naar info@ks-cleaning.be of bel 0485 00 75 77.';
    window.location.href = draft;
  });
}
