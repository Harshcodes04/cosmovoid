import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { LuLocateFixed, LuRefreshCw } from "react-icons/lu";
import api from "../api/axios";
import { hour, loadOrbit, locate, maxOrbitAge } from "./orbit";
import { clamp, disk, glow, globeRenderer, label, project, stars, tau } from "./drawing";
import { useMaps } from "./useMaps";
import Viewport from "./Viewport";
import { Credit, Metrics, Slider } from "./Lab";

const maps = ["Earth"];
async function requestOrbit(url, signal) {
  const response = url === "/space/iss"
    ? await api.get(url, { timeout: 6500, signal })
    : await axios.get(url, { timeout: 7500, signal, withCredentials: false });
  return response.data;
}
const fixed = {lat:14,lon:75};
const coord = (n,positive,negative) => Math.abs(n).toFixed(2)+"° "+(n>=0?positive:negative);
const pretty = ms => new Date(ms).toLocaleString("en-GB",{timeZone:"UTC",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});

export default function Station() {
  const [orbit,setOrbit] = useState(null);
  const [error,setError] = useState(false);
  const [reload,setReload] = useState(0);
  const [now,setNow] = useState(Date.now);
  const [manual,setManual] = useState(null);
  const [offset,setOffset] = useState(0);
  const [showPath,setShowPath] = useState(true);
  const {Earth} = useMaps(maps,1536);
  useEffect(()=>{
    const controller = new AbortController();
    let timer;
    async function update(){
      try {
        const record = await loadOrbit(requestOrbit, controller.signal);
        if (controller.signal.aborted) return;
        setOrbit(record);
        setError(false);
        timer = setTimeout(update, 30 * 60000);
      } catch {
        if (controller.signal.aborted) return;
        setError(true);
        timer = setTimeout(update, 5 * 60000);
      }
    }
    update();
    const tick = setInterval(()=>setNow(Date.now()),1000);
    return ()=>{controller.abort();clearTimeout(timer);clearInterval(tick);};
  },[reload]);
  const time = now + offset * 60000;
  const age = orbit && Math.abs(now-orbit.epoch);
  const sat = age < maxOrbitAge && orbit?.sat;
  const point = sat && locate(sat,time);
  const sample = Math.floor(time/30000);
  const track = useMemo(()=>!sat?[]:Array.from({length:181},(_,i)=>locate(sat,(sample+i-90)*30000)),[sat,sample]);
  const center = manual || point || fixed;
  const size = manual ? 436 : 620;
  const drawEarth = useMemo(()=>Earth && globeRenderer(Earth,size,true),[Earth,size]);

  function draw(ctx,w,h) {
    stars(ctx,w,h);
    const r = Math.min(w*.437,h*.375);
    ctx.translate(w/2,h/2);
    glow(ctx,0,0,r*1.4,"#4078ef80");
    ctx.shadowColor="#77a9ff";ctx.shadowBlur=18;
    disk(ctx,0,0,r+1,"#6396cd");ctx.shadowBlur=0;
    if (drawEarth) ctx.drawImage(drawEarth(center.lat,center.lon),-r,-r,2*r,2*r);
    if (!point) return;
    const marker = project(point.lat,point.lon,center);
    if (showPath) {
      for (const future of [false,true]) {
        ctx.beginPath();
        let pen = false;
        for (const p of future?[point,...track.slice(91)]:[...track.slice(0,91),point]) {
          if (!p) {pen=false;continue;}
          const {x,y,z}=project(p.lat,p.lon,center);
          if (z<0) {pen=false;continue;}
          if (pen) ctx.lineTo(x*r,y*r);
          else ctx.moveTo(x*r,y*r);
          pen=true;
        }
        ctx.setLineDash(future?[4,5]:[]);
        ctx.strokeStyle=future?"#ffe1a0":"#9ef3ff";ctx.lineWidth=2;ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    if(marker.z<0) {label(ctx,0,5,"ISS on far side · Select Follow");return;}
    const x=marker.x*r,y=marker.y*r;
    glow(ctx,x,y,27,"#a0f9ff");
    ctx.strokeStyle="#fff";ctx.lineWidth=1.5;
    ctx.beginPath();ctx.arc(x,y,11,0,tau);ctx.stroke();
    disk(ctx,x,y,6,"#19152c");disk(ctx,x,y,4,"white");
    label(ctx,x,y-20,"ISS","#fff",14);
  }
  const status = !point ? error || orbit ? "Orbit unavailable" : "Loading orbit…" :
    offset ? "Orbit preview" : age >= 48*hour || error ? "Older orbit" : "Live estimate";
  return <>
    <div className="lab-board">
      <div className="lab-stage">
        <Viewport label="Earth and the space station ground track. Drag or use the arrow keys to rotate." draw={draw}
          drag={(dx,dy)=>setManual(previous=>{
            const {lat,lon}=previous || center;
            return {lon:((lon-dx*.36+540)%360)-180,lat:clamp(lat+dy*.36,-89,89)};
          })}/>
        <div className="lab-overlay"><span><i className="lab-swatch" style={{background:status==="Live estimate"?"#94f6ce":"#ffc38c"}}/>{status}</span>
          <span>{new Date(time).toISOString().slice(11,19)} UTC</span></div>
        <div className="lab-overlay bottom"><span>Drag to rotate Earth</span>
          <button onClick={()=>setManual(null)} aria-pressed={!manual}><LuLocateFixed /> Follow</button></div>
      </div>
      <aside className="lab-panel">
        <p className="kicker">NORAD 25544</p>
        <h2>International Space Station</h2>
        {point && <>
          <Metrics items={[["Latitude",coord(point.lat,"N","S")],["Longitude",coord(point.lon,"E","W")],
            ["Altitude",point.height.toFixed(1)+" km"],["Speed",Math.round(point.speed).toLocaleString("en-US")+" km/h"]]}/>
          <Slider label="Time from now" min={-90} max={90} value={offset} display={offset?(offset>0?"+":"")+offset+" min":"Now"} change={setOffset}/>
          <div className="lab-actions">
            <button aria-pressed={showPath} onClick={()=>setShowPath(!showPath)}>Ground track</button>
            <button className="action" onClick={()=>{setOffset(0);setManual(null);}}>Now</button>
          </div>
          {showPath && <p><i className="lab-swatch" style={{background:"#9ef3ff"}}/>Past 45 min <i className="lab-swatch" style={{background:"#ffe1a0",marginLeft:12}}/>Next 45 min</p>}
        </>}
        {orbit && <p>{orbit.source}<br/>Orbit epoch · {pretty(orbit.epoch)} UTC<br/>Position calculated every second with SGP4.</p>}
        {(!point || error) && <p role="status">{point ? "Refresh failed. The last estimate may drift." :
          error || orbit ? "No recent orbit available. Check your connection and device clock, or retry." : "Fetching orbital data…"}</p>}
        {(error || (orbit && !point)) && <button onClick={()=>{setError(false);setReload(v=>v+1);}}><LuRefreshCw/> Retry</button>}
      </aside>
    </div>
    <div className="lab-caption"><span>Estimated ground position · Lighting is illustrative. Data from <a href="https://wheretheiss.at/w/developer">Where the ISS at?</a> and <a href="https://celestrak.org/">CelesTrak</a>.</span><span><Credit/></span></div>
  </>;
}
