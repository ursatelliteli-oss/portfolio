(() => {
  const pages = window.portfolioPageIndex;
  if (!pages) return;
  const assetBase = new URL('assets/figma-projects/', document.currentScript.src);
  const optimizedBase = new URL('assets/reader/', document.currentScript.src);
  const directKey = document.body.dataset.project;
  const reader = document.createElement('dialog');
  reader.className = 'project-reader';
  reader.setAttribute('aria-labelledby', 'reader-title');
  reader.innerHTML =
    '<div class="reader-bar"><h2 id="reader-title"></h2><span class="reader-count" aria-live="off"></span>' +
    '<button class="reader-close" type="button" aria-label="Close project / 关闭项目"></button></div>' +
    '<div class="reader-scroll" tabindex="0"><div class="reader-pages"></div></div>';
  document.body.append(reader);
  const title = reader.querySelector('h2');
  const count = reader.querySelector('.reader-count');
  const scroll = reader.querySelector('.reader-scroll');
  const list = reader.querySelector('.reader-pages');
  const close = reader.querySelector('.reader-close');
  const zoom = document.createElement('dialog');
  zoom.className = 'reader-zoom';
  zoom.setAttribute('aria-label', 'Enlarged project page / 放大项目页面');
  zoom.innerHTML = '<button class="reader-close" type="button" aria-label="Close zoom / 关闭放大"></button><div class="reader-zoom-scroll"><img alt=""></div>';
  document.body.append(zoom);
  const zoomImage = zoom.querySelector('img');
  zoom.querySelector('button').addEventListener('click', () => zoom.close());
  function enlarge(file, preview, label) {
    zoomImage.src = preview.currentSrc || preview.src;
    zoomImage.alt = label;
    zoom.showModal();
    const full = new Image();
    full.onload = () => { if (zoom.open && zoomImage.alt === label) zoomImage.src = full.src; };
    full.src = new URL(encodeURIComponent(file), assetBase).href;
  }
  let current = null, page = 0, frame = 0, returnFocus = null;
  const chinese = () => document.documentElement.lang.startsWith('zh');
  function updateCount() {
    frame = 0;
    const figures = [...list.children];
    if (!figures.length) return;
    const line = scroll.getBoundingClientRect().top + 75;
    let nearest = 0, distance = Infinity;
    figures.forEach((fig, i) => {
      const d = Math.abs(fig.getBoundingClientRect().top - line);
      if (d < distance) { distance = d; nearest = i; }
    });
    page = nearest;
    count.textContent = String(page + 1).padStart(2, '0') + ' / ' + String(figures.length).padStart(2, '0');
  }
  function show(key, push) {
    if (!pages[key]) return;
    if (!reader.open) {
      returnFocus = document.activeElement;
      document.querySelectorAll('dialog[open]').forEach(d => { if (d !== reader) d.close(); });
    }
    current = key; page = 0;
    const project = pages[key];
    title.textContent = chinese() ? project.zh : project.name;
    list.replaceChildren();
    project.pages.forEach((file, i) => {
      const fig = document.createElement('figure');
      const img = document.createElement('img');
      img.alt = project.name + ' · ' + (i + 1);
      img.loading = i === 0 ? 'eager' : 'lazy';
      if (i === 0) img.fetchPriority = 'high';
      img.decoding = 'async';
      const size = window.portfolioPageSizes?.[file];
      if (size) { img.width = size[0]; img.height = size[1]; }
      img.addEventListener('error', () => {
        img.src = new URL(encodeURIComponent(file), assetBase).href;
      }, {once:true});
      img.src = new URL(encodeURIComponent(file + '.svg'), optimizedBase).href;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'reader-image-button';
      button.setAttribute('aria-label', 'Enlarge ' + img.alt);
      button.append(img);
      button.addEventListener('click', () => enlarge(file, img, img.alt));
      fig.append(button); list.append(fig);
    });
    if (!reader.open) reader.showModal();
    document.body.classList.add('project-reader-open');
    scroll.scrollTop = 0;
    close.focus({preventScroll:true});
    updateCount();
    if (push && !directKey) {
      const url = new URL(location.href);
      url.searchParams.set('project', key);
      history.pushState({projectReader:true}, '', url);
    }
  }
  function dismiss() {
    if (directKey) { location.replace('../home.html#works'); return; }
    if (history.state?.projectReader) { history.back(); return; }
    const url = new URL(location.href);
    url.searchParams.delete('project');
    history.replaceState(null, '', url);
    reader.close();
  }
  reader.addEventListener('close', () => {
    document.body.classList.remove('project-reader-open');
    current = null;
    list.replaceChildren();
    if (returnFocus?.isConnected && returnFocus.getClientRects().length) returnFocus.focus({preventScroll:true});
  });
  reader.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
  close.addEventListener('click', dismiss);
  scroll.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(updateCount);
  }, {passive:true});
  reader.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next = Math.max(0, Math.min(list.children.length - 1, page + (e.key === 'ArrowRight' ? 1 : -1)));
    e.preventDefault();
    const fig = list.children[next];
    if (fig) scroll.scrollTo({top:fig.offsetTop - 64, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  });
  if (directKey && pages[directKey]) { show(directKey, false); return; }
  document.addEventListener('click', e => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = e.target instanceof Element ? e.target : null;
    const link = target?.closest('a[href]');
    const card = target?.closest('.works.list-mode .project[data-href]');
    if ((!link && !card) || link?.target === '_blank' || link?.hasAttribute('download')) return;
    const url = new URL(link ? link.href : card.dataset.href, location.href);
    const match = /\/projects\/([^/]+)\.html$/.exec(url.pathname);
    if (url.origin !== location.origin || !match || !pages[match[1]]) return;
    e.preventDefault(); e.stopImmediatePropagation();
    show(match[1], true);
  }, true);
  addEventListener('popstate', () => {
    const key = new URL(location.href).searchParams.get('project');
    if (key && pages[key]) show(key, false);
    else if (reader.open) reader.close();
  });
  const initial = new URL(location.href).searchParams.get('project');
  if (initial && pages[initial]) show(initial, false);
})();
