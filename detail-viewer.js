(() => {
  // The overview stays on the project page. Only an individual spread opens here.
  const dialog = document.createElement('dialog');
  dialog.className = 'detail-viewer';
  dialog.setAttribute('aria-label', 'Project page viewer / 项目图片阅读');
  dialog.innerHTML = `<div class="dv-bar"><span class="dv-count"></span><button type="button" class="dv-close" aria-label="Close / 关闭">×</button></div>
    <div class="dv-stage" tabindex="0"><img alt="" draggable="false"></div>
    <div class="dv-tools"><button type="button" class="dv-prev" aria-label="Previous / 上一页">←</button><button type="button" class="dv-minus" aria-label="Zoom out / 缩小">−</button><button type="button" class="dv-plus" aria-label="Zoom in / 放大">+</button><button type="button" class="dv-next" aria-label="Next / 下一页">→</button></div>`;
  document.body.append(dialog);
  const stage = dialog.querySelector('.dv-stage'), image = stage.querySelector('img');
  const prev = dialog.querySelector('.dv-prev'), next = dialog.querySelector('.dv-next');
  let index = 0, scale = 1, focus, request = 0;
  function highResolution(file) {
    const a = /^A(\d+)\./.exec(file), b = /^B(\d+)\./.exec(file), d = /^D(\d+)\./.exec(file);
    const numbered = a && +a[1] <= 10 ? +a[1] + 3 : b ? +b[1] + 14 : d ? +d[1] + 30 : null;
    const special = {'A11.jpg':'A11.png','A12.png':'A12.png','AEGIS.jpg':'portfolio-50.webp',
      'free-harness-detail.png':'free-harness.png','longchi-umbrella-detail.png':'longchi.png','cerebotune-serenity-detail.png':'cerebotune.png'};
    const name = numbered !== null ? `portfolio-${String(numbered).padStart(2,'0')}.webp` : special[file];
    return name ? new URL(`../assets/detail-hi/${name}`, location.href).href : null;
  }
  const pages = () => [...document.querySelectorAll('.spread-button img')];
  function display(i) {
    const all = pages();
    if (i < 0 || i >= all.length) return;
    index = i; scale = 1;
    image.style.width = ''; image.style.maxWidth = ''; image.style.maxHeight = '';
    image.src = all[i].currentSrc || all[i].src; image.alt = all[i].alt;
    const file = window.portfolioProjects?.[document.body.dataset.project]?.pages[i];
    const full = file && highResolution(file), token = ++request;
    if (full) {
      const preload = new Image();
      preload.onload = () => { if (token === request) image.src = full; };
      preload.src = full;
    }
    stage.scrollTo(0, 0);
    dialog.querySelector('.dv-count').textContent = `${i + 1} / ${all.length}`;
    prev.disabled = i === 0; next.disabled = i === all.length - 1;
  }
  function zoom(factor) {
    scale = Math.max(1, Math.min(4, scale * factor));
    if (scale === 1) { image.style.width = ''; image.style.maxWidth = ''; image.style.maxHeight = ''; }
    else {
      const width = Math.min(stage.clientWidth - 24, (stage.clientHeight - 24) * (image.naturalWidth / image.naturalHeight || 1));
      image.style.maxWidth = 'none'; image.style.maxHeight = 'none'; image.style.width = `${width * scale}px`;
    }
  }
  window.projectExperience = { openSpread(img) {
    focus = document.activeElement;
    display(pages().indexOf(img)); dialog.showModal();
  }};
  dialog.querySelector('.dv-close').onclick = () => dialog.close();
  prev.onclick = () => display(index - 1); next.onclick = () => display(index + 1);
  dialog.querySelector('.dv-minus').onclick = () => zoom(1 / 1.5);
  dialog.querySelector('.dv-plus').onclick = () => zoom(1.5);
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); display(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); display(index + 1); }
  });
  dialog.addEventListener('close', () => { ++request; image.removeAttribute('src'); focus?.focus({preventScroll:true}); });
  // Warm only nearby original images, keeping the first screen and mobile connection free.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const all = pages(), i = all.indexOf(entry.target);
      for (let j = i + 1; j <= i + 2 && j < all.length; j++) all[j].loading = 'eager';
      observer.unobserve(entry.target);
    }), {rootMargin:'500px 0px'});
    const watch = () => pages().forEach(img => observer.observe(img));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch, {once:true});
    else watch();
  }
})();
