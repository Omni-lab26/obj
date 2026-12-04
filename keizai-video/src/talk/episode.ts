/**
 * Which episode to build. Chosen when rendering:
 *   REMOTION_EPISODE=enyasu npx remotion render Talk …
 * Without it, the first episode (denkidai) is built.
 */
export const EPISODE = process.env.REMOTION_EPISODE ?? "denkidai";
export const ENYASU = EPISODE === "enyasu";
/** Home-loan episode: no show name, no host introduction, AI (Gemini) voice. */
export const LOAN = EPISODE === "loan";
/** Warren Buffett episode: told with drawn scenes (Scene.tsx), AI (Gemini) voice. */
export const BUFFETT = EPISODE === "buffett";
/** A silent demo of every scene item (scenedemo.shots.ts), on a placeholder script. */
export const SCENEDEMO = EPISODE === "scenedemo";

/** Episodes told with scenes: tighter line timing (timeline.ts), no grain over the picture. */
export const TALKY = BUFFETT || SCENEDEMO;
/** No show name on the end card. */
export const NO_SHOW = LOAN || TALKY;
/** No subtitles burned into the picture (they go to YouTube as a subtitle file). */
export const NO_SUBS = TALKY;
