(() => {
  const gallery = document.querySelector('.fan-gallery');
  if (!gallery) return;
  const cards = [...gallery.querySelectorAll('.fan-card')];
  const status = gallery.querySelector('.gallery-status');
  const link = gallery.querySelector('.gallery-link');
  let active = 0;
  function select(index) {
    active = (index + cards.length) % cards.length;
    cards.forEach((card, i) => {
      let offset = (i - active + cards.length) % cards.length;
      if (offset > Math.floor(cards.length / 2)) offset -= cards.length;
      const positions = {
        '-2': ['-77%', '30%', '-18deg', 1],
        '-1': ['-43%', '10%', '-9deg', 2],
        '0': ['0%', '0%', '0deg', 5],
        '1': ['43%', '10%', '9deg', 2],
        '2': ['77%', '30%', '18deg', 1]
      };
      const [x,y,r,z] = positions[offset];
      card.style.setProperty('--x', x);
      card.style.setProperty('--y', y);
      card.style.setProperty('--r', r);
      card.style.setProperty('--z', z);
      card.setAttribute('aria-pressed', String(i === active));
    });
    status.textContent = String(active + 1).padStart(2,'0') + ' / ' + String(cards.length).padStart(2,'0') + ' · ' + cards[active].dataset.title;
    link.href = cards[active].dataset.href;
  }
  cards.forEach((card, i) => card.addEventListener('click', () => select(i)));
  gallery.querySelector('.gallery-prev').addEventListener('click', () => select(active - 1));
  gallery.querySelector('.gallery-next').addEventListener('click', () => select(active + 1));
  gallery.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      select(active + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  let startX = null, startY = null, swiped = false;
  const stage = gallery.querySelector('.fan-stage');
  stage.addEventListener('pointerdown', e => { startX = e.clientX; startY = e.clientY; swiped = false; });
  stage.addEventListener('pointerup', e => {
    if (startX === null) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      swiped = true;
      select(active + (dx < 0 ? 1 : -1));
    }
    startX = null;
  });
  stage.addEventListener('pointercancel', () => { startX = null; });
  stage.addEventListener('click', e => { if (swiped) { e.preventDefault(); e.stopImmediatePropagation(); swiped = false; } }, true);
  select(0);
})();
