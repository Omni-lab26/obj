import React, { createContext, CSSProperties, useContext } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  interpolateColors,
  OffthreadVideo,
  random,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { script } from "./lang";
import { LonLat, MapView, SceneMap, sceneMap } from "./sceneGeo";
import { GOTHIC } from "./episode";
import { MINCHO, SANS, outline } from "./theme";
import { lineTiming } from "./timeline";

/*
 * Scenes: one picture per shot that builds up while the lines are read.
 * Everything is placed on a 1920×1080 canvas. Items appear on cues (a line id,
 * optionally a word in it), animate in briefly, then stay perfectly still.
 * A slow camera moves over the non-fixed items; fixed items (headings,
 * sources, lower thirds) stay put.
 */

// ---------------------------------------------------------------- palette

export const PAPER = "#F2ECDF"; // warm cream paper
export const INK = "#27231F"; // text on paper
export const SOFT = "#7A7064"; // small print on paper
export const CREAM = "#FBF6EC"; // text on photos and dark grounds
export const NAVY = "#223D60";
export const GREEN = "#2F7A58";
export const ORANGE = "#DD7A2C"; // the increase, usually hatched
export const SHU = "#CF4A2E"; // vermilion: crossing out, warnings, rings
export const YELLOW = "#F4D44C"; // marker
export const GREY = "#BAB2A5";
export const BLUE = "#5D88B9";
export const BRASS = "#C9A15A"; // house accent: rules and small labels on photos
export const DEEP = "#0C1628"; // dark ground
export const LAND = "#E7DABF";
export const SEA = "#D4D8D9";
export const BORDER = "#A39079";

export const COLORS = {
  ink: INK,
  soft: SOFT,
  paper: PAPER,
  cream: CREAM,
  navy: NAVY,
  green: GREEN,
  orange: ORANGE,
  shu: SHU,
  yellow: YELLOW,
  grey: GREY,
  blue: BLUE,
  brass: BRASS,
  deep: DEEP,
  white: "#FFFFFF",
} as const;
/** A palette name ("navy") or any CSS colour */
export type Color = keyof typeof COLORS | (string & {});
const paint = (c: Color | undefined, fallback: string): string =>
  c === undefined ? fallback : ((COLORS as Record<string, string>)[c] ?? c);

/** Brass reads better a shade darker on paper. */
const BRASS_ON_PAPER = "#8C6A2C";
/** The film's colour grade: every photo gets it, so different sources look like one film. */
const GRADE = "sepia(0.16) saturate(0.9) contrast(1.04) brightness(0.97)";
const WARM_TINT = "rgba(255,170,90,0.1)";

// ---------------------------------------------------------------- types

export type XY = [number, number];

/** When something happens. Without `cue` it happens when the shot starts (plus `delay`). */
export type Cue = {
  /** Line id: fires 6 frames after that line starts */
  cue?: string;
  /** A word in that line: fires when the word is about to be spoken (estimated from its position) */
  word?: string;
  /** Extra frames, may be negative */
  delay?: number;
};
type Base = Cue & {
  /** Line id: the item fades out when that line starts */
  until?: string;
  /** Outside the camera: stays put while the camera moves */
  fixed?: boolean;
};

/** How a photo moves inside its frame. All motions are slow and subtle. */
export type Motion = "in" | "out" | "left" | "right" | "up" | "down" | "still";

/** One photo of a sequence. The first shows from the start; each later one replaces the one before on its cue. */
export type PhotoStep = Cue & {
  /** File in public/line/photos */
  photo: string;
  /** CSS object-position, e.g. "50% 30%" */
  focus?: string;
  motion?: Motion;
  /** Hard cut instead of a crossfade */
  cut?: boolean;
};

export type TextItem = Base & {
  kind: "text";
  /** Anchor: left edge, centre or right edge depending on `align` */
  x: number;
  /** Top of the first line */
  y: number;
  /** "\n" starts a new line */
  text: string;
  /** Font size in px (default 56) */
  size?: number;
  /** 500 or 800 for the serif (default 800) */
  weight?: number;
  color?: Color;
  font?: "serif" | "sans";
  align?: "left" | "center" | "right";
  /** Wrap width in px; without it the text stays on its lines */
  w?: number;
  lineHeight?: number;
  /** Letter spacing in em (default 0.02) */
  tracking?: number;
  /** Typed one character at a time, with a caret (opening line, question headings) */
  type?: boolean;
  /** Frames per character when typed (default 2.5) */
  speed?: number;
  /** Letters come out of a blur in scattered order (titles) */
  reveal?: boolean;
  /** Highlighter band behind the text; true = yellow */
  band?: boolean | Color;
  /** A soft dark glow behind the text so it reads on a photo (no box) */
  scrim?: boolean;
};

export type BoxItem = Base & {
  kind: "box";
  /** Top-left corner */
  x: number;
  y: number;
  w: number;
  h: number;
  text?: string;
  /** Small second line */
  sub?: string;
  color?: Color;
  /** Outline instead of a solid fill */
  outline?: boolean;
  dashed?: boolean;
  /** Text size (default 40) */
  size?: number;
  radius?: number;
};

export type ArrowItem = Base & {
  kind: "arrow";
  from: XY;
  to: XY;
  color?: Color;
  /** Stroke width (default 5) */
  width?: number;
  dashed?: boolean;
  /** Curve: height of the bow as a share of the length; positive bows to the left of travel (up, for a left-to-right arrow) */
  bow?: number;
  /** Frames to draw (default 22) */
  draw?: number;
  /** Small label at the middle of the arrow */
  label?: string;
};

export type RuleItem = Base & {
  kind: "rule";
  from: XY;
  to: XY;
  color?: Color;
  /** Stroke width (default 2) */
  width?: number;
  dashed?: boolean;
  /** Frames to draw (default 18) */
  draw?: number;
};

export type BarItem = Base & {
  kind: "bar";
  /** The corner on the baseline: bottom-left for "up", top-left for "right" */
  x: number;
  y: number;
  /** Thickness */
  w: number;
  /** Length */
  h: number;
  dir?: "up" | "right";
  color?: Color;
  /** Diagonal stripes (for the increase, the difference) */
  hatch?: boolean;
  /** Category, under the bar ("up") or left of it ("right") */
  label?: string;
  /** Figure at the end of the bar */
  value?: string;
  /** Frames to grow (default 24) */
  grow?: number;
};

/**
 * A change on the grid. Squares are numbered 0, 1, 2 … in the grid's `order`.
 * Pick them with `from` + `n` (a run) or `list`. With `out`, they slide away and fade instead.
 */
export type GridStep = Cue & {
  /** First square of the run (default 0) */
  from?: number;
  /** How many squares in the run (default: to the end) */
  n?: number;
  /** Or exactly these squares */
  list?: number[];
  /** New colour */
  color?: Color;
  /** Slide the squares away by [dx, dy] and fade them out */
  out?: XY;
  /** Frames between one square and the next (default 0.6) */
  stagger?: number;
};

export type GridItem = Base & {
  kind: "grid";
  /** Top-left corner */
  x: number;
  y: number;
  cols?: number;
  rows?: number;
  /** Square size and gap in px (default 40 and 8) */
  cell?: number;
  gap?: number;
  /** Starting colour of every square */
  color?: Color;
  /** Numbering: along rows (default) or down columns */
  order?: "row" | "col";
  /** Frames between squares as they first appear (default 0.35) */
  stagger?: number;
  steps?: GridStep[];
  /** Faint empty slots under the squares, so the box stays when squares leave (default true) */
  slots?: boolean;
};

export type CardItem = Base & {
  kind: "card";
  photo: string;
  /** Top-left corner and outer size, white border included */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Degrees (default -2) */
  rotate?: number;
  caption?: string;
  focus?: string;
  motion?: Motion;
};

export type CollageItem = Base & {
  kind: "collage";
  /** The area the 2–4 cards are laid out in */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Each card may have its own cue; otherwise they drop in one after another */
  photos: (PhotoStep & { caption?: string })[];
  /** Frames between cards without their own cue (default 12) */
  stagger?: number;
};

export type PhotosItem = Base & {
  kind: "photos";
  /** Photos shown in turn: crossfades, or hard cuts with `cut` */
  list: PhotoStep[];
  /** Frame on the canvas (default: the whole canvas) */
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  /** Darken 0–1 */
  dim?: number;
  /** Crossfade length in frames (default 18) */
  fade?: number;
};

export type ClipItem = Base & {
  kind: "clip";
  /** Top-left corner and width */
  x: number;
  y: number;
  w: number;
  /** Source and date, small, above the text */
  kicker: string;
  text: string;
  /** Text size (default 40) */
  size?: number;
  /** Left edge colour */
  color?: Color;
  rotate?: number;
  /** Part of the text that gets a yellow marker */
  mark?: string;
  /** Frames after the card lands (default 24) */
  markDelay?: number;
  foot?: string;
};

export type LetterItem = Base & {
  kind: "letter";
  /** Top-left corner and width of the sheet */
  x: number;
  y: number;
  w: number;
  /** The excerpt, typed onto the sheet */
  text: string;
  /** Small line at the top of the sheet (letter and date) */
  head?: string;
  /** Who wrote it; appears under the text when the typing is done */
  sign?: string;
  /** Small note under the sheet, e.g. who translated it */
  foot?: string;
  /** Text size (default 46) */
  size?: number;
  /** Degrees (default -1.2) */
  rotate?: number;
  /** Frames per character; by default the typing keeps pace with the cue line */
  speed?: number;
  /** Part of the text underlined once it has been typed */
  underline?: string;
};

export type RingItem = Base & {
  kind: "ring";
  /** Centre and size of the ellipse */
  x: number;
  y: number;
  w: number;
  h: number;
  color?: Color;
  width?: number;
  /** Frames to draw (default 20) */
  draw?: number;
};

export type MarkItem = Base & {
  kind: "mark";
  /** Highlighter rectangle: put it before the text it marks */
  x: number;
  y: number;
  w: number;
  h: number;
  color?: Color;
};

