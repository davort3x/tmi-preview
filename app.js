const menu=document.querySelector('#menu'), opener=document.querySelector('#openMenu');
let outside=false;
opener.onclick=()=>menu.showModal();
const beyond=e=>{const r=menu.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom};
menu.onpointerdown=e=>outside=beyond(e);
menu.onpointercancel=()=>outside=false;
menu.onclick=e=>{if(e.target.closest('button,a')||(outside&&beyond(e)))menu.close();outside=false};
matchMedia('(min-width:1080px)').onchange=e=>{if(e.matches)menu.close()};
document.querySelector('form')?.addEventListener('submit',event=>{
 event.preventDefault();
 const f=new FormData(event.currentTarget);
 const lines=['Név','Email cím','Telefonszám','Üzenet'].map(k=>k+': '+f.get(k));
 const choices=f.getAll('Szolgáltatás');if(choices.length)lines.unshift('Szolgáltatások: '+choices.join(', '));
 location.href='mailto:info@tminet.hu?subject=TMI%20%7C%20Aj%C3%A1nlatk%C3%A9r%C3%A9s&body='+encodeURIComponent(lines.join('\r\n'));
});
const header=document.querySelector('header');
function pin(){header.classList.toggle('fixed',scrollY>28)}
addEventListener('scroll',pin,{passive:true});pin();
if(document.querySelector('#inquiry')?.elements){
 const picks=[...document.querySelectorAll('.pick input')],box=document.querySelector('.selected'),output=box.querySelector('div');
 function sync(){
  output.replaceChildren();
  picks.forEach(p=>{
   p.closest('.pick').querySelector('a').hidden=!p.checked;
   p.nextElementSibling.textContent=p.checked?'Hozzáadva az ajánlatkéréshez':'Hozzáadás az ajánlatkéréshez';
   if(!p.checked)return;
   const chip=document.createElement('button');chip.type='button';chip.textContent=p.value;chip.setAttribute('aria-label',p.value+' eltávolítása');
   chip.onclick=()=>{p.checked=false;sync();(output.firstElementChild||document.querySelector('[name="Név"]')).focus()};output.append(chip)
  });box.hidden=!output.childElementCount;
 }
 picks.forEach(p=>{p.closest('.pick').hidden=false;p.onchange=sync});sync();addEventListener('pageshow',sync);
 if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const observer=new IntersectionObserver(entries=>entries.forEach(item=>{if(item.isIntersecting){item.target.classList.add('arrived');observer.unobserve(item.target)}}),{threshold:.07});
 document.querySelectorAll('.feature figure,.about h2,.services h2,.sectors,.numbers b').forEach(x=>observer.observe(x));
 }
}


// TETT Motion · scroll-driven fit-out
if(document.getElementById('kavezo')){
 const motion=matchMedia('(min-height:480px) and (prefers-reduced-motion:no-preference)');
 const clamp=v=>Math.min(1,Math.max(0,v));
 function mountMotion(root){
  const stage=root.querySelector('[data-tm-stage]'),panels=stage.querySelectorAll('[data-tm-panel]');
  const notes=stage.querySelector('.lab,.notes'),built=panels[2];
  const groups=[...panels[1].querySelectorAll('svg>g')].filter(g=>g!==notes).map((g,i,list)=>{
    const at=parseFloat(g.style.getPropertyValue('--at')),duration=parseFloat(g.style.getPropertyValue('--dur'));
    return {g,start:isNaN(at) ? .055+i*.24/list.length:.045+(at-.85)*.11,duration:duration?duration*.125:.2};
  });
  const intro=root.querySelector('.intro');
  let last=-1;
  function paint(p){
    if(last===p)return;last=p;
    if(intro){
      const t=clamp(p/.20);
      const fade=t*t*(3-2*t);
      intro.style.opacity=1-fade;
      intro.style.visibility=fade===1?'hidden':'visible';
      intro.style.transform='translateY('+(-28*fade)+'px)';
    }
    // First screen: finish fading the copy, hold the bare room, then draw.
    if(intro)p=clamp((p-.20)/.80);
    {
      const ink=clamp((p-.04)/.33);
      panels[1].style.opacity=ink;
      built.style.setProperty('--draft',clamp((p-.29)/.21)*.38);
    }
    const reveal=clamp((p-.57)/.38);
    built.style.opacity=p>.28?'1':'0';
    built.style.setProperty('--edge',(114*reveal-7)+'%');

    if(notes)notes.style.opacity=clamp((p-.38)/.1);
    for(const {g,start,duration} of groups){
      const q=clamp((p-start)/duration);
      g.style.visibility=q?'visible':'hidden';g.style.strokeDashoffset=1-q;
    }

  }
  root.setAttribute('data-tm-ready','');
  let start,travel;
  return {
   measure(){
    start=root.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(stage).top)||0);
    travel=Math.max(1,root.offsetHeight-stage.offsetHeight);
   },
   render(y){
    const p=clamp((y-start)/travel);
    paint(motion.matches?p:(intro?0:1))
   }
  };
 }
 const scenes=Array.from(document.querySelectorAll('[data-tm]'),mountMotion);
 let frame=0;
 function update(){frame=0;const y=scrollY;for(const scene of scenes)scene.render(y)}
 function schedule(){if(!frame&&motion.matches)frame=requestAnimationFrame(update)}
 function measure(){for(const scene of scenes)scene.measure();update()}
 measure();
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',measure);
 addEventListener('pageshow',measure);
 motion.addEventListener('change',measure);
 if('ResizeObserver' in window)new ResizeObserver(measure).observe(document.body);
 function openTarget(){const t=document.getElementById(location.hash.slice(1));if(t?.matches('details'))t.open=true}
 addEventListener('hashchange',openTarget);openTarget();
}

const ribbon=document.getElementById('partner-strip');
if(ribbon){
 const reel=ribbon.firstElementChild,brands=reel.firstElementChild;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const duplicate=brands.cloneNode(true);
 duplicate.setAttribute('aria-hidden','true');
 const names=[...brands.children].map(cell=>cell.querySelector('img')?.alt||cell.innerText.replace(/\s+/g,' ')).join(', ');
 function configure(){
  if(reduced.matches){
   duplicate.remove();ribbon.classList.remove('moving');ribbon.setAttribute('role','region');
   ribbon.removeAttribute('aria-pressed');ribbon.setAttribute('aria-label','Referenciák');
  }else{
   ribbon.scrollLeft=0;reel.append(duplicate);ribbon.classList.add('moving');
   ribbon.setAttribute('role','button');ribbon.setAttribute('aria-pressed','false');
   ribbon.setAttribute('aria-label','Logók mozgásának szüneteltetése. '+names);
  }
 }
 function toggle(){if(!reduced.matches)ribbon.setAttribute('aria-pressed',String(ribbon.getAttribute('aria-pressed')!=='true'))}
 ribbon.addEventListener('click',toggle);
 ribbon.addEventListener('keydown',e=>{if(!reduced.matches&&!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();toggle()}});
 reduced.addEventListener('change',configure);configure();
}
