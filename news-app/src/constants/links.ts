// 外に出すリンク。ドメインは案（docs/brief.md）。決まったらここだけ直す
export const SITE = 'https://orchard.app';
export const articleUrl = (id: string) => `${SITE}/p/${id}`;
export const postUrl = (id: string) => `${SITE}/u/${id}`;
export const inviteUrl = (code: string) => `${SITE}/g/${code}`;
export const personUrl = (who: string) => `${SITE}/m/${encodeURIComponent(who)}`;
