import {follow} from './motion.js';
export function sequence(reduce){
 const hero=document.querySelector('#hero'),origin=hero.querySelector('.hero__origin'),stats=origin.firstElementChild,section=document.querySelector('.sequence'),pin=section.firstElementChild,type=pin.querySelector('.sequence__type'),slots=[...pin.querySelectorAll('.sequence__slot,.sequence__card')];
 const greetings=[...hero.querySelectorAll('.intro-line')],fine=matchMedia('(hover:hover) and (pointer:fine)');
 let active=true,frame=0,rx=0,ry=0;
 const clamp=n=>Math.max(0,Math.min(1,n));
 let previousTime=0, travel=null, tiltX=0, tiltY=0;
 function paint(now){
  frame=0;if(!active||reduce.matches){previousTime=0;travel=null;return}
  const rect=section.getBoundingClientRect(),box=pin.getBoundingClientRect(),source=origin.getBoundingClientRect();
  const widths=slots.map(slot=>slot.offsetWidth);
  const elapsed=previousTime ? now-previousTime : 16;
  const target=1-rect.top/box.height;
  travel=follow(travel,target,elapsed,.0001);
  tiltX=follow(tiltX,rx,elapsed,.005);
  tiltY=follow(tiltY,ry,elapsed,.005);
  const arrival=clamp(travel),phase=clamp((travel-1)*box.height/Math.max(1,rect.height-box.height));
  const ease=arrival*arrival*(3-2*arrival);
  const angle=phase*(slots.length-1)*2*Math.PI/slots.length;
  slots.forEach((slot,i)=>{
   const a=i*2*Math.PI/slots.length-angle,z=Math.cos(a),k=.7+.3*z,x=Math.min(box.width*.34,(box.width-widths[i]*.68)/2)*Math.sin(a),rot=-Math.sin(a)*70;
   const opacity=clamp((z+.65)*1.8);
   if(i){slot.style.transform='translate(-50%,-50%) translateX('+x+'px) scale('+k+') perspective(900px) rotateY('+rot+'deg)';slot.style.opacity=opacity;slot.style.zIndex=Math.round(10+7*z);return}
   const dx=(box.left+box.width*.5+x-source.left-source.width*.5)*ease,dy=(box.top+box.height*.5-source.top-source.height*.5)*ease;
   stats.style.transform='translate('+dx+'px,'+dy+'px) scale('+(1+(widths[i]/source.width*k-1)*ease)+') perspective(900px) rotateX('+(tiltX*(1-ease))+'deg) rotateY('+(rot*ease+tiltY*(1-ease))+'deg)';
   stats.style.opacity=1-ease+opacity*ease;
  });
  type.style.transform='translate('+(-phase*box.width*.65)+'px,-50%)';
  const settling=travel!==target || tiltX!==rx || tiltY!==ry;
  previousTime=settling ? now : 0;
  if(settling)queue();
 }
 function queue(){if(active&&!frame)frame=requestAnimationFrame(paint)}
 function configure(){travel=null;previousTime=0;tiltX=tiltY=rx=ry=0;document.body.classList.toggle('is-cinematic',!reduce.matches);if(reduce.matches){stats.style.transform='';stats.style.opacity=''}queue()}
 if('IntersectionObserver'in window){const seen=new Set();const io=new IntersectionObserver(entries=>{for(const e of entries){if(e.target===hero)hero.classList.toggle('hero--offscreen',!e.isIntersecting);if(e.isIntersecting)seen.add(e.target);else seen.delete(e.target)}active=seen.size>0;if(!active){travel=null;previousTime=0}queue()},{rootMargin:'120px'});io.observe(hero);io.observe(section)}
 origin.addEventListener('pointermove',e=>{if(!fine.matches||reduce.matches)return;const b=origin.getBoundingClientRect();ry=6*(2*(e.clientX-b.left)/b.width-1);rx=-6*(2*(e.clientY-b.top)/b.height-1);queue()},{passive:true});
 origin.addEventListener('pointerleave',()=>{ry=rx=0;queue()});
 // Each original phrase remains available once to assistive technology.
 for (const row of greetings) {
  const phrase = document.createElement('span');
  phrase.className = 'intro-line__phrase';
  phrase.append(...row.childNodes);
  row.append(phrase);
  // The viewport is at most 32rem wide, and each phrase occupies at least 16rem.
  for (let copy = 0; copy < 2; copy++) {
   const repeat = phrase.cloneNode(true);
   repeat.setAttribute('aria-hidden', 'true');
   row.append(repeat);
  }
 }
 if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>stats.classList.toggle('hero-stats--live',entry.isIntersecting)).observe(stats);
 }else stats.classList.add('hero-stats--live');
 document.fonts.ready.then(queue);window.addEventListener('resize',queue);window.addEventListener('scroll',queue,{passive:true});reduce.addEventListener('change',configure);configure();
}
