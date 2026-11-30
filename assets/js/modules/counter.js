export function counters(reduce){
 if(!('IntersectionObserver'in window))return;
 const io=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return;io.unobserve(target);
  const start=performance.now(),from=Number(target.dataset.from),to=Number(target.dataset.to);
  function step(now){const t=reduce.matches?1:Math.min(1,(now-start)/720);target.textContent=Math.round(from+(to-from)*(1-(1-t)**3))+target.dataset.suffix;if(t<1)requestAnimationFrame(step)}
  requestAnimationFrame(step);
 }));
 document.querySelectorAll('[data-counter]').forEach(el=>io.observe(el));
}
