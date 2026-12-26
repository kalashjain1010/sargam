import { Link } from "react-router-dom";
import { TodayPage } from "./Today.tsx";
import { GROUPS } from "../nav.ts";
import { Icon } from "../components/Icon.tsx";

export function HomePage() {
  return (
    <div className="home wide">
      <TodayPage />
      <div className="section-head">
        <h2>Tools for every day</h2>
        <p>
          The lesson is above. These stay open. <Link to="/path">See the 60-day path</Link>
        </p>
      </div>
      <div className="tool-groups">
        {GROUPS.map((group) => (
          <section key={group.id} className="tool-group" aria-labelledby={`tools-${group.id}`}>
            <h3 id={`tools-${group.id}`}>{group.title}</h3>
            <div className="lab-grid">
              {group.links.map((link) => (
                <Link key={link.to} className="lab-tile" to={link.to}>
                  <span className="tile-icon">
                    <Icon name={link.icon} />
                  </span>
                  <strong>{link.label}</strong>
                  <span>{link.blurb}</span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
