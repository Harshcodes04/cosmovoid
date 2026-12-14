import { useEffect, useRef, useState } from "react";
import { Illumination, MoonPhase, SearchMoonQuarter } from "astronomy-engine";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { localDate } from "./events";
import "./instruments.css";

const phases = ["New Moon", "Waxing crescent", "First quarter", "Waxing gibbous",
  "Full Moon", "Waning gibbous", "Last quarter", "Waning crescent"];

function phaseName(angle) {
  const nearest = Math.round(angle / 90);
  if (Math.abs(angle - 90 * nearest) < 6) return phases[(nearest * 2) % 8];
  return phases[Math.floor(angle / 90) * 2 + 1];
}

// Orthographic projection of NASA SVS's equirectangular LROC map.
// Keep lunar north up. The terminator follows the calculated illuminated fraction.
function drawMoon(canvas, pixels, angle, fraction) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const size = canvas.width;
  const frame = ctx.createImageData(size, size);
  const sz = 2 * fraction - 1;
  const sx = (angle < 180 ? 1 : -1) * Math.sqrt(1 - sz * sz);
  for (let row = 0; row < size; row++) {
    const y = 2 * (row + 0.5) / size - 1;
    const v = Math.floor((0.5 + Math.asin(y) / Math.PI) * pixels.height);
    for (let col = 0; col < size; col++) {
      const x = 2 * (col + 0.5) / size - 1;
      const z2 = 1 - x * x - y * y;
      if (z2 < 0) continue;
      const z = Math.sqrt(z2);
      const u = Math.floor((0.5 + Math.atan2(x, z) / (2 * Math.PI)) * pixels.width);
      const i = 4 * (row * size + col);
      const j = 4 * (v * pixels.width + u);
      const light = Math.max(0, sx * x + sz * z);
      const brightness = 0.09 + 1.24 * Math.pow(light, 0.4);
      frame.data[i] = pixels.data[j] * brightness + 3;
      frame.data[i + 1] = pixels.data[j + 1] * brightness + 4;
      frame.data[i + 2] = pixels.data[j + 2] * brightness + 12;
      frame.data[i + 3] = 255;
    }
  }
  ctx.putImageData(frame, 0, 0);
}

function LunarDisc({ angle, fraction }) {
  const canvas = useRef(null);
  const [pixels, setPixels] = useState(null);
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const buffer = document.createElement("canvas");
      buffer.width = img.width;
      buffer.height = img.height;
      const ctx = buffer.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      setPixels(ctx.getImageData(0, 0, img.width, img.height));
    };
    img.src = "/space/moon.jpg";
    return () => { img.onload = null; };
  }, []);
  useEffect(() => {
    if (pixels) drawMoon(canvas.current, pixels, angle, fraction);
  }, [pixels, angle, fraction]);
  return <canvas ref={canvas} width="540" height="540" aria-hidden="true" />;
}

function inputDate(date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export default function Moon() {
  const [chosen, setChosen] = useState(null);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const date = chosen ?? now;
  const angle = MoonPhase(date);
  const fraction = Illumination("Moon", date).phase_fraction;
  const next = SearchMoonQuarter(date);
  const value = inputDate(date);
  const move = by => {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + by);
    setChosen(copy);
  };
  return (
    <section className="lunar" aria-label="Moon phase planner" id="moon">
      <div className="wrap moon-inner">
        <figure>
          <LunarDisc angle={angle} fraction={fraction} />
          <figcaption>North up · <a href="https://svs.gsfc.nasa.gov/4720/" target="_blank" rel="noreferrer">NASA SVS / LROC</a></figcaption>
        </figure>
        <div>
          <p className="kicker">{chosen ? "Moon phase planner" : "Moon right now"}</p>
          <h2 aria-live="polite">{phaseName(angle)}</h2>
          <p className="moon-time">{localDate(date, {weekday:"long", day:"numeric", month:"long", year:"numeric", hour:"2-digit", minute:"2-digit", timeZoneName:"short"})}</p>
          <dl>
            <div><dt>Illuminated</dt><dd>{(fraction * 100).toFixed(1)}%</dd></div>
            <div><dt>Next · {phases[next.quarter * 2]}</dt>
              <dd>{localDate(next.time.date, {day:"numeric", month:"short", hour:"2-digit", minute:"2-digit"})}</dd>
            </div>
          </dl>
          <div className="moon-controls">
            <button aria-label="Previous day" onClick={() => move(-1)} disabled={value <= "1900-01-01"}><LuChevronLeft /></button>
            <input type="date" value={value} aria-label="Moon preview date" min="1900-01-01" max="2100-12-31"
              onChange={e => {
                if (e.target.value && e.target.validity.valid) setChosen(new Date(e.target.value + "T21:00:00"));
              }} />
            <button aria-label="Next day" onClick={() => move(1)} disabled={value >= "2100-12-31"}><LuChevronRight /></button>
            <button disabled={!chosen} onClick={() => setChosen(null)}>Now</button>
          </div>
        </div>
      </div>
    </section>
  );
}
