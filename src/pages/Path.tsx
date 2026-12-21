import { Link } from "react-router-dom";
import { DAY_COUNT, DAYS } from "../theory.ts";
import { useProgress } from "../progress.tsx";
import { Icon } from "../components/Icon.tsx";

export function PathPage() {
  const { passed, reset, lastDay, streak } = useProgress();
  const units = [...new Set(DAYS.map((day) => day.unit))];
  const firstOpen = DAYS.find((day) => !passed.includes(day.id))?.id ?? null;
  const current = lastDay !== null && !passed.includes(lastDay) ? lastDay : firstOpen;
  const pct = Math.round((passed.length / DAY_COUNT) * 100);

  return (
    <div className="home wide">
      <div className="path-hero">
        <div>
          <p className="eyebrow">The path</p>
          <h1>One idea a day. Stay as long as you want.</h1>
          <p className="lede">
            Each day is one idea, then a short check. Skip around: nothing is locked behind a pass, and marks are only a reminder for this browser.
            Songs, gym, ear, chords, videos, and practice are open from day one.
          </p>
        </div>
        <div className="path-summary">
          <strong>
            {passed.length} / {DAY_COUNT} days
          </strong>
          <span
            className="progress"
            role="progressbar"
            aria-label="Course progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
          >
            <b style={{ width: `${pct}%` }} />
          </span>
          <span className="badge hot">
            <Icon name="flame" size={14} /> {streak}-day streak
          </span>
          {current ? (
            <Link className="btn" to={`/day/${current}`}>
              {passed.length || lastDay !== null ? `Continue Day ${current}` : "Start Day 1"}
              <Icon name="right" size={16} />
            </Link>
          ) : null}
        </div>
      </div>
      {units.map((unit) => (
        <section key={unit} className="unit-block" aria-labelledby={`unit-${unit}`}>
          <p className="eyebrow" id={`unit-${unit}`}>
            {unit} · {DAYS.filter((day) => day.unit === unit && passed.includes(day.id)).length} of{" "}
            {DAYS.filter((day) => day.unit === unit).length} done
          </p>
          <ol className="path-rows">
            {DAYS.filter((day) => day.unit === unit).map((day) => {
              const clear = passed.includes(day.id);
              const now = day.id === current;
              return (
                <li key={day.id}>
                  <Link to={`/day/${day.id}`} className={`path-card lift ${clear ? "is-clear" : ""} ${now ? "is-now" : ""}`}>
                    <span className="num" aria-hidden="true">
                      {clear ? <Icon name="done" size={20} /> : day.id}
                    </span>
                    <strong>
                      <span className="sr-only">Day {day.id}: </span>
                      {day.title}
                    </strong>
                    <em>
                      {day.minutes} min · {day.kicker}
                      {clear ? " · done" : now ? " · up next" : ""}
                    </em>
                    <p>{day.promise}</p>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
      <button
        type="button"
        className="btn ghost"
        onClick={() => {
          if (window.confirm("Clear every finished day, score, and streak on this browser?")) reset();
        }}
      >
        Reset progress on this browser
      </button>
    </div>
  );
}
