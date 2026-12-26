import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { blockColors } from '@theme';

import { boundsOf, digitsOf, letteringOf, roundPath, STROKE, type El } from './letters';

function Els({ el, ink, dot, halo }: { el: El[]; ink: string; dot: string; halo: string }) {
  return el.map((e, i) =>
    'dot' in e ? (
      <Circle key={i} cx={e.x} cy={e.y} r={e.r + 0.065} fill={dot} stroke={halo} strokeWidth={0.13} />
    ) : (
      <Path
        key={i}
        d={roundPath(e.pts, e.r)}
        fill="none"
        stroke={ink}
        strokeWidth={STROKE}
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    )
  );
}

/** 話題の文字絵。親の大きさいっぱいに、縦横の比を保って描く。まだ描いていない話題は fallback を出す */
export function Lettering({ topic, bg, fallback = null }: { topic: string; bg: string; fallback?: ReactNode }) {
  const l = letteringOf(topic);
  if (!l) return fallback;
  const b = boundsOf(l.el);
  return (
    <Svg width="100%" height="100%" viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`}>
      <Els el={l.el} ink={l.ink} dot={l.dot} halo={bg} />
    </Svg>
  );
}

/** 大事な数字。18 より小さくは使わない（読みにくいため）。知らない記号が入っていたら fallback */
export function Digits({
  text,
  height,
  color = blockColors.cream,
  fallback = null,
}: {
  text: string;
  height: number;
  color?: string;
  fallback?: ReactNode;
}) {
  const el = digitsOf(text);
  if (!el) return fallback;
  const b = boundsOf(el);
  // 高さは「0」の高さにそろえる（% や , で数字の大きさが変わらないように）
  const u = height / 4.87;
  const top = Math.min(b.y, -0.435);
  const bottom = Math.max(b.y + b.h, 4.435);
  return (
    <View accessible accessibilityLabel={text}>
      <Svg width={b.w * u} height={(bottom - top) * u} viewBox={`${b.x} ${top} ${b.w} ${bottom - top}`}>
        <Els el={el} ink={color} dot={blockColors.dot} halo="none" />
      </Svg>
    </View>
  );
}
