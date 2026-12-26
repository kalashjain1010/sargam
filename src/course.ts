export type Hear =
  | { kind: "note"; midi: number; piano?: boolean }
  | { kind: "pair"; a: number; b: number }
  | { kind: "interval"; root: number; semi: number }
  | { kind: "walk"; midis: number[]; piano?: boolean }
  | { kind: "chord"; rootMidi: number; intervals: number[] }
  | { kind: "loop"; songId: string }
  | { kind: "clicks"; count: number; bpm: number; accent: number };

export type GuitarTask = {
  title: string;
  steps: string[];
  hear: Hear;
  notes: number[];
  chord?: number[];
  strum?: boolean;
  ask: string;
  choices: string[];
  answer: number;
  why: string;
};

export type CasioTask = {
  title: string;
  steps: string[];
  highlight: number[];
  targets: number[];
};

export type Check = {
  prompt: string;
  choices: string[];
  answer: number;
  why: string;
  hear?: Hear;
};

export type DayLesson = {
  id: number;
  unit: string;
  title: string;
  kicker: string;
  minutes: number;
  promise: string;
  idea: string;
  example: string;
  guitar: GuitarTask;
  casio: CasioTask;
  songId: string;
  check: Check;
};

const BOLLYWOOD = ["tum-hi-ho", "kesariya", "channa", "kal-ho", "agar-tum", "kabira", "sunshine", "ilahi", "iktara", "kun-faya", "gerua", "khairiyat"];
const HOLLYWOOD = ["let-it-be", "perfect", "let-her-go", "wonderwall", "photograph", "someone-like-you", "yellow", "im-yours", "counting-stars", "as-it-was", "riptide", "drivers-license"];

function songFor(day: number): string {
  if (day % 2 === 1) return BOLLYWOOD[Math.floor((day - 1) / 2) % BOLLYWOOD.length] ?? "tum-hi-ho";
  return HOLLYWOOD[Math.floor(day / 2 - 1) % HOLLYWOOD.length] ?? "let-it-be";
}

function day(
  id: number,
  unit: string,
  title: string,
  kicker: string,
  promise: string,
  idea: string,
  example: string,
  guitar: GuitarTask,
  casio: CasioTask,
  check: Check,
): DayLesson {
  return { id, unit, title, kicker, minutes: 35, promise, idea, example, guitar, casio, songId: songFor(id), check };
}

const NOTES = "Notes";
const CHORDS = "Scales and chords";
const SONG = "The song";
const HEAR = "Hear and arrange";
const BOTH = "Both traditions";
const FREE = "Independence";