export type VeilItem = Base & {
  kind: "veil";
  /** How dark (default 0.5) */
  opacity?: number;
  color?: Color;
};

export type ScrimItem = Base & {
  kind: "scrim";
  /** The edge the soft gradient grows from (default bottom) */
  side?: "bottom" | "top" | "left" | "right";
  /** Darkness at the edge (default 0.7) */
  strength?: number;
  /** How far it reaches, as a share of the canvas (default 0.55) */
  size?: number;
};

export type CountItem = Base & {
  kind: "count";
  x: number;
  y: number;
  to: number;
  from?: number;
  /** Frames to count (default 36) */
  dur?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  size?: number;
  weight?: number;
  color?: Color;
  font?: "serif" | "sans";
  align?: "left" | "center" | "right";
};

export type SourceItem = Base & {
  kind: "source";
  /** Shown bottom-right as 「出典：…」 */
  text: string;
};

export type LowerItem = Base & {
  kind: "lower";
  /** Small sans label above the rule */
  label: string;
  /** Short Mincho line under the rule */
  text: string;
  /** Top-left of the label (default 120, 836) */
  x?: number;
  y?: number;
  /** Rule length (default 440) */
  rule?: number;
};

export type TimelineEvent = Cue & {
  /** Position on the axis (a year, usually) */
  at: number;
  label: string;
  sub?: string;
  color?: Color;
  /** Label under the axis instead of above */
  below?: boolean;
};
export type TimelineSpan = Cue & {
  from: number;
  to: number;
  label?: string;
  color?: Color;
  hatch?: boolean;
};
export type TimelineItem = Base & {
  kind: "timeline";
  /** Left end of the axis, and its length */
  x: number;
  y: number;
  w: number;
  from: number;
  to: number;
  /** Labelled ticks (default: both ends) */
  ticks?: number[];
  /** Small unlabelled ticks every so often, e.g. 10 */
  minor?: number;
  color?: Color;
  events?: TimelineEvent[];
  spans?: TimelineSpan[];
};

export type RegionItem = Base & {
  kind: "region";
  /** ISO 3166 numeric codes, e.g. 392 Japan, 840 United States */
  ids: (string | number)[];
  color?: Color;
  opacity?: number;
};

export type PinItem = Base & {
  kind: "pin";
  at: LonLat;
  label?: string;
  sub?: string;
  color?: Color;
  side?: "right" | "left" | "top" | "bottom";
};

export type RouteItem = Base & {
  kind: "route";
  from: LonLat;
  to: LonLat;
  color?: Color;
  width?: number;
  /** Curve, as for arrows (default 0.22) */
  bow?: number;
  /** Frames to draw (default 50) */
  draw?: number;
  /** Solid line instead of dashes */
  solid?: boolean;
  /** Arrowhead at the end */
  head?: boolean;
};

/** A node in a relationship map: a round photo or a coloured dot, with a label under it. */
export type WebNode = Cue & {
  id: string;
  x: number;
  y: number;
  label: string;
  sub?: string;
  photo?: string;
  /** CSS object-position for the photo in the circle, e.g. "30% 20%" */
  focus?: string;
  /** Radius (default 62) */
  r?: number;
  color?: Color;
};
/** A link between two nodes, drawn when its cue fires. */
export type WebEdge = Cue & {
  from: string;
  to: string;
  label?: string;
  color?: Color;
  dashed?: boolean;
  bow?: number;
  /** Arrow head at `to` */
  head?: boolean;
};
/**
 * Relationship map: nodes appear and links draw in on their own cues (default: the item's cue).
 * `focus` steps light some nodes (and the links between them) and dim the rest; an empty list lights all again.
 */
export type WebItem = Base & {
  kind: "web";
  nodes: WebNode[];
  edges?: WebEdge[];
  focus?: (Cue & { ids: string[] })[];
};

export type Item =
  | WebItem
  | TextItem
  | BoxItem
  | ArrowItem
  | RuleItem
  | BarItem
  | GridItem
  | CardItem
  | CollageItem
  | PhotosItem
  | ClipItem
  | LetterItem
  | RingItem
  | MarkItem
  | VeilItem
  | ScrimItem
  | CountItem
  | SourceItem
  | LowerItem
  | TimelineItem
  | RegionItem
  | PinItem
  | RouteItem;

/** Camera keyframe: the camera ARRIVES at x, y, s when the cue fires, having started `dur` frames earlier. */
export type Move = Cue & {
  /** The canvas point the camera centres on */
  x?: number;
  y?: number;
  /** Scale (1 = whole canvas) */
  s?: number;
  /** Frames the move takes (default 40) */
  dur?: number;
};

export type SceneSpec = {
  /**
   * paper: cream paper (optionally a faint `photo` under it)
   * dark: deep navy
   * map: a drawn world map (`map`)
   * photo: a full-bleed photo (`photo`, or a sequence in `photos`)
   * split: photo on one side (`side`), paper or dark on the other (`ground`)
   */
  bg: "paper" | "dark" | "map" | "photo" | "split";
  photo?: string;
  /** Photo sequence for photo / split grounds: crossfades or cuts on cues */
  photos?: PhotoStep[];
  motion?: Motion;
  focus?: string;
  /** photo: darken 0–1 */
  dim?: number;
  /** paper: how much paper covers the photo (default 0.86) */
  wash?: number;
  /** split: which side the photo is on (default left) */
  side?: "left" | "right";
  /** split: photo width in px (default 860) */
  width?: number;
  /** split: the other side (default paper) */
  ground?: "paper" | "dark";
  map?: MapView;
  items: Item[];
  moves?: Move[];
  /**
   * Slow automatic zoom of the camera, rate per second up to max.
   * Defaults: map 1%/s up to 20%, paper / dark / split 0.45%/s up to 6%,
   * photo none (the photo itself moves 0.8%/s up to 10%, see `motion`).
   */
  drift?: false | { rate?: number; max?: number };
  /** Name of the chapter this scene opens: the timeline holds a moment before its first line */
  chapter?: string;
};

// ---------------------------------------------------------------- timing

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const INOUT = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** 0 → 1 over `dur` frames from `at` */
const ramp = (frame: number, at: number, dur: number, easing = EASE) =>
  interpolate(frame, [at, at + dur], [0, 1], { ...clamp, easing });

const LINE_TEXT = new Map(
  script.lines.map((l) => [l.id, l.text.replace(/[|*]/g, "")]),
);
const spoken = (s: string) => s.replace(/[、。「」\s]/g, "").length;

/** Frame, counted from the shot start, at which a cue fires. */
export const cueFrame = (c: Cue, shotStart: number): number => {
  let at = 0;
  if (c.cue) {
    const line = lineTiming(c.cue);
    at = line.start + 6 - shotStart;
    if (c.word) {
      const text = LINE_TEXT.get(c.cue) ?? "";
      const i = text.indexOf(c.word);
      if (i < 0) throw new Error(`"${c.word}" is not in line ${c.cue}`);
      at +=
        ((line.duration - 12) * spoken(text.slice(0, i))) / (spoken(text) || 1);
    }
  } else if (c.word) {
    throw new Error(`word "${c.word}" needs a cue`);
  }
  return Math.round(at + (c.delay ?? 0));
};
const untilFrame = (it: Base, shotStart: number) =>
  it.until ? lineTiming(it.until).start - shotStart : Infinity;

// ---------------------------------------------------------------- context

type Ctx = {
  shotStart: number;
  /** Paper-like ground: dark ink by default */
  light: boolean;
  map?: SceneMap;
  /** Camera scale now, so map pins can keep their size on screen */
  zoom: number;
};
const SceneCtx = createContext<Ctx>({ shotStart: 0, light: true, zoom: 1 });
const useScene = () => useContext(SceneCtx);

/** Is the ground under most items light (paper, map)? */
export const sceneIsLight = (spec: SceneSpec) =>
  spec.bg === "paper" ||
  spec.bg === "map" ||
  (spec.bg === "split" && spec.ground !== "dark");
/** Is the top-right corner (where photo credits go) light? */
export const sceneCornerIsLight = (spec: SceneSpec) =>
  spec.bg === "split"
    ? spec.side !== "right" && spec.ground !== "dark"
    : sceneIsLight(spec);

const fg = (light: boolean) => (light ? INK : CREAM);
const fgSoft = (light: boolean) => (light ? SOFT : "rgba(251,246,236,0.78)");
const fgShadow = (light: boolean) =>
  light
    ? undefined
    : GOTHIC
      ? `${outline()}, 0 0.06em 0.12em rgba(0,0,0,0.4)`
      : "0 2px 14px rgba(0,0,0,0.45), 0 0 2px rgba(0,0,0,0.3)";

// ---------------------------------------------------------------- photos and credits

export type PhotoWindow = { photo: string; from: number; to: number };

/** Every photo a scene shows, for the end-card credits. */
export const scenePhotos = (spec: SceneSpec): string[] => {
  const files: string[] = [];
  if (spec.photos) files.push(...spec.photos.map((p) => p.photo));
  else if (spec.photo) files.push(spec.photo);
  for (const it of spec.items) {
    if (it.kind === "card") files.push(it.photo);
    if (it.kind === "web")
      for (const n of it.nodes) if (n.photo) files.push(n.photo);
    if (it.kind === "collage") files.push(...it.photos.map((p) => p.photo));
    if (it.kind === "photos") files.push(...it.list.map((p) => p.photo));
  }
  return Array.from(new Set(files));
};

/** When a photo sequence switches photos (frames from the shot start). */
const stepStarts = (steps: PhotoStep[], start: number, shotStart: number) =>
  steps.map((s, i) => (i === 0 ? start : cueFrame(s, shotStart)));

