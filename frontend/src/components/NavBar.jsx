import { createElement, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { LuArrowUpRight, LuMoon, LuChevronDown, LuMenu, LuX } from "react-icons/lu";
import { useAuth } from "../context/useAuth";
import { sections } from "../sections";
import { tools } from "../lab/tools";
import Brand from "./Brand";

export default function Navbar() {
  const [panel, setPanel] = useState("");
  const [logoutError, setLogoutError] = useState(false);
  const bar = useRef(null);
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const toggle = (name) => setPanel(panel === name ? "" : name);

  useEffect(() => {
    if (!panel) return;
    const outside = (e) => {
      if (!bar.current?.contains(e.target)) setPanel("");
    };
    const escape = (e) => {
      if (e.key === "Escape") {
        bar.current?.querySelector('[aria-expanded="true"]')?.focus();
        setPanel("");
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [panel]);

  const signOut = async () => {
    try {
      await logout();
      setPanel("");
      navigate("/");
    } catch {
      setLogoutError(true);
    }
  };

  const accountLinks = (
    <>
      <Link to="/profile">Profile</Link>
      <Link to="/dashboard">Dashboard</Link>
      <button onClick={signOut}>Sign out</button>
      {logoutError && <p role="alert">Couldn’t sign out. Try again.</p>}
    </>
  );

  return (
    <nav className="masthead" ref={bar} aria-label="Main" onClick={e => {
      if (e.target.closest("a")) setPanel("");
    }}>
      <div className="mast-inner">
        <Brand />
        <div className="mast-links">
          <div className="menu-anchor">
            <button aria-expanded={panel === "explore"} onClick={() => toggle("explore")}
              className={["/explore", "/launches", "/rockets", "/crew", "/asteroids", ...tools.map(t => t.path)].includes("/" + pathname.split("/")[1]) ? "active" : ""}>
              Explore <LuChevronDown size={14} />
            </button>
            {panel === "explore" && (
              <div className="pop-menu explore-menu">
                <div>
                  <p className="kicker">Interactive tools</p>
                  {tools.map(({path, name, icon}) => <NavLink key={path} to={path}>{createElement(icon,{size:17})}{name}</NavLink>)}
                </div>
                <div>
                  <p className="kicker">Reference</p>
                  {sections.slice(0, 6).map(({ to, label }) => <NavLink key={to} to={to}>{label}</NavLink>)}
                  <Link to="/explore" className="menu-more">All sections <LuArrowUpRight /></Link>
                </div>
              </div>
            )}
          </div>
          <NavLink to="/events">Sky calendar</NavLink>
          <NavLink to="/gallery">Gallery</NavLink>
          <NavLink to="/news">News</NavLink>
          <NavLink to="/journal">Journal</NavLink>
          <NavLink to="/about">About</NavLink>
        </div>
        <div className="mast-actions">
          <Link className="tonight-link" to="/tonight"><LuMoon /> Tonight’s sky</Link>
          {user ? (
            <>
              <Link className="mast-sign" to="/dashboard">Dashboard</Link>
              <div className="menu-anchor account">
                <button aria-label="Account" aria-expanded={panel === "profile"} onClick={() => toggle("profile")}>
                  {(user.username || user.email || "C")[0].toUpperCase()}
                </button>
                {panel === "profile" && <div className="pop-menu">{accountLinks}</div>}
              </div>
            </>
          ) : (
            <Link className="mast-sign" to="/login">Sign in</Link>
          )}
          <button className="menu-toggle" aria-label="Navigation menu" aria-expanded={panel === "mobile"} onClick={() => toggle("mobile")}>
            {panel === "mobile" ? <LuX /> : <LuMenu />}
          </button>
        </div>
        {panel === "mobile" && (
          <div className="pop-menu mobile-pop">
            <NavLink to="/">Home</NavLink>
            <NavLink to="/explore">Explore all</NavLink>
            {tools.map(({path, name, icon}) => <NavLink key={path} to={path}>{createElement(icon)}{name}</NavLink>)}
            {sections.slice(0, 8).map(({ to, label, icon }) => (
              <NavLink key={to} to={to}>{createElement(icon)}{label}</NavLink>
            ))}
            <NavLink to="/about">About</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            {user ? accountLinks : <><Link to="/login">Sign in</Link><Link to="/signup">Create account</Link></>}
          </div>
        )}
      </div>
    </nav>
  );
}
