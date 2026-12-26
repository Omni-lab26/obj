import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import credits from "../line/credits.json";
import { GOTHIC, LOAN, NO_SHOW, NO_SUBS, SCENEDEMO, TALKY } from "./episode";
import "../line/fonts";
import { GraphView } from "./Graphs";
import { EN, script, t, voiceDir, voiceSeconds } from "./lang";
import { MapView } from "./Maps";
import { SHOTS } from "./episodes";
import {
  SceneSpec,
  SceneView,
  sceneCornerIsLight,
  sceneIsLight,
  scenePhotos,
  isVideo,
  scenePhotoWindows,
} from "./Scene";
import { Overlay, Shot } from "./shots";
import {
  ACCENT,
  HOST,
  INK,
  MINCHO,
  NIGHT,
  outline,
  READER,
  SANS,
  tone,
  U,
} from "./theme";
import {
  allLines,
  CROSS,
  lineTiming,
  ShotTiming,
  shotTimings,
} from "./timeline";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const photoCredits = credits as Record<string, string>;
/** Photographer and licence; the English version uses ASCII brackets. */
const credit = (photo: string) =>
  EN
    ? photoCredits[photo].replace("（", " (").replace("）", ")")
    : photoCredits[photo];
/** Big words are sized in layout units; long English words are capped so they fit. */
const bigSize = (o: { text: string; size?: number }) => {
  const size = (o.size ?? 15) * U;
  return EN ? Math.min(size, 1050 / (t(o.text).length * 0.56)) : size;
};
// The scene demo is silent: its manifest only estimates line lengths.
const hasAudio: Record<string, number> = SCENEDEMO ? {} : voiceSeconds;
const SHADOW = GOTHIC
  ? `${outline()}, 0 0.06em 0.12em rgba(0,0,0,0.4)`
  : "0 2px 24px rgba(0,0,0,0.7), 0 0 4px rgba(0,0,0,0.55)";

/** Full-bleed photograph that drifts slowly for the whole shot. */
const Photo: React.FC<{ shot: Shot; length: number }> = ({ shot, length }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, length], [0, 1], clamp);
  const move = shot.move ?? "in";
  const scale =
    move === "in" ? 1.04 + 0.1 * p : move === "out" ? 1.14 - 0.1 * p : 1.12;
  const x =
    move === "left" ? 2.4 - 4.8 * p : move === "right" ? -2.4 + 4.8 * p : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: NIGHT }}>
      <Img
        src={staticFile(`line/photos/${shot.photo ?? "towers_pink.jpg"}`)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: shot.focus ?? "50% 50%",
          scale: String(scale),
          translate: `${x}% 0%`,
        }}
      />
    </AbsoluteFill>
  );
};

const Veil: React.FC<{ dim?: number }> = ({ dim = 0 }) => (
  <>
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(6,9,20,0.4) 0%, rgba(6,9,20,0) 24%, rgba(6,9,20,0) 40%, rgba(6,9,20,0.66) 72%, rgba(6,9,20,0.9) 100%)",
      }}
    />
    {dim > 0 ? (
      <AbsoluteFill style={{ backgroundColor: `rgba(6,9,20,${dim})` }} />
    ) : null}
  </>
);

/** Three dots in the corner: one fills in for each stop already visited. */
const Trail: React.FC<{ filled: number }> = ({ filled }) => (
  <div
    style={{
      position: "absolute",
      right: 6 * U,
      top: 5 * U,
      display: "flex",
      alignItems: "center",
    }}
  >
    {[0, 1, 2].map((i) => (
      <React.Fragment key={i}>
        {i > 0 ? (
          <div
            style={{
              width: 3.4 * U,
              height: 5,
              backgroundColor: i < filled ? ACCENT : "rgba(255,255,255,0.4)",
            }}
          />
        ) : null}
        <div
          style={{
            width: 1.8 * U,
            height: 1.8 * U,
            borderRadius: "50%",
            border: `4px solid ${i < filled ? ACCENT : INK}`,
            boxSizing: "border-box",
            backgroundColor: i < filled ? ACCENT : "transparent",
          }}
        />
      </React.Fragment>
    ))}
  </div>
);

