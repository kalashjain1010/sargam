import { Link, useParams } from "react-router-dom";
import { useEffect } from "react";
import { DAY_COUNT, DAYS } from "../theory.ts";
import { useProgress } from "../progress.tsx";
import { DayBody } from "../lessons.tsx";
import { DayStrip } from "../components/DayStrip.tsx";
import { Icon } from "../components/Icon.tsx";

export function DayPage() {
  const params = useParams();
  const id = Number(params.id);
  const meta = DAYS.find((day) => day.id === id);
  const { passed, pass, unpass, visitDay } = useProgress();

  useEffect(() => {
    document.title = meta ? `Day ${meta.id}: ${meta.title} · Sargam` : "Sargam";
    if (meta) visitDay(meta.id);
  }, [meta, visitDay]);

  if (!meta) {
    return (
      <div className="lesson">
        <h1>That day is not on the path.</h1>
        <Link to="/path">Back to the path</Link>
      </div>
    );
  }

  const prev = DAYS.find((day) => day.id === id - 1) ?? null;
  const next = DAYS.find((day) => day.id === id + 1) ?? null;
  const clear = passed.includes(id);
  const unitDays = DAYS.filter((day) => day.unit === meta.unit);
  const toggle = () => (clear ? unpass(id) : pass(id));

  return (
    <article className="lesson-shell">
      <header className="lesson-head">
        <p className="eyebrow">
          {meta.unit} · {meta.kicker}
        </p>
        <h1>{meta.title}</h1>
        <p className="lede">{meta.promise}</p>
        <div className="lesson-meta">
          <span className="badge">
            Day {id} of {DAY_COUNT}
          </span>
          <span className="badge">{meta.minutes} min</span>
          {clear ? (
            <span className="badge done">
              <Icon name="done" size={14} /> Done
            </span>
          ) : null}
        </div>
        <DayStrip passed={passed} current={id} />
      </header>

      <div className="lesson-grid">
        <div className="lesson-body">
          <DayBody id={id} />
          <div className="mark-done">
            <p>{clear ? "This day is marked done on this browser." : "Finished reading and playing along? Pass the check above, or mark it yourself."}</p>
            <button type="button" className={`btn ${clear ? "is-done" : ""}`} onClick={toggle} aria-pressed={clear}>
              <Icon name="done" size={18} />
              {clear ? "Done" : "Mark day done"}
            </button>
          </div>
          <nav className="lesson-pager" aria-label="Lesson">
            {prev ? (
              <Link className="pager-link prev" to={`/day/${prev.id}`}>
                <small>
                  <Icon name="left" size={14} /> Day {prev.id}
                </small>
                <strong>{prev.title}</strong>
              </Link>
            ) : null}
            {next ? (
              <Link className="pager-link next" to={`/day/${next.id}`}>
                <small>
                  Day {next.id} <Icon name="right" size={14} />
                </small>
                <strong>{next.title}</strong>
              </Link>
            ) : (
              <Link className="pager-link next" to="/path">
                <small>
                  Finished <Icon name="right" size={14} />
                </small>
                <strong>Back to the full path</strong>
              </Link>
            )}
          </nav>
        </div>

        <aside className="lesson-aside" aria-label="Course progress">
          <div className="aside-card">
            <h2>Your progress</h2>
            <p className="tiny muted">
              {passed.length} of {DAY_COUNT} days done
            </p>
            <button type="button" className={`btn ${clear ? "is-done" : "secondary"}`} onClick={toggle} aria-pressed={clear}>
              <Icon name="done" size={18} />
              {clear ? "Done" : "Mark day done"}
            </button>
          </div>
          <div className="aside-card">
            <h2>{meta.unit}</h2>
            <ol className="aside-days">
              {unitDays.map((day) => (
                <li key={day.id}>
                  <Link to={`/day/${day.id}`} aria-current={day.id === id ? "page" : undefined}>
                    <b>{day.id}</b>
                    <span>{day.title}</span>
                    {passed.includes(day.id) ? <Icon name="done" size={16} /> : <span />}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </article>
  );
}
