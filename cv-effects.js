(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(matchMedia('(hover: hover) and (pointer: fine)').matches){
    const chick=document.createElement('div');chick.className='pixel-chick';
    chick.setAttribute('aria-hidden','true');
    chick.innerHTML=`<svg viewBox="0 0 24 24" shape-rendering="crispEdges" focusable="false">
      <g class="chick-body">
        <path fill="#65321c" d="M13 4h1V2h2v1h2v2h1v2h1v2h2v2h-2v2h-1v3h-2v2H9v-1H6v-2H4v-2H2V8h2v1h3V8h3V6h3z"/>
        <path fill="#ffbf39" d="M13 6h2V5h2v1h2v3h1v3h-1v3h-2v2h-7v-1H7v-2H5v-2H4v-2h2v1h3V9h2V7h2z"/>
        <path fill="#ffe17a" d="M11 8h3V6h3v2h-2v2h-4zM7 11h3v2h3v2H9v-1H7z"/>
        <path fill="#ee542b" d="M14 4V2h2v1h2v2h-4z"/>
        <path fill="#ff7428" d="M20 9h2v2h-2z"/>
        <path fill="#352316" d="M17 7h2v2h-2z"/>
        <path fill="#fff2ad" d="M17 7h1v1h-1z"/>
        <path fill="#e89a25" d="M10 11h3v2h2v2h-4v-1H9v-2h1z"/>
      </g>
      <g class="chick-leg chick-leg-a" fill="#e96a21"><path d="M10 17h2v3h2v1h-4z"/></g>
      <g class="chick-leg chick-leg-b" fill="#b64c18"><path d="M15 17h2v3h2v1h-4z"/></g>
    </svg>`;
    document.body.append(chick);
    let stop=0,lastX=null,frame=0,x=0,y=0;
    function paint(){frame=0;chick.style.transform='translate3d('+(x+12)+'px,'+(y+10)+'px,0)';}
    function move(e){
      if(e.pointerType!=='mouse')return;
      if(lastX!==null&&Math.abs(e.clientX-lastX)>1)chick.classList.toggle('faces-left',e.clientX<lastX);
      lastX=e.clientX;x=e.clientX;y=e.clientY;
      chick.classList.add('is-visible');
      if(!reduced.matches)chick.classList.add('is-running');
      clearTimeout(stop);stop=setTimeout(()=>chick.classList.remove('is-running'),140);
      if(!frame)frame=requestAnimationFrame(paint);
    }
    function hide(){clearTimeout(stop);chick.classList.remove('is-visible','is-running');lastX=null;}
    addEventListener('pointermove',move,{passive:true});
    document.documentElement.addEventListener('pointerleave',hide);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();});
  }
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
