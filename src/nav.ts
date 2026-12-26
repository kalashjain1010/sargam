import type { IconName } from "./components/Icon.tsx";

export type NavLinkItem = { to: string; label: string; blurb: string; icon: IconName };

export const GROUPS: { id: string; title: string; hint: string; links: NavLinkItem[] }[] = [
  {
    id: "learn",
    title: "Learn",
    hint: "The course",
    links: [
      { to: "/", label: "Today", blurb: "The 35-minute lesson", icon: "book" },
      { to: "/path", label: "Path", blurb: "60 days, one idea at a time", icon: "book" },
      { to: "/watch", label: "Videos", blurb: "Watch, then tap the neck", icon: "video" },
      { to: "/train", label: "Train", blurb: "Ask the AI coach", icon: "spark" },
    ],
  },
  {
    id: "hear",
    title: "Practice",
    hint: "Your guitar and your ears",
    links: [
      { to: "/tune", label: "Tune", blurb: "Standard and other tunings", icon: "gauge" },
      { to: "/gym", label: "Gym", blurb: "Find letters on the neck", icon: "target" },
      { to: "/ear", label: "Ear", blurb: "Name the gap you hear", icon: "ear" },
      { to: "/coach", label: "Mic", blurb: "Play one string, get a check", icon: "mic" },
      { to: "/practice", label: "Practice", blurb: "Metronome, boxes, drills", icon: "metronome" },
      { to: "/tests", label: "Tests", blurb: "Find the scale in a real song", icon: "check" },
    ],
  },
  {
    id: "play",
    title: "Play",
    hint: "Songs and shapes",
    links: [
      { to: "/chords", label: "Chords", blurb: "Bass first, then bright or sad", icon: "frets" },
      { to: "/songs", label: "Songs", blurb: "Real titles, movable loops", icon: "note" },
      { to: "/ragas", label: "Scales", blurb: "Boxes, drills, make your own", icon: "stairs" },
    ],
  },
];

export const FLAT_LINKS = GROUPS.flatMap((group) => group.links);

export function linkFor(to: string): NavLinkItem {
  const link = FLAT_LINKS.find((item) => item.to === to);
  if (!link) throw new Error(`No nav link for ${to}`);
  return link;
}
