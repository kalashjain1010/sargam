import { Link, useParams } from "react-router-dom";
import { lessonById } from "../course.ts";
import { TodayPage } from "./Today.tsx";

export function DayPage() {
  const id = Number(useParams().id);
  if (!lessonById(id)) {
    return (
      <div className="lesson">
        <h1>That day is not on the path.</h1>
        <Link to="/path">Back to the path</Link>
      </div>
    );
  }
  return <TodayPage dayId={id} />;
}