/** Which photo is on screen when, so credits can follow them. */
export const scenePhotoWindows = (
  spec: SceneSpec,
  shotStart: number,
): PhotoWindow[] => {
  const out: PhotoWindow[] = [];
  const seq = (steps: PhotoStep[], start: number, end: number, fade = 18) => {
    const starts = stepStarts(steps, start, shotStart);
    steps.forEach((s, i) => {
      const next = starts[i + 1];
      const to =
        next === undefined ? end : steps[i + 1].cut ? next : next + fade;
      out.push({ photo: s.photo, from: starts[i], to });
    });
  };
  if (spec.photos) seq(spec.photos, 0, Infinity);
  else if (spec.photo) out.push({ photo: spec.photo, from: 0, to: Infinity });
  for (const it of spec.items) {
    const at = cueFrame(it, shotStart);
    const end = untilFrame(it, shotStart) + 10;
    if (it.kind === "card") out.push({ photo: it.photo, from: at, to: end });
    if (it.kind === "web")
      for (const n of it.nodes)
        if (n.photo)
          out.push({
            photo: n.photo,
            from: n.cue ? cueFrame(n, shotStart) : at,
            to: end,
          });
    if (it.kind === "photos") seq(it.list, at, end, it.fade);
    if (it.kind === "collage") {
      collageTimes(it, at, shotStart).forEach((t, i) =>
        out.push({ photo: it.photos[i].photo, from: t, to: end }),
      );
    }
  }
  return out;
};

/** Slow Ken Burns: scale and shift for a photo that has been up for `sec` seconds. */
const kenBurns = (motion: Motion, sec: number, rate: number, max: number) => {
  // eases into its limit instead of stopping dead
  const k = max * (1 - Math.exp((-rate * Math.max(0, sec)) / max));
  const room = (s: number) => ((s - 1) / (2 * s)) * 100 * 0.9; // % the photo can shift
  switch (motion) {
    case "in":
      return { scale: 1 + k, x: 0, y: 0 };
    case "out":
      return { scale: 1 + max - k, x: 0, y: 0 };
    case "still":
      return { scale: 1.02, x: 0, y: 0 };
    default: {
      const s = 1 + max * 0.7;
      const d = lerp(-room(s), room(s), k / max);
      return {
        scale: s,
        x: motion === "left" ? -d : motion === "right" ? d : 0,
        y: motion === "up" ? -d : motion === "down" ? d : 0,
      };
    }
  }
};

/** Footage (public/line/video) can stand wherever a photo can: the file name ends in .mp4. */
export const isVideo = (file: string) => file.endsWith(".mp4");

/** A graded photo (or muted footage) filling its parent, moving slowly from frame `from`. */
const Photo: React.FC<{
  file: string;
  from: number;
  motion?: Motion;
  focus?: string;
  /** Full-bleed photos move a little more than framed ones */
  full?: boolean;
}> = ({ file, from, motion = "in", focus, full }) => {
  const frame = useCurrentFrame();
  const kb = kenBurns(
    motion,
    (frame - from) / 30,
    full ? 0.008 : 0.006,
    full ? 0.1 : 0.08,
  );
  const style: CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: focus ?? "50% 50%",
    filter: GRADE,
  };
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {isVideo(file) ? (
        // Archive footage, muted: it plays from the moment it comes on (no Ken Burns on top of real motion).
        <Sequence from={Math.max(0, Math.floor(from))} layout="none">
          <OffthreadVideo
            muted
            src={staticFile(`line/video/${file}`)}
            style={style}
          />
        </Sequence>
      ) : (
        <Img
          src={staticFile(`line/photos/${file}`)}
          style={{
            ...style,
            transform: `scale(${kb.scale}) translate(${kb.x}%, ${kb.y}%)`,
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: WARM_TINT,
          mixBlendMode: "soft-light",
        }}
      />
    </div>
  );
};

const MOTIONS: Motion[] = ["in", "left", "out", "right"];

/** Photos in turn inside the parent box: crossfades, or cuts. */
const PhotoSequence: React.FC<{
  steps: PhotoStep[];
  start: number;
  fade?: number;
  full?: boolean;
}> = ({ steps, start, fade = 18, full }) => {
  const frame = useCurrentFrame();
  const { shotStart } = useScene();
  const starts = stepStarts(steps, start, shotStart);
  return (
    <>
      {steps.map((s, i) => {
        const from = starts[i];
        const next = starts[i + 1];
        // gone once the next photo fully covers it
        const covered =
          next !== undefined && frame >= next + (steps[i + 1].cut ? 0 : fade);
        if (frame < from - 1 || covered) return null;
        const opacity =
          i === 0 || s.cut
            ? frame >= from
              ? 1
              : 0
            : ramp(frame, from, fade, INOUT);
        return (
          <div key={i} style={{ position: "absolute", inset: 0, opacity }}>
            <Photo
              file={s.photo}
              from={from}
              motion={s.motion ?? MOTIONS[i % MOTIONS.length]}
              focus={s.focus}
              full={full}
            />
          </div>
        );
      })}
    </>
  );
};

const PhotoVignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse 80% 80% at 50% 50%, rgba(18,10,4,0) 52%, rgba(18,10,4,0.46) 100%)",
    }}
  />
);

// ---------------------------------------------------------------- grounds

const PaperGround: React.FC<{
  photo?: string;
  wash?: number;
  focus?: string;
}> = ({ photo, wash = 0.86, focus }) => (
  <AbsoluteFill style={{ backgroundColor: PAPER }}>
    {photo ? (
      <>
        <Photo file={photo} from={0} motion="still" focus={focus} full />
        <AbsoluteFill style={{ backgroundColor: PAPER, opacity: wash }} />
      </>
    ) : null}
    {/* a lighter middle, like light falling on a sheet */}
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 70% 60% at 50% 42%, rgba(255,253,247,0.5) 0%, rgba(255,253,247,0) 70%)",
      }}
    />
    {/* paper fibre, still */}
    <Img
      src={staticFile("line/grain.jpg")}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        maxWidth: "none",
        objectFit: "cover",
        mixBlendMode: "multiply",
        opacity: 0.07,
      }}
    />
  </AbsoluteFill>
);

const DarkGround: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse 90% 80% at 50% 36%, #1B2C4B 0%, #0F1B31 52%, #070D19 100%)",
    }}
  />
);

const MapGround: React.FC<{ map: SceneMap }> = ({ map }) => (
  <AbsoluteFill style={{ backgroundColor: SEA }}>
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", overflow: "visible" }}
    >
      <path
        d={map.graticule}
        fill="none"
        stroke="rgba(110,120,125,0.16)"
        strokeWidth={0.8}
      />
      <path
        d={map.land}
        fill={LAND}
        stroke="rgba(120,100,70,0.55)"
        strokeWidth={0.8}
      />
      <path
        d={map.borders}
        fill="none"
        stroke={BORDER}
        strokeWidth={0.7}
        strokeOpacity={0.75}
      />
    </svg>
  </AbsoluteFill>
);

const Ground: React.FC<{ spec: SceneSpec }> = ({ spec }) => {
  const { map } = useScene();
  const steps: PhotoStep[] =
    spec.photos ??
    (spec.photo
      ? [{ photo: spec.photo, motion: spec.motion, focus: spec.focus }]
      : []);
  switch (spec.bg) {
    case "paper":
      return (
        <PaperGround photo={spec.photo} wash={spec.wash} focus={spec.focus} />
      );
    case "dark":
      return <DarkGround />;
    case "map":
      return <MapGround map={map!} />;
    case "photo":
      return (
        <AbsoluteFill style={{ backgroundColor: "#120D09" }}>
          <PhotoSequence steps={steps} start={0} full />
          {spec.dim ? (
            <AbsoluteFill
              style={{ backgroundColor: `rgba(14,10,6,${spec.dim})` }}
            />
          ) : null}
        </AbsoluteFill>
      );
    case "split": {
      const w = spec.width ?? 860;
      const left = spec.side !== "right";
      return (
        <AbsoluteFill>
          {spec.ground === "dark" ? <DarkGround /> : <PaperGround />}
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              width: w,
              left: left ? 0 : 1920 - w,
              overflow: "hidden",
              backgroundColor: "#120D09",
              boxShadow: "0 0 40px rgba(30,20,10,0.35)",
            }}
          >
            <PhotoSequence steps={steps} start={0} />
            {spec.dim ? (
              <AbsoluteFill
                style={{ backgroundColor: `rgba(14,10,6,${spec.dim})` }}
              />
            ) : null}
          </div>
        </AbsoluteFill>
      );
    }
  }
};

