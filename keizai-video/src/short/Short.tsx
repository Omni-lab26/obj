import React from "react";
import { Audio, Video } from "@remotion/media";
import { AbsoluteFill, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import "../line/fonts";
import {
  C,
  Credit,
  Finish,
  GOTHIC,
  IN,
  INOUT,
  MINCHO,
  mix,
  OUT,
  outline,
  PencilLine,
  PencilRing,
  Photo,
  prog,
  Source,
  Txt,
} from "./kit";
import { cue, END_START, line, LINES, TOTAL } from "./timeline";

const L = (id: string) => line(id);
const W = 1920;
const H = 1080;

/* ───────────────────────── geometry shared between shots ───────────────────────── */

// The will page, in page units, and the camera that zooms on Article 9.
const PAGE = { w: 860, h: 1180 };
const CLAUSE_Y = [700, 736, 772, 808]; // the four lines of Article 9 (page units)
const CLAUSE_X = [70, 790];
const ZOOM = 2; // at full zoom the clause is 1440 px wide
const ZOOM_ORIGIN = { x: 960 - 430 * ZOOM, y: 540 - 760 * ZOOM };

// The 90/10 bar the clause becomes.
const BAR = { x: 240, y: 470, w: 1440, h: 100 };
const BAR90 = BAR.w * 0.9;

// The 500-square grid (S&P500).
const COLS = 25;
const ROWS = 20;
const GX = 110;
const GY = 90;
const CW = (W - GX * 2) / COLS; // 68
const CH = (H - GY * 2) / ROWS; // 45
const SQ = { w: CW - 10, h: CH - 10 };
const cell = (i: number) => ({ x: GX + (i % COLS) * CW + 5, y: GY + Math.floor(i / COLS) * CH + 5 });
const BRK = 12 * COLS + 15; // the square that stands for Berkshire
const LIT = [
  { i: BRK, label: "会社" },
  { i: 3 * COLS + 5, label: "株の票" },
  { i: 15 * COLS + 7, label: "わたしたちのお金" },
];

/* ───────────────────────── 1. hook: photo → will → Article 9 ───────────────────────── */

const WillPage: React.FC<{ f: number; ringAt: number; lineAt: number }> = ({ f, ringAt, lineAt }) => {
  const articles = [
    { n: "第7条", y: 300, lines: 5 },
    { n: "第8条", y: 500, lines: 3 },
    { n: "第9条", y: 650, lines: 0 },
    { n: "第10条", y: 880, lines: 4 },
  ];
  return (
    <div
      style={{
        position: "absolute",
        width: PAGE.w,
        height: PAGE.h,
        background: "#F7F4EC",
        boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
      }}
    >
      <div style={{ position: "absolute", left: 70, top: 80, fontFamily: MINCHO, fontWeight: 800, fontSize: 64, color: C.ink }}>
        遺言
      </div>
      <div style={{ position: "absolute", left: 72, top: 170, fontFamily: MINCHO, fontWeight: 500, fontSize: 28, color: C.gray }}>
        Last Will and Testament
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 225, height: 2, background: C.rule }} />
      {articles.map((a) => (
        <React.Fragment key={a.n}>
          <div style={{ position: "absolute", left: 70, top: a.y, fontFamily: MINCHO, fontWeight: 800, fontSize: 32, color: C.ink }}>
            {a.n}
          </div>
          {Array.from({ length: a.lines }, (_, k) => (
            <div
              key={k}
              style={{
                position: "absolute",
                left: 70,
                top: a.y + 52 + k * 30,
                width: k === a.lines - 1 ? 420 + random(a.n + k) * 200 : 720,
                height: 12,
                borderRadius: 6,
                background: "#CFC8B8",
              }}
            />
          ))}
        </React.Fragment>
      ))}
      {CLAUSE_Y.map((y, k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: CLAUSE_X[0],
            top: y,
            width: k === 3 ? 460 : 720,
            height: 14,
            borderRadius: 7,
            background: "#9F9886",
          }}
        />
      ))}
      <div style={{ position: "absolute", left: 70, bottom: 50, fontFamily: GOTHIC, fontWeight: 500, fontSize: 24, color: C.gray }}>
        説明のためのイメージ（遺言の実物ではありません）
      </div>
      {/* red pencil, drawn in page units */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080 }}>
        <PencilRing f={f} at={ringAt} cx={118} cy={672} rx={78} ry={36} w={5} />
        <PencilLine f={f} at={lineAt} x1={70} x2={790} y={828} w={4} />
      </div>
    </div>
  );
};

const Hook: React.FC<{ f: number }> = ({ f }) => {
  const slideAt = cue("a02", "遺言") - 8;
  const zoomAt = L("a05").start - 4;
  const ringAt = cue("a05", "第9条");
  const lineAt = cue("a05", "不思議な一文");
  const slide = prog(f, slideAt, 22);
  const zoom = prog(f, zoomAt, 40, INOUT);
  // page: rests right of centre, tilted, then the camera pushes in on Article 9
  const restX = mix(1700, 1260, slide);
  const restY = 70;
  const restS = 0.7;
  const s = mix(restS, ZOOM, zoom);
  const x = mix(restX, ZOOM_ORIGIN.x, zoom);
  const y = mix(restY, ZOOM_ORIGIN.y, zoom);
  const rot = mix(mix(4, -1.5, slide), 0, zoom);
  const photoFade = prog(f, zoomAt + 6, 30);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - photoFade }}>
        <Photo src="bf3_buffett_2015.jpg" f={f} from={0} to={zoomAt + 30} pos="60% 30%" zoom={[1.04, 1.12]} />
        <div style={{ position: "absolute", left: 90, bottom: 170, color: C.white, textShadow: outline(0.06) }}>
          <Txt f={f} at={cue("a02", "12月1日")} entry="wipe" style={{ fontSize: 52, fontWeight: 500 }}>
            12月1日　96歳で死去
          </Txt>
          <Txt f={f} at={cue("a02", "ウォーレン")} style={{ fontSize: 96 }}>
            ウォーレン・|バフェット
          </Txt>
        </div>
        <Credit>写真：U.S. International Trade Administration（Public Domain）</Credit>
        <Source f={f} at={cue("a02", "12月1日")} dark bottom={76}>
          バークシャーの発表（2026年12月1日）
        </Source>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transformOrigin: "0 0",
          transform: `translate(${x}px, ${y}px) scale(${s}) rotate(${rot}deg)`,
          opacity: slide > 0 ? 1 : 0,
        }}
      >
        <WillPage f={f} ringAt={ringAt} lineAt={lineAt} />
      </div>
      <div style={{ position: "absolute", left: 60, bottom: 26, fontFamily: GOTHIC, fontWeight: 500, fontSize: 30, color: "rgba(21,23,27,0.75)", opacity: prog(f, zoomAt + 20, 12) }}>
        説明のためのイメージ（遺言の実物ではありません）
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── 2. the clause becomes the 90/10 bar ───────────────────────── */

