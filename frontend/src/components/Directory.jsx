import { Link } from "react-router-dom";
import { LuArrowRight, LuArrowUpRight } from "react-icons/lu";
import { sections } from "../sections";
import { LabLinks } from "../lab/Lab";

export default function Directory() {
  return (
    <section className="directory wrap" id="discover">
      <div className="section-head">
        <h2>Explore by subject</h2>
        <Link to="/explore">All sections <LuArrowRight /></Link>
      </div>
      <div className="portals">
        {sections.slice(0, 4).map(({ to, label, description, image }) => (
          <Link className="portal" to={to} key={to}>
            <img src={`/space/${image}.webp`} alt="" loading="lazy" />
            <div>
              <h3>{label}</h3>
              <p>{description}</p>
            </div>
            <LuArrowUpRight size={21} />
          </Link>
        ))}
      </div>
      <h2 className="tools-heading">Interactive tools</h2>
      <LabLinks />
    </section>
  );
}
