const header = document.querySelector('.site-header');
const nav = document.querySelector('.main-nav');
const menuToggle = document.querySelector('.menu-toggle');
const video = document.querySelector('.hero-video');
const videoControl = document.querySelector('.video-control');
const videoControlLabel = document.querySelector('.video-control-label');
const dialog = document.querySelector('.lead-dialog');

function updateHeader() {
  header.classList.toggle('is-scrolled', window.scrollY > 40);
}
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

menuToggle.addEventListener('click', () => {
  const opened = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!opened));
  menuToggle.setAttribute('aria-label', opened ? 'Открыть меню' : 'Закрыть меню');
  header.classList.toggle('menu-open', !opened);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  header.classList.remove('menu-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Открыть меню');
}));

document.querySelectorAll('[data-open-lead]').forEach(button => button.addEventListener('click', () => dialog.showModal()));
document.querySelector('[data-close-lead]').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  video.pause();
  videoControl.hidden = true;
}
videoControl.addEventListener('click', () => {
  if (video.paused) {
    video.play().then(() => {
      videoControl.setAttribute('aria-pressed', 'false');
      videoControl.setAttribute('aria-label', 'Остановить видео');
      videoControlLabel.textContent = 'Пауза';
    }).catch(() => {});
  } else {
    video.pause();
    videoControl.setAttribute('aria-pressed', 'true');
    videoControl.setAttribute('aria-label', 'Включить видео');
    videoControlLabel.textContent = 'Включить';
  }
});

const resultsPhotos = [
  { src: './assets/original/original-16.jpg', alt: 'Действующий островок сети Parfum Oil' },
  { src: './assets/original/original-18.jpg', alt: 'Действующий островок сети Parfum Oil' },
  { src: './assets/original/original-27.jpeg', alt: 'Действующий островок сети Parfum Oil с витринами' },
  { src: './assets/original/original-30.jpg', alt: 'Действующий островок сети Parfum Oil в торговом центре' },
  { src: './assets/original/original-34.jpg', alt: 'Продавец у действующего островка сети Parfum Oil' },
];
resultsPhotos.forEach(photo => { const preload = new Image(); preload.src = photo.src; });
const resultsTrack = document.querySelector('#results-v2-track');
const resultsSlides = Array.from(resultsTrack.querySelectorAll('.results-v2-slide'));
const resultsCityButtons = Array.from(document.querySelectorAll('[data-results-city]'));
const resultsWindow = document.querySelector('.results-v2-window');
const resultsImage = document.querySelector('#results-v2-image');
const resultsCount = document.querySelector('#results-v2-count');
const resultsPrev = document.querySelector('.results-v2-prev');
const resultsNext = document.querySelector('.results-v2-next');
let activeResultsCity = 0;
let resultsAutoDirection = 1;
let resultsAutoTimer = null;
let resultsIsVisible = false;
const resultsReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function selectResultsCity(index) {
  activeResultsCity = Math.min(Math.max(index, 0), resultsSlides.length - 1);
  const slideWidth = resultsSlides[0].getBoundingClientRect().width;
  const offset = activeResultsCity * slideWidth;
  resultsTrack.style.transform = `translateX(-${offset}px)`;
  const photo = resultsPhotos[activeResultsCity];
  resultsImage.src = photo.src;
  resultsImage.alt = photo.alt;
  resultsCityButtons.forEach((button, buttonIndex) => {
    button.classList.toggle('is-active', buttonIndex === activeResultsCity);
    button.setAttribute('aria-pressed', String(buttonIndex === activeResultsCity));
  });
  resultsCount.textContent = `${String(activeResultsCity + 1).padStart(2, '0')} / 05`;
  resultsPrev.disabled = activeResultsCity === 0;
  resultsNext.disabled = activeResultsCity === resultsSlides.length - 1;
  const button = resultsCityButtons[activeResultsCity];
  const strip = button.parentElement;
  strip.scrollTo({ left: button.offsetLeft - strip.offsetLeft - 12, behavior: 'smooth' });
}

function scheduleResultsAuto() {
  clearTimeout(resultsAutoTimer);
  if (!resultsIsVisible || document.hidden || resultsReducedMotion.matches) return;
  resultsAutoTimer = setTimeout(() => {
    if (activeResultsCity === resultsSlides.length - 1) resultsAutoDirection = -1;
    if (activeResultsCity === 0) resultsAutoDirection = 1;
    selectResultsCity(activeResultsCity + resultsAutoDirection);
    scheduleResultsAuto();
  }, 6500);
}

function selectResultsCityManually(index) {
  selectResultsCity(index);
  scheduleResultsAuto();
}

selectResultsCity(0);
resultsCityButtons.forEach((button, index) => button.addEventListener('click', () => selectResultsCityManually(index)));
resultsPrev.addEventListener('click', () => selectResultsCityManually(activeResultsCity - 1));
resultsNext.addEventListener('click', () => selectResultsCityManually(activeResultsCity + 1));
resultsWindow.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    selectResultsCityManually(activeResultsCity + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
let resultsPointerX = null;
resultsWindow.addEventListener('pointerdown', event => { resultsPointerX = event.clientX; });
resultsWindow.addEventListener('pointerup', event => {
  if (resultsPointerX === null) return;
  const distance = event.clientX - resultsPointerX;
  if (Math.abs(distance) > 50) selectResultsCityManually(activeResultsCity + (distance < 0 ? 1 : -1));
  resultsPointerX = null;
});
window.addEventListener('resize', () => selectResultsCity(activeResultsCity));
document.addEventListener('visibilitychange', scheduleResultsAuto);
resultsReducedMotion.addEventListener('change', scheduleResultsAuto);
if ('IntersectionObserver' in window) {
  const resultsObserver = new IntersectionObserver(entries => {
    resultsIsVisible = entries[0].isIntersecting;
    scheduleResultsAuto();
  }, { threshold: 0.2 });
  resultsObserver.observe(document.querySelector('#results'));
} else {
  resultsIsVisible = true;
  scheduleResultsAuto();
}

document.querySelectorAll('.lead-form').forEach(form => {
  form.addEventListener('input', event => {
    if (event.target.matches('input,select')) event.target.removeAttribute('aria-invalid');
    form.querySelector('.form-status').textContent = '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = Array.from(form.querySelectorAll('input,select'));
    let firstInvalid = null;
    fields.forEach(field => {
      const isPhone = field.name === 'phone';
      const invalid = !field.value.trim() || (isPhone && field.value.replace(/\D/g, '').length < 10);
      field.toggleAttribute('aria-invalid', invalid);
      if (invalid && !firstInvalid) firstInvalid = field;
    });
    const status = form.querySelector('.form-status');
    if (firstInvalid) {
      status.textContent = 'Заполните все поля и проверьте номер телефона.';
      firstInvalid.focus();
      return;
    }
    status.textContent = 'Форма пока не подключена к приему заявок. Данные не отправлены.';
  });
});
