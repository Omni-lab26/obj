// MVP の外に出した機能は消さずに、ここで隠す（CLAUDE.md）。
export const features = {
  /** 1日4回の定時配信。公開当初は出さない（2026-11-05 決定） */
  scheduledSlots: false,
  /** 個人の投稿のサブスク。後回し（2026-11-05） */
  subscription: false,
  /** 明るい画面。公開時に要るかは未決 */
  lightMode: false,
  /** 図を画像として保存。端末の写真に書きこむ部品が要るので後回し（2026-12-26） */
  saveFigure: false,
  /** 記事の英語版。英語の本文ができたら出す */
  englishArticles: false,
} as const;
