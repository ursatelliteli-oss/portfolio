(() => {
  function init() {
    const hero = document.querySelector('.fan-gallery');
    const works = document.querySelector('.works');
    const masonry = works && works.querySelector('.masonry');
    if (!hero || !masonry || !window.caseNotes) return;
    const palette = [
      ['#e8753b','#211710'],['#b9d85a','#1d2810'],['#e1c982','#282112'],
      ['#303238','#ffffff'],['#3155e9','#ffffff'],['#d97994','#28131b'],
      ['#a7b5a1','#19251c'],['#7654a8','#ffffff'],['#d8aa79','#2d2014']
    ];
    const sources = [...masonry.querySelectorAll('.project')].map((card,i) => {
      const href = card.dataset.href;
      const key = href.split('/').pop().replace('.html','');
      const note = window.caseNotes[key] || {};
      return {
        card, key, href, title:card.querySelector('h3').textContent,
        image:card.querySelector('img').getAttribute('src'),
        tags:note.meta || '', tagsZh:note.metaZh || '',
        color:palette[i % palette.length][0], ink:palette[i % palette.length][1]
      };
    });
    const zh = () => document.documentElement.lang.startsWith('zh');
    function bi(tag, cls, en, cn) {
      const el = document.createElement(tag);
      el.className = cls;
      el.dataset.en = en; el.dataset.zh = cn;
      el.textContent = zh() ? cn : en;
      return el;
    }
    function face(cls, text) {
      const el = document.createElement('span');
      el.className = 'book-face ' + cls;
      if (text) { const t=document.createElement('span');t.textContent=text;el.append(t); }
      return el;
    }
    function makeBook(item, preview = false) {
      const book = document.createElement(preview ? 'div' : 'button');
      book.className = preview ? 'preview-book' : 'book-item';
      if (!preview) {
        book.type = 'button';
        book.setAttribute('aria-label','Preview cover / 预览封面 · ' + item.title);
      }
      book.style.setProperty('--cover-color',item.color);
      book.style.setProperty('--cover-ink',item.ink);
      const front = face('book-front');
      const imprint = document.createElement('span');imprint.className='book-imprint';imprint.textContent='LS / PORTFOLIO';
      const title = document.createElement('span');title.className='book-title';title.textContent=item.title;
      const image = document.createElement('img');image.src=item.image;image.alt='';image.draggable=false;
      const edition = document.createElement('span');edition.className='book-edition';edition.textContent='PROJECT / ' + String(sources.indexOf(item)+1).padStart(2,'0');
      front.append(imprint,title,image,edition);
      book.append(front,face('book-back'),face('book-spine book-spine-left',item.title),
        face('book-spine book-spine-right',item.title),face('book-pages'),face('book-top'),face('book-bottom'));
      return book;
    }

    const dialog = document.createElement('dialog');
    dialog.className = 'book-dialog';
    dialog.setAttribute('aria-labelledby','book-dialog-title');
    document.body.append(dialog);
    let returnFocus;
    function openPreview(item, trigger) {
      returnFocus = trigger;
      const close = document.createElement('button');
      close.type='button';close.className='book-dialog-close';close.textContent='×';
      close.setAttribute('aria-label','Close / 关闭');
      close.addEventListener('click',() => dialog.close());
      const inner = document.createElement('div');inner.className='book-dialog-inner';
      const visual = document.createElement('div');visual.className='book-dialog-visual';
      const book = makeBook(item,true);
      book.tabIndex=0;book.setAttribute('aria-label','Rotate book with arrow keys / 使用方向键旋转');
      const hint = bi('span','book-drag-hint','Drag to rotate','拖动旋转');
      visual.append(book,hint);
      const copy = document.createElement('div');copy.className='book-dialog-copy';
      const label = bi('span','case-label','Project edition','项目册');
      const title = document.createElement('h2');title.id='book-dialog-title';title.textContent=item.title;
      const tags = document.createElement('div');tags.className='case-tags';
      const en = item.tags.split(' · '), cn = item.tagsZh.split(' · ');
      en.slice(0,3).forEach((tag,i) => tags.append(bi('span','case-tag',tag,cn[i] || tag)));
      const enter = bi('a','book-enter','Enter project ↗','进入项目详情 ↗');enter.href=item.href;
      copy.append(label,title,tags,enter);
      inner.append(visual,copy);dialog.replaceChildren(close,inner);
      let tilt=-14, dragging=false, last=0;
      const turn = value => {tilt=Math.max(-65,Math.min(65,value));book.style.setProperty('--tilt',tilt+'deg');};
      book.addEventListener('pointerdown',e => {dragging=true;last=e.clientX;book.setPointerCapture(e.pointerId);});
      book.addEventListener('pointermove',e => {if(dragging){turn(tilt+(e.clientX-last)*.55);last=e.clientX;}});
      const stop = () => {dragging=false;};
      book.addEventListener('pointerup',stop);book.addEventListener('pointercancel',stop);
      book.addEventListener('keydown',e => {
        if(e.key==='ArrowLeft' || e.key==='ArrowRight'){e.preventDefault();turn(tilt+(e.key==='ArrowRight'?10:-10));}
      });
      document.body.classList.add('book-dialog-open');
      dialog.showModal();close.focus();
    }
    dialog.addEventListener('click',e => {if(e.target===dialog) dialog.close();});
    dialog.addEventListener('close',() => {
      document.body.classList.remove('book-dialog-open');
      if(returnFocus && returnFocus.isConnected) returnFocus.focus({preventScroll:true});
    });

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    function mountShelf(container, items, heroShelf) {
      const stage = document.createElement('div');stage.className='book-stage';
      const controls = document.createElement('div');controls.className='book-controls';
      const prev = document.createElement('button');prev.type='button';prev.textContent='←';prev.setAttribute('aria-label','Previous / 上一本');
      const next = document.createElement('button');next.type='button';next.textContent='→';next.setAttribute('aria-label','Next / 下一本');
      const count = document.createElement('span');count.className='book-count';count.setAttribute('aria-live','off');
      const preview = bi('button','book-primary','Preview cover ↗','预览封面 ↗');preview.type='button';
      const toggle = document.createElement('button');toggle.type='button';
      controls.append(prev,count,next,preview,toggle);
      const replay = heroShelf && container.querySelector('.replay-intro');
      container.replaceChildren(stage,controls);
      if(replay) container.append(replay);
      container.classList.add(heroShelf?'books-mounted':'work-books');
      let list=[], books=[], phase=0, target=null, paused=motion.matches, width=0, lastIndex=-1;
      function setToggle() {
        const en=paused?'Play motion':'Pause motion', cn=paused?'播放动效':'暂停动效';
        toggle.dataset.en=en;toggle.dataset.zh=cn;toggle.textContent=zh()?cn:en;
      }
      function wrap(x,n){return ((x%n)+n)%n;}
      function index(){return list.length?wrap(Math.round(phase),list.length):0;}
      function update(nextList) {
        const key=list[index()] && list[index()].key;
        list=nextList;books=[];stage.replaceChildren();lastIndex=-1;
        const at=list.findIndex(x=>x.key===key);phase=at>=0?at:0;target=null;
        list.forEach(item=>{
          const book=makeBook(item);
          book.addEventListener('click',()=>openPreview(item,book));
          stage.append(book);books.push(book);
        });
        width=stage.clientWidth;render();
      }
      function render() {
        if(!list.length || !width) return;
        const bw=Math.min(heroShelf?190:220,Math.max(105,width*(heroShelf ? .22 : .19)));
        const depth=Math.max(17,bw*.15), spacing=depth+Math.max(7,bw*.085);
        stage.style.setProperty('--bw',bw+'px');stage.style.setProperty('--depth',depth+'px');
        const n=list.length;
        books.forEach((book,i)=>{
          const d=wrap(i-phase+n/2,n)-n/2, a=Math.abs(d), front=Math.exp(-a*2.7);
          const side=Math.sign(d), x=d*spacing+side*bw*.56*(1-Math.exp(-a*2.3));
          const angle=-side*86*(1-front), z=85*front, y=12*front-8*(1-front);
          const edge=n>3?Math.min(n/2,Math.max(2.2,(width/2-bw*.3)/spacing-1.6)):n/2;
          const opacity=Math.max(0,Math.min(1,(edge-a)/.55));
          book.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+y+'px,'+z+'px) rotateY('+angle+'deg)';
          book.dataset.side=side>0?'right':'left';
          book.style.opacity=String(opacity);
          book.style.zIndex=String(100-Math.round(a*10));
          book.style.pointerEvents=opacity<.12?'none':'auto';
          book.tabIndex=opacity<.12?-1:0;
        });
        const current=index();
        if(current!==lastIndex){
          lastIndex=current;
          count.textContent=String(current+1).padStart(2,'0')+' / '+String(n).padStart(2,'0')+' · '+list[current].title;
        }
      }
      function move(delta) {
        if(!list.length) return;
        target=(target===null?Math.round(phase):target)+delta;
        if(motion.matches){phase=target;target=null;render();}
      }
      prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
      preview.addEventListener('click',()=>{if(list.length)openPreview(list[index()],preview);});
      toggle.addEventListener('click',()=>{paused=!paused;setToggle();});
      container.addEventListener('keydown',e=>{
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}
      });
      let sx=null,sy=null,swiped=false;
      stage.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;swiped=false;});
      stage.addEventListener('pointerup',e=>{
        if(sx!==null && Math.abs(e.clientX-sx)>40 && Math.abs(e.clientX-sx)>Math.abs(e.clientY-sy)){
          swiped=true;move(e.clientX<sx?1:-1);
        } sx=null;
      });
      stage.addEventListener('pointercancel',()=>{sx=null;});
      stage.addEventListener('click',e=>{if(swiped){e.preventDefault();e.stopImmediatePropagation();swiped=false;}},true);
      new ResizeObserver(()=>{width=stage.clientWidth;render();}).observe(stage);
      let last=0;
      function tick(t) {
        const dt=last?Math.min(.05,(t-last)/1000):0;last=t;
        if(!paused && target===null && list.length>1) phase+=dt/7;
        else if(target!==null){
          phase+=(target-phase)*Math.min(1,dt*2.8);
          if(Math.abs(target-phase)<.003){phase=target;target=null;}
        }
        render();requestAnimationFrame(tick);
      }
      motion.addEventListener('change',()=>{if(motion.matches){paused=true;setToggle();}});
      setToggle();update(items);requestAnimationFrame(tick);
      return {update};
    }
    mountShelf(hero,sources.filter(x=>x.card.dataset.featured==='true'),true);
    const shelf = document.createElement('div');
    masonry.before(shelf);
    const workShelf = mountShelf(shelf,sources.filter(x=>!x.card.hidden),false);
    works.classList.add('books-ready');
    let pending=false;
    const observer=new MutationObserver(()=>{
      if(!pending){pending=true;requestAnimationFrame(()=>{
        pending=false;workShelf.update(sources.filter(x=>!x.card.hidden));
      });}
    });
    sources.forEach(x=>observer.observe(x.card,{attributes:true,attributeFilter:['hidden']}));
  }
  if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
