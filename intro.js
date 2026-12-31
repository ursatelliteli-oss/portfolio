(() => {
  const opening = document.querySelector('.opening');
  const replay = new URLSearchParams(location.search).has('replay');
  let seen = false, leaving = false;
  try { seen = sessionStorage.getItem('li-intro-seen') === '1'; } catch (_) {}
  function enter() {
    if (leaving) return;
    leaving = true;
    try { sessionStorage.setItem('li-intro-seen', '1'); } catch (_) {}
    document.body.classList.add('leaving');
    setTimeout(() => location.replace('home.html?v=8' + location.hash), 460);
  }
  document.querySelector('.opening-enter').addEventListener('click', e => {
    e.preventDefault();
    enter();
  });
  if (location.hash || (seen && !replay) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    enter();
    return;
  }
  requestAnimationFrame(() => opening.classList.add('playing'));
  setTimeout(enter, 3500);
})();
