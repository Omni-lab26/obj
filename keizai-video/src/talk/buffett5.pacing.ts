// Pauses for the "buffett5" episode (after Buffett, seen from wide), in seconds after a line.
// Same beats as buffett4: extra room at chapter ends, after a question to the viewer,
// at the turn to "my view", and longer after the closing question.
const chapterEnd = 1.3;
const question = 1.0;
const turn = 1.0;
const breath = 0.35;
const think = 1.6;

export const BUFFETT5_PACING: Record<string, { before?: number; after?: number }> = {
  // a つかみ
  a04: { after: breath },
  a09: { after: turn },
  a12: { after: breath },
  a15: { after: chapterEnd },
  // b 市場
  b02: { after: question },
  b05: { after: breath },
  b08: { after: breath },
  b11: { after: chapterEnd },
  // c 会社
  c04b: { after: breath },
  c09: { after: breath },
  c10: { after: question },
  c12: { after: breath },
  c15: { after: breath },
  c17: { after: chapterEnd },
  // d 株の票
  d01: { after: breath },
  d04: { after: breath },
  d06: { after: breath },
  d09b: { after: breath },
  d12: { after: turn },
  d17: { after: breath },
  d24: { after: breath },
  d25: { after: question },
  d28b: { after: chapterEnd },
  // e 日本
  e06b: { after: breath },
  e09b: { after: breath },
  e13: { after: chapterEnd },
  // f 寄付
  f03b: { after: breath },
  f06: { after: breath },
  f09: { after: turn },
  f14: { after: chapterEnd },
  // g わたしたちのお金
  g05b: { after: breath },
  g06: { after: question },
  g08: { after: breath },
  g13: { after: chapterEnd },
  // h 僕の見方
  h01: { before: turn, after: breath },
  h04: { after: turn },
  h07: { after: breath },
  h10: { after: breath },
  h12: { after: question },
  h13: { after: chapterEnd },
  // i 締め
  i01: { after: question },
  i03: { after: breath },
  i04: { after: breath },
  i07b: { after: turn },
  i08: { after: think },
  i09: { after: think },
};
