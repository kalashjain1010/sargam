import { NavLink, useLocation } from "react-router-dom";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FLAT_LINKS, GROUPS, linkFor } from "../nav.ts";
import { useTheme } from "../theme.ts";
import { Icon } from "./Icon.tsx";

const BAR = ["/", "/path", "/tune", "/gym", "/train"].map(linkFor);
const DOCK = ["/", "/path", "/tune", "/train"].map(linkFor);

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}>
      <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
    </button>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const location = useLocation();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenu(false);
  }, [location.pathname]);

  useEffect(() => {
    const path = location.pathname;
    if (path.startsWith("/day/")) return;
    const link = FLAT_LINKS.find((item) => path === item.to || path.startsWith(`${item.to}/`));
    document.title = link ? `${link.label} · Sargam` : "Sargam · learn why guitar shapes work";
  }, [location.pathname]);

  useEffect(() => {
    document.body.classList.toggle("menu-open", menu);
    if (menu) closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenu(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.classList.remove("menu-open");
    };
  }, [menu]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="top">
        <NavLink to="/" className="logo" end aria-label="Sargam home">
          <span className="logo-mark" aria-hidden="true">
            <i />
          </span>
          Sargam
        </NavLink>
        <nav className="nav top-nav" aria-label="Main">
          {BAR.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === "/"} className={({ isActive }) => (isActive ? "active" : "")}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="top-actions">
          <button
            type="button"
            className="browse-btn"
            aria-expanded={menu}
            aria-controls="site-menu"
            onClick={() => setMenu((on) => !on)}
          >
            <Icon name="grid" size={16} />
            Browse
          </button>
          <ThemeToggle />
        </div>
      </header>
      <div className={`drawer ${menu ? "open" : ""}`} id="site-menu" aria-hidden={!menu} inert={!menu || undefined}>
        <button type="button" className="drawer-scrim" aria-label="Close menu" tabIndex={-1} onClick={() => setMenu(false)} />
        <div className="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="menu-title">
          <div className="drawer-head">
            <div>
              <p className="eyebrow">Jump anywhere</p>
              <h2 id="menu-title">Everything in Sargam</h2>
            </div>
            <button type="button" className="icon-btn" ref={closeRef} onClick={() => setMenu(false)} aria-label="Close menu">
              <Icon name="close" size={18} />
            </button>
          </div>
          <div className="menu-board">
            {GROUPS.map((group) => (
              <section key={group.id} className="menu-col" aria-labelledby={`menu-${group.id}`}>
                <h3 id={`menu-${group.id}`}>{group.title}</h3>
                <div className="menu-links">
                  {group.links.map((link) => (
                    <NavLink key={link.to} to={link.to} className={({ isActive }) => (isActive ? "active" : "")}>
                      <span className="tile-icon">
                        <Icon name={link.icon} />
                      </span>
                      <strong>{link.label}</strong>
                      <span>{link.blurb}</span>
                    </NavLink>
                  ))}
                </div>
              </section>
            ))}
          </div>
          <div className="theme-row">
            <span>Progress, scores, and settings stay in this browser.</span>
          </div>
        </div>
      </div>
      <main className="page" id="main" tabIndex={-1}>
        {children}
      </main>
      {location.pathname === "/" || location.pathname.startsWith("/day/") ? null : (
        <footer className="foot">
          <strong>Sargam</strong>
          <p>
            Twelve letters. Twelve frets until the letter comes back. A scale is a walking recipe. A chord is three letters stacked. A song is a loop
            that can rest on one home. Count frets. Do not guess.
          </p>
        </footer>
      )}
      <nav className="dock" aria-label="Quick">
        <div className="dock-board">
          <div className="dock-slots">
            {DOCK.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === "/"} className={({ isActive }) => (isActive ? "active" : "")}>
                <Icon name={link.icon} size={22} />
                {link.label}
              </NavLink>
            ))}
            <button type="button" className={menu ? "on" : ""} aria-expanded={menu} aria-controls="site-menu" onClick={() => setMenu((on) => !on)}>
              <Icon name="grid" size={22} />
              More
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}

export function Words({ items }: { items: { term: string; def: string }[] }) {
  return (
    <dl className="words">
      {items.map((item) => (
        <div key={item.term}>
          <dt>{item.term}</dt>
          <dd>{item.def}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Explain({ idea, example }: { idea: string; example: string }) {
  return (
    <div className="explain">
      <p>{idea}</p>
      <p className="example">
        <strong>Example. </strong>
        {example}
      </p>
    </div>
  );
}