const Tag: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      left: 7 * U,
      top: 4.4 * U,
      fontFamily: SANS,
      fontWeight: 800,
      fontSize: 30,
      letterSpacing: "0.08em",
      color: NIGHT,
      backgroundColor: ACCENT,
      padding: "8px 22px",
      borderRadius: 10,
    }}
  >
    {text}
  </div>
);

const Credit: React.FC<{ photo: string }> = ({ photo }) =>
  photoCredits[photo] ? (
    <div
      style={{
        position: "absolute",
        right: 3 * U,
        bottom: 2 * U,
        fontFamily: SANS,
        fontSize: 19,
        color: "rgba(255,255,255,0.55)",
        textShadow: "0 1px 6px rgba(0,0,0,0.6)",
      }}
    >
      {t("写真：") + credit(photo)}
    </div>
  ) : null;

/** Credits of the photos on screen in a scene, top right, following the photos as they come and go. */
const SceneCredits: React.FC<{ spec: SceneSpec; shotStart: number }> = ({
  spec,
  shotStart,
}) => {
  const frame = useCurrentFrame();
  const names = Array.from(
    new Set(
      scenePhotoWindows(spec, shotStart)
        .filter((w) => frame >= w.from && frame < w.to && photoCredits[w.photo])
        .map((w) => t(isVideo(w.photo) ? "映像：" : "写真：") + credit(w.photo)),
    ),
  );
  if (names.length === 0) return null;
  const light = sceneCornerIsLight(spec);
  return (
    <div
      style={{
        position: "absolute",
        right: 34,
        top: 24,
        textAlign: "right",
        fontFamily: SANS,
        fontSize: 18,
        lineHeight: 1.5,
        color: light ? "rgba(60,48,36,0.62)" : "rgba(255,255,255,0.66)",
        textShadow: light ? "none" : "0 1px 6px rgba(0,0,0,0.6)",
      }}
    >
      {names.map((n) => (
        <div key={n}>{n}</div>
      ))}
    </div>
  );
};

/** A single large word or number in colour, with the source underneath. */
const Big: React.FC<{
  o: Extract<Overlay, { kind: "big" }>;
  shotStart: number;
}> = ({ o, shotStart }) => {
  const frame = useCurrentFrame();
  const at = lineTiming(o.at).start - shotStart + (o.delay ?? 0);
  const p = interpolate(frame, [at, at + 22], [0, 1], {
    ...clamp,
    easing: EASE,
  });
  const color = tone(o.tone);
  return (
    <>
      <AbsoluteFill
        style={{
          opacity: p,
          background:
            "linear-gradient(270deg, rgba(6,9,20,0.9) 0%, rgba(6,9,20,0.74) 42%, rgba(6,9,20,0) 78%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 8 * U,
          top: (o.top ?? 13) * U,
          textAlign: "right",
          color: INK,
          opacity: p,
          translate: `0px ${(1 - p) * 24}px`,
          textShadow: SHADOW,
        }}
      >
        {o.lead ? (
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44 }}>
            {t(o.lead)}
          </div>
        ) : null}
        <div
          style={{
            fontFamily: MINCHO,
            fontWeight: 800,
            fontSize: bigSize(o),
            lineHeight: 1.12,
            letterSpacing: "0.03em",
            color,
            whiteSpace: "nowrap",
          }}
        >
          {t(o.text)}
          {o.unit ? (
            <span style={{ fontSize: "0.38em", marginLeft: "0.1em" }}>
              {o.unit}
            </span>
          ) : null}
        </div>
        <div
          style={{
            height: 14,
            marginTop: 10,
            marginLeft: "auto",
            borderRadius: 7,
            backgroundColor: color,
            width: `${interpolate(frame, [at + 8, at + 34], [0, 100], { ...clamp, easing: EASE })}%`,
          }}
        />
        {o.caption ? (
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 500,
              fontSize: 27,
              marginTop: 16,
              color: "rgba(255,255,255,0.9)",
            }}
          >
            {t(o.caption)}
          </div>
        ) : null}
      </div>
    </>
  );
};

