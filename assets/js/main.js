import {navTheme} from './modules/nav-theme.js';
import {counters} from './modules/counter.js';
import {reveal, workflowCases} from './modules/reveal.js';
import {marquee} from './modules/marquee.js';
import {lightbox} from './modules/lightbox.js';
import {hscroll} from './modules/hscroll.js';
import {sequence} from './modules/sequence.js';
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
navTheme();counters(reduce);reveal(reduce);workflowCases();marquee();lightbox();hscroll(reduce);sequence(reduce);
const tabs=[...document.querySelectorAll('.impact-tab')],panels=[...document.querySelectorAll('.impact-panel')],bill=document.querySelector('.impact__bill');
function activate(index,focus=false){
 tabs.forEach((tab,i)=>{const active=i===index;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;tab.classList.toggle('is-active',active);tab.classList.toggle('is-right',i===(index+1)%3);panels[i].hidden=!active});
 bill.textContent=tabs[index].firstChild.textContent.trim();
 if(!reduce.matches&&bill.animate)bill.animate([{opacity:.25,transform:'translateX(8%)'},{opacity:1,transform:'none'}],{duration:340});
 if(focus)tabs[index].focus();
}
const group=document.querySelector('.impact-tabs');
group.addEventListener('click',e=>{const tab=e.target.closest('button');if(tab)activate(tabs.indexOf(tab))});
group.addEventListener('keydown',e=>{const i=tabs.indexOf(e.target);const next={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];if(next!==undefined){e.preventDefault();activate(next,true)}});
activate(0);
const copy=document.querySelector('.copy');
if(navigator.clipboard?.writeText){copy.hidden=false;copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('ahreum0zu@naver.com');copy.nextElementSibling.textContent='복사했어요.'}catch{copy.nextElementSibling.textContent='이메일 주소를 선택해 복사해 주세요.'}})}
const topControl=document.getElementById('toTopBtn');const hero=document.getElementById('hero');
if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>topControl.classList.toggle('is-available',!entry.isIntersecting)).observe(hero);
topControl.addEventListener('click',()=>{document.querySelector('.brand').focus({preventScroll:true});window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'})});

const contact = document.querySelector('.appeal-section');
const sculpture = contact.querySelector('.contact__travel');
const explore = contact.querySelector('.contact__explore');
const tapLayer = explore.querySelector('.contact__tap');
let tapMotion;
const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
const tilt = sculpture.querySelector('.contact__tilt');
let contactFrame = 0, contactVisible = false, pointer = null;
let previousTime = 0, measure = true, progress = null, pitch = 0, yaw = 0;
let targetProgress = 0, targetPitch = 0, targetYaw = 0;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function renderContact(time) {
  contactFrame = 0;
  if (measure) {
    const rect = contact.getBoundingClientRect();
    targetProgress = clamp((innerHeight - rect.top) / (innerHeight + rect.height), 0, 1);
    const hit = pointer && explore.getBoundingClientRect();
    targetPitch = hit ? clamp(4 - 8 * (pointer.y - hit.top) / hit.height, -4, 4) : 0;
    targetYaw = hit ? clamp(8 * (pointer.x - hit.left) / hit.width - 4, -4, 4) : 0;
    measure = false;
  }
  const elapsed = previousTime ? Math.min(time - previousTime, 50) : 16;
  previousTime = time;
  const blend = 1 - Math.exp(-elapsed / 100);
  progress = progress === null ? targetProgress : progress + (targetProgress - progress) * blend;
  pitch += (targetPitch - pitch) * blend;
  yaw += (targetYaw - yaw) * blend;
  sculpture.style.transform = `translateY(${4 - 8 * progress}vh) rotate(${12 + 28 * progress}deg) scale(${.95 + .1 * progress})`;
  // The visible lower rim is about 37% of the image height below its centre.
  explore.style.setProperty('--rim-y', (50 + 37 * (.95 + .1 * progress)) + '%');
  explore.style.setProperty('--travel-y', (4 - 8 * progress) + 'vh');
  tilt.style.setProperty('--contact-x', pitch + 'deg');
  tilt.style.setProperty('--contact-y', yaw + 'deg');
  if (Math.abs(progress - targetProgress) > .0001 || Math.abs(targetPitch - pitch) + Math.abs(targetYaw - yaw) > .005) {
    contactFrame = requestAnimationFrame(renderContact);
  } else {
    previousTime = 0;
  }
}
function queueContact() {
  measure = true;
  if (!contactFrame) contactFrame = requestAnimationFrame(renderContact);
}
function moveContact(e) {
  if (e.pointerType === 'touch') return;
  pointer = e.type === 'pointerleave' ? null : {x:e.clientX, y:e.clientY};
  queueContact();
}
function syncContact() {
  cancelAnimationFrame(contactFrame);
  contactFrame = 0;
  pointer = null;
  previousTime = pitch = yaw = 0;
  progress = null;
  tilt.style.removeProperty('--contact-x');
  tilt.style.removeProperty('--contact-y');
  sculpture.style.removeProperty('transform');
  const active = contactVisible && !reduce.matches;
  explore.disabled = reduce.matches;
  if (!active) {
    tapMotion?.cancel();
    explore.style.removeProperty('--rim-y');
    explore.style.removeProperty('--travel-y');
  }
  explore.classList.toggle('is-visible', active);
  if (active) explore.classList.add('has-entered');
  for (const type of ['pointermove','pointerleave'])
    explore[active && finePointer.matches ? 'addEventListener' : 'removeEventListener'](type, moveContact);
  for (const type of ['scroll','resize'])
    window[active ? 'addEventListener' : 'removeEventListener'](type, queueContact, {passive:true});
  if (active) queueContact();
}
explore.addEventListener('click', () => {
  if (explore.disabled || !contactVisible || !tapLayer.animate) return;
  tapMotion?.cancel();
  tapMotion = tapLayer.animate([
    {transform:'none'}, {transform:'rotate(-5deg) scale(1.025)', offset:.46}, {transform:'none'}
  ], {duration:460, easing:'ease-in-out'});
});
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    contactVisible = entry.isIntersecting;
    syncContact();
  }).observe(explore);
} else {
  contactVisible = true;
  syncContact();
}
finePointer.addEventListener('change', syncContact);
reduce.addEventListener('change', syncContact);
