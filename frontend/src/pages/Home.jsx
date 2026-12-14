import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LuArrowDown, LuArrowLeft, LuArrowRight, LuImages, LuPause, LuPlay } from "react-icons/lu";
import { useAuth } from "../context/useAuth";
import SpaceScene from "../components/SpaceScene";
import Directory from "../components/Directory";
import Observations from "../components/Observations";
import SkyCalendar from "../sky/SkyCalendar";
import "./home.css";

const Moon = lazy(() => import("../sky/Moon"));
const LightTime = lazy(() => import("../sky/LightTime"));

const scenes = [
  { id: "black-hole", title: "Sagittarius A*", type: "Supermassive black hole" },
  { id: "quasar", title: "3C 273", type: "Quasar" },
  { id: "saturn", title: "Saturn", type: "Ringed planet" },
];

export default function Home() {
  const { user } = useAuth();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const scene = scenes[index];
  const change = (by) => setIndex(current => (current + by + scenes.length) % scenes.length);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPlaying(!preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  return (
    <main>
      <section className="opening" aria-label="Space observatory">
        <SpaceScene scene={scene.id} playing={playing} />
        <div className="wrap opening-inner">
          <div className="intro">
            <p className="kicker">
              <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
                <path d="M12 0C13.7 9.4 14.6 10.3 24 12C14.6 13.7 13.7 14.6 12 24C10.3 14.6 9.4 13.7 0 12C9.4 10.3 10.3 9.4 12 0Z" />
              </svg>
              Your personal observatory
            </p>
            <h1>Explore the<br /><em>Universe.</em></h1>
            <p className="summary">Track rocket launches, discover NASA imagery, and keep a journal of your journey through space.</p>
            <div className="intro-links">
              <Link className="pill primary" to={user ? "/dashboard" : "/explore"}>
                {user ? "Dashboard" : "Start exploring"} <LuArrowRight />
              </Link>
              <Link className="pill outline-pill" to="/gallery"><LuImages /> View gallery</Link>
            </div>
          </div>
          <div className="scene-caption" aria-live="polite" aria-atomic="true">
            <svg viewBox="0 0 96 58" fill="none" aria-hidden="true">
              <path d="M10 10L48 48H95" stroke="currentColor" strokeOpacity=".56" />
              <circle cx="10" cy="10" r="9" stroke="currentColor" strokeOpacity=".45" />
              <circle cx="10" cy="10" r="3" fill="white" />
            </svg>
            <div key={scene.id}><strong>{scene.title}</strong><span>{scene.type}</span></div>
          </div>
          <div className="scene-bar">
            <div className="scene-controls" role="group" aria-label="Space scenes">
              <button aria-label="Previous scene" onClick={() => change(-1)}><LuArrowLeft /></button>
              <button aria-label="Next scene" onClick={() => change(1)}><LuArrowRight /></button>
              <span className="counter">0{index + 1}</span>
              <span className="track"><span style={{ transform: `translateX(${index * 100}%)` }} /></span>
              <span className="counter">0{scenes.length}</span>
            </div>
            <a href="#discover" className="scroll-hint"><LuArrowDown /> Scroll to discover</a>
            <button className="motion-toggle" onClick={() => setPlaying(!playing)}>
              {playing ? <LuPause /> : <LuPlay />}
              {playing ? "Pause motion" : "Play motion"}
            </button>
          </div>
        </div>
      </section>
      <Directory compact />
      <Suspense fallback={<div className="min-h-96" />}><Moon /></Suspense>
      <SkyCalendar compact />
      <Observations user={user} />
      <Suspense fallback={<div className="min-h-96" />}><LightTime /></Suspense>
    </main>
  );
}
