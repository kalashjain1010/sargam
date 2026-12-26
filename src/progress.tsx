import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { dayKey, streakFrom } from "./streak.ts";

export type GymId = "hunt" | "flash" | "jump" | "strings" | "blitz";
export type EarId = "interval" | "scale" | "quality" | "loop" | "degree";

type GymSave = Record<GymId, number> & { hits: number };
type EarSave = Record<EarId, number> & { hits: number };

type Save = {
  passed: number[];
  stamps: string[];
  saPc: number;
  gym: GymSave;
  ear: EarSave;
  drills: Record<string, number>;
  lastDay: number | null;
  activity: string[];
  misses: number[];
};

const KEY = "sargam-course-v2";
const ACTIVITY_CAP = 400;

const blankGym = (): GymSave => ({ hunt: 0, flash: 0, jump: 0, strings: 0, blitz: 0, hits: 0 });
const blankEar = (): EarSave => ({ interval: 0, scale: 0, quality: 0, loop: 0, degree: 0, hits: 0 });
const blank = (): Save => ({
  passed: [],
  stamps: [],
  saPc: 9,
  gym: blankGym(),
  ear: blankEar(),
  drills: {},
  lastDay: null,
  activity: [],
  misses: [],
});

function load(): Save {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const parsed = JSON.parse(raw) as Partial<Save> & { gym?: Partial<GymSave>; ear?: Partial<EarSave> };
    return {
      passed: Array.isArray(parsed.passed) ? parsed.passed.filter((n) => typeof n === "number") : [],
      stamps: Array.isArray(parsed.stamps) ? parsed.stamps.filter((s) => typeof s === "string") : [],
      saPc: typeof parsed.saPc === "number" ? parsed.saPc : 9,
      gym: { ...blankGym(), ...(parsed.gym ?? {}) },
      ear: { ...blankEar(), ...(parsed.ear ?? {}) },
      drills:
        parsed.drills && typeof parsed.drills === "object"
          ? Object.fromEntries(
              Object.entries(parsed.drills).filter((entry): entry is [string, number] => typeof entry[1] === "number"),
            )
          : {},
      lastDay: typeof parsed.lastDay === "number" ? parsed.lastDay : null,
      misses: Array.isArray(parsed.misses) ? parsed.misses.filter((n) => typeof n === "number" && n >= 0 && n < 12) : [],
      activity: Array.isArray(parsed.activity)
        ? parsed.activity.filter((s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s))
        : [],
    };
  } catch {
    return blank();
  }
}

function active(save: Save): Save {
  const today = dayKey();
  if (save.activity.includes(today)) return save;
  return { ...save, activity: [...save.activity, today].slice(-ACTIVITY_CAP) };
}

type ProgressApi = {
  passed: number[];
  stamps: string[];
  saPc: number;
  gym: GymSave;
  ear: EarSave;
  drills: Record<string, number>;
  lastDay: number | null;
  misses: number[];
  streak: number;
  activeToday: boolean;
  pass: (day: number) => void;
  unpass: (day: number) => void;
  visitDay: (day: number) => void;
  stamp: (id: string) => void;
  setSa: (pc: number) => void;
  reset: () => void;
  recordGym: (id: GymId, score: number, hits?: number) => void;
  recordEar: (id: EarId, score: number, hits?: number) => void;
  recordDrill: (id: string, percent: number) => void;
  markActive: () => void;
  miss: (pc: number) => void;
  clearMiss: (pc: number) => void;
};

const ProgressContext = createContext<ProgressApi | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [save, setSave] = useState<Save>(load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(save));
  }, [save]);

  const api = useMemo<ProgressApi>(() => {
    return {
      passed: save.passed,
      stamps: save.stamps,
      saPc: save.saPc,
      gym: save.gym,
      ear: save.ear,
      drills: save.drills,
      lastDay: save.lastDay,
      misses: save.misses,
      streak: streakFrom(save.activity),
      activeToday: save.activity.includes(dayKey()),
      pass: (day) =>
        setSave((current) =>
          current.passed.includes(day)
            ? current
            : active({ ...current, passed: [...current.passed, day].sort((a, b) => a - b) }),
        ),
      unpass: (day) => setSave((current) => ({ ...current, passed: current.passed.filter((n) => n !== day) })),
      visitDay: (day) => setSave((current) => (current.lastDay === day ? current : { ...current, lastDay: day })),
      stamp: (id) =>
        setSave((current) => (current.stamps.includes(id) ? current : active({ ...current, stamps: [...current.stamps, id] }))),
      setSa: (pc) => setSave((current) => ({ ...current, saPc: pc })),
      reset: () => setSave(blank()),
      recordGym: (id, score, hits = 0) =>
        setSave((current) =>
          active({
            ...current,
            gym: {
              ...current.gym,
              [id]: Math.max(current.gym[id], score),
              hits: current.gym.hits + hits,
            },
          }),
        ),
      recordEar: (id, score, hits = 0) =>
        setSave((current) =>
          active({
            ...current,
            ear: {
              ...current.ear,
              [id]: Math.max(current.ear[id], score),
              hits: current.ear.hits + hits,
            },
          }),
        ),
      recordDrill: (id, percent) =>
        setSave((current) =>
          active({
            ...current,
            drills: { ...current.drills, [id]: Math.max(current.drills[id] ?? 0, percent) },
          }),
        ),
      markActive: () => setSave((current) => active(current)),
      miss: (pc) =>
        setSave((current) => {
          const note = ((pc % 12) + 12) % 12;
          if (current.misses.includes(note)) return current;
          return active({ ...current, misses: [...current.misses, note].slice(-8) });
        }),
      clearMiss: (pc) =>
        setSave((current) => ({ ...current, misses: current.misses.filter((note) => note !== ((pc % 12) + 12) % 12) })),
    };
  }, [save]);

  return <ProgressContext.Provider value={api}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressApi {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress needs ProgressProvider");
  return ctx;
}
