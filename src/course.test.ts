import { courseProblems, DAY_COUNT, LESSONS, lessonById } from "./course.ts";
import { songById } from "./theory.ts";
import { cameraFinding, higherKeyFinding, keyFinding, noteFinding, strumFinding } from "./teacher.ts";
import { diagnosePitch } from "./coach.ts";

function assert(cond: boolean, message: string) {
  if (!cond) throw new Error(message);
}

const problems = courseProblems();
assert(problems.length === 0, problems.join("; "));
assert(DAY_COUNT === 60, "60 days");
assert(lessonById(1)?.title === "High and low", "day 1");
assert(lessonById(60)?.unit === "Independence", "day 60");

for (const lesson of LESSONS) {
  assert(Boolean(songById(lesson.songId)), `day ${lesson.id} song ${lesson.songId}`);
  assert(lesson.minutes === 35, `day ${lesson.id} minutes`);
  assert(lesson.check.choices[lesson.check.answer] !== undefined, `day ${lesson.id} check`);
}

const wrong = noteFinding({
  freq: 349.23,
  rms: 0.2,
  clarity: 0.9,
  chordish: false,
  targetPc: 4,
  listening: true,
});
assert(!wrong.ok && wrong.line.includes("F") && wrong.line.includes("E"), `wrong note line: ${wrong.line}`);

const quiet = noteFinding({
  freq: null,
  rms: 0,
  clarity: 0,
  chordish: false,
  targetPc: 4,
  listening: true,
});
assert(quiet.unclear, "unclear when silent");

const sharp = diagnosePitch({ freq: 452, rms: 0.2, saPc: 9, targetPc: 9, listening: true, clarity: 0.9 });
assert(sharp.kind === "sharp", `expected sharp, got ${sharp.kind}`);

const flat = diagnosePitch({ freq: 428, rms: 0.2, saPc: 9, targetPc: 9, listening: true, clarity: 0.9 });
assert(flat.kind === "flat", `expected flat, got ${flat.kind}`);

const key = keyFinding(5, 4);
assert(!key.ok && key.line.includes("F") && key.line.includes("E"), key.line);

const sameHeight = higherKeyFinding(0, 0, 48, 48);
assert(!sameHeight.ok && sameHeight.fix.includes("higher"), sameHeight.line);
const octaveUp = higherKeyFinding(0, 0, 60, 48);
assert(octaveUp.ok, octaveUp.line);

const strum = strumFinding([0, 800, 1600, 2400], 75);
assert(strum.ok, strum.line);

const dark = cameraFinding({ bright: 4, motion: 20 });
assert(dark.unclear && dark.line.includes("dark"), dark.line);

console.log("course and teacher checks passed", { days: DAY_COUNT });
