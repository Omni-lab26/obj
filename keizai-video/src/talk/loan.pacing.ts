// Pauses for the "loan" episode (home loans). Same beats as pacing.ts.
const breath = 0.25;
const turn = 0.45;
const land = 0.6;
const think = 1.1;
const close = 0.85;

export const LOAN_PACING: Record<string, { before?: number; after?: number }> = {
  // つかみ
  a01: { after: turn },
  a02: { after: land },
  a03: { after: turn },
  a04: { after: land },
  a05: { after: land },
  a06: { after: close },
  b02: { after: breath },
  b03: { after: close },
  // 1
  c01: { after: breath },
  c02: { after: turn },
  c03: { after: turn },
  c04: { after: land },
  c05: { after: land },
  c06: { after: turn },
  c07: { after: land },
  c08: { after: turn },
  c09: { after: breath },
  c10: { after: close },
  // 2
  d01: { after: turn },
  d02: { after: breath },
  d03: { after: breath },
  d04: { after: land },
  d05: { after: breath },
  d06: { after: land },
  d07: { after: turn },
  d08: { after: land },
  d09: { after: land },
  d10: { after: land },
  d11: { after: close },
  // 3
  e01: { after: turn },
  e02: { after: breath },
  e03: { after: land },
  e04: { after: land },
  e05: { after: land },
  e06: { after: close },
  // 4
  f01: { after: breath },
  f02: { after: breath },
  f03: { after: turn },
  f04: { after: think },
  f05: { after: land },
  f06: { after: land },
  f07: { after: turn },
  f08: { after: close },
  // 5
  g01: { after: turn },
  g02: { after: turn },
  g03: { after: turn },
  g04: { after: turn },
  g05: { after: close },
  h01: { before: turn, after: land },
  h02: { after: breath },
  h03: { after: land },
  h04: { after: close },
  // 今日できること
  i01: { after: breath },
  i02: { after: breath },
  i02b: { after: turn },
  i03: { after: land },
  i04: { after: breath },
  i04b: { after: land },
  i05: { after: turn },
  i06: { after: close },
  // 終わり
  j01: { after: think },
  j02: { after: land },
  j03: { after: 1.5 },
};
