import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CameraCheck } from "../components/CameraCheck.tsx";
import { Keyboard } from "../components/Keyboard.tsx";
import { ListenCheck } from "../components/ListenCheck.tsx";
import { DAY_COUNT, lessonById, LESSONS } from "../course.ts";
import { playHear } from "../hear.ts";
import { useProgress } from "../progress.tsx";
import { higherKeyFinding, keyFinding } from "../teacher.ts";
import { chordName, noteName, songById } from "../theory.ts";
import { askTutor, loadTutorSettings, studentSnap } from "../tutor.ts";
import { playPianoWalk, unlock } from "../audio.ts";

type Beat =
  | { kind: "review" }
  | { kind: "listen" }
  | { kind: "name" }
  | { kind: "guitar"; at: number }
  | { kind: "ask" }
  | { kind: "casio" }
  | { kind: "song" }
  | { kind: "check" };

function beatsFor(stepCount: number, review: boolean): Beat[] {
  const beats: Beat[] = [];
  if (review) beats.push({ kind: "review" });
  beats.push({ kind: "listen" }, { kind: "name" });
  for (let at = 0; at < stepCount; at += 1) beats.push({ kind: "guitar", at });
  beats.push({ kind: "ask" }, { kind: "casio" }, { kind: "song" }, { kind: "check" });
  return beats;
}

