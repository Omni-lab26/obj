import React from "react";
import { Easing, Img, interpolate, random, staticFile } from "remotion";

/** Look (see research/buffett/short/SPEC.md): three worlds, one ink, one red pencil. */
export const C = {
  paper: "#ECE7DC",
  paperShade: "#D9D2C3",
  ink: "#15171B",
  gray: "#8C8F94",
  rule: "#BDB6A6",
  red: "#C4312A",
  green: "#0E2A22",
  greenSq: "#2E5446",
  bond: "#6F8796",
  white: "#FFFFFF",
};
export const GOTHIC = "'Plotline Gothic', 'Noto Sans JP', sans-serif";
export const MINCHO = "'Shippori Mincho', serif";

/** Entries: long decelerating tail. Camera: eased at both ends. Exits and dives: accelerating. */
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const INOUT = Easing.inOut(Easing.cubic);
export const IN = Easing.in(Easing.poly(4));

/** 0→1 between `start` and `start + dur`, clamped and eased. */
export const prog = (f: number, start: number, dur: number, ease = OUT) =>
  interpolate(f, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A round black outline as a ring of shadows (the series' caption style on photos). */
export const outline = (r = 0.07, color = "#000", n = 24) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return `${(Math.cos(a) * r).toFixed(3)}em ${(Math.sin(a) * r).toFixed(3)}em 0 ${color}`;
  }).join(", ");

type Entry = "blur" | "wipe" | "land" | "type" | "ink";
/**
 * Text that enters when its cue frame comes, then holds still.
 * blur: chunks sharpen one after another (headlines). wipe: revealed left to right (labels).
 * land: drops in slightly large and settles (numbers). type: one character a frame (quotes).
 * ink: grey to full ink (a word that becomes important).
 */
export const Txt: React.FC<{
  f: number;
  at: number;
  children: string;
  entry?: Entry;
  style?: React.CSSProperties;
  out?: number;
  outDur?: number;
}> = ({ f, at, children, entry = "blur", style, out, outDur = 10 }) => {
  const gone = out === undefined ? 0 : prog(f, out, outDur, IN);
  if (gone >= 1) return null;
  // before its cue the text keeps its place (hidden), so nothing below it jumps when it arrives
  const base: React.CSSProperties = {
    fontFamily: GOTHIC,
    fontWeight: 800,
    lineHeight: 1.25,
    ...style,
    ...(f < at - 1 ? { visibility: "hidden" as const } : {}),
  };
  const fade = 1 - gone;
  if (entry === "blur") {
    const chunks = children.split("|");
    return (
      <div style={base}>
        {chunks.map((c, i) => {
          const p = prog(f, at + i * 3, 9);
          return (
            <span key={i} style={{ opacity: p * fade, filter: `blur(${(1 - p) * 8}px)` }}>
              {c}
            </span>
          );
        })}
      </div>
    );
  }
  if (entry === "type") {
    const n = Math.floor(Math.max(0, f - at) * 1.5);
    const shown = children.replace(/\|/g, "");
    return (
      <div style={{ ...base, opacity: fade }}>
        <span>{shown.slice(0, n)}</span>
        <span style={{ opacity: 0 }}>{shown.slice(n)}</span>
      </div>
    );
  }
  if (entry === "wipe") {
    const p = prog(f, at, 12);
    return (
      <div style={{ ...base, opacity: fade, clipPath: `inset(-20% ${(1 - p) * 100}% -20% 0)` }}>
        {children.replace(/\|/g, "")}
      </div>
    );
  }
  if (entry === "ink") {
    const p = prog(f, at, 14);
    return (
      <div style={{ ...base, opacity: mix(0.25, 1, p) * fade }}>{children.replace(/\|/g, "")}</div>
    );
  }
  // land: spring-like settle without bounce in opacity
  const p = prog(f, at, 14);
  const s = interpolate(prog(f, at, 16, Easing.bezier(0.34, 1.3, 0.64, 1)), [0, 1], [1.18, 1]);
  return (
    <div style={{ ...base, opacity: Math.min(1, p * 2) * fade, transform: `scale(${s})`, transformOrigin: "left bottom" }}>
      {children.replace(/\|/g, "")}
    </div>
  );
};

