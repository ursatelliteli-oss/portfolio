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
        thumbnail:'assets/work-covers/thumbs/' + key + '.webp',
        tags:note.meta || '', tagsZh:note.metaZh || '',
        color:palette[i % palette.length][0], ink:palette[i % palette.length][1]
      };
    });
    // Keep small previews ready while preserving original covers for project details.
    const thumbCache=new Map();
    function warmThumb(item){
      if(thumbCache.has(item.key))return;
      const image=new Image();
      image.decoding='async';
      image.src=item.thumbnail;
      thumbCache.set(item.key,image);
    }
    function setThumb(image,item){
      image.decoding='async';
      image.addEventListener('error',()=>{image.src=item.originalImage;},{once:true});
      image.src=item.thumbnail;
    }
    function warmPreviews(){
      if(navigator.connection?.saveData)return;
      let index=0;
      const idle=window.requestIdleCallback
        ? fn=>window.requestIdleCallback(fn,{timeout:2500})
        : fn=>setTimeout(fn,500);
      function batch(){
        for(let n=0;n<2&&index<sources.length;n++)warmThumb(sources[index++]);
        if(index<sources.length)idle(batch);
      }
      idle(batch);
    }
    if(document.readyState==='complete')warmPreviews();
    else window.addEventListener('load',warmPreviews,{once:true});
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
    dialog.className = 'shelf-dialog';
    dialog.setAttribute('aria-labelledby','book-dialog-title');
    document.body.append(dialog);
    let returnFocus, openTimer;
    function openPreview(item, trigger, sourceRect) {
      returnFocus = trigger;
      clearTimeout(openTimer);
      const close = document.createElement('button');
      close.type='button';close.className='shelf-dialog-close';close.textContent='×';
      close.setAttribute('aria-label','Close / 关闭');
      close.addEventListener('click',() => dialog.close());
      const panel=document.createElement('div');panel.className='shelf-dialog-panel';
      const scene=document.createElement('div');scene.className='shelf-book-scene';
      scene.style.setProperty('--cover-ratio',item.key==='timeclip'?'1.7778':item.key==='eco-crowns'?'1.4136':'1.415');
      scene.style.setProperty('--cover-color',item.color);
      const book=document.createElement('div');book.className='shelf-book';
      const face=document.createElement('div');face.className='shelf-book-face';
      const img=document.createElement('img');img.src=item.originalImage;img.alt=item.title;img.decoding='async';img.draggable=false;
      face.append(img);
      const spine=document.createElement('div');spine.className='shelf-book-spine';spine.textContent=item.title;
      const top=document.createElement('div');top.className='shelf-book-top';
      const back=document.createElement('div');back.className='shelf-book-back';
      const edge=document.createElement('div');edge.className='shelf-book-edge';
      const bottom=document.createElement('div');bottom.className='shelf-book-bottom';
      book.append(face,back,spine,edge,top,bottom);scene.append(book);
      const info=document.createElement('div');info.className='shelf-dialog-info';
      const title=document.createElement('h2');title.id='book-dialog-title';title.textContent=item.title;
      const note=window.caseNotes[item.key]||{};
      const category=bi('p','shelf-dialog-category',note.meta||'',note.metaZh||note.meta||'');
      const description=bi('p','shelf-dialog-description',note.intro||note.line||'',note.introZh||note.lineZh||note.intro||'');
      const enter=document.createElement('a');enter.href=item.href;enter.className='shelf-dialog-link';
      enter.append(bi('span','','View project details','查看项目详情'));
      const arrow=document.createElement('span');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');enter.append(arrow);
      info.append(category,title,description,enter);
      const content=document.createElement('div');content.className='shelf-dialog-content';
      content.append(scene,info);panel.append(content,close);dialog.replaceChildren(panel);
      const start=sourceRect||trigger.getBoundingClientRect();
      dialog.showModal();close.focus({preventScroll:true});
      document.body.classList.add('book-dialog-open');
      const end=scene.getBoundingClientRect();
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&end.width&&book.animate){
        const dx=start.left+start.width/2-end.left-end.width/2;
        const dy=start.top+start.height/2-end.top-end.height/2;
        const sy=Math.min(1,Math.max(.15,start.height/end.height));
        const depth=Math.max(18,Math.min(64,start.width*.75));
        // Move the closed book out of the shelf before opening its pages.
        const flight=book.cloneNode(true);flight.classList.add('shelf-flight');
        flight.style.setProperty('--cover-color',item.color);
        flight.style.setProperty('--block-ink',item.ink);
        flight.style.setProperty('--book-depth',depth+'px');
        flight.setAttribute('aria-hidden','true');
        const flightFace=flight.querySelector('.shelf-book-face');
        const flightTitle=document.createElement('span');flightTitle.className='shelf-flight-title';
        flightTitle.textContent=item.title;flightFace.replaceChildren(flightTitle);
        Object.assign(flight.style,{left:end.left+'px',top:end.top+'px',width:end.width+'px',height:end.height+'px'});
        dialog.append(flight);book.style.visibility='hidden';
        const animation=flight.animate([
          {transform:'translate3d('+dx+'px,'+dy+'px,0) perspective(1900px) rotateY(90deg) scaleY('+sy+')',offset:0},
          {transform:'translate3d('+dx*.72+'px,'+dy*.72+'px,0) perspective(1900px) rotateY(78deg) scaleY('+Math.min(1,sy*1.08)+')',offset:.18},
          {transform:'translate3d('+dx*.22+'px,'+dy*.22+'px,0) perspective(1900px) rotateY(38deg) scaleY('+(.75+.25*sy)+')',offset:.57},
          {transform:'translate3d(0,0,0) perspective(1900px) rotateY(-5deg) scaleY(1)',offset:.88},
          {transform:'translate3d(0,0,0) perspective(1900px) rotateY(0deg) scaleY(1)',offset:1}
        ],{duration:850,easing:'cubic-bezier(.22,.55,.2,1)',fill:'both'});
        const motions=[animation];let spread;
        let done=false;
        const finish=()=>{
          if(done)return;done=true;flight.remove();spread?.remove();book.style.visibility='';
          motions.forEach(a=>a.cancel());dialog.removeEventListener('close',finish);
        };
        dialog.addEventListener('close',finish,{once:true});
        (async()=>{
          try{
            await animation.finished;if(done||!dialog.open)return finish();
            spread=document.createElement('div');spread.className='shelf-flip-scene';
            spread.setAttribute('aria-hidden','true');
            Object.assign(spread.style,{left:end.left+'px',top:end.top+'px',width:end.width+'px',height:end.height+'px'});
            const pages=document.createElement('div');pages.className='shelf-flip-spread';
            spread.append(pages);dialog.append(spread);flight.remove();
            const opening=pages.animate([
              {transform:'perspective(1800px) rotateY(16deg) scaleX(.86)',opacity:.7},
              {transform:'perspective(1800px) rotateY(0) scaleX(1)',opacity:1}
            ],{duration:340,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'});
            motions.push(opening);
            const turns=[];
            for(let i=0;i<4;i++){
              const sheet=document.createElement('div');sheet.className='shelf-flip-sheet';
              sheet.style.zIndex=String(4-i);
              const front=document.createElement('div');front.className='shelf-sheet-front';
              const back=document.createElement('div');back.className='shelf-sheet-back';
              if(i===0){
                const mark=document.createElement('span');mark.className='shelf-sheet-mark';
                mark.textContent=item.title;front.append(mark);
              }
              const number=document.createElement('span');number.className='shelf-sheet-number';
              number.textContent=String(i+1).padStart(2,'0');front.append(number);
              sheet.append(front,back);pages.append(sheet);
              const turn=sheet.animate([
                {transform:'rotateY(0deg)'},
                {transform:'rotateY(-88deg)',offset:.5},
                {transform:'rotateY(-179deg)'}
              ],{duration:650,delay:180+i*165,easing:'cubic-bezier(.3,.05,.25,1)',fill:'both'});
              motions.push(turn);turns.push(turn);
            }
            await Promise.all(turns.map(a=>a.finished));if(done||!dialog.open)return finish();
            book.style.visibility='';
            const reveal=book.animate([
              {transform:'perspective(1600px) rotateY(9deg) scale(.94)',opacity:0},
              {transform:'perspective(1600px) rotateY(0) scale(1)',opacity:1}
            ],{duration:480,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'});
            const fade=spread.animate([{opacity:1},{opacity:0}],{duration:220,easing:'ease-out',fill:'both'});
            motions.push(reveal,fade);await reveal.finished;finish();
          }catch(_){finish();}
        })();
      }
    }
    dialog.addEventListener('click',e => {if(e.target===dialog) dialog.close();});
    dialog.addEventListener('close',() => {
      clearTimeout(openTimer);
      document.body.classList.remove('book-dialog-open');
      document.dispatchEvent(new Event('book-preview-change'));
      if(returnFocus && returnFocus.isConnected) returnFocus.focus({preventScroll:true});
    });

    const postcardDialog=document.createElement('dialog');
    postcardDialog.className='postcard-dialog';
    postcardDialog.setAttribute('aria-labelledby','postcard-title');
    document.body.append(postcardDialog);
    const projectDates={
      timeclip:'2026.04 – 2026.05',
      petloop:'2026.03 – 2026.06',
      'selfless-trace':'2025.12 – 2026.01'
    };
    let postcardTrigger=null,flipTimer=0;
    function openPostcard(item,trigger){
      postcardTrigger=trigger;
      const note=window.caseNotes[item.key]||{};
      const close=document.createElement('button');close.type='button';close.className='postcard-close';
      close.textContent='×';close.setAttribute('aria-label','Close / 关闭');
      close.addEventListener('click',()=>postcardDialog.close());
      const layout=document.createElement('div');layout.className='postcard-layout';
      const scene=document.createElement('div');scene.className='postcard-scene';
      scene.style.setProperty('--postcard-ratio',item.key==='timeclip'?'1.7778':item.key==='eco-crowns'?'1.4136':'1.415');
      const flipper=document.createElement('div');flipper.className='postcard-flipper';
      const front=document.createElement('div');front.className='postcard-face postcard-front';
      const img=document.createElement('img');
      const thumbnail=trigger.querySelector('img');
      img.src=thumbnail?.currentSrc||thumbnail?.src||item.originalImage;
      img.alt=item.title;img.decoding='async';front.append(img);
      const back=document.createElement('div');back.className='postcard-face postcard-back';
      const backImage=document.createElement('img');backImage.src=img.src;backImage.alt='';backImage.decoding='async';
      back.append(backImage);
      const backLabel=document.createElement('span');backLabel.className='postcard-back-label';backLabel.textContent=item.title;
      back.append(backLabel);flipper.append(front,back);scene.append(flipper);
      // Show the preview immediately, then upgrade both faces to the full cover.
      const fullCover=new Image();
      fullCover.decoding='async';
      fullCover.onload=()=>{if(img.isConnected){img.src=fullCover.src;backImage.src=fullCover.src;}};
      fullCover.src=item.originalImage;
      const info=document.createElement('div');info.className='postcard-info';
      const title=document.createElement('h2');title.id='postcard-title';title.textContent=item.title;
      const date=document.createElement('p');date.className='postcard-date';
      const dateText=projectDates[item.key]||(zh()?'时间未注明':'Date not specified');
      date.textContent=dateText;
      const description=document.createElement('p');description.className='postcard-description';
      description.textContent=(zh()?note.introZh:note.intro)||note.line||'';
      const link=document.createElement('a');link.className='postcard-link';link.href=item.href;
      const linkText=bi('span','','View project details','查看项目详情');
      const arrow=document.createElement('span');arrow.className='postcard-arrow';arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
      link.append(linkText,arrow);info.append(title,date,description,link);layout.append(scene,info);
      postcardDialog.replaceChildren(close,layout);
      postcardDialog.classList.remove('is-flipped');
      postcardDialog.showModal();close.focus();
      // Keep both faces painted while the single composited surface turns.
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(!postcardDialog.open)return;
        flipper.classList.add('is-animating');postcardDialog.classList.add('is-flipped');
        clearTimeout(flipTimer);flipTimer=setTimeout(()=>flipper.classList.remove('is-animating'),750);
      }));
    }
    postcardDialog.addEventListener('click',e=>{if(e.target===postcardDialog)postcardDialog.close();});
    postcardDialog.addEventListener('close',()=>{
      clearTimeout(flipTimer);postcardDialog.classList.remove('is-flipped');
      postcardTrigger?.focus({preventScroll:true});
    });

    const portraitStack=document.querySelector('.portrait-stack');
    if(portraitStack){
      const viewer=document.createElement('dialog');viewer.className='portrait-viewer';
      viewer.setAttribute('aria-label','Portraits / 个人照片');
      const close=document.createElement('button');close.type='button';close.className='portrait-close';
      close.textContent='×';close.setAttribute('aria-label','Close / 关闭');
      const image=document.createElement('img');image.alt='Li Sixuan / 李思萱';
      const tabs=document.createElement('div');tabs.className='portrait-tabs';
      const files=['assets/portrait-main.jpg','assets/portrait-secondary.jpg'];
      const tabButtons=files.map((_,i)=>{
        const button=document.createElement('button');button.type='button';button.textContent='0'+(i+1);
        button.setAttribute('aria-label',i===0?'Main portrait / 主图':'Second portrait / 副图');
        button.addEventListener('click',()=>showPortrait(i));tabs.append(button);return button;
      });
      function showPortrait(i){
        image.src=files[i];tabButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      }
      let portraitTrigger;
      portraitStack.querySelectorAll('button[data-portrait]').forEach(button=>{
        button.addEventListener('click',()=>{
          portraitTrigger=button;showPortrait(Number(button.dataset.portrait));
          viewer.showModal();close.focus();
        });
      });
      close.addEventListener('click',()=>viewer.close());
      viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close();});
      viewer.addEventListener('close',()=>portraitTrigger?.focus({preventScroll:true}));
      viewer.append(close,image,tabs);document.body.append(viewer);
      const portraits=[...portraitStack.querySelectorAll('button[data-portrait]')];
      let portraitIndex=0,portraitTimer=0,portraitVisible=false,portraitPaused=false;
      const portraitMotion=matchMedia('(prefers-reduced-motion: reduce)');
      let portraitAnimations=[];
      let portraitTransition=0;
      function setPortrait(index){
        const previous=portraitIndex,token=++portraitTransition;
        portraitAnimations.forEach(a=>a.cancel());portraitAnimations=[];
        const incoming=portraits.find(b=>Number(b.dataset.portrait)===index);
        const outgoing=portraits.find(b=>Number(b.dataset.portrait)===previous);
        portraitIndex=index;
        portraits.forEach(b=>{
          const active=Number(b.dataset.portrait)===index;
          b.classList.toggle('is-active',active);
          b.classList.remove('is-leaving');
          b.tabIndex=active?0:-1;b.setAttribute('aria-hidden',String(!active));
        });
        portraitStack.classList.toggle('is-flipped',index===1);
        if(previous===index||portraitMotion.matches||!incoming?.animate||!outgoing?.animate)return;
        outgoing.classList.add('is-leaving');
        const easing='cubic-bezier(.22,.7,.2,1)';
        portraitAnimations=[
          incoming.animate([
            {transform:'perspective(900px) translate(12px,10px) rotateY(12deg) rotate(3deg) scale(.98)',opacity:1},
            {transform:'perspective(900px) translate(0,0) rotateY(0) rotate(0) scale(1)',opacity:1}
          ],{duration:850,easing,fill:'both'}),
          outgoing.animate([
            {transform:'perspective(900px) translate(0,0) rotateY(0) rotate(0)',opacity:1},
            {transform:'perspective(900px) translate(-14px,-2px) rotateY(-12deg) rotate(-4deg)',opacity:0}
          ],{duration:760,easing,fill:'both'})
        ];
        Promise.allSettled(portraitAnimations.map(a=>a.finished)).then(()=>{
          if(token!==portraitTransition)return;
          outgoing.classList.remove('is-leaving');
          portraitAnimations.forEach(a=>a.cancel());portraitAnimations=[];
        });
      }
      function schedulePortrait(){
        clearTimeout(portraitTimer);
        if(!portraitVisible||portraitPaused||document.hidden||viewer.open||portraitMotion.matches)return;
        portraitTimer=setTimeout(()=>{if(!viewer.open)setPortrait(1-portraitIndex);schedulePortrait();},5200);
      }
      portraitStack.addEventListener('pointerenter',()=>{portraitPaused=true;schedulePortrait();});
      portraitStack.addEventListener('pointerleave',()=>{portraitPaused=false;schedulePortrait();});
      portraitStack.addEventListener('focusin',()=>{portraitPaused=true;schedulePortrait();});
      portraitStack.addEventListener('focusout',()=>{portraitPaused=portraitStack.matches(':hover');schedulePortrait();});
      viewer.addEventListener('close',schedulePortrait);
      document.addEventListener('visibilitychange',schedulePortrait);
      portraitMotion.addEventListener('change',schedulePortrait);
      new IntersectionObserver(entries=>{
        portraitVisible=entries[0].isIntersecting;schedulePortrait();
      },{threshold:.2}).observe(portraitStack);
      setPortrait(0);
    }

    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    function mountColorShelf(container,items) {
      const stage=document.createElement('div');stage.className='color-shelf';
      stage.setAttribute('aria-label','Project covers / 项目封面');
      const controls=document.createElement('div');controls.className='color-controls';
      const prev=document.createElement('button');prev.type='button';prev.textContent='←';prev.setAttribute('aria-label','Previous / 上一个');
      const status=document.createElement('button');status.type='button';status.className='color-status';
      const next=document.createElement('button');next.type='button';next.textContent='→';next.setAttribute('aria-label','Next / 下一个');
      const hint=bi('span','color-hint','Click a spine to open','点击书脊打开');
      controls.append(prev,status,next,hint);
      const replay=container.querySelector('.replay-intro');
      container.replaceChildren(stage,controls);if(replay)container.append(replay);
      container.classList.add('color-mounted');
      let hovered=-1,pinned=-1,centered=-1,timer=0,openTimer=0,lastX=null;
      const weights=[1.15,.52,1.35,1.1,.9,.48,1.3,.95,.5,1.15,1.4,.55,1.1];
      const lean=[0,-7,0,0,0,8,0,0,-7,0,0,6,0];
      const heights=[85,60,75,88,72,48,68,82,55,73,90,59,78];
      const blocks=items.map((item,i)=>{
        const block=document.createElement('button');block.type='button';block.className='color-block';
        block.style.setProperty('--block-color',item.color);block.style.setProperty('--block-ink',item.ink);
        block.setAttribute('aria-label',item.title);
        const spine=document.createElement('span');
        spine.className='color-spine spine-type-'+([0,2,1,3,0,2,1,3,2,0,1,2,3][i]||0);
        const spineIndex=document.createElement('span');spineIndex.className='spine-index';
        spineIndex.textContent=String(i+1).padStart(2,'0');
        const spineTitle=document.createElement('span');spineTitle.className='spine-title';spineTitle.textContent=item.title;
        spine.append(spineIndex,spineTitle);
        const book=document.createElement('span');book.className='color-book';
        const spineFace=document.createElement('span');spineFace.className='color-book-spine';
        const cover=document.createElement('span');cover.className='color-cover cover-type-'+([0,2,1,3,0,2,1,3,2,0,1,2,3][i]||0);
        const coverIndex=document.createElement('span');coverIndex.className='cover-index';coverIndex.textContent=spineIndex.textContent;
        const coverTitle=document.createElement('span');coverTitle.className='color-cover-title';coverTitle.textContent=item.title;
        cover.append(coverIndex,coverTitle);
        const back=document.createElement('span');back.className='color-book-back';
        const edge=document.createElement('span');edge.className='color-book-edge';
        spineFace.append(spine);book.append(cover,back,spineFace,edge);block.append(book);stage.append(block);
        block.addEventListener('focus',()=>{hovered=i;layout();});
        block.addEventListener('click',()=>select(i,block));
        return {block,spineTitle};
      });
      const measure=document.createElement('canvas').getContext('2d');
      const typeFactors=blocks.map(({spineTitle})=>{
        const style=getComputedStyle(spineTitle);
        if(!measure)return 0.6*Math.max(...spineTitle.textContent.split(/\s+/).map(w=>w.length));
        measure.font=style.fontStyle+' '+style.fontWeight+' 100px '+style.fontFamily;
        const words=spineTitle.textContent.split(/\s+/);
        return Math.max(...words.map(word=>measure.measureText(style.textTransform==='uppercase'?word.toUpperCase():word).width/100));
      });
      function layout(){
        const width=stage.clientWidth;if(!width)return;
        const active=centered>=0?centered:hovered>=0?hovered:pinned;
        const gap=width<600?2:5,room=Math.max(1,width-gap*(items.length-1));
        const height=stage.clientHeight;
        // Reserve the rotated footprint of each narrow spine.
        const angles=items.map((_,i)=>i===active?0:(lean[i]||0)*(width<600?.32:width<950?.65:1)*Math.PI/180);
        const bookHeights=items.map((_,i)=>height*(i===active?88:heights[i%heights.length])/100);
        const overhang=angles.map((a,i)=>Math.abs(bookHeights[i]*Math.sin(a)));
        const available=Math.max(1,room-overhang.reduce((a,b)=>a+b,0));
        const big=active<0?0:Math.min(300,Math.max(available/items.length,available*(width<600?.34:.25)));
        const sum=items.reduce((n,_,i)=>n+(i===active?0:weights[i%weights.length]*Math.cos(angles[i])),0);
        const unit=(available-big)/sum;
        const widths=items.map((_,i)=>i===active?big:unit*weights[i%weights.length]);
        const restSum=items.reduce((n,_,i)=>n+weights[i%weights.length],0);
        let cursor=0;
        blocks.forEach(({block},i)=>{
          const front=i===active;
          block.classList.toggle('is-front',front);block.classList.toggle('is-centered',centered>=0);
          block.setAttribute('aria-pressed',String(pinned===i));
          block.style.width=widths[i]+'px';
          block.style.setProperty('--book-width',big>0?big+'px':Math.min(300,Math.max(100,available*.25))+'px');
          block.style.setProperty('--spine-depth',(front?Math.max(8,available*weights[i%weights.length]/restSum):widths[i])+'px');
          const typeSize=Math.min(32,Math.max(4,(widths[i]*.84-2)/typeFactors[i]));
          block.style.setProperty('--spine-size',typeSize+'px');
          block.style.setProperty('--spine-small-size',Math.min(11,Math.max(4,(widths[i]*.82-2)/typeFactors[i]))+'px');
          block.style.height=bookHeights[i]+'px';
          const angle=angles[i],shift=angle<0?overhang[i]:0;
          block.style.bottom=(12+Math.max(0,widths[i]*Math.sin(angle)))+'px';
          const x=centered>=0&&front?(width-big)/2:cursor+shift;
          block.style.transform='translateX('+x+'px) rotate('+angle+'rad)';
          block.style.opacity=centered>=0&&!front?'0':'1';
          block.style.pointerEvents=centered>=0?'none':'auto';
          cursor+=widths[i]*Math.cos(angle)+overhang[i]+gap;
        });
        status.textContent=active>=0?items[active].title:'01 / '+String(items.length).padStart(2,'0');
      }
      function reset(){clearTimeout(timer);clearTimeout(openTimer);hovered=pinned=centered=-1;lastX=null;layout();}
      function arm(){clearTimeout(timer);timer=setTimeout(()=>{pinned=-1;hovered=-1;layout();},10000);}
      function select(i,trigger){
        const sourceRect=blocks[i].block.getBoundingClientRect();
        clearTimeout(timer);pinned=i;hovered=-1;layout();
        openPreview(items[i],blocks[i].block,sourceRect);
      }
      function step(d){
        const current=hovered>=0?hovered:pinned;
        pinned=(current+d+items.length)%items.length;hovered=-1;layout();arm();
      }
      prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
      status.addEventListener('click',()=>{
        const i=pinned>=0?pinned:hovered>=0?hovered:0;
        select(i,status);
      });
      stage.addEventListener('pointermove',e=>{
        if(e.pointerType!=='mouse'||centered>=0)return;
        if(lastX!==null&&Math.abs(e.clientX-lastX)<5)return;
        lastX=e.clientX;
        const i=blocks.findIndex(x=>x.block===e.target.closest('.color-block'));
        if(i>=0&&i!==hovered){hovered=i;layout();}
      },{passive:true});
      stage.addEventListener('pointerleave',()=>{lastX=null;hovered=-1;layout();});
      stage.addEventListener('keydown',e=>{
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowRight'?1:-1);}
        if(e.key==='Escape')reset();
      });
      let sx=null,swiped=false;
      stage.addEventListener('pointerdown',e=>{sx=e.clientX;swiped=false;});
      stage.addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>45){swiped=true;step(e.clientX<sx?1:-1);}sx=null;});
      stage.addEventListener('click',e=>{if(swiped){e.preventDefault();e.stopImmediatePropagation();swiped=false;}},true);
      new ResizeObserver(layout).observe(stage);
      new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)reset();},{rootMargin:'80px'}).observe(stage);
      layout();requestAnimationFrame(()=>stage.classList.add('is-ready'));
    }
    mountColorShelf(hero,sources);
    works.classList.add('books-ready','folders-ready');
    const filters=works.querySelector('.filters');filters.classList.add('folder-tabs');
    const results=document.createElement('div');results.className='folder-results';results.hidden=true;
    filters.after(results);
    let previewOwner=null;
    function hidePreview(owner){
      if(owner && previewOwner!==owner)return;
      previewOwner?.querySelector('.folder-fan')?.classList.remove('is-visible');
      previewOwner=null;
    }
    function showPreview(holder,fan){
      if(listMode || holder.classList.contains('is-open'))return;
      hidePreview();previewOwner=holder;
      requestAnimationFrame(()=>{if(previewOwner===holder)fan.classList.add('is-visible');});
    }
    window.addEventListener('resize',()=>hidePreview(),{passive:true});
    const filterButtons=[...filters.querySelectorAll('.filter')];
    let selected=null, animations=[], listMode=false;
    function matches(item,category){
      return category==='all'||(category==='featured'?item.card.dataset.featured==='true':item.card.dataset.category.split(' ').includes(category));
    }
    const fanExamples={
      featured:['kidulting','blue-algorithm','eco-crowns'],
      all:['timeclip','petloop','free-harness'],
      interaction:['digital-hoarding','selfless-trace','aegis-circle'],
      product:['planetary-diet','longchi-umbrella','cerebotune-serenity'],
      research:['targeting-x-bionic','kidulting','planetary-diet']
    };
    function orderedItems(category){
      const matching=sources.filter(x=>matches(x,category));
      const preferred=(fanExamples[category]||[]).map(key=>matching.find(x=>x.key===key)).filter(Boolean);
      return [...preferred,...matching.filter(x=>!preferred.includes(x))];
    }
    filterButtons.forEach((button,i)=>{
      const category=button.dataset.filter;
      const holder=document.createElement('div');holder.className='folder-holder';holder.dataset.category=category;
      button.before(holder);holder.append(button);
      button.classList.add('folder-tab');button.setAttribute('aria-expanded','false');
      const number=document.createElement('span');number.className='folder-number';number.textContent=String(i+1).padStart(2,'0');
      const label=document.createElement('span');label.className='folder-label';label.textContent=button.textContent;
      const labels={featured:['Selected work','精选作品'],all:['All','全部'],interaction:['Interaction','交互'],product:['Product','产品'],research:['Research','研究']};
      label.dataset.en=labels[category][0];label.dataset.zh=labels[category][1];label.textContent=zh()?label.dataset.zh:label.dataset.en;
      const fan=document.createElement('span');fan.className='folder-fan';fan.setAttribute('aria-hidden','true');
      orderedItems(category).slice(0,3).forEach((item,j)=>{
        const card=document.createElement('span');card.className='fan-postcard';
        card.style.setProperty('--fan-i',j);
        const img=document.createElement('img');img.alt='';img.dataset.src=item.thumbnail;
        img.addEventListener('error',()=>{img.src=item.originalImage;},{once:true});
        img.decoding='async';
        card.append(img);fan.append(card);
      });
      function loadFan(){orderedItems(category).slice(0,3).forEach(warmThumb);fan.querySelectorAll('img[data-src]').forEach(img=>{img.src=img.dataset.src;delete img.dataset.src;});}
      button.replaceChildren(number,label);holder.append(fan);
      button.addEventListener('pointerenter',loadFan,{passive:true});
      button.addEventListener('focus',loadFan);
      // Hover only exposes postcards inside the folder. Clicking opens the results.
      holder.addEventListener('pointerenter',e=>{
        if(e.pointerType!=='mouse')return;
        loadFan();showPreview(holder,fan);
      },{passive:true});
      holder.addEventListener('pointerleave',()=>hidePreview(holder));
      button.addEventListener('focus',()=>{
        if(button.matches(':focus-visible')){loadFan();showPreview(holder,fan);}
      });
      button.addEventListener('blur',()=>hidePreview(holder));
      button.addEventListener('click',()=>{
        hidePreview();
        if(!listMode&&selected===category){
          selected=null;
          animations.forEach(a=>a.cancel());animations=[];
          filterButtons.forEach(b=>{b.setAttribute('aria-expanded','false');b.closest('.folder-holder').classList.remove('is-open');});
          const origin=button.getBoundingClientRect();
          const cards=[...results.querySelectorAll('.polaroid')];
          if(motion.matches||!cards.length){results.hidden=true;return;}
          const boxes=cards.map(c=>c.getBoundingClientRect());
          const closing=cards.map((card,j)=>{
            const box=boxes[j],dx=origin.left+origin.width/2-box.left-box.width/2;
            const dy=origin.top-box.top-box.height/2;
            return card.animate([
              {opacity:1,transform:'rotate(var(--tilt))'},
              {opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale(.28)'}
            ],{duration:650,delay:Math.min(cards.length-j-1,5)*35,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'});
          });
          animations=closing;
          Promise.allSettled(closing.map(a=>a.finished)).then(()=>{
            if(selected===null)results.hidden=true;
            closing.forEach(a=>a.cancel());
          });
          return;
        }
        selected=category;
        syncListCategories(category);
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
      orderedItems(category).forEach((item,i)=>{
        const card=document.createElement('button');card.type='button';card.className='polaroid';
        card.style.setProperty('--tilt',[-3,2,-1,3,0,-2][i%6]+'deg');
        const image=document.createElement('img');image.alt='';image.loading=i<4?'eager':'lazy';setThumb(image,item);
        const caption=document.createElement('div');caption.className='polaroid-caption';
        const title=document.createElement('strong');title.textContent=item.title;
        const note=window.caseNotes[item.key]||{};
        const summary=bi('p','polaroid-summary',note.line||'',note.lineZh||note.line||'');
        caption.append(title,summary);card.append(image,caption);
        card.addEventListener('click',()=>openPostcard(item,card));results.append(card);cards.push(card);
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
    const listCategories=document.createElement('div');listCategories.className='list-categories';
    listCategories.setAttribute('role','group');listCategories.setAttribute('aria-label','Project categories / 项目分类');
    const categoryLabels={featured:['Selected','精选'],all:['All','全部'],interaction:['Interaction','交互'],product:['Product','产品'],research:['Research','研究']};
    const listButtons=Object.entries(categoryLabels).map(([key,[en,cn]])=>{
      const button=bi('button','list-category',en,cn);button.type='button';button.dataset.category=key;
      button.addEventListener('click',()=>{
        const target=filterButtons.find(b=>b.dataset.filter===key);
        if(target&&selected!==key)target.click();
      });
      listCategories.append(button);return button;
    });
    function syncListCategories(key){
      listButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===key)));
    }
    listLabel.removeAttribute('for');
    listTools.append(listLabel,listCategories);filters.after(listTools);
    const views=document.createElement('div');views.className='work-view-switch';views.setAttribute('role','group');
    const buttons=[['folders','Folders','文件夹'],['list','List','列表']].map(([mode,en,cn])=>{
      const button=bi('button','work-view-button',en,cn);button.type='button';button.setAttribute('aria-pressed',String(mode==='folders'));
      button.addEventListener('click',()=>{
        hidePreview();animations.forEach(a=>a.cancel());animations=[];selected=null;
        filterButtons.forEach(b=>{b.setAttribute('aria-expanded','false');b.closest('.folder-holder').classList.remove('is-open');});
        listMode=mode==='list';works.classList.toggle('list-mode',listMode);
        buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
        animateRail(mode==='folders'?0:1);
        results.hidden=listMode||!selected;
        if(listMode){
          const category=selected||'featured';
          filterButtons.find(b=>b.dataset.filter===category)?.click();
          syncListCategories(category);
        }
      });views.append(button);return button;
    });
    let drag=null, suppressClick=false, railValue=0, railFrame=0;
    function setRailPosition(value,stretch=1){
      railValue=Math.max(0,Math.min(1,value));
      views.style.setProperty('--drag-position',String(railValue));
      views.style.setProperty('--rail-stretch',String(stretch));
    }
    function animateRail(target){
      cancelAnimationFrame(railFrame);
      const from=railValue;
      if(motion.matches||Math.abs(target-from)<.001){setRailPosition(target);return;}
      let start;
      function tick(now){
        if(start===undefined)start=now;
        const t=Math.min(1,(now-start)/480);
        const eased=1-Math.pow(1-t,3);
        setRailPosition(from+(target-from)*eased,1+Math.sin(Math.PI*t)*.22);
        if(t<1)railFrame=requestAnimationFrame(tick);
        else setRailPosition(target);
      }
      railFrame=requestAnimationFrame(tick);
    }
    function railPosition(x){
      const r=views.getBoundingClientRect(), inset=6;
      return (x-r.left-inset-(r.width-2*inset)/4)/Math.max(1,(r.width-2*inset)/2);
    }
    views.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      cancelAnimationFrame(railFrame);
      drag={id:e.pointerId,x:e.clientX,moved:false,last:railValue};
    });
    window.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      if(!drag.moved&&Math.abs(e.clientX-drag.x)<5)return;
      if(!drag.moved){drag.moved=true;views.classList.add('is-dragging');}
      const value=Math.max(0,Math.min(1,railPosition(e.clientX)));
      setRailPosition(value,1+Math.min(.2,Math.abs(value-drag.last)*2));
      drag.last=value;
    },{passive:true});
    function finishRail(e,cancelled){
      if(!drag||drag.id!==e.pointerId)return;
      const moved=drag.moved;drag=null;
      if(moved&&!cancelled){
        const index=railPosition(e.clientX)>=.5?1:0;
        suppressClick=true;
        if(buttons[index].getAttribute('aria-pressed')!=='true')buttons[index].click();
        else animateRail(index);
        suppressClick=false;
        views.dataset.blockClick='true';
        setTimeout(()=>delete views.dataset.blockClick,0);
      }else{
        animateRail(buttons[1].getAttribute('aria-pressed')==='true'?1:0);
      }
      views.classList.remove('is-dragging');
    }
    window.addEventListener('pointerup',e=>finishRail(e,false));
    window.addEventListener('pointercancel',e=>finishRail(e,true));
    views.addEventListener('click',e=>{
      if(views.dataset.blockClick&&!suppressClick){e.preventDefault();e.stopImmediatePropagation();}
    },true);
    works.querySelector('.works-head-tools').prepend(views);
  }
  if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
