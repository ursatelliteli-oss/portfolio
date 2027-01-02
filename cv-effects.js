(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(matchMedia('(hover: hover) and (pointer: fine)').matches&&!reduced.matches){
    const canvas=document.createElement('canvas');canvas.className='pointer-noise';
    canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
    const ctx=canvas.getContext('2d');
    if(ctx){
      let w=0,h=0,frame=0,last=null;
      const points=[],colors=['#e34522','#ff642e','#ff8738','#ffab55'];
      function resize(){w=innerWidth;h=innerHeight;canvas.width=w;canvas.height=h;}
      function draw(now){
        frame=0;ctx.clearRect(0,0,w,h);
        for(let i=points.length-1;i>=0;i--){
          const p=points[i],t=(now-p.born)/480;
          if(t>=1){points.splice(i,1);continue;}
          ctx.globalAlpha=(1-t)*.78;ctx.fillStyle=p.color;
          ctx.save();ctx.translate(p.x+p.dx*t,p.y+p.dy*t);
          ctx.rotate(p.angle+p.spin*t);
          const r=p.size/2;
          if(p.triangle){
            ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r,r);ctx.lineTo(-r,r);ctx.closePath();ctx.fill();
          }else ctx.fillRect(-r,-r,p.size,p.size);
          ctx.restore();
        }
        ctx.globalAlpha=1;if(points.length)frame=requestAnimationFrame(draw);
      }
      function move(e){
        if(e.pointerType!=='mouse')return;
        const x=e.clientX,y=e.clientY,d=last?Math.hypot(x-last.x,y-last.y):0;
        const count=Math.min(4,Math.max(1,Math.ceil(d/18))),born=performance.now();
        for(let i=1;i<=count;i++){
          const t=i/count;
          const cx=last?last.x+(x-last.x)*t:x,cy=last?last.y+(y-last.y)*t:y;
          for(let j=0;j<3;j++)points.push({
            x:cx+(Math.random()-.5)*19,y:cy+(Math.random()-.5)*19,
            dx:(Math.random()-.5)*22,dy:Math.random()*15,size:5+Math.random()*9,
            angle:Math.random()*Math.PI*2,spin:(Math.random()-.5)*1.5,triangle:Math.random()<.5,
            color:colors[Math.floor(Math.random()*colors.length)],born
          });
        }
        if(points.length>72)points.splice(0,points.length-72);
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
