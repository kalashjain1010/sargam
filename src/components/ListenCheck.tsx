import { useEffect, useRef, useState } from "react";
import { comparePhrases } from "../coach.ts";
import { noteFinding, strumFinding } from "../teacher.ts";
import { noteName } from "../theory.ts";
import { useMic } from "../useMic.ts";

type Props = {
  notes: number[];
  strum?: boolean;
  bpm?: number;
  onFinding: (line: string, ok: boolean) => void;
  onMiss?: (pc: number) => void;
};

export function ListenCheck({ notes, strum = false, bpm = 72, onFinding, onMiss }: Props) {
  const [on, setOn] = useState(false);
  const [heard, setHeard] = useState<number[]>([]);
  const [onsets, setOnsets] = useState<number[]>([]);
  const { event, pc, freq, rms, clarity, chordish, error } = useMic(on);
  const heardRef = useRef<number[]>([]);
  const step = useRef(0);

  useEffect(() => {
    heardRef.current = heard;
  }, [heard]);

  useEffect(() => {
    step.current = 0;
    setHeard([]);
    setOnsets([]);
  }, [notes, strum]);

  useEffect(() => {
    if (!on || event !== "onset") return;
    if (strum) {
      setOnsets((current) => [...current, performance.now()].slice(-8));
      return;
    }
    if (pc === null || notes.length === 0) return;
    const target = notes[Math.min(step.current, notes.length - 1)] ?? notes[0];
    if (target === undefined) return;
    setHeard((current) => (current.at(-1) === pc ? current : [...current, pc]));
    const finding = noteFinding({ freq, rms, clarity, chordish, targetPc: target, listening: true });
    if (finding.ok) step.current += 1;
    else if (!finding.unclear) onMiss?.(target);
    onFinding(`${finding.line} ${finding.fix}`, finding.ok && step.current >= notes.length);
  }, [event, pc, freq, rms, clarity, chordish, notes, on, strum, onFinding, onMiss]);

  function finishPhrase() {
    if (strum) {
      const finding = strumFinding(onsets, bpm);
      onFinding(`${finding.line} ${finding.fix}`, finding.ok);
      return;
    }
    const home = notes[0] ?? 0;
    const offsets = notes.map((item) => (item - home + 12) % 12);
    const checked = comparePhrases(offsets, heardRef.current, home);
    onFinding(checked.lines.join(" "), checked.ok);
    if (!checked.ok) onMiss?.(home);
  }

  return (
    <div className="listen-check">
      <button type="button" className={`btn ${on ? "secondary" : ""}`} onClick={() => setOn((value) => !value)}>
        {on ? "Stop listening" : "Let the teacher listen"}
      </button>
      {error ? <p className="why">{error}</p> : null}
      {on && !strum ? (
        <p className="tiny muted">Heard: {heard.length ? heard.map((item) => noteName(item)).join(" · ") : "nothing clear yet"}</p>
      ) : null}
      {on ? (
        <button type="button" className="btn ghost" onClick={finishPhrase}>
          Check what I just played
        </button>
      ) : (
        <p className="tiny muted">Mic is optional. Without it, answer the question under the task.</p>
      )}
    </div>
  );
}
