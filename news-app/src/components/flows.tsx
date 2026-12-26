import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';

import {
  getArticle,
  getGenres,
  getLocal,
  getPost,
  getRooms,
  ICON_COUNT,
  isSaved,
  ME,
  nameOf,
  roomIcon,
  sendMessage,
  setLocal,
  signIn,
  toggleBlock,
  toggleHidden,
  toggleSave,
  updateMe,
  useLocal,
} from '@/lib/data';
import type { Message } from '@/lib/data/types';
import { NAME_MAX, sampleName } from '@/lib/format';
import type { AskKey } from '@/lib/local';
import { copy } from '@/lib/copy';
import { articleUrl, postUrl } from '@/constants/links';
import { t } from '@/i18n';
import { colors, fonts, radius } from '@theme';

import { Face } from './Face';
import type { IconName } from './Icon';
import { openSheet } from './Sheet';
import { toast } from './Toast';
import { Btn, Chip, Empty, Field, Group, MiniBtn, Note, Para, pressable, Row } from './ui';

type Close = (after?: () => void) => void;

// ---- ログイン。読むのに要らない。書く・▲・投票・チャットを押したときに出し、終わったら押した操作を続ける
export type Why = 'write' | 'vote' | 'poll' | 'chat' | 'plain';
export const openLogin = (why: Why = 'plain', then?: () => void) =>
  openSheet({ title: t('login.title'), body: (close) => <Login why={why} close={close} then={then} /> });
export const requireLogin = (why: Why, then: () => void) => (getLocal().me ? then() : openLogin(why, then));

const MAIL = /^\S+@\S+\.\S+$/;
const CODE = 6;

function Login({ why, close, then }: { why: Why; close: Close; then?: () => void }) {
  const [step, setStep] = useState<'choose' | 'mail' | 'code' | 'name'>('choose');
  const [via, setVia] = useState('apple');
  const [mail, setMail] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState(() => sampleName());
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const go = (v: string) => {
    setVia(v);
    setStep(v === 'mail' ? 'mail' : 'name');
  };
  const finish = () => {
    if (!name.trim()) return;
    close(() => {
      signIn(name, via);
      toast(t('login.hello', { name: name.trim() }));
      then?.();
    });
  };
  if (step === 'mail')
    return (
      <View style={styles.gap}>
        <Para>{t('login.mailSub')}</Para>
        <Field
          autoFocus
          value={mail}
          onChangeText={setMail}
          placeholder={t('login.mailTitle')}
          keyboardType="email-address"
          inputMode="email"
          autoCapitalize="none"
          autoComplete="email"
          onSubmitEditing={() => MAIL.test(mail.trim()) && setStep('code')}
        />
        <Btn label={t('login.sendCode')} disabled={!MAIL.test(mail.trim())} onPress={() => setStep('code')} />
      </View>
    );
  if (step === 'code')
    return (
      <View style={styles.gap}>
        <Text style={styles.big}>{t('login.codeTitle')}</Text>
        <Note>{t('login.codeSub', { mail: mail.trim() })}</Note>
        <Pressable accessible={false} onPress={() => input.current?.focus()} style={styles.code}>
          {Array.from({ length: CODE }, (_, i) => (
            <View key={i} style={[styles.digit, i === code.length && styles.digitOn]}>
              <Text style={styles.digitT}>{code[i] ?? ''}</Text>
            </View>
          ))}
          <TextInput
            ref={input}
            autoFocus
            value={code}
            accessibilityLabel={t('login.codeTitle')}
            onChangeText={(s) => {
              const v = s.replace(/\D/g, '').slice(0, CODE);
              setCode(v);
              if (v.length === CODE) setStep('name');
            }}
            keyboardType="number-pad"
            inputMode="numeric"
            autoComplete="one-time-code"
            caretHidden
            style={styles.codeIn}
          />
        </Pressable>
        <Note>{t('login.codeSample')}</Note>
        <Btn tone="soft" label={t('login.again')} onPress={() => (setCode(''), toast(t('login.resent')))} />
      </View>
    );
  if (step === 'name')
    return (
      <View style={styles.gap}>
        <Text style={styles.big}>{t('login.nameTitle')}</Text>
        <Note>{t('login.nameSub')}</Note>
        <Field value={name} onChangeText={setName} maxLength={NAME_MAX} selectTextOnFocus onSubmitEditing={finish} />
        <Btn label={t('login.start')} disabled={!name.trim()} onPress={finish} />
      </View>
    );
  return (
    <View style={styles.gap}>
      <Para>{t(`login.reason.${why}`)}</Para>
      <Btn label={t('login.apple')} onPress={() => go('apple')} />
      <Btn tone="soft" label={t('login.google')} onPress={() => go('google')} />
      <Btn tone="soft" label={t('login.mail')} onPress={() => go('mail')} />
      <Note style={{ textAlign: 'center' }}>{t('login.safe')}</Note>
    </View>
  );
}

