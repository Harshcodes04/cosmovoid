import { Equator, Horizon, Illumination, SiderealTime } from "astronomy-engine";
import { rad, clamp } from "./drawing.js";

export const objects = ["Moon","Mercury","Venus","Mars","Jupiter","Saturn","Uranus","Neptune"];
export function altAz(body, observer, date) {
  const eq = Equator(body,date,observer,true,true);
  const { altitude, azimuth } = Horizon(date,observer,eq.ra,eq.dec,"normal");
  return { body, altitude, azimuth };
}

export function compass(azimuth) {
  return ["N","NE","E","SE","S","SW","W","NW"][Math.round(azimuth/45)%8];
}

// Coordinates on an overhead planisphere. East lies left when facing north.
export function skyPoint(altitude,azimuth) {
  const distance = 1 - altitude/90;
  return [-Math.sin(azimuth*rad)*distance,-Math.cos(azimuth*rad)*distance];
}

export function starProjector(observer,date) {
  const lst = SiderealTime(date)*15+observer.longitude;
  const sin=Math.sin(observer.latitude*rad),cos=Math.cos(observer.latitude*rad);
  return (ra,dec)=>{
    const ha=(lst-ra*15)*rad;
    const s=Math.sin(dec*rad), c=Math.cos(dec*rad);
    const z=s*sin + c*cos*Math.cos(ha);
    if(z<0)return null;
    const altitude=Math.asin(clamp(z,-1,1))/rad;
    const azimuth=Math.atan2(-Math.sin(ha)*c,s*cos-c*sin*Math.cos(ha))/rad;
    return skyPoint(altitude,azimuth);
  };
}

// Prioritise dark intervals with the Moon below the horizon. Sample every 15 minutes.
export function bestWindow(observer,from) {
  let best=null;
  for (let step=0;step<=96;step++){
    const date=new Date(from+step*900000);
    const sun=altAz("Sun",observer,date).altitude;
    if(sun>-18)continue;
    const moon=altAz("Moon",observer,date).altitude;
    const score=Math.max(moon,0)*Illumination("Moon",date).phase_fraction + sun*.01;
    if (!best || score<best.score) best={score,step};
  }
  return best?.step ?? null;
}
