import chars from "./buffett3min.chars.json";
import manifest from "../talk/buffett5.voice-manifest.json";

export const FPS = 30;
/** Each voice line and the gap (frames) after it. The voice is the clock. */
const SEQ: [string, number][] = [
  ["a02", 12], ["a05", 18], ["a07", 15], ["a09", 36], ["a11", 9], ["a12", 36],
  ["c02", 9], ["c04", 24], ["c17", 12], ["d07", 12], ["d17", 12], ["d28", 30],
  ["g06", 12], ["g07", 12], ["g08", 18], ["g12", 36],
  ["h03", 9], ["h04", 15], ["h05", 15], ["h08", 15], ["h13", 40],
  ["i08", 18], ["i09", 60],
];
const FIRST = 24;
export const END_CARD = 150;

type Line = { id: string; start: number; dur: number; end: number };
export const LINES: Line[] = [];
{
  let f = FIRST;
  for (const [id, gap] of SEQ) {
    const dur = Math.ceil((manifest as Record<string, number>)[id] * FPS);
    LINES.push({ id, start: f, dur, end: f + dur });
    f += dur + gap;
  }
}
export const END_START = LINES[LINES.length - 1].end + SEQ[SEQ.length - 1][1];
export const TOTAL = END_START + END_CARD;

const byId = Object.fromEntries(LINES.map((l) => [l.id, l]));
export const line = (id: string) => {
  const l = byId[id];
  if (!l) throw new Error(`no line ${id}`);
  return l;
};

type Chars = Record<string, { text: string; t: number[] }>;
/**
 * The frame where `phrase` starts being spoken in line `id` (from whisper timings, see
 * scripts/char_times.py). `nth` picks a later occurrence. `after: true` gives the frame where it ends.
 */
export const cue = (id: string, phrase: string, opts: { nth?: number; after?: boolean } = {}) => {
  const c = (chars as Chars)[id];
  let k = -1;
  for (let n = 0; n <= (opts.nth ?? 0); n++) k = c.text.indexOf(phrase, k + 1);
  if (k < 0) throw new Error(`cue: "${phrase}" not in ${id}: ${c.text}`);
  const idx = opts.after ? Math.min(c.t.length - 1, k + phrase.length - 1) : k;
  return line(id).start + Math.round(c.t[idx] * FPS) + (opts.after ? 4 : 0);
};
