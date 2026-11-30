export function lightbox(){
 const gallery=document.querySelector('#workflow'),dialog=document.querySelector('#workflowVisualModal'),img=dialog.querySelector('img');
 let buttons=[],index=0,trigger,offset;
 function display(n){index=(n+buttons.length)%buttons.length;const data=buttons[index].dataset;img.src=data.image;img.alt=data.title;dialog.querySelector(".workflow-visual-modal__meta").hidden=!data.role;for(const key of ['title','category','desc','role'])dialog.querySelector('#workflowModal'+key[0].toUpperCase()+key.slice(1)).textContent=data[key] || ''}
 img.addEventListener('load',()=>{
   if(dialog.open && img.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches)
     img.animate([{opacity:.4},{opacity:1}],{duration:200,easing:'ease-out'});
 });
 gallery.addEventListener('click',e=>{const b=e.target.closest('[data-image]');if(!b)return;if(!dialog.showModal){window.open(b.dataset.image,'_blank','noopener');return}buttons=[...b.closest(".workflow-gallery,[data-workflow-group]").querySelectorAll("[data-image]")];dialog.querySelectorAll("[data-step]").forEach(step=>step.hidden=buttons.length<2);trigger=b;display(buttons.indexOf(b));offset=scrollY;Object.assign(document.body.style,{position:'fixed',top:-offset+'px',width:'100%'});dialog.showModal();dialog.querySelector('[data-modal-close]').focus()});
 dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('[data-modal-close]'))dialog.close();else if(e.target.closest('[data-step]'))display(index+Number(e.target.closest('[data-step]').dataset.step))});
 dialog.addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();display(index+(e.key==='ArrowRight'?1:-1))}});
 dialog.addEventListener('close',()=>{Object.assign(document.body.style,{position:'',top:'',width:''});scrollTo(0,offset);trigger?.focus({preventScroll:true})});
}
