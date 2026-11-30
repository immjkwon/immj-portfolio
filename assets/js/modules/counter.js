export function counters(reduce) {
  if (!('IntersectionObserver' in window) || reduce.matches) return;

  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      const from = Number(target.dataset.from);
      const to = Number(target.dataset.to);
      if (target.hasAttribute('data-countdown')) {
        const interval = 720 / (from - to);
        let current = from;
        let timer;
        function tick() {
          if (reduce.matches) current = to;
          target.textContent = current + target.dataset.suffix;
          if (current > to) {
            current--;
            timer = setTimeout(tick, interval);
          } else {
            reduce.removeEventListener('change', finishOnReduce);
          }
        }
        function finishOnReduce() {
          if (!reduce.matches) return;
          clearTimeout(timer);
          tick();
        }
        reduce.addEventListener('change', finishOnReduce);
        tick();
        continue;
      }
      const hero = target.classList.contains('hero__count');
      const duration = hero ? 1400 : 720;
      const start = performance.now();
      function step(now) {
        const t = reduce.matches ? 1 : Math.min(1, (now - start) / duration);
        const progress = 1 - (1 - t) ** (hero ? 2 : 3);
        const value = Math.round(from + (to - from) * progress) + target.dataset.suffix;
        if (target.textContent !== value) target.textContent = value;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
  });

  document.querySelectorAll('[data-counter]').forEach(element => {
    observer.observe(element);
  });
}
