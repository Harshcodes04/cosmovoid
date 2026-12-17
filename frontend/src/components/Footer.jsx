import { Link } from "react-router-dom";
import { LuArrowUp, LuArrowUpRight } from "react-icons/lu";
import Brand from "./Brand";
import { useAuth } from "../context/useAuth";
import { sections } from "../sections";

export default function Footer() {
  const { user } = useAuth();
  return (
    <footer className="site-foot">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <Brand />
            <p>An independent guide to the night sky and the missions leaving Earth.</p>
          </div>
          <div>
            <Link to="/explore" className="kicker">Explore</Link>
            {sections.slice(0, 4).map(s => <Link key={s.to} to={s.to}>{s.label}</Link>)}
          </div>
          <div>
            <span className="kicker">Missions</span>
            {sections.slice(4, 7).map(s => <Link key={s.to} to={s.to}>{s.label}</Link>)}
          </div>
          <div>
            <span className="kicker">Personal</span>
            {user ? <Link to="/dashboard">Dashboard</Link> : <><Link to="/login">Sign in</Link><Link to="/signup">Create account</Link></>}
            <Link to="/journal">Journal</Link>
            {user && <Link to="/journal/new">New entry</Link>}
          </div>
          <div>
            <span className="kicker">Cosmovoid</span>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/terms">Terms & privacy</Link>
            <a href="https://github.com/Harshcodes04/cosmovoid" target="_blank" rel="noreferrer">GitHub <LuArrowUpRight /></a>
          </div>
        </div>
        <div className="foot-base">
          © {new Date().getFullYear()} Cosmovoid
          <button onClick={() => window.scrollTo({ top: 0 })}>Back to top <LuArrowUp /></button>
        </div>
      </div>
    </footer>
  );
}
