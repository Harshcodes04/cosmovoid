import { useEffect, useMemo, useState } from "react";
import { Observer } from "astronomy-engine";
import { LuCloudMoon } from "react-icons/lu";
import { altAz, objects, compass, starProjector } from "./skyModel";
import { forecastHours, nightSamples, planNight } from "./night";
import catalogue from "./stars.json";
import SkyChart, { BodyList } from "./SkyChart";
import Place from "./Place";
import { cities } from "./cities";
import { Slider } from "./Lab";
import "./tonight.css";

function useWeather(lat, lon, enabled, refresh) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const query = new URLSearchParams({
      latitude:lat, longitude:lon, forecast_days:3,
      hourly:"cloud_cover,precipitation_probability", timeformat:"unixtime",
    });
    const timeout = setTimeout(() => controller.abort(), 10000);
    let current = true;
    fetch("https://api.open-meteo.com/v1/forecast?" + query, {
      signal: controller.signal, referrerPolicy:"no-referrer",
    }).then(async response => {
      if (!response.ok) throw new Error("Forecast unavailable");
      const data = forecastHours((await response.json()).hourly);
      if (current) setResult({ refresh, data });
    }).catch(() => {
      if (current) setResult({ refresh, failed:true });
    }).finally(() => clearTimeout(timeout));
    return () => { current=false; clearTimeout(timeout); controller.abort(); };
  },[lat,lon,enabled,refresh]);
  return result?.refresh === refresh ? result : null;
}

function brightStar(observer,date) {
  const project=starProjector(observer,date);
  let star=null;
  for(const [ra,dec,mag,name] of catalogue) {
    if(!name || mag>=.65 || (star && mag>=star.mag)) continue;
    const point=project(ra,dec);
    if(!point) continue;
    const [x,y]=point;
    const altitude=90*(1-Math.hypot(x,y));
    if(altitude>=20) star={body:name,mag,altitude,azimuth:(Math.atan2(-x,-y)*180/Math.PI+360)%360};
  }
  return star;
}

function Plan({place, setPlace}) {
  const [city,lat,lon,timeZone]=place;
  const [enabled,enable]=useState(Boolean(timeZone));
  const [retry,setRetry]=useState(0);
  const [now,setNow]=useState(Date.now);
  const [chosen,choose]=useState(null);
  const [target,setTarget]=useState(null);
  useEffect(()=>{
    const timer=setInterval(()=>setNow(Date.now()),60000);
    return ()=>clearInterval(timer);
  },[]);
  const weather=useWeather(lat.toFixed(1),lon.toFixed(1),enabled,retry+Math.floor(now/3600000));
  const observer=useMemo(()=>new Observer(lat,lon,0),[lat,lon]);
  const slots=useMemo(()=>nightSamples(observer,now),[observer,now]);
  const {choices,best}=planNight(slots,weather?.data);
  const slot=choices.find(s=>s.time===chosen) ?? best;
  const date=new Date(slot?.time ?? now);
  const fmt=new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",timeZone});
  const day=date.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",timeZone});
  const visible=objects.map(body=>altAz(body,observer,date)).filter(o=>o.altitude>0).sort((a,b)=>b.altitude-a.altitude);
  const bright=visible.find(o=>o.altitude>=10 && !["Moon","Uranus","Neptune"].includes(o.body)) ?? brightStar(observer,date);
  const sun=slot?.sun ?? altAz("Sun",observer,date).altitude;
  const cloudy=slot?.cloud>=75 || slot?.rain>=60;
  const label=slot===best ? (cloudy?"Cloudy viewing conditions":sun<=-18?"Best viewing time":"Twilight viewing") : "Preview";
  return <>
    <div className="night-controls">
      <Place place={place} setPlace={setPlace}/>
      <p>{lat.toFixed(2)}°, {lon.toFixed(2)}° · {timeZone || "Device time"}</p>
    </div>
    <div className="lab-board">
      <SkyChart {...{city,observer,date,sun,visible,target,setTarget}}/>
      <aside className="lab-panel">
        {slot ? <>
          <div aria-live="polite">
            <p className="kicker">{label}</p>
            <h2 className="night-time">{fmt.format(date)} <small>{day}</small></h2>
          </div>
          <div className="night-weather">
            <LuCloudMoon aria-hidden/>
            {!enabled ? <button onClick={()=>enable(true)}>Include local weather</button>
              : weather?.failed ? <button onClick={()=>setRetry(n=>n+1)}>Forecast unavailable · Retry</button>
              : !weather ? "Checking the forecast…"
              : slot.cloud==null ? "No forecast for this hour"
              : <span>{slot.cloud}% cloud cover{slot.rain!=null && " · "+slot.rain+"% rain chance"}</span>}
          </div>
          <p>{cloudy ? "Cloud or rain may block the view. " : ""}
            {sun>-12 ? "The sky is still bright. " : sun>-18 ? "Twilight may hide faint objects. " : ""}
            {bright && sun<=-6 ? "Look "+compass(bright.azimuth)+" for "+bright.body+", "+Math.round(bright.altitude)+"° above the horizon. " : "Try another time for a bright target higher in the sky. "}
            The Moon is {Math.round(slot.fraction*100)}% lit and {slot.moon>0 ? Math.round(slot.moon)+"° up." : "below the horizon."}
          </p>
          {choices.length>1 && <div>
            <Slider label={fmt.format(choices[0].time)} display={fmt.format(choices.at(-1).time)} min={0} max={choices.length-1} value={choices.indexOf(slot)} change={i=>choose(choices[i].time)} ariaLabel="Viewing time" valueText={fmt.format(date)}/>
            <div className="night-bars" role="group" aria-label="Viewing conditions">
              {choices.map(s=><button key={s.time} title={fmt.format(s.time)} tabIndex={-1}
                aria-label={"View at "+fmt.format(s.time)} aria-pressed={s===slot} onClick={()=>choose(s.time)}>
                <i style={{height:Math.max(7,100-s.score*.62)+"%"}}/>
              </button>)}
            </div>
            <div className="night-reset"><small>Taller bars mean better skies</small><button disabled={slot===best} onClick={()=>choose(null)}>Best time</button></div>
          </div>}
          <p className="kicker">Above the horizon</p>
          <BodyList {...{visible,target,setTarget}}/>
        </> : <><h2>Sun above the horizon</h2><p>No sunset in the next 24 hours. Try a different location.</p></>}
      </aside>
    </div>
    <div className="lab-caption">
      <span>Times are sampled every 30 minutes through sunrise. Estimates weigh darkness{weather?.data?", moonlight, cloud cover and rain probability":" and moonlight"}. Light pollution is excluded.</span>
      <span>Forecasts use coordinates rounded to 0.1° via <a href="https://open-meteo.com/">Open-Meteo</a>. Filtered star data from <a href="https://github.com/astronexus/HYG-Database">David Nash, HYG v4.0</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</span>
    </div>
  </>;
}

export default function Tonight() {
  const [place,setPlace]=useState(cities[0]);
  return <Plan key={place.join()} place={place} setPlace={setPlace}/>;
}
