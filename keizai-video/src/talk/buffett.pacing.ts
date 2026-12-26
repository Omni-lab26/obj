// Pauses for the "buffett" episode (15-minute version), in seconds before / after a line.
// Ordinary sentence ends keep the clip's own tail plus the short TALKY gap (about 0.3 s).
// Extra room only where the talk turns: chapter ends, after the question that opens a chapter,
// after "from here on it's my view", and longer after the two closing questions.
// Scenes that open a chapter also hold 1.8 s before their first line (scene.chapter in buffett.shots.ts).
const chapterEnd = 1.3;
const question = 1.0;
const turn = 1.0;
const thinkLong = 1.5;

export const BUFFETT_PACING: Record<
  string,
  { before?: number; after?: number }
> = {
  // つかみ → 第1段
  a13: { after: chapterEnd },
  b01: { after: question },
  b19: { after: chapterEnd },
  // 第2段
  c01: { after: question },
  c20: { after: chapterEnd },
  // 第3段
  d01: { after: question },
  d20: { after: chapterEnd },
  // 第4段
  e01: { after: question },
  e20: { after: chapterEnd },
  // 第5段
  f01: { after: question },
  f17: { after: chapterEnd },
  // 第6段
  g02: { after: question },
  g14: { after: chapterEnd },
  // 第7段
  h01: { after: question },
  h06: { after: question },
  h25: { after: chapterEnd },
  // 見立て
  i01: { after: question },
  i02: { after: turn },
  i17: { after: chapterEnd },
  // 締め: the two questions to the viewer
  j17: { after: thinkLong },
  j18: { after: thinkLong },
};
