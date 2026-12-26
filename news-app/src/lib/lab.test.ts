import { ja } from '../i18n/ja';
import demo from './data/demo.json';
import type { Article } from './data/types';
import { labOf } from './format';

it('配信の札は、どれも決まった言葉に訳される', () => {
  const words = Object.values(ja.lab) as string[];
  const { setLang } = jest.requireActual<typeof import('../i18n')>('../i18n');
  setLang('ja');
  for (const a of demo.articles as unknown as Article[]) if (a.lab) expect(words).toContain(labOf(a));
});
