import { useEffect, useMemo, useState } from "react";
import { Observer, Illumination } from "astronomy-engine";
import { altAz, bestWindow, objects } from "./skyModel";
import { Slider } from "./Lab";
import Place from "./Place";
import { cities } from "./cities";
import SkyChart, { BodyList } from "./SkyChart";

export default function Sky() {
  const [place,setPlace]=useState(cities[0]);
  const [start,setStart]=useState(Date.now);
  const [step,setStep]=useState(0);
  const [target,setTarget]=useState(null);
  const [city,lat,lon,timeZone]=place;
  const observer=useMemo(()=>new Observer(lat,lon,0),[lat,lon]);
  useEffect(()=>{
    const timer=setInterval(()=>setStart(Date.now()),60000);
    return ()=>clearInterval(timer);
  },[]);
  const date=new Date(start+step*900000);
  const fmt=new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",timeZone,timeZoneName:"short"});
  const sun=altAz("Sun",observer,date).altitude;
  const visible=objects.map(body=>altAz(body,observer,date)).filter(o=>o.altitude>0).sort((a,b)=>b.altitude-a.altitude);
  const best=useMemo(()=>bestWindow(observer,start),[observer,start]);
  const moon=Illumination("Moon",date).phase_fraction;
  return <>
    <div className="lab-board">
      <SkyChart {...{city,observer,date,sun,visible,target,setTarget}}/>
      <aside className="lab-panel">
        <Place place={place} setPlace={setPlace}/>
        <p>{lat.toFixed(2)}°, {lon.toFixed(2)}° · {timeZone?"City time":"Device time"}<br/>Coordinates stay in this browser.</p>
        <Slider label="Next 24 hours" display={fmt.format(date)} min={0} max={96} value={step} change={setStep}/>
        <div className="lab-actions"><button onClick={()=>{setStart(Date.now());setStep(0);}}>Now</button>
          {best!==null && <button className="action" onClick={()=>setStep(best)}>Darkest time</button>}</div>
        <p>{best===null?"No astronomical night in the next 24 hours.":sun>=0?"The sky is bright. Try the darkest time to plan tonight.":sun>-18?"Twilight may hide faint stars.":"The Sun is more than 18° below the horizon."} Moon illumination is {Math.round(moon*100)}%.</p>
        <p className="kicker">Above the horizon</p>
        <BodyList {...{visible,target,setTarget}}/>
      </aside>
    </div>
    <div className="lab-caption"><span>Centre is overhead. Ring spacing is 30°. Darkness estimates use Sun and Moon positions. Clouds and light pollution are excluded.</span>
      <span>Approximate star positions · <a href="https://github.com/astronexus/HYG-Database">HYG v4.0, David Nash</a>, filtered and rounded · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></span></div>
  </>;
}
