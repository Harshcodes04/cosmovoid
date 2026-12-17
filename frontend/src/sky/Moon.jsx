import { useEffect, useState } from "react";
import { Illumination, MoonPhase, SearchMoonQuarter } from "astronomy-engine";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { localDate } from "./events";
import { useLunarMap } from "./useLunarMap";
import LunarDisc from "./LunarDisc";
import "./instruments.css";

const phases = ["New Moon", "Waxing crescent", "First quarter", "Waxing gibbous",
  "Full Moon", "Waning gibbous", "Last quarter", "Waning crescent"];

function phaseName(angle) {
  const nearest = Math.round(angle / 90);
  if (Math.abs(angle - 90 * nearest) < 6) return phases[(nearest * 2) % 8];
  return phases[Math.floor(angle / 90) * 2 + 1];
}

function inputDate(date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export default function Moon() {
  const lunarMap = useLunarMap();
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
          <LunarDisc lunarMap={lunarMap} angle={angle} fraction={fraction} />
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