const Bar: React.FC<{ f: number }> = ({ f }) => {
  const t0 = L("a07").start - 2;
  const m = prog(f, t0, 18, INOUT); // four lines merge into one bar
  const fill90 = prog(f, cue("a07", "90%"), 16);
  const fill10 = prog(f, cue("a07", "10%"), 16);
  const shatterAt = L("a09").end + 4;
  const sh = f >= shatterAt;
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      {/* the clause lines in screen space, merging */}
      {!sh &&
        CLAUSE_Y.map((py, k) => {
          const sx = ZOOM_ORIGIN.x + CLAUSE_X[0] * ZOOM;
          const sy = ZOOM_ORIGIN.y + py * ZOOM;
          const sw = (k === 3 ? 460 : 720) * ZOOM;
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                left: mix(sx, BAR.x, m),
                top: mix(sy, BAR.y, m),
                width: mix(sw, BAR.w, m),
                height: mix(28, BAR.h, m),
                borderRadius: mix(14, 4, m),
                background: "#9F9886",
                opacity: k === 0 ? 1 : 1 - m,
              }}
            />
          );
        })}
      {!sh && (
        <>
          <div style={{ position: "absolute", left: BAR.x, top: BAR.y, width: BAR90 * fill90, height: BAR.h, background: C.ink }} />
          <div
            style={{
              position: "absolute",
              left: BAR.x + BAR90,
              top: BAR.y,
              width: (BAR.w - BAR90) * fill10,
              height: BAR.h,
              background: C.bond,
            }}
          />
        </>
      )}
      <div style={{ position: "absolute", left: BAR.x, top: BAR.y - 250, color: C.ink, opacity: 1 - prog(f, shatterAt, 10, IN) }}>
        <Txt f={f} at={cue("a07", "90%")} entry="land" style={{ fontSize: 220, lineHeight: 1 }}>
          約90%
        </Txt>
      </div>
      <div style={{ position: "absolute", left: BAR.x, top: BAR.y + BAR.h + 26, color: C.ink, opacity: 1 - prog(f, shatterAt, 10, IN) }}>
        <Txt f={f} at={cue("a07", "S&P500")} entry="wipe" style={{ fontSize: 44, fontWeight: 500, color: C.gray }}>
          S&P500の
        </Txt>
        <Txt f={f} at={cue("a07", "インデックスファンド")} entry="wipe" style={{ fontSize: 72 }}>
          インデックスファンド
        </Txt>
        <Txt f={f} at={cue("a07", "手数料")} entry="wipe" style={{ fontSize: 40, fontWeight: 500, color: C.gray, marginTop: 6 }}>
          手数料の安いもの
        </Txt>
      </div>
      <div
        style={{
          position: "absolute",
          left: BAR.x + BAR90 - 40,
          top: BAR.y + BAR.h + 26,
          width: 420,
          marginLeft: -160,
          textAlign: "right",
          color: C.bond,
          opacity: 1 - prog(f, shatterAt, 10, IN),
        }}
      >
        <Txt f={f} at={cue("a07", "10%")} entry="land" style={{ fontSize: 72, transformOrigin: "right top" }}>
          約10%
        </Txt>
        <Txt f={f} at={cue("a07", "国債")} entry="wipe" style={{ fontSize: 40, fontWeight: 500 }}>
          米国債（満期2年以内）
        </Txt>
      </div>
      <div style={{ position: "absolute", left: BAR.x, top: 90, color: C.gray }}>
        <Txt f={f} at={L("a07").start + 4} entry="wipe" out={cue("a09", "株を選ぶ人") - 8} style={{ fontSize: 44, fontWeight: 500 }}>
          奥さんのための信託の預け方
        </Txt>
      </div>
      {/* a09: the stock picker, and the turn to "not picking" */}
      <div style={{ position: "absolute", left: BAR.x, top: 50, display: "flex", alignItems: "center", gap: 28, opacity: 1 - prog(f, shatterAt, 10, IN) }}>
        <div
          style={{
            width: 150,
            height: 150,
            borderRadius: 75,
            overflow: "hidden",
            opacity: prog(f, cue("a09", "株を選ぶ人") - 4, 12),
            transform: `scale(${mix(0.9, 1, prog(f, cue("a09", "株を選ぶ人") - 4, 14))})`,
          }}
        >
          <Img src={staticFile("line/photos/bf3_buffett_2015.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "62% 22%" }} />
        </div>
        <Txt f={f} at={cue("a09", "株を選ぶ人")} entry="blur" style={{ fontSize: 64, color: C.ink }}>
          世界一有名な「株を選ぶ人」
        </Txt>
      </div>
      <div style={{ position: "absolute", left: BAR.x + 820, top: BAR.y - 120, color: C.red, opacity: 1 - prog(f, shatterAt, 10, IN) }}>
        <Txt f={f} at={cue("a09", "選ばない投資")} entry="land" style={{ fontSize: 84 }}>
          ＝ 選ばない投資
        </Txt>
      </div>
      <Grid f={f} from={shatterAt} />
      {!sh && <Source f={f} at={cue("a07", "90%")}>バフェットの遺言 第9条（2024年7月署名、2026年12月11日提出）</Source>}
    </AbsoluteFill>
  );
};

/* ───────────────────────── 3. the 500 squares ───────────────────────── */