export const LESSONS: DayLesson[] = [
  day(1, NOTES, "High and low", "Pitch", "Same letter, two heights. Hear it, then play it.",
    "A note is how fast a string or a key vibrates. Faster is higher. The same letter can live in two heights. That jump is an octave.",
    "Open low E, then fret 12 on that string. Both are E. The second one is the same name, one floor up. On the Casio, the next C is the same jump.",
    { title: "Play low E, then the octave", steps: ["Tune first.", "The thickest string is low E. Pluck it with no finger on the neck. That open note is E.", "Stay on that string. Press fret 12, where the two dots are. Pluck again. Same letter, higher."], hear: { kind: "pair", a: 40, b: 52 }, notes: [4, 4], ask: "Fret 12 on the low E string is which letter?", choices: ["D", "E", "F", "A"], answer: 1, why: "Twelve frets is an octave. Open E and fret 12 are both E." },
    { title: "Find two C keys", steps: ["C sits just left of the two black keys.", "Play the lower C, then the next C to the right."], highlight: [0], targets: [0, 0] },
    { prompt: "Open E and fret 12 are both E. What changed?", choices: ["The letter", "The octave", "The tuning", "The string"], answer: 1, why: "The letter stayed. The frequency doubled. That is an octave." }),

  day(2, NOTES, "The 12 notes", "Sharps", "A sharp is the next fret, or the next key.",
    "There are 12 notes before the letter repeats. The gaps are not all the same on a piano: E to F and B to C have no black key between them. On guitar, every fret is one step.",
    "From E, one fret is F. There is no E-sharp key. From F, one fret is F-sharp, the black key.",
    { title: "Walk E, F, F-sharp", steps: ["Pluck the thickest string open. That is E.", "Press fret 1 on that same string. One fret up from E is F, not E-sharp.", "Press fret 2 on that string. That is F-sharp."], hear: { kind: "walk", midis: [40, 41, 42] }, notes: [4, 5, 6], ask: "One fret above E is?", choices: ["E-sharp", "F", "F-sharp", "G"], answer: 1, why: "E to F is already one fret. There is no black key between them." },
    { title: "E, then F, then F-sharp", steps: ["Play E, the white key just right of the two black keys.", "The next white key is F.", "The black key after F is F-sharp."], highlight: [4, 5, 6], targets: [4, 5, 6] },
    { prompt: "How many different notes are there before the letter repeats?", choices: ["7", "8", "12", "13"], answer: 2, why: "Twelve. Seven letters, plus the five sharps or flats." }),

  day(3, NOTES, "Open strings", "Names", "E A D G B E. Say them, then play them.",
    "A guitar in standard tuning has six open strings. From the thickest: E A D G B E. The two E strings are the same letter, two octaves apart.",
    "Pluck each open string and say the letter out loud. The Casio has the same letters, in a straight line.",
    { title: "Play the six open strings", steps: ["Start at the thickest string and pluck each open string toward the thinnest: E, A, D, G, B, E.", "Say each letter while the string rings.", "The thickest string and the thinnest string are both E. The thin one is higher."], hear: { kind: "walk", midis: [40, 45, 50, 55, 59, 64] }, notes: [4, 9, 2, 7, 11, 4], ask: "The open string between A and G is?", choices: ["C", "D", "E", "F"], answer: 1, why: "Low to high: E A D G B E. D sits between A and G." },
    { title: "Play E, A, D, G, B", steps: ["Find each letter on the keyboard.", "Play them in guitar order, low to high, ignoring the octave for now."], highlight: [4, 9, 2, 7, 11], targets: [4, 9, 2, 7, 11] },
    { prompt: "Standard tuning, thickest string to thinnest, is:", choices: ["E A D G B E", "E A D G C E", "D A D G B E", "E B G D A E"], answer: 0, why: "E A D G B E. The odd gap is G to B, a major 3rd, not a 4th." }),

  day(4, NOTES, "Casio landmark", "Keyboard", "C is the white key left of the two black keys.",
    "The keyboard repeats. Two black keys, then three black keys. The white key just left of the pair is C. Every other letter is counted from that landmark.",
    "Find C. The next white key is D. The black key between C and D is C-sharp.",
    { title: "Play C on the guitar", steps: ["C is fret 8 on the low E string.", "Or fret 3 on the A string.", "Play one of them and say C."], hear: { kind: "note", midi: 48 }, notes: [0], ask: "C on the A string is which fret?", choices: ["1", "2", "3", "5"], answer: 2, why: "Open A, fret 1 Bb, fret 2 B, fret 3 C." },
    { title: "Find every C", steps: ["Find the white key left of a pair of black keys.", "Play that C, then the next C up."], highlight: [0], targets: [0, 0] },
    { prompt: "C is the white key:", choices: ["Right of the two black keys", "Left of the two black keys", "Left of the three black keys", "Between any two black keys"], answer: 1, why: "Left of the two black keys. That landmark never moves." }),

  day(5, NOTES, "Low E and A strings", "Neck", "Natural notes on the two thick strings.",
    "On one string, each fret is the next note. The natural notes are the letters with no sharp or flat. Learn them on low E and A first. Most chords and keys start there.",
    "Low E string: open E, fret 1 F, fret 3 G, fret 5 A, fret 7 B, fret 8 C, fret 10 D.",
    { title: "Play E F G A on the low E string", steps: ["Open E.", "Fret 1 F.", "Fret 3 G.", "Fret 5 A."], hear: { kind: "walk", midis: [40, 41, 43, 45] }, notes: [4, 5, 7, 9], ask: "Fret 3 on the low E string is?", choices: ["F", "F-sharp", "G", "A"], answer: 2, why: "E, F, F-sharp, G. Fret 3 is G." },
    { title: "Play E F G A", steps: ["Same four letters, on the keyboard.", "F is the white key right after E."], highlight: [4, 5, 7, 9], targets: [4, 5, 7, 9] },
    { prompt: "Fret 5 on the low E string matches which open string?", choices: ["D", "A", "G", "B"], answer: 1, why: "Fret 5 on low E is A, the same letter as the open A string." }),

  day(6, NOTES, "One note, many places", "Map", "The same letter lives in several places.",
    "A letter is not one fret. C can be fret 8 on low E, fret 3 on A, and a white key on the Casio. Same name, different place, sometimes a different height.",
    "Play C at fret 3 on the A string, then C on the Casio. Same letter.",
    { title: "Play two C notes", steps: ["Fret 3 on the A string is C.", "Fret 8 on the low E string is also C.", "Play both."], hear: { kind: "pair", a: 48, b: 48 }, notes: [0, 0], ask: "Besides fret 3 on the A string, C is also:", choices: ["Fret 1 on low E", "Fret 8 on low E", "Fret 5 on A", "Open D"], answer: 1, why: "Low E fret 8 is C. Count E F F# G G# A A# B C." },
    { title: "Play C, then C again", steps: ["Play any C.", "Play the next C up."], highlight: [0], targets: [0, 0] },
    { prompt: "Two places can play the same letter. They are:", choices: ["Always the same height", "The same name, sometimes a different octave", "Different letters", "Only on the Casio"], answer: 1, why: "Same pitch class. The octave can differ." }),

  day(7, NOTES, "Note test", "Recall", "Name the fret before you look.",
    "Today is recall, not a new idea. Hide the names. Pick a fret on low E or A, say the letter, then check.",
    "Low E fret 5 should come out as A without counting from zero every time. If you still count, count. Speed comes later.",
    { title: "Name, then play", steps: ["Play low E fret 5 and say A.", "Play A string fret 3 and say C.", "Play low E fret 8 and say C."], hear: { kind: "walk", midis: [45, 48, 48] }, notes: [9, 0, 0], ask: "A string, fret 3, is?", choices: ["B", "C", "D", "A"], answer: 1, why: "A, Bb, B, C. Fret 3 is C." },
    { title: "Play A, then C", steps: ["Find A.", "Find C."], highlight: [9, 0], targets: [9, 0] },
    { prompt: "Low E, fret 8, is:", choices: ["B", "C", "D", "G"], answer: 1, why: "Eight frets up from E lands on C." }),

  day(8, NOTES, "Half step and whole step", "Steps", "One fret is a half step. Two frets is a whole step.",
    "A half step is the smallest move on this guitar: one fret. A whole step is two frets. The major scale is built from these two sizes.",
    "E to F is a half step. F to G is a whole step. On the Casio, E to F is the neighboring white key, with no black key between.",
    { title: "Play a half step, then a whole step", steps: ["Open E to fret 1: half step.", "Fret 1 to fret 3: whole step."], hear: { kind: "walk", midis: [40, 41, 43] }, notes: [4, 5, 7], ask: "Two frets is a:", choices: ["Half step", "Whole step", "Octave", "Fifth"], answer: 1, why: "One fret is a half step. Two frets is a whole step." },
    { title: "E to F, then F to G", steps: ["E to F is a half step.", "F to G is a whole step."], highlight: [4, 5, 7], targets: [4, 5, 7] },
    { prompt: "E to F is:", choices: ["A whole step", "A half step", "An octave", "A fifth"], answer: 1, why: "No note sits between E and F. One fret. Half step." }),

  day(9, NOTES, "Count the frets", "Intervals", "3, 4, 5, 7, and 12 are the distances that matter first.",
    "An interval is a distance. Count frets on one string. 3 is a minor 3rd. 4 is a major 3rd. 5 is a 4th. 7 is a 5th. 12 is an octave.",
    "From C: 3 frets is Eb, 4 is E, 5 is F, 7 is G, 12 is C again.",
    { title: "Play C, then the 5th", steps: ["Play C.", "Count 7 frets on the same string.", "That note is G."], hear: { kind: "interval", root: 48, semi: 7 }, notes: [0, 7], ask: "A perfect 5th is how many frets?", choices: ["5", "6", "7", "8"], answer: 2, why: "Seven frets. The name fifth is not the fret count." },
    { title: "Play C, E, G", steps: ["C.", "E is 4 half steps up.", "G is 7 half steps above C."], highlight: [0, 4, 7], targets: [0, 4, 7] },
    { prompt: "A major 3rd is how many frets?", choices: ["3", "4", "5", "7"], answer: 1, why: "Four frets. Three frets is the minor 3rd.", hear: { kind: "interval", root: 60, semi: 4 } }),

  day(10, NOTES, "Hear the distances", "Ear", "Name the gap by ear, then count it.",
    "The ear learns the same numbers as the hand. A 5th sounds open and calm. A major 3rd sounds bright. A minor 3rd sounds darker. An octave sounds like the same letter.",
    "Listen, count the frets in your head, then play the second note.",
    { title: "Hear, then play a 5th", steps: ["Play C.", "Play G, seven frets up.", "Sing the jump before you play it."], hear: { kind: "interval", root: 48, semi: 7 }, notes: [0, 7], ask: "Which jump is the calm open one?", choices: ["3 frets", "4 frets", "7 frets", "1 fret"], answer: 2, why: "Seven frets, the 5th. Power chords live there." },
    { title: "Play C, then G", steps: ["Play C.", "Play G."], highlight: [0, 7], targets: [0, 7] },
    { prompt: "Listen. How many frets is that jump?", choices: ["3", "4", "7", "12"], answer: 2, why: "Seven frets. A perfect 5th.", hear: { kind: "interval", root: 60, semi: 7 } }),

  day(11, CHORDS, "Major scale from C", "Major", "Skip, skip, next: the major walk.",
    "A major scale is a recipe of steps: whole, whole, half, whole, whole, whole, half. From C that is only the white keys.",
    "C D E F G A B C. The half steps are E to F and B to C.",
    { title: "Walk C major on one string", steps: ["Start on C.", "Two frets, two, one, two, two, two, one.", "You should land on C."], hear: { kind: "walk", midis: [48, 50, 52, 53, 55, 57, 59, 60] }, notes: [0, 2, 4, 5, 7, 9, 11, 0], ask: "In C major, the note after E is?", choices: ["F", "F-sharp", "G", "Eb"], answer: 0, why: "E to F is the half step. F, not F-sharp." },
    { title: "Play the C major white keys", steps: ["Start on C.", "Play only white keys up to the next C."], highlight: [0, 2, 4, 5, 7, 9, 11], targets: [0, 2, 4, 5, 7, 9, 11, 0] },
    { prompt: "C major uses:", choices: ["All white keys", "Every black key", "Only C E G", "No F"], answer: 0, why: "C major is the white keys. That is why it is the landmark key." }),

  day(12, CHORDS, "Same walk, new start", "Keys", "G, D, A, and E use the same recipe.",
    "The recipe does not change. The starting letter does. G major needs one sharp, F-sharp, so the half steps still land in the right places.",
    "G A B C D E F# G. If you play F natural, the last step is wrong and the scale sounds off.",
    { title: "Walk G major", steps: ["Start on G, fret 3 of the low E string.", "Use the same fret recipe as yesterday.", "The seventh note is F-sharp, not F."], hear: { kind: "walk", midis: [43, 45, 47, 48, 50, 52, 54, 55] }, notes: [7, 9, 11, 0, 2, 4, 6, 7], ask: "G major needs which sharp?", choices: ["C-sharp", "F-sharp", "G-sharp", "None"], answer: 1, why: "F-sharp. Without it, E to F is a half step too early." },
    { title: "Play G A B C", steps: ["G, A, B, C.", "These four start G major."], highlight: [7, 9, 11, 0], targets: [7, 9, 11, 0] },
    { prompt: "The major-scale recipe is:", choices: ["All whole steps", "Whole, whole, half, whole, whole, whole, half", "All half steps", "Five notes only"], answer: 1, why: "That step pattern is the major scale from any letter." }),

  day(13, CHORDS, "Minor lowers the 3rd", "Minor", "Sad, here, means the 3rd moved down one fret.",
    "Natural minor uses the same letters as its relative major, but the 3rd is one fret lower. That one fret is why a minor chord sounds darker.",
    "C major has E. C minor has Eb. A minor has C, which is 3 frets above A. A major would have C-sharp.",
    { title: "Play A, then C", steps: ["Play A.", "Play C, 3 frets up.", "That is the minor 3rd."], hear: { kind: "interval", root: 45, semi: 3 }, notes: [9, 0], ask: "A minor 3rd above A is?", choices: ["B", "C", "C-sharp", "D"], answer: 1, why: "Three frets above A is C. C-sharp would be the major 3rd." },
    { title: "Play A, C, E", steps: ["A minor is A, C, and E.", "C is the lowered 3rd."], highlight: [9, 0, 4], targets: [9, 0, 4] },
    { prompt: "What makes a minor chord sound minor?", choices: ["The 5th", "The lowered 3rd", "The octave", "The tuning peg"], answer: 1, why: "The 3rd. Major 3rd is 4 frets. Minor 3rd is 3.", hear: { kind: "interval", root: 57, semi: 3 } }),

  day(14, CHORDS, "A chord is three letters", "Chord", "C major is C, E, and G.",
    "A basic chord stacks a root, a 3rd, and a 5th. The guitar shape is one way to grab those letters. The Casio shows them as three keys.",
    "C major: C, E, G. Play them one at a time before you strum.",
    { title: "Build C, one string at a time", steps: ["Hold a C shape.", "Play the bass, then each string alone.", "You should hear C, E, and G, some of them twice."], hear: { kind: "chord", rootMidi: 48, intervals: [0, 4, 7] }, notes: [0, 4, 7], chord: [0, 4, 7], ask: "C major is which three letters?", choices: ["C D E", "C E G", "C F G", "C Eb G"], answer: 1, why: "Root, major 3rd, 5th. C, E, G." },
    { title: "Play C, E, G together as three keys", steps: ["Play C.", "Play E.", "Play G.", "Then play all three."], highlight: [0, 4, 7], targets: [0, 4, 7] },
    { prompt: "The 5th of C major is:", choices: ["E", "F", "G", "A"], answer: 2, why: "Seven frets above C is G." }),

  day(15, CHORDS, "Major or minor", "Quality", "The 3rd decides bright or sad.",
    "Keep the root and the 5th. Move only the 3rd. Four frets is major. Three frets is minor. That is the whole bright-or-sad test.",
    "C E G is major. C Eb G is minor. On guitar, the C shape and a C minor shape differ by that one note.",
    { title: "Play C, then C minor, one note at a time", steps: ["Play C, E, G.", "Play C, Eb, G.", "Hear the middle note drop."], hear: { kind: "chord", rootMidi: 48, intervals: [0, 3, 7] }, notes: [0, 3, 7], chord: [0, 3, 7], ask: "C minor uses which 3rd?", choices: ["D", "Eb", "E", "F"], answer: 1, why: "Minor 3rd above C is Eb, three frets." },
    { title: "Play C, Eb, G", steps: ["C.", "Eb, the black key above D.", "G."], highlight: [0, 3, 7], targets: [0, 3, 7] },
    { prompt: "To turn C major into C minor, change:", choices: ["C to B", "E to Eb", "G to F", "Nothing"], answer: 1, why: "Only the 3rd moves, from E down to Eb." }),

  day(16, CHORDS, "Name the open chords", "Shapes", "The shapes you already play have letter names.",
    "An open chord is a grip. The name is the root letter plus major or minor. G major is G, B, and D. Am is A, C, and E.",
    "Play G, then say G B D. Play Am, then say A C E.",
    { title: "Play G, then name the letters", steps: ["Hold G.", "Play it one string at a time.", "The letters are G, B, and D."], hear: { kind: "chord", rootMidi: 43, intervals: [0, 4, 7] }, notes: [7, 11, 2], chord: [7, 11, 2], ask: "G major is:", choices: ["G B D", "G Bb D", "G C D", "G B E"], answer: 0, why: "G, major 3rd B, 5th D." },
    { title: "Play G, B, D", steps: ["Find G.", "Find B.", "Find D."], highlight: [7, 11, 2], targets: [7, 11, 2] },
    { prompt: "Am is:", choices: ["A C E", "A C-sharp E", "A D E", "A C F"], answer: 0, why: "A, minor 3rd C, 5th E." }),

  day(17, CHORDS, "Which string is which tone", "Voicing", "A shape repeats letters. Each string still has one job.",
    "A C chord often sounds C, E, G, C, E. The root can appear twice. The 3rd is what makes it major. If the 3rd is missing or muted, the chord loses its mood.",
    "On a C shape, the A string fret 3 is C, the D string fret 2 is E, and the G string open is G.",
    { title: "Pick the C shape apart", steps: ["A string fret 3: C.", "D string fret 2: E.", "G string open: G.", "B string fret 1: C.", "High E open: E."], hear: { kind: "walk", midis: [48, 52, 55, 60, 64] }, notes: [0, 4, 7, 0, 4], chord: [0, 4, 7, 0, 4], ask: "On the usual C shape, D string fret 2 is?", choices: ["C", "D", "E", "G"], answer: 2, why: "Open D, fret 1 Eb, fret 2 E. That E is the major 3rd." },
    { title: "Play C, E, G, C, E", steps: ["Match the C-shape letters in order."], highlight: [0, 4, 7], targets: [0, 4, 7, 0, 4] },
    { prompt: "If a C chord loses its E, you lose:", choices: ["The root", "The major 3rd", "The 5th only", "The tuning"], answer: 1, why: "E is the major 3rd of C. Without it, bright-or-sad is unclear." }),

  day(18, CHORDS, "Count, then strum", "Rhythm", "The right hand only makes sense after the count.",
    "Most songs you play sit in 4. Count 1 2 3 4, then strum on each number. Down on the beat is enough today.",
    "Set the click near 70. Strum down on each click. If you rush, the click will tell you.",
    { title: "Four down-strums with the click", steps: ["Start the click.", "Strum down on 1, 2, 3, 4.", "Stay with the click for four bars."], hear: { kind: "clicks", count: 8, bpm: 70, accent: 4 }, notes: [], strum: true, ask: "In 4/4, after beat 4 the next beat is:", choices: ["4 again", "1", "2", "3"], answer: 1, why: "After 4, the count returns to 1." },
    { title: "Tap C on each beat", steps: ["Count 1 2 3 4.", "Play C on each number."], highlight: [0], targets: [0, 0, 0, 0] },
    { prompt: "A bar of 4/4 has:", choices: ["3 beats", "4 beats", "6 beats", "2 beats"], answer: 1, why: "Four beats. Then the bar starts again.", hear: { kind: "clicks", count: 4, bpm: 70, accent: 4 } }),

  day(19, CHORDS, "Two strum feels", "Strum", "A film-song cell and a plain pop eighth.",
    "The chords can stay the same while the right hand changes the song. A plain pop pattern is steady eighths. Many film songs use a down-down-up cell that leans forward.",
    "Count 1 and 2 and. Pop: down on the numbers, up on the ands. Film cell for today: down, down, up.",
    { title: "Play both cells on one chord", steps: ["Hold Am or G.", "Play four steady down-up eighths.", "Then play down, down, up, and repeat."], hear: { kind: "clicks", count: 8, bpm: 76, accent: 4 }, notes: [], strum: true, ask: "A strum cell changes:", choices: ["The chord letters", "The right-hand rhythm", "The key by itself", "The number of strings"], answer: 1, why: "Same chord, different rhythm. The loop can stay." },
    { title: "Play C on the beat", steps: ["Four beats.", "C on each beat."], highlight: [0], targets: [0, 0, 0, 0] },
    { prompt: "Down, down, up is:", choices: ["A new chord", "A rhythm cell", "A scale", "A capo position"], answer: 1, why: "It is a right-hand pattern, not a new harmony." }),

  day(20, CHORDS, "Checkpoint: notes and a loop", "Check", "Name notes, build C and Am, hold four chords in time.",
    "This day checks the first twenty. You should find a letter, build C and Am, and keep a four-chord loop with the count.",
    "C is C E G. Am is A C E. A loop can be C, Am, F, G, one bar each.",
    { title: "Play C, then Am, in time", steps: ["Hold C for four beats.", "Hold Am for four beats.", "If the mic is on, check each chord one string at a time first."], hear: { kind: "chord", rootMidi: 48, intervals: [0, 4, 7] }, notes: [0, 4, 7], chord: [0, 4, 7], strum: true, ask: "Am is:", choices: ["A C E", "A C-sharp E", "A D E", "C E G"], answer: 0, why: "A, C, E." },
    { title: "Play C E G, then A C E", steps: ["C major.", "A minor."], highlight: [0, 4, 7, 9], targets: [0, 4, 7, 9, 0, 4] },
    { prompt: "C major and A minor share which two letters?", choices: ["C and E", "C and G", "A and G", "F and B"], answer: 0, why: "C and E sit in both C E G and A C E." }),

  day(21, SONG, "Home", "Key", "Home is the note a line can rest on.",
    "A song picks one letter as home. Melodies can leave it and come back. Indian names call that home Sa. The letter itself does not change.",
    "If a line feels finished on A, home is A. The other notes are distances from A.",
    { title: "Hold home", steps: ["Play A.", "Let it ring.", "That is home for many minor songs."], hear: { kind: "note", midi: 45 }, notes: [9], ask: "Home is:", choices: ["Always C", "The note a line can rest on", "The highest string", "Always the capo"], answer: 1, why: "Home is chosen by the song. Sa is the same idea." },
    { title: "Play A, leave, return", steps: ["Play A.", "Play C.", "Return to A."], highlight: [9, 0], targets: [9, 0, 9] },
    { prompt: "Sa means:", choices: ["Always the letter C", "The chosen home", "The 5th only", "A strum pattern"], answer: 1, why: "Sa is movable home. It can be any letter." }),

  day(22, SONG, "Capo moves home", "Capo", "Same shapes. New sounding key.",
    "A capo shortens every string. The shapes keep their names in your hands. The sounding key moves up by the capo fret.",
    "Capo 2, G shape, sounds as A. Two frets up from G is A.",
    { title: "Play G, then imagine capo 2", steps: ["Play a G shape with no capo.", "The same shape at capo 2 sounds a whole step higher.", "Say the new key: A."], hear: { kind: "chord", rootMidi: 43, intervals: [0, 4, 7] }, notes: [7], ask: "Capo 2 plus a G shape sounds in:", choices: ["G", "A", "F", "E"], answer: 1, why: "G plus two frets is A." },
    { title: "Play G, then A", steps: ["G is the shape key.", "A is two half steps up."], highlight: [7, 9], targets: [7, 9] },
    { prompt: "A capo changes:", choices: ["The shape names in your hands only", "The sounding pitch of every fretted note", "Only the bass string", "Nothing"], answer: 1, why: "Every string is shortened. The sounding key moves." }),

  day(23, SONG, "Number the chords", "Numerals", "1, 4, 5, and 6 are enough to start.",
    "Once home is chosen, each chord gets a number. In a major key, 1 is home, 4 is five frets up, 5 is seven frets up, 6 is the relative minor.",
    "In C: 1 is C, 4 is F, 5 is G, 6 is Am.",
    { title: "Play C, F, G", steps: ["C is 1.", "F is 4.", "G is 5."], hear: { kind: "walk", midis: [48, 53, 55] }, notes: [0, 5, 7], ask: "In C, chord 5 is:", choices: ["F", "G", "Am", "D"], answer: 1, why: "Seven frets above C is G. Chord 5 is G." },
    { title: "Play C, F, G, A", steps: ["Roots of 1, 4, 5, and 6.", "The 6 chord is Am, rooted on A."], highlight: [0, 5, 7, 9], targets: [0, 5, 7, 9] },
    { prompt: "In C major, Am is chord:", choices: ["4", "5", "6", "2"], answer: 2, why: "A is the sixth degree of C. Am is vi." }),

  day(24, SONG, "The four-chord family", "Loop", "C G Am F is one family. So is G D Em C.",
    "Many pop and film songs reuse the same four numbers. The letters change with the key. The numbers stay.",
    "C G Am F is 1 5 6 4. Let It Be sits in that family. Move home and the same family becomes G D Em C.",
    { title: "Play C, G, Am", steps: ["One bar each if you can.", "Say 1, 5, 6 as you change."], hear: { kind: "loop", songId: "let-it-be" }, notes: [0, 7, 9], ask: "C G Am F, counted from C, is:", choices: ["1 5 6 4", "1 4 5 1", "6 4 1 5", "1 2 3 4"], answer: 0, why: "C=1, G=5, Am=6, F=4." },
    { title: "Play the roots C, G, A, F", steps: ["Roots of C, G, Am, F."], highlight: [0, 7, 9, 5], targets: [0, 7, 9, 5] },
    { prompt: "G D Em C is the same family as:", choices: ["A different set of numbers", "C G Am F, moved to G", "A minor scale only", "A raga"], answer: 1, why: "Same numbers, new home." }),

  day(25, SONG, "Relative major and minor", "Relative", "C and Am share notes. Home decides the mood.",
    "C major and A minor use the same seven letters. If the song rests on C, it feels major. If it rests on A, it feels minor.",
    "Am F C G can be heard as a minor loop. C G Am F can be heard as a major loop. Same chords, different front door.",
    { title: "Play C, then Am", steps: ["Play C and let it rest.", "Play Am and let it rest.", "Same neighborhood, different home."], hear: { kind: "chord", rootMidi: 45, intervals: [0, 3, 7] }, notes: [0, 9], ask: "The relative minor of C is:", choices: ["Cm", "Am", "Em", "Dm"], answer: 1, why: "A minor shares the notes of C major. Home is A." },
    { title: "Play C, then A", steps: ["C, the major home.", "A, the relative minor home."], highlight: [0, 9], targets: [0, 9] },
    { prompt: "C major and A minor:", choices: ["Share no notes", "Share the same seven notes", "Are the same chord", "Need different guitars"], answer: 1, why: "Same notes. The resting chord changes the key." }),

  day(26, SONG, "Why 5 wants 1", "Cadence", "Chord 5 pulls home. Chord 4 settles.",
    "The 5 chord contains the note just below home. That note wants to rise into home. So G wants to go to C. F to C feels like a softer amen.",
    "Play G, then C. Hear the pull. Play F, then C. Hear the settle.",
    { title: "Play G, then C", steps: ["Hold G.", "Change to C.", "Notice the release."], hear: { kind: "chord", rootMidi: 43, intervals: [0, 4, 7] }, notes: [7, 0], ask: "In C, the chord that pulls hardest to C is:", choices: ["F", "G", "Am", "Dm"], answer: 1, why: "G is chord 5. Its B wants to rise to C." },
    { title: "Play G, then C", steps: ["G.", "C."], highlight: [7, 0], targets: [7, 0] },
    { prompt: "V to I means:", choices: ["Chord 5 to chord 1", "Chord 4 to chord 1", "Any two minors", "A capo move"], answer: 0, why: "V is 5. I is 1. That is the usual full stop." }),

  day(27, SONG, "Melody walks, chords hold", "Melody", "The tune moves. The chord stays under it.",
    "A melody is a path of single notes. A chord is a held set of notes under that path. The melody can use notes that are not in the current chord, then land on one that is.",
    "Over C, a melody can pass D and land on E. E belongs to the C chord.",
    { title: "Hold C, then play E", steps: ["Strum or hold C.", "Play E on the B string, fret 5, or high E open... high E is E.", "E belongs to C."], hear: { kind: "note", midi: 64 }, notes: [4], ask: "Over a C chord, which melody note belongs to the chord?", choices: ["D", "E", "F", "A"], answer: 1, why: "C E G. E is in the chord. D and F are neighbors." },
    { title: "Play C, D, E", steps: ["C, a passing D, land on E."], highlight: [0, 2, 4], targets: [0, 2, 4] },
    { prompt: "A melody over a chord:", choices: ["Must use only the three chord tones", "Can pass other notes and land on a chord tone", "Replaces the chord", "Has no home"], answer: 1, why: "Passing notes are normal. The landing tells you the harmony." }),

  day(28, SONG, "Find home by ear", "Method", "The finished note is the first clue.",
    "Hum the last note of a chorus until it feels done. Match that note on one string. That letter is home, until the chords prove otherwise.",
    "If the last note is A, try A minor and A major. The chord that fits the song confirms the quality.",
    { title: "Match a home note", steps: ["Play A.", "Sing it.", "Play it again."], hear: { kind: "note", midi: 57 }, notes: [9], ask: "The first clue to the key is:", choices: ["The song title", "The note that feels finished", "The fastest strum", "The capo brand"], answer: 1, why: "Find the resting note. Then check the chords." },
    { title: "Play the resting note A", steps: ["Play A and hold."], highlight: [9], targets: [9] },
    { prompt: "After you find the resting note, check:", choices: ["Only the tempo", "Whether the home chord is major or minor", "The lyric language", "Nothing else"], answer: 1, why: "Home plus quality. Then the other chords." }),

  day(29, SONG, "Find a chord from the bass", "Bass", "Lowest note, then major or minor.",
    "In most guitar songs the bass note is the root. Name that letter. Then ask whether the chord is major or minor. Letter plus quality is the chord name.",
    "Bass G, bright 3rd: G. Bass A, sad 3rd: Am.",
    { title: "Play the bass, then the chord", steps: ["Play the lowest note of G.", "Then the full G.", "Say G major."], hear: { kind: "note", midi: 43 }, notes: [7], chord: [7, 11, 2], ask: "Bass A, and the chord sounds sad. The chord is:", choices: ["A", "Am", "C", "G"], answer: 1, why: "Root A, minor quality: Am." },
    { title: "Play A, then C", steps: ["Bass A.", "Minor 3rd C."], highlight: [9, 0], targets: [9, 0] },
    { prompt: "The fastest chord check is:", choices: ["Guess from the title", "Bass letter, then major or minor", "Count the lyrics", "Assume G"], answer: 1, why: "Bass, then the 3rd." }),

  day(30, SONG, "A Bollywood loop", "Song", "Play the loop. Name the family.",
    "Today the song is the lesson. Hear the loop, play it, and say whether home is major or minor.",
    "Tum Hi Ho's common guitar loop is Am C G F. Home is minor.",
    { title: "Play Am, then C", steps: ["Hear the song loop.", "Play Am.", "Play C.", "Say: minor home."], hear: { kind: "loop", songId: "tum-hi-ho" }, notes: [9, 0, 4], chord: [9, 0, 4], ask: "Am C G F has which home quality?", choices: ["Major", "Minor", "No home", "Only drums"], answer: 1, why: "The resting chord is Am. Minor home." },
    { title: "Play A, C, E", steps: ["The Am letters."], highlight: [9, 0, 4], targets: [9, 0, 4] },
    { prompt: "i III VII VI is:", choices: ["A major 1 5 6 4", "A minor loop", "A single chord", "A tuning"], answer: 1, why: "Lowercase i means the home chord is minor." }),

  day(31, HEAR, "A Hollywood loop", "Song", "Same method. New song.",
    "The method does not care about the language of the lyric. Find home, number the chords, play the loop.",
    "Let It Be's open loop is C G Am F. Home is major.",
    { title: "Play C, then G", steps: ["Hear the loop.", "Play C.", "Play G.", "Say: major home."], hear: { kind: "loop", songId: "let-it-be" }, notes: [0, 4, 7], chord: [0, 4, 7], ask: "C G Am F has which home quality?", choices: ["Major", "Minor", "No chords", "Only bass"], answer: 0, why: "The resting chord is C major." },
    { title: "Play C, E, G", steps: ["The C letters."], highlight: [0, 4, 7], targets: [0, 4, 7] },
    { prompt: "1 5 6 4 in C is:", choices: ["C G Am F", "Am F C G", "G D Em C only", "C F G C"], answer: 0, why: "C, G, Am, F." }),

  day(32, HEAR, "Five-note scale", "Pentatonic", "Same dots. Two homes.",
    "A pentatonic scale has five notes. A minor pentatonic and C major pentatonic share the same notes. Home decides the name.",
    "A C D E G. Rest on A and it is minor pentatonic. Rest on C and it is major pentatonic.",
    { title: "Play A minor pentatonic, first five", steps: ["A, C, D, E, G.", "One string or the usual box.", "Land back on A."], hear: { kind: "walk", midis: [45, 48, 50, 52, 55] }, notes: [9, 0, 2, 4, 7], ask: "A minor pentatonic starts with:", choices: ["A B C", "A C D", "A C-sharp D", "C D E"], answer: 1, why: "A, C, D. The minor 3rd, then the 4th." },
    { title: "Play A C D E G", steps: ["Five notes.", "No B, no F."], highlight: [9, 0, 2, 4, 7], targets: [9, 0, 2, 4, 7] },
    { prompt: "C major pentatonic and A minor pentatonic:", choices: ["Share notes", "Share no notes", "Are seven-note scales", "Need a capo"], answer: 0, why: "Same five notes. Different home." }),

  day(33, HEAR, "Answer the loop", "Phrase", "Four bars of the scale over the chords.",
    "Once the loop is playing, a short answer is enough. Use scale notes. End on home.",
    "Over Am, play A C D E and land on A.",
    { title: "Play a short answer", steps: ["Start the Am loop if you can.", "Play A, C, D, E.", "End on A."], hear: { kind: "walk", midis: [57, 60, 62, 64, 57] }, notes: [9, 0, 2, 4, 9], ask: "A safe ending note for a phrase in A minor is:", choices: ["B", "A", "F-sharp", "G-sharp"], answer: 1, why: "Home. A." },
    { title: "Play A C D E A", steps: ["The answer, then home."], highlight: [9, 0, 2, 4], targets: [9, 0, 2, 4, 9] },
    { prompt: "A phrase over a loop should usually:", choices: ["Ignore the key", "Use scale notes and be able to land home", "Change key every note", "Avoid the home note forever"], answer: 1, why: "Scale notes, and home is available as a landing." }),

  day(34, HEAR, "6/8 and 4/4", "Meter", "Six eighths can feel like two big beats.",
    "4/4 counts four. 6/8 counts six eighths, often felt as two groups of three. A lilting film feel often lives in that sway.",
    "Count 1 2 3 4 5 6, with accents on 1 and 4.",
    { title: "Sway with the click", steps: ["Hear six clicks, accent on 1 and 4.", "Strum on 1 and 4.", "That is the sway."], hear: { kind: "clicks", count: 6, bpm: 90, accent: 3 }, notes: [], strum: true, ask: "6/8 is often felt as:", choices: ["Two big beats", "Four equal beats", "One beat only", "No pulse"], answer: 0, why: "Two groups of three." },
    { title: "Play C on 1 and 4", steps: ["Two notes.", "Leave the middle counts empty."], highlight: [0], targets: [0, 0] },
    { prompt: "An accent every 3 clicks, over 6 clicks, marks:", choices: ["4/4", "6/8 sway", "No meter", "Only 3/4"], answer: 1, why: "Accents on 1 and 4 of six eighths." }),

  day(35, HEAR, "Three beats", "3/4", "A waltz count is 1 2 3.",
    "3/4 has three beats. The first is the strong one. Some songs and ghazal feels sit in three, not four.",
    "Count 1 2 3. Strum stronger on 1.",
    { title: "Three down-strums", steps: ["Click in 3.", "Strum on each beat.", "Lean on 1."], hear: { kind: "clicks", count: 6, bpm: 80, accent: 3 }, notes: [], strum: true, ask: "3/4 counts:", choices: ["1 2 3", "1 2 3 4", "1 2 3 4 5 6 only", "No count"], answer: 0, why: "Three beats, then 1 again." },
    { title: "Play C three times", steps: ["One C per beat."], highlight: [0], targets: [0, 0, 0] },
    { prompt: "After beat 3 in 3/4, the next beat is:", choices: ["4", "1", "6", "2"], answer: 1, why: "The bar restarts at 1." }),

  day(36, HEAR, "Song form", "Form", "Intro, verse, chorus, bridge.",
    "A song is sections. The verse often tells. The chorus returns. The bridge visits somewhere else, then the chorus comes back.",
    "You do not need the lyric to hear the form. The chorus is usually the part that repeats and lifts.",
    { title: "Play verse energy, then chorus energy", steps: ["Play the loop softly, as a verse.", "Play the same loop louder, as a chorus.", "Same chords can do both jobs."], hear: { kind: "loop", songId: "kesariya" }, notes: [], strum: true, ask: "The chorus is usually:", choices: ["The part that returns and lifts", "Always a new key", "Only the intro", "Silent"], answer: 0, why: "Return and lift. The chords may stay the same." },
    { title: "Play the loop roots softly, then again", steps: ["Same notes.", "The second time is the chorus."], highlight: [0], targets: [0, 0] },
    { prompt: "A bridge usually:", choices: ["Repeats the chorus exactly", "Goes somewhere else, then returns", "Deletes the key", "Is only a tuner"], answer: 1, why: "Contrast, then return." }),

  day(37, HEAR, "Why a chorus lifts", "Lift", "Higher notes, thicker sound, or a new loop.",
    "A chorus lifts when the melody sits higher, the strum gets bigger, more strings ring, or the chords change. One of those is enough.",
    "Play the loop, then play it with a stronger strum and a higher answering note.",
    { title: "Lift the second pass", steps: ["Play the loop once, easy.", "Play it again, louder.", "Add one higher note on top."], hear: { kind: "loop", songId: "perfect" }, notes: [4], strum: true, ask: "A chorus can lift without new chords by:", choices: ["Playing louder or higher", "Changing the guitar brand", "Removing the home note", "Stopping the count"], answer: 0, why: "Energy and register can lift a chorus. New chords are optional." },
    { title: "Play C, then the higher C", steps: ["Low C.", "Next C up."], highlight: [0], targets: [0, 0] },
    { prompt: "Which change can lift a chorus?", choices: ["A higher melody", "A thicker strum", "A new loop", "Any of those"], answer: 3, why: "Any of those, or more than one." }),

  day(38, HEAR, "One visitor chord", "Borrow", "A chord from outside the key still has a job.",
    "Most chords sit in the home scale. A visitor does not. It often points at the next chord, the way a question points at an answer.",
    "In C, D major is not in the key. It pulls toward G. That is why it can appear before G.",
    { title: "Play D, then G", steps: ["D is the visitor in C.", "G is where it points.", "Then C, if you want the full stop."], hear: { kind: "chord", rootMidi: 50, intervals: [0, 4, 7] }, notes: [2, 7], ask: "In C, D major often points at:", choices: ["F", "G", "Am", "C only"], answer: 1, why: "D is the 5 of G. It points at G." },
    { title: "Play D, then G", steps: ["Visitor, then target."], highlight: [2, 7], targets: [2, 7] },
    { prompt: "A chord outside the key is:", choices: ["Always a mistake", "Often a visitor with a job", "Proof there is no key", "A tuning error"], answer: 1, why: "Name it, then ask what it points at." }),

  day(39, HEAR, "Sevenths", "Color", "A triad plus one more note.",
    "Add a 7th and the chord gains a color. Dominant 7 pulls. Major 7 sits. Minor 7 is softer and smoky.",
    "G7 is G B D F. The F is the note that wants to move.",
    { title: "Play G, B, D, F", steps: ["G major is G B D.", "Add F.", "That is G7."], hear: { kind: "chord", rootMidi: 43, intervals: [0, 4, 7, 10] }, notes: [7, 11, 2, 5], chord: [7, 11, 2, 5], ask: "G7 adds which note to G B D?", choices: ["E", "F", "F-sharp", "C"], answer: 1, why: "The flat 7 of G is F." },
    { title: "Play G B D F", steps: ["Four notes.", "F is the added 7th."], highlight: [7, 11, 2, 5], targets: [7, 11, 2, 5] },
    { prompt: "A dominant 7 chord:", choices: ["Sits still", "Wants to resolve", "Has no 3rd", "Is only two notes"], answer: 1, why: "It pulls. G7 wants C." }),

  day(40, HEAR, "Checkpoint: name the loop", "Check", "Key, numbers, then the same loop in a new key.",
    "Take a loop. Name home. Number the chords. Play it. Then move it.",
    "If the loop is C G Am F, home is C, numbers are 1 5 6 4. Capo 2 moves the sound to D.",
    { title: "Play the family, then say the numbers", steps: ["Play C G Am F.", "Say 1 5 6 4.", "Say what capo 2 would do."], hear: { kind: "loop", songId: "let-it-be" }, notes: [0, 7, 9, 5], ask: "Capo 2 on C shapes sounds in:", choices: ["C", "D", "B", "A"], answer: 1, why: "C plus two frets is D." },
    { title: "Play C G A F", steps: ["Roots of the family."], highlight: [0, 7, 9, 5], targets: [0, 7, 9, 5] },
    { prompt: "To move a loop to a new key you can:", choices: ["Only learn new lyrics", "Rename the numbers from the new home, or use a capo", "Ignore home", "Change the meter only"], answer: 1, why: "New home, same numbers. Capo is one way to move the sound." }),

  day(41, BOTH, "Sa Re Ga", "Sargam", "Indian names sit on the same 12 notes.",
    "Sa Re Ga Ma Pa Dha Ni are counts from home. They are not glued to C. If home is A, Sa is A, and Re is the next scale step.",
    "In C major: Sa C, Re D, Ga E, Ma F, Pa G, Dha A, Ni B.",
    { title: "Play Sa and Pa", steps: ["Pick home C.", "Play Sa, which is C.", "Play Pa, which is G."], hear: { kind: "interval", root: 48, semi: 7 }, notes: [0, 7], ask: "If Sa is C, Pa is:", choices: ["F", "G", "A", "E"], answer: 1, why: "Pa is the 5th. From C, G." },
    { title: "Play Sa Re Ga", steps: ["C D E, if Sa is C."], highlight: [0, 2, 4], targets: [0, 2, 4] },
    { prompt: "Sa is:", choices: ["Always C", "The chosen home", "Always the 5th", "A strum"], answer: 1, why: "Movable. Same idea as home." }),

  day(42, BOTH, "Komal and tivra", "Swara", "Komal is flat. Tivra is the raised 4th.",
    "Komal means the note is lowered: Re, Ga, Dha, Ni can be komal. Ma can be tivra, one step higher. These are the same frets as flats and the raised 4th.",
    "Komal Ga is the minor 3rd. Tivra Ma is six frets above Sa.",
    { title: "Play Sa, then tivra Ma", steps: ["Home C.", "Six frets up is F-sharp.", "That is tivra Ma."], hear: { kind: "interval", root: 48, semi: 6 }, notes: [0, 6], ask: "Tivra Ma is how many frets above Sa?", choices: ["5", "6", "7", "4"], answer: 1, why: "Six frets. The raised 4th." },
    { title: "Play C, then F-sharp", steps: ["Sa.", "Tivra Ma."], highlight: [0, 6], targets: [0, 6] },
    { prompt: "Komal Ga is:", choices: ["The major 3rd", "The minor 3rd", "The 5th", "The octave"], answer: 1, why: "Lowered 3rd. Three frets above Sa." }),

  day(43, BOTH, "Color is not a full raga", "Caveat", "A film song can borrow a color. That does not make it a recital.",
    "A raga is a full melodic grammar: ascent, descent, important notes, and phrases. A film song may borrow one color, such as a flat 7th, without being that raga.",
    "Say what you hear: raised 4th, flat 7th, minor home. Do not force a raga name onto a song.",
    { title: "Play a flat 7", steps: ["Home C.", "Play Bb, 10 frets up or the black key.", "That is a flat 7 color."], hear: { kind: "interval", root: 48, semi: 10 }, notes: [0, 10], ask: "A flat 7th in a film song proves:", choices: ["The song is a full raga recital", "Only that the flat 7th is present", "The song has no key", "The capo is wrong"], answer: 1, why: "Name the color. Do not claim the whole raga." },
    { title: "Play C, then Bb", steps: ["Sa.", "Komal Ni."], highlight: [0, 10], targets: [0, 10] },
    { prompt: "Safe language for a film song is:", choices: ["This song is definitely raga X", "This melody uses a raised 4th or a flat 7th", "Film songs have no notes", "Only lyrics matter"], answer: 1, why: "Describe the color you can hear." }),

  day(44, BOTH, "Raised 4th", "Yaman", "F-sharp instead of F, over a major home.",
    "Yaman and Lydian share a tell: the 4th is raised. In C, that is F-sharp, not F. The 3rd stays major.",
    "Play C, E, F-sharp. If the melody leans on F-sharp, you are hearing that color.",
    { title: "Play C, E, F-sharp", steps: ["Major 3rd E.", "Raised 4th F-sharp.", "Do not play F natural in this check."], hear: { kind: "walk", midis: [48, 52, 54] }, notes: [0, 4, 6], ask: "In C, the raised 4th is:", choices: ["F", "F-sharp", "G", "E"], answer: 1, why: "F-sharp. Six frets above C." },
    { title: "Play C E F-sharp", steps: ["The tell."], highlight: [0, 4, 6], targets: [0, 4, 6] },
    { prompt: "Yaman's tell, compared with a plain major scale, is:", choices: ["A minor 3rd", "A raised 4th", "No 5th", "A missing Sa"], answer: 1, why: "Raised 4th. Tivra Ma." }),

  day(45, BOTH, "Dorian tell", "Kafi", "Minor 3rd, and a major 6th.",
    "Natural minor has a flat 6th. Dorian, and Kafi, keep the minor 3rd but raise the 6th. In A, natural minor has F. Dorian has F-sharp.",
    "Play A, C, F-sharp. The C says minor. The F-sharp says this is not plain natural minor.",
    { title: "Play A, C, F-sharp", steps: ["A.", "C, the minor 3rd.", "F-sharp, the major 6th."], hear: { kind: "walk", midis: [45, 48, 54] }, notes: [9, 0, 6], ask: "In A Dorian, the 6th is:", choices: ["F", "F-sharp", "G", "E"], answer: 1, why: "F-sharp. Natural minor would use F." },
    { title: "Play A C F-sharp", steps: ["Minor 3rd, major 6th."], highlight: [9, 0, 6], targets: [9, 0, 6] },
    { prompt: "Dorian differs from natural minor at the:", choices: ["3rd", "6th", "root", "octave only"], answer: 1, why: "Both have a minor 3rd. Dorian raises the 6th." }),

  day(46, BOTH, "Flat 7", "Khamaj", "Major home, lowered 7th.",
    "Mixolydian, and Khamaj, keep a major 3rd and lower the 7th. In C, B becomes Bb.",
    "Play C, E, Bb. Bright 3rd, flat 7.",
    { title: "Play C, E, Bb", steps: ["C.", "E.", "Bb."], hear: { kind: "walk", midis: [48, 52, 58] }, notes: [0, 4, 10], ask: "In C Mixolydian, the 7th is:", choices: ["B", "Bb", "A", "C"], answer: 1, why: "Bb. The flat 7." },
    { title: "Play C E Bb", steps: ["The tell."], highlight: [0, 4, 10], targets: [0, 4, 10] },
    { prompt: "Khamaj / Mixolydian keeps:", choices: ["A minor 3rd", "A major 3rd and a flat 7th", "A raised 4th only", "No 5th"], answer: 1, why: "Major 3rd, flat 7th." }),

  day(47, BOTH, "Bhairavi color", "Bhairavi", "A song can borrow this dark color.",
    "Bhairavi's scale color uses a flat 2nd, minor 3rd, flat 6th, and flat 7th. A film song may touch that color. That is not the same as a full Bhairavi performance.",
    "In C, the flat 2nd is Db. Play C, Db, Eb and hear how close and dark it sits.",
    { title: "Play C, Db, Eb", steps: ["Sa.", "Komal Re.", "Komal Ga."], hear: { kind: "walk", midis: [48, 49, 51] }, notes: [0, 1, 3], ask: "The flat 2nd above C is:", choices: ["D", "Db", "E", "B"], answer: 1, why: "One fret above C is Db, the flat 2nd." },
    { title: "Play C Db Eb", steps: ["The dark opening."], highlight: [0, 1, 3], targets: [0, 1, 3] },
    { prompt: "Hearing a flat 2nd means:", choices: ["The recording is a full raga recital", "That color is present", "The guitar is out of tune", "There is no Sa"], answer: 1, why: "Name the color. Do not over-claim the raga." }),

  day(48, BOTH, "Modes on guitar", "Modes", "Same notes. New home.",
    "Play the C major notes and rest on D. You did not learn new letters. You moved home. That is a mode.",
    "C to C on white keys is major. D to D on the same white keys is Dorian.",
    { title: "Walk white keys from D to D", steps: ["Play D E F G A B C D.", "Rest on D.", "Same keys as C major."], hear: { kind: "walk", midis: [50, 52, 53, 55, 57, 59, 60, 62] }, notes: [2, 4, 5, 7, 9, 11, 0, 2], ask: "White keys from D to D are:", choices: ["D major", "D Dorian", "D minor pentatonic only", "A new set of letters"], answer: 1, why: "Same notes as C major, home on D. Dorian." },
    { title: "Play D E F G", steps: ["Start the Dorian walk."], highlight: [2, 4, 5, 7], targets: [2, 4, 5, 7] },
    { prompt: "A mode changes:", choices: ["The letters themselves", "Which letter is home", "The number of frets", "The Casio"], answer: 1, why: "Home moves. The note set can stay." }),

  day(49, BOTH, "Barre from E", "Barre", "Slide the E shape. The root is on the low E string.",
    "The open E chord shape can move up the neck if the first finger bars the fret behind it. The root stays on the low E string.",
    "Barre at fret 1, E shape, sounds as F. The low E string fret 1 is F.",
    { title: "Find the F root", steps: ["Low E string, fret 1, is F.", "That fret is the barre for an F from the E shape.", "Play the root even if the full barre is still hard."], hear: { kind: "note", midi: 41 }, notes: [5], ask: "E-shape barre at fret 1 sounds as:", choices: ["E", "F", "G", "A"], answer: 1, why: "Root on low E, fret 1, is F." },
    { title: "Play F, A, C", steps: ["F major letters."], highlight: [5, 9, 0], targets: [5, 9, 0] },
    { prompt: "For an E-shape barre, the root is on:", choices: ["The A string", "The low E string", "The B string", "The high E only"], answer: 1, why: "Low E string. Read the fret, name the root." }),

  day(50, BOTH, "Barre from A", "Barre", "Slide the A shape. The root is on the A string.",
    "The open A shape also slides. The root is on the A string. Mute or skip the low E so it does not fight the chord.",
    "Barre at fret 3, A shape, sounds as C. A string fret 3 is C.",
    { title: "Find the C root on the A string", steps: ["A string fret 3 is C.", "That is the root of a C barre from the A shape."], hear: { kind: "note", midi: 48 }, notes: [0], ask: "A-shape barre at fret 3 sounds as:", choices: ["A", "B", "C", "D"], answer: 2, why: "A string fret 3 is C." },
    { title: "Play C, E, G", steps: ["C major again, now as a barre root."], highlight: [0, 4, 7], targets: [0, 4, 7] },
    { prompt: "For an A-shape barre, read the root on:", choices: ["Low E", "The A string", "High E", "The headstock"], answer: 1, why: "A string. The fret number names the root." }),

  day(51, FREE, "Two places for C", "CAGED", "One chord, more than one grip.",
    "CAGED means five guitar grips named after open shapes. You only need two today: the open C, and the C barre from the A shape at fret 3.",
    "Both grips sound C, E, and G. Different strings, same chord.",
    { title: "Play open C, then the fret-3 root", steps: ["Open C shape.", "A string fret 3, the other C.", "Same chord name."], hear: { kind: "chord", rootMidi: 48, intervals: [0, 4, 7] }, notes: [0, 0], ask: "Open C and the A-shape barre at fret 3 are:", choices: ["Different chords", "Two grips for C", "Both G chords", "Not related"], answer: 1, why: "Same chord, two places." },
    { title: "Play C twice", steps: ["Two C keys, two heights."], highlight: [0], targets: [0, 0] },
    { prompt: "CAGED is mainly:", choices: ["Five grips for one chord along the neck", "Five different keys at once", "A strum pattern", "A tuning"], answer: 0, why: "Five photos of the same chord. Two is enough to start." }),

  day(52, FREE, "Hear major or minor", "Ear", "Listen for the 3rd under the melody.",
    "A melody can hide the chord. The 3rd still tells you major or minor. Major 3rd is brighter. Minor 3rd is a fret lower.",
    "Hear C then E: major color. Hear C then Eb: minor color.",
    { title: "Play both 3rds", steps: ["C then E.", "C then Eb.", "Name bright, then dark."], hear: { kind: "interval", root: 48, semi: 4 }, notes: [0, 4, 0, 3], ask: "C to Eb is:", choices: ["Major 3rd", "Minor 3rd", "5th", "Octave"], answer: 1, why: "Three frets. Minor 3rd." },
    { title: "Play C E, then C Eb", steps: ["Bright.", "Dark."], highlight: [0, 4, 3], targets: [0, 4, 0, 3] },
    { prompt: "Listen. Major or minor?", choices: ["Major", "Minor", "No 3rd", "Octave only"], answer: 0, why: "The second note is 4 semitones up. Major 3rd.", hear: { kind: "interval", root: 60, semi: 4 } }),

  day(53, FREE, "Hear the loop family", "Ear", "Name the family, not the lyric.",
    "Three families cover a lot of songs: major 1 5 6 4, the same numbers starting on 6, and minor i VI III VII.",
    "If the chorus can rest on the minor chord, call it the minor family.",
    { title: "Play Am, F, C, G", steps: ["Minor family roots.", "Rest on Am."], hear: { kind: "loop", songId: "tum-hi-ho" }, notes: [9, 5, 0, 7], ask: "Am F C G, resting on Am, is:", choices: ["Major 1 5 6 4", "Minor i VI III VII", "Only one chord", "A scale with no chords"], answer: 1, why: "Home is Am. The family is minor." },
    { title: "Play A F C G", steps: ["Roots of the minor family."], highlight: [9, 5, 0, 7], targets: [9, 5, 0, 7] },
    { prompt: "To name a loop family, first find:", choices: ["The title font", "The chord that can rest", "The drum brand", "The lyric language"], answer: 1, why: "Home chord first. Then the numbers." }),

  day(54, FREE, "Write a short loop", "Write", "Four chords on the Casio. Same chords on guitar.",
    "Writing starts small. Pick a home. Use 1, 4, 5, and 6. Play the roots on the Casio. Play the chords on guitar.",
    "C, F, G, Am. Four roots. Then the four chords.",
    { title: "Play C, F, G, Am", steps: ["One chord per bar if you can.", "Keep the count."], hear: { kind: "walk", midis: [48, 53, 55, 57] }, notes: [0, 5, 7, 9], strum: true, ask: "A first loop can be:", choices: ["Any random frets", "1, 4, 5, and 6", "Only one note forever", "No home"], answer: 1, why: "Those four chords already make songs." },
    { title: "Write C F G A", steps: ["Play the four roots.", "That is your loop skeleton."], highlight: [0, 5, 7, 9], targets: [0, 5, 7, 9] },
    { prompt: "After the Casio roots, guitar should play:", choices: ["Unrelated chords", "The chords built on those roots", "Only open strings", "Nothing"], answer: 1, why: "Same harmony, other instrument." }),

  day(55, FREE, "Picked intro or strum", "Texture", "Some intros are picked. Verses are often strummed.",
    "A picked intro outlines the chord one note at a time. A strum hits several strings together. Both can use the same chord.",
    "Pick C, E, G. Then strum C. Same letters, different texture.",
    { title: "Pick C, then strum C", steps: ["Play C, E, G one at a time.", "Then strum the C shape."], hear: { kind: "walk", midis: [48, 52, 55] }, notes: [0, 4, 7], chord: [0, 4, 7], strum: true, ask: "A picked intro usually:", choices: ["Hides every chord tone", "Sounds the chord one note at a time", "Changes the key by itself", "Needs no count"], answer: 1, why: "One note at a time. The chord is still there." },
    { title: "Play C, E, G slowly", steps: ["A picked outline."], highlight: [0, 4, 7], targets: [0, 4, 7] },
    { prompt: "Picking and strumming the same chord:", choices: ["Always change the chord name", "Change the texture, not the letters", "Change the tuning", "Remove the 3rd"], answer: 1, why: "Same notes. Different right hand." }),

  day(56, FREE, "Power chords", "Rock", "Root and 5th. No 3rd.",
    "A power chord is two notes: root and 5th. With no 3rd, it is neither major nor minor. The shape moves.",
    "E5 is E and B. Slide it up two frets and it becomes F-sharp5.",
    { title: "Play E, then B", steps: ["Low E.", "B, either the open B string or fret 2 on the A string.", "No 3rd."], hear: { kind: "interval", root: 40, semi: 7 }, notes: [4, 11], ask: "A power chord leaves out:", choices: ["The root", "The 3rd", "The 5th", "Both notes"], answer: 1, why: "No 3rd, so no major or minor." },
    { title: "Play E and B", steps: ["Root.", "5th."], highlight: [4, 11], targets: [4, 11] },
    { prompt: "E5 contains:", choices: ["E G B", "E B", "E G", "E only"], answer: 1, why: "E and B. Seven frets." }),

  day(57, FREE, "Capo for your voice", "Capo", "Move the song. Keep the shapes.",
    "If the singer is higher than your open shapes, add a capo and keep the shapes. Count the frets. Each fret is one half step.",
    "G shapes with capo 2 sound in A. If A is still low, capo 4 sounds in B.",
    { title: "Play G and say the capo math", steps: ["Play G.", "Capo 2 would make that shape sound as A.", "Capo 4 would make it B."], hear: { kind: "chord", rootMidi: 43, intervals: [0, 4, 7] }, notes: [7], ask: "G shapes, capo 4, sound in:", choices: ["A", "B", "C", "G"], answer: 1, why: "G, then G-sharp, A, A-sharp, B. Four frets." },
    { title: "Play G, A, B", steps: ["Shape key, then two capo results."], highlight: [7, 9, 11], targets: [7, 9, 11] },
    { prompt: "Each capo fret moves the sounding key:", choices: ["A whole step", "A half step", "An octave", "Not at all"], answer: 1, why: "One fret, one half step." }),

  day(58, FREE, "A new song, no chart", "Method", "Home, quality, three melody notes, family, capo.",
    "The whole method fits in one line. Find the note that feels finished. Decide major or minor. Catch three melody notes. Name the chord family. Capo if the shapes fight your hand or the singer.",
    "Do that on today's song before you look anything up.",
    { title: "Run the method on the loop", steps: ["Hear the loop.", "Name home.", "Play the home chord."], hear: { kind: "loop", songId: "channa" }, notes: [9], ask: "The first step on a new song is:", choices: ["Buy a chart", "Find the note that feels finished", "Change the strings", "Learn every mode"], answer: 1, why: "Home first." },
    { title: "Play the home you chose", steps: ["One note.", "Call it home."], highlight: [9], targets: [9] },
    { prompt: "After home and quality, catch:", choices: ["Three melody notes", "The album art", "Only the tempo", "Nothing"], answer: 0, why: "Three melody notes confirm the scale color." }),

  day(59, FREE, "What to repeat", "Practice", "Repeat the miss. Drop what is already easy.",
    "Practice is not playing everything again. Repeat the note, chord, or change you missed. Leave the easy part as a short warm-up.",
    "If Fret 3 on the A string still hesitates, that is tomorrow's first four minutes. If C major is easy, do not spend the session on it.",
    { title: "Play yesterday's weak note", steps: ["Look at the review at the top of Today.", "Play that letter slowly.", "Only then play the song."], hear: { kind: "note", midi: 48 }, notes: [0], ask: "The first minutes tomorrow should go to:", choices: ["A new hard topic", "The thing you missed", "Only songs you already know", "Nothing"], answer: 1, why: "The miss comes back while it is still fresh." },
    { title: "Replay the missed letter", steps: ["C, unless the review names another note."], highlight: [0], targets: [0] },
    { prompt: "A useful practice rule is:", choices: ["Repeat only what is easy", "Repeat the miss, keep the easy thing short", "Never repeat", "Skip checks"], answer: 1, why: "Misses get the time. Easy things stay warm." }),

  day(60, FREE, "Final check", "Exam", "Notes, ear, two songs, one short idea of your own.",
    "This is the check. Find a letter. Hear a 5th. Play one Bollywood loop and one Hollywood loop. Then write four roots of your own and play them.",
    "If a part fails, the teacher names it. Repeat that part. The path after today is maintenance, not a new pile of theory.",
    { title: "Play home, then the 5th, then a loop", steps: ["Play C.", "Play G.", "Play today's loop."], hear: { kind: "interval", root: 48, semi: 7 }, notes: [0, 7], ask: "C to G is:", choices: ["A 4th", "A 5th", "A minor 3rd", "A half step"], answer: 1, why: "Seven frets. A 5th." },
    { title: "Write and play four roots", steps: ["C F G A.", "Your own loop, same family."], highlight: [0, 5, 7, 9], targets: [0, 5, 7, 9] },
    { prompt: "Listen. That jump is:", choices: ["3 frets", "4 frets", "7 frets", "12 frets"], answer: 2, why: "A 5th.", hear: { kind: "interval", root: 52, semi: 7 } }),
];