/** A full-bleed photo with a slow push (1.0 → 1.08 over its span). */
export const Photo: React.FC<{
  src: string;
  f: number;
  from: number;
  to: number;
  pos?: string;
  dim?: number;
  zoom?: [number, number];
  style?: React.CSSProperties;
}> = ({ src, f, from, to, pos = "50% 40%", dim = 0, zoom = [1, 1.08], style }) => {
  const s = interpolate(f, [from, to], zoom, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", ...style }}>
      <Img
        src={staticFile(`line/photos/${src}`)}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${s})` }}
      />
      {dim > 0 && <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${dim})` }} />}
    </div>
  );
};

/** Photo credit: small, bottom right, on a soft dark backing. */
export const Credit: React.FC<{ children: string; dark?: boolean }> = ({ children, dark = true }) => (
  <div
    style={{
      position: "absolute",
      right: 28,
      bottom: 22,
      fontFamily: GOTHIC,
      fontWeight: 500,
      fontSize: 28,
      color: dark ? "rgba(255,255,255,0.92)" : C.ink,
      background: dark ? "rgba(0,0,0,0.45)" : "rgba(236,231,220,0.85)",
      padding: "4px 12px",
      borderRadius: 4,
    }}
  >
    {children}
  </div>
);

/** Source line for a number scene, bottom left. */
export const Source: React.FC<{ children: string; dark?: boolean; f: number; at: number; bottom?: number }> = ({
  children,
  dark,
  f,
  at,
  bottom = 26,
}) => (
  <div
    style={{
      position: "absolute",
      left: 60,
      bottom,
      fontFamily: GOTHIC,
      fontWeight: 500,
      fontSize: 28,
      color: dark ? "rgba(255,255,255,0.95)" : "rgba(21,23,27,0.72)",
      background: dark ? "rgba(0,0,0,0.5)" : undefined,
      padding: dark ? "4px 12px" : undefined,
      borderRadius: 4,
      opacity: prog(f, at, 12),
    }}
  >
    出典：{children}
  </div>
);

/** A red-pencil ellipse drawn around a point (centre cx, cy; radii rx, ry). Slightly open, hand-made. */
export const PencilRing: React.FC<{ f: number; at: number; cx: number; cy: number; rx: number; ry: number; w?: number; dur?: number }> = ({
  f,
  at,
  cx,
  cy,
  rx,
  ry,
  w = 7,
  dur = 14,
}) => {
  const p = prog(f, at, dur, Easing.inOut(Easing.quad));
  if (p <= 0) return null;
  // a spiral-ish ellipse that overshoots its start a little, like a hand
  const pts: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const a = -2.2 + (i / 64) * Math.PI * 2.15;
    const k = 1 + 0.05 * Math.sin(i / 9);
    pts.push(`${(cx + Math.cos(a) * rx * k).toFixed(1)},${(cy + Math.sin(a) * ry * (2 - k)).toFixed(1)}`);
  }
  return (
    <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width={1920} height={1080}>
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke={C.red}
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        strokeDasharray="100 120"
        strokeDashoffset={100 - p * 100}
        opacity={0.92}
      />
    </svg>
  );
};

/** A red-pencil underline from x1 to x2 at y. */
export const PencilLine: React.FC<{ f: number; at: number; x1: number; x2: number; y: number; w?: number }> = ({
  f,
  at,
  x1,
  x2,
  y,
  w = 7,
}) => {
  const p = prog(f, at, 10, Easing.inOut(Easing.quad));
  if (p <= 0) return null;
  return (
    <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width={1920} height={1080}>
      <path
        d={`M${x1},${y + 3} Q${(x1 + x2) / 2},${y - 5} ${x2},${y + 1}`}
        fill="none"
        stroke={C.red}
        strokeWidth={w}
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray="100 120"
        strokeDashoffset={100 - p * 100}
      />
    </svg>
  );
};

/** Film grain and a soft vignette on top of everything (kept faint: it must survive H.264). */
export const Finish: React.FC<{ f: number; vignette?: number }> = ({ f, vignette = 0.28 }) => {
  const x = Math.floor(random(`gx${f}`) * 400);
  const y = Math.floor(random(`gy${f}`) * 400);
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 75% 70% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,${vignette}) 100%)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: -400,
          backgroundImage: `url(${staticFile("line/grain.jpg")})`,
          backgroundPosition: `${x}px ${y}px`,
          mixBlendMode: "overlay",
          opacity: 0.16,
          pointerEvents: "none",
        }}
      />
    </>
  );
};