/** Chapter card: the stop number on a block of the host colour. */
const Chapter: React.FC<{ o: Extract<Overlay, { kind: "chapter" }> }> = ({
  o,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [8, 34], [0, 1], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill
      style={{ justifyContent: "center", paddingLeft: 9 * U, color: INK }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4 * U,
          opacity: p,
          translate: `${(1 - p) * -40}px 0px`,
        }}
      >
        {o.no ? (
          <div
            style={{
              width: 19 * U,
              height: 19 * U,
              borderRadius: 2.4 * U,
              backgroundColor: ACCENT,
              color: NIGHT,
              fontFamily: MINCHO,
              fontWeight: 800,
              fontSize: 15 * U,
              lineHeight: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {o.no}
          </div>
        ) : (
          <div
            style={{
              width: 1.4 * U,
              height: 17 * U,
              borderRadius: U,
              backgroundColor: ACCENT,
              flexShrink: 0,
            }}
          />
        )}
        <div style={{ textShadow: SHADOW }}>
          {o.kicker ? (
            <div
              style={{
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: 3 * U,
                letterSpacing: "0.2em",
                color: ACCENT,
                marginBottom: 0.6 * U,
              }}
            >
              {t(o.kicker)}
            </div>
          ) : null}
          <div
            style={{
              fontFamily: MINCHO,
              fontWeight: 800,
              fontSize: 8 * U,
              lineHeight: 1.35,
              whiteSpace: "pre-line",
            }}
          >
            {t(o.title)}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Who is hosting today. */
const HostCard: React.FC<{
  o: Extract<Overlay, { kind: "host" }>;
  shotStart: number;
}> = ({ o, shotStart }) => {
  const frame = useCurrentFrame();
  const at = lineTiming(o.at).start - shotStart + (o.delay ?? 0);
  const p = interpolate(frame, [at, at + 22], [0, 1], {
    ...clamp,
    easing: EASE,
  });
  return (
    <div
      style={{
        position: "absolute",
        right: 7 * U,
        top: 12 * U,
        opacity: p,
        translate: `${(1 - p) * 60}px 0px`,
        backgroundColor: ACCENT,
        color: NIGHT,
        borderRadius: 2 * U,
        padding: `${1.6 * U}px ${3 * U}px ${2 * U}px`,
        boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 34,
          letterSpacing: "0.16em",
        }}
      >
        今日の担当
      </div>
      <div
        style={{
          fontFamily: MINCHO,
          fontWeight: 800,
          fontSize: 7.4 * U,
          lineHeight: 1.2,
        }}
      >
        {HOST.name}
      </div>
    </div>
  );
};

/** A sourced quotation: who said it, the Japanese rendering, and the original words. */
const QuoteCard: React.FC<{
  o: Extract<Overlay, { kind: "quote" }>;
  shotStart: number;
}> = ({ o, shotStart }) => {
  const frame = useCurrentFrame();
  const line = lineTiming(o.at);
  const at = line.start - shotStart;
  const card = interpolate(frame, [10, 34], [0, 1], { ...clamp, easing: EASE });
  // The words come up in the pause before the voice, the way a caption precedes a clip.
  const said = interpolate(frame, [at - 16, at + 2], [0, 1], {
    ...clamp,
    easing: EASE,
  });
  const text = line.chunks.map((c) => c.text).join(EN ? " " : "");
  return (
    <div
      style={{
        position: "absolute",
        left: 7 * U,
        right: 7 * U,
        top: 10 * U,
        boxSizing: "border-box",
        padding: "36px 56px 34px 150px",
        borderRadius: 30,
        backgroundColor: "rgba(9,13,28,0.92)",
        border: "2px solid rgba(255,255,255,0.16)",
        borderLeft: `14px solid ${ACCENT}`,
        boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
        color: INK,
        opacity: card,
        translate: `0px ${(1 - card) * 30}px`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 44,
          top: 6,
          fontFamily: MINCHO,
          fontWeight: 800,
          fontSize: 190,
          lineHeight: 1,
          color: ACCENT,
        }}
      >
        {"“"}
      </div>
      <div
        style={{
          fontFamily: MINCHO,
          fontWeight: 800,
          fontSize: 54,
          lineHeight: 1.25,
        }}
      >
        {t(o.name)}
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: 28,
          color: "rgba(255,255,255,0.8)",
          marginTop: 6,
        }}
      >
        {t(o.role)}
      </div>
      <div style={{ opacity: said, translate: `0px ${(1 - said) * 16}px` }}>
        {o.about ? (
          <div
            style={{
              display: "inline-block",
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 26,
              color: NIGHT,
              backgroundColor: "rgba(255,255,255,0.86)",
              padding: "3px 16px",
              borderRadius: 8,
              marginTop: 26,
            }}
          >
            {t(o.about)}
          </div>
        ) : null}
        <div
          lang={EN ? "en" : "ja"}
          style={{
            fontFamily: MINCHO,
            fontWeight: 800,
            fontSize: 66,
            lineHeight: 1.45,
            marginTop: o.about ? 12 : 30,
            wordBreak: "auto-phrase",
            textWrap: "balance",
          }}
        >
          {EN ? "\u201C" + text + "\u201D" : "「" + text + "」"}
        </div>
        {EN || !o.original ? null : (
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 500,
              fontStyle: "italic",
              fontSize: 27,
              lineHeight: 1.5,
              color: "rgba(255,255,255,0.72)",
              marginTop: 18,
            }}
          >
            {"“" + o.original + "”"}
          </div>
        )}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 30,
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: 24,
            color: "rgba(255,255,255,0.72)",
            marginTop: 20,
          }}
        >
          <span>
            {EN
              ? t(o.source)
              : o.source + (o.original ? "　日本語訳は番組によるもの" : "")}
          </span>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: "50%",
                backgroundColor: READER.accent,
              }}
            />
            {EN
              ? "Read aloud by a narrator, not the speaker's own voice"
              : "読み上げ：" + READER.name}
          </span>
        </div>
      </div>
    </div>
  );
};

