import test from "node:test";
import assert from "node:assert/strict";
import { Observer } from "astronomy-engine";
import { advanceSolar, day, planetPoint, planets } from "./src/lab/physics.js";
import { firstDay, lastDay, isoDay, moveDate } from "./src/lab/timeTravel.js";
import { forecastHours, nightSamples, planNight } from "./src/lab/night.js";
import { comparison, facts } from "./src/lab/planetData.js";

test("the plan follows sunset, respects sunrise and covers polar conditions", () => {
  const noon = Date.UTC(2027,5,21,12);
  const site = new Observer(51.5,0,0);
  const slots = nightSamples(site,noon);
  assert.ok(slots.length>5 && slots.every(s=>s.time>=noon && s.sun<0));
  assert.ok(slots.every((s,i)=>!i || s.time-slots[i-1].time===1800000));
  assert.ok(planNight(slots).best.sun > -18);
  assert.deepEqual(nightSamples(new Observer(80,0,0),noon),[]);
  assert.equal(planNight([]).best,null);
  assert.equal(nightSamples(new Observer(-89,0,0),noon).length,48);
});

test("at dawn the planner looks ahead to the next sunset",()=>{
  const site=new Observer(0,0,0);
  const dawn=Date.UTC(2027,2,20,5,40);
  const slots=nightSamples(site,dawn);
  assert.ok(slots[0].time>dawn+10*3600000);
  assert.ok(planNight(slots).best.sun<=-18);
});

test("a clear forecast can outweigh moonlight and absent weather falls back to astronomy",()=>{
  const slots=[
    {time:0,moon:-3,fraction:1,sun:-26},
    {time:3600000,moon:60,fraction:.7,sun:-23},
    {time:7200000,moon:-20,fraction:1,sun:-8},
  ];
  const weather=forecastHours({time:[0,3600,7200],cloud_cover:[100,10,0],precipitation_probability:[50,0,null]});
  assert.equal(planNight(slots).best.time,0);
  assert.equal(planNight(slots,weather).best.time,3600000);
  assert.equal(planNight(slots,weather).choices[2].rain,null);
  assert.throws(()=>forecastHours({time:[0],cloud_cover:[null]}));
  assert.equal(planNight(slots,forecastHours({time:[3600],cloud_cover:[98]})).best.time,3600000);
});

test("date jumps preserve the closest valid calendar day and stop at the limits",()=>{
  assert.equal(isoDay(moveDate(Date.UTC(2000,1,29),"year",1)),"2001-02-28");
  assert.equal(isoDay(moveDate(Date.UTC(2024,2,31),"month",-1)),"2024-02-29");
  assert.equal(isoDay(moveDate(Date.UTC(2026,11,31),"day",1)),"2027-01-01");
  assert.equal(moveDate(firstDay,"month",-1),firstDay);
  assert.equal(moveDate(lastDay,"day",1),lastDay);
  for(const [name] of planets) for(const time of [firstDay,lastDay]) {
    assert.ok(Number.isFinite(planetPoint(name,time).distance));
  }
});

test("rewinding moves the planets and their surface rotation backwards",()=>{
  const start={time:Date.UTC(1969,6,20),spin:0,yaw:25};
  const past=advanceSolar(start,2,-3,false);
  assert.equal(past.time,start.time-6*day);
  assert.deepEqual(advanceSolar(past,2,3,false),start);
});

test("both unit systems include all eight planets",()=>{
  assert.deepEqual(Object.keys(facts),planets.map(([name])=>name));
  for(const [name] of planets) for(const imperial of [true,false]){
    const values=comparison(name,imperial);
    assert.equal(values.length,4);
    assert.ok(values.every(text=>!text.includes("NaN")));
  }
  assert.equal(comparison("Earth",true)[2],"59 °F");
  assert.equal(comparison("Earth",false)[0],"12,756 km");
});