// ---- メニューと、消す前の確認
export type MenuRow = { icon: IconName; label: string; onPress: () => void; danger?: boolean };
export const openMenu = (rows: MenuRow[], preview?: { who: string; text: string }) =>
  openSheet({
    title: t('menu.title'),
    body: (close) => (
      <View>
        {preview ? (
          <View style={styles.preview}>
            <Text style={styles.previewW}>{preview.who}</Text>
            <Text style={styles.previewT} numberOfLines={3}>
              {preview.text}
            </Text>
          </View>
        ) : null}
        <Group>
          {rows.map((r) => (
            <Row
              key={r.label}
              icon={r.icon}
              label={r.label}
              danger={r.danger}
              right={r.danger ? undefined : <View />}
              onPress={() => close(r.onPress)}
            />
          ))}
        </Group>
      </View>
    ),
  });

export const confirm = (q: { title: string; sub: string; yes: string; no?: string; onYes: () => void }) =>
  openSheet({
    title: q.title,
    body: (close) => (
      <View style={styles.gap}>
        <Para>{q.sub}</Para>
        <Btn tone="danger" icon="check" label={q.yes} onPress={() => close(q.onYes)} />
        <Btn tone="soft" icon="close" label={q.no ?? t('menu.cancel')} onPress={() => close()} />
      </View>
    ),
  });

// ---- 通報とブロック
const REASONS = ['attack', 'spam', 'pump', 'fake', 'false', 'other'] as const;
export const openReport = (who?: string) =>
  openSheet({ title: t('report.title'), body: (close) => <Report who={who} close={close} /> });
const canBlock = (who?: string): who is string => !!who && who !== ME && !getLocal().blocked.includes(who);

function Report({ who, close }: { who?: string; close: Close }) {
  const [why, setWhy] = useState<(typeof REASONS)[number] | null>(null);
  const [note, setNote] = useState('');
  const [done, setDone] = useState(false);
  if (done)
    return (
      <View style={styles.gap}>
        <Text style={styles.big}>{t('report.doneT')}</Text>
        <Para>{t('report.doneS')}</Para>
        {canBlock(who) ? (
          <>
            <Btn icon="block" label={t('menu.block', { who })} onPress={() => close(() => block(who))} />
            <Note>{t('report.blockS')}</Note>
          </>
        ) : null}
        <Btn tone="soft" icon="close" label={t('common.close')} onPress={() => close()} />
      </View>
    );
  return (
    <View>
      <Note>{t('report.lead')}</Note>
      <Group>
        {REASONS.map((k) => (
          <Row key={k} label={t(`report.${k}`)} selected={why === k} onPress={() => setWhy(k)} />
        ))}
      </Group>
      <Field
        label={t('report.note')}
        value={note}
        onChangeText={setNote}
        multiline
        maxLength={300}
        placeholder={t('report.notePh')}
      />
      <Btn
        label={t('report.send')}
        icon="flag"
        disabled={!why}
        onPress={() => setDone(true)}
        style={{ marginTop: 16 }}
      />
    </View>
  );
}
export const block = (who: string) => {
  const on = toggleBlock(who);
  toast(t(on ? 'block.on' : 'block.off', { who }));
};
/** 通報とブロックの行。人の書いた物のメニューには必ず入れる */
export const safetyRows = (who: string): MenuRow[] => [
  { icon: 'flag', label: t('menu.report'), danger: true, onPress: () => openReport(who) },
  {
    icon: 'block',
    label: t(getLocal().blocked.includes(who) ? 'menu.unblock' : 'menu.block', { who }),
    danger: true,
    onPress: () => block(who),
  },
];

