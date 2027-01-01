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
      const hint=bi('span','color-hint','Select a cover to expand','点击封面展开');
      controls.append(prev,status,next,hint);
      const replay=container.querySelector('.replay-intro');
      container.replaceChildren(stage,controls);if(replay)container.append(replay);
      container.classList.add('color-mounted');
      let current=Math.floor(items.length/2), expanded=false, closeTimer=0, lastMove=0;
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
          if(current===i&&expanded){clearTimeout(closeTimer);openPreview(item,block);}
          else expand(i);
        });
        return {block,image};
      });
      const weights=[1.15,.55,1.45,.75,1.3,.65,1,.7,1.4,.6,1.1,.8];
      function layout(){
        const width=stage.clientWidth;if(!width||!items.length)return;
        const gap=width<600?4:8, center=expanded?Math.min(330,Math.max(135,width*.26)):0;
        const offsets=new Array(items.length).fill(0), widths=new Array(items.length).fill(0);
        const right=[],left=[];
        for(let step=1;step<=Math.floor(items.length/2);step++)right.push((current+step)%items.length);
        for(let step=1;step<Math.ceil(items.length/2);step++)left.push((current-step+items.length)%items.length);
        if(expanded)widths[current]=center;
        else {
          right.unshift(current);
        }
        function place(indices,side){
          const available=Math.max(0,width/2-center/2-gap*(indices.length+1));
          const sum=indices.reduce((n,i)=>n+weights[i%weights.length],0);
          let cursor=center/2+gap;
          indices.forEach(i=>{
            const w=available*weights[i%weights.length]/sum;
            widths[i]=w;offsets[i]=side*(cursor+w/2);cursor+=w+gap;
          });
        }
        if(expanded){place(right,1);place(left,-1);}
        else {
          // Keep the selected spine at the center while filling both sides evenly.
          right.shift();
          const all=[...left.slice().reverse(),current,...right];
          const sum=all.reduce((n,i)=>n+weights[i%weights.length],0);
          const unit=(width-gap*(all.length+1))/sum;
          let cursor=-width/2+gap;
          all.forEach(i=>{
            const w=unit*weights[i%weights.length];widths[i]=w;offsets[i]=cursor+w/2;cursor+=w+gap;
          });
        }
        blocks.forEach(({block,image},i)=>{
          const front=expanded&&i===current, lean=front?0:[0,-3,2,0,3,-2][i%6];
          block.classList.toggle('is-front',front);block.setAttribute('aria-pressed',String(front));
          block.style.width=widths[i]+'px';
          block.style.height=(front?Math.min(325,center*1.18):[78,63,88,72,84,69][i%6])+(front?'px':'%');
          block.style.transform='translateX(-50%) translateX('+offsets[i]+'px) rotate('+lean+'deg)';
          block.style.zIndex=front?3:1;
          if(front&&!image.hasAttribute('src'))image.src=items[i].originalImage;
        });
        status.textContent=expanded?items[current].title:String(current+1).padStart(2,'0')+' / '+String(items.length).padStart(2,'0');
        status.setAttribute('aria-label',expanded?'Open project / 打开项目 · '+items[current].title:'Expand cover / 展开封面');
      }
      function collapse(){clearTimeout(closeTimer);expanded=false;layout();}
      function arm(){clearTimeout(closeTimer);closeTimer=setTimeout(collapse,6000);}
      function expand(i){current=(i+items.length)%items.length;expanded=true;layout();arm();}
      prev.addEventListener('click',()=>expand(current-1));
      next.addEventListener('click',()=>expand(current+1));
      status.addEventListener('click',()=>{
        if(expanded){clearTimeout(closeTimer);openPreview(items[current],status);}
        else expand(current);
      });
      stage.addEventListener('keydown',e=>{
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();expand(current+(e.key==='ArrowRight'?1:-1));}
      });
      let sx=null,swiped=false;
      stage.addEventListener('pointerdown',e=>{sx=e.clientX;swiped=false;});
      stage.addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>45){swiped=true;expand(current+(e.clientX<sx?1:-1));}sx=null;});
      stage.addEventListener('click',e=>{if(swiped){e.preventDefault();e.stopImmediatePropagation();swiped=false;}},true);
      stage.addEventListener('pointermove',()=>{
        const now=Date.now();if(expanded&&now-lastMove>500){lastMove=now;arm();}
      },{passive:true});
      new ResizeObserver(layout).observe(stage);
      new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&expanded)collapse();},{rootMargin:'60px'}).observe(stage);
      document.addEventListener('book-preview-change',()=>{if(dialog.open)clearTimeout(closeTimer);else if(expanded)arm();});
      layout();requestAnimationFrame(()=>stage.classList.add('is-ready'));
    }
    mountColorShelf(hero,sources);
    works.classList.add('books-ready','folders-ready');
    const filters=works.querySelector('.filters');filters.classList.add('folder-tabs');
    const results=document.createElement('div');results.className='folder-results';results.hidden=true;
    filters.after(results);
    const filterButtons=[...filters.querySelectorAll('.filter')];
    let selected=null, animations=[], listMode=false;
    function matches(item,category){
      return category==='all'||(category==='featured'?item.card.dataset.featured==='true':item.card.dataset.category.split(' ').includes(category));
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
      button.replaceChildren(number,label);
      button.addEventListener('click',()=>{
        selected=category;
        listSelect.value=category;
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
            {opacity:1,transform:'translateY(-2px) scale(1) rotate(var(--tilt))',offset:.84},
            {opacity:1,transform:'translateY(0) scale(1) rotate(var(--tilt))'}
          ],{duration:1150,delay:Math.min(i,7)*85,easing:'cubic-bezier(.25,.65,.25,1)',fill:'both'});
          animations.push(a);a.finished.then(()=>a.cancel()).catch(()=>{});
        });
      });
    }
    const heading=works.querySelector('.works-head h2');
    window.updateWorkHeading=()=>{
      const html=zh()?'作品<em>集。</em>':'Works<em>.</em>';
      if(heading.innerHTML!==html)heading.innerHTML=html;
    };
    window.updateWorkHeading();
    const listTools=document.createElement('div');listTools.className='list-tools';
    const listLabel=bi('label','list-filter-label','Category','分类');
    const listSelect=document.createElement('select');listSelect.id='work-category';listLabel.htmlFor='work-category';
    const categoryLabels={featured:['Selected','精选'],all:['All','全部'],interaction:['Interaction','交互'],product:['Product','产品'],research:['Research','研究']};
    Object.entries(categoryLabels).forEach(([key,[en,cn]])=>{
      const option=bi('option','',en,cn);option.value=key;listSelect.append(option);
    });
    listTools.append(listLabel,listSelect);filters.after(listTools);
    listSelect.addEventListener('change',()=>{
      const button=filterButtons.find(b=>b.dataset.filter===listSelect.value);
      if(button)button.click();
    });
    const views=document.createElement('div');views.className='work-view-switch';views.setAttribute('role','group');
    const buttons=[['folders','Folders','文件夹'],['list','List','列表']].map(([mode,en,cn])=>{
      const button=bi('button','work-view-button',en,cn);button.type='button';button.setAttribute('aria-pressed',String(mode==='folders'));
      button.addEventListener('click',()=>{
        listMode=mode==='list';works.classList.toggle('list-mode',listMode);
        buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
        results.hidden=listMode||!selected;
        if(listMode){
          const category=selected||'featured';
          filterButtons.find(b=>b.dataset.filter===category)?.click();
          listSelect.value=category;
        }
        if(!listMode&&selected)showResults(selected);
      });views.append(button);return button;
    });
    works.querySelector('.works-head-tools').prepend(views);
  }
  if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
