import { Link } from "react-router-dom";
import { useLunarMap } from "../sky/useLunarMap";
import LunarDisc from "../sky/LunarDisc";
import "./about.css";

const phases = [45, 90, 135, 180, 225, 270, 315];

function MoonSequence() {
  const lunarMap = useLunarMap(280);
  return (
    <figure className="moon-sequence">
      <div role="img" aria-label="Seven views of the Moon from waxing crescent through full Moon to waning crescent">
        {phases.map(angle => (
          <LunarDisc key={angle} lunarMap={lunarMap} size={280} angle={angle}
            fraction={(1 - Math.cos(angle * Math.PI / 180)) / 2} />
        ))}
      </div>
      <figcaption>
        <span>Lunar phases · North up</span>
        <a href="https://svs.gsfc.nasa.gov/4720/">Map by NASA SVS / LROC</a>
      </figcaption>
    </figure>
  );
}

export default function About() {
  return (
    <main className="about wrap">
      <header>
        <div>
          <p className="kicker">About Cosmovoid</p>
          <h1 className="page-title">What can you see from home?</h1>
        </div>
        <p>Cosmovoid is an independent guide to the night sky. Its eight interactive tools are free to use without an account.</p>
      </header>
      <MoonSequence />
      <div className="about-copy">
        <article>
          <h2>Two nights at the same window</h2>
          <p>Find the Moon tonight. Where does the bright edge end? Pick a landmark below it, like a chimney or a tree. Come back tomorrow at the same time and see what’s changed.</p>
          <p>If the Moon is below the horizon, open <Link to="/tonight">tonight’s sky</Link> and look for a bright planet instead. You can keep a private <Link to="/journal">observation journal</Link> when you sign in, or use the <Link to="/events">sky calendar</Link> to plan your next night out.</p>
          <p>For a wider view, follow a <Link to="/launches">rocket launch</Link>, look through <Link to="/gallery">NASA’s image archive</Link> or travel from Earth to the cosmic web in the <Link to="/universe">Universe Explorer</Link>.</p>
        </article>
        <aside>
          <h2>Behind the numbers</h2>
          <p>Your browser calculates the positions of the Sun, Moon and planets. The <Link to="/iss">ISS tracker</Link> uses the latest available orbital data to estimate the station’s position each second.</p>
          <dl>
            <div><dt>Sky calculations</dt><dd>Astronomy Engine</dd></div>
            <div><dt>Cloud forecasts</dt><dd>Open-Meteo</dd></div>
            <div><dt>Mission data</dt><dd>Launch Library 2</dd></div>
          </dl>
        </aside>
      </div>
    </main>
  );
}
