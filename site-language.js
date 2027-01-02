(() => {
  const scriptUrl = document.currentScript && document.currentScript.src;
  if (!document.querySelector('link[href*="site-language.css"]') && scriptUrl) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = new URL('site-language.css?v=34', scriptUrl).href;
    document.head.append(css);
  }
  const pairs = {
    'About':'关于我','CV':'简历','Work':'作品','Contact':'联系','Based in Beijing':'现居北京',
    'Product design · Beijing':'产品设计 · 北京',
    'Product design student at Beijing Institute of Technology, exploring interaction design, intelligent products and user research.':'北京理工大学产品设计本科生，关注交互设计、智能产品与用户研究。',
    'Explore work':'探索作品','View CV':'查看简历','Open project ↗':'打开项目 ↗',
    '2023 — 2026':'2023 — 2026','View all':'查看全部','Selected':'精选','All':'全部','Interaction':'交互','Product':'产品','Research':'研究',
    '03 — Start a conversation':'03 — 联系我','Have a good':'欢迎交流','feeling?':'与合作',
    'Beijing, China':'中国，北京','Designed with curiosity & care':'以好奇心与细致设计',
    'Back to top ↑':'返回顶部 ↑','Interactive narrative · Game experience':'互动叙事 · 游戏体验',
    'Sustainable food · Service design':'可持续饮食 · 服务设计','Water governance · AI systems · Speculative design':'水资源治理 · AI 系统 · 思辨设计',
    'Digital culture · Behavioral design':'数字文化 · 行为设计','VR detective narrative · Psychological mystery':'VR 侦探叙事 · 心理悬疑',
    'Intelligent product · Interaction design':'智能产品 · 交互设计','Transformable mobility · Shared outdoor experience':'可变形出行 · 共享户外体验',
    'Family health · Mobile experience':'家庭健康 · 移动体验','Product design · Pet mobility':'产品设计 · 宠物出行',
    'Product design · Home objects':'产品设计 · 家居用品','Product design · Audio experience':'产品设计 · 音频体验',
    'Brand research · Sports technology':'品牌研究 · 运动科技','Accessibility · Interaction design · Product design':'无障碍 · 交互设计 · 产品设计',
    '← All works':'← 全部作品','Project':'项目','Portfolio':'作品集','Designer':'设计者',
    'Context & approach':'项目背景与方法','My contribution & outcome':'我的贡献与成果',
    'Click any spread to view it larger':'点击任意页面查看大图','All selected works ↑':'返回精选作品 ↑',
    'Loading high resolution image…':'正在加载高清图片…','Image unavailable':'图片暂不可用',
    'Replay moment':'重播片段','Close expanded page':'关闭大图','Previous page':'上一页','Next page':'下一页',
    'Zoom out':'缩小','Zoom in':'放大','Reset zoom':'重置缩放','Scroll up':'向上滚动','Scroll down':'向下滚动',
    'Scroll through project':'滚动浏览项目','Project scroll controls':'项目滚动控制','Expanded project page':'项目页面大图'
  };
  let lang = 'en';
  try { lang = localStorage.getItem('li-site-language') || 'en'; } catch (_) {}
  if (!['en','zh'].includes(lang)) lang = 'en';
  const isCV = /\/resume(?:-zh)?\.html$/.test(location.pathname);
  const cvZh = /\/resume-zh\.html$/.test(location.pathname);
  if (isCV && cvZh !== (lang === 'zh')) {
    location.replace((lang === 'zh' ? 'resume-zh.html' : 'resume.html') + location.search + location.hash);
    return;
  }
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'language-switch';
  (document.querySelector('.site-header-actions') || document.body).append(button);
  const originals = new WeakMap();
  const reverse = Object.fromEntries(Object.entries(pairs).map(([a,b]) => [b,a]));
  const headings = {
    featured:['Selected','精选'], all:['All','全部'], interaction:['Interaction','交互'], product:['Product','产品'], research:['Research','研究']
  };
  window.updateWorkHeading = (type) => {
    const h = document.querySelector('.works-head h2');
    if (!h) return;
    const label = headings[type] || headings.featured;
    const html = lang === 'zh' ? label[1] + ' <em>作品</em>' : label[0] + ' <em>work.</em>';
    if (h.innerHTML !== html) h.innerHTML = html;
  };
  function apply() {
    observer.disconnect();
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></svg><span>' + (lang === 'en' ? '中文' : 'EN') + '</span>';
    button.setAttribute('aria-label', lang === 'en' ? 'Switch to Chinese' : 'Switch to English');
    document.querySelectorAll('[data-en][data-zh]').forEach(el => {
      const value = el.dataset[lang];
      if (el.textContent !== value) el.textContent = value;
    });
    document.querySelectorAll('a[href$="resume.html"],a[href$="resume-zh.html"]').forEach(a => {
      const href = a.getAttribute('href');
      a.setAttribute('href', href.replace(/resume(?:-zh)?\.html$/, lang === 'zh' ? 'resume-zh.html' : 'resume.html'));
    });
    if (typeof project !== 'undefined' && project && document.body.dataset.project) {
      ['name','line','meta','intro','context','role','outcome'].forEach(key => {
        const el = document.querySelector('[data-' + key + ']');
        const value = lang === 'zh' ? (project[key + 'Zh'] || (key === 'name' ? project.zh : '') || project[key]) : project[key];
        if (el && el.textContent !== value) el.textContent = value;
      });
      document.querySelectorAll('.spread-caption').forEach((el,i) => {
        const value = (lang === 'zh' ? '原始项目页面 ' : 'Original project page ') + String(i+1).padStart(2,'0');
        if (el.textContent !== value) el.textContent = value;
      });
      document.querySelectorAll('.spread-button').forEach((el,i) => {
        el.dataset.openLabel = lang === 'zh' ? '打开页面 ↗' : 'OPEN SPREAD ↗';
        el.setAttribute('aria-label', lang === 'zh' ? '查看第 ' + (i+1) + ' 页' : 'View ' + project.name + ' page ' + (i+1));
      });
    }
    const selected = document.querySelector('.filter.active');
    if (selected) window.updateWorkHeading(selected.dataset.filter);
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.parentElement || node.parentElement.closest('script,style,[data-en][data-zh],.language-switch')) continue;
      const trimmed = node.nodeValue.trim();
      if (!trimmed) continue;
      if (!originals.has(node)) {
        if (pairs[trimmed]) originals.set(node, trimmed);
        else if (reverse[trimmed]) originals.set(node, reverse[trimmed]);
      }
      const en = originals.get(node);
      if (!en) continue;
      const value = lang === 'zh' ? pairs[en] : en;
      if (value && trimmed !== value) node.nodeValue = node.nodeValue.replace(trimmed, value);
    }
    observer.observe(document.body, {childList:true, subtree:true});
  }
  let timer;
  const observer = new MutationObserver(records => {
    if(!records.some(record=>[...record.addedNodes].some(node=>node.nodeType===1))) return;
    clearTimeout(timer);timer=setTimeout(apply,50);
  });
  button.addEventListener('click', () => {
    lang = lang === 'en' ? 'zh' : 'en';
    try { localStorage.setItem('li-site-language', lang); } catch (_) {}
    if (isCV) {
      location.href = (lang === 'zh' ? 'resume-zh.html' : 'resume.html') + location.hash;
      return;
    }
    apply();
  });
  apply();
})();