// ---- 仲間に送る（配信・投稿・配信の中の図）
export type Shared = { art?: string; post?: string; fig?: string };
export const openShare = (s: Shared) =>
  openSheet({ title: t('share.title'), body: (close) => <ShareBody s={s} close={close} /> });

function ShareBody({ s, close }: { s: Shared; close: Close }) {
  const { me } = useLocal();
  const [sent, setSent] = useState<string[]>([]);
  const a = getArticle(s.art ?? '');
  const p = getPost(s.post ?? '');
  const title = a?.title ?? p?.t.split('\n')[0] ?? '';
  const url = a ? articleUrl(a.id) : postUrl(p?.id ?? '');
  const rooms = getRooms();
  const send = (id: string) => {
    const m: Omit<Message, 'me'> = { t: '', share: a?.id, post: p?.id, fig: s.fig };
    sendMessage(id, m);
    setSent((x) => [...x, id]);
  };
  return (
    <View>
      <View style={styles.preview}>
        <Text style={styles.previewW}>{s.fig ? t('room.fig', { title: s.fig }) : p ? nameOf(p.who) : 'Orchard'}</Text>
        <Text style={styles.previewT} numberOfLines={2}>
          {title}
        </Text>
      </View>
      {!me ? (
        <View style={[styles.gap, { marginTop: 14 }]}>
          <Note>{t('share.guest')}</Note>
          <Btn
            tone="soft"
            icon="user"
            label={t('login.title')}
            onPress={() => close(() => openLogin('chat', () => openShare(s)))}
          />
        </View>
      ) : rooms.length ? (
        <Group>
          {rooms.map((r) => (
            <View key={r.id} style={styles.room}>
              <Face who={r.name} size={36} square={r.kind === 'group'} {...roomIcon(r)} />
              <Text style={styles.roomT} numberOfLines={1}>
                {r.name}
              </Text>
              <MiniBtn
                label={t(sent.includes(r.id) ? 'share.sent' : 'share.send')}
                on={!sent.includes(r.id)}
                disabled={sent.includes(r.id)}
                onPress={() => send(r.id)}
              />
            </View>
          ))}
        </Group>
      ) : (
        <Note style={{ marginTop: 14 }}>{t('share.noRooms')}</Note>
      )}
      <Group>
        <Row
          icon="link"
          label={t('share.copy')}
          sub={url.replace('https://', '')}
          right={<View />}
          onPress={() => close(() => copy(url))}
        />
        {Platform.OS === 'web' ? null : (
          <Row
            icon="share"
            label={t('share.other')}
            right={<View />}
            onPress={() => close(() => Share.share({ message: `${title}\n${url}` }).catch(() => {}))}
          />
        )}
      </Group>
    </View>
  );
}

/** リンクだけを送る（プロフィール・招待）。ブラウザではコピーする */
export const openShareLink = (title: string, url: string) =>
  Platform.OS === 'web' ? copy(url) : Share.share({ message: `${title}\n${url}` }).catch(() => {});

/** 知らせと、すぐ戻すボタン（興味なし） */
export const hideGenre = (g: string) => {
  const on = toggleHidden(g);
  toast(
    t(on ? 'genre.hidden' : 'genre.shown', { g }),
    on ? { label: t('menu.undo'), onPress: () => hideGenre(g) } : undefined
  );
};

// ---- 書いたあとに、1回に1つだけ聞く。断ったら同じことは2回まで
const asked = (k: AskKey) => {
  const l = getLocal();
  setLocal({ asked: { ...l.asked, [k]: l.asked[k] + 1 } });
};
export const askAfterWrite = () => {
  const { me, writes, notifyOn, asked: n } = getLocal();
  if (!me) return;
  const next: AskKey | null =
    writes === 1 && !notifyOn && n.notify < 2
      ? 'notify'
      : writes === 2 && !me.role && n.role < 2
        ? 'role'
        : writes === 3 && !me.icon && n.icon < 2
          ? 'icon'
          : null;
  if (!next) return;
  // 送った手ごたえ（知らせ）を見せてから聞く
  setTimeout(() => {
    asked(next);
    if (next === 'notify') openAskNotify();
    else if (next === 'role') openSheet({ title: t('ask.roleT'), body: (close) => <AskRole close={close} /> });
    else openSheet({ title: t('ask.iconT'), body: (close) => <AskIcon close={close} /> });
  }, 1100);
};
export const openAskNotify = (then?: () => void) =>
  openSheet({
    title: t('ask.notifyT'),
    body: (close) => (
      <View style={styles.gap}>
        <Para>{t('ask.notifyS')}</Para>
        <Btn
          icon="bell"
          label={t('ask.notifyY')}
          onPress={() =>
            close(() => {
              setLocal({ notifyOn: true });
              if (then) then();
              else toast(t('ask.notifyOn'));
            })
          }
        />
        <Btn tone="soft" icon="close" label={t('ask.no')} onPress={() => close()} />
      </View>
    ),
  });

