(() => {
  const opening = document.querySelector('.opening');
  const replay = new URLSearchParams(location.search).has('replay');
  let seen = false, leaving = false;
  try { seen = sessionStorage.getItem('li-intro-seen') === '1'; } catch (_) {}
  function enter() {
    if (leaving) return;
    leaving = true;
    try { sessionStorage.setItem('li-intro-seen', '1'); } catch (_) {}
    document.body.classList.add('leaving');
    setTimeout(() => location.replace('home.html?v=28' + location.hash), 460);
  }
  document.querySelector('.opening-enter').addEventListener('click', e => {
    e.preventDefault();
    enter();
  });
  if (location.hash || (seen && !replay) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    enter();
    return;
  }
  function dropLetters() {
    const panel=opening.querySelector('.opening-panel');
    const bounds=panel.getBoundingClientRect();
    const letters=[...opening.querySelectorAll('.pile-letter')];
    opening.classList.add('playing');
    const animations=letters.map(letter=>{
      const rect=letter.getBoundingClientRect();
      const order=Number(letter.style.getPropertyValue('--i'))||0;
      const height=bounds.height;
      const distance=rect.bottom-bounds.top+height*.08;
      const gravity=height*2.7;
      const velocity=height*.12;
      const hit=(-velocity+Math.sqrt(velocity*velocity+2*gravity*distance))/gravity;
      const impact=velocity+gravity*hit;
      const flights=[];
      let rebound=impact*.32, duration=hit;
      for(let i=0;i<3;i++){
        const time=2*rebound/gravity;
        flights.push({start:duration,time,speed:rebound});
        duration+=time;rebound*=.28;
      }
      const direction=order%2?1:-1;
      const frames=[];
      const steps=Math.ceil(duration*60);
      for(let i=0;i<=steps;i++){
        const t=duration*i/steps;
        let y=0, x=0, angle=0, shadow=0;
        if(t<hit){
          const p=t/hit;
          y=-distance+velocity*t+gravity*t*t/2;
          x=direction*height*.055*(1-p);
          angle=direction*((12+order%4*3)*(1-p)+3*p);
          shadow=(1-p)*5;
        } else {
          const flight=flights.find(f=>t>=f.start && t<=f.start+f.time);
          if(flight){
            const u=t-flight.start, p=u/flight.time;
            y=-(flight.speed*u-gravity*u*u/2);
            angle=direction*3*Math.cos(p*Math.PI)*(flight.speed/impact/.32)*(1-p);
            x=direction*height*.008*Math.sin(p*Math.PI)*(flight.speed/impact/.32);
            shadow=2*Math.sin(p*Math.PI);
          }
        }
        frames.push({offset:i/steps,transform:'translate3d('+x+'px,'+y+'px,0) rotate('+angle+'deg)',filter:'drop-shadow(0 '+shadow+'px '+shadow+'px #84220a44)'});
      }
      frames[frames.length-1]={offset:1,transform:'translate3d(0,0,0) rotate(0deg)',filter:'none'};
      return letter.animate(frames,{duration:duration*1000,delay:80+order*125,easing:'linear',fill:'both'});
    });
    Promise.all(animations.map(a=>a.finished)).then(()=>setTimeout(enter,850)).catch(()=>{});
  }
  if(!Element.prototype.animate){setTimeout(enter,3500);return;}
  requestAnimationFrame(dropLetters);
})();
