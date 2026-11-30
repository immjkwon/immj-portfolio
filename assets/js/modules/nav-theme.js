export function navTheme(){
 const bar=document.querySelector('.site-header'),links=[...document.querySelectorAll('.gnb a')],sheet=document.querySelector('#nav-sheet'),toggle=bar.querySelector('button');
 const zones=[...document.querySelectorAll('[data-theme]')];
 let observer;
 function observe(){
  observer?.disconnect();
  const line=Math.ceil(bar.getBoundingClientRect().bottom);
  function mark(){
   const active=zones.findLast?zones.findLast(e=>e.offsetHeight&&e.getBoundingClientRect().top<=line):zones.filter(e=>e.offsetHeight&&e.getBoundingClientRect().top<=line).pop();
   bar.classList.toggle('is-light',active?.dataset.theme==='light');
   for(const link of links){if(active&&link.hash==='#'+active.id)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current')}
  }
  if('IntersectionObserver'in window){observer=new IntersectionObserver(mark,{rootMargin:'-'+line+'px 0px -'+Math.max(0,innerHeight-line-2)+'px 0px'});zones.forEach(zone=>observer.observe(zone))}
  mark();
 }
 observe();window.addEventListener('resize',observe);
 toggle.addEventListener('click',()=>{sheet.showModal();sheet.querySelector('button').focus()});
 sheet.addEventListener('click',event=>{if(event.target.closest('button,a')||event.target===sheet)sheet.close()});
 sheet.addEventListener('close',()=>toggle.focus({preventScroll:true}));
 matchMedia('(min-width:768px)').addEventListener('change',()=>{if(sheet.open)sheet.close()});
}
