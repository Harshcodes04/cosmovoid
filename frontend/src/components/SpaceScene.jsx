import { useEffect, useRef } from "react";
import { createField, paintSky, paintSubject } from "./orbitalMotion";

const field = createField();

export default function SpaceScene({ scenes, scene, previous, running, onRevealed }) {
  const sky = useRef(null);
  const orbit = useRef(null);
  const plate = useRef(null);
  const elapsed = useRef(0);
  useEffect(() => {
    const background = sky.current;
    const foreground = orbit.current;
    const art = plate.current;
    const stars = background.getContext("2d");
    const subject = foreground.getContext("2d");
    if (!stars || !subject) return;

    let frame, last, width, height, scale, center;
    function draw() {
      // Keep the camera fixed. Only the sky and orbital features animate.
      stars.clearRect(0,0,width,height);
      paintSky(stars,field,scene,elapsed.current,width,height,center,scale);
      subject.clearRect(0,0,scale*1.5,scale);
      paintSubject(subject,field,scene,elapsed.current,scale,{x:scale*.75,y:scale*.5});
    }

    function resize() {
      const dpr = Math.min(devicePixelRatio,1.5);
      width = background.clientWidth;
      height = background.clientHeight;
      scale = art.offsetHeight;
      if (!scale || !width || !height) return;
      center = {x:art.offsetLeft,y:art.offsetTop};
      background.width = width*dpr;
      background.height = height*dpr;
      foreground.width = scale*1.5*dpr;
      foreground.height = scale*dpr;
      stars.scale(dpr,dpr);
      subject.scale(dpr,dpr);
      draw();
    }
    function tick(now) {
      if (!last) last=now;
      if (center && now-last>=1000/32) {
        const dt = Math.min(.08,(now-last)/1000);
        elapsed.current += dt;
        last=now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(background);
    observer.observe(art);
    resize();
    if (running) frame = requestAnimationFrame(tick);
    return ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  },[running,scene]);

  return (
    <div className="space-scene" aria-hidden="true">
      <div className="plate" data-scene={scene} ref={plate}>
        {scenes.map(({id},i)=><img key={id} alt="" fetchPriority={i===0?"high":"low"}
          data-subject={id} onAnimationEnd={id === scene ? onRevealed : undefined}
          className={id === scene ? "in-frame" : id === previous ? "outgoing" : ""} src={"/space/"+id+".webp"}/>)}
        <canvas ref={orbit} key={scene}/>
      </div>
      <canvas ref={sky} />
    </div>
  );
}