export function RolePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <>
      <Field value={value} onChangeText={onChange} maxLength={24} placeholder={t('edit.rolePh')} />
      <View style={styles.wrap}>
        {t('edit.roles')
          .split('・')
          .map((r) => (
            <Chip key={r} label={r} on={value === r} onPress={() => onChange(value === r ? '' : r)} />
          ))}
      </View>
    </>
  );
}
function AskRole({ close }: { close: Close }) {
  const [role, setRole] = useState('');
  return (
    <View style={styles.gap}>
      <Para>{t('ask.roleS')}</Para>
      <RolePicker value={role} onChange={setRole} />
      <Btn
        label={t('ask.roleY')}
        disabled={!role.trim()}
        onPress={() => (updateMe({ role: role.trim(), showRole: true }), close())}
      />
      <Btn tone="soft" icon="close" label={t('ask.no')} onPress={() => close()} />
    </View>
  );
}
export function IconPicker({
  value,
  onChange,
  who,
  square,
  none,
}: {
  value: number;
  onChange: (n: number) => void;
  who: string;
  square?: boolean;
  none?: boolean; // 「頭文字」も選べるようにする
}) {
  return (
    <View style={styles.wrap}>
      {Array.from({ length: ICON_COUNT + (none ? 1 : 0) }, (_, i) => (none ? i : i + 1)).map((n) => (
        <Pressable
          key={n}
          accessibilityRole="radio"
          accessibilityLabel={n ? `${t('edit.icon')} ${n}` : t('edit.iconNone')}
          accessibilityState={{ checked: value === n }}
          onPress={() => onChange(n)}
          style={pressable([styles.pick, square && { borderRadius: 20 }, value === n && styles.pickOn])}>
          {n ? (
            <Face who={who} icon={n} size={48} square={square} />
          ) : (
            <View style={styles.initial}>
              <Text style={styles.initialT}>{who.slice(0, 1).toUpperCase()}</Text>
            </View>
          )}
        </Pressable>
      ))}
    </View>
  );
}
function AskIcon({ close }: { close: Close }) {
  const [n, setN] = useState(1);
  return (
    <View style={styles.gap}>
      <Para>{t('ask.iconS')}</Para>
      <IconPicker value={n} onChange={setN} who={nameOf(ME)} />
      <Btn label={t('ask.iconY')} onPress={() => (updateMe({ icon: n }), close())} />
      <Btn tone="soft" icon="close" label={t('ask.no')} onPress={() => close()} />
    </View>
  );
}

// ---- 記事の「•••」
export const openArticleMenu = (id: string, genre?: string) => {
  const hidden = !!genre && getLocal().hidden.includes(genre);
  openMenu([
    { icon: 'link', label: t('menu.link'), onPress: () => copy(articleUrl(id)) },
    { icon: 'people', label: t('post.send'), onPress: () => openShare({ art: id }) },
    {
      icon: isSaved(id) ? 'saved' : 'save',
      label: isSaved(id) ? t('article.unsaved') : t('article.save'),
      onPress: () => toast(t(toggleSave(id) ? 'article.saved' : 'article.unsaved')),
    },
    ...(genre
      ? [{ icon: 'hide' as const, label: t(hidden ? 'genre.unhide' : 'genre.hide'), onPress: () => hideGenre(genre) }]
      : []),
  ]);
};
/** 記事の言語。英語版はまだないので、準備中と伝える */
export const openLang = () =>
  openSheet({
    title: t('lang.title'),
    body: (close) => (
      <Group>
        <Row label={t('lang.ja')} selected onPress={() => close()} />
        <Row label={t('lang.en')} sub={t('lang.soon')} />
      </Group>
    ),
  });

