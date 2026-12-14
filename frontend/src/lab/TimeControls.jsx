import { useState } from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { Illumination } from "astronomy-engine";
import { Slider } from "./Lab";
import { planetPoint, planets, day } from "./physics";
import { firstDay, lastDay, isoDay, moveDate } from "./timeTravel";

export function TimeControls({time, jump, reverse, setReverse, pause}) {
  const [unit,setUnit]=useState("year");
  const [draft,setDraft]=useState(null);
  const year=new Date(time).getUTCFullYear();
  const start=Date.UTC(year,0,1);
  const days=(Date.UTC(year+1,0,1)-start)/day;
  const value=isoDay(time);
  const step=n=>jump(moveDate(Date.parse(value),unit,n));
  return <>
    <label className="lab-field">Date in UTC · 1600–2400
      <input type="date" min={isoDay(firstDay)} max={isoDay(lastDay)} value={draft ?? value} required
        onFocus={pause} onChange={e=>{
          setDraft(e.target.value);
          if(e.target.validity.valid)jump(e.target.valueAsNumber);
        }} onBlur={()=>setDraft(null)}/>
    </label>
    <div className="date-step">
      <button aria-label={"Previous "+unit} disabled={time<=firstDay} onClick={()=>step(-1)}><LuChevronLeft/></button>
      <select aria-label="Step by" value={unit} onChange={e=>setUnit(e.target.value)}>
        <option value="day">One day</option><option value="month">One month</option><option value="year">One year</option>
      </select>
      <button aria-label={"Next "+unit} disabled={time>=lastDay} onClick={()=>step(1)}><LuChevronRight/></button>
    </div>
    <Slider label={"Through "+year} display={new Date(time).toLocaleDateString("en-GB",{day:"numeric",month:"short",timeZone:"UTC"})} min={0} max={days-1} value={Math.floor((time-start)/day)}
      change={n=>jump(start+n*day)} ariaLabel="Day of year" valueText={value}/>
    <div className="lab-actions">
      <button aria-pressed={reverse} onClick={()=>setReverse(!reverse)}>Reverse time</button>
      <button onClick={()=>jump(Date.UTC(1969,6,20))}>Apollo 11</button>
    </div>
    <p>Choose a birthday or another date. The Moon is {Math.round(100*Illumination("Moon",new Date(time)).phase_fraction)}% illuminated.</p>
  </>;
}

export function PastPositions({time, selected, select, today}) {
  return <div className="lab-list">
    <h2>Planet positions</h2>
    <div className="position-head"><span>Planet</span><span>From Sun</span><span>Today</span><span>Longitude</span></div>
    {planets.map(([name,,color],i)=>{
      const p=planetPoint(name,time);
      const longitude=(Math.atan2(p.y,p.x)*180/Math.PI+360)%360;
      return <button key={name} aria-pressed={i===selected} onClick={()=>select(i)}>
        <span><i className="lab-swatch" style={{background:color}}/>{name}</span>
        <span>{p.distance.toFixed(3)} AU</span>
        <span>{today[i].toFixed(3)} AU</span>
        <span>{(Math.round(longitude*10)%3600/10).toFixed(1)}°</span>
      </button>;
    })}
    <div className="lab-caption">Select a row to highlight its planet. Distances are from the Sun in astronomical units. Longitudes use the J2000 ecliptic.</div>
  </div>;
}
