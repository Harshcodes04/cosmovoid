import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LuArrowDown, LuArrowLeft, LuArrowRight, LuImages, LuPause, LuPlay } from "react-icons/lu";
import { useAuth } from "../context/useAuth";
import SpaceScene from "../components/SpaceScene";
import Directory from "../components/Directory";
import Observations from "../components/Observations";
import SkyCalendar from "../sky/SkyCalendar";
import { useHydrated } from "../useHydrated";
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
  const [inView, setInView] = useState(false);
  const hero = useRef(null);
  const hydrated = useHydrated();
  const [motion, setPlaying] = useState(() => typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const playing = hydrated && motion;
  const scene = scenes[index];
  const running = playing && inView;
  const change = (by) => setIndex(current => (current + by + scenes.length) % scenes.length);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPlaying(!preference.matches);
    let onScreen = false;
    const sync = () => setInView(onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    observer.observe(hero.current);
    document.addEventListener("visibilitychange", sync);
    preference.addEventListener("change", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      preference.removeEventListener("change", update);
    };
  }, []);

  return (
    <main data-motion={playing ? "on" : "off"}>
      <section ref={hero} className="opening" aria-label="Space observatory" data-running={running}>
        <SpaceScene scenes={scenes} scene={scene.id} running={running} playing={playing} />
        <div className="wrap opening-inner">
          <div className="intro">
            <p className="kicker">Your personal observatory</p>
            <h1>Explore the<br /><em>Universe.</em></h1>
            <p className="summary">Map tonight’s sky, explore the solar system in 3D, and track rocket launches with Cosmovoid.</p>
            <div className="intro-links">
              <Link className="pill primary" to={user ? "/dashboard" : "/explore"}>
                {user ? "Dashboard" : "Start exploring"} <LuArrowRight />
              </Link>
              <Link className="pill outline-pill" to="/gallery"><LuImages /> View gallery</Link>
            </div>
          </div>
          <div className="scene-caption" aria-live={playing?"off":"polite"} aria-atomic="true">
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
              <span className="track" aria-hidden="true">
                {scenes.map(({id},i)=><span key={id} className={i===index?"current":""}>
                  {i===index && <i key={id} onAnimationEnd={() => { if (playing) change(1); }}/>}
                </span>)}
              </span>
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
      <Suspense fallback={<div className="min-h-96" />}>{hydrated ? <Moon /> : <div className="min-h-96" />}</Suspense>
      <SkyCalendar compact />
      <Observations user={user} />
      <Suspense fallback={<div className="min-h-96" />}>{hydrated ? <LightTime playing={playing} /> : <div className="min-h-96" />}</Suspense>
    </main>
  );
}
