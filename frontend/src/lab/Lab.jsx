import { createElement, lazy, Suspense } from "react";
import { Link, NavLink } from "react-router-dom";
import { LuArrowUpRight } from "react-icons/lu";
import { tools } from "./tools";
import "./lab.css";

const views = {
  "/solar-system": lazy(() => import("./Solar")),
  "/iss": lazy(() => import("./Station")),
  "/stargazing": lazy(() => import("./Sky")),
  "/black-hole": lazy(() => import("./Gravity")),
};

export function LabLinks() {
  return <div className="lab-links">
    {tools.map(({path, name, hint, icon}) => <Link to={path} key={path}>
      {createElement(icon)}<span><strong>{name}</strong><small>{hint}</small></span><LuArrowUpRight/>
    </Link>)}
  </div>;
}

export function Credit() {
  return <>Maps adapted from <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noreferrer">Solar System Scope</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></>;
}

export function Metrics({items}) {
  return <dl className="lab-metrics">{items.map(([key, value]) =>
    <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>;
}

export function Slider({label, display, value, min, max, step = 1, change}) {
  return <label className="lab-slider">
    <span>{label}<strong>{display}</strong></span>
    <input type="range" min={min} max={max} step={step} value={value}
      aria-label={label} aria-valuetext={String(display)} onChange={e => change(Number(e.target.value))} />
  </label>;
}

export default function Lab({tool}) {
  const View = views[tool.path];
  return <main className="lab wrap">
    <div className="lab-top">
      <h1>{tool.title} <em>{tool.accent}</em></h1>
      <nav aria-label="Interactive tools">{tools.map(({path,name,icon}) =>
        <NavLink key={path} to={path}>{createElement(icon)}{name}</NavLink>)}</nav>
    </div>
    <Suspense fallback={<div role="status" className="lab-wait">Preparing {tool.name.toLowerCase()}…</div>}>
      <View />
    </Suspense>
  </main>;
}
