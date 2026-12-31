(() => {
  const bi = (tag, cls, en, zh) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    el.dataset.en = en || '';
    el.dataset.zh = zh || en || '';
    el.textContent = en || '';
    return el;
  };
  document.querySelectorAll('.project').forEach((card, i) => {
    const href = card.dataset.href;
    if (!href) return;
    const key = href.split('/').pop().replace('.html','');
    const note = window.caseNotes && window.caseNotes[key];
    if (!note) return;
    const image = card.querySelector('.project-image');
    const title = card.querySelector('h3');
    const category = card.querySelector('.project-info p');
    const heading = document.createElement('div');
    heading.className = 'case-heading';
    const number = document.createElement('span');
    number.className = 'case-number';
    number.textContent = String(i + 1).padStart(2,'0');
    const headingCopy = document.createElement('div');
    headingCopy.append(title, category);
    heading.append(headingCopy, number);
    const overview = document.createElement('div');
    overview.className = 'case-overview';
    const imageLink = document.createElement('a');
    imageLink.className = 'case-image-link';
    imageLink.href = href;
    imageLink.setAttribute('aria-label', 'Read ' + note.name);
    imageLink.append(image);
    const intro = document.createElement('div');
    intro.className = 'case-intro';
    intro.append(
      bi('span','case-label','Project overview','项目概览'),
      bi('p','case-description',note.intro,note.introZh)
    );
    overview.append(imageLink, intro);
    const facts = document.createElement('div');
    facts.className = 'case-facts';
    for (const [label, labelZh, en, zh] of [
      ['My contribution','设计贡献',note.role,note.roleZh],
      ['Outcome','项目成果',note.outcome,note.outcomeZh]
    ]) {
      const item = document.createElement('div');
      item.append(bi('span','case-label',label,labelZh), bi('p','',en,zh));
      facts.append(item);
    }
    const actions = document.createElement('div');
    actions.className = 'case-actions';
    const read = bi('a','case-read','Read case study ↗','深入阅读项目 ↗');
    read.href = href;
    const details = document.createElement('details');
    details.className = 'case-process';
    details.append(
      bi('summary','','Process notes +','设计过程 +'),
      bi('p','',note.context,note.contextZh)
    );
    actions.append(read, details);
    card.replaceChildren(heading, overview, facts, actions);
  });

  const nav = document.createElement('nav');
  nav.className = 'section-directory';
  nav.setAttribute('aria-label','Page sections');
  const sections = [
    ['about','CV','简历'],
    ['works','Work','作品'],
    ['contact','Contact','联系']
  ];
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
  updateDirectory();
})();
