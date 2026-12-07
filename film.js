const film = document.querySelector('#hero-film');
const filmControl = document.querySelector('#video-toggle');
const filmLabel = document.querySelector('#video-label');
const hero = document.querySelector('.hero');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobileVideo = matchMedia('(max-width: 760px)');
let playbackPreference;
const opening = new URLSearchParams(location.search);
let visible = !opening.has('start') && opening.get('view') !== 'bot';
let failed = false;

if (mobileVideo.matches) film.poster = './assets/hero-mobile.webp';

function renderVideoControl() {
  filmControl.dataset.playing = String(!film.paused);
  filmLabel.textContent = film.paused ? 'Воспроизвести видео' : 'Пауза видео';
}

function syncPlayback() {
  const wantsPlayback = playbackPreference ?? !reducedMotion.matches;
  if (!wantsPlayback || !visible || document.hidden || failed) {
    film.pause();
    renderVideoControl();
    return;
  }
  if (!film.getAttribute('src')) {
    film.src = mobileVideo.matches ? film.dataset.mobile : film.dataset.desktop;
  }
  film.play().catch(renderVideoControl);
}

filmControl.addEventListener('click', () => {
  playbackPreference = film.paused;
  syncPlayback();
});
film.addEventListener('play', renderVideoControl);
film.addEventListener('pause', renderVideoControl);
film.addEventListener('error', () => {
  if (film.getAttribute('src') === film.dataset.mobile && film.dataset.desktop !== film.dataset.mobile) {
    film.src = film.dataset.desktop;
    syncPlayback();
    return;
  }
  failed = true;
  filmControl.hidden = true;
});
document.addEventListener('visibilitychange', syncPlayback);
reducedMotion.addEventListener('change', () => {
  playbackPreference = undefined;
  syncPlayback();
});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncPlayback();
}, { threshold: .12 }).observe(hero);

filmControl.hidden = false;
syncPlayback();

const header = document.querySelector('.top');
const dock = document.querySelector('.lower-dock');
const navStep = document.querySelector('#nav-step');
const leadLink = document.querySelector('#dock-lead');
const detailLink = document.querySelector('#dock-detail');
const route = document.querySelector('#route');

function syncNavigation() {
  const inBot = hero.hidden;
  header.dataset.surface = inBot || hero.getBoundingClientRect().bottom < header.offsetHeight + 20 ? 'light' : 'dark';
  navStep.href = inBot ? './#bench' : '#bench';
  document.querySelector('.skip').href = inBot ? '#bot-view' : '#bench';
  if (inBot && detailLink.getAttribute('href') !== '#bot-view') {
    leadLink.href = './#bench';
    detailLink.href = '#bot-view';
    detailLink.setAttribute('aria-label', 'Диалог');
    detailLink.querySelector('.dock-label').textContent = 'Диалог';
  }
  const routeTop = route.getBoundingClientRect().top;
  const reachesPageEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 16;
  const second = inBot || routeTop < innerHeight * .42 || (reachesPageEnd && routeTop < innerHeight - 80);
  dock.dataset.second = String(second);
  if (second) {
    leadLink.removeAttribute('aria-current');
    detailLink.setAttribute('aria-current', 'location');
  } else {
    detailLink.removeAttribute('aria-current');
    leadLink.setAttribute('aria-current', 'location');
  }
}
window.addEventListener('scroll', syncNavigation, { passive: true });
window.addEventListener('resize', syncNavigation);
document.addEventListener('bot-view-opened', syncNavigation);
syncNavigation();
