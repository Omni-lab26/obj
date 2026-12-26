// 動きの長さ（ms）。docs/design.md の「動き」の表と同じ。
export const motion = {
  tabShrink: 340,
  sheet: 420,
  morph: 460,
  reveal: 500,
  press: 120,
  number: 180,
  bounce: { damping: 11, stiffness: 320, mass: 0.7 }, // 着せ替えの丸が弾む動き
} as const;

// 押したときの見た目（押した瞬間に少し薄くして、反応したことを伝える）
export const feedback = { pressedOpacity: 0.7 } as const;

// スクロールでタブを小さくする判定（px）
export const scrollRules = { topZone: 40, downStep: 6, upStep: 10 } as const;
