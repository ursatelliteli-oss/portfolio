(() => {
  const sections=[...document.querySelectorAll('.cv-section')];
  if(!sections.length)return;
  const current=document.createElement('div');current.className='cv-current-section';
  current.setAttribute('aria-hidden','true');document.body.append(current);
  let pending=false;
  function update(){
    pending=false;let active=null;
    sections.forEach(section=>{if(section.getBoundingClientRect().top<=32)active=section;});
    if(active&&active.getBoundingClientRect().bottom>48){
      current.textContent=active.querySelector('h2')?.textContent||'';
      current.classList.add('is-visible');
    }else current.classList.remove('is-visible');
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(update);}}
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});update();
})();
