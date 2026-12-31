(() => {
  const cinema = document.querySelector('.cinema');
  const params = new URLSearchParams(location.search);
  const replay = params.has('replay');
  let seen = false;
  try { seen = sessionStorage.getItem('li-intro-seen') === '1'; } catch (_) {}
  const destination = 'home.html' + location.hash;
  function enter() {
    try { sessionStorage.setItem('li-intro-seen', '1'); } catch (_) {}
    location.replace(destination);
  }
  document.querySelector('.cinema-skip').addEventListener('click', e => { e.preventDefault(); enter(); });
  if (location.hash || (seen && !replay)) { enter(); return; }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { enter(); return; }
  requestAnimationFrame(() => cinema.classList.add('playing'));
  setTimeout(enter, 4400);
})();
