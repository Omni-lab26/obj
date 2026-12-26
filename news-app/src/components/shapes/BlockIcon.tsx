import { useId } from 'react';
import Svg, { Circle, Defs, G, Mask, Path, Rect } from 'react-native-svg';

import type { IconName } from '../Icon';

// 着せ替え「つみき」のアイコン。太い面と丸でつくり、丸のまわりに細いすき間を空ける
type Dot = [x: number, y: number, r: number];
const chat: [string, ...Dot[]] = [
  'M2.5 10A7.5 7.5 0 0 1 10 2.5h4a7.5 7.5 0 0 1 0 15H9.5L2.5 22z',
  [8.3, 10, 1.9],
  [14.7, 10, 1.9],
];
const save: [string, ...Dot[]] = ['M4.5 2.5h15V21L12 15.2 4.5 21z', [12, 8.6, 2.7]];
const up: [string, ...Dot[]] = ['M11.5 2.5V15H2.5zM12.5 2.5V15H21.5z', [12, 19.5, 3]];
const SHAPES: Record<IconName, [string, ...Dot[]]> = {
  home: ['M3 21V11a9 9 0 0 1 18 0v10h-5v-4a4 4 0 0 0-8 0v4z', [12, 18, 2.9]],
  library: ['M3 3h5v18H3zM9 3h5v18H9zM15 3a6 6 0 0 1 6 6v5h-6z', [18, 18, 3]],
  people: [
    'M3 21v-5.2a4.25 4.25 0 0 1 8.5 0V21zM12.5 21v-5.2a4.25 4.25 0 0 1 8.5 0V21zM3.75 7a3.5 3.5 0 1 1 7 0a3.5 3.5 0 0 1-7 0z',
    [16.75, 7, 3.5],
  ],
  chat,
  talk: chat,
  search: [
    'M10 2a8 8 0 0 1 6.6 12.5L22 19.9 19.9 22l-5.4-5.4A8 8 0 1 1 10 2zm0 4.2a3.8 3.8 0 1 0 0 7.6a3.8 3.8 0 0 0 0-7.6z',
    [10, 10, 2.8],
  ],
  bell: ['M3 16.5V11a9 9 0 0 1 18 0v5.5z', [12, 20, 2.6]],
  plus: ['M9.8 3h4.4v6.8H21v4.4h-6.8V21H9.8v-6.8H3V9.8h6.8z'],
  up,
  upFilled: up,
  save,
  saved: save,
  down: ['M2.8 8.5L12 17.7l9.2-9.2L17.700 5 12 10.700 6.300 5z'],
  chevronUp: ['M2.8 15.5L12 6.3l9.2 9.2-3.500 3.500L12 13.300 6.300 19z'],
  back: ['M15.5 2.8L6.3 12l9.2 9.2 3.5-3.5L13.3 12 19 6.3z'],
  next: ['M8.5 2.8L17.7 12l-9.2 9.2L5 17.7 10.7 12 5 6.3z'],
  share: ['M12 1.5l6.5 6.5h-4v7h-5V8h-4zM3 12h4.5v5h9v-5H21v9.5H3z'],
  more: ['M2 9h4.500v6H2zM17.500 9H22v6h-4.500z', [12, 12, 3]],
  close: ['M6.3 2.8L12 8.5l5.7-5.7 3.5 3.5L15.5 12l5.7 5.7-3.5 3.5L12 15.5l-5.7 5.7-3.5-3.5L8.5 12 2.8 6.3z'],
  pen: ['M3 14.5L13.2 4.3l6.5 6.5L9.5 21H3z', [19, 5, 2.7]],
  send: ['M9.5 21V11.5h-6L12 2.5l8.5 9h-6V21z'],
  play: ['M6 3l15 9-15 9z'],
  gear: [
    'M2 5.500h9v5H2zM18.500 5.500H22v5h-3.500zM2 13.500h3.500v5H2zM13 13.500h9v5h-9z',
    [14.8, 8, 2.9],
    [9.2, 16, 2.9],
  ],
  check: ['M2.500 12.500L6 9l4 4 8-8 3.500 3.500L10 20z'],
  flag: ['M3 2.500h4.500V22H3zM8.500 2.500H21l-3 5 3 5H8.500z', [13, 7.5, 2.2]],
  copy: ['M3 2.500h11v4H7v9.500H3zM8.500 8H21v13.500H8.500z', [14.75, 14.75, 2.6]],
  block: ['M12 2a10 10 0 1 1 0 20a10 10 0 0 1 0-20zM5.500 10v4h13v-4z'],
  mail: ['M2 5h20l-10 8zM2 7.500l10 8 10-8V19H2z', [19, 6, 2.7]],
  globe: [
    'M11.500 2v9.500H2A10 10 0 0 1 11.500 2zM12.500 2a10 10 0 0 1 9.500 9.500h-9.500zM2 12.500h9.500V22A10 10 0 0 1 2 12.500zM12.500 12.500H22a10 10 0 0 1-9.500 9.500z',
    [12, 12, 3],
  ],
  hide: [
    'M1.500 12C4 7 7.700 4.500 12 4.500S20 7 22.500 12C20 17 16.300 19.500 12 19.500S4 17 1.500 12zM6 10.200v3.600h12v-3.600z',
  ],
  exit: ['M3 2.500h9v4.500H7.500v10H12v4.500H3zM10 9.800h5.500V5.500L22 12l-6.500 6.500v-4.300H10z'],
  user: ['M3 22v-3a9 9 0 0 1 18 0v3z', [12, 5.5, 3.9]],
  trash: ['M3 6h18v3.500H3zM5 10.500h14L17.500 22h-11z', [12, 3.2, 1.9]],
  reply: ['M10 3v5h3a8.500 8.500 0 0 1 8.500 8.500V21h-4.500v-3.500a4.500 4.500 0 0 0-4.500-4.500H10v5L2 10.500z'],
  moon: ['M10.500 2.500a8.500 8.500 0 0 0 11 11A10 10 0 1 1 10.500 2.500z', [17.5, 6.5, 2.5]],
  doc: ['M4 2h9.500v7H20v13H4zM14.500 2L20 8h-5.500z', [12, 15.5, 2.8]],
  link: ['M8 3h13v13h-4.500V10.700L6.300 21 3 17.700 13.300 7.500H8z'],
};
const CUT = 0.9; // 丸のまわりのすき間

export function BlockIcon({ name, size, color, dot }: { name: IconName; size: number; color: string; dot: string }) {
  const id = `cut${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [d, ...dots] = SHAPES[name];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {dots.length ? (
        <Defs>
          <Mask id={id} x={0} y={0} width={24} height={24} maskUnits="userSpaceOnUse">
            <Rect width={24} height={24} fill="#FFF" />
            {dots.map(([x, y, r]) => (
              <Circle key={x} cx={x} cy={y} r={r + CUT} fill="#000" />
            ))}
          </Mask>
        </Defs>
      ) : null}
      <G mask={dots.length ? `url(#${id})` : undefined}>
        <Path d={d} fill={color} />
      </G>
      {dots.map(([x, y, r]) => (
        <Circle key={x} cx={x} cy={y} r={r} fill={dot} />
      ))}
    </Svg>
  );
}
