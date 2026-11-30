export function reveal(reduce){
 if(!('IntersectionObserver'in window))return;
 const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('is-revealed');observer.unobserve(target)}}),{threshold:.12});
 document.querySelectorAll('.about-item,.workflow-gallery-item,.workflow__case,.appeal-lead').forEach(e=>observer.observe(e));
 const headline=document.querySelector('#aboutHeadline');headline.setAttribute('aria-label',headline.textContent.trim().replace(/\s+/g,' '));
 const walker=document.createTreeWalker(headline,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 let index=0;
 for(const node of nodes){const fragment=document.createDocumentFragment();for(const word of node.textContent.split(/(\s+)/)){if(!word.trim()){fragment.append(word);continue}const span=document.createElement('span');span.className='about__word';span.textContent=word;span.style.setProperty('--delay',(index++*35)+'ms');fragment.append(span)}node.replaceWith(fragment)}
 observer.observe(headline);
}