/** Closing card. It comes up with the first line of the last shot (in a scene shot, with its last line). */
const EndCard: React.FC<{
  shotStart: number;
  first: string;
  /** Over a paper scene: dark ink instead of white */
  light?: boolean;
  /** Over a photo scene: darken the bottom so the small print reads */
  scrim?: boolean;
}> = ({ shotStart, first, light, scrim }) => {
  const frame = useCurrentFrame();
  const at = lineTiming(first).start - shotStart;
  const p = interpolate(frame, [at, at + 30], [0, 1], {
    ...clamp,
    easing: EASE,
  });
  const photos = SHOTS.flatMap((s) =>
    s.scene ? scenePhotos(s.scene) : s.photo && !s.map ? [s.photo] : [],
  );
  const drawnMap = SHOTS.some((s) => s.map || s.scene?.bg === "map");
  const used = Array.from(new Set(photos.map((f) => credit(f))))
    .filter(Boolean)
    .join(EN ? " / " : "　／　");
  return (
    <AbsoluteFill
      style={{ color: light ? "#27231F" : INK, textShadow: light ? "none" : SHADOW }}
    >
      {scrim ? (
        <AbsoluteFill
          style={{
            opacity: p,
            background:
              "linear-gradient(to top, rgba(10,7,4,0.78) 0%, rgba(10,7,4,0.4) 14%, rgba(10,7,4,0) 30%)",
          }}
        />
      ) : null}
      {NO_SHOW ? null : (
      <div
        style={{ position: "absolute", left: 7 * U, top: 12 * U, opacity: p }}
      >
        <div
          style={{
            fontFamily: MINCHO,
            fontWeight: 800,
            fontSize: 11 * U,
            lineHeight: 1.1,
          }}
        >
          Plotline
        </div>
        <div
          style={{
            display: "inline-block",
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 3.2 * U,
            marginTop: 1.4 * U,
            color: NIGHT,
            backgroundColor: ACCENT,
            padding: "6px 24px",
            borderRadius: 10,
            textShadow: "none",
          }}
        >
          {t("バラバラのニュースを、1本の線に。")}
        </div>
      </div>
      )}
      <div
        style={{
          position: "absolute",
          left: 7 * U,
          right: 7 * U,
          bottom: 3 * U,
          fontFamily: SANS,
          fontSize: 15,
          lineHeight: 1.55,
          color: light ? "rgba(39,35,31,0.72)" : "rgba(255,255,255,0.72)",
          opacity: p,
        }}
      >
        <div
          style={{
            fontSize: 20,
            color: light ? "rgba(39,35,31,0.9)" : "rgba(255,255,255,0.9)",
          }}
        >
          {TALKY
            ? (script.disclaimer ??
              "※この動画は特定の金融商品の売買を勧めるものではありません。　※写真は資料写真です。")
            : LOAN
            ? "※この動画は特定の金融商品をすすめるものではありません。　※計算はすべて仮の条件です。銀行や契約によって決まりは違います。　※写真は資料写真です。"
            : t(
                "※この動画は特定の金融商品の売買を勧めるものではありません。　※写真は資料写真で、ニュースの現場を写したものではありません。",
              )}
        </div>
        <div style={{ marginTop: 6 }}>
          {TALKY
            ? "音声：" +
              HOST.credit +
              (drawnMap ? "　／　地図：Natural Earth" : "") +
              (used ? (photos.some(isVideo) ? "　／　写真・映像：" : "　／　写真：") : "")
            : LOAN
            ? "音声：" + HOST.credit + "　／　写真："
            : EN
            ? "Voice: Kokoro TTS / Map: Natural Earth / Photos: "
            : "音声：" +
              HOST.credit +
              "、" +
              READER.credit +
              "　／　地図：Natural Earth　／　写真："}
          {used}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{ shot: Shot; timing: ShotTiming }> = ({
  shot,
  timing,
}) => {
  const frame = useCurrentFrame();
  const o = shot.overlay;
  const opacity =
    timing.index === 0
      ? interpolate(frame, [0, 24], [0, 1], clamp)
      : interpolate(frame, [0, CROSS], [0, 1], clamp);
  if (shot.scene) {
    // A drawn scene replaces the photo, map, veil and overlays; only the end card stays.
    const last = shot.lines[shot.lines.length - 1];
    return (
      <AbsoluteFill style={{ opacity }}>
        <SceneView spec={shot.scene} shotStart={timing.start} />
        <SceneCredits spec={shot.scene} shotStart={timing.start} />
        {o?.kind === "end" ? (
          <EndCard
            shotStart={timing.start}
            first={last}
            light={sceneIsLight(shot.scene)}
            scrim={!sceneIsLight(shot.scene)}
          />
        ) : null}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ opacity }}>
      {shot.map ? (
        <MapView
          spec={shot.map}
          length={timing.duration + CROSS}
          shotStart={timing.start}
        />
      ) : (
        <Photo shot={shot} length={timing.duration + CROSS} />
      )}
      <Veil dim={shot.dim} />
      {shot.tag ? <Tag text={t(shot.tag)} /> : null}
      {shot.trail !== undefined ? <Trail filled={shot.trail} /> : null}
      {o?.kind === "big" ? <Big o={o} shotStart={timing.start} /> : null}
      {o?.kind === "graph" ? (
        <GraphView graph={o.graph} shotStart={timing.start} />
      ) : null}
      {o?.kind === "chapter" ? <Chapter o={o} /> : null}
      {o?.kind === "quote" ? (
        <QuoteCard o={o} shotStart={timing.start} />
      ) : null}
      {o?.kind === "host" && !EN ? (
        <HostCard o={o} shotStart={timing.start} />
      ) : null}
      {o?.kind === "end" ? (
        <EndCard shotStart={timing.start} first={shot.lines[0]} />
      ) : null}
      {shot.map || !shot.photo || o?.kind === "end" ? null : (
        <Credit photo={shot.photo} />
      )}
    </AbsoluteFill>
  );
};

/** The spoken sentence, a phrase at a time. Words wrapped in *asterisks* take the host colour. */
const Phrase: React.FC<{ text: string; length: number; high?: boolean }> = ({
  text,
  length,
  high,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      lang={EN ? "en" : "ja"}
      style={{
        position: "absolute",
        left: 7 * U,
        right: 16 * U,
        bottom: (high ? 21 : 6.4) * U,
        // Subtitle face (owner's reference, 2026-12-11): bold gothic, white, thick black outline.
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: (EN ? 4.3 : 5.0) * U,
        lineHeight: 1.45,
        letterSpacing: "0.02em",
        color: "#FFFFFF",
        textShadow: `${outline(0.09)}, 0 0.06em 0.12em rgba(0,0,0,0.4)`,
        wordBreak: "auto-phrase",
        textWrap: "balance",
        opacity: interpolate(
          frame,
          [0, 5, length - 4, length],
          [0, 1, 1, 0],
          clamp,
        ),
      }}
    >
      {text.split("*").map((part, i) =>
        i % 2 === 1 ? (
          <span
            key={i}
            style={{
              color: ACCENT,
              fontWeight: 800,
              // short highlights stay on one line
              whiteSpace: part.length <= (EN ? 18 : 8) ? "nowrap" : undefined,
            }}
          >
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </div>
  );
};

/** Soft grain and vignette so the stills feel filmed rather than pasted. */
const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const step = Math.floor(frame / 2);
  return (
    <>
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.16 }}>
        <Img
          src={staticFile("line/grain.jpg")}
          style={{
            position: "absolute",
            width: 2100,
            height: 1200,
            maxWidth: "none",
            left: -((step * 37) % 170),
            top: -((step * 53) % 110),
          }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.3) 100%)",
        }}
      />
    </>
  );
};

