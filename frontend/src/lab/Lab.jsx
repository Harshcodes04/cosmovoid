import { createElement, lazy, Suspense } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { LuArrowUpRight } from "react-icons/lu";
import { tools } from "./tools";
import { useHydrated } from "../useHydrated";
import Guide from "./Guide";
import "./lab.css";

const views = {
  "/tonight": lazy(() => import("./Tonight")),
  "/universe": lazy(() => import("./Universe")),
  "/compare": lazy(() => import("./Compare")),
  "/time-machine": lazy(() => import("./Solar")),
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

export function Slider({label, display, value, min, max, step = 1, change, ariaLabel = label, valueText = display}) {
  return <label className="lab-slider">
    <span>{label}<strong>{display}</strong></span>
    <input type="range" min={min} max={max} step={step} value={value}
      aria-label={ariaLabel} aria-valuetext={String(valueText)} onChange={e => change(Number(e.target.value))} />
  </label>;
}

export default function Lab({tool}) {
  const navigate = useNavigate();
  const View = views[tool.path];
  const hydrated = useHydrated();
  const loading = <div role="status" className="lab-wait">Preparing {tool.name.toLowerCase()}…</div>;
  return <main className="lab wrap">
    <div className="lab-top">
      <h1>{tool.title} <em>{tool.accent}</em></h1>
      <select className="lab-switch" aria-label="Switch tool" value={tool.path} onChange={e=>navigate(e.target.value)}>
        {tools.map(({path,name})=><option key={path} value={path}>{name}</option>)}
      </select>
      <nav aria-label="Interactive tools">{tools.map(({path,name,icon}) =>
        <NavLink key={path} to={path}>{createElement(icon)}{name}</NavLink>)}</nav>
    </div>
    <Suspense fallback={loading}>
      {hydrated ? <View key={tool.path} historyMode={tool.path==="/time-machine"} /> : loading}
    </Suspense>
    <Guide path={tool.path} />
  </main>;
}
