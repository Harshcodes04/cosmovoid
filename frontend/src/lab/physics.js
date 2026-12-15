import { HelioVector, RotateVector, Rotation_EQJ_ECL } from "astronomy-engine";
import { rad } from "./drawing.js";

export const planets = [
  ["Mercury", 88, "#dfcdb9", 5], ["Venus", 224.7, "#fbe195", 8],
  ["Earth", 365.26, "#87cfff", 9], ["Mars", 686.98, "#f59976", 7],
  ["Jupiter", 4332.59, "#f0bea2", 17], ["Saturn", 10759.22, "#f3d39b", 14],
  ["Uranus", 30688.5, "#9fe9ee", 10], ["Neptune", 60182, "#719bff", 10],
];
export const day = 86400000;
// Keep the view rotation separate from astronomical time. Turning off
// auto-rotate leaves the actual orbital periods unchanged.
export function advanceSolar(clock, seconds, speed, rotate) {
  return {
    time: clock.time + seconds * speed * day,
    spin: clock.spin + seconds * Math.sign(speed),
    yaw: (clock.yaw + (rotate ? seconds * 5 : 0)) % 360,
  };
}
const rotation = Rotation_EQJ_ECL();

export function planetPoint(body, when) {
  const vector = RotateVector(rotation, HelioVector(body, new Date(when)));
  // Compress distance while retaining the actual direction in 3D.
  const distance = vector.Length();
  const scale = (.33 + .20 * Math.log(distance + .14)) / distance;
  return {x:vector.x * scale, y:vector.y * scale, z:vector.z * scale, distance};
}

export function orbitPaths(start) {
  return planets.map(([name,period]) =>
    Array.from({length:128}, (_,i) => planetPoint(name, start + period * day * i / 128)));
}

export function camera(point, yaw, tilt) {
  const c = Math.cos(yaw * rad), s = Math.sin(yaw * rad);
  const t = tilt * rad;
  const far = point.x * s + point.y * c;
  return {
    x:point.x * c - point.y * s,
    y:-far * Math.sin(t) - point.z * Math.cos(t),
    depth:far * Math.cos(t) - point.z * Math.sin(t),
  };
}

// Kilometres for mass in solar masses. Keep the incoming offset in km
// across mass changes, then convert to horizon radii for the orbit equation.
export const horizonRadius = mass => mass * 2.95325;
export const incomingImpact = (offsetKm, mass) => offsetKm / horizonRadius(mass);
export const critical = 1.5 * Math.sqrt(3);

// Equatorial null geodesic in Schwarzschild spacetime. u = Rs / r.
// Start at infinity, with du/dφ = Rs / b. Stop at the horizon or escape.
export function traceLight(impact) {
  if (impact === 0) {
    return {points:[[-45,0],[-1,0]], captured:true, minRadius:1, deflection:null};
  }
  const step = .004 * Math.min(1, impact);
  const accel = u => 1.5 * u * u - u;
  const limit = 45 * Math.max(1, impact);
  let u = 0, v = 1 / impact, angle = 0;
  const points = [];
  // At the critical offset the exact incoming solution spirals towards
  // r = 1.5 Rs. Numerical drift would eventually send it in or out.
  if (Math.abs(impact-critical) < 1e-12) {
    const start = Math.atanh(1 / Math.sqrt(3));
    for (angle = step; angle <= 6 * Math.PI; angle += step) {
      const radius = 1 / (2/3 - 1 / Math.cosh(start + angle/2) ** 2);
      if (radius <= limit) points.push([-Math.cos(angle)*radius, -Math.sin(angle)*radius]);
    }
    return {points, captured:false, minRadius:1.5, deflection:null};
  }
  let minRadius = Infinity;
  for (let i = 0; i < 8000; i++) {
    const previous = u;
    const a = accel(u), b = accel(u + v * step / 2);
    const c = accel(u + v * step / 2 + a * step * step / 4);
    const d = accel(u + v * step + b * step * step / 2);
    u += step * v + step * step / 6 * (a + b + c);
    v += step / 6 * (a + 2*b + 2*c + d);
    angle += step;
    // Interpolate the crossing between integration steps so the path
    // terminates on the horizon and the escape angle isn't rounded up.
    if (u <= 0 || u >= 1) {
      const captured = u >= 1;
      angle -= step * (u - Number(captured)) / (u - previous);
      if (captured) points.push([-Math.cos(angle), -Math.sin(angle)]);
      return {points, captured, minRadius:captured ? 1 : minRadius,
        deflection:captured ? null : (angle - Math.PI) / rad};
    }
    const radius = 1 / u;
    minRadius = Math.min(minRadius, radius);
    if (radius <= limit) points.push([-Math.cos(angle) * radius, -Math.sin(angle) * radius]);
  }
  throw new Error("Light trajectory did not converge");
}