/** Lens vignette over the whole frame; it does not move with the camera. */
const Vignette: React.FC<{ spec: SceneSpec }> = ({ spec }) => {
  if (spec.bg === "photo") return <PhotoVignette />;
  const edge =
    spec.bg === "dark"
      ? "rgba(0,0,0,0.4)"
      : spec.bg === "map"
        ? "rgba(90,80,60,0.2)"
        : "rgba(120,88,48,0.22)";
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 78% 78% at 50% 50%, rgba(0,0,0,0) 58%, ${edge} 100%)`,
      }}
    />
  );
};

// ---------------------------------------------------------------- camera

const DRIFT = {
  map: { rate: 0.01, max: 0.2 },
  photo: { rate: 0, max: 0 },
  paper: { rate: 0.0045, max: 0.06 },
  dark: { rate: 0.0045, max: 0.06 },
  split: { rate: 0.0045, max: 0.06 },
} as const;

/** Where the camera looks at this frame: centre point and scale, kept inside the canvas. */
const cameraAt = (spec: SceneSpec, frame: number, shotStart: number) => {
  let cur = { x: 960, y: 540, s: 1 };
  let target = cur;
  for (const m of spec.moves ?? []) {
    const arrive = cueFrame(m, shotStart);
    const dur = m.dur ?? 40;
    const next = { x: m.x ?? target.x, y: m.y ?? target.y, s: m.s ?? target.s };
    const p = interpolate(frame, [arrive - dur, arrive], [0, 1], {
      ...clamp,
      easing: INOUT,
    });
    cur = {
      x: lerp(cur.x, next.x, p),
      y: lerp(cur.y, next.y, p),
      // zooms feel even when interpolated in log space
      s: Math.exp(lerp(Math.log(cur.s), Math.log(next.s), p)),
    };
    target = next;
  }
  const d =
    spec.drift === false
      ? { rate: 0, max: 0 }
      : { ...DRIFT[spec.bg], ...spec.drift };
  const drift =
    d.max > 0 ? d.max * (1 - Math.exp((-d.rate * frame) / 30 / d.max)) : 0;
  const s = cur.s * (1 + drift);
  let { x, y } = cur;
  if (s >= 1) {
    // never show anything outside the canvas
    x = Math.min(Math.max(x, 960 / s), 1920 - 960 / s);
    y = Math.min(Math.max(y, 540 / s), 1080 - 540 / s);
  }
  return { x, y, s };
};

// ---------------------------------------------------------------- drawing helpers

/** A straight or bowed stroke drawn up to `p` (0–1), with an optional arrowhead at its tip. */
const Stroke: React.FC<{
  from: XY;
  to: XY;
  bow?: number;
  p: number;
  color: string;
  width: number;
  dashed?: boolean;
  head?: boolean;
}> = ({ from, to, bow = 0, p, color, width, dashed, head }) => {
  if (p <= 0) return null;
  const [x0, y0] = from;
  const [x2, y2] = to;
  const len = Math.hypot(x2 - x0, y2 - y0) || 1;
  // control point off the middle, perpendicular to the chord
  const nx = (y2 - y0) / len;
  const ny = -(x2 - x0) / len;
  const cx = (x0 + x2) / 2 + nx * 2 * bow * len;
  const cy = (y0 + y2) / 2 + ny * 2 * bow * len;
  const at = (t: number): XY => [
    (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x2,
    (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y2,
  ];
  const headLen = head ? width * 3.4 + 8 : 0;
  // stop the line short of the tip so it does not poke through the head
  const tLine = Math.max(0, p - (headLen * 0.55) / len);
  const sub = (t: number) => {
    const [ex, ey] = at(t);
    return `M ${x0} ${y0} Q ${lerp(x0, cx, t)} ${lerp(y0, cy, t)} ${ex} ${ey}`;
  };
  const [tx, ty] = at(p);
  const dx = 2 * (1 - p) * (cx - x0) + 2 * p * (x2 - cx);
  const dy = 2 * (1 - p) * (cy - y0) + 2 * p * (y2 - cy);
  const angle = Math.atan2(dy, dx);
  const wing = (a: number): XY => [
    tx - headLen * Math.cos(angle + a),
    ty - headLen * Math.sin(angle + a),
  ];
  const [ax, ay] = wing(0.42);
  const [bx, by] = wing(-0.42);
  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
    >
      <path
        d={sub(head ? tLine : p)}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap={dashed ? "butt" : "round"}
        strokeDasharray={dashed ? `${width * 2.6} ${width * 2.2}` : undefined}
      />
      {head && p > 0.04 ? (
        <path
          d={`M ${tx} ${ty} L ${ax} ${ay} L ${bx} ${by} Z`}
          fill={color}
          stroke={color}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      ) : null}
    </svg>
  );
};

/** Numbers with thousands separators. */
const formatNumber = (v: number, decimals: number) => {
  const [int, dec] = Math.abs(v).toFixed(decimals).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (v < 0 ? "−" : "") + grouped + (dec ? "." + dec : "");
};

/** Absolute box for a text anchored at x with an alignment (and an optional wrap width). */
const anchorBox = (
  x: number,
  y: number,
  align: "left" | "center" | "right",
  w?: number,
): CSSProperties => {
  if (w) {
    return {
      position: "absolute",
      top: y,
      width: w,
      left: align === "left" ? x : align === "center" ? x - w / 2 : x - w,
    };
  }
  if (align === "left") return { position: "absolute", top: y, left: x };
  if (align === "right")
    return { position: "absolute", top: y, right: 1920 - x };
  return { position: "absolute", top: y, left: x - 1500, width: 3000 };
};

/** Characters typed so far, with a caret after the last one. Layout never shifts: untyped characters are only hidden. */
const Typed: React.FC<{
  text: string;
  shown: number;
  caret: number;
  color: string;
  underline?: string;
  underlineP?: number;
}> = ({ text, shown, caret, color, underline, underlineP = 0 }) => {
  const chars = Array.from(text);
  const uStart = underline
    ? Array.from(text.slice(0, Math.max(0, text.indexOf(underline)))).length
    : -1;
  const uEnd =
    underline && uStart >= 0 ? uStart + Array.from(underline).length : -1;
  return (
    <>
      {chars.map((ch, i) => {
        const inUnder = i >= uStart && i < uEnd;
        const style: CSSProperties = { opacity: i < shown ? 1 : 0 };
        if (inUnder && underlineP > 0) {
          // the underline sweeps across the phrase, one character after another
          const local = Math.min(
            1,
            Math.max(0, underlineP * (uEnd - uStart) - (i - uStart)),
          );
          Object.assign(style, {
            backgroundImage: `linear-gradient(${SHU}, ${SHU})`,
            backgroundRepeat: "no-repeat",
            backgroundSize: `${local * 100}% 3px`,
            backgroundPosition: "0 94%",
          });
        }
        const last = i === shown - 1 && caret > 0;
        return (
          <span
            key={i}
            style={{ ...style, position: last ? "relative" : undefined }}
          >
            {ch}
            {last ? (
              <span
                style={{
                  position: "absolute",
                  left: "100%",
                  top: "0.16em",
                  width: 3,
                  height: "1.05em",
                  marginLeft: 2,
                  backgroundColor: color,
                  opacity: caret,
                }}
              />
            ) : null}
          </span>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- items

type View<T> = React.FC<{ it: T; at: number }>;

const TextView: View<TextItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const { light } = useScene();
  const align = it.align ?? "left";
  const size = it.size ?? 56;
  const color = paint(it.color, fg(light));
  const p = ramp(frame, at, 14);
  const plain = !it.type && !it.reveal;
  const chars = Array.from(it.text);

  let body: React.ReactNode = it.text;
  if (it.type) {
    const speed = it.speed ?? 2.5;
    const shown = Math.max(
      0,
      Math.min(chars.length, Math.floor((frame - at) / speed) + 1),
    );
    const done = at + chars.length * speed;
    const caret =
      frame < done + 18
        ? 1
        : interpolate(frame, [done + 18, done + 28], [1, 0], clamp);
    body = <Typed text={it.text} shown={shown} caret={caret} color={color} />;
  } else if (it.reveal) {
    body = chars.map((ch, i) => {
      const start = at + random(`reveal-${it.text}-${i}`) * 20;
      const q = ramp(frame, start, 16);
      return (
        <span
          key={i}
          style={{
            opacity: q,
            filter: q < 1 ? `blur(${(1 - q) * 14}px)` : undefined,
          }}
        >
          {ch}
        </span>
      );
    });
  }
  if (it.band) {
    const band = paint(it.band === true ? undefined : it.band, YELLOW);
    const q = ramp(frame, at + 10, 16, INOUT);
    body = (
      <span
        style={{
          backgroundImage: `linear-gradient(${band}, ${band})`,
          backgroundRepeat: "no-repeat",
          backgroundSize: `${q * 100}% 0.42em`,
          backgroundPosition: "0 86%",
          boxDecorationBreak: "clone",
          WebkitBoxDecorationBreak: "clone",
        }}
      >
        {body}
      </span>
    );
  }
  return (
    <div
      lang="ja"
      style={{
        ...anchorBox(it.x, it.y, align, it.w),
        textAlign: align,
        fontFamily: it.font === "sans" ? SANS : MINCHO,
        fontWeight: it.weight ?? (it.font === "sans" ? 700 : 800),
        fontSize: size,
        lineHeight: it.lineHeight ?? 1.42,
        letterSpacing: `${it.tracking ?? 0.02}em`,
        color,
        whiteSpace: it.w ? "pre-line" : "pre",
        wordBreak: "auto-phrase",
        textShadow: fgShadow(light),
        opacity: plain ? p : 1,
        transform: plain && p < 1 ? `translateY(${(1 - p) * 16}px)` : undefined,
      }}
    >
      <span
        style={{ position: "relative", display: "inline-block", zIndex: 0 }}
      >
        {it.scrim ? (
          <span
            style={{
              position: "absolute",
              inset: `-${size * 1.2}px -${size * 1.8}px`,
              zIndex: -1,
              background:
                "radial-gradient(closest-side, rgba(12,8,4,0.55) 0%, rgba(12,8,4,0.36) 50%, rgba(12,8,4,0) 100%)",
              opacity: it.type || it.reveal ? p : 1,
            }}
          />
        ) : null}
        {body}
      </span>
    </div>
  );
};

const BoxView: View<BoxItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const { light } = useScene();
  const p = ramp(frame, at, 12);
  const color = paint(it.color, light ? NAVY : BRASS);
  const size = it.size ?? 40;
  // Dark fills (navy, green) keep light text in dark scenes too; dark text is only for brass/cream fills.
  const darkFill = it.color === "navy" || it.color === "green";
  const text = it.outline ? (light ? color : CREAM) : light || darkFill ? CREAM : DEEP;
  return (
    <div
      style={{
        position: "absolute",
        left: it.x,
        top: it.y,
        width: it.w,
        height: it.h,
        boxSizing: "border-box",
        borderRadius: it.radius ?? 10,
        backgroundColor: it.outline
          ? light
            ? "rgba(250,247,240,0.92)"
            : "rgba(10,14,24,0.55)"
          : color,
        border: it.outline
          ? `3px ${it.dashed ? "dashed" : "solid"} ${color}`
          : undefined,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        color: text,
        opacity: p,
        transform: p < 1 ? `scale(${0.96 + 0.04 * p})` : undefined,
      }}
    >
      {it.text ? (
        <div
          lang="ja"
          style={{
            fontFamily: MINCHO,
            fontWeight: 800,
            fontSize: size,
            lineHeight: 1.3,
            whiteSpace: "pre-line",
          }}
        >
          {it.text}
        </div>
      ) : null}
      {it.sub ? (
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: Math.round(size * 0.55),
            marginTop: 6,
            opacity: 0.85,
          }}
        >
          {it.sub}
        </div>
      ) : null}
    </div>
  );
};

const WebView: View<WebItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const { light, shotStart } = useScene();
  const when = (c: Cue) => (c.cue ? cueFrame(c, shotStart) : at + (c.delay ?? 0));
  const byId = new Map(it.nodes.map((n) => [n.id, n]));
  // which focus step is live, and how far it has faded in
  const steps = (it.focus ?? []).map((f) => ({ ids: f.ids, at: when(f) }));
  let lit: Set<string> | null = null;
  let prev: Set<string> | null = null;
  let k = 1;
  for (const st of steps) {
    if (frame < st.at) break;
    prev = lit;
    lit = st.ids.length ? new Set(st.ids) : null;
    k = ramp(frame, st.at, 14);
  }
  const level = (set: Set<string> | null, id: string) =>
    set === null || set.has(id) ? 1 : 0.22;
  const dim = (id: string) => level(prev, id) * (1 - k) + level(lit, id) * k;
  const ink = fg(light);
  return (
    <>
      {(it.edges ?? []).map((e, i) => {
        const a = byId.get(e.from);
        const b = byId.get(e.to);
        if (!a || !b) throw new Error(`web edge ${e.from}→${e.to}: unknown node`);
        const t0 = when(e);
        if (frame < t0) return null;
        const p = ramp(frame, t0, 20, INOUT);
        // stop at the rims, not the centres
        const ra = (a.r ?? 62) + 10;
        const rb = (b.r ?? 62) + (e.head ? 14 : 10);
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const ux = (b.x - a.x) / len;
        const uy = (b.y - a.y) / len;
        const from: XY = [a.x + ux * ra, a.y + uy * ra];
        const to: XY = [b.x - ux * rb, b.y - uy * rb];
        const o = Math.min(dim(e.from), dim(e.to));
        const color = paint(e.color, light ? SOFT : "rgba(251,246,236,0.7)");
        const bow = e.bow ?? 0;
        const mx = (from[0] + to[0]) / 2 + -uy * (bow * len * 1.0);
        const my = (from[1] + to[1]) / 2 + ux * (bow * len * 1.0);
        return (
          <AbsoluteFill key={`e${i}`} style={{ opacity: o }}>
            <Stroke
              from={from}
              to={to}
              bow={bow}
              p={p}
              color={color}
              width={4}
              dashed={e.dashed}
              head={e.head}
            />
            {e.label ? (
              <div
                style={{
                  ...anchorBox(mx, my - 20, "center", 600),
                  textAlign: "center",
                  opacity: ramp(frame, t0 + 12, 12),
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    padding: "2px 14px",
                    borderRadius: 6,
                    background: light ? "rgba(243,236,222,0.94)" : "rgba(12,22,40,0.88)",
                    fontFamily: SANS,
                    fontWeight: 700,
                    fontSize: 26,
                    whiteSpace: "nowrap",
                    color: paint(e.color, ink),
                  }}
                >
                  {e.label}
                </span>
              </div>
            ) : null}
          </AbsoluteFill>
        );
      })}
      {it.nodes.map((n) => {
        const t0 = when(n);
        if (frame < t0) return null;
        const p = ramp(frame, t0, 16);
        const r = n.r ?? 62;
        const color = paint(n.color, light ? NAVY : BRASS);
        return (
          <div
            key={n.id}
            style={{
              position: "absolute",
              left: n.x - r,
              top: n.y - r,
              width: r * 2,
              opacity: p * dim(n.id),
              transform: `scale(${0.85 + 0.15 * p})`,
              transformOrigin: `${r}px ${r}px`,
            }}
          >
            <div
              style={{
                width: r * 2,
                height: r * 2,
                borderRadius: "50%",
                overflow: "hidden",
                boxSizing: "border-box",
                border: `5px solid ${color}`,
                background: n.photo ? DEEP : color,
                boxShadow: "0 6px 22px rgba(0,0,0,0.28)",
              }}
            >
              {n.photo ? (
                <Img
                  src={staticFile(`line/photos/${n.photo}`)}
                  style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: n.focus ?? "50% 50%" }}
                />
              ) : null}
            </div>
            <div
              lang="ja"
              style={{
                position: "absolute",
                top: r * 2 + 10,
                left: r - 200,
                width: 400,
                textAlign: "center",
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: 38,
                lineHeight: 1.2,
                color: ink,
                textShadow: fgShadow(light),
              }}
            >
              {n.label}
              {n.sub ? (
                <div
                  style={{
                    fontWeight: 500,
                    fontSize: 30,
                    marginTop: 4,
                    color: fgSoft(light),
                  }}
                >
                  {n.sub}
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
    </>
  );
};

const ArrowView: View<ArrowItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const { light } = useScene();
  const p = ramp(frame, at, it.draw ?? 22, INOUT);
  const color = paint(it.color, light ? INK : CREAM);
  const [x0, y0] = it.from;
  const [x2, y2] = it.to;
  const len = Math.hypot(x2 - x0, y2 - y0) || 1;
  const bow = it.bow ?? 0;
  // label sits beside the middle of the curve, on the bowed side
  const side = bow >= 0 ? 1 : -1;
  const mx = (x0 + x2) / 2 + ((y2 - y0) / len) * (bow * len + side * 34);
  const my = (y0 + y2) / 2 - ((x2 - x0) / len) * (bow * len + side * 34);
  return (
    <>
      <Stroke
        from={it.from}
        to={it.to}
        bow={bow}
        p={p}
        color={color}
        width={it.width ?? 5}
        dashed={it.dashed}
        head
      />
      {it.label ? (
        <div
          style={{
            ...anchorBox(mx, my - 18, "center"),
            textAlign: "center",
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 26,
            color,
            textShadow: fgShadow(light),
            opacity: ramp(frame, at + (it.draw ?? 22) * 0.6, 12),
          }}
        >
          {it.label}
        </div>
      ) : null}
    </>
  );
};

const RuleView: View<RuleItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const { light } = useScene();
  const p = ramp(frame, at, it.draw ?? 18, INOUT);
  return (
    <Stroke
      from={it.from}
      to={it.to}
      p={p}
      color={paint(it.color, light ? INK : CREAM)}
      width={it.width ?? 2}
      dashed={it.dashed}
    />
  );
};

const hatchFill = (color: string) =>
  `repeating-linear-gradient(-45deg, ${color} 0px, ${color} 5px, transparent 5px, transparent 12px)`;

const BarView: View<BarItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const { light } = useScene();
  const grow = it.grow ?? 24;
  const p = ramp(frame, at, grow);
  const color = paint(it.color, light ? NAVY : BRASS);
  const up = (it.dir ?? "up") === "up";
  const len = it.h * p;
  const fill: CSSProperties = it.hatch
    ? {
        backgroundImage: hatchFill(color),
        border: `2px solid ${color}`,
        boxSizing: "border-box",
      }
    : { backgroundColor: color };
  const late = ramp(frame, at + grow * 0.7, 12);
  const labelStyle: CSSProperties = {
    fontFamily: SANS,
    fontWeight: 500,
    fontSize: 26,
    color: fgSoft(light),
    textShadow: fgShadow(light),
    whiteSpace: "pre",
  };
  const valueStyle: CSSProperties = {
    fontFamily: MINCHO,
    fontWeight: 800,
    fontSize: 38,
    color: fg(light),
    textShadow: fgShadow(light),
    whiteSpace: "pre",
    opacity: late,
  };
  return (
    <>
      {len > 0 ? (
        <div
          style={{
            position: "absolute",
            ...(up
              ? { left: it.x, top: it.y - len, width: it.w, height: len }
              : { left: it.x, top: it.y, width: len, height: it.w }),
            ...fill,
          }}
        />
      ) : null}
      {it.label ? (
        <div
          style={
            up
              ? {
                  ...anchorBox(it.x + it.w / 2, it.y + 12, "center"),
                  textAlign: "center",
                  ...labelStyle,
                  opacity: ramp(frame, at, 12),
                }
              : {
                  position: "absolute",
                  right: 1920 - it.x + 18,
                  top: it.y + it.w / 2 - 19,
                  ...labelStyle,
                  opacity: ramp(frame, at, 12),
                }
          }
        >
          {it.label}
        </div>
      ) : null}
      {it.value ? (
        <div
          style={
            up
              ? {
                  ...anchorBox(it.x + it.w / 2, it.y - it.h - 56, "center"),
                  textAlign: "center",
                  ...valueStyle,
                }
              : {
                  position: "absolute",
                  left: it.x + it.h + 16,
                  top: it.y + it.w / 2 - 27,
                  ...valueStyle,
                }
          }
        >
          {it.value}
        </div>
      ) : null}
    </>
  );
};

/** Squares a grid step applies to, in order. */
const stepCells = (s: GridStep, total: number) =>
  s.list ??
  Array.from(
    { length: Math.min(s.n ?? total, total - (s.from ?? 0)) },
    (_, i) => (s.from ?? 0) + i,
  );

const GridView: View<GridItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const { light, shotStart } = useScene();
  const cols = it.cols ?? 10;
  const rows = it.rows ?? 10;
  const cell = it.cell ?? 40;
  const gap = it.gap ?? 8;
  const total = cols * rows;
  const base = paint(it.color, light ? GREY : "rgba(251,246,236,0.22)");
  // each square's colour and offset after the steps that have reached it
  const cells = Array.from({ length: total }, () => ({
    color: base,
    dx: 0,
    dy: 0,
    fade: 1,
  }));
  for (const s of it.steps ?? []) {
    const start = s.cue ? cueFrame(s, shotStart) : at + (s.delay ?? 0);
    stepCells(s, total).forEach((index, rank) => {
      const c = cells[index];
      if (!c) return;
      const t = start + rank * (s.stagger ?? 0.6);
      if (s.out) {
        const q = ramp(frame, t, 18, INOUT);
        c.dx += s.out[0] * q;
        c.dy += s.out[1] * q;
        c.fade *= 1 - q;
      }
      if (s.color !== undefined && frame > t) {
        const next = paint(s.color, NAVY);
        c.color =
          frame >= t + 10
            ? next
            : interpolateColors(frame, [t, t + 10], [c.color, next]);
      }
    });
  }
  const place = (i: number) => {
    const col = it.order === "col" ? Math.floor(i / rows) : i % cols;
    const row = it.order === "col" ? i % rows : Math.floor(i / cols);
    return { left: it.x + col * (cell + gap), top: it.y + row * (cell + gap) };
  };
  const radius = Math.max(3, cell * 0.12);
  return (
    <>
      {it.slots === false ? null : (
        <div style={{ opacity: ramp(frame, at, 16) }}>
          {cells.map((_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                ...place(i),
                width: cell,
                height: cell,
                boxSizing: "border-box",
                borderRadius: radius,
                border: `1.5px solid ${light ? "rgba(39,35,31,0.16)" : "rgba(251,246,236,0.2)"}`,
              }}
            />
          ))}
        </div>
      )}
      {cells.map((c, i) => {
        const q = ramp(frame, at + i * (it.stagger ?? 0.35), 10);
        if (q <= 0 || c.fade <= 0) return null;
        const moved = c.dx !== 0 || c.dy !== 0 || q < 1;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              ...place(i),
              width: cell,
              height: cell,
              borderRadius: radius,
              backgroundColor: c.color,
              opacity: q * c.fade,
              transform: moved
                ? `translate(${c.dx}px, ${c.dy}px) scale(${0.6 + 0.4 * q})`
                : undefined,
            }}
          />
        );
      })}
    </>
  );
};

/** Photo card with a white border. */
const Card: React.FC<{
  photo: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate: number;
  at: number;
  caption?: string;
  focus?: string;
  motion?: Motion;
}> = ({ photo, x, y, w, h, rotate, at, caption, focus, motion }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 18);
  if (p <= 0) return null;
  const border = Math.round(Math.min(w, h) * 0.035) + 6;
  const bottom = caption ? border + 46 : border;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        boxSizing: "border-box",
        padding: `${border}px ${border}px ${bottom}px`,
        backgroundColor: "#FBF8F1",
        boxShadow:
          "0 18px 44px rgba(20,12,6,0.38), 0 2px 6px rgba(20,12,6,0.2)",
        opacity: p,
        transform:
          p < 1
            ? `translateY(${(1 - p) * -36}px) rotate(${rotate + (1 - p) * 4}deg) scale(${1 + (1 - p) * 0.04})`
            : `rotate(${rotate}deg)`,
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          backgroundColor: "#222",
        }}
      >
        <Photo file={photo} from={at} motion={motion} focus={focus} />
      </div>
      {caption ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: border - 2,
            height: 46,
            lineHeight: "46px",
            textAlign: "center",
            fontFamily: MINCHO,
            fontWeight: 800,
            fontSize: 28,
            color: INK,
          }}
        >
          {caption}
        </div>
      ) : null}
    </div>
  );
};

const CardView: View<CardItem> = ({ it, at }) => (
  <Card {...it} rotate={it.rotate ?? -2} at={at} />
);

/** Appear frames of the cards in a collage. */
const collageTimes = (it: CollageItem, at: number, shotStart: number) =>
  it.photos.map((p, i) =>
    p.cue
      ? cueFrame(p, shotStart)
      : at + (p.delay ?? 0) + i * (it.stagger ?? 12),
  );

// Card rectangles (as shares of the collage area) and tilts for 2, 3 and 4 photos.
const COLLAGE: Record<number, [number, number, number, number, number][]> = {
  2: [
    [0, 0.06, 0.56, 0.8, -4],
    [0.44, 0.16, 0.56, 0.8, 3],
  ],
  3: [
    [0, 0.2, 0.4, 0.7, -5],
    [0.3, 0, 0.4, 0.7, 2],
    [0.6, 0.24, 0.4, 0.7, -2],
  ],
  4: [
    [0, 0.02, 0.5, 0.48, -3],
    [0.5, 0, 0.5, 0.48, 2.5],
    [0.02, 0.52, 0.5, 0.48, 2],
    [0.48, 0.5, 0.5, 0.48, -2.5],
  ],
};

const CollageView: View<CollageItem> = ({ it, at }) => {
  const { shotStart } = useScene();
  const layout = COLLAGE[it.photos.length];
  if (!layout) throw new Error("A collage takes 2 to 4 photos");
  const times = collageTimes(it, at, shotStart);
  return (
    <>
      {it.photos.map((p, i) => {
        const [fx, fy, fw, fh, rot] = layout[i];
        return (
          <Card
            key={i}
            photo={p.photo}
            caption={p.caption}
            focus={p.focus}
            motion={p.motion ?? MOTIONS[i % MOTIONS.length]}
            x={it.x + fx * it.w}
            y={it.y + fy * it.h}
            w={fw * it.w}
            h={fh * it.h}
            rotate={rot}
            at={times[i]}
          />
        );
      })}
    </>
  );
};

const PhotosView: View<PhotosItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const full = it.w === undefined && it.h === undefined;
  return (
    <div
      style={{
        position: "absolute",
        left: it.x ?? 0,
        top: it.y ?? 0,
        width: it.w ?? 1920,
        height: it.h ?? 1080,
        overflow: "hidden",
        backgroundColor: "#120D09",
        opacity: ramp(frame, at, 14),
        boxShadow: full ? undefined : "0 14px 40px rgba(20,12,6,0.3)",
      }}
    >
      <PhotoSequence steps={it.list} start={at} fade={it.fade} full={full} />
      {it.dim ? (
        <AbsoluteFill style={{ backgroundColor: `rgba(14,10,6,${it.dim})` }} />
      ) : null}
      {full ? <PhotoVignette /> : null}
    </div>
  );
};

/** Text with one phrase marked in yellow, sweeping left to right. */
const Marked: React.FC<{ text: string; mark?: string; p: number }> = ({
  text,
  mark,
  p,
}) => {
  const i = mark ? text.indexOf(mark) : -1;
  if (!mark || i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <span
        style={{
          backgroundImage: `linear-gradient(${YELLOW}, ${YELLOW})`,
          backgroundRepeat: "no-repeat",
          backgroundSize: `${p * 100}% 0.5em`,
          backgroundPosition: "0 88%",
          boxDecorationBreak: "clone",
          WebkitBoxDecorationBreak: "clone",
        }}
      >
        {mark}
      </span>
      {text.slice(i + mark.length)}
    </>
  );
};

const ClipView: View<ClipItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 16);
  const size = it.size ?? 40;
  // Quote cards lean only a little (owner, Dec 2026: tilted quote cards should be subtle).
  const rotate = it.rotate ?? -0.3;
  return (
    <div
      style={{
        position: "absolute",
        left: it.x,
        top: it.y,
        width: it.w,
        boxSizing: "border-box",
        padding: "26px 34px 28px 38px",
        backgroundColor: "#FFFDF8",
        borderLeft: `8px solid ${paint(it.color, NAVY)}`,
        boxShadow: "0 16px 40px rgba(20,12,6,0.3)",
        opacity: p,
        transform: `translateY(${(1 - p) * 26}px) rotate(${rotate}deg)`,
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: 21,
          letterSpacing: "0.06em",
          color: SOFT,
        }}
      >
        {it.kicker}
      </div>
      <div
        lang="ja"
        style={{
          fontFamily: MINCHO,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.5,
          color: INK,
          marginTop: 10,
          wordBreak: "auto-phrase",
        }}
      >
        <Marked
          text={it.text}
          mark={it.mark}
          p={ramp(frame, at + 16 + (it.markDelay ?? 24), 18, INOUT)}
        />
      </div>
      {it.foot ? (
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: 19,
            color: SOFT,
            marginTop: 12,
          }}
        >
          {it.foot}
        </div>
      ) : null}
    </div>
  );
};

const LetterView: View<LetterItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const { shotStart } = useScene();
  const size = it.size ?? 46;
  const lh = Math.round(size * 1.8);
  const rotate = it.rotate ?? -0.3;
  const p = ramp(frame, at, 22);
  const chars = Array.from(it.text);
  const typeAt = at + 16;
  // keep pace with the voice: finish a little before the cue line ends
  let speed = it.speed ?? 3;
  if (it.speed === undefined && it.cue) {
    const line = lineTiming(it.cue);
    const end = line.start + line.duration - shotStart - 4;
    speed = Math.min(5, Math.max(1, (end - typeAt) / chars.length));
  }
  const shown = Math.max(
    0,
    Math.min(chars.length, Math.floor((frame - typeAt) / speed) + 1),
  );
  const done = typeAt + chars.length * speed;
  const caret =
    frame < typeAt
      ? 0
      : frame < done + 14
        ? 1
        : interpolate(frame, [done + 14, done + 24], [1, 0], clamp);
  const ruled = `repeating-linear-gradient(to bottom, rgba(0,0,0,0) 0px, rgba(0,0,0,0) ${lh - 2}px, rgba(96,120,160,0.22) ${lh - 2}px, rgba(96,120,160,0.22) ${lh}px)`;
  return (
    <div
      style={{
        position: "absolute",
        left: it.x,
        top: it.y,
        width: it.w,
        opacity: p,
        transform: `translateY(${(1 - p) * 150}px) rotate(${rotate + (1 - p) * 1}deg)`,
      }}
    >
      <div
        style={{
          position: "relative",
          boxSizing: "border-box",
          padding: `${size * 1.9}px ${size * 1.3}px ${size * 1.1}px`,
          // ruled lines where the text goes, plain paper around them
          backgroundImage: `${ruled}, linear-gradient(#FBF7EE, #FBF7EE)`,
          backgroundOrigin: "content-box, border-box",
          backgroundClip: "content-box, border-box",
          boxShadow:
            "0 26px 60px rgba(10,6,2,0.42), 0 2px 8px rgba(10,6,2,0.2)",
        }}
      >
        {it.head ? (
          <div
            style={{
              position: "absolute",
              left: size * 1.3,
              top: size * 0.8,
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: "0.12em",
              color: BRASS_ON_PAPER,
            }}
          >
            {it.head}
          </div>
        ) : null}
        <div
          lang="ja"
          style={{
            fontFamily: MINCHO,
            fontWeight: 500,
            fontSize: size,
            lineHeight: `${lh}px`,
            color: INK,
            wordBreak: "auto-phrase",
            whiteSpace: "pre-line",
          }}
        >
          <Typed
            text={it.text}
            shown={shown}
            caret={caret}
            color={INK}
            underline={it.underline}
            underlineP={ramp(frame, done + 8, 20, INOUT)}
          />
        </div>
        {it.sign ? (
          <div
            style={{
              height: lh,
              lineHeight: `${lh}px`,
              textAlign: "right",
              fontFamily: MINCHO,
              fontWeight: 500,
              fontSize: Math.round(size * 0.66),
              color: INK,
              opacity: ramp(frame, done + 12, 16),
            }}
          >
            {"― " + it.sign}
          </div>
        ) : null}
      </div>
      {it.foot ? (
        <div
          style={{
            marginTop: 16,
            textAlign: "right",
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: 20,
            color: "rgba(251,246,236,0.8)",
            textShadow: "0 1px 6px rgba(0,0,0,0.5)",
          }}
        >
          {it.foot}
        </div>
      ) : null}
    </div>
  );
};

