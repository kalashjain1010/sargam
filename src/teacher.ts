import { diagnosePitch } from "./coach.ts";
import { noteName } from "./theory.ts";

export type Finding = {
  ok: boolean;
  unclear: boolean;
  line: string;
  fix: string;
};

export function noteFinding(opts: {
  freq: number | null;
  rms: number;
  clarity: number;
  chordish: boolean;
  targetPc: number;
  listening: boolean;
}): Finding {
  const result = diagnosePitch({
    freq: opts.freq,
    rms: opts.rms,
    saPc: opts.targetPc,
    targetPc: opts.targetPc,
    listening: opts.listening,
    clarity: opts.clarity,
    chordish: opts.chordish,
  });
  if (result.kind === "ok") return { ok: true, unclear: false, line: result.line, fix: "Hold it, then play the next note." };
  if (result.kind === "quiet" || result.kind === "chord" || result.kind === "idle") {
    return { ok: false, unclear: true, line: result.line, fix: "Play one note, nearer the mic, and let it ring." };
  }
  if (result.kind === "sharp" || result.kind === "flat") {
    return { ok: false, unclear: false, line: result.line, fix: "Keep the same fret. Move the finger closer to the metal, then play again." };
  }
  return { ok: false, unclear: false, line: result.line, fix: `Play ${noteName(opts.targetPc)} again.` };
}

export function keyFinding(played: number, target: number): Finding {
  if (played === target) {
    return { ok: true, unclear: false, line: `${noteName(played)} is the right key.`, fix: "Good. Next key." };
  }
  return {
    ok: false,
    unclear: false,
    line: `You played ${noteName(played)}. The target was ${noteName(target)}.`,
    fix: `Find ${noteName(target)} and play that key.`,
  };
}

/** Same letter again only counts when the lesson asked for the higher octave. */
export function higherKeyFinding(played: number, target: number, midi: number, prevMidi: number | null): Finding {
  const base = keyFinding(played, target);
  if (!base.ok || prevMidi === null || midi > prevMidi) return base;
  return {
    ok: false,
    unclear: false,
    line: `That ${noteName(played)} is the same height as the last one.`,
    fix: `Press the next ${noteName(target)} to the right. Same letter, higher.`,
  };
}

export function strumFinding(onsets: number[], bpm: number): Finding {
  if (onsets.length < 4) {
    return { ok: false, unclear: true, line: "I did not hear enough strums to judge the time.", fix: "Strum once on each click, four times." };
  }
  const beat = 60000 / bpm;
  const gaps = onsets.slice(1).map((time, index) => time - (onsets[index] ?? time));
  const off = gaps.filter((gap) => Math.abs(gap - beat) > beat * 0.28);
  if (off.length > gaps.length / 2) {
    return {
      ok: false,
      unclear: false,
      line: "The strums are not landing with the click.",
      fix: "Wait for the click, then strum. Slower is better than early.",
    };
  }
  return { ok: true, unclear: false, line: "The strums are staying with the click.", fix: "Keep that count." };
}

export function cameraFinding(opts: { bright: number; motion: number }): Finding {
  if (opts.bright < 18) {
    return { ok: false, unclear: true, line: "The picture is too dark. I cannot see your hands.", fix: "Add light, or turn the camera off and use the sound." };
  }
  if (opts.motion < 4) {
    return { ok: false, unclear: true, line: "I do not see a moving hand in frame.", fix: "Point the camera at your fretting hand and the neck." };
  }
  return {
    ok: true,
    unclear: true,
    line: "I can see movement. I still cannot tell which fret a finger is on.",
    fix: "Use the sound, or the on-screen shape. The camera will not grade finger placement.",
  };
}