export function TodayPage({ dayId }: { dayId?: number }) {
  const progress = useProgress();
  const current = LESSONS.find((item) => !progress.passed.includes(item.id)) ?? LESSONS[LESSONS.length - 1];
  const [pinned] = useState(() => dayId ?? current?.id ?? 1);
  const lesson = lessonById(dayId ?? pinned) ?? LESSONS[0];
  const review = Boolean(lesson && lesson.id > 1 && progress.misses.length);
  const beats = useMemo(() => beatsFor(lesson?.guitar.steps.length ?? 0, review), [lesson?.guitar.steps.length, review]);
  const [beatAt, setBeatAt] = useState(0);
  const [heard, setHeard] = useState(false);
  const [finding, setFinding] = useState("");
  const [casioAt, setCasioAt] = useState(0);
  const [prevMidi, setPrevMidi] = useState<number | null>(null);
  const [wrongPc, setWrongPc] = useState<number | null>(null);
  const [coach, setCoach] = useState("");
  const song = lesson ? songById(lesson.songId) : undefined;
  const beat = beats[Math.min(beatAt, beats.length - 1)];

  useEffect(() => {
    if (!lesson) return;
    document.title = `Day ${lesson.id}: ${lesson.title} · Sargam`;
    progress.visitDay(lesson.id);
    setBeatAt(0);
    setCasioAt(0);
    setPrevMidi(null);
    setWrongPc(null);
    setFinding("");
    setCoach("");
  }, [lesson?.id]);

  useEffect(() => {
    setHeard(false);
  }, [beatAt, lesson?.id]);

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

  if (!lesson || !beat) return <p>That day is not on the path.</p>;

  const reviewNotes = progress.misses.slice(0, 3);
  const casioDone = casioAt >= lesson.casio.targets.length;
  const target = lesson.casio.targets[casioAt];
  const climb = /next|higher|octave|\bup\b|heights/i.test(`${lesson.casio.title} ${lesson.casio.steps.join(" ")}`);
  const repeat = climb && casioAt > 0 && lesson.casio.targets[casioAt] === lesson.casio.targets[casioAt - 1];

  function next() {
    setFinding("");
    setBeatAt((index) => Math.min(index + 1, beats.length - 1));
  }

  function back() {
    setFinding("");
    setBeatAt((index) => Math.max(0, index - 1));
  }

  async function ask() {
    const reply = await askTutor({
      message: `Explain day ${lesson.id} in simpler words. The idea is: ${lesson.idea}`,
      history: [],
      snap,
      settings: loadTutorSettings(),
    });
    setCoach(reply.say);
  }

  return (
    <article className="today">
      <p className="eyebrow">
        Day {lesson.id} of {DAY_COUNT} · {beatAt + 1} of {beats.length}
      </p>
      <h1>{lesson.title}</h1>

      {beat.kind === "review" ? (
        <section className="today-card">
          <p className="today-kicker">Before today</p>
          <p className="today-say">You missed {reviewNotes.map((pc) => noteName(pc)).join(", ")}. Hear the first one, then play that letter.</p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              const pc = reviewNotes[0] ?? 0;
              playHear({ kind: "note", midi: 48 + pc });
              setHeard(true);
            }}
          >
            Hear {noteName(reviewNotes[0] ?? 0)}
          </button>
          <button type="button" className="btn" disabled={!heard} onClick={next}>
            Start today
          </button>
        </section>
      ) : null}

      {beat.kind === "listen" ? (
        <section className="today-card">
          <p className="today-kicker">Listen first</p>
          <p className="today-say">Do not play yet. Press Listen, and notice what changes.</p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              playHear(lesson.guitar.hear);
              setHeard(true);
            }}
          >
            {heard ? "Listen again" : "Listen"}
          </button>
          {heard ? <p className="today-heard">{lesson.example}</p> : null}
          <button type="button" className="btn" disabled={!heard} onClick={next}>
            I heard it
          </button>
        </section>
      ) : null}

      {beat.kind === "name" ? (
        <section className="today-card">
          <p className="today-kicker">What that was</p>
          <p className="today-say">{lesson.example}</p>
          <p>{lesson.idea}</p>
          <button type="button" className="btn" onClick={next}>
            Now I will play it
          </button>
        </section>
      ) : null}

      {beat.kind === "guitar" ? (
        <section className="today-card">
          <p className="today-kicker">
            Your turn · guitar · {beat.at + 1} of {lesson.guitar.steps.length}
          </p>
          <p className="today-say">{lesson.guitar.steps[beat.at]}</p>
          {/^tune/i.test(lesson.guitar.steps[beat.at] ?? "") ? (
            <>
              <p>Pluck each open string. If one is off, open Tune, fix it, then come back to Day {lesson.id}.</p>
              <Link className="btn secondary" to="/tune">
                Open the tuner
              </Link>
              <button type="button" className="btn" onClick={next}>
                The guitar is in tune
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn secondary" onClick={() => playHear(lesson.guitar.hear)}>
                Hear the model
              </button>
              <button type="button" className="btn" onClick={next}>
                I played it
              </button>
            </>
          )}
          {beat.at === lesson.guitar.steps.length - 1 ? (
            <details className="today-optional">
              <summary>Let the teacher listen</summary>
              <ListenCheck
                notes={lesson.guitar.chord ?? lesson.guitar.notes}
                strum={lesson.guitar.strum && (lesson.guitar.chord ?? lesson.guitar.notes).length === 0}
                onFinding={(line) => setFinding(line)}
                onMiss={progress.miss}
              />
              <CameraCheck onFinding={(line) => setFinding(line)} />
            </details>
          ) : null}
        </section>
      ) : null}

      {beat.kind === "ask" ? (
        <section className="today-card">
          <p className="today-kicker">One question</p>
          <Question
            prompt={lesson.guitar.ask}
            choices={lesson.guitar.choices}
            answer={lesson.guitar.answer}
            why={lesson.guitar.why}
            onRight={() => setFinding("Yes. " + lesson.guitar.why)}
            onWrong={(choice) => {
              setFinding(`You picked ${choice}. ${lesson.guitar.why}`);
              progress.miss(lesson.guitar.notes[0] ?? 0);
            }}
          />
          <ContinueWhenRight finding={finding} onNext={next} />
        </section>
      ) : null}

      {beat.kind === "casio" ? (
        <section className="today-card">
          <p className="today-kicker">Your turn · Casio</p>
          {casioDone ? (
            <p className="today-say">That line is done.</p>
          ) : (
            <>
              <p className="today-say">
                {repeat
                  ? `Press ${noteName(target ?? 0)} again, the next one to the right. Same letter, higher.`
                  : casioAt > 0 && lesson.casio.targets[casioAt] === lesson.casio.targets[casioAt - 1]
                    ? `Press ${noteName(target ?? 0)} again.`
                    : `Press ${noteName(target ?? 0)}.`}
              </p>
              <p>{lesson.casio.steps[Math.min(casioAt, lesson.casio.steps.length - 1)]}</p>
            </>
          )}
          <button
            type="button"
            className="btn secondary"
            onClick={() => {
              unlock();
              playPianoWalk(casioMidis(lesson.casio.targets, climb));
            }}
          >
            Hear the keys
          </button>
          <Keyboard
            highlight={target === undefined ? [] : [target]}
            wrongPc={wrongPc}
            onPlay={(pc, midi) => {
              if (target === undefined) return;
              const result = repeat ? higherKeyFinding(pc, target, midi, prevMidi) : keyFinding(pc, target);
              setFinding(`${result.line} ${result.fix}`);
              if (!result.ok) {
                setWrongPc(pc);
                if (pc !== target) progress.miss(target);
                return;
              }
              setWrongPc(null);
              setPrevMidi(midi);
              setCasioAt((count) => count + 1);
              progress.clearMiss(pc);
            }}
          />
          <button type="button" className="btn" disabled={!casioDone} onClick={next}>
            Casio done
          </button>
        </section>
      ) : null}

      {beat.kind === "song" ? (
        <section className="today-card">
          <p className="today-kicker">Play along</p>
          {song ? (
            <>
              <p className="today-say">
                {lesson.unit === "Notes"
                  ? `${song.title}. Only listen today. You do not need these chords yet.`
                  : `${song.title}. Listen, then play these chords in order.`}
              </p>
              <p className="today-chords">{song.chords.map((chord) => chordName(song.guitarPc, chord.semi, chord.q)).join("   ")}</p>
              <button type="button" className="btn" onClick={() => playHear({ kind: "loop", songId: song.id })}>
                Hear the loop
              </button>
              {lesson.unit === "Notes" ? null : <Link to={`/songs/${song.id}`}>Chord shapes for this song</Link>}
            </>
          ) : (
            <p className="today-say">No song on this day. Go on to the check.</p>
          )}
          <button type="button" className="btn" onClick={next}>
            {lesson.unit === "Notes" ? "I listened" : "I tried the loop"}
          </button>
        </section>
      ) : null}

      {beat.kind === "check" ? (
        <section className="today-card">
          <p className="today-kicker">Check</p>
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
            onRight={() => {
              progress.pass(lesson.id);
              setFinding("That is right. " + lesson.check.why);
            }}
            onWrong={(choice) => setFinding(`You picked ${choice}. ${lesson.check.why}`)}
          />
          {progress.passed.includes(lesson.id) ? (
            lesson.id < DAY_COUNT ? (
              <Link className="btn" to={`/day/${lesson.id + 1}`}>
                Next day
              </Link>
            ) : (
              <Link className="btn" to="/path">
                Back to the path
              </Link>
            )
          ) : (
            <p className="tiny muted">Pick the answer. A wrong pick tells you why.</p>
          )}
        </section>
      ) : null}

      {finding && beat.kind !== "ask" && beat.kind !== "check" ? (
        <p className="finding" role="status">
          {finding}
        </p>
      ) : null}

      <div className="today-foot">
        {beatAt > 0 ? (
          <button type="button" className="btn ghost" onClick={back}>
            Back
          </button>
        ) : null}
        <button type="button" className="btn ghost" onClick={() => void ask()}>
          Explain this
        </button>
      </div>
      {coach ? <p>{coach}</p> : null}
    </article>
  );
}

function casioMidis(targets: number[], climb: boolean): number[] {
  let lift = 0;
  return targets.map((pc, index) => {
    if (climb && index > 0 && pc === targets[index - 1]) lift += 12;
    return 60 + pc + lift;
  });
}

function ContinueWhenRight({ finding, onNext }: { finding: string; onNext: () => void }) {
  if (!finding.startsWith("Yes.")) return null;
  return (
    <button type="button" className="btn" onClick={onNext}>
      Continue
    </button>
  );
}

function Question({
  prompt,
  choices,
  answer,
  why,
  onRight,
  onWrong,
}: {
  prompt: string;
  choices: string[];
  answer: number;
  why: string;
  onRight: () => void;
  onWrong: (choice: string) => void;
}) {
  const [choice, setChoice] = useState<number | null>(null);
  return (
    <div>
      <p className="today-say">{prompt}</p>
      <div className="choices">
        {choices.map((label, index) => (
          <button
            key={label}
            type="button"
            className={`choice ${choice === null ? "" : index === answer ? "right" : index === choice ? "wrong" : ""}`}
            onClick={() => {
              if (choice === answer) return;
              setChoice(index);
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
