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
  ogqTimeline(workflow.querySelector('#ogq-story'));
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

function ogqTimeline(story) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const chapters = [...story.querySelectorAll('.ogq__chapter')];
  const links = [...story.querySelectorAll('.ogq__link')];
  const pipeline = story.querySelector('.ogq__pipeline');
  const steps = [...pipeline.children];
  const clips = [...story.querySelectorAll('[data-motion]')];
  const pause = story.querySelector('.ogq__pause');
  const visibleClips = new Set();
  let paused = false, visible = false, frame = 0;
  let chapterOffsets = [], linkOffsets = [], pipeOffset = 0, pipeHeight = 0;
  const clamp = value => Math.max(0, Math.min(1, value));
  function measure() {
    const origin = story.getBoundingClientRect().top;
    chapterOffsets = chapters.map(el => el.getBoundingClientRect().top - origin);
    const box = pipeline.getBoundingClientRect();
    pipeOffset = box.top - origin;
    pipeHeight = box.height;
    linkOffsets = links.map((link, index) => {
      const r = link.getBoundingClientRect(), h = r.height, w = r.width;
      const mobile = matchMedia('(max-width:767px)').matches;
      const start = mobile ? 14 : w * (index % 2 ? .77 : .29);
      const end = mobile ? 14 : w * (index % 2 ? .29 : .77);
      const mid = h / 2, bend = mobile ? 0 : Math.min(10, h / 5);
      const dir = end > start ? 1 : -1;
      const d = `M ${start} 0 V ${mid-bend} Q ${start} ${mid} ${start+dir*bend} ${mid} H ${end-dir*bend} Q ${end} ${mid} ${end} ${mid+bend} V ${h-5}`;
      link.querySelector('.ogq__dots').setAttribute('d',d);
      link.querySelector('.ogq__ink').setAttribute('d',d);
      link.querySelector('.ogq__tip').setAttribute('d',`M ${end-4} ${h-10} l 4 5 4 -5`);
      return {top:r.top-origin, height:h, ink:link.querySelector('.ogq__ink'), tip:link.querySelector('.ogq__tip')};
    });
    paint();
  }
  function paint() {
    frame = 0;
    const cursor = innerHeight * .66 - story.getBoundingClientRect().top;
    const chapter = Math.max(0, chapterOffsets.filter(y=>y<=cursor).length-1);
    chapters.forEach((el,i) => {
      if (i===chapter) el.setAttribute('aria-current','step');
      else el.removeAttribute('aria-current');
    });
    for (const line of linkOffsets) {
      const progress = reduce.matches ? 1 : clamp((cursor-line.top)/Math.max(line.height,1));
      line.ink.style.strokeDashoffset = String(1-progress);
      line.tip.style.opacity = String(progress >= .98 ? 1 : 0);
    }
    const step = Math.min(steps.length-1, Math.floor(clamp((cursor-pipeOffset)/Math.max(pipeHeight,1))*steps.length));
    steps.forEach((el,i)=>el.classList.toggle('is-current', !reduce.matches && i===step && chapter===2));
  }
  function queue() { if (!frame) frame = requestAnimationFrame(paint); }
  function syncScroll() {
    window.removeEventListener('scroll',queue);
    if (visible) window.addEventListener('scroll',queue,{passive:true});
    queue();
  }
  function syncClips() {
    pause.hidden = reduce.matches;
    pause.textContent = paused ? '모션 재생' : '모션 일시정지';
    for (const clip of clips) {
      const url = visibleClips.has(clip) && !paused && !reduce.matches ? clip.dataset.motion : clip.dataset.poster;
      if (clip.getAttribute('src') !== url) clip.setAttribute('src',url);
    }
  }
  clips.forEach(clip=>{clip.dataset.poster=clip.getAttribute('src')});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;syncScroll()}).observe(story);
    const playback = new IntersectionObserver(entries=>{
      for (const {target,isIntersecting} of entries) {
        if (isIntersecting) visibleClips.add(target); else visibleClips.delete(target);
      }
      syncClips();
    });
    clips.forEach(clip=>playback.observe(clip));
  } else {
    clips.forEach(clip=>visibleClips.add(clip));
    visible = true;
    syncScroll();
  }
  pause.addEventListener('click',()=>{paused=!paused;syncClips()});
  reduce.addEventListener('change',()=>{syncClips();queue()});
  if ('ResizeObserver' in window) {
    const size = new ResizeObserver(measure);
    [story,pipeline,...chapters].forEach(el=>size.observe(el));
  } else window.addEventListener('resize',measure);
  syncClips();
  measure();
}
