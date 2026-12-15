import test from "node:test";
import assert from "node:assert/strict";
import { Observer } from "astronomy-engine";
import { advanceSolar, camera, critical, day, horizonRadius, incomingImpact, planetPoint, planets, traceLight } from "./src/lab/physics.js";
import { altAz, bestWindow, compass, skyPoint } from "./src/lab/skyModel.js";
import { project } from "./src/lab/drawing.js";
import { readOrbit, locate, loadOrbit, hour } from "./src/lab/orbit.js";

const date=Date.parse("2026-12-15T12:00:00Z");

test("orbital speed is independent of frame rate and camera motion",()=>{
  const start={time:date, spin:0, yaw:25};
  for (const fps of [20,30,60,120]) {
    let clock=start;
    for (let i=0;i<fps;i++) clock=advanceSolar(clock,1/fps,12,true);
    assert.ok(Math.abs(clock.time-date-12*day)<1);
    assert.ok(Math.abs(clock.yaw-30)<1e-9);
    assert.ok(Math.abs(clock.spin-1)<1e-9);
    const fixed=advanceSolar(clock,1,1,false);
    assert.equal(fixed.yaw,clock.yaw);
    assert.equal(fixed.time,clock.time+day);
    assert.deepEqual(advanceSolar(fixed,0,100,true),fixed);
  }
});

test("all planets move and the camera rotates without stretching space",()=>{
  for (const [name] of planets) {
    const p=planetPoint(name,date);
    const q=planetPoint(name,date+day);
    const view=camera(p,76,25);
    assert.ok(p.distance>0 && p.distance<32);
    assert.notEqual(p.x,q.x);
    assert.ok(Math.abs(Math.hypot(p.x,p.y,p.z)-Math.hypot(view.x,view.y,view.depth))<1e-10);
  }
});

test("light captures inside the critical impact parameter and escapes outside",()=>{
  assert.ok(traceLight(critical-.0001).captured);
  const grazing=traceLight(critical+.0001);
  assert.equal(grazing.captured,false);
  assert.ok(grazing.minRadius>1.5 && grazing.minRadius<1.52);
  assert.ok(grazing.deflection>360);
  assert.ok(traceLight(3).deflection>traceLight(5).deflection);
});

test("increasing mass bends and then captures the same incoming ray",()=>{
  const offset = 2.935 * horizonRadius(10);
  const rayAt = mass => traceLight(incomingImpact(offset,mass));
  assert.ok(rayAt(5).deflection < rayAt(10).deflection);
  assert.ok(rayAt(10).deflection < rayAt(11).deflection);
  assert.equal(rayAt(11).captured,false);
  assert.equal(rayAt(12).captured,true);
  assert.equal(rayAt(100).captured,true);
  assert.equal(rayAt(100).deflection,null);
  assert.ok(Math.abs(rayAt(10).deflection - 106.712) < .001);
});

test("critical light approaches the photon sphere and captured rays end on the horizon",()=>{
  const orbit = traceLight(critical);
  assert.equal(orbit.captured,false);
  assert.equal(orbit.deflection,null);
  assert.ok(Math.abs(Math.hypot(...orbit.points.at(-1))-1.5) < 1e-6);
  for (const b of [0, .001, 2.1, 2.598]) {
    const ray = traceLight(b);
    assert.equal(ray.captured,true);
    assert.ok(Math.abs(Math.hypot(...ray.points.at(-1))-1) < 1e-12);
  }
});

test("reducing mass from 100 Suns to one keeps distant rays drawable",()=>{
  const offset = 5.6 * horizonRadius(100);
  const ray = traceLight(incomingImpact(offset,1));
  assert.ok(ray.points.length > 2);
  assert.ok(ray.points[0][0] < -560 && ray.points.at(-1)[0] > 560);
  assert.ok(ray.deflection > .2 && ray.deflection < .21);
});

