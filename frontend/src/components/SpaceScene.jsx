import { useEffect, useRef } from "react";
import { createField, paintSky, paintSubject } from "./orbitalMotion";

const field = createField();

export default function SpaceScene({ scenes, scene, running, playing }) {
  const sky = useRef(null);
  const orbit = useRef(null);
  const plate = useRef(null);
  const motion = useRef({ time: 0, x: 0, y: 0, targetX: 0, targetY: 0 });
  useEffect(() => {
    const background = sky.current;
    const foreground = orbit.current;
    const art = plate.current;
    const hero = background.closest(".opening");
    const stars = background.getContext("2d");
    const subject = foreground.getContext("2d");
    if (!stars || !subject) return;

    const state = motion.current;
    let frame, last, width, height, scale, origin;
    const center = { x:0, y:0 };
    function draw() {
      // Keep the orbit and artwork locked together, with the stars at a different depth.
      const dx = state.x*12 + Math.sin(state.time*.21)*3;
      const dy = state.y*9 + Math.sin(state.time*.34)*4;
      art.style.translate = dx.toFixed(2) + "px " + dy.toFixed(2) + "px";
      center.x = origin.x + dx;
      center.y = origin.y + dy;
      stars.clearRect(0,0,width,height);
      paintSky(stars,field,scene,state.time,width,height,center,scale,state);
      subject.clearRect(0,0,scale*1.5,scale);
      paintSubject(subject,field,scene,state.time,scale,{x:scale*.75,y:scale*.5});
    }

    function resize() {
      const dpr = Math.min(devicePixelRatio,1.5);
      width = background.clientWidth;
      height = background.clientHeight;
      scale = art.offsetHeight;
      if (!scale || !width || !height) return;
      origin = {x:art.offsetLeft,y:art.offsetTop};
      background.width = width*dpr;
      background.height = height*dpr;
      foreground.width = scale*1.5*dpr;
      foreground.height = scale*dpr;
      stars.scale(dpr,dpr);
      subject.scale(dpr,dpr);
      draw();
    }
    function move(e) {
      if (e.pointerType === "touch") return;
      const box = hero.getBoundingClientRect();
      state.targetX = (e.clientX-box.left)/width*2-1;
      state.targetY = (e.clientY-box.top)/height*2-1;
    }
    function reset() { state.targetX = 0; state.targetY = 0; }
    function tick(now) {
      if (!last) last=now;
      if (origin && now-last>=1000/32) {
        const dt = Math.min(.08,(now-last)/1000);
        const easing = 1-Math.exp(-dt*4.2);
        state.time+=dt;
        state.x+=(state.targetX-state.x)*easing;
        state.y+=(state.targetY-state.y)*easing;
        last=now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(background);
    observer.observe(art);
    resize();
    if (running) {
      hero.addEventListener("pointermove",move);
      hero.addEventListener("pointerleave",reset);
      frame=requestAnimationFrame(tick);
    }
    return ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();
      hero.removeEventListener("pointermove",move);
      hero.removeEventListener("pointerleave",reset);
      reset();
    };
  },[running,scene]);

  return (
    <div className="space-scene" aria-hidden="true">
      <div className="plate" ref={plate}>
        {scenes.map(({id},i)=><img key={id} alt="" fetchPriority={i===0?"high":"low"}
          className={id===scene?"in-frame":""} src={"/space/"+id+".webp"}/>)}
        <canvas ref={orbit} className={playing?"flowing":""} key={scene}/>
      </div>
      <canvas ref={sky} />
    </div>
  );
}
