import { getLang } from './index';

// 規約など、長い文の下書き。公開の前にオーナーが確かめて確定する（確定したら docs/release.md の一覧も直す）
export type DocKind = 'terms' | 'privacy' | 'rules' | 'contact';
export type Section = { h: string; p: string[] };

const ja: Record<Exclude<DocKind, 'contact'>, Section[]> = {
  terms: [
    {
      h: 'このアプリについて',
      p: [
        'Orchard は、経済のニュースを読み、その下でみんなと議論するためのアプリです。読むだけならログインは要りません。',
      ],
    },
    {
      h: '投資の助言ではありません',
      p: [
        '記事、図、計算の結果、みんなのコメントは、情報として載せているものです。特定の銘柄の売買をすすめるものではありません。投資の判断は、ご自身でお願いします。',
      ],
    },
    {
      h: 'あなたが書いたもの',
      p: [
        '書いた文の権利は、書いた人のものです。アプリの中で表示し、共有できるようにするために使わせてもらいます。',
        'ほかの人の文章や画像を、許可なく載せないでください。',
      ],
    },
    {
      h: '守ってほしいこと',
      p: ['「投稿とコメントのルール」に反するものは、見えなくしたり、書き込みを止めたりすることがあります。'],
    },
    { h: '変更とお知らせ', p: ['大事な変更をするときは、アプリの中でお知らせします。'] },
  ],
  privacy: [
    {
      h: '預かるもの',
      p: [
        '表示名、職種、ひとこと、アイコン（書いた分だけ）。ログインに使うメールアドレス。書いたコメントと投稿、チャットのメッセージ、▲、投票。',
      ],
    },
    {
      h: '使いみち',
      p: ['画面に出すこと、返信などのお知らせを届けること、困った書き込みに対応することだけに使います。'],
    },
    {
      h: 'ほかの人に見えるもの',
      p: ['表示名、職種（出すと決めたとき）、ひとこと、コメント、投稿。メールアドレスと投票の答えは見えません。'],
    },
    {
      h: 'しないこと',
      p: ['連絡先を読むこと、許可なく投稿すること、集めた情報を売ることはしません。'],
    },
    {
      h: '消したいとき',
      p: ['設定の「アカウントを削除」から消せます。書いたコメントは、名前を外して「退会した人」として残ります。'],
    },
  ],
  rules: [
    { h: '人ではなく、話の中身に', p: ['反対の意見は歓迎です。人をけなす言い方、差別、しつこい絡みはできません。'] },
    {
      h: '売買をあおらない',
      p: [
        '「今すぐ買うべき」など、特定の銘柄の売買をすすめる書き込みはできません。自分の考えとその理由を書くのは大丈夫です。',
      ],
    },
    {
      h: '事実には、元の情報を',
      p: ['数字や出来事を書くときは、できるだけ元のリンクを付けてください。分からないことは「たぶん」で大丈夫です。'],
    },
    { h: 'してはいけないこと', p: ['宣伝、なりすまし、人の個人情報を書くこと、わざと誤った情報を広めること。'] },
    { h: '見つけたら', p: ['「•••」から通報できます。だれが通報したかは、相手に伝わりません。'] },
  ],
};
const en: typeof ja = {
  terms: [
    {
      h: 'About this app',
      p: ['Orchard is a place to read economic news and discuss it. You can read without signing in.'],
    },
    {
      h: 'Not investment advice',
      p: [
        'Articles, charts, calculators and comments are information only. They do not recommend buying or selling anything. Investment decisions are yours.',
      ],
    },
    {
      h: 'What you write',
      p: [
        'You own what you write. You let us show and share it inside the app.',
        'Please do not post other people’s text or images without permission.',
      ],
    },
    { h: 'Rules', p: ['Posts that break the community rules may be hidden, and posting may be paused.'] },
    { h: 'Changes', p: ['We will tell you in the app before important changes.'] },
  ],
  privacy: [
    {
      h: 'What we keep',
      p: [
        'Your display name, role, bio and icon (only what you fill in), the email used to sign in, and your comments, posts, messages, upvotes and votes.',
      ],
    },
    { h: 'Why', p: ['Only to show the app, deliver notifications and handle harmful posts.'] },
    {
      h: 'What others see',
      p: ['Your display name, role (if you choose), bio, comments and posts. Never your email or your votes.'],
    },
    { h: 'What we never do', p: ['Read your contacts, post without permission, or sell your data.'] },
    {
      h: 'Deleting',
      p: ['Use “Delete account” in Settings. Your comments stay without your name, shown as “Former member”.'],
    },
  ],
  rules: [
    {
      h: 'Talk about the idea, not the person',
      p: ['Disagreement is welcome. Insults, discrimination and harassment are not.'],
    },
    {
      h: 'No pumping',
      p: ['Do not urge others to buy or sell a specific asset. Sharing your view and your reasons is fine.'],
    },
    {
      h: 'Link your facts',
      p: ['Add the source for numbers and events when you can. It is fine to say you are not sure.'],
    },
    { h: 'Not allowed', p: ['Ads, impersonation, private information about others, and knowingly false information.'] },
    { h: 'See something?', p: ['Report it from the “•••” menu. The other person will not know who reported.'] },
  ],
};
export const docOf = (k: Exclude<DocKind, 'contact'>): Section[] => (getLang() === 'ja' ? ja : en)[k];
