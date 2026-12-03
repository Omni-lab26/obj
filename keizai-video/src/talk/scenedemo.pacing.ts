// Pauses for the "scenedemo" episode (the scene-system demo), in seconds before / after a line.
// Same beats as the other episodes' pacing files.
const breath = 0.25;
const turn = 0.45;
const land = 0.6;
const think = 1.1;
const close = 0.85;

export const SCENEDEMO_PACING: Record<
  string,
  { before?: number; after?: number }
> = {
  // つかみ
  a01: { after: turn },
  a02: { after: land },
  a04: { after: breath },
  // 手紙
  b01: { after: turn },
  b02: { before: 0.3, after: land },
  b03: { after: land },
  b05: { after: land },
  // オマハから
  c02: { after: turn },
  c04: { after: think },
  // 寄付と期限
  d02: { after: turn },
  d03: { after: land },
  // 終わりに
  e02: { after: land },
  e03: { after: close },
};
