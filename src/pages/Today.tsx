import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CameraCheck } from "../components/CameraCheck.tsx";
import { Keyboard } from "../components/Keyboard.tsx";
import { ListenCheck } from "../components/ListenCheck.tsx";
import { Fretboard } from "../components/Fretboard.tsx";
import { DAY_COUNT, lessonById, LESSONS } from "../course.ts";
import { playHear } from "../hear.ts";
import { useProgress } from "../progress.tsx";
import { keyFinding } from "../teacher.ts";
import { noteName, qualityIntervals, songById } from "../theory.ts";
import { askTutor, loadTutorSettings, studentSnap } from "../tutor.ts";
import { playPianoWalk, unlock } from "../audio.ts";

const STEPS = ["Review", "Idea", "Guitar", "Casio", "Song", "Check"] as const;

export function TodayPage({ dayId }: { dayId?: number }) {
  const progress = useProgress();
  const current = LESSONS.find((item) => !progress.passed.includes(item.id)) ?? LESSONS[LESSONS.length - 1];
  const [pinned] = useState(() => dayId ?? current?.id ?? 1);
  const lesson = lessonById(dayId ?? pinned) ?? LESSONS[0];
  const [step, setStep] = useState(0);
  const [finding, setFinding] = useState("Play the model. Then play it yourself.");
  const [guitarOk, setGuitarOk] = useState(false);
  const [casioAt, setCasioAt] = useState(0);
  const [wrongPc, setWrongPc] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [coach, setCoach] = useState("");
  const song = lesson ? songById(lesson.songId) : undefined;

  useEffect(() => {
    if (!lesson) return;
    document.title = `Day ${lesson.id}: ${lesson.title} · Sargam`;
    progress.visitDay(lesson.id);
    setStep(0);
    setGuitarOk(false);
    setCasioAt(0);
    setPicked(null);
    setFinding("Play the model. Then play it yourself.");
  }, [lesson?.id]);

  const reviewNotes = progress.misses.slice(0, 4);
  const casioDone = lesson ? casioAt >= lesson.casio.targets.length : false;

  const snap = useMemo(
    () =>
      studentSnap({
        passed: progress.passed,
        saPc: progress.saPc,
        gymHits: progress.gym.hits,
        ear: progress.ear,
        heldHome: progress.stamps.includes("held-sa"),
        finding,
      }),
    [progress, finding],
  );

  if (!lesson) return <p>That day is not on the path.</p>;

  function say(line: string, ok?: boolean) {
    setFinding(line);
    if (ok) setGuitarOk(true);
  }

  async function ask(text: string) {
    const reply = await askTutor({ message: text, history: [], snap, settings: loadTutorSettings() });
    setCoach(reply.say);
  }

  return (
    <article className="today">
      <header className="today-head">
        <p className="eyebrow">
          Day {lesson.id} of {DAY_COUNT} · {lesson.unit} · {lesson.minutes} min
        </p>
        <h1>{lesson.title}</h1>
        <p className="lede">{lesson.promise}</p>
        <ol className="today-steps">
          {STEPS.map((label, index) => (
            <li key={label}>
              <button type="button" className={index === step ? "on" : index < step ? "done" : ""} onClick={() => setStep(index)}>
                {label}
              </button>
            </li>
          ))}
        </ol>
      </header>

      <div className="today-grid">
        <section className="today-main">
          {step === 0 ? (
            <div>
              <h2>Four minutes on the weak spot</h2>
              {reviewNotes.length ? (
                <>
                  <p>These letters were missed. Play each one, then say the name.</p>
                  <p className="pitch-read">{reviewNotes.map((pc) => noteName(pc)).join("  ")}</p>
                  <button type="button" className="btn" onClick={() => reviewNotes.forEach((pc, index) => playHear({ kind: "note", midi: 48 + pc, piano: index % 2 === 1 }))}>
                    Hear the missed notes
                  </button>
                </>
              ) : (
                <p>No misses stored yet. Play the six open strings, low to high, and say each letter.</p>
              )}
              <button type="button" className="btn" onClick={() => setStep(1)}>
                I did the review
              </button>
            </div>
          ) : null}

          {step === 1 ? (
            <div>
              <h2>Hear it, then the idea</h2>
              <button type="button" className="btn" onClick={() => playHear(lesson.guitar.hear)}>
                Play the model
              </button>
              <p>{lesson.idea}</p>
              <p className="example">{lesson.example}</p>
              <button type="button" className="btn" onClick={() => setStep(2)}>
                Now play it
              </button>
            </div>
          ) : null}

          {step === 2 ? (
            <div>
              <h2>{lesson.guitar.title}</h2>
              <ol>
                {lesson.guitar.steps.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ol>
              <button type="button" className="btn secondary" onClick={() => playHear(lesson.guitar.hear)}>
                Hear it again
              </button>
              <Fretboard saPc={0} label="note" frets={12} />
              <ListenCheck
                notes={lesson.guitar.chord ?? lesson.guitar.notes}
                strum={lesson.guitar.strum && (lesson.guitar.chord ?? lesson.guitar.notes).length === 0}
                onFinding={say}
                onMiss={progress.miss}
              />
              <CameraCheck onFinding={(line) => setFinding(line)} />
              <Question
                prompt={lesson.guitar.ask}
                choices={lesson.guitar.choices}
                answer={lesson.guitar.answer}
                why={lesson.guitar.why}
                onRight={() => setGuitarOk(true)}
                onWrong={(choice) => {
                  setFinding(`You picked ${choice}. ${lesson.guitar.why}`);
                  progress.miss(lesson.guitar.notes[0] ?? 0);
                }}
              />
              <button type="button" className="btn" disabled={!guitarOk} onClick={() => setStep(3)}>
                Guitar check passed
              </button>
              <button type="button" className="btn ghost" onClick={() => setStep(3)}>
                I played it, continue
              </button>
            </div>
          ) : null}

          {step === 3 ? (
            <div>
              <h2>{lesson.casio.title}</h2>
              <ol>
                {lesson.casio.steps.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ol>
              <button
                type="button"
                className="btn secondary"
                onClick={() => {
                  unlock();
                  playPianoWalk(lesson.casio.targets.map((pc) => 60 + pc));
                }}
              >
                Hear the Casio line
              </button>
              <p className="tiny muted">
                Next key: {noteName(lesson.casio.targets[casioAt] ?? lesson.casio.targets[0] ?? 0)}
              </p>
              <Keyboard
                highlight={lesson.casio.highlight}
                wrongPc={wrongPc}
                onPlay={(pc) => {
                  const target = lesson.casio.targets[casioAt];
                  if (target === undefined) return;
                  const result = keyFinding(pc, target);
                  setFinding(`${result.line} ${result.fix}`);
                  if (result.ok) {
                    setWrongPc(null);
                    setCasioAt((count) => count + 1);
                    progress.clearMiss(pc);
                  } else {
                    setWrongPc(pc);
                    progress.miss(target);
                  }
                }}
              />
              <button type="button" className="btn" disabled={!casioDone} onClick={() => setStep(4)}>
                Casio line done
              </button>
            </div>
          ) : null}

          {step === 4 ? (
            <div>
              <h2>Song loop</h2>
              {song ? (
                <>
                  <p>
                    <strong>{song.title}</strong> · {song.loopName}
                  </p>
                  <p>{song.summary}</p>
                  <p className="tiny muted">{song.caveat}</p>
                  <button type="button" className="btn" onClick={() => playHear({ kind: "loop", songId: song.id })}>
                    Hear the loop
                  </button>
                  <p>
                    Play the loop on guitar. Numbers:{" "}
                    {song.chords.map((chord) => qualityIntervals(chord.q).join("-")).join(" · ")}
                  </p>
                  <Link to={`/songs/${song.id}`}>Open the song page</Link>
                </>
              ) : (
                <p>This day has no song loop.</p>
              )}
              <button type="button" className="btn" onClick={() => setStep(5)}>
                Go to the check
              </button>
            </div>
          ) : null}

          {step === 5 ? (
            <div>
              <h2>Check</h2>
              {lesson.check.hear ? (
                <button type="button" className="btn secondary" onClick={() => lesson.check.hear && playHear(lesson.check.hear)}>
                  Listen
                </button>
              ) : null}
              <Question
                prompt={lesson.check.prompt}
                choices={lesson.check.choices}
                answer={lesson.check.answer}
                why={lesson.check.why}
                picked={picked}
                onPick={setPicked}
                onRight={() => {
                  progress.pass(lesson.id);
                  setFinding("That check is right. Day marked done.");
                }}
                onWrong={(choice) => setFinding(`You picked ${choice}. ${lesson.check.why}`)}
              />
              {progress.passed.includes(lesson.id) ? (
                <p className="why">Day {lesson.id} is done on this browser.</p>
              ) : (
                <p className="tiny muted">The day marks done after a right answer.</p>
              )}
              {lesson.id < DAY_COUNT ? (
                <Link className="btn" to={`/day/${lesson.id + 1}`}>
                  Next day
                </Link>
              ) : (
                <Link className="btn" to="/path">
                  Back to the path
                </Link>
              )}
            </div>
          ) : null}
        </section>

        <aside className="today-side">
          <h2>Teacher</h2>
          <p className="finding" role="status">
            {finding}
          </p>
          <div className="coach-asks">
            <button type="button" className="btn secondary" onClick={() => void ask("Explain today's idea in simpler words.")}>
              Explain simpler
            </button>
            <button type="button" className="btn secondary" onClick={() => void ask(`I got this correction: ${finding}. What should I practice now?`)}>
              What next
            </button>
          </div>
          {coach ? <p>{coach}</p> : null}
          <p className="tiny muted">The coach uses this correction. It does not invent a key or a mistake the teacher did not find.</p>
          <Link to="/tune">Tune</Link>
          {" · "}
          <Link to="/path">Path</Link>
        </aside>
      </div>
    </article>
  );
}

function Question({
  prompt,
  choices,
  answer,
  why,
  picked,
  onPick,
  onRight,
  onWrong,
}: {
  prompt: string;
  choices: string[];
  answer: number;
  why: string;
  picked?: number | null;
  onPick?: (index: number) => void;
  onRight: () => void;
  onWrong: (choice: string) => void;
}) {
  const [local, setLocal] = useState<number | null>(null);
  const choice = picked ?? local;
  return (
    <div className="widget">
      <h3>{prompt}</h3>
      <div className="choices">
        {choices.map((label, index) => (
          <button
            key={label}
            type="button"
            className={`choice ${choice === null ? "" : index === answer ? "right" : index === choice ? "wrong" : ""}`}
            onClick={() => {
              if (choice === answer) return;
              setLocal(index);
              onPick?.(index);
              if (index === answer) onRight();
              else onWrong(label);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {choice !== null ? <p className="why">{why}</p> : null}
    </div>
  );
}
