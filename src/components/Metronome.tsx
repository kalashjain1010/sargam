import { useEffect, useRef, useState } from "react";
import { click, getCtx, unlock } from "../audio.ts";
import { useProgress } from "../progress.tsx";

const METERS = [2, 3, 4, 6];
const MIN_BPM = 40;
const MAX_BPM = 220;
const LOOKAHEAD_S = 0.12;
const TICK_MS = 25;
const STREAK_AFTER_S = 60;

const clampBpm = (bpm: number) => Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(bpm)));

function clock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function Metronome() {
  const { markActive } = useProgress();
  const [bpm, setBpm] = useState(80);
  const [beats, setBeats] = useState(4);
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(-1);
  const [elapsed, setElapsed] = useState(0);
  const taps = useRef<number[]>([]);
  const live = useRef({ bpm, beats, markActive });
  useEffect(() => {
    live.current = { bpm, beats, markActive };
  });

  useEffect(() => {
    if (!running) return;
    const context = getCtx();
    let next = context.currentTime + 0.06;
    let count = 0;
    const started = performance.now();
    let credited = false;
    const timers: number[] = [];

    const schedule = window.setInterval(() => {
      while (next < context.currentTime + LOOKAHEAD_S) {
        const { bpm: tempo, beats: meter } = live.current;
        const position = count % meter;
        click(next, position === 0);
        const delay = Math.max(0, (next - context.currentTime) * 1000);
        timers.push(window.setTimeout(() => setBeat(position), delay));
        next += 60 / tempo;
        count += 1;
      }
      if (timers.length > 64) timers.splice(0, timers.length - 64);
    }, TICK_MS);

    const tick = window.setInterval(() => {
      const seconds = (performance.now() - started) / 1000;
      setElapsed(seconds);
      if (!credited && seconds >= STREAK_AFTER_S) {
        credited = true;
        live.current.markActive();
      }
    }, 250);

    return () => {
      window.clearInterval(schedule);
      window.clearInterval(tick);
      timers.forEach((id) => window.clearTimeout(id));
      setBeat(-1);
    };
  }, [running]);

  function toggle() {
    unlock();
    if (!running) setElapsed(0);
    setRunning((on) => !on);
  }

  function tap() {
    const now = performance.now();
    const recent = [...taps.current.filter((t) => now - t < 2500), now].slice(-6);
    taps.current = recent;
    if (recent.length < 2) return;
    const gaps = recent.slice(1).map((t, i) => t - recent[i]);
    const average = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
    setBpm(clampBpm(60000 / average));
  }

  return (
    <section className="metro" aria-labelledby="metro-title">
      <div>
        <p className="eyebrow">Metronome and timer</p>
        <h2 id="metro-title" className="sr-only">
          Metronome
        </h2>
        <div className="metro-readout">
          <output className="metro-bpm" aria-live="off" htmlFor="metro-bpm">
            {bpm}
          </output>
          <span>BPM</span>
        </div>
        <div className="metro-beats" aria-hidden="true">
          {Array.from({ length: beats }, (_, index) => (
            <i key={index} className={`${index === 0 ? "accent" : ""} ${index === beat ? "on" : ""}`} />
          ))}
        </div>
      </div>
      <div className="metro-controls">
        <div className="metro-row">
          <button type="button" className="btn ghost metro-step" onClick={() => setBpm((value) => clampBpm(value - 1))} aria-label="Slower by 1 BPM">
            −
          </button>
          <label htmlFor="metro-bpm" className="sr-only">
            Tempo in beats per minute
          </label>
          <input
            id="metro-bpm"
            type="range"
            min={MIN_BPM}
            max={MAX_BPM}
            value={bpm}
            onChange={(event) => setBpm(clampBpm(Number(event.target.value)))}
          />
          <button type="button" className="btn ghost metro-step" onClick={() => setBpm((value) => clampBpm(value + 1))} aria-label="Faster by 1 BPM">
            +
          </button>
        </div>
        <div className="metro-row chips" role="group" aria-label="Beats per bar">
          {METERS.map((meter) => (
            <button key={meter} type="button" className={`chip ${beats === meter ? "on" : ""}`} aria-pressed={beats === meter} onClick={() => setBeats(meter)}>
              {meter === 6 ? "6/8" : `${meter}/4`}
            </button>
          ))}
        </div>
        <div className="metro-row">
          <button type="button" className="btn" onClick={toggle} aria-pressed={running}>
            {running ? "Stop" : "Start"}
          </button>
          <button type="button" className="btn ghost" onClick={tap}>
            Tap tempo
          </button>
          <span className="metro-timer" aria-label="Practice time">
            {running || elapsed > 0 ? `Practiced ${clock(elapsed)}` : "A minute of practice counts toward your streak"}
          </span>
        </div>
      </div>
    </section>
  );
}
