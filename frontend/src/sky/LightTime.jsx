import { useEffect, useState } from "react";
import { GeoVector, C_AUDAY, KM_PER_AU } from "astronomy-engine";
import "./instruments.css";

const bodies = ["Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"];

function duration(seconds) {
  if (seconds < 60) return seconds.toFixed(2) + " s";
  const s = Math.round(seconds);
  const hours = Math.floor(s / 3600);
  return (hours ? hours + " h " : "") + Math.floor(s / 60) % 60 + " min " + s % 60 + " s";
}

export default function LightTime() {
  const [body, setBody] = useState("Saturn");
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const distance = GeoVector(body, now, false).Length();
  const km = Math.round(distance * KM_PER_AU);
  return (
    <section className="light-time wrap" id="light-time">
      <p className="kicker">Solar system</p>
      <h2>How far back are you looking?</h2>
      <p>Choose a destination to see how long its light takes to reach Earth.</p>
      <div className="planet-picker" role="group" aria-label="Light travel from">
        {bodies.map(name => (
          <button key={name} aria-pressed={body === name} onClick={() => setBody(name)}>
            <span className={"globe " + name.toLowerCase()} />{name}
          </button>
        ))}
      </div>
      <div className="trip" aria-live="polite">
        <div>
          <p>{body} to Earth</p>
          <strong>{duration(distance / C_AUDAY * 86400)}</strong>
        </div>
        <div className="light-path" aria-hidden="true"><span key={body} /></div>
        <div>
          <p>Approximate distance now</p>
          <strong>{km.toLocaleString("en-US")} km</strong>
        </div>
      </div>
    </section>
  );
}