const RingView: View<RingItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, it.draw ?? 20, INOUT);
  if (p <= 0) return null;
  // one loop and a little more, slightly widening, like a hand-drawn circle
  const a0 = (-110 * Math.PI) / 180;
  const pts = Array.from({ length: 81 }, (_, i) => {
    const a = a0 + (i / 80) * Math.PI * 2 * 1.07;
    const r = 1 + 0.05 * (i / 80);
    const tilt = (-4 * Math.PI) / 180;
    const ex = (it.w / 2) * r * Math.cos(a);
    const ey = (it.h / 2) * r * Math.sin(a);
    return [
      it.x + ex * Math.cos(tilt) - ey * Math.sin(tilt),
      it.y + ex * Math.sin(tilt) + ey * Math.cos(tilt),
    ];
  });
  const d =
    "M " + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ");
  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
    >
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke={paint(it.color, SHU)}
        strokeWidth={it.width ?? 5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="1 1"
        strokeDashoffset={1 - p}
      />
    </svg>
  );
};

const MarkView: View<MarkItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const { light } = useScene();
  const p = ramp(frame, at, 14, INOUT);
  return (
    <div
      style={{
        position: "absolute",
        left: it.x,
        top: it.y,
        width: it.w * p,
        height: it.h,
        borderRadius: 4,
        backgroundColor: paint(it.color, YELLOW),
        mixBlendMode: light ? "multiply" : undefined,
        opacity: light ? 1 : 0.85,
      }}
    />
  );
};

