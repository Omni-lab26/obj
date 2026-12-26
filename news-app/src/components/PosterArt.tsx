import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';

// 標準の表紙の模様。話題ごとに形を変えて、題名を読む前に何の話か見分けられるようにする。
// 右寄せの 100×100 の格子に描く。左下は大きな文字の場所なので、右と上に寄せる。
type Draw = (c: string, on: string) => ReactNode; // c：模様の色、on：1か所だけの強調の色

const line = (c: string, w = 2) => ({ stroke: c, strokeWidth: w, fill: 'none', strokeLinecap: 'round' as const });
const polar = (r: number, deg: number, cx = 66, cy = 40): [number, number] => [
  cx + r * Math.cos((deg * Math.PI) / 180),
  cy + r * Math.sin((deg * Math.PI) / 180),
];

// 値動きのろうそく
const candles: Draw = (c, on) =>
  (
    [
      [44, 40, 20],
      [54, 33, 22],
      [64, 36, 14],
      [74, 25, 22],
      [84, 22, 18],
    ] as const
  ).map(([x, y, h], i) => (
    <G key={x}>
      <Line x1={x + 3} x2={x + 3} y1={y - 6} y2={y + h + 6} stroke={c} strokeWidth={1} />
      <Rect x={x} y={y} width={6} height={h} rx={0.8} fill={i === 4 ? on : c} />
    </G>
  ));
// 値札
const tag: Draw = (c, on) => (
  <G rotation={-18} originX={68} originY={38}>
    <Path d="M48 38l12-15h30a3 3 0 0 1 3 3v24a3 3 0 0 1-3 3H60z" fill={c} />
    <Circle cx={60} cy={38} r={3.2} fill={on} />
    <Path d="M60 38C48 34 42 24 46 12" {...line(c, 1.4)} />
    <Path d="M72 33h13M72 38h13M72 43h8" {...line('rgba(255,255,255,0.75)', 1.6)} />
  </G>
);
// 時計の目盛り
const clock: Draw = (c, on) => (
  <>
    {Array.from({ length: 60 }, (_, i) => {
      const long = i % 5 === 0;
      const [x1, y1] = polar(long ? 19 : 22.5, i * 6);
      const [x2, y2] = polar(26, i * 6);
      return <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={long ? 2 : 0.8} />;
    })}
    <Path d="M66 40V25M66 40l10 6" {...line(c, 2.4)} />
    <Circle cx={66} cy={40} r={2.4} fill={on} />
  </>
);
// 家並み
const homes: Draw = (c, on) => (
  <>
    <Path d="M38 60V44l10-9 10 9v16zM60 60V30l12-11 12 11v30zM86 60V42l8-7 6 5v20z" fill={c} />
    <Rect x={68} y={36} width={8} height={8} rx={0.8} fill={on} />
  </>
);
// 銀行の柱
const pillars: Draw = (c, on) => (
  <>
    <Path d="M40 30l28-15 28 15v4H40z" fill={c} />
    {[45, 57, 69, 81].map((x) => (
      <Rect key={x} x={x} y={37} width={6} height={20} fill={c} />
    ))}
    <Rect x={40} y={60} width={56} height={3.4} fill={c} />
    <Circle cx={68} cy={25} r={2.6} fill={on} />
  </>
);
// 12の地区が輪になる
const ring: Draw = (c, on) =>
  Array.from({ length: 12 }, (_, i) => {
    const [x, y] = polar(23, i * 30 - 90);
    return <Circle key={i} cx={x} cy={y} r={3.6} fill={i === 0 ? on : c} />;
  });
// 切り分けた円
const pie: Draw = (c, on) => (
  <>
    <Path d="M66 40V16a24 24 0 1 0 22.8 31.4z" fill={c} />
    <Path d="M70 36V12a24 24 0 0 1 22.8 31.4z" fill={on} />
  </>
);
// 伸びる棒
const steps: Draw = (c, on) =>
  [10, 16, 14, 25, 36].map((h, i) => (
    <Rect key={i} x={42 + i * 11} y={60 - h} width={7.5} height={h} rx={0.8} fill={i === 4 ? on : c} />
  ));
