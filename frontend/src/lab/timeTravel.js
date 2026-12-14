import { day } from "./physics.js";
import { clamp } from "./drawing.js";

export const firstDay = Date.UTC(1600,0,1);
export const lastDay = Date.UTC(2400,11,31);
export const isoDay = time => new Date(time).toISOString().slice(0,10);

export function moveDate(time,unit,amount) {
  const date=new Date(time);
  if(unit==="day")return clamp(time+day*amount,firstDay,lastDay);
  const year=date.getUTCFullYear();
  const month=date.getUTCMonth()+amount*(unit==="year"?12:1);
  const end=new Date(Date.UTC(year,month+1,0)).getUTCDate();
  return clamp(Date.UTC(year,month,Math.min(date.getUTCDate(),end)),firstDay,lastDay);
}