const VeilView: View<VeilItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        inset: -120,
        backgroundColor: paint(it.color, "#0E0A06"),
        opacity: (it.opacity ?? 0.5) * ramp(frame, at, 16, INOUT),
      }}
    />
  );
};

const ScrimView: View<ScrimItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const side = it.side ?? "bottom";
  const k = it.strength ?? 0.7;
  const reach = (it.size ?? 0.55) * 100;
  const dir = {
    bottom: "to top",
    top: "to bottom",
    left: "to right",
    right: "to left",
  }[side];
  return (
    <div
      style={{
        position: "absolute",
        inset: -60,
        background: `linear-gradient(${dir}, rgba(12,8,4,${k}) 0%, rgba(12,8,4,${k * 0.55}) ${reach * 0.45}%, rgba(12,8,4,0) ${reach}%)`,
        opacity: ramp(frame, at, 16, INOUT),
      }}
    />
  );
};

const CountView: View<CountItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const { light } = useScene();
  const q = ramp(frame, at, it.dur ?? 36, Easing.out(Easing.cubic));
  const value = lerp(it.from ?? 0, it.to, q);
  const align = it.align ?? "left";
  return (
    <div
      style={{
        ...anchorBox(it.x, it.y, align),
        textAlign: align,
        fontFamily: it.font === "sans" ? SANS : MINCHO,
        fontWeight: it.weight ?? 800,
        fontSize: it.size ?? 96,
        lineHeight: 1.2,
        fontVariantNumeric: "tabular-nums",
        color: paint(it.color, fg(light)),
        textShadow: fgShadow(light),
        whiteSpace: "pre",
        opacity: ramp(frame, at, 8),
      }}
    >
      {(it.prefix ?? "") + formatNumber(value, it.decimals ?? 0)}
      {it.suffix ? (
        <span style={{ fontSize: "0.5em", marginLeft: "0.08em" }}>
          {it.suffix}
        </span>
      ) : null}
    </div>
  );
};

