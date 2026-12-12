// Pauses for the "buffett4" episode (one wave), in seconds after a line. Same beats as buffett3:
// ordinary sentence ends keep the clip's own tail plus the short TALKY gap; extra room where the
// talk turns: section ends, after a question to the viewer, after "from here on it's my view",
// a long think after the quiz, and longer after the closing question.
const chapterEnd = 1.3;
const question = 1.0;
const turn = 1.0;
const breath = 0.35;
const think = 1.6;
const quiz = 2.6;

export const BUFFETT4_PACING: Record<string, { before?: number; after?: number }> = {
  // a つかみ
  a10d: { after: breath },
  a02c: { after: breath },
  a13c: { after: breath },
  a06: { after: breath },
  a10: { after: breath },
  a13: { after: breath },
  a15: { after: chapterEnd },
  // b 本人
  b02: { after: breath },
  b07: { after: turn },
  b11: { after: breath },
  b11c: { after: breath },
  b13: { after: chapterEnd },
  // c 3人
  c02: { after: question },
  g09: { after: breath },
  c03: { after: breath },
  c13: { after: question },
  c10d: { after: breath },
  c20: { after: breath },
  d01: { after: question },
  d26b: { after: question },
  c25: { after: breath },
  c28b: { after: chapterEnd },
  // d 4つの財団
  d07: { after: breath },
  d27: { after: breath },
  d28: { after: chapterEnd },
  // e 速さ
  e02: { after: quiz },
  e03: { after: breath },
  e05: { after: breath },
  e08: { after: question },
  e15: { after: breath },
  e15f: { after: breath },
  e19: { after: breath },
  e23: { after: chapterEnd },
  // f 売られる株
  f06: { after: turn },
  f06b: { after: breath },
  f06d: { after: turn },
  f10: { after: breath },
  f10d: { after: chapterEnd },
  // 12月12日に足した行（疑問への答え）
  g01b: { after: breath },
  g01d: { after: turn },
  e07b: { after: question },
  e07c: { after: breath },
  e07g: { after: breath },
  e07k: { after: turn },
  e07n: { after: turn },
  e21e: { after: breath },
  e22b: { after: breath },
  // h ゲイツ財団と、僕の見方
  f11: { after: breath },
  h01: { after: question },
  h07d: { after: chapterEnd },
  h08: { after: turn },
  h13: { after: turn },
  h15: { after: breath },
  h17: { after: chapterEnd },
  // i 締め
  i02: { after: question },
  i09: { after: turn },
  i10b: { after: breath },
  i11: { after: think },
};
