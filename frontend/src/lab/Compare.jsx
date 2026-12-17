import { useMemo, useRef, useState } from "react";
import { LuArrowLeftRight, LuPause, LuPlay } from "react-icons/lu";
import { Link } from "react-router-dom";
import { Credit } from "./Lab";
import { planets } from "./physics";
import { comparison, facts } from "./planetData";
import { stars, glow, label, spinningPlanet } from "./drawing";
import { portrait } from "./portrait";
import { useMaps } from "./useMaps";
import { motionAllowed } from "./useFrame";
import Viewport from "./Viewport";
import "./compare.css";

const makeSurface=(name,map)=>spinningPlanet(name,map,384);
const labels=["Diameter","Gravity","Mean temp.","From Sun","Orbit"];
export default function Compare(){
  const [pair,setPair]=useState([2,4]);
  const [scaled,setScaled]=useState(true);
  const [imperial,setImperial]=useState(false);
  const [play,setPlay]=useState(motionAllowed);
  const elapsed=useRef(0);
  const names=useMemo(()=>pair.map(i=>planets[i][0]),[pair]);
  const surfaces=useMaps(names,1024,makeSurface);
  const diameters=names.map(name=>facts[name][0]);
  const data=names.map((name,i)=>[...comparison(name,imperial),planets[pair[i]][1].toLocaleString("en-US")+" d"]);
  const larger=Number(diameters[1]>diameters[0]);
  const ratio=diameters[larger]/diameters[1-larger];
  function choose(side,index){
    setPair(pair.map((id,i)=>i===side?index:id===index?pair[side]:id));
  }
  function draw(ctx,w,h,dt){
    elapsed.current+=dt;
    stars(ctx,w,h);
    const sizes=diameters.map(d=>scaled ? d/Math.max(...diameters) : 1);
    const extents=sizes.map((size,i)=>size*(pair[i]===5?2.05:1));
    const radius=Math.min((h-150)*.45, w*.205/Math.max(...extents));
    for(const [i,name] of names.entries()){
      const x=w*(i ? .74 : .26), y=h*.49, r=sizes[i]*radius;
      glow(ctx,x,y,r*1.16,planets[pair[i]][2]+"36");
      portrait(ctx,surfaces[name]?.(elapsed.current),x,y,r,pair[i]);
      const base=y+radius+30;
      label(ctx,x,base,name,"#faf9ff",w<460?14:18);
      label(ctx,x,base+22,data[i][0],"#bdb6df",12);
    }
  }
  return <>
    <div className="lab-board compare-board">
      <div className="compare-view">
        <div className="compare-pair">
          {pair.map((id,i)=><select key={i} aria-label={i?"Right planet":"Left planet"} value={id} onChange={e=>choose(i,+e.target.value)}>
            {planets.map(([planet],index)=><option value={index} key={planet}>{planet}</option>)}
          </select>)}
          <button aria-label="Swap planets" onClick={()=>setPair([pair[1],pair[0]])}><LuArrowLeftRight/></button>
        </div>
      <div className="lab-stage">
        <Viewport draw={draw} fps={24} playing={play} label={names.join(" and ")+(scaled?" at relative scale":" at equal size")}/>
        <div className="lab-overlay">
          <span>{scaled?"Relative diameters":"Equal diameters"}</span>
          <button onClick={()=>setPlay(!play)}>{play?<LuPause/>:<LuPlay/>}{play?"Pause":"Play"}</button>
        </div>
        <div className="lab-overlay bottom">
          <div className="lab-actions">
            <button aria-pressed={scaled} onClick={()=>setScaled(true)}>True scale</button>
            <button aria-pressed={!scaled} onClick={()=>setScaled(false)}>Equal size</button>
          </div>
        </div>
      </div>
      </div>
      <aside className="lab-panel">

        <div aria-live="polite"><p className="kicker">{names[larger]} / {names[1-larger]}</p><h2>{ratio.toFixed(2)}×</h2>
          <p>Measured across the equator, without rings.</p>
        </div>
        <table className="compare-table">
          <thead><tr><th scope="col">{names[0]}</th><th scope="col">Measure</th><th scope="col">{names[1]}</th></tr></thead>
          <tbody>{labels.map((name,i)=><tr key={name}><td>{data[0][i]}</td><th scope="row">{name}</th><td>{data[1][i]}</td></tr>)}</tbody>
        </table>
        <div className="lab-actions">
          <button aria-pressed={!imperial} onClick={()=>setImperial(false)}>Metric</button>
          <button aria-pressed={imperial} onClick={()=>setImperial(true)}>Imperial</button>
        </div>
        <Link to="/solar-system" className="lab-text-link">See all eight orbits</Link>
      </aside>
    </div>
    <div className="lab-caption"><span>M means million. The table uses average distances from the Sun and Earth days for each orbit. Spin is illustrative. <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/">NASA Planetary Fact Sheet</a></span><span><Credit/></span></div>
  </>;
}
