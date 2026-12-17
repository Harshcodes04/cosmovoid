import { useSearchParams } from "react-router-dom";
import { TimeControls, PastPositions } from "./TimeControls";
import { firstDay, lastDay, isoDay } from "./timeTravel";
import { portrait } from "./portrait";
import { useMemo, useRef, useState } from "react";
import { LuMinus, LuPlus, LuPause, LuPlay, LuRotateCcw } from "react-icons/lu";
import { GeoVector, KM_PER_AU } from "astronomy-engine";
import { Credit, Metrics, Slider } from "./Lab";
import Viewport from "./Viewport";
import { advanceSolar, camera, day, orbitPaths, planetPoint, planets } from "./physics";
import { clamp, disk, glow, label, spinningPlanet, stars, tau } from "./drawing";
import { motionAllowed } from "./useFrame";
import { useMaps } from "./useMaps";

const names = planets.map(p => p[0]);
const defaultTilt = () => matchMedia("(max-width: 620px)").matches ? 57 : 39;
const fmt = new Intl.DateTimeFormat("en-GB",{ year:"numeric", month:"short", day:"numeric", timeZone:"UTC" });
const makeImage = (name, map) => spinningPlanet(name, map, 184);

export default function Solar({historyMode = false}) {
  const [params] = useSearchParams();
  const [selected, select] = useState(() => {
    const requested = names.indexOf(params.get("planet"));
    return requested < 0 ? names.indexOf("Earth") : requested;
  });
  const [start] = useState(()=>historyMode ? Date.parse(isoDay(Date.now())) : Date.now());
  const [epoch, setEpoch] = useState(start);
  const [reverse, setReverse] = useState(false);
  const present = useMemo(()=>historyMode ? names.map(n=>planetPoint(n,start).distance) : [],[historyMode,start]);
  const clock = useRef({ time: start, spin: 0, yaw: 25 });
  const [time, setTime] = useState(start);
  const [speed, setSpeed] = useState(historyMode ? 3 : 12);
  const [play, setPlay] = useState(()=>!historyMode && motionAllowed());
  const [rotate, setRotate] = useState(!historyMode);
  const [bearing, setBearing] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [tilt, setTilt] = useState(defaultTilt);
  const [focus, setFocus] = useState(false);
  const targets = useRef([]);
  const preview = useRef(null);
  const paths = useMemo(() => orbitPaths(epoch), [epoch]);
  const surfaces = useMaps(names,512,makeImage);
  const [name, period] = planets[selected];
  const sunDistance = historyMode ? null : planetPoint(name,time).distance;

  function draw(ctx,w,h,dt) {
    if (dt) {
      clock.current = advanceSolar(clock.current,dt,reverse ? -speed : speed,rotate);
      if (historyMode && (clock.current.time < firstDay || clock.current.time > lastDay)) {
        clock.current.time = clamp(clock.current.time,firstDay,lastDay);
        setTime(clock.current.time);
        setPlay(false);
      }
      if (historyMode && Math.abs(clock.current.time-epoch)>365*day*3) setEpoch(clock.current.time);
      // Keep text updates independent of the display refresh rate.
      if (Math.abs(clock.current.time - time) >= speed * day / 8) setTime(clock.current.time);
    }
    const {time: instant, spin} = clock.current;
    const yaw = clock.current.yaw + bearing;
    const positions = names.map(n => camera(planetPoint(n,instant), yaw, tilt));
    const images = names.map(n => surfaces[n]?.(spin));
    const detail = preview.current?.getContext("2d");
    if (detail) {
      detail.clearRect(0,0,200,200);
      portrait(detail,images[selected],100,100,selected === 5 ? 48 : 94,selected);
    }
    stars(ctx,w,h);
    const small = w < 520;
    const unit = Math.min(w*.43,(h-102)/2 / Math.max(.45,Math.sin(tilt*Math.PI/180))) * zoom;
    const cx = w/2 - (focus ? positions[selected].x*unit : 0);
    const cy = h/2 - (focus ? positions[selected].y*unit : 0);
    const scale = clamp(w/775,.58,1.45) * Math.sqrt(zoom);
    for (const [i,path] of paths.entries()) {
      ctx.lineWidth = i === selected ? 1.4 : .85;
      ctx.strokeStyle = i === selected ? "#bea9ffaf" : "#bdc5fa48";
      ctx.beginPath();
      for (const p of path) {
        const v = camera(p,yaw,tilt);
        ctx.lineTo(cx+unit*v.x,cy+unit*v.y);
      }
      ctx.closePath();
      ctx.stroke();
      // Tint the recent segment of each orbit, fading toward its trailing edge.
      const turns = (instant-epoch)/(day*planets[i][1]);
      const head = (turns-Math.floor(turns))*path.length;
      const steps = i===selected ? 12 : 7;
      const current = positions[i];
      const trailPoint = k => {
        const index = reverse ? Math.ceil(head)+k : Math.floor(head)-k;
        return camera(path[(index+path.length)%path.length],yaw,tilt);
      };
      const tail = trailPoint(steps);
      const gradient = ctx.createLinearGradient(cx+tail.x*unit,cy+tail.y*unit,cx+current.x*unit,cy+current.y*unit);
      gradient.addColorStop(0, "transparent");
      gradient.addColorStop(1, planets[i][2]);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = i === selected ? 2.5 : 1.6;
      ctx.beginPath();
      ctx.moveTo(cx+current.x*unit,cy+current.y*unit);
      for (let k=0; k<=steps; k++) {
        const v = trailPoint(k);
        ctx.lineTo(cx+v.x*unit,cy+v.y*unit);
      }
      ctx.stroke();
    }
    const points = positions.map(({x,y,depth}, i) => ({x:cx+x*unit,y:cy+y*unit,depth,i,r:planets[i][3]*scale}));
    targets.current = points;
    const occupied = [];
    const bodies = [...points,{x:cx,y:cy,depth:0,i:-1,r:19*scale}].sort((a,b)=>b.depth-a.depth);
    for (const p of bodies) {
      const {x,y,r,i} = p;
      if (i === -1) {
        glow(ctx,x,y,r*(5+Math.sin(spin*1.7)*.4),"#fb803d9c");
        glow(ctx,x,y,r*2.3,"#ffb335");
        disk(ctx,x,y,r,"#ffb533");
        glow(ctx,x,y,r*1.6,"#ffffdd");
        disk(ctx,x,y,r*.85,"#fff5bc");
        continue;
      }
      if (i === selected) {
        glow(ctx,x,y,r*4,"#9887fe84");
        ctx.strokeStyle="#d6caff";
        ctx.beginPath(); ctx.arc(x,y,r+6,0,tau); ctx.stroke();
      }
      portrait(ctx,images[i],x,y,r,i);
    }
    for (const {x,y,r,i} of [...points].sort((a,b)=>Number(b.i===selected)-Number(a.i===selected))) {
      if (small && i !== selected && zoom < 1.3 && i < 4) continue;
      const gap = r + (i===selected ? 18 : 11);
      const lx = clamp(x,29,w-29);
      if (x < 0 || x > w) continue;
      for(const ly of [y+gap,y-gap]){
        if (ly<50 || ly>h-54) continue;
        if (occupied.some(o=>Math.abs(o.x-lx)<54&&Math.abs(o.y-ly)<17)) continue;
        if (bodies.some(p=>p.i!==i && Math.abs(p.x-lx)<24+p.r && Math.abs(p.y-ly)<p.r+7)) continue;
        occupied.push({x:lx,y:ly});
        label(ctx,lx,ly+4,names[i],i === selected ? "#efe4ff" : "#c4c4d9",small?10:12);
        break;
      }
    }
  }
  function togglePlay() {
    setTime(clock.current.time);
    setPlay(value => !value);
  }
  function jump(next) {
    const time = clamp(next,firstDay,lastDay);
    clock.current.time=time;
    setTime(time);
    setPlay(false);
    // Re-sample the orbital tracks near the selected year after large jumps.
    if (Math.abs(time-epoch)>365*day*3) setEpoch(time);
  }
  function today() {
    if (historyMode) return jump(Date.parse(isoDay(Date.now())));
    const now = Date.now();
    clock.current.time = now;
    setTime(now);
  }
  function reset() {
    clock.current.yaw = 25;
    setBearing(0);
    setZoom(1);
    setTilt(defaultTilt());
    setRotate(!historyMode);
    setFocus(false);
  }
  function drag(dx,dy) {
    setBearing(angle => (angle + dx*.4) % 360);
    setRotate(false);
    setTilt(t=>clamp(t+dy*.4,5,90));
  }
  function magnify(by) {setZoom(z=>clamp(z+by,.6,4));}
  return <>
    {historyMode && <section className="date-strip" aria-label="Time machine controls">
      <TimeControls time={time} jump={jump} reverse={reverse} setReverse={setReverse} pause={()=>setPlay(false)}/>
    </section>}
    <div className="lab-board">
      <div className="lab-stage">
        <Viewport label="3D solar orbits. Drag or use arrow keys to rotate. Use plus or minus to zoom." draw={draw} playing={play} onZoom={magnify}
          drag={drag}
          pick={(x,y)=>{
            const near = targets.current.map(p=>({...p,d:Math.hypot(p.x-x,p.y-y)})).sort((a,b)=>a.d-b.d)[0];
            if (near && near.d < near.r+15) select(near.i);
          }} />
        <div className="lab-overlay"><span>{fmt.format(time)} · UTC</span>
          <div className="lab-actions">
            <button className="solar-play" onClick={togglePlay} aria-label={play?"Pause":"Play"}>{play?<LuPause/>:<LuPlay/>}</button>
            <button onClick={today}>Today</button>
          </div>
        </div>
        <div className="lab-overlay bottom">
          <span>Drag to rotate</span>
          <div className="lab-actions">
            <button aria-label="Zoom out" onClick={()=>magnify(-.25)}><LuMinus/></button>
            <button aria-label="Zoom in" onClick={()=>magnify(.25)}><LuPlus/></button>
            <button aria-label="Reset view" onClick={reset}><LuRotateCcw/></button>
          </div>
        </div>
      </div>
      <aside className={historyMode?"lab-panel time-panel":"lab-panel"}>
        <div className="lab-planet"><canvas aria-hidden="true" ref={preview} width="200" height="200" style={{width:88}} /><div><p className="kicker">Planet 0{selected+1}</p><h2>{name}</h2></div></div>
        <div className="lab-split">
          <select aria-label="Planet" value={selected} onChange={e=>select(+e.target.value)}>
            {names.map((n,i)=><option key={n} value={i}>{n}</option>)}
          </select>
          <button aria-pressed={focus} onClick={()=>{setFocus(!focus);setZoom(focus ? 1 : 2.4);}}>{focus?"Sun view":"Follow planet"}</button>
        </div>
        {!historyMode && <Metrics items={[["Distance from Sun",sunDistance.toFixed(2)+" AU"],["Orbit",period.toLocaleString("en-US")+" days"],
          ["Distance from Earth",name === "Earth" ? "Home" : (GeoVector(name,new Date(time),false).Length()*KM_PER_AU/1e6).toFixed(1)+"M km"],
          ["Zoom",zoom.toFixed(2)+"×"]]}/>}
        {!historyMode && <Slider label="Orbit tilt" display={Math.round(tilt)+"°"} min={5} max={90} value={tilt} change={setTilt}/>}
        <Slider label="Playback speed" display={speed+(speed===1?" day / sec":" days / sec")} min={1} max={100} value={speed} change={setSpeed}/>
        <div className="lab-actions"><button className="action solar-panel-play" onClick={togglePlay}>{play?<LuPause/>:<LuPlay/>}{play?"Pause":"Play"}</button>
          <button aria-pressed={rotate} onClick={()=>setRotate(v=>!v)}>Auto-rotate</button></div>
      </aside>
    </div>
    <div className="lab-caption"><span>Positions from Astronomy Engine. Distances are compressed and planet sizes exaggerated. Surface rotation and orbit trails are illustrative.</span><span><Credit/></span></div>
    {historyMode && <PastPositions time={time} selected={selected} select={select} today={present}/>}
  </>;
}