/** 新しいジャンルを選ぶカード（ホームを3回開いたあと） */
export function GenreAsk() {
  const [pick, setPick] = useState<string[]>([]);
  const { opens, follows, asked: n } = useLocal();
  if (opens < 3 || follows.length || n.genres >= 2) return null;
  const done = () => {
    asked('genres');
    if (pick.length) setLocal({ follows: pick, hidden: getLocal().hidden.filter((g) => !pick.includes(g)) });
  };
  return (
    <View style={styles.ask}>
      <Text style={styles.big}>{t('genre.pick')}</Text>
      <Note>{t('genre.pickSub')}</Note>
      <View style={styles.wrap}>
        {getGenres().map((g) => (
          <Chip
            key={g.name}
            label={g.name}
            on={pick.includes(g.name)}
            onPress={() => setPick((x) => (x.includes(g.name) ? x.filter((y) => y !== g.name) : [...x, g.name]))}
          />
        ))}
      </View>
      <View style={styles.askB}>
        <MiniBtn label={t('genre.later')} onPress={() => (setPick([]), asked('genres'))} />
        <MiniBtn on={!!pick.length} disabled={!pick.length} label={t('genre.pickDone')} onPress={done} />
      </View>
    </View>
  );
}

/** ログインしていないときの入口 */
export const GuestGate = ({ why, icon, title, sub }: { why: Why; icon: IconName; title: string; sub: string }) => (
  <Empty icon={icon} title={title} sub={sub} action={t('login.title')} onAction={() => openLogin(why)} />
);

export const openPerson = (who: string) => {
  if (!who) return;
  if (who === ME) router.push('/me');
  else router.push({ pathname: '/person/[who]', params: { who } });
};

const styles = StyleSheet.create({
  gap: { gap: 12, paddingTop: 4 },
  big: { color: colors.text, fontSize: 18, lineHeight: 26, fontWeight: '700' },
  code: { flexDirection: 'row', gap: 7 },
  digit: {
    flex: 1,
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitOn: { borderColor: colors.accent },
  digitT: { color: colors.text, fontSize: 22, fontFamily: fonts.monoBold },
  // 見た目は上のマスで出し、入力はこの透明な欄で受ける
  codeIn: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, opacity: 0.01, color: 'transparent' },
  preview: { padding: 12, borderRadius: 14, backgroundColor: colors.surface2 },
  previewW: { color: colors.muted, fontSize: 11.5, marginBottom: 3 },
  previewT: { color: colors.text, fontSize: 13.5, lineHeight: 20 },
  room: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  roomT: { flex: 1, color: colors.text, fontSize: 14, fontWeight: '600' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
  pick: { padding: 4, borderRadius: 30, borderWidth: 2, borderColor: 'transparent' },
  pickOn: { borderColor: colors.accent },
  initial: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialT: { color: colors.text, fontSize: 19, fontWeight: '700' },
  ask: { margin: 16, padding: 16, gap: 6, borderRadius: radius.card, backgroundColor: colors.surface },
  askB: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
});

// ---- 投稿の申請
export const openApply = () => openSheet({ title: t('apply.title'), body: (close) => <Apply close={close} /> });
function Apply({ close }: { close: Close }) {
  const [role, setRole] = useState(getLocal().me?.role ?? '');
  const [why, setWhy] = useState('');
  return (
    <View>
      <Para>{t('apply.lead')}</Para>
      <Field label={t('edit.role')} value={role} onChangeText={setRole} maxLength={24} placeholder={t('edit.rolePh')} />
      <Field
        label={t('apply.why')}
        value={why}
        onChangeText={setWhy}
        multiline
        maxLength={300}
        placeholder={t('apply.whyPh')}
      />
      <Btn
        icon="check"
        label={t('gate.ask')}
        disabled={!why.trim()}
        style={{ marginTop: 16 }}
        onPress={() =>
          close(() => {
            setLocal({ apply: 'pending' });
            toast(t('apply.done'));
          })
        }
      />
    </View>
  );
}
