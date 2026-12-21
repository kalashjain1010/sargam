import { DAY_COUNT, DAYS } from "../theory.ts";

export function DayStrip({ passed, current }: { passed: number[]; current: number | null }) {
  const label = `${passed.length} of ${DAY_COUNT} days done${current ? `, day ${current} current` : ""}`;
  return (
    <div className="day-strip" role="img" aria-label={label}>
      {DAYS.map((day) => (
        <span key={day.id} className={day.id === current ? "now" : passed.includes(day.id) ? "clear" : ""} />
      ))}
    </div>
  );
}