const silent = new Set(
  SHOTS.flatMap((s) =>
    s.overlay?.kind === "chapter"
      ? s.lines
      : s.overlay?.kind === "quote"
        ? [s.overlay.at]
        : [],
  ),
);
// The line that hands over to a quotation: its subtitle leaves when the voice
// stops, so it is gone before the quoted words come up on the card.
const handover = new Set(
  SHOTS.flatMap((s) => {
    if (s.overlay?.kind !== "quote") return [];
    const i = s.lines.indexOf(s.overlay.at);
    return i > 0 ? [s.lines[i - 1]] : [];
  }),
);
const raised = new Set(
  SHOTS.flatMap((s) => (s.overlay?.kind === "end" ? s.lines : [])),
);

export const TalkFilm: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: NIGHT }}>
      {shotTimings.map((timing) => (
        <Sequence
          key={timing.index}
          name={`Shot ${timing.index + 1}`}
          from={timing.start}
          durationInFrames={timing.duration + CROSS}
        >
          <ShotView shot={SHOTS[timing.index]} timing={timing} />
        </Sequence>
      ))}
      {/* Scene episodes grade their own photos; the moving grain would shimmer over still text. */}
      {TALKY ? null : <Grain />}
      {allLines().map((line) => (
        <React.Fragment key={line.id}>
          {hasAudio[line.id] ? (
            <Sequence
              name={`Voice ${line.id}`}
              from={line.start}
              durationInFrames={line.duration + 15}
              layout="none"
            >
              <Audio src={staticFile(`${voiceDir}/${line.id}.m4a`)} />
            </Sequence>
          ) : null}
          {NO_SUBS || silent.has(line.id)
            ? null
            : line.chunks.map((chunk) => {
                const to = handover.has(line.id)
                  ? Math.min(chunk.to, line.start + line.duration + 6)
                  : chunk.to;
                return (
                  <Sequence
                    key={chunk.from}
                    name={`Sub ${line.id}`}
                    from={chunk.from}
                    durationInFrames={to - chunk.from}
                  >
                    <Phrase
                      text={chunk.text}
                      length={to - chunk.from}
                      high={raised.has(line.id)}
                    />
                  </Sequence>
                );
              })}
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};
