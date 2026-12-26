import { digitsOf, letteringOf, TOPICS } from '@/components/shapes/letters';
import { quiltOf } from '@/components/shapes/quilt';
import demo from '@/lib/data/demo.json';

import { DEFAULT_PREFS, readPrefs, writePrefs } from './prefs';

describe('見た目の設定', () => {
  it('はじめは標準。こわれた中身や知らない値も標準に戻す', () => {
    expect(readPrefs(null)).toEqual(DEFAULT_PREFS);
    expect(readPrefs('{こわれた')).toEqual(DEFAULT_PREFS);
    expect(readPrefs('null')).toEqual(DEFAULT_PREFS);
    expect(readPrefs('{"v":1}')).toEqual(DEFAULT_PREFS);
    expect(readPrefs('{"v":9,"look":"neon"}')).toEqual(DEFAULT_PREFS);
  });
  it('選んだ見た目は、保存して読み直しても同じ', () => {
    expect(readPrefs(writePrefs({ look: 'blocks' }))).toEqual({ look: 'blocks' });
  });
});

describe('つみきの文字絵', () => {
  it('どの文字絵も描ける（字の描き忘れがない）', () => {
    TOPICS.forEach((w) => expect(letteringOf(w)?.el.length).toBeGreaterThan(0));
  });
  it('ジャンルの名前には全部、文字絵がある', () => {
    demo.genres.forEach((g) => expect([g.name, !!letteringOf(g.name)]).toEqual([g.name, true]));
  });
  it('まだ描いていない話題と、知らない記号の数字は undefined（ふつうの字で出す）', () => {
    expect(letteringOf('半導体')).toBeUndefined();
    expect(digitsOf('約3')).toBeUndefined();
    expect(digitsOf('+1,234.5%')?.length).toBeGreaterThan(0);
  });
  it('人の模様は、同じ名前ならいつも同じ', () => {
    expect(quiltOf('mika')).toEqual(quiltOf('mika'));
    expect(quiltOf('mika')).not.toEqual(quiltOf('ken_t'));
  });
});
