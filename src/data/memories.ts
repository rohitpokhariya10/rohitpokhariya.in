/**
 * Memory board and folder photographs.
 *
 * Replace any file in public/images/memories/ with your own photo using the same
 * file name (WebP or JPEG renamed to .webp both work; keep roughly the listed
 * aspect ratio). Captions and dates are edited here. `audio` is optional: point it
 * at a file you own in public/ (for example /audio/song.mp3). Without it the board
 * explains how to attach a song locally, as the reference does.
 */
export interface Memory {
  id: string;
  src: string;
  caption: string;
  date: string;
  alt: string;
  audio?: string;
  /** Board placement in % of the board and card size in px. */
  layout: { px: number; py: number; w: number; h: number };
}

const img = (n: number) => `/images/memories/memory-${String(n).padStart(2, "0")}.webp`;

export const memories: readonly Memory[] = [
  { id: "first-code", src: img(1), caption: "first line of code", date: "AUG 22", alt: "Code editor with a first program", layout: { px: 18, py: 22, w: 125, h: 160 } },
  { id: "dehradun", src: img(2), caption: "dehradun hills", date: "2022–26", alt: "Hills around Dehradun at dawn", layout: { px: 35, py: 16, w: 165, h: 125 } },
  { id: "studynotion", src: img(3), caption: "studynotion v1", date: "MAR 25", alt: "StudyNotion course dashboard sketch", layout: { px: 68, py: 18, w: 145, h: 145 } },
  { id: "aws", src: img(4), caption: "shipped to aws", date: "AUG 25", alt: "Containers shipping to the cloud", layout: { px: 84, py: 30, w: 200, h: 245 } },
  { id: "leetcode", src: img(5), caption: "120+ problems", date: "DSA", alt: "Grid of solved problems", layout: { px: 14, py: 48, w: 180, h: 220 } },
  { id: "teaching", src: img(6), caption: "teaching 100+ students", date: "BRIGHTCHAMPS", alt: "Chalkboard with a web lesson", layout: { px: 86, py: 52, w: 225, h: 225 } },
  { id: "graduation", src: img(7), caption: "graduation", date: "JUN 26", alt: "Graduation cap thrown in the air", layout: { px: 22, py: 76, w: 120, h: 155 } },
  { id: "bidarena", src: img(8), caption: "bidarena live", date: "JUL 26", alt: "BidArena auction platform landing page", layout: { px: 40, py: 86, w: 195, h: 195 } },
  { id: "freshfolks", src: img(9), caption: "freshfolks", date: "SEP 26", alt: "Grid of digital creatives", layout: { px: 65, py: 82, w: 160, h: 205 } },
  { id: "noida", src: img(10), caption: "noida, day one", date: "NOV 26", alt: "Noida skyline at sunset", layout: { px: 82, py: 74, w: 215, h: 175 } },
  { id: "codex", src: img(11), caption: "built with codex", date: "CERT", alt: "Certificate ribbon", layout: { px: 12, py: 68, w: 145, h: 145 } },
];

/** The three photographs peeking out of the hero folder, back to front. */
export const folderMemories = [memories[7], memories[6], memories[9]] as const;