export const DAYS = LESSONS.map(({ id, unit, title, kicker, minutes, promise }) => ({
  id, unit, title, kicker, minutes, promise,
}));

export const DAY_COUNT = LESSONS.length;

export function lessonById(id: number): DayLesson | undefined {
  return LESSONS.find((lesson) => lesson.id === id);
}

export function courseProblems(): string[] {
  const problems: string[] = [];
  if (LESSONS.length !== 60) problems.push(`expected 60 days, got ${LESSONS.length}`);
  const ids = new Set(LESSONS.map((lesson) => lesson.id));
  if (ids.size !== LESSONS.length) problems.push("duplicate day ids");
  for (const lesson of LESSONS) {
    if (!lesson.idea || !lesson.example) problems.push(`day ${lesson.id} missing idea`);
    if (!lesson.guitar.title || lesson.guitar.steps.length === 0) problems.push(`day ${lesson.id} missing guitar task`);
    if (!lesson.casio.title || lesson.casio.targets.length === 0) problems.push(`day ${lesson.id} missing Casio task`);
    if (!lesson.songId) problems.push(`day ${lesson.id} missing song`);
    if (lesson.check.choices[lesson.check.answer] === undefined) problems.push(`day ${lesson.id} bad check answer`);
    if (lesson.guitar.choices[lesson.guitar.answer] === undefined) problems.push(`day ${lesson.id} bad guitar answer`);
    if (lesson.check.answer < 0 || lesson.guitar.answer < 0) problems.push(`day ${lesson.id} negative answer`);
  }
  return problems;
}
