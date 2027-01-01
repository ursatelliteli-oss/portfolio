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
      spread.style.setProperty('--spread-ratio',item.key==='timeclip'?'1.7778':item.key==='eco-crowns'?'1.4136':'1.415');
      function originalCover() {
        const img=document.createElement('img');img.src=item.originalImage;img.alt='';img.decoding='async';img.draggable=false;
        return img;
      }
      const artwork=document.createElement('div');artwork.className='spread-artwork';artwork.append(originalCover());
      const title=document.createElement('h2');title.id='book-dialog-title';title.className='spread-project-title';
      const enter=document.createElement('a');enter.href=item.href;enter.textContent=item.title+' ↗';
      enter.setAttribute('aria-label',item.title+' · Enter project / 进入项目详情');
      title.append(enter);artwork.append(title);
      const cover=document.createElement('div');cover.className='opening-cover';
      const front=document.createElement('div');front.className='opening-front';
      front.append(originalCover());
      const inside=document.createElement('div');inside.className='opening-inside';
      cover.append(front,inside);spread.append(artwork,cover);scene.append(spread);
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

    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    function mountColorShelf(container,items) {
      const stage=document.createElement('div');stage.className='color-shelf';
      stage.setAttribute('aria-label','Project covers / 项目封面');
      const controls=document.createElement('div');controls.className='color-controls';
      const prev=document.createElement('button');prev.type='button';prev.textContent='←';prev.setAttribute('aria-label','Previous / 上一个');
      const status=document.createElement('button');status.type='button';status.className='color-status';
      const next=document.createElement('button');next.type='button';next.textContent='→';next.setAttribute('aria-label','Next / 下一个');
      const pause=bi('button','color-pause','Pause motion','暂停动效');pause.type='button';
      controls.append(prev,status,next,pause);
      const replay=container.querySelector('.replay-intro');
      container.replaceChildren(stage,controls);if(replay)container.append(replay);
      container.classList.add('color-mounted');
      let current=0, paused=motion.matches, visible=false, timer=0, openTimer=0;
      if(paused){pause.dataset.en='Play motion';pause.dataset.zh='播放动效';pause.textContent=zh()?pause.dataset.zh:pause.dataset.en;}
      const blocks=items.map((item,i)=>{
        const block=document.createElement('button');block.type='button';block.className='color-block';
        block.style.setProperty('--block-color',item.color);block.style.setProperty('--block-ink',item.ink);
        block.setAttribute('aria-label',item.title);
        const spine=document.createElement('span');spine.className='color-spine';spine.textContent=item.title;
        const cover=document.createElement('span');cover.className='color-cover';
        const image=document.createElement('img');image.alt='';image.decoding='async';cover.append(image);
        const title=document.createElement('span');title.className='color-cover-title';title.textContent=item.title;cover.append(title);
        block.append(spine,cover);stage.append(block);
        block.addEventListener('click',()=>{
          select(i);clearTimeout(openTimer);
          openTimer=setTimeout(()=>openPreview(item,block),motion.matches?0:520);
        });
        return {block,image};
      });
      function layout(){
        const width=stage.clientWidth;if(!width||!items.length)return;
        const center=Math.min(285,Math.max(125,width*.27));
        const widths=items.map((_,i)=>Math.max(16,Math.min(76,width*[.048,.029,.064,.038,.052,.024][i%6])));
        let left=center/2+9,right=center/2+9;
        const offsets=new Array(items.length).fill(0);
        for(let step=1;step<=Math.floor(items.length/2);step++){
          const i=(current+step)%items.length;
          offsets[i]=right+widths[i]/2;right+=widths[i]+8;
        }
        for(let step=1;step<Math.ceil(items.length/2);step++){
          const i=(current-step+items.length)%items.length;
          offsets[i]=-left-widths[i]/2;left+=widths[i]+8;
        }
        blocks.forEach(({block,image},i)=>{
          const active=i===current, x=offsets[i], lean=active?0:[0,-4,2,0,4,-2][i%6];
          block.classList.toggle('is-front',active);block.setAttribute('aria-pressed',String(active));
          block.style.width=(active?center:widths[i])+'px';
          block.style.height=(active?Math.min(300,center*1.18):[78,63,88,72,84,69][i%6])+(active?'px':'%');
          block.style.transform='translateX(-50%) translateX('+x+'px) rotate('+lean+'deg)';
          block.style.opacity=Math.abs(x)>width/2?0:1;
          block.style.zIndex=active?3:1;
          block.tabIndex=Math.abs(x)>width/2?-1:0;
          if(active&&!image.src)image.src=items[i].originalImage;
        });
        status.textContent=String(current+1).padStart(2,'0')+' / '+String(items.length).padStart(2,'0')+' · '+items[current].title;
      }
      function select(i){if(i!==current){current=i;layout();}}
      function schedule(){
        clearInterval(timer);timer=0;
        if(visible&&!paused&&!document.hidden&&items.length>1)timer=setInterval(()=>select((current+1)%items.length),4800);
      }
      function step(d){select((current+d+items.length)%items.length);schedule();}
      prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
      status.addEventListener('click',()=>openPreview(items[current],status));
      pause.addEventListener('click',()=>{
        paused=!paused;pause.dataset.en=paused?'Play motion':'Pause motion';pause.dataset.zh=paused?'播放动效':'暂停动效';
        pause.textContent=zh()?pause.dataset.zh:pause.dataset.en;schedule();
      });
      stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowRight'?1:-1);}});
      let sx=null, mouseX=null;
      stage.addEventListener('pointermove',e=>{
        if(e.pointerType!=='mouse')return;
        if(mouseX!==null&&Math.abs(e.clientX-mouseX)<8)return;
        mouseX=e.clientX;
        const block=e.target.closest('.color-block');
        const i=blocks.findIndex(x=>x.block===block);if(i>=0)select(i);
      });
      stage.addEventListener('pointerdown',e=>{sx=e.clientX;});
      stage.addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>45)step(e.clientX<sx?1:-1);sx=null;});
      stage.addEventListener('pointercancel',()=>{sx=null;});
      stage.addEventListener('pointerenter',()=>clearInterval(timer));
      stage.addEventListener('pointerleave',()=>{mouseX=null;schedule();});
      stage.addEventListener('focusin',()=>clearInterval(timer));
      stage.addEventListener('focusout',schedule);
      new ResizeObserver(layout).observe(stage);
      new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();},{rootMargin:'80px'}).observe(stage);
      document.addEventListener('visibilitychange',schedule);
      document.addEventListener('book-preview-change',()=>{if(dialog.open)clearInterval(timer);else schedule();});
      layout();
    }
    mountColorShelf(hero,sources.filter(x=>x.card.dataset.featured==='true'));
    works.classList.add('books-ready','folders-ready');
    const filters=works.querySelector('.filters');filters.classList.add('folder-tabs');
    const results=document.createElement('div');results.className='folder-results';results.hidden=true;
    filters.after(results);
    const filterButtons=[...filters.querySelectorAll('.filter')];
    let selected=null, animations=[], listMode=false;
    function matches(item,category){
      return category==='all'||(category==='featured'?item.card.dataset.featured==='true':item.card.dataset.category.split(' ').includes(category));
    }
    function loadPreview(button){
      button.querySelectorAll('img[data-src]').forEach(img=>{img.src=img.dataset.src;delete img.dataset.src;});
    }
    filterButtons.forEach((button,i)=>{
      const category=button.dataset.filter;
      const holder=document.createElement('div');holder.className='folder-holder';
      button.before(holder);holder.append(button);
      button.classList.add('folder-tab');button.setAttribute('aria-expanded','false');
      const number=document.createElement('span');number.className='folder-number';number.textContent=String(i+1).padStart(2,'0');
      const label=document.createElement('span');label.className='folder-label';label.textContent=button.textContent;
      const labels={featured:['Selected','精选'],all:['All','全部'],interaction:['Interaction','交互'],product:['Product','产品'],research:['Research','研究']};
      label.dataset.en=labels[category][0];label.dataset.zh=labels[category][1];label.textContent=zh()?label.dataset.zh:label.dataset.en;
      const fan=document.createElement('span');fan.className='folder-fan';fan.setAttribute('aria-hidden','true');
      sources.filter(x=>matches(x,category)).slice(0,3).forEach((item,j)=>{
        const img=document.createElement('img');img.alt='';img.dataset.src=item.originalImage;
        img.style.setProperty('--fan-i',j);fan.append(img);
      });
      button.replaceChildren(fan,number,label);
      button.addEventListener('pointerenter',()=>loadPreview(button));
      button.addEventListener('focus',()=>loadPreview(button));
      button.addEventListener('click',()=>{
        selected=category;
        filterButtons.forEach(b=>{b.setAttribute('aria-expanded',String(b===button));b.closest('.folder-holder').classList.toggle('is-open',b===button);});
        if(!listMode)showResults(category);
        else requestAnimationFrame(()=>{
          animations.forEach(a=>a.cancel());animations=[];
          if(motion.matches)return;
          masonry.querySelectorAll('.project:not([hidden])').forEach((card,j)=>{
            if(!card.animate)return;
            const a=card.animate([
              {opacity:0,translate:'0 25px'},
              {opacity:1,translate:'0 -4px',offset:.7},
              {opacity:1,translate:'0 0'}
            ],{duration:800,delay:Math.min(j,5)*65,easing:'cubic-bezier(.22,.7,.2,1)',fill:'both'});
            animations.push(a);a.finished.then(()=>a.cancel()).catch(()=>{});
          });
        });
      });
    });
    function showResults(category){
      animations.forEach(a=>a.cancel());animations=[];
      results.replaceChildren();results.hidden=false;
      const cards=[];
      sources.filter(x=>matches(x,category)).forEach((item,i)=>{
        const card=document.createElement('button');card.type='button';card.className='polaroid';
        card.style.setProperty('--tilt',[-3,2,-1,3,0,-2][i%6]+'deg');
        const image=document.createElement('img');image.src=item.originalImage;image.alt='';image.loading='lazy';image.decoding='async';
        const caption=document.createElement('span');caption.textContent=item.title;
        card.append(image,caption);card.addEventListener('click',()=>openPreview(item,card));results.append(card);cards.push(card);
      });
      if(motion.matches)return;
      requestAnimationFrame(()=>{
        if(selected!==category || listMode || results.hidden)return;
        const origin=filterButtons.find(b=>b.dataset.filter===category).getBoundingClientRect();
        const boxes=cards.map(card=>card.getBoundingClientRect());
        cards.forEach((card,i)=>{
          if(!card.animate)return;
          const box=boxes[i], dx=origin.left+origin.width/2-box.left-box.width/2;
          const dy=origin.top-box.top-box.height/2;
          const a=card.animate([
            {opacity:0,transform:'translate('+dx+'px,'+(dy+12)+'px) scale(.32) rotate(0deg)'},
            {opacity:1,transform:'translate('+dx+'px,'+(dy-55)+'px) scale(.56) rotate(-5deg)',offset:.28},
            {opacity:1,transform:'translateY(-5px) scale(1) rotate(var(--tilt))',offset:.8},
            {opacity:1,transform:'translateY(0) scale(1) rotate(var(--tilt))'}
          ],{duration:950,delay:Math.min(i,7)*75,easing:'cubic-bezier(.22,.7,.2,1)',fill:'both'});
          animations.push(a);a.finished.then(()=>a.cancel()).catch(()=>{});
        });
      });
    }
    const views=document.createElement('div');views.className='work-view-switch';views.setAttribute('role','group');
    const buttons=[['folders','Folders','文件夹'],['list','List','列表']].map(([mode,en,cn])=>{
      const button=bi('button','work-view-button',en,cn);button.type='button';button.setAttribute('aria-pressed',String(mode==='folders'));
      button.addEventListener('click',()=>{
        listMode=mode==='list';works.classList.toggle('list-mode',listMode);
        buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
        results.hidden=listMode||!selected;
        if(!listMode&&selected)showResults(selected);
      });views.append(button);return button;
    });
    works.querySelector('.works-head-tools').prepend(views);
  }
  if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
