(() => {
  const gallery = document.querySelector('.fan-gallery');
  if (!gallery) return;
  const cards = [...gallery.querySelectorAll('.fan-card')];
  const stage = gallery.querySelector('.fan-stage');
  const status = gallery.querySelector('.gallery-status');
  const link = gallery.querySelector('.gallery-link');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'gallery-autoplay';
  gallery.querySelector('.gallery-controls').append(toggle);
  let active = 0, timer, visible = false, hovering = false, focused = false, paused = motion.matches;
  const positions = {
    '-2':['-75%','-12deg',1], '-1':['-37%','-6deg',2],
    '0':['0%','0deg',5], '1':['37%','6deg',2], '2':['75%','12deg',1]
  };
  function select(index, manual = false) {
    active = (index + cards.length) % cards.length;
    cards.forEach((card,i) => {
      let offset = (i - active + cards.length) % cards.length;
      if (offset > Math.floor(cards.length/2)) offset -= cards.length;
      const [x,r,z] = positions[offset];
      card.style.setProperty('--x',x);
      card.style.setProperty('--r',r);
      card.style.setProperty('--z',z);
      card.setAttribute('aria-pressed',String(i === active));
    });
    status.setAttribute('aria-live', manual ? 'polite' : 'off');
    status.textContent = String(active+1).padStart(2,'0') + ' / ' + String(cards.length).padStart(2,'0') + ' · ' + cards[active].dataset.title;
    link.href = cards[active].dataset.href;
    if (manual) schedule();
  }
  function updateToggle() {
    const en = paused ? 'Play slideshow' : 'Pause slideshow';
    const zh = paused ? '播放轮播' : '暂停轮播';
    toggle.dataset.en = en;
    toggle.dataset.zh = zh;
    toggle.textContent = document.documentElement.lang.startsWith('zh') ? zh : en;
  }
  function schedule() {
    clearTimeout(timer);
    if (!paused && visible && !hovering && !focused && !document.hidden) {
      timer = setTimeout(() => { select(active+1); schedule(); }, 4500);
    }
  }
  cards.forEach((card,i) => card.addEventListener('click', () => select(i,true)));
  gallery.querySelector('.gallery-prev').addEventListener('click', () => select(active-1,true));
  gallery.querySelector('.gallery-next').addEventListener('click', () => select(active+1,true));
  toggle.addEventListener('click', () => { paused = !paused; updateToggle(); schedule(); });
  gallery.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); select(active + (e.key === 'ArrowRight' ? 1 : -1),true);
    }
  });
  let startX = null, startY = null;
  stage.addEventListener('pointerdown', e => { startX=e.clientX; startY=e.clientY; });
  stage.addEventListener('pointerup', e => {
    if (startX !== null) {
      const dx=e.clientX-startX, dy=e.clientY-startY;
      if (Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)) select(active + (dx<0?1:-1),true);
    }
    startX=null;
  });
  stage.addEventListener('pointercancel', () => { startX=null; });
  gallery.addEventListener('pointerenter', e => { if(e.pointerType==='mouse'){hovering=true;schedule();} });
  gallery.addEventListener('pointerleave', e => { if(e.pointerType==='mouse'){hovering=false;schedule();} });
  gallery.addEventListener('focusin', () => { focused=true;schedule(); });
  gallery.addEventListener('focusout', () => requestAnimationFrame(() => { focused=gallery.contains(document.activeElement);schedule(); }));
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => { if(motion.matches){paused=true;updateToggle();schedule();} });
  const observer = new IntersectionObserver(entries => { visible=entries[0].isIntersecting;schedule(); }, {threshold:.25});
  observer.observe(gallery);
  select(0);
  updateToggle();
})();
