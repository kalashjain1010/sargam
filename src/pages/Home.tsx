import { Link } from "react-router-dom";
import type { CSSProperties } from "react";
import { DAY_COUNT, DAYS } from "../theory.ts";
import { useProgress } from "../progress.tsx";
import { GROUPS } from "../nav.ts";
import { Icon } from "../components/Icon.tsx";
import { DayStrip } from "../components/DayStrip.tsx";

export function HomePage() {
  const { passed, gym, ear, lastDay, streak, activeToday } = useProgress();
  const firstOpen = DAYS.find((day) => !passed.includes(day.id)) ?? null;
  const resume = lastDay !== null && !passed.includes(lastDay) ? DAYS.find((day) => day.id === lastDay) ?? firstOpen : firstOpen;
  const done = passed.length;
  const pct = Math.round((done / DAY_COUNT) * 100);
  const started = done > 0 || lastDay !== null;
  const units = [...new Set(DAYS.map((day) => day.unit))];

  return (
    <div className="home-v2">
      <section className="hero">
        <div>
          <p className="eyebrow">A 30-day guitar course · free · no account</p>
          <h1>
            You can already play songs. <em>Learn why the shapes work.</em>
          </h1>
          <p className="lede">
            Think of the neck as a ruler: each fret is one step, and the letters C D E F G A B never move. A song picks one letter as home, a scale is
            which steps you may walk, and a chord is three letters sounded together. Hindi film songs and English pop sit side by side because they
            reuse the same loops.
          </p>
          <div className="hero-actions">
            {resume ? (
              <Link className="btn lg" to={`/day/${resume.id}`}>
                {started ? `Continue · Day ${resume.id}` : "Start Day 1"}
                <Icon name="right" size={18} />
              </Link>
            ) : (
              <Link className="btn lg" to="/gym">
                Keep the neck warm
                <Icon name="right" size={18} />
              </Link>
            )}
            <Link className="btn secondary lg" to="/tune">
              <Icon name="gauge" size={18} />
              Tune your guitar
            </Link>
          </div>
          <ul className="hero-facts">
            <li>
              <b>30</b> short lessons
            </li>
            <li>
              <b>59</b> song loops
            </li>
            <li>Tuner, ear and fretboard gyms, AI coach</li>
          </ul>
        </div>

        <aside className="progress-card" aria-label="Your progress">
          <div className="progress-top">
            <div className="ring" style={{ "--pct": pct } as CSSProperties} role="img" aria-label={`${pct}% of the course done`}>
              <span>{pct}%</span>
            </div>
            <div className="progress-stats">
              <strong>
                {done} of {DAY_COUNT} days
              </strong>
              <span>
                {gym.hits + ear.hits > 0 ? `${gym.hits} gym hits · ${ear.hits} ear hits` : "Gym and ear scores show up here"}
              </span>
              <span className="streak">
                <Icon name="flame" size={16} />
                {streak > 0 ? `${streak}-day streak${activeToday ? "" : " · practice today to keep it"}` : "Start a streak today"}
              </span>
            </div>
          </div>
          <DayStrip passed={passed} current={resume?.id ?? null} />
          {resume ? (
            <Link className="next-up" to={`/day/${resume.id}`}>
              <small>{started ? "Pick up where you left off" : "Your first lesson"}</small>
              <strong>
                Day {resume.id} · {resume.title}
              </strong>
              <span>{resume.promise}</span>
              <span className="go">
                {resume.minutes} min <Icon name="right" size={16} />
              </span>
            </Link>
          ) : (
            <div className="next-up">
              <small>Path complete</small>
              <strong>Make the neck automatic</strong>
              <span>The gym and the ear room are the rest of your life on the instrument.</span>
            </div>
          )}
        </aside>
      </section>

      {done === DAY_COUNT ? (
        <aside className="certificate">
          <p className="eyebrow">Path complete</p>
          <h2>You can find home, name a gap in frets, hear a four-chord loop, and slide a shape to any letter.</h2>
          <p>A new song starts with the note that feels finished. Then three melody notes. Then a capo if the shapes are hard. Keep the gym and the ear room warm.</p>
        </aside>
      ) : null}

      <div className="section-head">
        <h2>The 30-day path</h2>
        <p>
          Skip around freely. <Link to="/path">See every lesson</Link>
        </p>
      </div>
      <div className="course-map">
        {units.map((unit) => {
          const days = DAYS.filter((day) => day.unit === unit);
          const clear = days.filter((day) => passed.includes(day.id)).length;
          return (
            <section key={unit} className="unit-card" aria-label={`${unit} unit`}>
              <header>
                <h3>{unit}</h3>
                <span>
                  {clear}/{days.length}
                </span>
              </header>
              <ol className="unit-days">
                {days.map((day) => {
                  const isClear = passed.includes(day.id);
                  const isNow = resume?.id === day.id;
                  return (
                    <li key={day.id}>
                      <Link
                        to={`/day/${day.id}`}
                        className={isNow ? "now" : isClear ? "clear" : ""}
                        title={`Day ${day.id} · ${day.title}`}
                        aria-label={`Day ${day.id}: ${day.title}${isClear ? ", done" : ""}${isNow ? ", up next" : ""}`}
                      >
                        {day.id}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>

      <div className="section-head">
        <h2>Tools for every day</h2>
        <p>Open from day one. No lesson required.</p>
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
