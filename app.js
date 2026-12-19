const menu=document.querySelector('#menu'),opener=document.querySelector('#openMenu');
const panel=menu.querySelector('.menu-panel');
const dismissArea=menu.querySelector('.dismiss-area');
function outside(e){return e.target===menu||e.target===dismissArea}
function dismiss(e){
 if(e.cancelable)e.preventDefault();
 closeMenu();
}
dismissArea?.addEventListener('pointerdown',dismiss);
dismissArea?.addEventListener('touchstart',dismiss,{passive:false});
dismissArea?.addEventListener('click',dismiss);
let down=null,closing=false,timer;
function finishMenu(){
 clearTimeout(timer);
 closing=false;
 menu.close();
 opener.setAttribute('aria-expanded','false');
}
function closeMenu(immediate=false){
 if(!menu.open)return;
 down=null;
 menu.classList.remove('shown');
 if(immediate||matchMedia('(prefers-reduced-motion: reduce)').matches)return finishMenu();
 if(closing)return;
 closing=true;
 timer=setTimeout(finishMenu,580);
}
menu.ontransitionend=e=>{
 if(closing&&e.target===panel&&e.propertyName==='transform')finishMenu();
};
opener.onclick=()=>{
 down=null;
 menu.showModal();
 menu.getBoundingClientRect();
 menu.classList.add('shown');
 opener.setAttribute('aria-expanded','true');
};
menu.oncancel=e=>{e.preventDefault();closeMenu()};
menu.onpointerdown=e=>{down=[e.clientX,e.clientY]};
menu.onpointercancel=()=>{down=null};
menu.addEventListener('touchend',e=>{
 if(!outside(e)||e.touches.length)return;
 if(e.cancelable)e.preventDefault();
 closeMenu();
},{passive:false});
menu.onpointerup=e=>{if(outside(e))closeMenu()};
menu.onclick=e=>{
 const tap=down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<16;
 down=null;
 if(outside(e)||tap||e.target.closest('button,a'))closeMenu();
};
matchMedia('(min-width:1080px)').onchange=e=>{if(e.matches)closeMenu(true)};
const language=document.querySelector('.languages a');
if(language?.href){
 const target=new URL(language.href);
 const sections=[...document.querySelectorAll('main section[id],main details[id]')];
 const checks=[...document.querySelectorAll('.pick input')];
 if(checks.length){
  const chosen=new URLSearchParams(location.search).get('services');
  if(chosen&&/^[1-4]{1,4}$/.test(chosen)){
   checks.forEach((c,i)=>c.checked=chosen.includes(String(i+1)));
   const clean=new URL(location.href);clean.searchParams.delete('services');
   history.replaceState(history.state,'',clean);
  }
 }
 function retain(){
  const selected=checks.map((c,i)=>c.checked?i+1:'').join('');
  if(selected)target.searchParams.set('services',selected);else target.searchParams.delete('services');
  const line=Math.min(innerHeight*.4,240);
  const active=sections.filter(s=>{const r=s.getBoundingClientRect();return r.top<=line&&r.bottom>line&&(!s.matches('details')||s.open)});
  const anchor=active.find(s=>'#'+s.id===location.hash)||active.pop()||sections.find(s=>{const b=s.getBoundingClientRect();return b.top>=0&&b.top<innerHeight*.55});
  target.hash=anchor&&anchor.id!=='uzlet'?anchor.id:'';
  language.href=target.href;
 }
 language.addEventListener('click',retain);
 language.addEventListener('focus',retain);
}
const inquiry=document.querySelector('#inquiry');
if(inquiry){
 const status=inquiry.querySelector('[role=status]'),send=inquiry.querySelector('button.btn');
 const fields=()=>{const f=new FormData(inquiry);return JSON.stringify({
  name:f.get('Név'),email:f.get('Email cím'),phone:f.get('Telefonszám'),
  message:f.get('Üzenet'),'Szolgáltatások':f.getAll('Szolgáltatás').join(', '),
  _gotcha:f.get('_gotcha')
 })};
 const idle=send.textContent;
 inquiry.addEventListener('submit',async event=>{
  event.preventDefault();
  if(send.disabled)return;
  const body=fields(),controller=new AbortController();
  send.disabled=true;send.textContent='Küldés…';status.textContent='';
  const timer=setTimeout(()=>controller.abort(),18000);
  try{
   const response=await fetch(inquiry.action,{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/json'},body,signal:controller.signal,credentials:'omit'});
   const result=await response.json();
   if(!response.ok||!result||result.errors?.length||result.error||result.ok===false)throw Error();
   if(fields()===body){
    inquiry.reset();
    document.querySelector('.pick input')?.dispatchEvent(new Event('change',{bubbles:true}));
   }
   status.textContent='Köszönjük! Üzenetét elküldtük.';
  }catch{
   status.textContent='A küldést nem sikerült megerősíteni. Kérjük, próbálja újra később.';
  }finally{
   clearTimeout(timer);send.disabled=false;send.textContent=idle;
  }
 });
}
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


// TETT Motion · automatic fit-out
if(document.getElementById('kavezo')){
 const motion=matchMedia('(prefers-reduced-motion:no-preference)');
 const clamp=v=>Math.min(1,Math.max(0,v));
 function mountMotion(root){
  const stage=root.querySelector('[data-tm-stage]'),panels=stage.querySelectorAll('[data-tm-panel]');
  const notes=stage.querySelector('.lab,.notes'),built=panels[2];
  const groups=[...panels[1].querySelectorAll('svg>g')].filter(g=>g!==notes).map((g,i,list)=>{
    const at=parseFloat(g.style.getPropertyValue('--at')),duration=parseFloat(g.style.getPropertyValue('--dur'));
    return {g,start:isNaN(at) ? .055+i*.24/list.length:.045+(at-.85)*.11,duration:duration?duration*.125:.2};
  });
  let last=-1;
  function paint(p){
    if(last===p)return;last=p;
    {
      const ink=clamp((p-.04)/.33);
      panels[1].style.opacity=ink;
    }
    const phase=clamp((p-.48)/.49), light=phase*phase*(3-2*phase);
    built.style.opacity=String(light);
    built.style.filter=phase>0&&phase<1?'saturate('+(.42+.58*light)+')':'none';
    if(notes)notes.style.opacity=clamp((p-.38)/.1);
    for(const {g,start,duration} of groups){
      const q=clamp((p-start)/duration);
      g.style.visibility=q?'visible':'hidden';g.style.strokeDashoffset=1-q;
    }

  }
  let elapsed=0,previous=null,frame=0,visible=false,done=false;
  const cafe=root.id==='kavezo';
  const bar=document.querySelector('header');
  let observer,barHeight=-1,started=false;
  function tick(now){
    if(previous!==null)elapsed+=Math.min(now-previous,100);
    previous=now;
    const p=clamp(elapsed/4800);
    paint(p);
    if(p<1)frame=requestAnimationFrame(tick);
    else done=true;
  }
  function sync(){
    cancelAnimationFrame(frame);
    previous=null;
    if(!motion.matches){paint(1);return}
    if(done)return;
    paint(clamp(elapsed/4800));
    if(visible&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function watch(){
    const height=bar?Math.ceil(bar.getBoundingClientRect().height):0;
    if(height===barHeight)return;
    barHeight=height;
    observer?.disconnect();
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting){
          elapsed=0;started=false;done=false;
        }
        if(entry.isIntersecting&&entry.intersectionRatio>=(cafe ? .75 : .2))started=true;
        visible=started&&entry.isIntersecting&&entry.intersectionRatio>=.2;
      }
      sync();
    },{rootMargin:'-'+height+'px 0px 0px 0px',threshold:cafe?[0,.2,.75]:[0,.2]});
    observer.observe(cafe?stage.querySelector('.viewport'):root);
  }
  paint(0);
  root.setAttribute('data-tm-ready','');
  watch();
  if(bar&&'ResizeObserver' in window)new ResizeObserver(watch).observe(bar);
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
  sync();
 }
 if('IntersectionObserver' in window)document.querySelectorAll('[data-tm]').forEach(mountMotion);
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
