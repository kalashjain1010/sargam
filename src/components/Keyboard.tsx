import { playPiano, unlock } from "../audio.ts";
import { noteName } from "../theory.ts";

const WHITE = [0, 2, 4, 5, 7, 9, 11];
const BLACK: { pc: number; after: number }[] = [
  { pc: 1, after: 0 },
  { pc: 3, after: 1 },
  { pc: 6, after: 3 },
  { pc: 8, after: 4 },
  { pc: 10, after: 5 },
];

type Props = {
  highlight?: number[];
  activePc?: number | null;
  wrongPc?: number | null;
  onPlay?: (pc: number, midi: number) => void;
};

export function Keyboard({ highlight = [], activePc = null, wrongPc = null, onPlay }: Props) {
  function press(pc: number, midi: number) {
    unlock();
    playPiano(midi);
    onPlay?.(pc, midi);
  }

  return (
    <div className="keys-wrap">
      {[0, 1].map((octave) => (
        <div key={octave} className="keys" aria-label={`Octave ${octave + 1}`}>
          {WHITE.map((pc) => {
            const midi = 48 + octave * 12 + pc;
            return (
              <button
                key={`${octave}-${pc}`}
                type="button"
                className={keyClass("white-key", pc, highlight, activePc, wrongPc)}
                onClick={() => press(pc, midi)}
              >
                <span>{noteName(pc)}</span>
              </button>
            );
          })}
          {BLACK.map((key) => {
            const midi = 48 + octave * 12 + key.pc;
            return (
              <button
                key={`${octave}-b-${key.pc}`}
                type="button"
                className={keyClass("black-key", key.pc, highlight, activePc, wrongPc)}
                style={{ left: `calc(${((key.after + 1) * 100) / 7}% - 14px)` }}
                onClick={() => press(key.pc, midi)}
              >
                {noteName(key.pc)}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function keyClass(base: string, pc: number, highlight: number[], activePc: number | null, wrongPc: number | null): string {
  return [
    base,
    highlight.includes(pc) ? "lit" : "",
    activePc === pc ? "on" : "",
    wrongPc === pc ? "bad" : "",
  ].join(" ");
}
