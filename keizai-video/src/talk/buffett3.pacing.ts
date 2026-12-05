// Pauses for the "buffett3" episode (where the money goes), in seconds after a line.
// Same beats as the 15-minute version the owner liked (buffett.pacing.ts): ordinary sentence
// ends keep the clip's own tail plus the short TALKY gap (about 0.3 s); extra room only where
// the talk turns: chapter ends, after the question that opens a chapter, after "from here on
// it's my view", and longer after the closing question to the viewer.
// Scenes that open a chapter also hold 1.8 s before their first line (scene.chapter in buffett3.shots.ts).
const chapterEnd = 1.3;
const question = 1.0;
const turn = 1.0;
const breath = 0.35;
const think = 1.6;

export const BUFFETT3_PACING: Record<string, { before?: number; after?: number }> = {
  // a つかみ
  a06: { after: question },
  a12: { after: breath },
  a13: { after: chapterEnd },
  // b 25兆円の中身
  b15: { after: chapterEnd },
  // c これまでの寄付とゲイツ財団
  c01: { after: question },
  c11: { after: question },
  c14: { after: chapterEnd },
  // d 配るのは3人の子ども
  d01: { after: question },
  d10: { after: question },
  d20: { after: chapterEnd },
  // e 4つの財団と使い道
  e01: { after: question },
  e37: { after: chapterEnd },
  // f 分け方と道すじ
  f01: { after: question },
  f07: { after: breath },
  f08: { after: breath },
  f12: { after: chapterEnd },
  // g いつまでに、どれくらいの速さで
  g01: { after: question },
  g23: { after: chapterEnd },
  // h 株はどうお金になるか
  h01: { after: question },
  h09: { after: chapterEnd },
  // i 家族には何が残るか
  i01: { after: question },
  i11: { after: chapterEnd },
  // j 見立て
  j01: { after: turn },
  j07: { after: breath },
  j10: { after: chapterEnd },
  // k 締め: back to the first question, then the question to the viewer
  k02: { after: question },
  k13: { after: turn },
  k14: { after: think },
};
