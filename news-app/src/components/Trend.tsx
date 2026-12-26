import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { t } from '@/i18n';
import { colors } from '@theme';

/** 上がった・下がったの矢印。色だけに頼らず、向きでも分かるようにする（▲は「いいね」の印なので使わない） */
export function Trend({ up, size = 14, color = colors.text }: { up: boolean; size?: number; color?: string }) {
  return (
    <View accessible accessibilityLabel={t(up ? 'fig.up' : 'fig.down')}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d={up ? 'M5 19L19 5M8.5 5H19v10.5' : 'M5 5l14 14M8.5 19H19V8.5'}
          stroke={color}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}
