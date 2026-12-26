import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useBlocks } from '@/hooks/useLook';
import { blockColors, colors } from '@theme';

import { BlockIcon } from './shapes/BlockIcon';

// 線のアイコン（絵文字は使わない）
export type IconName =
  | 'home'
  | 'library'
  | 'people'
  | 'chat'
  | 'search'
  | 'bell'
  | 'plus'
  | 'up'
  | 'upFilled'
  | 'talk'
  | 'save'
  | 'saved'
  | 'down'
  | 'back'
  | 'next'
  | 'share'
  | 'more'
  | 'close'
  | 'pen'
  | 'send'
  | 'play'
  | 'link'
  | 'chevronUp'
  | 'gear'
  | 'check'
  | 'flag'
  | 'copy'
  | 'block'
  | 'mail'
  | 'globe'
  | 'hide'
  | 'exit'
  | 'user'
  | 'trash'
  | 'reply'
  | 'moon'
  | 'doc';

type Props = { name: IconName; size?: number; color?: string; strokeWidth?: number; dot?: string }; // dot：着せ替えのときの丸の色

export function Icon({ name, size = 22, color = colors.text, strokeWidth = 1.8, dot }: Props) {
  const blocks = useBlocks();
  if (blocks) {
    // 丸がオレンジになるのは、選んだ印（保存済み・▲を押した・今のタブ）だけ。ほかは面と同じ色
    const on = name === 'saved' || name === 'upFilled';
    const c = on && color === colors.accent ? blockColors.cream : color;
    return <BlockIcon name={name} size={size} color={c} dot={dot ?? (on ? blockColors.dot : c)} />;
  }
  const p = {
    stroke: color,
    strokeWidth,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' && <Path {...p} d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />}
      {name === 'library' && (
        <>
          <Rect {...p} x={4} y={4} width={6.5} height={6.5} rx={1.5} />
          <Rect {...p} x={13.5} y={4} width={6.5} height={6.5} rx={1.5} />
          <Rect {...p} x={4} y={13.5} width={6.5} height={6.5} rx={1.5} />
          <Rect {...p} x={13.5} y={13.5} width={6.5} height={6.5} rx={1.5} />
        </>
      )}
      {name === 'people' && (
        <>
          <Circle {...p} cx={9} cy={9} r={3.2} />
          <Path {...p} d="M3.5 19c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6" />
          <Circle {...p} cx={17} cy={8} r={2.4} />
          <Path {...p} d="M16 13.6c2.4 0 4 1.3 4.5 3.9" />
        </>
      )}
      {(name === 'chat' || name === 'talk') && (
        <Path {...p} d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-4 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
      )}
      {name === 'search' && (
        <>
          <Circle {...p} cx={11} cy={11} r={6} />
          <Path {...p} d="M15.5 15.5L20 20" />
        </>
      )}
      {name === 'bell' && (
        <>
          <Path {...p} d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
          <Path {...p} d="M10 20.5a2 2 0 0 0 4 0" />
        </>
      )}
      {name === 'plus' && <Path {...p} d="M12 5v14M5 12h14" />}
      {name === 'up' && <Path {...p} d="M12 5l7 12H5z" />}
      {name === 'upFilled' && <Path {...p} fill={color} d="M12 5l7 12H5z" />}
      {name === 'save' && <Path {...p} d="M7 4h10v16l-5-3.5L7 20z" />}
      {name === 'saved' && <Path {...p} fill={color} d="M7 4h10v16l-5-3.5L7 20z" />}
      {name === 'down' && <Path {...p} d="M6 9l6 6 6-6" />}
      {name === 'chevronUp' && <Path {...p} d="M6 15l6-6 6 6" />}
      {name === 'back' && <Path {...p} d="M15 5l-7 7 7 7" />}
      {name === 'next' && <Path {...p} d="M9 5l7 7-7 7" />}
      {name === 'share' && (
        <>
          <Path {...p} d="M12 15V4M7.5 8.5L12 4l4.5 4.5" />
          <Path {...p} d="M6 12v7h12v-7" />
        </>
      )}
      {name === 'more' && (
        <>
          <Circle cx={6} cy={12} r={1.6} fill={color} />
          <Circle cx={12} cy={12} r={1.6} fill={color} />
          <Circle cx={18} cy={12} r={1.6} fill={color} />
        </>
      )}
      {name === 'close' && <Path {...p} d="M6 6l12 12M18 6L6 18" />}
      {name === 'pen' && <Path {...p} d="M4 20h4L19 9l-4-4L4 16z" />}
      {name === 'send' && <Path {...p} d="M4 12l16-8-6 16-2.5-6.5z" />}
      {name === 'play' && <Path fill={color} d="M8 5.5v13l11-6.5z" />}
      {name === 'gear' && (
        <>
          <Path {...p} d="M4 8h9M17.5 8H20M4 16h2.500M11 16h9" />
          <Circle {...p} cx={15.2} cy={8} r={2.3} />
          <Circle {...p} cx={8.8} cy={16} r={2.3} />
        </>
      )}
      {name === 'check' && <Path {...p} d="M5 12.5l4.500 4.500L19 7.500" />}
      {name === 'flag' && <Path {...p} d="M6 20V4h12l-2.500 4L18 12H6" />}
      {name === 'copy' && (
        <>
          <Rect {...p} x={8} y={8} width={11} height={12} rx={2} />
          <Path {...p} d="M5 15.500V6a2 2 0 0 1 2-2h8" />
        </>
      )}
      {name === 'block' && (
        <>
          <Circle {...p} cx={12} cy={12} r={7.5} />
          <Path {...p} d="M7 7l10 10" />
        </>
      )}
      {name === 'mail' && (
        <>
          <Rect {...p} x={3.5} y={5.5} width={17} height={13} rx={2} />
          <Path {...p} d="M4.500 7.500l7.500 6 7.500-6" />
        </>
      )}
      {name === 'globe' && (
        <>
          <Circle {...p} cx={12} cy={12} r={8} />
          <Path
            {...p}
            d="M4 12h16M12 4c2.800 2.400 3.800 5 3.800 8s-1 5.600-3.800 8c-2.800-2.400-3.800-5-3.800-8s1-5.600 3.800-8z"
          />
        </>
      )}
      {name === 'hide' && (
        <>
          <Path
            {...p}
            d="M3.500 12c2-3.600 5-5.500 8.500-5.500s6.500 1.900 8.500 5.500c-2 3.600-5 5.500-8.500 5.500S5.500 15.600 3.500 12z"
          />
          <Path {...p} d="M5 19.500L19 4.500" />
        </>
      )}
      {name === 'exit' && <Path {...p} d="M13 4H6v16h7M10.500 12H20M16.500 8.500L20 12l-3.500 3.500" />}
      {name === 'user' && (
        <>
          <Circle {...p} cx={12} cy={8.5} r={3.8} />
          <Path {...p} d="M4.500 20c.7-3.800 3.700-5.800 7.500-5.800s6.800 2 7.500 5.800" />
        </>
      )}
      {name === 'trash' && <Path {...p} d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13" />}
      {name === 'reply' && <Path {...p} d="M9.500 6L4.500 11l5 5M5 11h9a5.500 5.500 0 0 1 5.500 5.500V19" />}
      {name === 'moon' && <Path {...p} d="M19.500 14.500A8 8 0 1 1 10 4.500a6.500 6.500 0 0 0 9.500 10z" />}
      {name === 'doc' && <Path {...p} d="M6 3.500h8l4 4v13H6zM9 11.500h6M9 15.500h6" />}
      {name === 'link' && <Path {...p} d="M8 16L16 8M10 8h6v6" />}
    </Svg>
  );
}
