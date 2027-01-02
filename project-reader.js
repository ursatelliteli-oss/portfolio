(() => {
  // Old shared links using ?project= now lead to the full project overview.
  const pages = {"timeclip":"timeclip-01.jpg","kidulting":"A0.jpg","planetary-diet":"B0.jpg","blue-algorithm":"C0.jpg","digital-hoarding":"D0.jpg","selfless-trace":"SETHS01.jpg","petloop":"petloop-01.png","eco-crowns":"eco-crowns-01.jpg","aegis-circle":"AEGIS.jpg","free-harness":"free-harness-detail.png","longchi-umbrella":"longchi-umbrella-detail.png","cerebotune-serenity":"cerebotune-serenity-detail.png","targeting-x-bionic":"xbionic-01.png"};
  const key = new URL(location.href).searchParams.get('project');
  if (key && pages[key] && !document.body.dataset.project) {
    location.replace(new URL(`projects/${key}.html`, document.currentScript.src).href);
    return;
  }
  const warmed = new Set();
  function warm(target) {
    const link = target?.closest('a[href], .project[data-href]');
    if (!link) return;
    const href = link.href || link.dataset.href;
    if (!href) return;
    const url = new URL(href, location.href);
    const match = /\/projects\/([^/]+)\.html$/.exec(url.pathname);
    if (url.origin !== location.origin || !match || !pages[match[1]] || warmed.has(match[1])) return;
    if (navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || '')) return;
    warmed.add(match[1]);
    const img = new Image();
    img.fetchPriority = 'low';
    img.src = new URL(`assets/figma-projects/${encodeURIComponent(pages[match[1]])}`, document.currentScript?.src || location.href).href;
  }
  document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') warm(e.target); }, {passive:true});
  document.addEventListener('focusin', e => warm(e.target));
  // A preview opened by touch can warm its destination before the next tap.
  if ('MutationObserver' in window) {
    const previews = new MutationObserver(records => {
      for (const record of records) for (const node of record.addedNodes) {
        if (!(node instanceof Element)) continue;
        const links = node.matches('a[href]') ? [node] : node.querySelectorAll('a[href]');
        for (const link of links) if (link.closest('dialog[open]')) warm(link);
      }
    });
    previews.observe(document.body, {childList:true, subtree:true});
  }
  // Cards without an anchor still navigate on a single tap.
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.target.closest('a,button')) return;
    const card = e.target.closest('.works.list-mode .project[data-href]');
    if (card) location.href = card.dataset.href;
  });
})();
