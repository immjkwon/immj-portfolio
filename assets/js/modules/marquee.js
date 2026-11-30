import {follow} from './motion.js';
export function marquee(){
 setupSkillsMotion();
 const ribbon=document.querySelector('.skills-ribbon'),cards=document.querySelector('.skills-cards');
 if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>ribbon.classList.toggle('is-visible',entry.isIntersecting)).observe(ribbon);
 const track = ribbon.querySelector('.marquee__track');
 const [first, second] = track.children;
 const phrase = first.textContent;
 function fillRibbon() {
   first.textContent = phrase;
   const copies = Math.ceil(ribbon.clientWidth / Math.max(1, first.offsetWidth));
   first.textContent = second.textContent = phrase.repeat(Math.max(1, copies));
 }
 if ('ResizeObserver' in window) new ResizeObserver(fillRibbon).observe(ribbon);
 document.fonts?.ready.then(fillRibbon);
 fillRibbon();
 const filter = cards.querySelector('.cap__admin button');
 const extra = cards.querySelector('[data-unselected]');
 filter.addEventListener('click', () => {
   const selected = filter.getAttribute('aria-pressed') !== 'true';
   filter.setAttribute('aria-pressed', String(selected));
   extra.hidden = selected;
 });
 const state = cards.querySelector('.cap__state');
 const option = state.querySelector('input'), apply = state.querySelector('button');
 const result = state.querySelector('output');
 function updateState() {
   apply.disabled = !option.checked;
   apply.toggleAttribute('data-ready', option.checked);
   result.textContent = '';
 }
 option.addEventListener('change', updateState);
 apply.addEventListener('click', () => { result.textContent = '적용됨'; });
 updateState();
 if ('IntersectionObserver' in window) {
   const observer = new IntersectionObserver(entries => {
     entries.filter(entry => entry.isIntersecting).forEach(({target}, i) => {
       target.style.setProperty('--delay', Math.min(i,3)*45+'ms');
       target.classList.add('is-seen');
       observer.unobserve(target);
     });
   }, {threshold:.12});
   cards.querySelectorAll('.cap').forEach(card => observer.observe(card));
 }
}

function setupSkillsMotion() {
  if (!('IntersectionObserver' in window)) return;

  const journey = document.querySelector('.skills__journey');
  const scene = journey.querySelector('.skills__scene');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, displayed = null, previousTime = 0;

  function paint(now) {
    frame = 0;
    const bounds = journey.getBoundingClientRect();
    const distance = Math.max(1, bounds.height - scene.offsetHeight);
    const target = Math.max(0, Math.min(1, -bounds.top / distance));
    displayed = follow(displayed, target, previousTime ? now - previousTime : 16, .0001);
    journey.style.setProperty('--skills-progress', displayed);
    previousTime = displayed === target ? 0 : now;
    if (displayed !== target) schedule();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function stop() {
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    cancelAnimationFrame(frame);
    displayed = null;
    previousTime = 0;
    frame = 0;
  }
  const observer = new IntersectionObserver(([entry]) => {
    stop();
    if (!entry.isIntersecting || motion.matches) return;
    paint(performance.now());
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
  });
  function sync() {
    observer.disconnect();
    stop();
    journey.classList.toggle('skills__journey--animated', !motion.matches);
    if (!motion.matches) {
      paint(performance.now());
      observer.observe(journey);
    }
  }
  motion.addEventListener('change', sync);
  sync();
}
