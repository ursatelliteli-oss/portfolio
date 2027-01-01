(() => {
  function init() {
    const hero = document.querySelector('.fan-gallery');
    const works = document.querySelector('.works');
    const masonry = works && works.querySelector('.masonry');
    if (!hero || !masonry || !window.caseNotes) return;
    const palette = [
      ['#e8753b','#211710'],['#b9d85a','#1d2810'],['#e1c982','#282112'],
      ['#303238','#ffffff'],['#e34522','#ffffff'],['#d97994','#28131b'],
      ['#a7b5a1','#19251c'],['#7654a8','#ffffff'],['#d8aa79','#2d2014']
    ];
    const sources = [...masonry.querySelectorAll('.project')].map((card,i) => {
      const href = card.dataset.href;
      const key = href.split('/').pop().replace('.html','');
      const note = window.caseNotes[key] || {};
      return {
        card, key, href, title:card.querySelector('h3').textContent,
        originalImage:'assets/work-covers/' + key + (key==='timeclip'?'.png':'.jpg'),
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
    sources.forEach(item=>{
      const body=item.card.querySelector('.case-body');
      const note=window.caseNotes[item.key]||{};
      if(body && note.line){
        const subtitle=bi('p','card-subtitle',note.line,note.lineZh||note.line);
        body.querySelector('h3').after(subtitle);
      }
    });
    function face(cls, text) {
      const el = document.createElement('span');
      el.className = 'book-face ' + cls;
      if (text) { const t=document.createElement('span');t.textContent=text;el.append(t); }
      return el;
    }
    function makeBack(item) {
      const back = face('book-back');
      const mark = document.createElement('span');mark.className='back-mark';mark.textContent='LS / PORTFOLIO';
      const title = document.createElement('span');title.className='back-title';title.textContent=item.title;
      const line = document.createElement('span');line.className='back-line';
      const note=window.caseNotes[item.key]||{};
      line.textContent=zh()?(note.lineZh||item.title):(note.line||item.title);
      back.append(mark,title,line);
      return back;
    }
    function makeBook(item) {
      const book = document.createElement('button');
      book.className='book-item';book.type='button';
      book.setAttribute('aria-label','Preview cover / 预览封面 · ' + item.title);
      book.style.setProperty('--cover-color',item.color);
      book.style.setProperty('--cover-ink',item.ink);
      const front = face('book-front');
      const number=sources.indexOf(item);
      front.classList.add('type-'+(number%3));
      front.style.setProperty('--title-ratio',item.title.length>28?'.13':item.title.length>20?'.15':item.title.length>14?'.175':'.19');
      const title = document.createElement('span');title.className='book-title';title.textContent=item.title;
      const art=document.createElement('span');art.className='book-art';
      const image = document.createElement('img');image.loading='lazy';image.decoding='async';
      image.dataset.src=item.originalImage;image.alt='';image.draggable=false;book._coverImage=image;
      art.append(image);front.append(title,art);
      book.append(front,makeBack(item),face('book-spine book-spine-left',item.title),
        face('book-spine book-spine-right',item.title),face('book-pages'),face('book-top'),face('book-bottom'));
      return book;
    }

    const dialog = document.createElement('dialog');
    dialog.className = 'book-dialog';
    dialog.setAttribute('aria-labelledby','book-dialog-title');
    document.body.append(dialog);
    let returnFocus, openTimer;
    function openPreview(item, trigger) {
      returnFocus = trigger;
      clearTimeout(openTimer);
      const close = document.createElement('button');
      close.type='button';close.className='book-dialog-close';close.textContent='×';
      close.setAttribute('aria-label','Close / 关闭');
      close.addEventListener('click',() => dialog.close());
      const scene=document.createElement('div');scene.className='open-book-scene';
      const spread=document.createElement('div');spread.className='open-book';
      spread.style.setProperty('--spread-ratio',item.key==='timeclip'?'3.5556':item.key==='eco-crowns'?'2.8272':'2.83');
      function originalCover() {
        const img=document.createElement('img');img.src=item.originalImage;img.alt='';img.decoding='async';img.draggable=false;
        return img;
      }
      const left=document.createElement('div');left.className='spread-page spread-page-left';left.append(originalCover());
      const right=document.createElement('div');right.className='spread-page spread-page-right';right.append(originalCover());
      const title=document.createElement('h2');title.id='book-dialog-title';title.className='spread-project-title';
      const enter=document.createElement('a');enter.href=item.href;enter.textContent=item.title+' ↗';
      enter.setAttribute('aria-label',item.title+' · Enter project / 进入项目详情');
      title.append(enter);right.append(title);
      const cover=document.createElement('div');cover.className='opening-cover';
      const front=document.createElement('div');front.className='opening-front';
      front.append(originalCover());
      const inside=document.createElement('div');inside.className='opening-inside';
      inside.append(originalCover());
      cover.append(front,inside);spread.append(left,right,cover);scene.append(spread);
      dialog.replaceChildren(close,scene);
      dialog.classList.remove('is-opening');
      document.body.classList.add('book-dialog-open');
      dialog.showModal();close.focus();
      document.dispatchEvent(new Event('book-preview-change'));
      const delay=matchMedia('(prefers-reduced-motion: reduce)').matches?0:650;
      openTimer=setTimeout(()=>{if(dialog.open)dialog.classList.add('is-opening');},delay);
    }
    dialog.addEventListener('click',e => {if(e.target===dialog) dialog.close();});
    dialog.addEventListener('close',() => {
      clearTimeout(openTimer);
      document.body.classList.remove('book-dialog-open');
      document.dispatchEvent(new Event('book-preview-change'));
      if(returnFocus && returnFocus.isConnected) returnFocus.focus({preventScroll:true});
    });

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let arrivals=[];
    function animateArrival(elements, bookMode=false) {
      arrivals.forEach(a=>a.cancel());arrivals=[];
      if(motion.matches) return;
      elements.forEach((el,i)=>{
        const alpha=bookMode?Number(el.style.opacity):1;
        if(alpha<.12 || !el.animate) return;
        const rise=22+(i%3)*4;
        const animation=el.animate([
          {offset:0,translate:'0 '+rise+'px',opacity:0},
          {offset:.65,translate:'0 -4px',opacity:alpha},
          {offset:.84,translate:'0 2px',opacity:alpha},
          {offset:1,translate:'0 0',opacity:alpha}
        ],{duration:760+(i%3)*55,delay:Math.min(i,5)*65,easing:'cubic-bezier(.22,.7,.22,1)',fill:'both'});
        arrivals.push(animation);
        animation.finished.then(()=>animation.cancel()).catch(()=>{});
      });
    }
    function mountShelf(container, items, heroShelf) {
      const stage = document.createElement('div');stage.className='book-stage';
      const controls = document.createElement('div');controls.className='book-controls';
      const prev = document.createElement('button');prev.type='button';prev.textContent='←';prev.setAttribute('aria-label','Previous / 上一本');
      const next = document.createElement('button');next.type='button';next.textContent='→';next.setAttribute('aria-label','Next / 下一本');
      const count = document.createElement('button');count.type='button';count.className='book-count';count.setAttribute('aria-label','Open current project / 打开当前项目');
      const preview = bi('button','book-primary','Preview cover ↗','预览封面 ↗');preview.type='button';
      const toggle = document.createElement('button');toggle.type='button';
      const swipeHint=bi('span','shelf-swipe-hint','↔  Swipe or use arrows','↔  左右滑动或点击箭头');
      controls.append(prev,count,next,preview,toggle,swipeHint);
      const replay = heroShelf && container.querySelector('.replay-intro');
      container.replaceChildren(stage,controls);
      if(replay) container.append(replay);
      container.classList.add(heroShelf?'books-mounted':'work-books');
      let list=[], books=[], shadows=[], phase=0, target=null, pendingPreview=null, paused=motion.matches, width=0, lastIndex=-1;
      let visible=false, frame=0, last=0, painted=0, sized=0;
      function setToggle() {
        const en=paused?'Play motion':'Pause motion', cn=paused?'播放动效':'暂停动效';
        toggle.dataset.en=en;toggle.dataset.zh=cn;toggle.textContent=zh()?cn:en;
      }
      function wrap(x,n){return ((x%n)+n)%n;}
      function index(){return list.length?wrap(Math.round(phase),list.length):0;}
      function update(nextList, animate=false) {
        const key=list[index()] && list[index()].key;
        list=nextList;books=[];shadows=[];stage.replaceChildren();lastIndex=-1;
        const at=list.findIndex(x=>x.key===key);phase=at>=0?at:0;target=null;pendingPreview=null;
        list.forEach(item=>{
          const book=makeBook(item);
          const shadow=document.createElement('span');shadow.className='book-floor-shadow';shadow.setAttribute('aria-hidden','true');
          stage.append(shadow);shadows.push(shadow);
          book.addEventListener('click',()=>selectBook(item,book));
          stage.append(book);books.push(book);
        });
        width=stage.clientWidth;render();
        if(animate && !heroShelf && visible) animateArrival(books,true);
      }
      function render() {
        if(!list.length || !width) return;
        const bw=Math.min(heroShelf?190:215,Math.max(100,width*(heroShelf ? .22 : .19)));
        const depth=Math.max(17,bw*.16), spacing=depth*1.27;
        if(sized!==bw){
          sized=bw;stage.style.setProperty('--bw',bw+'px');stage.style.setProperty('--depth',depth+'px');
        }
        const n=list.length;
        books.forEach((book,i)=>{
          const d=wrap(i-phase+n/2,n)-n/2, a=Math.abs(d), front=Math.exp(-a*2.5);
          const side=Math.sign(d), scale=1/(1+.19*a);
          const binding=bw*.56*(1-Math.exp(-a*2.1));
          const compact=spacing*Math.log(1+.19*a)/.19;
          const spread=n>=6 ? Math.max(0,width*.43-bw*.56)*Math.log(1+.19*a)/Math.log(1+.19*n/2) : compact;
          const x=side*(binding+compact*.3+spread*.7);
          const angle=-side*84*(1-front), z=50*front-10*a, y=7*front-5*(1-front);
          const margin=width/2-Math.abs(x)-depth*scale*.55;
          const seam=Math.min(1,Math.max(0,(n/2-a)/.55));
          const opacity=Math.max(0,Math.min(1,margin/(bw*.22)))*seam;
          const sideName=side>0?'right':'left';
          if(book.dataset.side!==sideName)book.dataset.side=sideName;
          book.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+y+'px,'+z+'px) rotateY('+angle+'deg) scale('+scale+')';
          const alpha=opacity.toFixed(2), layer=String(100-Math.round(a*10)), interactive=opacity>=.12;
          if(visible && a<2.3 && !book._coverImage.hasAttribute('src'))book._coverImage.src=book._coverImage.dataset.src;
          if(book._alpha!==alpha){book._alpha=alpha;book.style.opacity=alpha;}
          if(book._layer!==layer){book._layer=layer;book.style.zIndex=layer;}
          if(book._interactive!==interactive){
            book._interactive=interactive;book.style.pointerEvents=interactive?'auto':'none';book.tabIndex=interactive?0:-1;
          }
          const shadow=shadows[i], floor=y+bw*1.34*scale/2+7*scale;
          shadow.style.transform='translate(-50%,-50%) translate('+x+'px,'+floor+'px) scale('+scale+')';
          shadow.style.opacity=String(opacity*(.55+.35*front));
        });
        const current=index();
        if(current!==lastIndex){
          lastIndex=current;
          count.textContent=String(current+1).padStart(2,'0')+' / '+String(n).padStart(2,'0')+' · '+list[current].title;
        }
      }
      function selectBook(item,trigger) {
        const i=list.indexOf(item);
        if(i<0) return;
        const n=list.length;
        target=phase+wrap(i-phase+n/2,n)-n/2;
        pendingPreview=()=>openPreview(item,trigger);
        if(motion.matches){phase=target;target=null;render();const open=pendingPreview;pendingPreview=null;open();}
        else wake();
      }
      function move(delta) {
        if(!list.length) return;
        pendingPreview=null;
        target=(target===null?Math.round(phase):target)+delta;
        if(motion.matches){phase=target;target=null;render();}
        else wake();
      }
      prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
      preview.addEventListener('click',()=>{if(list.length)selectBook(list[index()],preview);});
      count.addEventListener('click',()=>{if(list.length)selectBook(list[index()],count);});
      toggle.addEventListener('click',()=>{paused=!paused;setToggle();wake();});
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
      function wake(){
        if(!frame && visible && !document.hidden && !dialog.open && (!paused || target!==null)){
          last=0;painted=0;frame=requestAnimationFrame(tick);
        }
      }
      function tick(t) {
        frame=0;
        if(!visible || document.hidden || dialog.open || (paused && target===null)){last=0;return;}
        const dt=last?Math.min(.1,(t-last)/1000):0;last=t;
        if(!paused && target===null && list.length>1) phase+=dt/7;
        else if(target!==null){
          phase+=(target-phase)*Math.min(1,dt*2.8);
          if(Math.abs(target-phase)<.003){
            phase=target;target=null;
            if(pendingPreview){const open=pendingPreview;pendingPreview=null;render();open();}
          }
        }
        if(!painted || t-painted>=25 || target===null && paused){render();painted=t;}
        frame=requestAnimationFrame(tick);
      }
      const visibility=new IntersectionObserver(entries=>{
        visible=entries[0].isIntersecting;
        if(!visible && frame){cancelAnimationFrame(frame);frame=0;last=0;}
        if(visible)wake();
      },{rootMargin:'100px'});
      visibility.observe(stage);
      document.addEventListener('visibilitychange',()=>{
        if(document.hidden && frame){cancelAnimationFrame(frame);frame=0;last=0;}
        else wake();
      });
      document.addEventListener('book-preview-change',()=>{
        if(dialog.open && frame){cancelAnimationFrame(frame);frame=0;last=0;}
        else wake();
      });
      motion.addEventListener('change',()=>{if(motion.matches){paused=true;setToggle();}});
      setToggle();update(items);
      return {update};
    }
    mountShelf(hero,sources.filter(x=>x.card.dataset.featured==='true'),true);
    const shelf = document.createElement('div');
    masonry.before(shelf);
    const workShelf = mountShelf(shelf,sources.filter(x=>!x.card.hidden),false);
    works.classList.add('books-ready');
    const views=document.createElement('div');views.className='work-view-switch';
    views.setAttribute('role','group');views.setAttribute('aria-label','Project display / 项目展示方式');
    const viewButtons=[['books','Books','书本'],['list','List','列表']].map(([mode,en,cn])=>{
      const button=bi('button','work-view-button',en,cn);button.type='button';
      button.setAttribute('aria-pressed',String(mode==='books'));
      button.addEventListener('click',()=>{
        works.classList.toggle('list-mode',mode==='list');
        viewButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      });
      views.append(button);return button;
    });
    works.querySelector('.works-head-tools').prepend(views);
    let activeFilter=works.querySelector('.filter.active')?.dataset.filter;
    works.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{
      if(button.dataset.filter===activeFilter) return;
      activeFilter=button.dataset.filter;
      if(works.classList.contains('list-mode'))requestAnimationFrame(()=>{
        animateArrival([...masonry.querySelectorAll('.project:not([hidden])')]);
      });
    }));
    sources.forEach(({card,href})=>{
      card.addEventListener('click',event=>{
        if(works.classList.contains('list-mode') && !event.target.closest('a,button')) location.href=href;
      });
    });
    let pending=false, previous=sources.filter(x=>!x.card.hidden).map(x=>x.key).join('|');
    const observer=new MutationObserver(()=>{
      if(!pending){pending=true;requestAnimationFrame(()=>{
        pending=false;
        const next=sources.filter(x=>!x.card.hidden), signature=next.map(x=>x.key).join('|');
        if(signature!==previous){
          previous=signature;workShelf.update(next,!works.classList.contains('list-mode'));
        }
      });}
    });
    sources.forEach(x=>observer.observe(x.card,{attributes:true,attributeFilter:['hidden']}));
  }
  if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
