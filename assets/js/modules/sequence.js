import {follow} from './motion.js';
export function sequence(reduce){
 const hero=document.querySelector('#hero'),origin=hero.querySelector('.hero__origin'),stats=origin.firstElementChild,section=document.querySelector('.sequence'),pin=section.firstElementChild,slots=[...pin.querySelectorAll('.sequence__slot,.sequence__card')];
 const greetings=[...hero.querySelectorAll('.intro-line')],fine=matchMedia('(hover:hover) and (pointer:fine)');
 const mobileHero=matchMedia('(max-width:767px)');
 const separateHeading=matchMedia('(max-width:1024px)');
 const heading=pin.querySelector('.sequence__type');
 const shortScreen=matchMedia("(max-height: 580px)");
 let active=true,frame=0,rx=0,ry=0;
 const clamp=n=>Math.max(0,Math.min(1,n));
 let previousTime=0, travel=null, tiltX=0, tiltY=0;
 function paint(now){
  frame=0;if(!active||reduce.matches||shortScreen.matches){previousTime=0;travel=null;return}
  const rect=section.getBoundingClientRect(),box=pin.getBoundingClientRect(),source=origin.getBoundingClientRect();
  const mobileLayout=separateHeading.matches;
  const destination=mobileLayout ? slots[0].getBoundingClientRect() : null;
  const headingBottom=mobileLayout ? heading.getBoundingClientRect().bottom : 0;
  const widths=slots.map(slot=>slot.offsetWidth);
  const elapsed=previousTime ? now-previousTime : 16;
  const entryDistance=mobileLayout && rect.top>0 ? Math.min(box.height,rect.top+window.scrollY) : box.height;
  const target=1-rect.top/Math.max(1,entryDistance);
  travel=follow(travel,target,elapsed,.0001);
  tiltX=follow(tiltX,rx,elapsed,.005);
  tiltY=follow(tiltY,ry,elapsed,.005);
  const arrival=clamp(travel),phase=clamp((travel-1)*box.height/Math.max(1,rect.height-box.height));
  const ease=arrival*arrival*(3-2*arrival);
  // Give each front-facing card a reading interval before the next turn.
  const position=phase*(slots.length-.4);
  const step=Math.min(slots.length-1,Math.floor(position));
  const turn=clamp((position-step-.36)/.64);
  const angle=(step+turn*turn*(3-2*turn))*2*Math.PI/slots.length;
  slots.forEach((slot,i)=>{
   const a=i*2*Math.PI/slots.length-angle,z=Math.cos(a),k=.7+.3*z,x=Math.min(box.width*.34,(box.width-widths[i]*.68)/2)*Math.sin(a),rot=-Math.sin(a)*70;
   const opacity=clamp((z+.65)*1.8);
   if(i){slot.style.transform='translate(-50%,-50%) translateX('+x+'px) scale('+k+') perspective(900px) rotateY('+rot+'deg)';slot.style.opacity=opacity;slot.style.zIndex=Math.round(10+7*z);return}
   let dx,dy,scale;
   if (destination) {
    // Interpolate the two border boxes; reserve scale for the carousel's depth.
    const width=source.width+(destination.width-source.width)*ease;
    const height=source.height+(destination.height-source.height)*ease;
    dx=(destination.left-source.left+x)*ease;
    dy=(destination.top-source.top)*ease;
    scale=1+(k-1)*ease;
    stats.style.setProperty('--moving-card-width',width+'px');
    stats.style.setProperty('--moving-card-height',height+'px');
    const top=source.top+dy+height*(1-scale)/2;
    heading.style.setProperty('--heading-opacity',clamp((top-headingBottom)/16));
   } else {
    dx=(box.left+box.width*.5+x-source.left-source.width*.5)*ease;
    dy=(box.top+box.height*.5-source.top-source.height*.5)*ease;
    scale=1+(widths[i]/source.width*k-1)*ease;
   }
   stats.style.transform='translate('+dx+'px,'+dy+'px) scale('+scale+') perspective(900px) rotateX('+(tiltX*(1-ease))+'deg) rotateY('+(rot*ease+tiltY*(1-ease))+'deg)';
   const heroOpacity=1-ease+clamp((z-.55)/.45)*ease;
   stats.style.opacity=heroOpacity;
   stats.style.pointerEvents=heroOpacity===0 ? "none" : "";
  });
  const settling=travel!==target || tiltX!==rx || tiltY!==ry;
  previousTime=settling ? now : 0;
  if(settling)queue();
 }
 function queue(){if(active&&!frame)frame=requestAnimationFrame(paint)}
 if ('ResizeObserver' in window) {
  const geometry=new ResizeObserver(queue);
  geometry.observe(origin);
  geometry.observe(slots[0]);
 }
 function configure(){travel=null;previousTime=0;tiltX=tiltY=rx=ry=0;document.body.classList.toggle('is-cinematic',!reduce.matches&&!shortScreen.matches);if(reduce.matches||shortScreen.matches){stats.style.transform='';stats.style.opacity='';stats.style.pointerEvents=''}queue()}
 if('IntersectionObserver'in window){const seen=new Set();const io=new IntersectionObserver(entries=>{for(const e of entries){if(e.target===hero)hero.classList.toggle('hero--offscreen',!e.isIntersecting);if(e.isIntersecting)seen.add(e.target);else seen.delete(e.target)}active=seen.size>0;if(!active){travel=null;previousTime=0}queue()},{rootMargin:'120px'});io.observe(hero);io.observe(section)}
 origin.addEventListener('pointermove',e=>{if(!fine.matches||reduce.matches)return;const b=origin.getBoundingClientRect();ry=6*(2*(e.clientX-b.left)/b.width-1);rx=-6*(2*(e.clientY-b.top)/b.height-1);queue()},{passive:true});
 origin.addEventListener('pointerleave',()=>{ry=rx=0;queue()});
 // Each original phrase remains available once to assistive technology.
 for (const row of greetings) {
  const phrase = document.createElement('span');
  phrase.className = 'intro-line__phrase';
  phrase.append(...row.childNodes);
  row.append(phrase);
 }
 const greetingBox = hero.querySelector('.intro-wrap');
 const headline = hero.querySelector('#traits');
 const header = document.querySelector('.site-header');
 const ending = document.createRange();
 ending.selectNodeContents(headline.querySelector('.trait:last-child strong'));

 function sizeGreetings() {
  const lines = ending.getClientRects();
  if (!lines.length) return;
  const bounds = headline.getBoundingClientRect();
  const width = mobileHero.matches ? bounds.width : lines[lines.length - 1].right - bounds.left;
  if (separateHeading.matches) {
   hero.style.setProperty('--hero-header-bottom', header.getBoundingClientRect().bottom + 'px');
  }
  greetingBox.style.setProperty('--greeting-width', width + 'px');
  for (const row of greetings) {
   const phrase = row.firstElementChild;
   const stride = phrase.getBoundingClientRect().width;
   if (!stride) continue;
   row.style.setProperty('--phrase-width', stride + 'px');
   const count = reduce.matches ? 1 : 1 + Math.ceil(width / stride);
   while (row.children.length > count) row.lastElementChild.remove();
   while (row.children.length < count) {
    const repeat = phrase.cloneNode(true);
    repeat.setAttribute('aria-hidden', 'true');
    row.append(repeat);
   }
  }
 }
 if ('ResizeObserver' in window) {
  const observer = new ResizeObserver(sizeGreetings);
  observer.observe(headline);
  observer.observe(header);
  for (const row of greetings) observer.observe(row.firstElementChild);
 } else window.addEventListener('resize', sizeGreetings);
 document.fonts.ready.then(sizeGreetings);
 reduce.addEventListener('change', sizeGreetings);
 sizeGreetings();
 if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>stats.classList.toggle('hero-stats--live',entry.isIntersecting)).observe(stats);
 }else stats.classList.add('hero-stats--live');
 document.fonts.ready.then(queue);window.addEventListener('resize',queue);window.addEventListener('scroll',queue,{passive:true});reduce.addEventListener('change',configure);shortScreen.addEventListener('change',configure);configure();
}
