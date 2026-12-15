import { useEffect, useRef, useState } from "react";
import { GeoVector, C_AUDAY, KM_PER_AU } from "astronomy-engine";
import { readMap, spinningPlanet } from "../lab/drawing";
import { useFrame } from "../lab/useFrame";
import "./instruments.css";

const bodies = ["Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"];

function duration(seconds) {
  if (seconds < 60) return seconds.toFixed(2) + " s";
  const s = Math.round(seconds);
  const hours = Math.floor(s / 3600);
  return (hours ? hours + " h " : "") + Math.floor(s / 60) % 60 + " min " + s % 60 + " s";
}

// Delay the texture fetch until the picker scrolls into view.
function SpinningPlanet({ name, playing }) {
  const ref = useRef(null);
  const spin = useRef(null);
  const elapsed = useRef(0);
  useEffect(() => {
    const canvas = ref.current;
    const image = new Image();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      image.onload = () => {
        spin.current = spinningPlanet(name, readMap(image,512),128);
        canvas.getContext("2d").drawImage(spin.current(elapsed.current),0,0);
      };
      image.src = "/space/" + name.toLowerCase() + ".jpg";
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      image.onload = null;
    };
  },[name]);
  useFrame(ref, playing, dt => {
    if (!spin.current) return;
    elapsed.current += dt;
    const ctx = ref.current.getContext("2d");
    ctx.clearRect(0,0,128,128);
    ctx.drawImage(spin.current(elapsed.current),0,0);
  }, 20);
  return <canvas width="128" height="128" ref={ref}/>;
}

export default function LightTime({ playing }) {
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
            <span aria-hidden="true" className={"globe " + name.toLowerCase()}>
              {name!=="Moon" && name!=="Sun" && <SpinningPlanet name={name} playing={playing}/>}
            </span>{name}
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
      <small className="map-source">Planet maps adapted from <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small>
    </section>
  );
}
