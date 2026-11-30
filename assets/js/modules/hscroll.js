import {follow} from './motion.js';
export function hscroll(reduce) {
  const rail = document.querySelector('.projects__rail');
  const inner = rail.querySelector('.projects-inner');
  const view = rail.querySelector('#projectsGridWrap');
  const track = view.querySelector('#projectsGrid');
  const tiles = Array.from(track.querySelectorAll('.project-card'));
  const progress = rail.querySelector('.projects__progress');
  const toggle = rail.querySelector('#projectsMoreBtn');
  const extra = document.querySelector('#projectsExtra');
  const projectCount = tiles.filter(tile => tile.matches('.project-card')).length;
  const total = projectCount + extra.querySelectorAll('.project-card').length;
  const desktop = matchMedia('(min-width: 1025px) and (min-height: 560px)');
  const previous = rail.querySelector('[data-project-prev]');
  const next = rail.querySelector('[data-project-next]');
  const pinned = () => desktop.matches && !reduce.matches;
  let centers = [], width = 0, radius = 1, distance = 0, frame = 0, visible = true;
  let active = -1, displayed = null, previousTime = 0;

  function paint(now) {
    frame = 0;
    if (!visible || !centers.length) return;
    const pin = pinned();
    const target = pin ? Math.min(distance, Math.max(0, -rail.getBoundingClientRect().top)) : view.scrollLeft;
    // A brief centered hold leaves time to read each card between transitions.
    const position = target / radius;
    const fraction = Math.max(0, Math.min(1, (position % 1 - .15) / .7));
    const stop = (Math.floor(position) + fraction * fraction * (3 - 2 * fraction)) * radius;
    const x = pin ? follow(displayed, stop, previousTime ? now - previousTime : 16, .1) : target;
    displayed = x;
    previousTime = pin && x !== stop ? now : 0;
    if (previousTime) queue();
    const distances = centers.map(center => Math.abs(center - x - width / 2));
    const closest = distances.indexOf(Math.min(...distances));
    const number = Math.min(projectCount, closest + 1);

    if (pin) track.style.transform = 'translateX(' + -x + 'px)';
    tiles.forEach((tile, i) => {
      const offset = (centers[i] - x - width / 2) / radius;
      const focus = Math.max(0, 1 - Math.abs(offset));
      tile.style.setProperty('--focus', (focus * focus).toFixed(4));
      tile.style.setProperty('--origin', (50 - 50 * Math.max(-1, Math.min(1, offset))) + '%');
    });
    if (active !== number) {
      if (active > 0) tiles[active - 1].removeAttribute('aria-current');
      tiles[closest].setAttribute('aria-current', 'true');
      previous.disabled = closest === 0;
      next.disabled = closest === tiles.length - 1;
      progress.textContent = String(number).padStart(2, '0') + ' / ' + total;
      active = number;
    }
    progress.style.setProperty('--progress', (closest + 1) / tiles.length);
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function measure() {
    displayed = null;
    const pin = pinned();
    rail.classList.toggle('is-pinned', pin);
    width = view.clientWidth;
    const trackLeft = track.getBoundingClientRect().left;
    centers = tiles.map(tile => {
      const rect = tile.parentElement.getBoundingClientRect();
      return rect.left - trackLeft + rect.width / 2;
    });
    radius = centers[1] - centers[0];
    distance = Math.max(0, track.scrollWidth - width);
    rail.style.height = pin ? inner.offsetHeight + distance + 'px' : '';
    if (pin) view.scrollLeft = 0;
    else track.style.removeProperty('transform');
    queue();
  }
  if ('ResizeObserver' in window) {
    const resize = new ResizeObserver(measure);
    resize.observe(view);
    resize.observe(inner);
  } else window.addEventListener('resize', measure);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) displayed = null;
      queue();
    }).observe(rail);

  }
  window.addEventListener('scroll', queue, {passive: true});
  view.addEventListener('scroll', queue, {passive: true});
  desktop.addEventListener('change', measure);
  reduce.addEventListener('change', measure);
  measure();

  function select(index) {
    if (index < 0 || index >= tiles.length) return;
    const left = Math.max(0, Math.min(distance, centers[index] - width / 2));
    const behavior = reduce.matches ? 'instant' : 'smooth';
    if (pinned()) {
      view.scrollLeft = 0;
      window.scrollTo({top: scrollY + rail.getBoundingClientRect().top + left, behavior});
    } else view.scrollTo({left, behavior});
    queue();
  }
  previous.addEventListener('click', () => select(active - 2));
  next.addEventListener('click', () => select(active));
  view.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const index = {ArrowLeft: active - 2, ArrowRight: active, Home: 0, End: tiles.length - 1}[event.key];
    if (tiles[index]) {
      tiles[index].focus({preventScroll: true});
      select(index);
    }
  });
  track.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) select(tiles.indexOf(event.target));
  });
  track.addEventListener('click', event => {
    const index = tiles.indexOf(event.target.closest('.project-card'));
    if (event.detail && !event.ctrlKey && !event.metaKey && index >= 0 && index !== active - 1) {
      event.preventDefault();
      select(index);
    }
  });
  const archiveTitle = extra.querySelector('h3');
  const close = extra.querySelector('.projects__archive-close');
  const label = toggle.firstElementChild;
  const openLabel = label.textContent;
  let previousPosition = 0;

  function closeArchive() {
    extra.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    label.textContent = openLabel;
    if (pinned()) {
      window.scrollTo({top: scrollY + rail.getBoundingClientRect().top + previousPosition * distance, behavior: reduce.matches ? 'instant' : 'smooth'});
    } else {
      toggle.scrollIntoView({block: 'center', behavior: reduce.matches ? 'instant' : 'smooth'});
    }
    toggle.focus({preventScroll: true});
    queue();
  }
  toggle.addEventListener('click', () => {
    if (!extra.hidden) { closeArchive(); return; }
    previousPosition = distance ? Math.max(0, Math.min(1, -rail.getBoundingClientRect().top / distance)) : 0;
    extra.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    label.textContent = '목록 접기';
    extra.scrollIntoView({block: 'start', behavior: reduce.matches ? 'instant' : 'smooth'});
    archiveTitle.focus({preventScroll: true});
  });
  close.addEventListener('click', closeArchive);
}
