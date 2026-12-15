import { useMemo, useRef, useState } from "react";
import { motionAllowed } from "./useFrame";
import { LuPause, LuPlay } from "react-icons/lu";
import { critical, horizonRadius, incomingImpact, traceLight } from "./physics";
import { disk, glow, stars, tau } from "./drawing";
import Viewport from "./Viewport";
import { Metrics, Slider } from "./Lab";

const examples = [["Capture",2.1],["Near orbit",2.599],["Escape",3.85]];
const defaultSpan = 5.6;
const distance = km => km.toFixed(km < 10 ? 4 : 3) + " km";
function makePath(points) {
  const path = new Path2D();
  for (const [x,y] of points) path.lineTo(x,y);
  return path;
}
function comparisonRays(span) {
  const bundle = new Path2D();
  for (let i=1; i<=21; i++) {
    bundle.addPath(makePath(traceLight(span*i/21).points));
  }
  return bundle;
}

export default function Gravity() {
  const [offset,setOffset] = useState(2.935 * horizonRadius(10));
  const [{mass,maxImpact},setRange] = useState({mass:10,maxImpact:defaultSpan});
  const radius = horizonRadius(mass);
  const impact = incomingImpact(offset,mass);
  function setMass(next) {
    // Extend the slider when reducing mass would put the fixed ray out of
    // range. Keep those bounds stable while the user drags the offset.
    setRange({mass:next,maxImpact:Math.max(defaultSpan,Math.ceil(incomingImpact(offset,next)))});
  }
  function setImpact(value) {
    setOffset(value * radius);
  }
  function selectExample(value) {
    setRange({mass,maxImpact:defaultSpan});
    setImpact(value);
  }
  const [many,setMany] = useState(true);
  const [animate,setAnimate] = useState(motionAllowed);
  const phase = useRef(0);
  const ray = useMemo(()=>traceLight(impact),[impact]);
  const trajectory = useMemo(()=>makePath(ray.points),[ray]);
  // Zoom gradually with mass, always leaving room for the incoming ray.
  const span = Math.max(impact,defaultSpan * (10 / mass) ** .25);
  const bundle = useMemo(()=>many ? comparisonRays(span) : null,[many,span]);
  const orbiting = !ray.captured && ray.deflection === null;
  const outcome = ray.captured ? "Captured" : orbiting ? "Orbiting" : "Escapes";
  const color = ray.captured ? "#ffc18e" : "#a1edff";
  function draw(ctx,w,h,dt) {
    phase.current = (phase.current + 50 * dt) % 44;
    stars(ctx,w,h);
    const scale = Math.min(w/11,(h-74)/12.5) * defaultSpan / span;
    ctx.translate(w*.52,h*.53);
    ctx.lineJoin="round";
    if (bundle) {
      ctx.save();
      ctx.scale(scale,scale);
      ctx.strokeStyle="#bca6ff44";
      ctx.lineWidth=.9/scale;
      ctx.stroke(bundle);
      ctx.restore();
    }
    glow(ctx,0,0,scale*4,"#8555db88");
    const ring=(r,paint,thick)=>{
      ctx.beginPath();ctx.arc(0,0,scale*r,0,tau);
      ctx.strokeStyle=paint;ctx.lineWidth=thick;ctx.stroke();
    };
    // The dashed photon sphere lies at 1.5 Schwarzschild radii.
    ctx.setLineDash([3,5]);ring(1.5,"#d6c6ffab",1);ctx.setLineDash([]);
    for (let i=1;i<=14;i++) ring(1+i*.019,"#c490ff16",scale*.1);
    ctx.shadowColor="#cf9dff";ctx.shadowBlur=14;
    ring(1,"#e1c9ff",2);
    ctx.shadowBlur=0;
    disk(ctx,0,0,scale,"#010105");
    ctx.scale(scale,scale);
    ctx.shadowColor=color;ctx.shadowBlur=10;
    ctx.strokeStyle=color;ctx.lineWidth=2/scale;ctx.stroke(trajectory);
    ctx.setLineDash([5/scale,39/scale]);ctx.lineDashOffset=-phase.current/scale;
    ctx.strokeStyle="#fff";ctx.lineWidth=3.5/scale;ctx.stroke(trajectory);
  }
  return <>
    <div className="lab-board">
      <div className="lab-stage">
        <Viewport draw={draw} playing={animate} fps={40} label={`Incoming light at a non-rotating black hole. ${outcome}. The dashed circle marks the photon sphere.`}/>
        <div className="lab-overlay"><span>Incoming light →</span><span style={{color}}>{outcome}</span></div>
        <div className="lab-overlay bottom"><span>Dashed circle · Photon sphere</span>
          <button aria-label={animate?"Pause rays":"Animate rays"} onClick={()=>setAnimate(!animate)}>{animate?<LuPause/>:<LuPlay/>}</button></div>
      </div>
      <aside className="lab-panel">
        <p className="kicker">Light bending</p>
        <h2 aria-live="polite">{ray.captured?"Light falls in":orbiting?"Light spirals in":ray.deflection>=360?"Light loops around":"Light escapes"}</h2>
        <p>Changing mass keeps the offset fixed in kilometres. Below about {distance(critical*radius)}, the ray falls in.</p>
        <Slider label="Incoming offset" display={impact.toFixed(3)+" radii"} min={0} max={maxImpact} step={.001} value={impact} change={setImpact}/>
        <div className="lab-actions">{examples.map(([text,b])=>
          <button key={text} aria-pressed={Math.abs(b-impact)<1e-10} onClick={()=>selectExample(b)}>{text}</button>)}</div>
        <Slider label="Black hole mass" display={mass+(mass===1?" Sun":" Suns")} min={1} max={100} value={mass} change={setMass}/>
        <Metrics items={[["Horizon radius",radius.toFixed(1)+" km"],["Offset",distance(offset)],
          ["Closest approach",ray.captured?"Horizon":(radius*ray.minRadius).toFixed(1)+" km"],["Deflection",ray.deflection===null?outcome:ray.deflection.toFixed(1)+"°"]]}/>
        <button aria-pressed={many} onClick={()=>setMany(!many)}>{many?"Hide":"Show"} comparison rays</button>
      </aside>
    </div>
    <div className="lab-caption"><span>Schwarzschild model · The view zooms to fit the ray. Moving dots show the direction of light.</span>
      <a href="https://science.nasa.gov/universe/black-holes/anatomy/" target="_blank" rel="noreferrer">Anatomy of a black hole ↗</a>
    </div>
  </>;
}
