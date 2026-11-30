import {follow} from './motion.js';
export function marquee(){
 setupSkillsFallback();
 const ribbon=document.querySelector('.skills-ribbon'),cards=document.querySelector('.skills-cards');
 if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>ribbon.classList.toggle('is-visible',entry.isIntersecting)).observe(ribbon);
 const fine=matchMedia('(hover:hover) and (pointer:fine)');let frame=0,card,x,y;
 cards.addEventListener('pointermove',e=>{if(!fine.matches||matchMedia("(prefers-reduced-motion:reduce)").matches)return;card=e.target.closest('.skill-card');if(!card)return;x=e.clientX;y=e.clientY;if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(!card)return;const rect=card.getBoundingClientRect();card.style.setProperty('--mx',x-rect.left+'px');card.style.setProperty('--my',y-rect.top+'px')})},{passive:true});
}

function setupSkillsFallback() {
  if (CSS.supports('animation-timeline: --skills-journey') && CSS.supports('animation-range: contain')) return;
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
    journey.classList.toggle('skills__journey--fallback', !motion.matches);
    if (!motion.matches) {
      paint(performance.now());
      observer.observe(journey);
    }
  }
  motion.addEventListener('change', sync);
  sync();
}