const SourceView: View<SourceItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const { light } = useScene();
  return (
    <div
      style={{
        position: "absolute",
        right: 40,
        bottom: 28,
        fontFamily: SANS,
        fontWeight: 500,
        fontSize: 20,
        color: light ? SOFT : "rgba(251,246,236,0.72)",
        textShadow: light ? undefined : "0 1px 6px rgba(0,0,0,0.55)",
        opacity: ramp(frame, at, 12),
      }}
    >
      {"出典：" + it.text}
    </div>
  );
};

/** The house lower third: small sans label, a thin rule, a short Mincho line. */
const LowerView: View<LowerItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const { light } = useScene();
  const x = it.x ?? 120;
  const y = it.y ?? 836;
  const accent = light ? BRASS_ON_PAPER : BRASS;
  const rule = ramp(frame, at, 18, INOUT);
  const label = ramp(frame, at + 4, 12);
  const line = ramp(frame, at + 8, 14);
  return (
    <div style={{ position: "absolute", left: x, top: y, zIndex: 0 }}>
      {light ? null : (
        // a soft glow, not a box, so the small label reads on a bright photo
        <div
          style={{
            position: "absolute",
            left: -140,
            top: -70,
            width: (it.rule ?? 440) + 380,
            height: 300,
            zIndex: -1,
            background:
              "radial-gradient(closest-side, rgba(12,8,4,0.5) 0%, rgba(12,8,4,0.3) 55%, rgba(12,8,4,0) 100%)",
            opacity: rule,
          }}
        />
      )}
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: 22,
          letterSpacing: "0.22em",
          color: accent,
          textShadow: fgShadow(light),
          opacity: label,
        }}
      >
        {it.label}
      </div>
      <div
        style={{
          width: (it.rule ?? 440) * rule,
          height: 2,
          marginTop: 10,
          backgroundColor: accent,
        }}
      />
      <div
        lang="ja"
        style={{
          fontFamily: MINCHO,
          fontWeight: 800,
          fontSize: 54,
          lineHeight: 1.35,
          marginTop: 12,
          color: fg(light),
          whiteSpace: "pre",
          textShadow: fgShadow(light),
          opacity: line,
          transform: line < 1 ? `translateY(${(1 - line) * 12}px)` : undefined,
        }}
      >
        {it.text}
      </div>
    </div>
  );
};

