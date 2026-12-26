import { playChord, playClicks, playInterval, playMidi, playPiano, playPianoWalk, playProgression, playWalk, unlock } from "./audio.ts";
import type { Hear } from "./course.ts";
import { nearestMidi, qualityIntervals, songById } from "./theory.ts";

export function playHear(hear: Hear): void {
  unlock();
  if (hear.kind === "note") {
    if (hear.piano) playPiano(hear.midi);
    else playMidi(hear.midi);
    return;
  }
  if (hear.kind === "pair") {
    playMidi(hear.a, 0.9, 0, 0.18);
    playMidi(hear.b, 0.9, 0.7, 0.18);
    return;
  }
  if (hear.kind === "interval") {
    playInterval(hear.root, hear.semi);
    return;
  }
  if (hear.kind === "walk") {
    if (hear.piano) playPianoWalk(hear.midis);
    else playWalk(hear.midis);
    return;
  }
  if (hear.kind === "chord") {
    playChord(hear.rootMidi, hear.intervals);
    return;
  }
  if (hear.kind === "clicks") {
    playClicks(hear.count, hear.bpm, hear.accent);
    return;
  }
  const song = songById(hear.songId);
  if (!song) return;
  playProgression(
    nearestMidi(song.guitarPc, 52),
    song.chords.map((chord) => ({ semi: chord.semi, intervals: qualityIntervals(chord.q) })),
  );
}
