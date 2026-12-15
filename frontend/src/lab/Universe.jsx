import { useMemo, useRef, useState } from "react";
import { LuArrowLeft, LuArrowRight, LuPause, LuPlay } from "react-icons/lu";
import { Link } from "react-router-dom";
import { Credit, Slider } from "./Lab";
import Viewport from "./Viewport";
import { clamp, spinningPlanet } from "./drawing";
import { useMaps } from "./useMaps";
import { motionAllowed } from "./useFrame";
import { createAtlas, drawExpanse } from "./universeArt";
import "./universe.css";

const maps=["Earth"];
const makeGlobe=(name,map)=>spinningPlanet(name,map,512);
const stops=[
  ["Earth","12,756 km","Equatorial diameter","Our view begins on the third planet from the Sun. From here, sunlight is already about eight minutes old.","/compare","Compare Earth with another planet"],
  ["Solar system","8 planets","Orbiting one star","The four rocky planets circle close to the Sun. Beyond the asteroid belt come Jupiter and Saturn, then the ice giants Uranus and Neptune.","/solar-system","Open the orbital simulator"],
  ["Milky Way","100,000 ly","Approximate disk diameter","Look for the Sun in the disk, far from the bright centre. Our solar system is one of billions of stellar systems in this barred spiral galaxy.","/black-hole","Explore light near a black hole"],
  ["Local Group","2.5 million ly","Distance to Andromeda","The Milky Way and Andromeda are the largest galaxies in our neighbourhood. Triangulum and dozens of smaller galaxies share the group.","/stargazing","Return to the sky map"],
  ["Cosmic web","Filaments","Large-scale structure","Galaxies gather along enormous strands of matter. Clusters form at the intersections, leaving vast, sparsely populated voids in between.","/tonight","See tonight’s sky"],
];

export default function Universe(){
  const [index,select]=useState(0);
  const [playing,setPlaying]=useState(motionAllowed);
  const [tour,setTour]=useState(false);
  const camera=useRef({level:0,seconds:0,wait:0});
  const atlas=useMemo(()=>createAtlas(),[]);
  const surfaces=useMaps(maps,1024,makeGlobe);
  const [name,measure,caption,description,link,action]=stops[index];
  function jump(i){
    setTour(false);
    camera.current.wait=0;
    if(!playing)camera.current.level=i;
    select(i);
  }
  function toggleTour(){
    if(tour){setTour(false);return;}
    if(index===stops.length-1)jump(0);
    camera.current.wait=0;
    setPlaying(true);
    setTour(true);
  }
  function draw(ctx,w,h,dt){
    const c=camera.current;
    c.seconds+=dt;
    if(c.level!==index){
      const velocity=Math.max(1.1,Math.abs(index-c.level)*2.4);
      c.level+=clamp(index-c.level,-dt*velocity,dt*velocity);
    }else if(tour && dt){
      c.wait+=dt;
      if(c.wait>=5){
        c.wait=0;
        if(index===stops.length-1)setTour(false);
        else select(index+1);
      }
    }
    drawExpanse(ctx,w,h,atlas,surfaces.Earth,c.level,c.seconds);
  }
  return <>
    <div className="lab-board">
      <div className="lab-stage">
        <Viewport draw={draw} fps={30} playing={playing} label={"Animated scale illustration of the "+name}/>
        <div className="lab-overlay"><span>0{index+1} / 05 · {name}</span>
          <button onClick={()=>{setTour(false);camera.current.level=index;setPlaying(!playing);}}>
            {playing?<LuPause/>:<LuPlay/>}{playing?"Pause":"Play"}
          </button>
        </div>
        <div className="lab-overlay bottom">
          <button disabled={!index} onClick={()=>jump(index-1)}><LuArrowLeft/> Inward</button>
          <button className="action" disabled={index===stops.length-1} onClick={()=>jump(index+1)}>Outward <LuArrowRight/></button>
        </div>
      </div>
      <aside className="lab-panel">
        <div aria-live="polite" className="universe-copy">
          <p className="kicker">View 0{index+1}</p><h2>{name}</h2>
          <p>{description}</p>
          <div><strong>{measure}</strong><p>{caption}</p></div>
        </div>
        <Slider label="Earth" display="Cosmic web" min={0} max={4} value={index} change={jump} ariaLabel="Scale" valueText={name}/>
        <div className="lab-actions">
          <button className="action" onClick={toggleTour}>{tour?"Stop tour":"Play tour"}</button>
          <Link to={link} className="lab-text-link">{action}</Link>
        </div>
      </aside>
    </div>
    <div className="universe-stops" role="group" aria-label="Jump to a scale">
      {stops.map(([title],i)=><button key={title} aria-pressed={i===index} onClick={()=>jump(i)}><small>0{i+1}</small>{title}</button>)}
    </div>
    <div className="lab-caption"><span>Illustrative views with compressed distances and accelerated motion. A light-year (ly) is the distance light travels in a year. <a href="https://science.nasa.gov/universe/galaxies/">NASA galaxy guide</a></span><span><Credit/></span></div>
  </>;
}
