import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useBlocks } from '@/hooks/useLook';
import { faceOf, iconOf, nameOf } from '@/lib/data';
import { refImage } from '@/lib/data/images';
import { colors } from '@theme';

import { quiltOf } from './shapes/quilt';

/** 人やグループのアイコン。見本の画像があれば使い、なければ頭文字（着せ替えのときは名前から決まる模様）。自分で選んだアイコンはどの見た目でも模様 */
export function Face({
  who,
  size = 34,
  img,
  square,
  icon,
}: {
  who: string;
  size?: number;
  img?: string;
  square?: boolean;
  icon?: number; // 選んだサンプルのアイコン（番号から決まる模様）
}) {
  const blocks = useBlocks();
  const picked = icon ?? iconOf(who);
  const src = picked ? undefined : refImage(img ?? faceOf(who));
  const r = square ? size * 0.3 : size / 2;
  if (src) {
    return (
      <Image
        source={src}
        style={{ width: size, height: size, borderRadius: r, backgroundColor: colors.surface2 }}
        contentFit="cover"
      />
    );
  }
  if (blocks || picked) {
    const q = quiltOf(picked ? `icon${picked}` : who);
    return (
      <View
        style={{ width: size, height: size, borderRadius: r, overflow: 'hidden', backgroundColor: colors.surface2 }}>
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d={q.d} fill={q.ink} />
          <Circle cx={q.cx} cy={q.cy} r={5.2} fill={q.dot} />
        </Svg>
      </View>
    );
  }
  return (
    <View style={[styles.fallback, { width: size, height: size, borderRadius: r }]}>
      <Text style={[styles.t, { fontSize: size * 0.4 }]}>{nameOf(who).slice(0, 1).toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  t: { color: colors.text, fontWeight: '700' },
});
