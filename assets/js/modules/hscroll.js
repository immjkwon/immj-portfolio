import {follow} from './motion.js';
export function hscroll(reduce) {
  const rail = document.querySelector('.projects__rail');
  const inner = rail.querySelector('.projects-inner');
  const view = rail.querySelector('#projectsGridWrap');
  const track = view.querySelector('#projectsGrid');
  const tiles = Array.from(track.children);
  const progress = rail.querySelector('.projects__progress');
  const toggle = rail.querySelector('#projectsMoreBtn');
  const extra = document.querySelector('#projectsExtra');
  const projectCount = tiles.filter(tile => tile.matches('.project-card')).length;
  const total = projectCount + extra.querySelectorAll('.project-card').length;
  const desktop = matchMedia('(min-width: 1025px)');
  const nativeTimeline = CSS.supports('animation-timeline: view(inline)');
  const pinned = () => desktop.matches && !reduce.matches;
  let centers = [], width = 0, radius = 1, distance = 0, frame = 0, visible = true;
  let active = -1, displayed = null, previousTime = 0;

  function paint(now) {
    frame = 0;
    if (!visible || !centers.length) return;
    const pin = pinned();
    const target = pin ? Math.min(distance, Math.max(0, -rail.getBoundingClientRect().top)) : view.scrollLeft;
    const x = pin ? follow(displayed, target, previousTime ? now - previousTime : 16, .1) : target;
    displayed = x;
    previousTime = x === target ? 0 : now;
    if (x !== target) queue();
    const distances = centers.map(center => Math.abs(center - x - width / 2));
    const closest = distances.indexOf(Math.min(...distances));
    const number = Math.min(projectCount, closest + 1);

    if (pin) track.style.transform = 'translateX(' + -x + 'px)';
    if (!reduce.matches && (pin || !nativeTimeline)) {
      tiles.forEach((tile, i) => tile.style.setProperty('--focus', (1 - Math.min(1, distances[i] / radius)).toFixed(4)));
    }
    if (active !== number) {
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
    centers = tiles.map(tile => tile.offsetLeft + tile.offsetWidth / 2);
    radius = (width + tiles[0].offsetWidth) / 2;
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
    if (!nativeTimeline) {
      const observer = new IntersectionObserver(queue, {root: view, threshold: [0, .25, .5, .75, 1]});
      tiles.forEach(tile => observer.observe(tile));
    }
  }
  window.addEventListener('scroll', queue, {passive: true});
  view.addEventListener('scroll', queue, {passive: true});
  desktop.addEventListener('change', measure);
  reduce.addEventListener('change', measure);
  measure();

  track.addEventListener('focusin', event => {
    const index = tiles.indexOf(event.target.closest('.project-card, .projects-curve'));
    if (index < 0) return;
    const left = Math.max(0, Math.min(distance, centers[index] - width / 2));
    if (pinned()) {
      const top = scrollY + rail.getBoundingClientRect().top + left;
      view.scrollLeft = 0;
      window.scrollTo({top, behavior: reduce.matches ? 'instant' : 'smooth'});
    } else view.scrollTo({left, behavior: reduce.matches ? 'instant' : 'smooth'});
    queue();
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
