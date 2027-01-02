(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  // Bee-costume poodle, drawn on a 32-pixel grid.
  const head = '<g class="dog-head">' +
    '<path fill="#755039" d="M16 5l-2-3h-2V1h3v1h2l2 3zM24 4l2-3h3v1h-2l-2 3z"/>' +
    '<path fill="#f8cb34" d="M11 1h3v2h-3zM28 0h3v2h-3zM15 4h3V2h6v1h3v2h2v3h1v5h-2v3h-3v2h-8v-2h-3v-3h-2V8h2V6h1z"/>' +
    '<path fill="#765039" d="M15 4h3V2h6v1h3v2h2v3h1v5h-2v3h-3v2h-8v-2h-3v-3h-2V8h2V6h1z"/>' +
    '<path fill="#f3d7a4" d="M15 5h3V3h6v1h3v2h2v3h1v3h-3v3h-4v2h-6v-2h-3v-3h-1V8h2z"/>' +
    '<path fill="#ffe8bf" d="M16 5h3V4h5v1h3v2h-2v2h-4v2h-6V8h1z"/>' +
    '<path fill="#c78f5c" d="M14 8h3v2h1v5h-2v2h-3v-2h-2v-5h2z"/>' +
    '<path fill="#e4b77c" d="M14 9h2v3h1v3h-2v1h-2v-3h-1v-3h2z"/>' +
    '<path fill="#493022" d="M23 9h2v2h-2z"/><path fill="#fff2d3" d="M23 9h1v1h-1z"/>' +
    '<path fill="#e6bb83" d="M24 12h5v1h2v2h-2v2h-5v-1h-2v-3h2z"/>' +
    '<path fill="#493024" d="M29 12h2v2h-3v-1h1zM25 16h3v1h-3z"/></g>';
  const body = '<path fill="#765039" d="M8 17H5v-2H3v2h1v3h3v2h3v-3zM10 14h8v1h4v3h2v5h-2v3h-3v2H9v-2H7v-5h1v-4h2z"/>' +
    '<path fill="#e8bd83" d="M5 17h1v2h3v2H7v-1H5zM10 15h8v1h3v3h2v4h-3v3H9v-3H8v-4h2z"/>' +
    '<path fill="#f6d7a3" d="M11 16h7v1h3v3h-3v2h-8v-3h1z"/>';
  const costume = '<path fill="#745039" d="M9 15h10v1h3v3h2v4h-3v2H9v-1H7v-5h2z"/>' +
    '<path fill="#f6ca32" d="M9 15h3v9H9v-1H8v-5h1zM14 15h3v9h-3zM19 16h2v2h2v4h-2v2h-2z"/>' +
    '<path fill="#ffe570" d="M9 16h3v2H9zM14 16h3v2h-3zM19 17h2v2h-2z"/>' +
    '<path fill="#a2bfc1" d="M11 15V11h1V9h2v1h1v4h-2v2zM14 15v-3h2v-1h2v2h-1v2h-3z"/>' +
    '<path fill="#e5f2eb" d="M12 14v-3h1v-1h1v3h-1v2zM15 14v-2h2v1h-1v1z"/>';
  const sit = '<g class="dog-sit">' + body + costume +
    '<path fill="#b98250" d="M10 21h4v2h2v3h-6v-1H9v-3h1z"/>' +
    '<path fill="#f4d3a0" d="M18 18h3v7h2v2h-6v-3h1z"/>' + head + '</g>';
  const walk = '<g class="dog-walk">' +
    '<g class="dog-leg dog-leg-back"><path fill="#a87549" d="M9 21h4v5h-1v3H8v-2h1z"/></g>' +
    '<g class="dog-leg dog-leg-front"><path fill="#b78350" d="M19 20h4v6h1v3h-5z"/></g>' +
    body + costume + '<g class="dog-leg dog-leg-front"><path fill="#f0ca92" d="M11 22h4v5h1v2h-5z"/></g>' +
    '<g class="dog-leg dog-leg-back"><path fill="#f7d8a6" d="M19 21h4v5h2v3h-5v-3h-1z"/></g>' + head + '</g>';
  const dog = document.createElement('div');
  dog.className = 'pixel-dog';
  dog.setAttribute('aria-hidden', 'true');
  dog.innerHTML = '<svg viewBox="0 0 32 32" shape-rendering="crispEdges" focusable="false">' + sit + walk + '</svg>';
  document.body.append(dog);
  const arrow = document.createElement('div');
  arrow.className = 'pixel-pointer';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.innerHTML = '<svg viewBox="0 0 12 12" focusable="false"><path d="M1 1L11 4L4 11Z" stroke="#fff8e8" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  document.body.append(arrow);
  const modalStack = [];
  function placeCursor() {
    const host = modalStack[modalStack.length - 1] || document.body;
    host.append(trail, dog, arrow);
  }


  const trail = document.createElement('div');
  trail.className = 'dog-trail';
  trail.setAttribute('aria-hidden', 'true');
  const pool = Array.from({length: 64}, () => {
    const pixel = document.createElement('i');
    trail.append(pixel);
    return pixel;
  });
  document.body.append(trail);
  // Keep the pointer above native modal dialogs, which occupy the top layer.
  const modalObserver = new MutationObserver(records => {
    let changed = false;
    for (const record of records) {
      const dialog = record.target;
      if (!(dialog instanceof HTMLDialogElement)) continue;
      const old = modalStack.indexOf(dialog);
      if (old >= 0) modalStack.splice(old, 1);
      if (dialog.open) modalStack.push(dialog);
      changed = true;
    }
    if (changed) placeCursor();
  });
  modalObserver.observe(document.body, {subtree:true, attributes:true, attributeFilter:['open']});

  let samples = [], last = null, frame = 0, stop = 0;
  function draw(now) {
    frame = 0;
    samples = samples.filter(p => now - p.time < 420);
    pool.forEach((pixel, i) => {
      const p = samples[i];
      if (!p) { pixel.style.opacity = '0'; return; }
      const age = Math.max(0, (now - p.time) / 420);
      pixel.style.transform = 'translate3d(' + (p.x - 2.5) + 'px,' + (p.y - 9) + 'px,0) rotate(' + p.angle + 'rad) scale(' + (1 - age * .25) + ')';
      pixel.style.opacity = String((1 - age) * .85);
    });
    if (samples.length) frame = requestAnimationFrame(draw);
  }
  function move(e) {
    if (e.pointerType !== 'mouse') return;
    const x = e.clientX, y = e.clientY, now = performance.now();
    document.documentElement.classList.add('has-pixel-cursor');
    arrow.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    arrow.classList.add('is-visible');
    const target = e.target instanceof Element ? e.target : null;
    arrow.classList.toggle('is-action', !!target?.closest('a,button,summary,[role="button"],input,select,textarea'));
    dog.classList.add('is-visible');
    dog.style.transform = 'translate3d(' + (x + 14) + 'px,' + (y + 10) + 'px,0)';
    if (last) {
      const dx = x - last.x, dy = y - last.y, distance = Math.hypot(dx, dy);
      if (distance > 2) {
        if (Math.abs(dx) > 1) dog.classList.toggle('faces-left', dx < 0);
        if (!reducedMotion.matches) dog.classList.add('is-walking');
        if (reducedMotion.matches) { last = {x, y, time: now}; return; }
        const angle = Math.atan2(dy, dx);
        const count = Math.min(pool.length, Math.ceil(distance / 4));
        for (let i = 1; i <= count; i++) {
          const t = i / count;
          const segmentStart = Math.max(last.time, now - 32);
          samples.push({x: last.x + dx * t, y: last.y + dy * t, time: segmentStart + (now - segmentStart) * t, angle});
        }
        samples = samples.slice(-pool.length);
        if (!frame) frame = requestAnimationFrame(draw);
        clearTimeout(stop);
        stop = setTimeout(() => dog.classList.remove('is-walking'), 150);
      }
    }
    if (!last || Math.hypot(x - last.x, y - last.y) > 2) last = {x, y, time: now};
  }
  function hide() {
    clearTimeout(stop); cancelAnimationFrame(frame); frame = 0;
    last = null; samples = [];
    arrow.classList.remove('is-visible', 'is-action');
    dog.classList.remove('is-visible', 'is-walking');
    pool.forEach(pixel => { pixel.style.opacity = '0'; });
  }
  addEventListener('pointermove', move, {passive:true});
  // Layout changes under a stationary pointer must not reveal the system cursor.
  document.addEventListener('pointerout', e => { if (!e.relatedTarget) hide(); });
  document.addEventListener('pointerover', move, {passive:true});
  document.addEventListener('pointerdown', move, {passive:true});
  document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); });
})();
