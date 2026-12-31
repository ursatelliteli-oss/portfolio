(() => {
  const gallery = document.querySelector('.fan-gallery');
  if (!gallery) return;
  const cards = [...gallery.querySelectorAll('.fan-card')];
  const stage = gallery.querySelector('.fan-stage');
  const status = gallery.querySelector('.gallery-status');
  const link = gallery.querySelector('.gallery-link');
  let active = 0, scrollTimer;
  function select(index, scroll = true) {
    active = (index + cards.length) % cards.length;
    cards.forEach((card,i) => card.setAttribute('aria-pressed', String(i === active)));
    status.textContent = String(active+1).padStart(2,'0') + ' / ' + String(cards.length).padStart(2,'0') + ' · ' + cards[active].dataset.title;
    link.href = cards[active].dataset.href;
    if (scroll && stage.scrollWidth > stage.clientWidth) {
      const left = cards[active].offsetLeft - stage.offsetLeft - (stage.clientWidth - cards[active].offsetWidth)/2;
      stage.scrollTo({left, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    }
  }
  cards.forEach((card,i) => card.addEventListener('click', () => select(i)));
  gallery.querySelector('.gallery-prev').addEventListener('click', () => select(active-1));
  gallery.querySelector('.gallery-next').addEventListener('click', () => select(active+1));
  gallery.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      select(active + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  stage.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const center = stage.getBoundingClientRect().left + stage.clientWidth/2;
      let nearest = 0, distance = Infinity;
      cards.forEach((card,i) => {
        const box = card.getBoundingClientRect();
        const d = Math.abs(box.left + box.width/2 - center);
        if (d < distance) { distance = d; nearest = i; }
      });
      select(nearest, false);
    }, 130);
  }, {passive:true});
  select(0, false);
})();
