import { useEffect, useMemo, useRef, useState } from "react";
import { Observer, Illumination } from "astronomy-engine";
import { LuLocateFixed } from "react-icons/lu";
import { altAz, bestWindow, compass, objects, skyPoint, starProjector } from "./skyModel";
import { disk, glow, label, tau } from "./drawing";
import catalogue from "./stars.json";
import Viewport from "./Viewport";
import { Slider } from "./Lab";

const cities = [
  ["New Delhi",28.61,77.21,"Asia/Kolkata"],["Mumbai",19.08,72.88,"Asia/Kolkata"],["Bengaluru",12.97,77.59,"Asia/Kolkata"],
  ["Chennai",13.08,80.27,"Asia/Kolkata"],["Hyderabad",17.39,78.49,"Asia/Kolkata"],["Kolkata",22.57,88.36,"Asia/Kolkata"],
  ["Jaipur",26.91,75.79,"Asia/Kolkata"],["Pune",18.52,73.86,"Asia/Kolkata"],["Leh",34.15,77.58,"Asia/Kolkata"],
  ["Cape Town",-33.92,18.42,"Africa/Johannesburg"],["London",51.51,-.13,"Europe/London"],["Los Angeles",34.05,-118.24,"America/Los_Angeles"],
  ["New York",40.71,-74.01,"America/New_York"],["Paris",48.86,2.35,"Europe/Paris"],["Singapore",1.35,103.82,"Asia/Singapore"],
  ["Sydney",-33.87,151.21,"Australia/Sydney"],["Tokyo",35.68,139.69,"Asia/Tokyo"],
];
const colors = ["#fff3cb","#d5c9be","#ffdc99","#fc9475","#f0c497","#ebd498","#86e8ed","#849fff"];
const custom = "Coordinates";