const TimelineView: View<TimelineItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const { light, shotStart } = useScene();
  const color = paint(it.color, light ? INK : CREAM);
  const pos = (v: number) => it.x + ((v - it.from) / (it.to - it.from)) * it.w;
  const axis = ramp(frame, at, 26, INOUT);
  const when = (c: Cue) =>
    c.cue ? cueFrame(c, shotStart) : at + 16 + (c.delay ?? 0);
  const minor: number[] = [];
  if (it.minor)
    for (
      let v = Math.ceil(it.from / it.minor) * it.minor;
      v <= it.to;
      v += it.minor
    )
      minor.push(v);
  const ticks = it.ticks ?? [it.from, it.to];
  const small: CSSProperties = {
    fontFamily: SANS,
    fontWeight: 500,
    fontSize: GOTHIC ? 30 : 24,
    color: fgSoft(light),
    textShadow: fgShadow(light),
    textAlign: "center",
  };
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: it.x,
          top: it.y - 1.5,
          width: it.w * axis,
          height: 3,
          backgroundColor: color,
          opacity: 0.85,
        }}
      />
      {minor.map((v) => (
        <div
          key={`m${v}`}
          style={{
            position: "absolute",
            left: pos(v) - 1,
            top: it.y - 7,
            width: 2,
            height: 14,
            backgroundColor: color,
            opacity: 0.5 * ramp(frame, at + 10, 10),
          }}
        />
      ))}
      {ticks.map((v) => (
        <div
          key={`t${v}`}
          style={{
            ...anchorBox(pos(v), it.y + 16, "center"),
            ...small,
            opacity: ramp(frame, at + 12, 12),
          }}
        >
          {String(v)}
        </div>
      ))}
      {(it.spans ?? []).map((s, i) => {
        const t = when(s);
        const q = ramp(frame, t, 30, INOUT);
        const c = paint(s.color, light ? ORANGE : BRASS);
        const x0 = pos(s.from);
        const w = (pos(s.to) - x0) * q;
        return (
          <React.Fragment key={`s${i}`}>
            <div
              style={{
                position: "absolute",
                left: x0,
                top: it.y - 9,
                width: w,
                height: 18,
                borderRadius: 3,
                boxSizing: "border-box",
                ...(s.hatch
                  ? { backgroundImage: hatchFill(c), border: `2px solid ${c}` }
                  : { backgroundColor: c }),
              }}
            />
            {s.label ? (
              <div
                style={{
                  ...anchorBox((x0 + pos(s.to)) / 2, it.y + 22, "center"),
                  ...small,
                  color: c,
                  fontWeight: 700,
                  opacity: ramp(frame, t + 18, 12),
                }}
              >
                {s.label}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
      {(it.events ?? []).map((e, i) => {
        const t = when(e);
        const q = ramp(frame, t, 12);
        if (q <= 0) return null;
        const c = paint(e.color, light ? SHU : CREAM);
        const x = pos(e.at);
        const stem = 46;
        return (
          <React.Fragment key={`e${i}`}>
            <div
              style={{
                position: "absolute",
                left: x - 1,
                top: e.below ? it.y : it.y - stem * q,
                width: 2,
                height: stem * q,
                backgroundColor: c,
                opacity: 0.8,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: x - 10,
                top: it.y - 10,
                width: 20,
                height: 20,
                borderRadius: "50%",
                backgroundColor: c,
                border: `3px solid ${light ? PAPER : DEEP}`,
                boxSizing: "border-box",
                transform: q < 1 ? `scale(${q})` : undefined,
              }}
            />
            <div
              style={{
                ...anchorBox(
                  x,
                  e.below ? it.y + stem + 6 : it.y - stem - (e.sub ? 92 : 58),
                  "center",
                ),
                textAlign: "center",
                opacity: q,
                textShadow: fgShadow(light),
              }}
            >
              <div
                style={{
                  fontFamily: MINCHO,
                  fontWeight: 800,
                  fontSize: 38,
                  lineHeight: 1.3,
                  color: fg(light),
                  whiteSpace: "pre",
                }}
              >
                {e.label}
              </div>
              {e.sub ? (
                <div
                  style={{
                    fontFamily: SANS,
                    fontWeight: 500,
                    fontSize: GOTHIC ? 28 : 22,
                    color: fgSoft(light),
                    whiteSpace: "pre",
                    marginTop: 2,
                  }}
                >
                  {e.sub}
                </div>
              ) : null}
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};

const needMap = (map: SceneMap | undefined, kind: string) => {
  if (!map) throw new Error(`"${kind}" needs a map scene (bg: "map")`);
  return map;
};

const RegionView: View<RegionItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const map = needMap(useScene().map, "region");
  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
    >
      <path
        d={map.region(it.ids)}
        fill={paint(it.color, GREEN)}
        fillOpacity={(it.opacity ?? 0.82) * ramp(frame, at, 16, INOUT)}
        stroke={BORDER}
        strokeWidth={0.8}
        strokeOpacity={ramp(frame, at, 16)}
      />
    </svg>
  );
};

const halo = `0 0 4px ${PAPER}, 0 0 8px ${PAPER}, 0 0 14px ${PAPER}`;

/** Pins and their labels keep the same size on screen however far the camera zooms. */
const PinView: View<PinItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const { map: sceneMapData, zoom } = useScene();
  const map = needMap(sceneMapData, "pin");
  const [px, py] = map.project(it.at);
  // everything below is drawn around (0, 0), then placed and counter-scaled
  const x = 0;
  const y = 0;
  const color = paint(it.color, SHU);
  const q = ramp(frame, at, 12, Easing.out(Easing.back(2)));
  const pulse = ramp(frame, at, 26, Easing.out(Easing.quad));
  const label = ramp(frame, at + 6, 12);
  const side = it.side ?? "right";
  const box: CSSProperties =
    side === "right"
      ? { position: "absolute", left: x + 22, top: y - 30 }
      : side === "left"
        ? { position: "absolute", right: 22, top: y - 30, textAlign: "right" }
        : {
            ...anchorBox(
              x,
              side === "top" ? y - (it.sub ? 104 : 72) : y + 20,
              "center",
            ),
            textAlign: "center",
          };
  return (
    <div
      style={{
        position: "absolute",
        left: px,
        top: py,
        width: 0,
        height: 0,
        transformOrigin: "0 0",
        transform: zoom !== 1 ? `scale(${1 / zoom})` : undefined,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: x - 30,
          top: y - 30,
          width: 60,
          height: 60,
          borderRadius: "50%",
          border: `3px solid ${color}`,
          boxSizing: "border-box",
          opacity: pulse < 1 ? (1 - pulse) * 0.8 : 0,
          transform: `scale(${0.3 + 0.9 * pulse})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x - 11,
          top: y - 11,
          width: 22,
          height: 22,
          borderRadius: "50%",
          backgroundColor: color,
          border: "3.5px solid #FFFDF6",
          boxSizing: "border-box",
          boxShadow: "0 2px 6px rgba(40,30,20,0.35)",
          transform: q < 1 ? `scale(${Math.max(0, q)})` : undefined,
        }}
      />
      {it.label ? (
        <div style={{ ...box, opacity: label }}>
          <div
            style={{
              fontFamily: MINCHO,
              fontWeight: 800,
              fontSize: 40,
              lineHeight: 1.3,
              color: INK,
              textShadow: halo,
              whiteSpace: "pre",
            }}
          >
            {it.label}
          </div>
          {it.sub ? (
            <div
              style={{
                fontFamily: SANS,
                fontWeight: GOTHIC ? 700 : 500,
                fontSize: GOTHIC ? 30 : 22,
                color: GOTHIC ? INK : SOFT,
                textShadow: halo,
                whiteSpace: "pre",
              }}
            >
              {it.sub}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

const RouteView: View<RouteItem> = ({ it, at }) => {
  const frame = useCurrentFrame();
  const { map: sceneMapData, zoom } = useScene();
  const map = needMap(sceneMapData, "route");
  const p = ramp(frame, at, it.draw ?? 50, INOUT);
  const from = map.project(it.from);
  const end = map.project(it.to);
  // an arrowhead stops just short of the place, so the pin there stays clear
  const back = it.head
    ? 20 / zoom / (Math.hypot(end[0] - from[0], end[1] - from[1]) || 1)
    : 0;
  const to: XY = [
    end[0] - (end[0] - from[0]) * back,
    end[1] - (end[1] - from[1]) * back,
  ];
  return (
    <Stroke
      from={from}
      to={to}
      bow={it.bow ?? 0.22}
      p={p}
      color={paint(it.color, SHU)}
      // the same weight on screen however far the camera zooms
      width={(it.width ?? 5) / zoom}
      dashed={!it.solid}
      head={it.head}
    />
  );
};

const ItemView: React.FC<{ item: Item }> = ({ item }) => {
  const frame = useCurrentFrame();
  const { shotStart } = useScene();
  const at = cueFrame(item, shotStart);
  const end = untilFrame(item, shotStart);
  const out =
    end === Infinity ? 1 : interpolate(frame, [end, end + 10], [1, 0], clamp);
  if (frame < at - 1 || out <= 0) return null;
  const body = (() => {
    switch (item.kind) {
      case "text":
        return <TextView it={item} at={at} />;
      case "box":
        return <BoxView it={item} at={at} />;
      case "arrow":
        return <ArrowView it={item} at={at} />;
      case "web":
        return <WebView it={item} at={at} />;
      case "rule":
        return <RuleView it={item} at={at} />;
      case "bar":
        return <BarView it={item} at={at} />;
      case "grid":
        return <GridView it={item} at={at} />;
      case "card":
        return <CardView it={item} at={at} />;
      case "collage":
        return <CollageView it={item} at={at} />;
      case "photos":
        return <PhotosView it={item} at={at} />;
      case "clip":
        return <ClipView it={item} at={at} />;
      case "letter":
        return <LetterView it={item} at={at} />;
      case "ring":
        return <RingView it={item} at={at} />;
      case "mark":
        return <MarkView it={item} at={at} />;
      case "veil":
        return <VeilView it={item} at={at} />;
      case "scrim":
        return <ScrimView it={item} at={at} />;
      case "count":
        return <CountView it={item} at={at} />;
      case "source":
        return <SourceView it={item} at={at} />;
      case "lower":
        return <LowerView it={item} at={at} />;
      case "timeline":
        return <TimelineView it={item} at={at} />;
      case "region":
        return <RegionView it={item} at={at} />;
      case "pin":
        return <PinView it={item} at={at} />;
      case "route":
        return <RouteView it={item} at={at} />;
    }
  })();
  // no wrapper at full opacity, so marks can still blend with the paper
  return out < 1 ? (
    <AbsoluteFill style={{ opacity: out }}>{body}</AbsoluteFill>
  ) : (
    body
  );
};

/** Sources and lower thirds are always fixed; everything else only when asked. */
const isFixed = (it: Item) =>
  it.kind === "source" ||
  (it.kind === "lower" ? it.fixed !== false : Boolean(it.fixed));

// ---------------------------------------------------------------- the scene

export const SceneView: React.FC<{ spec: SceneSpec; shotStart: number }> = ({
  spec,
  shotStart,
}) => {
  const frame = useCurrentFrame();
  const map = spec.bg === "map" ? sceneMap(needMapView(spec)) : undefined;
  const cam = cameraAt(spec, frame, shotStart);
  const ctx: Ctx = { shotStart, light: sceneIsLight(spec), map, zoom: cam.s };
  // With will-change, Chrome rasterises the layer once and then only scales the bitmap:
  // slow drifts stay smooth (no glyph jitter), but after a real zoom the text would go soft.
  // So the layer is rebuilt each time the scale has moved by about 4% (stills never show this).
  const raster = Math.floor(Math.log(cam.s) / Math.log(1.04));
  return (
    <SceneCtx.Provider value={ctx}>
      <AbsoluteFill
        style={{
          overflow: "hidden",
          backgroundColor: spec.bg === "paper" ? PAPER : "#0B0907",
        }}
      >
        <AbsoluteFill
          key={raster}
          style={{
            transformOrigin: "0 0",
            transform: `translate(${960 - cam.x * cam.s}px, ${540 - cam.y * cam.s}px) scale(${cam.s})`,
            willChange: "transform",
          }}
        >
          <Ground spec={spec} />
          {spec.items.map((it, i) =>
            isFixed(it) ? null : <ItemView key={i} item={it} />,
          )}
        </AbsoluteFill>
        <Vignette spec={spec} />
        {spec.items.map((it, i) =>
          isFixed(it) ? <ItemView key={i} item={it} /> : null,
        )}
      </AbsoluteFill>
    </SceneCtx.Provider>
  );
};

const needMapView = (spec: SceneSpec) => {
  if (!spec.map) throw new Error('bg "map" needs `map: {center, scale}`');
  return spec.map;
};