test("the planisphere has east on the left and selects astronomical night",()=>{
  const site=new Observer(28.61,77.21,0);
  const step=bestWindow(site,date);
  assert.ok(step!==null && step>=0 && step<=96);
  assert.ok(altAz("Sun",site,new Date(date+step*900000)).altitude<=-18);
  assert.equal(compass(359),"N");
  assert.equal(skyPoint(0,90)[0],-1);
  assert.equal(bestWindow(new Observer(79,12,0),Date.parse("2027-06-21T00:00:00Z")),null);
});

test("orthographic Earth hides the far side and centres the tracking point",()=>{
  const center={lat:30,lon:179};
  assert.ok(project(30,179,center).z>.999);
  assert.ok(project(-30,-1,center).z<-.999);
  assert.ok(project(30,-179,center).x>0);
});

// Historical samples, evaluated against a fixed clock.
function orbitSamples() {
  const tle={
    line1:"1 25544U 98067A   26348.87057979  .00005002  00000+0  95965-4 0  9999",
    line2:"2 25544  51.6312 125.8482 0007091 129.3361 230.8257 15.49875998599760",
  };
  const omm={OBJECT_NAME:"ISS (ZARYA)",OBJECT_ID:"1998-067A",EPOCH:"2026-12-15T04:37:52.799808",MEAN_MOTION:15.49880384,
    ECCENTRICITY:.00070765,INCLINATION:51.6314,RA_OF_ASC_NODE:124.251,ARG_OF_PERICENTER:130.5829,MEAN_ANOMALY:229.5777,
    EPHEMERIS_TYPE:0,CLASSIFICATION_TYPE:"U",NORAD_CAT_ID:25544,ELEMENT_SET_NO:999,REV_AT_EPOCH:59981,
    BSTAR:.0001039736,MEAN_MOTION_DOT:5.459e-5,MEAN_MOTION_DDOT:0};
  return { tle, omm };
}

test("TLE and OMM both produce a moving ISS position at the sample epoch",()=>{
  const { tle, omm } = orbitSamples();
  const points=[tle,{omm}].map(input=>{
    const {sat,epoch}=readOrbit(input);
    const p=locate(sat,date);
    assert.ok(Math.abs(date-epoch)<day);
    assert.ok(p.height>350 && p.height<480 && p.speed>26000 && p.speed<29000);
    assert.notEqual(p.lat,locate(sat,date+1000).lat);
    return p;
  });
  assert.ok(Math.abs(points[0].lat-points[1].lat)<.5);
  assert.throws(()=>readOrbit({omm:{...omm,NORAD_CAT_ID:1}}));
});

test("the ISS feed prefers the app API and recovers from a missing deployed route", async () => {
  const { tle, omm } = orbitSamples();
  const { signal } = new AbortController();
  const calls = [];
  const normal = await loadOrbit(url => { calls.push(url); return tle; }, signal, date);
  assert.deepEqual(calls, ["/space/iss"]);
  const fallback = await loadOrbit(url => {
    if (url === "/space/iss") throw Error("404");
    return tle;
  }, signal, date);
  assert.equal(fallback.epoch, normal.epoch);
  const backup = await loadOrbit(url => {
    if (url.includes("celestrak.org")) return [omm];
    return { ...tle, line2: tle.line2.replace("25544", "00000") };
  }, signal, date);
  assert.equal(backup.source, "CelesTrak");
  assert.ok(locate(backup.sat, date).height > 300);
});

test("older ISS records trigger a refresh, expired records are hidden and cancellation stops retries", async () => {
  const { tle, omm } = orbitSamples();
  const abort = new AbortController();
  const epoch = readOrbit(tle).epoch;
  const record = await loadOrbit(url => url.includes("celestrak.org") ? [omm] : tle, abort.signal, epoch + 49 * hour);
  assert.equal(record.source, "CelesTrak");
  await assert.rejects(loadOrbit(() => tle, abort.signal, epoch + 72 * hour), /No recent/);
  let calls = 0;
  await assert.rejects(loadOrbit(() => {
    calls++;
    abort.abort();
    return tle;
  }, abort.signal, date), { name: "AbortError" });
  assert.equal(calls, 1);
});
