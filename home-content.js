(() => {
  const bi = (tag, cls, en, zh) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    el.dataset.en = en || '';
    el.dataset.zh = zh || en || '';
    el.textContent = en || '';
    return el;
  };
  document.querySelectorAll('.project').forEach(card => {
    const href = card.dataset.href;
    if (!href) return;
    const note = window.caseNotes && window.caseNotes[href.split('/').pop().replace('.html','')];
    if (!note) return;
    const image = card.querySelector('.project-image');
    const title = card.querySelector('h3');
    const cover = document.createElement('a');
    cover.className = 'case-cover';
    cover.href = href;
    cover.setAttribute('aria-label', 'Read ' + note.name);
    cover.append(image);
    const body = document.createElement('div');
    body.className = 'case-body';
    const tags = document.createElement('div');
    tags.className = 'case-tags';
    const enTags = (note.meta || '').split(' · ').slice(0,3);
    const zhTags = (note.metaZh || note.meta || '').split(' · ').slice(0,3);
    enTags.forEach((tag,i) => tags.append(bi('span','case-tag',tag,zhTags[i] || tag)));
    const read = bi('a','case-read','Read case study ↗','深入阅读项目 ↗');
    read.href = href;
    body.append(title, tags, read);
    card.replaceChildren(cover, body);
  });

  const nav = document.createElement('nav');
  nav.className = 'section-directory';
  nav.setAttribute('aria-label','Page sections');
  const sections = [['about','CV','简历'], ['works','Work','作品'], ['contact','Contact','联系']];
  sections.forEach(([id,en,zh],i) => {
    const a = document.createElement('a');
    a.href = '#' + id;
    a.setAttribute('aria-label', String(i+1).padStart(2,'0') + ' · ' + en + ' / ' + zh);
    const number = document.createElement('span');
    number.className = 'directory-number';
    number.textContent = String(i+1).padStart(2,'0');
    a.append(number, bi('span','directory-label',en,zh));
    nav.append(a);
  });
  document.body.append(nav);
  const links = [...nav.querySelectorAll('a')];
  function updateDirectory() {
    const marker = window.innerHeight * .38;
    let active = -1;
    sections.forEach(([id],i) => {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= marker) active = i;
    });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) active = 2;
    links.forEach((a,i) => {
      if (i === active) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  let scheduled = false;
  window.addEventListener('scroll', () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(() => { updateDirectory(); scheduled = false; });
    }
  }, {passive:true});
  window.addEventListener('resize', updateDirectory);
  nav.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (link) links.forEach(a => a === link ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
  });
  updateDirectory();
})();
