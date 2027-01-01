(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(matchMedia('(hover: hover) and (pointer: fine)').matches&&!reduced.matches){
    const canvas=document.createElement('canvas');canvas.className='pointer-noise';
    canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
    const ctx=canvas.getContext('2d');
    if(ctx){
      let w=0,h=0,frame=0,last=null;
      const points=[],colors=['#e34522','#ff8755','#b65bda','#4b83e8','#e7b934'];
      function resize(){w=innerWidth;h=innerHeight;canvas.width=w;canvas.height=h;}
      function draw(now){
        frame=0;ctx.clearRect(0,0,w,h);
        for(let i=points.length-1;i>=0;i--){
          const p=points[i],t=(now-p.born)/480;
          if(t>=1){points.splice(i,1);continue;}
          ctx.globalAlpha=(1-t)*.8;ctx.fillStyle=p.color;
          ctx.fillRect(p.x+p.dx*t,p.y+p.dy*t,p.size,p.size);
        }
        ctx.globalAlpha=1;if(points.length)frame=requestAnimationFrame(draw);
      }
      function move(e){
        if(e.pointerType!=='mouse')return;
        const x=e.clientX,y=e.clientY,d=last?Math.hypot(x-last.x,y-last.y):0;
        const count=Math.min(6,Math.max(1,Math.ceil(d/9))),born=performance.now();
        for(let i=1;i<=count;i++){
          const t=i/count;
          points.push({x:(last?last.x+(x-last.x)*t:x)+(Math.random()-.5)*12,
            y:(last?last.y+(y-last.y)*t:y)+(Math.random()-.5)*12,
            dx:(Math.random()-.5)*16,dy:Math.random()*12,size:1+Math.random()*3,
            color:colors[Math.floor(Math.random()*colors.length)],born});
        }
        if(points.length>65)points.splice(0,points.length-65);
        last={x,y};if(!frame)frame=requestAnimationFrame(draw);
      }
      resize();addEventListener('resize',resize,{passive:true});
      addEventListener('pointermove',move,{passive:true});
      document.documentElement.addEventListener('pointerleave',()=>{last=null;});
      document.addEventListener('visibilitychange',()=>{
        if(document.hidden){cancelAnimationFrame(frame);frame=0;points.length=0;last=null;ctx.clearRect(0,0,w,h);}
      });
    }
  }
  const sections=[...document.querySelectorAll('.cv-section')];
  if(!sections.length)return;
  const current=document.createElement('div');current.className='cv-current-section';
  current.setAttribute('aria-hidden','true');document.body.append(current);
  let pending=false;
  function update(){
    pending=false;let active=null;
    sections.forEach(section=>{if(section.getBoundingClientRect().top<=32)active=section;});
    if(active&&active.getBoundingClientRect().bottom>48){
      current.textContent=active.querySelector('h2')?.textContent||'';
      current.classList.add('is-visible');
    }else current.classList.remove('is-visible');
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(update);}}
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});update();
})();
