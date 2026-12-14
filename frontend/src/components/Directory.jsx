import { createElement } from "react";
import { Link } from "react-router-dom";
import { LuArrowRight, LuArrowUpRight } from "react-icons/lu";
import { sections } from "../sections";
import { LabLinks } from "../lab/Lab";

export default function Directory({ compact = false }) {
  return (
    <section className="directory wrap" id="discover">
      {compact ? (
        <div className="section-head">
          <h2>Discover</h2>
          <Link to="/explore">View all <LuArrowRight /></Link>
        </div>
      ) : (
        <div className="directory-title">
          <p className="kicker">Observatory index</p>
          <h1>Explore <em>Cosmovoid</em></h1>
        </div>
      )}
      <div className="portals">
        {sections.slice(0, 4).map(({ to, label, description, image, icon }) => (
          <Link className="portal" to={to} key={to}>
            <img src={`/space/${image}.webp`} alt="" loading="lazy" />
            <div>{createElement(icon, { size: 23 })}<LuArrowUpRight size={20} /></div>
            <h3>{label}</h3>
            <p>{description}</p>
          </Link>
        ))}
      </div>
      <LabLinks />
      {!compact && (
        <div className="directory-list">
          {sections.slice(4).map(({ to, label, description, icon }) => (
            <Link to={to} key={to}>
              {createElement(icon)}<h2>{label}</h2><p>{description}</p><LuArrowUpRight />
            </Link>
          ))}
          <div><Link to="/about">About Cosmovoid</Link><Link to="/contact">Contact</Link></div>
        </div>
      )}
    </section>
  );
}
