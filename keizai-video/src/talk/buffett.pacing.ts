// Pauses for the "buffett" episode, in seconds before / after a line.
// Ordinary sentence ends keep the clip's own tail plus the short TALKY gap (about 0.3 s).
// Extra room only where the talk turns: chapter ends, after a question, after the 2025 quote.
const chapterEnd = 0.7;
const question = 0.8;
const thinkLong = 1.0;
const quote = 0.6;

export const BUFFETT_PACING: Record<
  string,
  { before?: number; after?: number }
> = {
  // つかみ → 答え
  a09: { after: chapterEnd },
  // 期限 → なぜ
  b12: { after: chapterEnd },
  c01: { after: question },
  c09: { after: quote },
  // 先人たち → 日本
  c19: { after: chapterEnd },
  d01: { after: question },
  // 日本 → 手紙と問い
  d13: { after: chapterEnd },
  e04: { after: thinkLong },
  e05: { after: thinkLong },
};
