import { useState } from "react";
import { LuLocateFixed } from "react-icons/lu";
import { cities } from "./cities";

const custom = "Coordinates";

export default function Place({ place, setPlace }) {
  const [city,lat,lon] = place;
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  function findMe(){
    if(!navigator.geolocation){setNotice("Location unavailable. Choose a city or enter coordinates.");return;}
    setBusy(true);setNotice("");
    navigator.geolocation.getCurrentPosition(({coords})=>{
      setPlace(["My location",coords.latitude,coords.longitude]);
      setBusy(false);
    },()=>{setBusy(false);setNotice("Location unavailable. Choose a city or enter coordinates.");},
    {maximumAge:300000,timeout:10000});
  }
  return <>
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
  </>;
}