// 人の数だけ並ぶ点
const crowd: Draw = (c, on) =>
  Array.from({ length: 40 }, (_, i) => (
    <Circle
      key={i}
      cx={40 + (i % 8) * 7.4}
      cy={18 + Math.floor(i / 8) * 9}
      r={2.3}
      fill={i === 39 ? on : c}
      opacity={i > 34 && i < 39 ? 0.45 : 1}
    />
  ));
// 期間ごとの利回りの曲線
const curve: Draw = (c, on) => (
  <>
    {[22, 34, 46, 58].map((y) => (
      <Line key={y} x1={38} x2={98} y1={y} y2={y} stroke={c} strokeWidth={0.6} opacity={0.7} />
    ))}
    <Path d="M38 56C48 30 66 24 96 20" {...line(c, 2.6)} />
    <Circle cx={96} cy={20} r={3} fill={on} />
  </>
);
// いなずま
const bolt: Draw = (c, on) => (
  <>
    <Path d="M74 8L50 42h15l-7 24 27-36H69z" fill={c} />
    <Circle cx={90} cy={16} r={3} fill={on} />
  </>
);
// 行きかう2つの波
const waves: Draw = (c, on) => (
  <>
    <Path d="M34 30c10-14 20-14 30 0s20 14 36 0" {...line(c, 3)} />
    <Path d="M34 46c10 14 20 14 30 0s20-14 36 0" {...line(c, 3)} opacity={0.55} />
    <Circle cx={49} cy={19.5} r={3.4} fill={on} />
  </>
);
// 地球の経線
const globe: Draw = (c, on) => (
  <>
    <Circle cx={68} cy={38} r={25} {...line(c, 1.6)} />
    <Path d="M43 38h50M68 13v50M68 13c-16 14-16 36 0 50M68 13c16 14 16 36 0 50M47 25h42M47 51h42" {...line(c, 1.2)} />
    <Circle cx={79.5} cy={25} r={3} fill={on} />
  </>
);
// 半導体の足
const chip: Draw = (c, on) => (
  <>
    <Rect x={50} y={20} width={36} height={36} rx={3} {...line(c, 2)} />
    <Rect x={60} y={30} width={16} height={16} rx={1.5} fill={on} opacity={0.9} />
    {[26, 34, 42, 50].map((v) => (
      <Path key={v} d={`M43 ${v}h7M86 ${v}h7M${v + 30} 13v7M${v + 30} 56v7`} {...line(c, 1.8)} />
    ))}
  </>
);
// 計器の目盛り
const gauge: Draw = (c, on) => (
  <>
    {Array.from({ length: 31 }, (_, i) => {
      const [x1, y1] = polar(i % 5 ? 25 : 20, 180 + i * 6, 66, 48);
      const [x2, y2] = polar(30, 180 + i * 6, 66, 48);
      return <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={i % 5 ? 0.9 : 2} />;
    })}
    <Path d="M66 48l15-17" {...line(on, 2.4)} />
    <Circle cx={66} cy={48} r={2.6} fill={c} />
  </>
);

const ART: Record<string, Draw> = {
  株式: candles,
  物価: tag,
  物価と家計: tag,
  仕事と賃金: clock,
  賃金: clock,
  雇用統計: crowd,
  不動産: homes,
  日銀: pillars,
  中央銀行: pillars,
  銀行: pillars,
  ECB: ring,
  FRB: ring,
  財政: pie,
  政策と財政: pie,
  決算: steps,
  GDP: steps,
  債券: curve,
  国債: curve,
  エネルギー: bolt,
  為替: waves,
  人民元: waves,
  世界経済: globe,
  テック: chip,
  半導体: chip,
};

// mini（一覧の小さな絵）は文字が上にあるので、模様を下に置く。ふつうは文字が下なので、模様を上に寄せる
export function PosterArt({
  topic,
  color,
  accent,
  mini,
}: {
  topic: string;
  color: string;
  accent: string;
  mini?: boolean;
}) {
  return (
    <Svg
      style={StyleSheet.absoluteFill}
      width="100%"
      height="100%"
      viewBox="0 0 100 100"
      preserveAspectRatio="xMaxYMid meet"
      accessibilityElementsHidden>
      <G transform={mini ? 'translate(16 38) scale(0.82)' : 'translate(19 4) scale(0.8)'}>
        {(ART[topic] ?? gauge)(color, accent)}
      </G>
    </Svg>
  );
}