export default function Sky() {
  const [place,setPlace]=useState(cities[0]);
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  const [start,setStart]=useState(Date.now);
  const [step,setStep]=useState(0);
  const [named,setNamed]=useState(true);
  const [target,setTarget]=useState(null);
  const markers=useRef([]);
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
  const status=sun>=0?"Daylight":sun>-18?"Twilight":"Dark sky";
  const moon=Illumination("Moon",date).phase_fraction;
  const selected=visible.find(o=>o.body===target);
  function highlight(name) {
    setTarget(current=>current===name?null:name);
  }
  function pick(x,y) {
    const nearby=markers.current.map(p=>({...p,d:Math.hypot(x-p.x,y-p.y)}))
      .filter(p=>p.d<19).sort((a,b)=>a.d-b.d);
    highlight(nearby[0]?.body ?? null);
  }
  function findMe(){
    if(!navigator.geolocation){setNotice("Location unavailable. Choose a city or enter coordinates.");return;}
    setBusy(true);setNotice("");
    navigator.geolocation.getCurrentPosition(({coords})=>{
      setPlace(["My location",coords.latitude,coords.longitude]);
      setBusy(false);
    },()=>{setBusy(false);setNotice("Location unavailable. Choose a city or enter coordinates.");},
    {maximumAge:300000,timeout:10000});
  }
  function draw(ctx,w,h) {
    const r=Math.min(w*.412,h*.382);
    ctx.translate(w/2,h/2);
    disk(ctx,0,0,r,sun>0?"#192c4e":sun>-18?"#221b40":"#0c0e20");
    glow(ctx,0,0,r,"#4854924a");
    ctx.lineWidth=.9;
    for(const fraction of [1,2/3,1/3]){
      ctx.strokeStyle=fraction===1?"#aca5ed85":"#8887ab55";
      ctx.beginPath();ctx.arc(0,0,r*fraction,0,tau);ctx.stroke();
    }
    for(let i=0;i<12;i++){
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.sin(i*tau/12)*r,Math.cos(i*tau/12)*r);ctx.stroke();
    }
    label(ctx,0,-r-9,"N");label(ctx,-r-14,4,"E");label(ctx,r+14,4,"W");label(ctx,0,r+18,"S");
    const project=starProjector(observer,date);
    const marked=[];
    const annotate=(x,y,text,color,size)=>{
      const ly = y < -r*.78 ? y+22 : y-14;
      const width=text.length*size*.3;
      x=Math.max(-w/2+width+5,Math.min(w/2-width-5,x));
      if(marked.some(o=>Math.abs(o.x-x)<width+o.width+4 && Math.abs(o.y-ly)<15))return;
      label(ctx,x,ly,text,color,size);
      marked.push({x,y:ly,width});
    };
    const starNames=[];
    for (const [ra,dec,mag,name] of catalogue) {
      const pos=project(ra,dec);
      if(!pos)continue;
      const x=pos[0]*r,y=pos[1]*r;
      ctx.globalAlpha=(sun>0 ? .25 : 1)*Math.min(1,1.34-mag*.17);
      disk(ctx,x,y,Math.max(.54,1.85-mag*.26),"#e1e6ff");
      if(name && mag < (w<520 ? .65 : 1.45)) starNames.push([x,y,name]);
    }
    ctx.globalAlpha=1;
    markers.current=[];
    const ordered=selected?[selected,...visible.filter(o=>o!==selected)]:visible;
    for (const {body,altitude,azimuth} of ordered){
      const [dx,dy]=skyPoint(altitude,azimuth);
      const x=dx*r,y=dy*r,color=colors[objects.indexOf(body)];
      markers.current.push({x:x+w/2,y:y+h/2,body});
      if(body===target) {
        ctx.strokeStyle=color;
        ctx.beginPath();ctx.arc(x,y,10,0,tau);ctx.stroke();
      }
      glow(ctx,x,y,14,color+"aa");disk(ctx,x,y,body==="Moon"?6:3.2,color);
      annotate(x,y,body,color,w<520?11:13);
    }
    if(named)for(const [x,y,name] of starNames)annotate(x,y,name,"#babcd6",10);
  }
  return <>
    <div className="lab-board">
      <div className="lab-stage">
        <Viewport label={"Overhead sky at "+city+". North up, east left. Centre is directly overhead."} draw={draw} pick={pick}/>
        <div className="lab-overlay"><span>{city}</span><span>{status}</span></div>
        <div className="lab-overlay bottom"><span aria-live="polite">{selected
          ? selected.body+" · "+Math.round(selected.azimuth)%360+"° "+compass(selected.azimuth)
          : "Looking up · East is left"}</span><button aria-pressed={named} onClick={()=>setNamed(!named)}>Star names</button></div>
      </div>
      <aside className="lab-panel">
        <div className="lab-actions">
          <select aria-label="Location" disabled={busy} value={city} onChange={e=>{
            const choice=cities.find(c=>c[0]===e.target.value);
            setPlace(choice||[custom,lat,lon]);setNotice("");
          }}>
            {cities.map(([name])=><option key={name}>{name}</option>)}
            {city==="My location" && <option>My location</option>}
            <option>{custom}</option>
          </select>
          <button disabled={busy} onClick={findMe}><LuLocateFixed/>{busy?"Locating…":"Locate me"}</button>
        </div>
        {notice && <p role="status">{notice}</p>}
        {city===custom && <form className="lab-split" onSubmit={e=>{
          e.preventDefault(); const data=new FormData(e.currentTarget);
          setPlace([custom,Number(data.get("lat")),Number(data.get("lon"))]);
        }}>
          <label className="lab-field">Latitude<input required type="number" name="lat" step="any" min="-90" max="90" defaultValue={lat}/></label>
          <label className="lab-field">Longitude<input required type="number" name="lon" step="any" min="-180" max="180" defaultValue={lon}/></label>
          <button>Apply</button>
        </form>}
        <p>{lat.toFixed(2)}°, {lon.toFixed(2)}° · {timeZone?"City time":"Device time"}<br/>Coordinates stay in this browser.</p>
        <Slider label="Next 24 hours" display={fmt.format(date)} min={0} max={96} value={step} change={setStep}/>
        <div className="lab-actions"><button onClick={()=>{setStart(Date.now());setStep(0);}}>Now</button>
          {best!==null && <button className="action" onClick={()=>setStep(best)}>Darkest time</button>}</div>
        <p>{best===null?"No astronomical night in the next 24 hours.":sun>=0?"The sky is bright. Try the darkest time to plan tonight.":sun>-18?"Twilight may hide faint stars.":"The Sun is more than 18° below the horizon."} Moon illumination is {Math.round(moon*100)}%.</p>
        <p className="kicker">Above the horizon</p>
        <div className="sky-bodies" role="group" aria-label="Highlight on sky map">
          {visible.map(o=><button key={o.body} aria-pressed={target===o.body} onClick={()=>highlight(o.body)}>
            <span><i className="lab-swatch" style={{background:colors[objects.indexOf(o.body)]}}/>{o.body}</span>
            <span>{Math.round(o.altitude)}° up · {compass(o.azimuth)}</span>
          </button>)}
          {!visible.length && <p>The Moon and all seven planets are below the horizon.</p>}
        </div>
      </aside>
    </div>
    <div className="lab-caption"><span>Centre is overhead. Ring spacing is 30°. Darkness estimates use Sun and Moon positions. Clouds and light pollution are excluded.</span>
      <span>Approximate star positions · <a href="https://github.com/astronexus/HYG-Database">HYG v4.0, David Nash</a>, filtered and rounded · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></span></div>
  </>;
}