/** The 90% block breaks into 500 squares that fly to a full-screen grid; the ground turns green. */
const Grid: React.FC<{ f: number; from: number; diveAt?: number }> = ({ f, from, diveAt }) => {
  if (f < from) return null;
  const ground = prog(f, from + 6, 26, INOUT);
  const lightAt = cue("a12", "あちこちに");
  const brkAt = L("a12").end - 30;
  const dive = diveAt === undefined ? 0 : prog(f, diveAt, 26, IN);
  const push = interpolate(f, [from + 30, diveAt ?? from + 300], [1, 1.05], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const b = cell(BRK);
  const bc = { x: b.x + SQ.w / 2, y: b.y + SQ.h / 2 };
  const scale = push * Math.exp(Math.log(40) * dive);
  // keep Berkshire's square fixed while diving; move it to the centre as we go
  const tx = mix(0, W / 2 - bc.x, prog(f, diveAt ?? 1e9, 26, INOUT));
  const ty = mix(0, H / 2 - bc.y, prog(f, diveAt ?? 1e9, 26, INOUT));
  return (
    <AbsoluteFill style={{ background: `rgba(14,42,34,${ground})` }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${bc.x}px ${bc.y}px`, transform: `translate(${tx}px, ${ty}px) scale(${scale})` }}>
        {Array.from({ length: 500 }, (_, i) => {
          const sx = BAR.x + (i % 50) * (BAR90 / 50);
          const sy = BAR.y + Math.floor(i / 50) * (BAR.h / 10);
          const g = cell(i);
          const d = Math.floor(random(`d${i}`) * 16);
          const p = prog(f, from + d, 26, INOUT);
          const lit = LIT.find((q) => q.i === i);
          const litP = lit ? prog(f, lightAt + LIT.indexOf(lit) * 6, 12) : 0;
          const isB = i === BRK;
          const paperP = isB ? prog(f, (diveAt ?? 1e9) - 6, 16) : 0;
          const base = p < 1 ? C.ink : C.greenSq;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: mix(sx, g.x, p),
                top: mix(sy, g.y, p),
                width: mix(BAR90 / 50 - 1, SQ.w, p),
                height: mix(BAR.h / 10 - 1, SQ.h, p),
                borderRadius: 3,
                background: paperP > 0 ? C.paper : litP > 0 ? C.paper : base,
                opacity: paperP > 0 ? 1 : mix(1, 0.85, p) * (dive > 0 && !isB ? 1 - dive : 1),
                outline: litP > 0 ? `${4 * litP}px solid ${C.red}` : undefined,
              }}
            />
          );
        })}
      </div>
      {/* headline over the grid */}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - prog(f, (diveAt ?? 1e9) - 24, 10, IN) }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", color: C.white, textShadow: outline(0.06, C.green) }}>
          <Txt f={f} at={cue("a11", "この人が")} style={{ fontSize: 96 }} out={L("a12").start - 6}>
            この人が、|いなくなったあと
          </Txt>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", color: C.white, textShadow: outline(0.06, C.green) }}>
          <Txt f={f} at={cue("a12", "自分がいなくても")} style={{ fontSize: 96 }}>
            いなくても|回る|仕組み
          </Txt>
        </div>
        {LIT.map((q, k) => {
          const c = cell(q.i);
          const at = lightAt + k * 6;
          const right = c.x > W / 2;
          return (
            <div
              key={q.i}
              style={{
                position: "absolute",
                left: right ? undefined : c.x + SQ.w + 16,
                right: right ? W - c.x + 16 : undefined,
                top: c.y - 4,
                color: C.white,
                textShadow: outline(0.07, C.green),
              }}
            >
              <Txt f={f} at={at + 4} entry="wipe" style={{ fontSize: 40 }}>
                {q.label}
              </Txt>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: cell(BRK).x - 440, top: cell(BRK).y + 54, color: C.white, textShadow: outline(0.07, C.green), textAlign: "right", width: 500, whiteSpace: "nowrap" }}>
          <Txt f={f} at={brkAt} entry="wipe" style={{ fontSize: 34, fontWeight: 500 }}>
            バークシャー・ハサウェイ
          </Txt>
        </div>
        <div style={{ position: "absolute", left: GX, top: 26, color: "rgba(255,255,255,0.8)" }}>
          <Txt f={f} at={from + 20} entry="wipe" style={{ fontSize: 34, fontWeight: 500 }}>
            S&P500：アメリカの代表的な500社を、選ばずにまるごと
          </Txt>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── 4. inside the company, then the votes ───────────────────────── */

const Circle: React.FC<{ src: string; size: number; pos?: string; style?: React.CSSProperties }> = ({ src, size, pos = "50% 30%", style }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, overflow: "hidden", flexShrink: 0, ...style }}>
    <Img src={staticFile(`line/photos/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
  </div>
);

const Box: React.FC<{ f: number; at: number; x: number; y: number; w: number; h: number; dashed?: boolean; color?: string; children?: React.ReactNode }> = ({
  f,
  at,
  x,
  y,
  w,
  h,
  dashed,
  color = C.ink,
  children,
}) => {
  const p = prog(f, at, 16, INOUT);
  if (p <= 0) return null;
  const per = 2 * (w + h);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <rect
          x={2}
          y={2}
          width={w - 4}
          height={h - 4}
          rx={10}
          fill="none"
          stroke={color}
          strokeWidth={4}
          strokeDasharray={dashed ? "14 12" : `${per} ${per}`}
          strokeDashoffset={dashed ? 0 : per * (1 - p)}
          opacity={dashed ? p : 1}
        />
      </svg>
      {children}
    </div>
  );
};

const Company: React.FC<{ f: number }> = ({ f }) => {
  const from = L("c02").start - 12;
  const tilt = prog(f, L("c17").start - 8, 30, INOUT); // camera tilts down to the votes
  const camY = -H * tilt;
  const ceoAt = cue("c02", "社長");
  const chairAt = cue("c04", "取締役会の会長");
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${camY}px) scale(${1 + 0.03 * interpolate(f, [from, L("d28").end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`, transformOrigin: `960px ${540 + H * tilt}px` }}>
        <div style={{ position: "absolute", left: 0, top: 90, width: W, height: H }}>
        {/* the empty seat */}
        <Box f={f} at={from} x={700} y={90} w={520} h={150} dashed color={C.gray}>
          <div style={{ position: "absolute", left: 24, top: 20, display: "flex", alignItems: "center", gap: 22, opacity: 0.55 }}>
            <Circle src="bf3_buffett_2015.jpg" size={108} pos="62% 22%" style={{ filter: "grayscale(1)" }} />
            <div style={{ fontFamily: GOTHIC, fontWeight: 800, fontSize: 40, color: C.gray, lineHeight: 1.3 }}>
              前の社長
              <br />
              バフェットさん
            </div>
          </div>
        </Box>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {[
            { at: ceoAt, x2: 560 },
            { at: chairAt, x2: 1360 },
          ].map((l, k) => {
            const p = prog(f, l.at - 4, 14, INOUT);
            return (
              <path
                key={k}
                d={`M960,240 L960,300 L${l.x2},300 L${l.x2},380`}
                fill="none"
                stroke={C.ink}
                strokeWidth={4}
                pathLength={100}
                strokeDasharray="100 100"
                strokeDashoffset={100 - p * 100}
              />
            );
          })}
        </svg>
        <Box f={f} at={ceoAt + 6} x={160} y={380} w={800} h={330}>
          <div style={{ position: "absolute", left: 44, top: 36, color: C.ink }}>
            <Txt f={f} at={ceoAt + 8} entry="wipe" style={{ fontSize: 40, color: C.red }}>
              社長（CEO）
            </Txt>
            <Txt f={f} at={cue("c02", "グレッグ")} style={{ fontSize: 80, marginTop: 10 }}>
              グレッグ・|エイベル
            </Txt>
            <Txt f={f} at={cue("c02", "1月1日")} entry="wipe" style={{ fontSize: 44, fontWeight: 500, marginTop: 14 }}>
              2026年1月1日から
            </Txt>
          </div>
        </Box>
        <Box f={f} at={chairAt + 6} x={1000} y={380} w={800} h={330}>
          <div style={{ position: "absolute", left: 40, top: 36, display: "flex", gap: 30, alignItems: "flex-start" }}>
            <div style={{ opacity: prog(f, cue("c04", "ハワード") - 4, 12) }}>
              <Circle src="bf3_howard_2016.jpg" size={170} pos="62% 30%" />
            </div>
            <div style={{ color: C.ink }}>
              <Txt f={f} at={chairAt + 8} entry="wipe" style={{ fontSize: 40, color: C.red }}>
                取締役会の会長
              </Txt>
              <Txt f={f} at={cue("c04", "ハワード")} style={{ fontSize: 58, marginTop: 10, whiteSpace: "nowrap" }}>
                ハワード・|バフェット
              </Txt>
              <Txt f={f} at={cue("c04", "9月18日")} entry="wipe" style={{ fontSize: 40, fontWeight: 500, marginTop: 12 }}>
                長男・9月18日から
              </Txt>
            </div>
          </div>
        </Box>
        </div>
        <div style={{ position: "absolute", left: 60, top: H - 60, fontFamily: GOTHIC, fontWeight: 500, fontSize: 28, color: "rgba(21,23,27,0.72)" }}>
          出典：バークシャーの発表（2025年5月・2026年9月）　写真：USDA / Lance Cheung（Public Domain）
        </div>
        {/* the votes, one screen below */}
        <div style={{ position: "absolute", left: 0, top: H, width: W, height: H }}>
          <Votes f={f} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, top: 40, opacity: 1 - tilt }}>
        <Txt f={f} at={from + 10} entry="wipe" style={{ fontSize: 34, color: C.gray, fontWeight: 500 }}>
          バークシャー・ハサウェイの中
        </Txt>
      </div>
    </AbsoluteFill>
  );
};

const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => [cx + r * Math.sin(a * 2 * Math.PI), cy - r * Math.cos(a * 2 * Math.PI)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  const large = a1 - a0 > 0.5 ? 1 : 0;
  return `M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 ${large} 1 ${x1.toFixed(1)},${y1.toFixed(1)}`;
};

const DONUT = { x: 640, y: 560, r: 280, w: 96 };
const FDN = { x: 1180, y: 330, w: 600, h: 380 };
const WEDGE_TO = { x: 920, y: 100 };
const DOTS = 90;

const Votes: React.FC<{ f: number }> = ({ f }) => {
  const ringAt = cue("c17", "株を持つ人の票");
  const wedgeAt = cue("c17", "3割近く");
  const fdnAt = cue("d07", "バフェット家族財団");
  const moveAt = cue("d07", "行くことに");
  const splitAt = cue("d17", "配るたびに");
  const thinAt = cue("d17", "票は軽く");
  const scatterAt = cue("d17", "市場に散って");
  const vgAt = L("d28").start - 8;
  const fadeOld = prog(f, vgAt, 14, IN);
  const ring = prog(f, L("c17").start + 12, 26, INOUT);
  const wedge = prog(f, wedgeAt, 18, INOUT);
  const move = prog(f, moveAt, 26, INOUT);
  const thin = prog(f, thinAt, 30, INOUT);
  // the wedge travels into the foundation box
  const wx = mix(0, WEDGE_TO.x, move);
  const wy = mix(0, WEDGE_TO.y, move);
  const ws = mix(1, 0.5, move);
  const share = mix(0.296, 0.06, thin);
  const split = f >= splitAt;
  return (
    <AbsoluteFill>
      <div style={{ opacity: 1 - fadeOld }}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <path d={arc(DONUT.x, DONUT.y, DONUT.r, 0, 0.9999 * ring)} fill="none" stroke={C.paperShade} strokeWidth={DONUT.w} />
          {wedge > 0 && (
            <g transform={`translate(${wx} ${wy}) translate(${DONUT.x} ${DONUT.y}) scale(${ws}) translate(${-DONUT.x} ${-DONUT.y})`}>
              <path
                d={arc(DONUT.x, DONUT.y, DONUT.r, 0, (split ? share : 0.296) * wedge)}
                fill="none"
                stroke={C.red}
                strokeWidth={DONUT.w}
              />
            </g>
          )}
        </svg>
        <div style={{ position: "absolute", left: DONUT.x - 220, top: DONUT.y - 60, width: 440, textAlign: "center", color: C.ink, opacity: 1 - move }}>
          <Txt f={f} at={cue("c17", "会社を最後に")} entry="wipe" style={{ fontSize: 34, fontWeight: 500, color: C.gray }}>
            会社を最後に決める
          </Txt>
          <Txt f={f} at={Math.min(ringAt, L("c17").start + 22)} entry="wipe" style={{ fontSize: 44 }}>
            株を持つ人の票
          </Txt>
        </div>
        <div style={{ position: "absolute", left: 1000, top: 180, color: C.red, opacity: 1 - prog(f, cue("d07", "遺言では") - 10, 10, IN) }}>
          <Txt f={f} at={wedgeAt} entry="land" style={{ fontSize: 150, lineHeight: 1 }}>
            3割近く
          </Txt>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 20, opacity: prog(f, cue("c17", "バフェットさんが"), 12) }}>
            <Circle src="bf3_buffett_2015.jpg" size={100} pos="62% 22%" />
            <div style={{ fontFamily: GOTHIC, fontWeight: 800, fontSize: 48, color: C.ink }}>バフェットさん1人で</div>
          </div>
        </div>
        <Box f={f} at={cue("d07", "遺言では")} x={FDN.x} y={FDN.y} w={FDN.w} h={FDN.h}>
          <div style={{ position: "absolute", left: 36, top: 30, color: C.ink }}>
            <Txt f={f} at={cue("d07", "遺言では")} entry="wipe" style={{ fontSize: 34, fontWeight: 500, color: C.gray }}>
              遺言：遺産の整理が終わったら
            </Txt>
            <Txt f={f} at={fdnAt + 4} style={{ fontSize: 60, marginTop: 8 }}>
              バフェット|家族財団
            </Txt>
            <Txt f={f} at={cue("d07", "新しく作る")} entry="wipe" style={{ fontSize: 36, fontWeight: 500, marginTop: 6 }}>
              新しく作る
            </Txt>
          </div>
        </Box>
      </div>
      {/* dots: the votes leave in pieces */}
      {split &&
        Array.from({ length: DOTS }, (_, i) => {
          const a = 0.06 + (i / DOTS) * 0.236;
          const r = DONUT.r + (random(`r${i}`) - 0.5) * DONUT.w * 0.8;
          const ox = DONUT.x + r * Math.sin(a * 2 * Math.PI);
          const oy = DONUT.y - r * Math.cos(a * 2 * Math.PI);
          // where the wedge is after moving (scaled into the box)
          const sx = DONUT.x + (ox - DONUT.x) * 0.5 + WEDGE_TO.x;
          const sy = DONUT.y + (oy - DONUT.y) * 0.5 + WEDGE_TO.y;
          const tx = 100 + random(`x${i}`) * 1720;
          const ty = 120 + random(`y${i}`) * 840;
          const scatter = prog(f, scatterAt + Math.floor(random(`s${i}`) * 14), 30, INOUT);
          const leave = prog(f, splitAt + (i % 30), 20, OUT);
          const gone = prog(f, vgAt + Math.floor(random(`g${i}`) * 10), 14, IN);
          const x = mix(sx, tx, scatter);
          const y = mix(sy, ty, scatter);
          const size = 14;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x - size / 2,
                top: y - size / 2,
                width: size,
                height: size,
                borderRadius: 7,
                background: C.red,
                opacity: leave * mix(1, 0.75, scatter) * (1 - gone),
              }}
            />
          );
        })}
      {f < cue("d07", "遺言では") && <Source f={f} at={wedgeAt}>バフェットさんの届け出（2026年11月、米証券取引委員会）</Source>}
      <div style={{ position: "absolute", left: 120, top: 860, color: C.ink, opacity: 1 - fadeOld }}>
        <Txt f={f} at={scatterAt + 8} entry="wipe" style={{ fontSize: 44 }}>
          配るたびに、票は市場へ
        </Txt>
        <Txt f={f} at={cue("d17", "本人が選んだ道")} entry="wipe" style={{ fontSize: 36, fontWeight: 500, color: C.gray, marginTop: 8 }}>
          本人が選んだ道（番組の見方）
        </Txt>
      </div>
      {/* d28: Vanguard, a separate holder (counted in money, not votes): grey blocks come in from the right */}
      {f >= vgAt &&
        Array.from({ length: 90 }, (_, i) => {
          const gx = 1210 + (i % 15) * 42;
          const gy = 420 + Math.floor(i / 15) * 42;
          const p = prog(f, vgAt + 4 + Math.floor(random(`v${i}`) * 16), 26, OUT);
          return (
            <div
              key={`v${i}`}
              style={{
                position: "absolute",
                left: mix(W + 40 + random(`vx${i}`) * 300, gx, p),
                top: mix(gy + (random(`vy${i}`) - 0.5) * 300, gy, p),
                width: 34,
                height: 34,
                borderRadius: 3,
                background: "#6E7774",
                opacity: p,
              }}
            />
          );
        })}
      {/* d28: Vanguard */}
      <div style={{ position: "absolute", left: 160, top: 360, color: C.ink }}>
        <Txt f={f} at={vgAt + 20} entry="wipe" style={{ fontSize: 40, fontWeight: 500, color: C.gray }}>
          インデックスファンドを広めた会社
        </Txt>
        <Txt f={f} at={vgAt + 24} style={{ fontSize: 120, lineHeight: 1.1 }}>
          バンガード
        </Txt>
        <div style={{ color: C.red, marginTop: 30 }}>
          <Txt f={f} at={cue("d28", "会社を選ばない投資")} entry="land" style={{ fontSize: 72 }}>
            選ばない投資が
          </Txt>
        </div>
        <Txt f={f} at={cue("d28", "大きな持ち主")} entry="blur" style={{ fontSize: 72 }}>
          バークシャーの|大きな持ち主に
        </Txt>
        <Txt f={f} at={cue("d28", "大きな持ち主") + 10} entry="wipe" style={{ fontSize: 36, fontWeight: 500, color: C.gray, marginTop: 10 }}>
          お金で数えて、バフェットさんの次（2025年末）
        </Txt>
      </div>
      {f >= vgAt + 10 && <Source f={f} at={vgAt + 20}>バークシャーの2026年の委任状説明書（バンガードの2025年末の届け出）</Source>}
    </AbsoluteFill>
  );
};

/* ───────────────────────── 5. the bet ───────────────────────── */

const CHART = { x: 1040, y: 330, w: 700, h: 560, max: 10 };

const Bet: React.FC<{ f: number }> = ({ f }) => {
  const from = L("g06").start - 10;
  const enter = prog(f, from - 20, 30, INOUT);
  const yAt = cue("g08", "1年あたり");
  const idxAt = cue("g08", "8.5%");
  const proAt = cue("g08", "0.3%");
  const idx = prog(f, cue("g08", "インデックスファンドが"), 24, INOUT);
  const pro = prog(f, proAt, 20, INOUT);
  const endAt = L("g12").start - 4;
  const collapse = prog(f, endAt, 20, INOUT);
  const yv = (v: number) => CHART.y + CHART.h - (v / CHART.max) * CHART.h;
  return (
    <AbsoluteFill style={{ background: C.paper, transform: `translateY(${(1 - enter) * H}px) scale(${1 + 0.03 * interpolate(f, [from, L("g12").end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})` }}>
      <div style={{ position: "absolute", left: 120, top: 120, color: C.ink, opacity: 1 - collapse }}>
        <Txt f={f} at={cue("g06", "なぜ")} style={{ fontSize: 76, maxWidth: 760 }}>
          なぜ、|選ばないほうが|いいのか
        </Txt>
        <div style={{ color: C.red, marginTop: 30 }}>
          <Txt f={f} at={cue("g06", "賭け")} entry="land" style={{ fontSize: 96 }}>
            10年の賭け
          </Txt>
        </div>
        <Txt f={f} at={cue("g07", "2008年")} entry="wipe" style={{ fontSize: 48, fontWeight: 500, marginTop: 20 }}>
          2008年から10年間
        </Txt>
        <div style={{ marginTop: 50, display: "flex", flexDirection: "column", gap: 26 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {Array.from({ length: 5 }, (_, k) => (
              <div
                key={k}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 6,
                  background: C.gray,
                  opacity: prog(f, cue("g07", "プロが選んだ") + k * 3, 10),
                  transform: `scale(${mix(0.6, 1, prog(f, cue("g07", "プロが選んだ") + k * 3, 12))})`,
                }}
              />
            ))}
            <Txt f={f} at={cue("g07", "プロが選んだ") + 10} entry="wipe" style={{ fontSize: 44 }}>
              プロが選んだ5本
            </Txt>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 6,
                background: C.red,
                opacity: prog(f, cue("g07", "S&P500"), 10),
              }}
            />
            <Txt f={f} at={cue("g07", "S&P500") + 4} entry="wipe" style={{ fontSize: 44 }}>
              S&P500のインデックスファンド
            </Txt>
          </div>
        </div>
      </div>
      {/* chart: frame and baseline, then the data, then one note */}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - collapse }}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {[0, 5, 10].map((v) => (
            <line
              key={v}
              x1={CHART.x}
              x2={CHART.x + CHART.w * prog(f, yAt - 4 + v, 16, INOUT)}
              y1={yv(v)}
              y2={yv(v)}
              stroke={v === 0 ? C.ink : C.rule}
              strokeWidth={v === 0 ? 4 : 2}
            />
          ))}
          {/* the pros: a range, because each fund's own figure is not shown */}
          <rect x={CHART.x + 80} y={yv(6.5 * pro)} width={220} height={yv(0.3) - yv(6.5 * pro)} fill={C.gray} opacity={0.35 * Math.min(1, pro * 3)} />
          <line x1={CHART.x + 80} x2={CHART.x + 300} y1={yv(6.5 * pro)} y2={yv(6.5 * pro)} stroke={C.gray} strokeWidth={4} opacity={pro > 0 ? 1 : 0} />
          <line x1={CHART.x + 80} x2={CHART.x + 300} y1={yv(0.3)} y2={yv(0.3)} stroke={C.gray} strokeWidth={4} opacity={pro > 0 ? 1 : 0} />
          <rect x={CHART.x + 440} y={yv(8.5 * idx)} width={220} height={yv(0) - yv(8.5 * idx)} fill={C.red} />
        </svg>
        {[0, 5, 10].map((v) => (
          <div
            key={v}
            style={{
              position: "absolute",
              left: CHART.x - 90,
              top: yv(v) - 20,
              width: 70,
              textAlign: "right",
              fontFamily: GOTHIC,
              fontWeight: 500,
              fontSize: 30,
              color: C.gray,
              opacity: prog(f, yAt + v, 10),
            }}
          >
            {v}%
          </div>
        ))}
        <div style={{ position: "absolute", left: CHART.x, top: CHART.y - 90, color: C.ink }}>
          <Txt f={f} at={yAt} entry="wipe" style={{ fontSize: 40 }}>
            1年あたりの成績
          </Txt>
        </div>
        <div style={{ position: "absolute", left: CHART.x + 440, top: yv(8.5) - 110, width: 220, textAlign: "center", color: C.red }}>
          <Txt f={f} at={idxAt} entry="land" style={{ fontSize: 84, transformOrigin: "center bottom" }}>
            8.5%
          </Txt>
        </div>
        <div style={{ position: "absolute", left: CHART.x + 40, top: yv(6.5) - 100, width: 300, textAlign: "center", color: C.ink }}>
          <Txt f={f} at={proAt + 6} entry="land" style={{ fontSize: 56, transformOrigin: "center bottom" }}>
            0.3〜6.5%
          </Txt>
        </div>
        <div style={{ position: "absolute", left: CHART.x + 80, top: yv(0) + 18, width: 220, textAlign: "center", color: C.ink, opacity: prog(f, proAt, 10) }}>
          <div style={{ fontFamily: GOTHIC, fontWeight: 800, fontSize: 34 }}>プロの5本</div>
        </div>
        <div style={{ position: "absolute", left: CHART.x + 440, top: yv(0) + 18, width: 220, textAlign: "center", color: C.red, opacity: prog(f, idxAt - 10, 10) }}>
          <div style={{ fontFamily: GOTHIC, fontWeight: 800, fontSize: 34 }}>インデックス</div>
        </div>
        <Source f={f} at={yAt}>バークシャーの株主への手紙（2018年2月）</Source>
      </div>
      {/* g12: the red bar grows into a field of squares */}
      <div style={{ position: "absolute", inset: 0, opacity: collapse }}>
        {Array.from({ length: 500 }, (_, i) => {
          const g = cell(i);
          const d = Math.floor(random(`b${i}`) * 18);
          const p = prog(f, endAt + 4 + d, 22, INOUT);
          const sx = CHART.x + 440 + (i % 10) * 22;
          const sy = yv(8.5) + Math.floor(i / 10) * ((yv(0) - yv(8.5)) / 50);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: mix(sx, g.x, p),
                top: mix(sy, g.y, p),
                width: mix(20, SQ.w, p),
                height: mix(8, SQ.h, p),
                borderRadius: 3,
                background: p < 1 ? C.red : C.paperShade,
                opacity: mix(1, 0.9, p),
              }}
            />
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", color: C.ink, textShadow: outline(0.05, C.paper) }}>
          <Txt f={f} at={cue("g12", "1人の腕")} style={{ fontSize: 110 }} out={L("h03").start - 14} outDur={12}>
            1人の腕より、|仕組み
          </Txt>
          <Txt f={f} at={cue("g12", "1人の腕") + 12} entry="wipe" out={L("h03").start - 14} outDur={12} style={{ fontSize: 36, fontWeight: 500, color: C.gray, marginTop: 10, textShadow: "none" }}>
            （番組のまとめ）
          </Txt>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── 6. what could not be made a system ───────────────────────── */

const Trust: React.FC<{ f: number }> = ({ f }) => {
  const h03 = L("h03").start;
  const cutVideo = cue("h04", "危ない") - 2;
  const whip = L("h05").start - 6;
  const paperAt = L("h08").start - 6;
  const stormAt = L("h13").start - 8;
  const w = prog(f, whip, 8, INOUT);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      {/* h03: the grid greys out, one line holds */}
      {f < cutVideo && (
        <AbsoluteFill>
          {Array.from({ length: 500 }, (_, i) => {
            const g = cell(i);
            const off = prog(f, h03 + Math.floor(random(`o${i}`) * 40), 16);
            return (
              <div
                key={i}
                style={{ position: "absolute", left: g.x, top: g.y, width: SQ.w, height: SQ.h, borderRadius: 3, background: C.paperShade, opacity: 0.9 * (1 - off * 0.85) }}
              />
            );
          })}
          <div style={{ position: "absolute", left: 0, right: 0, top: 430, textAlign: "center", color: C.ink }}>
            <Txt f={f} at={cue("h03", "1つだけ")} entry="wipe" style={{ fontSize: 56, fontWeight: 500, color: C.gray }}>
              でも、1つだけ
            </Txt>
            <Txt f={f} at={cue("h03", "仕組みに")} style={{ fontSize: 100 }}>
              仕組みに|しきれないもの
            </Txt>
          </div>
        </AbsoluteFill>
      )}
      {/* h04: the man himself (footage, sound off) */}
      {f >= cutVideo && f < whip + 8 && (
        <AbsoluteFill style={{ background: "#000", transform: `translateX(${-w * 300}px)`, filter: `blur(${w * 14}px)` }}>
          <Sequence from={cutVideo} layout="none">
            <Video src={staticFile("line/video/bf6_wh_buffett_interview.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Sequence>
          <div style={{ position: "absolute", left: 110, top: 300, color: C.white, textShadow: outline(0.06) }}>
            <Txt f={f} at={cue("h04", "危ない")} style={{ fontSize: 68 }}>
              危ないときに、
            </Txt>
            <Txt f={f} at={cue("h04", "お金を出す")} style={{ fontSize: 68 }}>
              お金を出す人への
            </Txt>
            <Txt f={f} at={cue("h04", "信用")} entry="land" style={{ fontSize: 180, color: C.white }}>
              信用
            </Txt>
          </div>
          <div style={{ position: "absolute", left: 0, top: 0 }}>
            <PencilLine f={f} at={cue("h04", "信用") + 10} x1={110} x2={480} y={718} w={9} />
          </div>
          <Credit>映像：The White House（Public Domain）</Credit>
        </AbsoluteFill>
      )}
      {/* h05: 2008 */}
      {f >= whip && f < paperAt + 20 && (
        <AbsoluteFill style={{ transform: `translateX(${(1 - w) * 300}px)`, filter: `blur(${(1 - w) * 14}px)` }}>
          <Photo src="bf6_lehman_hq_2008.jpg" f={f} from={whip} to={paperAt + 20} dim={0.35} pos="50% 50%" />
          <div style={{ position: "absolute", left: 110, top: 120, color: C.white, textShadow: outline(0.06) }}>
            <Txt f={f} at={cue("h05", "2008年")} entry="wipe" style={{ fontSize: 64 }}>
              2008年　金融危機
            </Txt>
          </div>
          <div style={{ position: "absolute", left: 110, top: 470, color: C.white, textShadow: outline(0.06), display: "flex", flexDirection: "column", gap: 30 }}>
            <div>
              <Txt f={f} at={cue("h05", "ゴールドマン")} entry="wipe" style={{ fontSize: 48, fontWeight: 500 }}>
                ゴールドマン・サックスに
              </Txt>
              <Txt f={f} at={cue("h05", "50億ドル")} entry="land" style={{ fontSize: 140, lineHeight: 1.05 }}>
                50億ドル
              </Txt>
            </div>
            <div>
              <Txt f={f} at={cue("h05", "GE")} entry="wipe" style={{ fontSize: 48, fontWeight: 500 }}>
                GEに
              </Txt>
              <Txt f={f} at={cue("h05", "30億ドル")} entry="land" style={{ fontSize: 140, lineHeight: 1.05 }}>
                30億ドル
              </Txt>
            </div>
          </div>
          <Source f={f} at={cue("h05", "2008年")} dark bottom={76}>
            各社の米証券取引委員会への届け出
          </Source>
          <Credit>写真：2008年9月15日、リーマン・ブラザーズ本社前　Robert Scoble（CC BY 2.0、一部を切り出し）</Credit>
        </AbsoluteFill>
      )}
      {/* h08: the open question, set as a poster */}
      {f >= paperAt && f < stormAt + 20 && (
        <AbsoluteFill style={{ background: C.paper, clipPath: `inset(0 0 0 ${(1 - prog(f, paperAt, 18, INOUT)) * 100}%)` }}>
          <div style={{ position: "absolute", left: 160, top: 300, color: C.ink, transformOrigin: "0 0", transform: `scale(${1 + 0.04 * interpolate(f, [paperAt, stormAt], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})` }}>
            <Txt f={f} at={paperAt + 10} entry="wipe" style={{ fontSize: 56, color: C.gray }}>
              亡くなった翌日、ロイター通信
            </Txt>
            <Txt f={f} at={cue("h08", "エイベルさんが")} style={{ fontSize: 100, marginTop: 20 }}>
              エイベルさんに、|この役は|担えるか
            </Txt>
            <div style={{ color: C.red, marginTop: 30 }}>
              <Txt f={f} at={cue("h08", "まだ分からない")} entry="land" style={{ fontSize: 120 }}>
                まだ分からない
              </Txt>
            </div>
          </div>
        </AbsoluteFill>
      )}
      {/* h13: the next storm */}
      {f >= stormAt && (
        <AbsoluteFill style={{ opacity: prog(f, stormAt, 20) }}>
          <Photo src="bf_calm_water.jpg" f={f} from={stormAt} to={L("h13").end + 40} dim={0.45} pos="50% 60%" zoom={[1.0, 1.06]} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", color: C.white, textShadow: outline(0.06) }}>
            <Txt f={f} at={cue("h13", "次の嵐")} style={{ fontSize: 120 }}>
              次の嵐が|来るまでは
            </Txt>
          </div>
          <Credit>写真：Christian Ferrer（CC BY 4.0）</Credit>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ───────────────────────── 7. back to the will, the question, the end card ───────────────────────── */

const Close: React.FC<{ f: number }> = ({ f }) => {
  const from = L("i08").start - 20;
  const back = prog(f, from, 30, INOUT);
  const splitAt = L("i09").start - 2;
  const split = prog(f, splitAt, 20, INOUT);
  const endAt = END_START;
  const end = prog(f, endAt, 20, INOUT);
  return (
    <AbsoluteFill style={{ background: C.paper, opacity: prog(f, from, 14) }}>
      {f < splitAt + 22 && (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${mix(-200, 150, back)}px, ${mix(-300, 90, back)}px) scale(${mix(1.6, 0.76, back)}) rotate(${mix(0, -1.5, back)}deg)` }}>
            <WillPage f={f} ringAt={from} lineAt={from} />
          </div>
          <div style={{ position: "absolute", left: 940, top: 360, width: 920 }}>
            <div style={{ color: C.ink }}>
              <Txt f={f} at={cue("i08", "最後に選んだのは")} entry="wipe" style={{ fontSize: 48 }}>
                世界一の選び手が、最後に選んだのは
              </Txt>
            </div>
            <div style={{ color: C.red, marginTop: 20 }}>
              <Txt f={f} at={cue("i08", "選ばないこと")} entry="land" style={{ fontSize: 150 }}>
                選ばないこと
              </Txt>
            </div>
          </div>
        </AbsoluteFill>
      )}
      {f >= splitAt && f < endAt + 22 && (
        <AbsoluteFill style={{ clipPath: `inset(0 ${(1 - split) * 0}% 0 0)`, opacity: split }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: W / 2, height: H, overflow: "hidden" }}>
            <Photo src="bf3_buffett_2015.jpg" f={f} from={splitAt} to={endAt} pos="60% 30%" dim={0.25} />
            <div style={{ position: "absolute", left: 70, top: 800, color: C.white, textShadow: outline(0.06) }}>
              <Txt f={f} at={cue("i09", "人を信じますか")} entry="land" style={{ fontSize: 120 }}>
                人
              </Txt>
            </div>
          </div>
          <div style={{ position: "absolute", left: W / 2, top: 0, width: W / 2, height: H, background: C.green, overflow: "hidden" }}>
            {Array.from({ length: 250 }, (_, i) => {
              const c = i % 12;
              const r = Math.floor(i / 12);
              return (
                <div
                  key={i}
                  style={{ position: "absolute", left: 30 + c * 78, top: 30 + r * 50, width: 66, height: 38, borderRadius: 3, background: C.greenSq, opacity: 0.85 }}
                />
              );
            })}
            <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", color: C.white, textShadow: outline(0.06, C.green) }}>
              <Txt f={f} at={cue("i09", "仕組みを信じますか")} entry="land" style={{ fontSize: 120, transformOrigin: "center bottom" }}>
                仕組み
              </Txt>
            </div>
          </div>
          <div style={{ position: "absolute", left: W / 2, right: 0, top: 140, textAlign: "center", color: C.white, textShadow: outline(0.06, C.green) }}>
            <Txt f={f} at={cue("i09", "あなたは")} style={{ fontSize: 72 }}>
              お金を任せるとき、|あなたは
            </Txt>
          </div>
          <Credit>写真：U.S. International Trade Administration（Public Domain）</Credit>
        </AbsoluteFill>
      )}
      {f >= endAt && (
        <AbsoluteFill style={{ background: C.paper, clipPath: `inset(0 0 ${(1 - end) * 100}% 0)` }}>
          <div style={{ position: "absolute", left: 160, top: 300, width: 1600, color: C.ink }}>
            <Txt f={f} at={endAt + 10} entry="type" style={{ fontSize: 72, fontWeight: 800, letterSpacing: "0.02em" }}>
              Plotline
            </Txt>
            <Txt f={f} at={endAt + 24} style={{ fontSize: 76, marginTop: 30 }}>
              バフェットがいない世界で、|何が変わるのか
            </Txt>
            <Txt f={f} at={endAt + 40} entry="wipe" style={{ fontSize: 34, fontWeight: 500, marginTop: 40, color: C.gray }}>
              この動画は、特定の銘柄の売買をすすめるものではありません。
            </Txt>
            {[
              "声：AI（Google Gemini）　音楽・効果音：番組が作ったもの",
              "写真・映像：U.S. International Trade Administration／USDA / Lance Cheung",
              "The White House（ここまで Public Domain）／Robert Scoble（CC BY 2.0）／Christian Ferrer（CC BY 4.0）",
            ].map((c, k) => (
              <Txt key={k} f={f} at={endAt + 46 + k * 3} entry="wipe" style={{ fontSize: 28, fontWeight: 500, marginTop: k ? 4 : 24, color: "#4A4D52" }}>
                {c}
              </Txt>
            ))}
          </div>
          <div style={{ position: "absolute", left: 160, top: 250, width: 120 * prog(f, endAt + 16, 14), height: 10, background: C.red }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};


/* ───────────────────────── sound: a quiet pad and a few effects (all self-made) ───────────────────────── */

const Sfx: React.FC<{ at: number; name: string; vol?: number }> = ({ at, name, vol = 0.3 }) => (
  <Sequence from={at + 1} durationInFrames={45} layout="none">
    <Audio src={staticFile(`short/${name}.wav`)} volume={vol} />
  </Sequence>
);

const inVoice = (fr: number) => LINES.some((l) => fr >= l.start - 4 && fr <= l.end + 4);

const Sound: React.FC = () => {
  const shatterAt = L("a09").end + 4;
  const diveAt = L("c02").start - 40;
  const fx: [number, string, number][] = [
    [cue("a02", "遺言") - 8, "paper", 0.35],
    [cue("a05", "第9条"), "pencil", 0.3],
    [cue("a05", "不思議な一文"), "pencil", 0.22],
    [cue("a07", "90%"), "thud", 0.32],
    [cue("a07", "10%"), "tick", 0.2],
    [cue("a09", "選ばない投資"), "tick", 0.25],
    [shatterAt, "shimmer", 0.3],
    [cue("a12", "あちこちに"), "tick", 0.2],
    [diveAt, "whoosh", 0.35],
    [L("c17").start - 8, "whoosh", 0.18],
    [cue("c17", "3割近く"), "thud", 0.3],
    [cue("d17", "市場に散って"), "shimmer", 0.22],
    [L("d28").start, "shimmer", 0.18],
    [L("g06").start - 50, "whoosh", 0.2],
    [cue("g06", "賭け"), "tick", 0.25],
    [cue("g08", "8.5%"), "tick", 0.25],
    [L("g12").start, "shimmer", 0.22],
    [cue("h04", "危ない") - 2, "thud", 0.22],
    [cue("h04", "信用") + 10, "pencil", 0.25],
    [L("h05").start - 6, "whoosh", 0.35],
    [cue("h05", "50億ドル"), "tick", 0.22],
    [cue("h05", "30億ドル"), "tick", 0.22],
    [L("h08").start - 6, "paper", 0.3],
    [L("i08").start - 20, "paper", 0.3],
    [cue("i08", "選ばないこと"), "thud", 0.3],
    [L("i09").start - 2, "whoosh", 0.2],
    [END_START, "paper", 0.25],
  ];
  return (
    <>
      <Audio
        src={staticFile("short/pad.m4a")}
        volume={(fr: number) => {
          // ducked under the voice (about 20 dB below it), up a little in the gaps
          let v = 0;
          for (let k = -8; k <= 8; k++) v += inVoice(fr + k) ? 0.075 : 0.105;
          return v / 17;
        }}
      />
      {fx.map(([at, name, vol], k) => (
        <Sfx key={k} at={at} name={name} vol={vol} />
      ))}
    </>
  );
};

/* ───────────────────────── the film ───────────────────────── */

export const SHORT_TOTAL = TOTAL;

export const Short: React.FC = () => {
  const f = useCurrentFrame();
  const barFrom = L("a07").start - 4;
  const companyFrom = L("c02").start - 14;
  const diveAt = L("c02").start - 40;
  const betFrom = L("g06").start - 30;
  const trustFrom = L("h03").start - 2;
  const closeFrom = L("i08").start - 20;
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      {f < barFrom + 2 && <Hook f={f} />}
      {f >= barFrom && f < L("a11").start && <Bar f={f} />}
      {f >= L("a11").start && f < companyFrom + 2 && <Grid f={f} from={L("a09").end + 4} diveAt={diveAt} />}
      {f >= companyFrom && f < betFrom + 32 && <Company f={f} />}
      {f >= betFrom && f < trustFrom + 2 && <Bet f={f} />}
      {f >= trustFrom && f < closeFrom + 16 && <Trust f={f} />}
      {f >= closeFrom && <Close f={f} />}
      <Finish f={f} vignette={0.14} />
      <Sound />
      {LINES.map((l) => (
        <Sequence key={l.id} from={l.start} durationInFrames={l.dur + 6} layout="none">
          <Audio src={staticFile(`talk/voice-buffett5/${l.id}.m4a`)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
