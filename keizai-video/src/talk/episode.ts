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
/** Buffett, third version: where the money goes, told with real photos (buffett3.shots.ts). */
export const BUFFETT3 = EPISODE === "buffett3";
/** Buffett, fourth version: the same money told as one wave (buffett4.shots.ts). */
export const BUFFETT4 = EPISODE === "buffett4";
/** Buffett, fifth version: a new episode on the world after him, told by who is affected (buffett5.shots.ts). */
export const BUFFETT5 = EPISODE === "buffett5";
/** Lead face is the bold gothic of the owner's reference (2026-12-11), not mincho. */
export const GOTHIC = BUFFETT4 || BUFFETT5;
/** A silent demo of every scene item (scenedemo.shots.ts), on a placeholder script. */
export const SCENEDEMO = EPISODE === "scenedemo";

/** Episodes told with scenes: tighter line timing (timeline.ts), no grain over the picture. */
export const TALKY = BUFFETT || BUFFETT3 || BUFFETT4 || BUFFETT5 || SCENEDEMO;
/** No show name on the end card. */
export const NO_SHOW = LOAN || TALKY;
/** No subtitles burned into the picture (they go to YouTube as a subtitle file). */
export const NO_SUBS = TALKY;
