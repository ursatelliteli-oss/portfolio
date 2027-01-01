(() => {
  const section=document.querySelector('.scroll-intro');
  if(!section)return;
  const stage=section.querySelector('.scroll-intro-stage');
  const canvas=section.querySelector('canvas');
  const ctx=canvas.getContext('2d',{alpha:false});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const chunks=new Map(),bitmaps=new Map(),decoding=new Map();
  let manifest,scheduled=false,desired=0,drawn=-1,requested=-1,bitmap=null,request=0;
  const base=new URL('assets/scroll-frames/',location.href);
  const clamp=n=>Math.max(0,Math.min(1,n));
  function chunk(index){
    if(!chunks.has(index)){
      const task=fetch(new URL(manifest.chunks[index],base)).then(r=>{
        if(!r.ok)throw Error('Frame data unavailable');return r.arrayBuffer();
      }).catch(e=>{chunks.delete(index);throw e;});
      chunks.set(index,task);
    }
    return chunks.get(index);
  }
  function frame(index){
    if(bitmaps.has(index))return Promise.resolve(bitmaps.get(index));
    if(decoding.has(index))return decoding.get(index);
    const f=manifest.frames[index];
    const task=chunk(f.chunk).then(data=>createImageBitmap(new Blob([data.slice(f.offset,f.offset+f.length)],{type:'image/webp'}))).then(img=>{
      bitmaps.set(index,img);decoding.delete(index);return img;
    }).catch(e=>{decoding.delete(index);throw e;});
    decoding.set(index,task);return task;
  }
  function paint(){
    if(!ctx||!bitmap)return;
    const w=stage.clientWidth,h=stage.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
    const cw=Math.round(w*dpr),ch=Math.round(h*dpr);
    if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
    const scale=Math.max(cw/bitmap.width,ch/bitmap.height);
    const iw=bitmap.width*scale,ih=bitmap.height*scale;
    ctx.drawImage(bitmap,(cw-iw)/2,(ch-ih)/2,iw,ih);
    canvas.classList.add('is-ready');
  }
  function show(index){
    if(!manifest||!ctx||index===requested)return;
    requested=index;
    const token=++request;
    if(index===drawn)return;
    frame(index).then(img=>{
      if(token!==request)return;
      bitmap=img;drawn=index;paint();
      const next=Math.min(manifest.frames.length-1,index+1);
      const prev=Math.max(0,index-1);
      [next,prev].forEach(i=>{if(!bitmaps.has(i))frame(i).catch(()=>{});});
      const current=manifest.frames[index].chunk;
      [current+1,current-1].filter(i=>i>=0&&i<manifest.chunks.length).forEach(i=>chunk(i).catch(()=>{}));
      // Bound decoded images and compressed buffers while retaining nearby frames.
      for(const [i,b] of bitmaps)if(Math.abs(i-index)>3){b.close();bitmaps.delete(i);}
      for(const i of chunks.keys())if(Math.abs(i-current)>2)chunks.delete(i);
    }).catch(()=>{if(token===request)requested=-1;});
  }
  function update(){
    scheduled=false;
    const range=section.offsetHeight-stage.offsetHeight;
    const progress=reduced.matches?1:clamp(-section.getBoundingClientRect().top/Math.max(1,range));
    const reveal=clamp((progress-.12)/.42);
    const eased=reveal*reveal*(3-2*reveal);
    section.style.setProperty('--intro-progress',progress);
    section.style.setProperty('--name-opacity',eased);
    section.style.setProperty('--name-y',((1-eased)*56)+'px');
    desired=manifest?Math.round(progress*(manifest.frames.length-1)):0;
    show(desired);
  }
  function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update);}}
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',()=>{paint();schedule();},{passive:true});
  reduced.addEventListener('change',schedule);
  fetch(new URL('manifest.json',base)).then(r=>{if(!r.ok)throw Error();return r.json();}).then(m=>{manifest=m;update();}).catch(()=>{});
  update();
})();
