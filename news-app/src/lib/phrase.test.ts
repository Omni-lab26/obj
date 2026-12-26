import { byPhrase, noOrphan, phrases } from './phrase';

const WJ = /\u2060/g;

describe('言葉の切れ目で折り返す', () => {
  it('まとまりに分ける', () => {
    expect(phrases('今日は天気です。')).toEqual(['今日は', '天気です。']);
    expect(phrases('')).toEqual([]);
  });
  it('印を取ると、元の文と同じ', () => {
    for (const s of ['お米の値段、去年より2割高いまま。家計への影響は？', '1行目\n2行目です', 'ECBは据え置き。'])
      for (const f of [byPhrase, noOrphan]) expect(f(s).replace(WJ, '')).toBe(s);
  });
  it('最後に1〜3文字だけが残らない', () => {
    const last = (s: string) => {
      const cut = [...s].findLastIndex((c, i, a) => i > 0 && c !== '\u2060' && a[i - 1] !== '\u2060');
      return [...s].slice(cut).join('').replace(WJ, '');
    };
    expect(last(noOrphan('そこを順番に見ていきます。')).length).toBeGreaterThanOrEqual(4);
    expect(last(byPhrase('ある1日の動きを振り返る')).length).toBeGreaterThanOrEqual(4);
  });
  it('英語はそのまま', () => {
    expect(byPhrase('Looks like profit-taking')).toBe('Looks like profit-taking');
  });
});
