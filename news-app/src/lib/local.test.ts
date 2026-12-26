import { arrangeFeed, hasMuted, NAME_MAX, sampleName } from './format';
import { DEFAULT_LOCAL, flip, readLocal, writeLocal } from './local';

describe('端末に残す値', () => {
  it('議論を見た時刻は数字だけを読み、ないときは空で始める', () => {
    expect(readLocal('{"seen":{"boj":123,"x":"y"}}').seen).toEqual({ boj: 123 });
    expect(readLocal('{"v":1}').seen).toEqual({});
  });
  it('ない・こわれている・知らない値は、はじめの値で補う', () => {
    expect(readLocal(null)).toEqual(DEFAULT_LOCAL);
    expect(readLocal('{だめ')).toEqual(DEFAULT_LOCAL);
    expect(readLocal('[]')).toEqual(DEFAULT_LOCAL);
    const l = readLocal('{"saved":["boj",3],"quiet":"いつも","votes":{"a":1,"b":"x"},"me":{"name":"  "},"opens":"9"}');
    expect(l.saved).toEqual(['boj']);
    expect(l.quiet).toBe(DEFAULT_LOCAL.quiet);
    expect(l.votes).toEqual({ a: 1 });
    expect(l.me).toBeNull();
    expect(l.opens).toBe(0);
  });
  it('書いて読み直しても同じ。後から足した項目も補う', () => {
    const l = { ...DEFAULT_LOCAL, saved: ['boj'], follows: ['為替'], welcomed: true };
    expect(readLocal(writeLocal(l))).toEqual(l);
    expect(readLocal('{"v":1,"notify":{"note":true}}').notify).toEqual({ ...DEFAULT_LOCAL.notify, note: true });
    expect(readLocal('{"me":{"name":"kenta"}}').me).toEqual({
      name: 'kenta',
      role: '',
      showRole: true,
      bio: '',
      icon: 0,
      via: '',
    });
  });
  it('入れる・外す', () => {
    expect(flip(['a'], 'b')).toEqual(['a', 'b']);
    expect(flip(['a', 'b'], 'a')).toEqual(['b']);
  });
});

describe('ホームの並び', () => {
  const list = [
    { id: 'a', day: '4日' },
    { id: 'b', day: '4日' },
    { id: 'c', day: '3日', brk: true },
    { id: 'd', day: '3日' },
  ];
  it('フォローは同じ日の中で先に、興味なしは後ろに回す', () => {
    const ids = (f: string[], h: string[]) =>
      arrangeFeed(
        list,
        (a) => a.day,
        (a) => f.includes(a.id),
        (a) => h.includes(a.id)
      ).map((a) => a.id);
    expect(ids([], [])).toEqual(['a', 'b', 'c', 'd']);
    expect(ids(['b', 'd'], [])).toEqual(['b', 'a', 'd', 'c']);
    expect(ids([], ['a'])).toEqual(['b', 'c', 'd', 'a']);
  });
  it('速報は興味なしでも、いつもの位置のまま', () => {
    expect(
      arrangeFeed(
        list,
        (a) => a.day,
        () => false,
        () => true
      )[0].id
    ).toBe('c');
  });
});

describe('ミュートと名前', () => {
  it('大文字と小文字を区別しない。空の言葉は当てない', () => {
    expect(hasMuted('これで爆益 Moon', ['moon'])).toBe(true);
    expect(hasMuted('ふつうの文', [' ', '爆益'])).toBe(false);
  });
  it('サンプルの名前は長さの上限に収まる', () => {
    for (let i = 0; i < 40; i++) expect(sampleName(i / 40, i).length).toBeLessThanOrEqual(NAME_MAX);
  });
});
