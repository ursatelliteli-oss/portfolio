(() => {
  const root=document.querySelector('.cv-page .cv-shell');
  if(!root||!matchMedia('(hover: hover) and (pointer: fine)').matches||
     matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const canvas=document.createElement('canvas');canvas.className='cv-noise';
  canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
  const ctx=canvas.getContext('2d');if(!ctx){canvas.remove();return;}
  let width=0,height=0,frame=0,lastPoint=null,dirty=true,rects=[];
  const particles=[], colors=['#e34522','#ff8755','#b65bda','#4b83e8','#e7b934'];
  function resize(){
    width=innerWidth;height=innerHeight;
    const dpr=Math.min(devicePixelRatio||1,1.5);
    canvas.width=width*dpr;canvas.height=height*dpr;
    canvas.style.width=width+'px';canvas.style.height=height+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;
  }
  resize();addEventListener('resize',resize,{passive:true});
  // Keep words together while allowing individual Han characters to respond.
  const selectors='h1,h2,h3,p,li,.cv-role,.section-kicker,.cv-entry time';
  const targets=[...root.querySelectorAll(selectors)].filter(el=>!el.querySelector(selectors));
  const words=[];
  targets.forEach(el=>{
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    nodes.forEach(node=>{
      const fragment=document.createDocumentFragment();
      const parts=node.textContent.match(/\s+|[\p{Script=Han}]|[^\s\p{Script=Han}]+/gu)||[];
      parts.forEach(part=>{
        if(/^\s+$/.test(part)){fragment.append(document.createTextNode(part));return;}
        const span=document.createElement('span');span.className='cv-lens-word';
        span.textContent=part;fragment.append(span);words.push(span);
      });
      node.replaceWith(fragment);
    });
  });
  let active=new Set();
  function resetWords(){
    active.forEach(word=>word.style.removeProperty('--lens-transform'));active.clear();
  }
  function measure(){
    resetWords();
    rects=words.map(word=>({word,rect:word.getBoundingClientRect()}))
      .filter(({rect:r})=>r.bottom>=-120&&r.top<=height+120);
    dirty=false;
  }
  function render(now){
    frame=0;ctx.clearRect(0,0,width,height);
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i],age=(now-p.born)/520;
      if(age>=1){particles.splice(i,1);continue;}
      ctx.globalAlpha=(1-age)*.8;ctx.fillStyle=p.color;
      ctx.fillRect(p.x+p.vx*age,p.y+p.vy*age,p.size,p.size);
    }
    ctx.globalAlpha=1;
    if(particles.length)frame=requestAnimationFrame(render);
  }
  function move(e){
    if(e.pointerType!=='mouse')return;
    const x=e.clientX,y=e.clientY;
    if(dirty)measure();
    const next=new Set();
    rects.forEach(({word,rect:r})=>{
      const dx=(r.left+r.right)/2-x,dy=(r.top+r.bottom)/2-y;
      const distance=Math.hypot(dx,dy);
      if(distance>90)return;
      const force=(1-distance/90)**2;
      word.style.setProperty('--lens-transform',
        'perspective(220px) translateZ('+(force*12)+'px) rotateY('+(-dx*force*.55)+'deg) rotateX('+(dy*force*.55)+'deg) scale('+(1+force*.38)+')');
      next.add(word);
    });
    active.forEach(word=>{if(!next.has(word))word.style.removeProperty('--lens-transform');});
    active=next;
    const distance=lastPoint?Math.hypot(x-lastPoint.x,y-lastPoint.y):0;
    const count=Math.min(7,Math.max(1,Math.ceil(distance/8)));
    const born=performance.now();
    for(let i=0;i<count;i++){
      const t=(i+1)/count,px=lastPoint?lastPoint.x+(x-lastPoint.x)*t:x,py=lastPoint?lastPoint.y+(y-lastPoint.y)*t:y;
      particles.push({x:px+(Math.random()-.5)*12,y:py+(Math.random()-.5)*12,
        vx:(Math.random()-.5)*18,vy:Math.random()*15,size:1+Math.random()*3,
        color:colors[Math.floor(Math.random()*colors.length)],born});
    }
    if(particles.length>80)particles.splice(0,particles.length-80);
    lastPoint={x,y};if(!frame)frame=requestAnimationFrame(render);
  }
  addEventListener('pointermove',move,{passive:true});
  addEventListener('scroll',()=>{dirty=true;resetWords();},{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{lastPoint=null;resetWords();});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=0;particles.length=0;ctx.clearRect(0,0,width,height);resetWords();lastPoint=null;}
  });
})();
