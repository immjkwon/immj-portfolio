export function reveal(reduce){
 if(!('IntersectionObserver'in window))return;
 const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('is-revealed');observer.unobserve(target)}}),{threshold:.12});
 document.querySelectorAll('.about-item,.workflow-gallery-item,.workflow__case,.appeal-lead').forEach(e=>observer.observe(e));
 const headline=document.querySelector('#aboutHeadline');headline.setAttribute('aria-label',headline.textContent.trim().replace(/\s+/g,' '));
 const walker=document.createTreeWalker(headline,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())if(!walker.currentNode.parentElement.closest("[data-static]"))nodes.push(walker.currentNode);
 let index=0;
 for(const node of nodes){const fragment=document.createDocumentFragment();for(const word of node.textContent.split(/(\s+)/)){if(!word.trim()){fragment.append(word);continue}const span=document.createElement('span');span.className='about__word';span.textContent=word;span.style.setProperty('--delay',(index++*35)+'ms');fragment.append(span)}node.replaceWith(fragment)}
 observer.observe(headline);
 for (const row of document.querySelectorAll('.motto')) {
   const phrase = row.firstElementChild;
   function fill() {
     const width = phrase.offsetWidth;
     const count = width && !reduce.matches ? Math.ceil(row.clientWidth / width) + 1 : 1;
     while (row.children.length > count) row.lastElementChild.remove();
     while (row.children.length < count) {
       const copy = phrase.cloneNode(true);
       copy.setAttribute('aria-hidden','true');
       row.append(copy);
     }
   }
   fill();
   if ('ResizeObserver' in window) {
     const resize = new ResizeObserver(fill);
     resize.observe(row);
     resize.observe(phrase);
   } else window.addEventListener('resize',fill);
   reduce.addEventListener('change',fill);
 }

}

export function workflowCases() {
  const workflow = document.querySelector('#workflow');
  const comparison = workflow.querySelector('.workflow__compare');
  const frames = comparison.querySelectorAll('[data-view]');
  function showSelected() {
    const selection = comparison.querySelector('input:checked').value;
    frames.forEach(frame => { frame.hidden = frame.dataset.view !== selection; });
  }
  comparison.addEventListener('change', showSelected);
  showSelected();
  const map = workflow.querySelector('.workflow__map');
  const scenes = [...map.querySelectorAll('.workflow__scene')];
  const paths = map.querySelectorAll('.workflow__journey-lines path');
  function connectScenes() {
    if (!matchMedia('(min-width:768px)').matches) return;
    const origin = map.getBoundingClientRect();
    const boxes = scenes.map(scene => scene.getBoundingClientRect());
    paths.forEach((path, i) => {
      const from = boxes[i], to = boxes[i + 1];
      const y = to.top - origin.top + 46;
      let d;
      if (from.left < to.left) {
        const x = from.right - origin.left;
        d = `M ${x} ${from.top - origin.top + 46} h ${(to.left - from.right) / 2} V ${y} H ${to.left - origin.left - 3}`;
      } else {
        const gutter = (from.left + to.right) / 2 - origin.left;
        d = `M ${from.left - origin.left} ${from.bottom - origin.top - 30} H ${gutter} V ${y} H ${to.right - origin.left + 3}`;
      }
      path.setAttribute('d', d);
    });
  }
  if ('ResizeObserver' in window) {
    const resize = new ResizeObserver(connectScenes);
    [map, ...scenes].forEach(item => resize.observe(item));
  } else connectScenes();
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('workflow__entered');
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });
  workflow.querySelectorAll('[data-workflow-group]').forEach(item => observer.observe(item));
}
