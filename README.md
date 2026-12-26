# Sargam

A 60-day guitar and Casio teacher for people who can already play some chords but do not yet know how songs are built. Each day is about 35 minutes: review, one idea, guitar, Casio, a song loop, and a check.

**Live:** [sargam-theta.vercel.app](https://sargam-theta.vercel.app)

The app is all client-side. There is no account and no backend, and your progress is saved in your browser.

## What's inside

- **Today**: a guided 35-minute lesson. The teacher plays the model, you play, and a wrong note or wrong key is named. Mic, camera, and an AI key are optional.
- **60-day path**: notes, chords, how a song is built, Bollywood and Hollywood loops, and both Indian and Western names for the same ideas.
- **Tuner**: a microphone tuner with 15 tunings (standard, half/whole step down, drop, open, DADGAD, all fourths) and A = 440 / 432.
- **Fretboard gym**: timed drills for finding letters on the neck (hunt, flash cards, jumps, strings, 60-second blitz).
- **Ear room**: name intervals, scales, chord qualities, loops, and scale degrees by ear.
- **Mic coach**: play one string or a short phrase and get told which letter you played and how far off it was.
- **Song lab**: 59 song "beds" (chord loops, not copied melodies) you can move to any key, with a guide to checking each one against the record.
- **Scales and tests**: 15 scales as playable boxes, a scale builder, and quizzes that ask you to find the scale in a real song.
- **Chords**: find a chord by its bass note, then decide whether it is bright or sad. Includes an open-chord dictionary and barre shapes.
- **AI trainer**: chat with a coach that knows your progress. It works with no key using the built-in offline coach (or Chrome’s on-device model where available). Add a free Gemini or Groq key for open-ended answers; the key stays in your browser.
- **Videos**: 11 hand-picked YouTube lessons, loaded only when you tap them.

## Tech

- React 19, TypeScript 6, Vite 8, React Router 7
- Web Audio API for playback, using recorded acoustic guitar samples in `public/guitar` with a CDN fallback
- An autocorrelation pitch detector (`src/pitch.ts`) on `getUserMedia` for the tuner and mic coach
- Routes are lazy-loaded, so each page ships as its own chunk
- Linted with [oxlint](https://oxc.rs); deployed on Vercel (`vercel.json` rewrites client routes to `index.html`)

## Run locally

Requires Node 22.12+. Vite 8 needs 20.19+, and `npm test` uses Node's built-in TypeScript stripping, which needs 22.6+.

```bash
npm install
npm run dev
```

Open http://localhost:5173. The microphone features need `localhost` or HTTPS.

## Scripts

| Command           | What it does                                               |
| ----------------- | ---------------------------------------------------------- |
| `npm run dev`     | Start the Vite dev server                                   |
| `npm run build`   | Type-check (`tsc -b`) and build to `dist/`                  |
| `npm run preview` | Serve the production build locally                          |
| `npm test`        | Run the pitch, theory, and tuning unit tests                |
| `npm run lint`    | Run oxlint                                                  |

## Project layout

```
src/
  pages/        one component per route (Path, Day, Tune, Gym, Ear, Songs, ...)
  components/   Fretboard, Quiz, ScaleLab, PitchCoach, shared widgets
  lessons*.tsx  day 1-30 lesson bodies
  theory.ts     notes, intervals, chords, days, songs
  pitch.ts      pitch detection
  audio.ts      sample loading and playback
  tutor.ts      AI trainer providers and offline fallback
  progress.tsx  localStorage-backed progress
```
