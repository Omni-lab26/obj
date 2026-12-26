import { writeFileSync } from 'node:fs';
import { svg } from './letters.mjs';
import { icon, icons, upIcon, num, face } from './parts.mjs';
const sv = (w) => svg(w, { pad: 0.4, bg: 'var(--cv)' });
const btn = (t, ic, cls = '', at = '') =>
  `<button class="btn ${cls}" ${at}><span class="a">${t}</span><span class="b">${icon(ic)}</span></button>`;
const vote = (n) =>
  `<button class="up" data-n="${n}" aria-pressed="false" aria-label="いいね ${n}">${upIcon}<span class="num"><span>${n.toLocaleString()}</span></span></button>`;
const F = [
  {
    id: 'nikkei',
    w: '株式',
    lab: 'アジアの取引終わり',
    tm: '15:30',
    k: '解説',
    len: '12:48',
    t: '日経平均は3日ぶりにひと休み。半導体株で利益確定の売りが出ました',
    up: 412,
    c: 3,
    who: 'a.ishii',
    v: '下げたのは半導体だけで、値上がりした銘柄のほうが多い。',
  },
  {
    id: 'boj',
    w: '日銀',
    lab: '金融政策',
    tm: '12:18',
    k: '速報',
    len: '14:32',
    t: '日銀は金利0.75%で据え置き。でも声明にちょっと変化あり',
    up: 1204,
    c: 4,
    who: 's.tanaka',
    v: '「一部に」から「広がり」へ。12月を織り込みに行く動きは自然だと思う。',
  },
  {
    id: 'yen',
    w: '為替',
    lab: 'お昼',
    tm: '11:30',
    k: '解説',
    len: '11:05',
    t: 'ドル円は152円台へ。お昼に輸入企業の買いがまた増えてきました',
    up: 188,
    c: 2,
    who: 'k.mori',
    v: '仲値までは買い、そのあとは様子見。月末らしい動きでした。',
  },
  {
    id: 'wage',
    w: '賃金',
    lab: '読む時間 8分',
    tm: '昨日',
    k: '深掘り',
    len: '',
    t: 'なぜ日本の賃金は30年上がりにくかったのか',
    up: 640,
    c: 3,
    who: 'n.sato',
    v: '給料より雇用を守った、という説明がいちばん腑に落ちた。',
  },
];
const kind = (k) => `<em class="k ${k === '速報' ? 'k1' : k === '深掘り' ? 'k2' : ''}">${k}</em>`;
const cover = (f, c) =>
  `<div class="cover ${c}" data-art><div class="new">${sv(f.w)}</div>${f.len ? `<span class="len">${icon('play')}${f.len}</span>` : ''}</div>`;
const card = (f, i) =>
  `<article class="card"><div class="by"><span class="mk"><i></i><i></i></span><b>Orchard</b><span class="tm">${f.tm}</span>${kind(f.k)}</div>${i ? `<div class="row"><div><p class="lab">${f.lab}</p><h3 data-art>${f.t}</h3></div>${cover(f, 'sm')}</div>` : `${cover(f, 'big')}<p class="lab">${f.lab}</p><h3 data-art>${f.t}</h3>`}<button class="voice" data-art>${face(f.who)}<span><b>${f.who}</b>${f.v}</span></button><div class="acts">${vote(f.up)}<span class="act">${icon('chat')}${f.c}</span><button class="sv" aria-pressed="false" aria-label="保存">${icon('save')}</button>${btn('議論', 'next', 'sm', 'data-art')}</div></article>`;
const chips = (L, n) =>
  `<div class="chips" role="group">${L.map((c, i) => `<button aria-pressed="${i === n}">${c}</button>`).join('')}</div>`;
const cm = (id, who, role, t, up, kids = '') =>
  `<div class="cm" id="${id}"><div class="ch">${face(who)}<b>${who}</b><small>${role}</small></div><p>${t}</p><div class="cf">${vote(up)}<button class="rp" data-rp="${who}">${icon('reply')}返信</button></div>${kids ? `<div class="kids">${kids}</div>` : ''}</div>`;
const posts = [
  [
    's.tanaka',
    '債券ストラテジスト',
    '今週の米国債の入札をまとめました。先週の10年債は人気がいまひとつ。海外の買い手がどれくらい入るかを見ています。',
    48,
  ],
  ['y.okada', '地銀 運用部', '日銀が据え置きでも、預金の金利を上げる競争はじわじわ続いています。', 27],
  ['k.mori', '為替ディーラー', '声明の「広がり」の一語でここまで議論が伸びるのは久しぶり。', 29],
];
const rooms = [
  ['Mia Chen', 'Thanks! Will read it tonight', '3分前', 1],
  ['マクロ勉強会', 'y.okada：共有しました', '18分前', 3, 1],
  ['k.mori', '152円の売り、どこまで続くかな', '52分前', 0],
  ['Tokyo FX desk alumni', 'see you at the Dec meeting', '2時間前', 0, 1],
  ['s.tanaka', '例のレポート、明日送ります', '1日前', 0],
];
const tabs = [
  ['home', '最新'],
  ['library', 'ライブラリ'],
  ['people', 'みんな'],
  ['chat', 'チャット'],
];
const poll = [
  ['12月', 46],
  ['1月', 31],
  ['来年の春以降', 16],
  ['しばらくしない', 7],
];
const css = `
:root{--cv:#050506;--tx:#F2F2F3;--mu:#9A9CA3;--ac:#FF6A1A;--al:#FF3B30;--cr:#FFF3C9;--s1:#1C1D20;--s2:#2A2B30;--h:var(--s1);color-scheme:dark}
*{box-sizing:border-box;margin:0}body{background:#000;color:var(--tx);font:15px/1.75 -apple-system,"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:left;-webkit-tap-highlight-color:transparent}button:focus-visible,input:focus-visible{outline:2px solid var(--cr);outline-offset:3px}
.i{width:22px;height:22px;fill:currentColor;display:block;flex:none;overflow:visible}.i .o{fill:var(--dot,var(--ac))}.i .h{fill:var(--h)}.n{height:40px;display:block;fill:none;stroke:currentColor;stroke-width:.87;stroke-linecap:square;overflow:visible}.n .o{fill:var(--ac);stroke:none}.fc{width:28px;height:28px;border-radius:50%;background:#2A2B30;flex:none;display:block}.fc.gr{border-radius:26%}
.wrap{max-width:1180px;margin:0 auto;padding:clamp(24px,5vw,56px) clamp(16px,4vw,40px) 90px}h1{font-size:clamp(23px,3.6vw,34px);line-height:1.4;word-break:auto-phrase;text-wrap:balance}.sub{color:var(--mu);max-width:36em;margin:6px 0 36px}
.main{display:grid;grid-template-columns:393px 1fr;gap:64px;align-items:start}
.phone{position:relative;width:100%;max-width:393px;height:812px;background:#111214;--h:#111214;border-radius:44px;overflow:hidden;border:1px solid #2b2c30;margin:0 auto;isolation:isolate}.v{position:absolute;inset:0;overflow-y:auto;padding:70px 0 110px;scrollbar-width:none;display:none}.v.on{display:block}.v::-webkit-scrollbar{display:none}
.top{position:absolute;inset:0 0 auto;height:66px;padding:0 16px;display:flex;align-items:center;justify-content:space-between;z-index:3;background:linear-gradient(#111214 62%,#11121400)}.top>b{display:flex;gap:7px;align-items:center;font-size:18px}.top button{width:44px;height:44px;display:grid;place-items:center}.top .fc{width:32px;height:32px}
.mk{display:inline-flex;align-items:flex-end;gap:2px;height:15px}.mk i{width:5px;background:var(--ac);height:100%}.mk i+i{height:60%}
/* ボタン：文字の面と、丸のアイコンがすき間でつながる */
.btn{display:inline-flex;gap:2px;height:48px;font-weight:700;font-size:15px;line-height:1}.btn .a{display:flex;align-items:center;padding:0 18px 0 22px;background:var(--cr);color:#15130c;border-radius:24px 5px 5px 24px;transition:border-radius .28s,background .2s}.btn .b{width:48px;display:grid;place-items:center;border-radius:50%;background:var(--ac);color:#190a00;--h:var(--ac);--dot:#190a00;transition:transform .32s cubic-bezier(.3,1.6,.5,1)}.btn .i{width:18px;height:18px}
.btn:active .a,.btn:hover .a{border-radius:24px}.btn:active .b,.btn:hover .b{transform:translateX(4px)}.btn.dk .a{background:var(--s2);color:var(--tx)}.btn.dk .b{background:var(--s2);color:var(--cr);--h:var(--s2);--dot:var(--ac)}.btn.sm{height:36px;font-size:12.5px;margin-left:auto;position:relative}.btn.sm:after{content:"";position:absolute;inset:-5px}.btn.sm .a{padding:0 12px 0 16px;background:var(--s2);color:var(--tx)}.btn.sm .b{width:36px;background:var(--s2);color:var(--cr);--h:var(--s2)}.btn.sm .i{width:13px;height:13px}.btn.rd .a{background:var(--s2);color:#FF8A80}.btn.rd .b{background:var(--al);color:#fff}
.btn[disabled]{opacity:.4;pointer-events:none}
.chips{display:flex;gap:2px;padding:0 16px 10px;overflow-x:auto;scrollbar-width:none}.chips button{height:44px;border-block:3px solid #0000;background-clip:padding-box!important;padding:0 15px;background:var(--s2);color:#D7D8DC;font-size:12.5px;font-weight:600;border-radius:5px;white-space:nowrap;display:flex;align-items:center;transition:border-radius .25s,background .2s,color .2s}.chips button:first-child{border-radius:22px 5px 5px 22px}.chips button:last-child{border-radius:5px 22px 22px 5px}.chips button:before{content:"";width:0;height:9px;border-radius:9px;background:var(--ac);transform:scale(0);transition:.28s cubic-bezier(.3,1.6,.5,1)}.chips [aria-pressed=true]{background:var(--cr);color:#15130c;border-radius:22px!important}.chips [aria-pressed=true]:before{width:9px;margin-right:7px;transform:none}
.card{padding:18px 16px;border-bottom:1px solid #ffffff12}.by{display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:12px}.tm{color:var(--mu);font-size:12px}.k{margin-left:auto;font:normal 700 11px/24px inherit;font-style:normal;font-size:11px;line-height:24px;padding:0 9px;background:var(--s2);border-radius:5px}.k1{background:var(--al);color:#fff;border-radius:12px 5px 5px 12px}.k1:before{content:"";display:inline-block;width:8px;height:8px;border-radius:8px;background:var(--cr);margin-right:6px;animation:pu 1.6s infinite}@keyframes pu{50%{transform:scale(.45)}}.k2{background:#B79BFF;color:#160c33;border-radius:5px 12px 12px 5px}
.cover{position:relative;overflow:hidden;background:var(--cv);border-radius:14px;cursor:pointer;box-shadow:inset 0 0 0 1px #ffffff14}.new{position:absolute;inset:0}.big{aspect-ratio:16/10;margin-bottom:14px}.big .new{padding:18px 20px 40px}.cover.sm{width:112px;height:112px;flex:none}.sm .new{padding:0 7px 16px}.new svg{width:100%;height:100%;display:block}.len{position:absolute;left:8px;bottom:8px;display:flex;align-items:center;gap:5px;font-size:11px;line-height:22px;font-weight:700;padding:0 9px;border-radius:11px 4px 4px 11px;background:#26272b}.len .i{width:8px;height:8px;color:var(--ac)}
.row{display:flex;gap:14px}.row>div:not(.cover){flex:1;min-width:0}.lab{font-size:11.5px;line-height:1.5;color:var(--mu)}h3{font-size:17px;line-height:1.45;margin-top:3px;cursor:pointer;word-break:auto-phrase}
.voice{display:flex;align-items:center;gap:10px;width:100%;margin-top:12px;padding:9px 12px 9px 9px;border-radius:19px 5px 5px 19px;background:var(--s1);font-size:12.5px}.voice span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.voice b{margin-right:8px}.voice .fc{width:26px;height:26px}
.acts,.cf{display:flex;align-items:center;gap:2px;margin:8px 0 0 -8px;color:#B4B5BA;font-size:13px;font-weight:600;font-variant-numeric:tabular-nums}.up,.act,.sv,.rp{display:flex;align-items:center;gap:7px;height:44px;padding:0 8px}.acts .i,.cf .i{width:18px;height:18px;--dot:#B4B5BA}.acts .act .i{--dot:#111214;--h:#0000}.sv .i{--dot:#111214!important;--h:#0000}
.up{color:#B4B5BA}.up[aria-pressed=true]{color:var(--ac)}.up[aria-pressed=true] .i{--dot:var(--cr)}.sv[aria-pressed=true]{color:var(--ac)}.sv[aria-pressed=true] .i{--dot:var(--cr)!important}.num{display:inline-grid;overflow:hidden;height:20px;line-height:20px}.num span{grid-area:1/1}
.tabs{position:absolute;z-index:4;left:14px;right:14px;bottom:18px;display:flex;gap:8px}.tabs div{flex:1;display:flex;gap:2px;padding:5px;background:#1c1d21f2;border-radius:32px;box-shadow:0 0 0 1px #ffffff1c}.tabs button{flex:1;height:52px;display:grid;place-items:center;border-radius:6px;color:#C4C5CA;--h:#1c1d21;--dot:#C4C5CA;transition:border-radius .3s,background .2s}.tabs .i{width:24px;height:24px}.tabs [aria-current=page]{background:var(--cr);color:#15130c;--h:var(--cr);--dot:var(--ac);border-radius:26px}.tabs>button{flex:none;width:62px;height:62px;border-radius:50%;background:#1c1d21f2;box-shadow:0 0 0 1px #ffffff1c}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:4px 16px}.grid .cover{aspect-ratio:1.25;padding:0}.grid .new{padding:14px}.post{padding:16px;border-bottom:1px solid #ffffff12}.ch{display:flex;align-items:center;gap:9px;line-height:1.3}.ch b{font-size:13.5px}.ch small{color:var(--mu);font-size:11.5px}.post p{margin-top:8px;font-size:14px}.post .fc{width:36px;height:36px}
.room{display:flex;gap:12px;align-items:center;padding:12px 16px}.room .fc{width:48px;height:48px}.room div{flex:1;min-width:0;line-height:1.5}.room p{color:var(--mu);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.room span{color:var(--mu);font-size:11.5px;text-align:right}.bd{display:block;width:22px;margin:3px 0 0 auto;border-radius:50%;background:var(--ac);color:#190a00;font:700 12px/22px inherit;font-size:12px;line-height:22px;text-align:center;font-weight:800}
.art{position:absolute;inset:0;background:#0A0A0B;--h:#0A0A0B;z-index:6;overflow-y:auto;scrollbar-width:none;padding-bottom:110px;transform:translateY(102%);visibility:hidden;transition:transform .42s cubic-bezier(.2,.85,.25,1),visibility 0s .42s}.art.on{transform:none;visibility:visible;transition-delay:0s}.art .cover{border-radius:0;height:270px;box-shadow:none}.art .new{padding:74px 30px 24px}.bd0{padding:4px 18px}.bd0 h2{font-size:21px;line-height:1.45;margin:4px 0 14px;word-break:auto-phrase}.bd0>p.x{line-height:1.9;margin:0 0 20px;color:#ffffffe0}
.bar{position:absolute;z-index:8;top:14px;left:14px;right:14px;display:none;justify-content:space-between}.bar.on{display:flex}.bar:before{content:'';position:absolute;inset:-14px -14px auto;height:84px;background:linear-gradient(#0A0A0B 45%,#0A0A0B00);pointer-events:none;opacity:0;transition:opacity .25s}.bar.dn:before{opacity:1}.bar>*{position:relative}.bar span{display:flex;gap:2px}.bar button{width:44px;height:44px;display:grid;place-items:center;background:var(--s2);--h:var(--s2);color:var(--cr);border-radius:5px}.bar>button{border-radius:50%}.bar span button:first-child{border-radius:22px 5px 5px 22px}.bar span button:last-child{border-radius:5px 22px 22px 5px}.bar .i{width:17px;height:17px}
.key{background:var(--s1);border-radius:26px 6px 6px 6px;padding:20px;margin-bottom:2px}.key .n{height:64px;color:var(--cr);margin:12px 0 10px}.key small,.pl small{color:var(--mu);font-size:12px}.key b,.pl b{font-size:14px}
.pl{background:var(--s1);border-radius:6px 6px 26px 26px;padding:20px;margin-bottom:34px}.pl button{position:relative;display:flex;justify-content:space-between;align-items:center;width:100%;height:48px;margin-top:2px;padding:0 16px;background:var(--s2);border-radius:5px;overflow:hidden;font-size:14px;font-weight:600}.pl button:first-of-type{border-radius:20px 20px 5px 5px;margin-top:12px}.pl button:last-of-type{border-radius:5px 5px 20px 20px;margin-bottom:10px}.pl i{position:absolute;left:0;top:0;bottom:0;width:0;background:#44464d;border-radius:0 24px 24px 0;transition:width .6s cubic-bezier(.2,.9,.25,1)}.pl button>span{position:relative}.pl .n{height:18px;opacity:0;transition:opacity .3s .3s;position:relative}.pl.dn .n{opacity:1}.pl .me{color:#15130c}.pl .me i{background:var(--cr)}.pl .me .n{color:var(--cr)}
h4{font-size:17px;margin-bottom:12px}.cm{padding:10px;margin:0 -10px;border-radius:14px}.cm p{font-size:14px;line-height:1.65;margin-top:6px}.cm .cf{margin-top:0}.rp{color:#B4B5BA}.kids{position:relative;margin-left:13px;padding-left:15px}.kids:before{content:"";position:absolute;left:0;top:0;bottom:24px;width:4px;border-radius:0 0 4px 4px;background:var(--s2);transition:background .2s}.kids:after{content:"";position:absolute;left:-4px;bottom:12px;width:12px;height:12px;border-radius:50%;background:var(--s2);transition:.25s}.kids.lit:before,.kids.lit:after{background:var(--ac)}.cm.hi{animation:hi 2.2s}@keyframes hi{0%,35%{background:#ff6a1a38}100%{background:#ff6a1a00}}
form{position:absolute;z-index:8;inset:auto 0 0;display:none;gap:2px;padding:10px 14px 20px;background:#141518}form.on{display:flex}input{flex:1;min-width:0;height:48px;border:0;border-radius:24px 5px 5px 24px;background:var(--s2);color:#fff;padding:0 18px;font-family:inherit;font-size:16px}form button{width:48px;height:48px;border-radius:50%;background:var(--ac);color:#190a00;display:grid;place-items:center}
.toast{position:absolute;z-index:9;left:50%;bottom:98px;transform:translate(-50%,30px);opacity:0;pointer-events:none;display:flex;gap:2px;font-size:13px;font-weight:700;line-height:40px;white-space:nowrap;color:#15130c;transition:.3s cubic-bezier(.3,1.4,.5,1)}.toast.on{opacity:1;transform:translate(-50%,0)}.toast span:first-child{width:40px;border-radius:50%;background:var(--ac);display:grid;place-items:center}.toast .i{width:15px;height:15px}.toast span:last-child{background:var(--cr);padding:0 18px 0 14px;border-radius:5px 20px 20px 5px}
.side section{border-top:1px solid #2b2c30;padding:22px 0 30px}.side h2{font-size:15px;margin-bottom:16px}.side h2 small{color:var(--mu);font-weight:400;font-size:13px;margin-left:10px}.fl{display:flex;flex-wrap:wrap;gap:14px;align-items:center}.ics{display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:22px 12px;color:var(--cr);--h:#000}.ics .i{width:34px;height:34px}.side .chips{padding:0}.fcs .fc{width:52px;height:52px}.nm .n{height:46px;color:var(--cr)}.nm{gap:26px!important}.lk{transform:scale(1.7);transform-origin:left;width:190px}
.sw{width:64px;height:36px;border-radius:18px;background:var(--s2);position:relative;transition:background .25s}.sw:before{content:"";position:absolute;left:4px;top:4px;width:28px;height:28px;border-radius:50%;background:#8d8f96;transition:.32s cubic-bezier(.3,1.5,.5,1)}.sw[aria-checked=true]{background:var(--cr)}.sw[aria-checked=true]:before{transform:translateX(28px);background:var(--ac)}.ld{display:flex;gap:3px;align-items:flex-end;height:30px}.ld i{width:10px;height:100%;background:var(--ac);transform-origin:bottom;animation:ld 1s infinite alternate cubic-bezier(.5,0,.3,1)}.ld i:nth-child(2){animation-delay:-.45s}.ld i:nth-child(3){height:10px;border-radius:50%;background:var(--cr);animation:pu 1s infinite}@keyframes ld{from{transform:scaleY(.25)}}
@media(max-width:900px){.main{grid-template-columns:1fr;gap:44px}.phone{height:min(812px,88vh)}}
@media(prefers-reduced-motion:no-preference){.d{transform-box:fill-box;transform-origin:center;animation:pop .55s cubic-bezier(.3,1.6,.5,1) both;animation-delay:calc(var(--i)*35ms + 150ms)}@keyframes pop{from{transform:scale(0)}}}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
const names = ['s.tanaka', 'Mia Chen', 'k.mori', 'y.okada', 'a.ishii', 'David Ruiz', 'n.sato', 'h.kato'];
const html = `<!DOCTYPE html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Orchard ボタンとアイコンの案</title><style>${css}</style><div class="wrap"><h1>ボタンも、いいねも、同じ形から。</h1><p class="sub">表紙の文字と同じ「太い面、丸、細いすき間」で、押す所をすべて作りました。画面は実際に触れます。</p><div class="main">
<div class="phone" id="ph"><div class="top"><button aria-label="プロフィール">${face('あなた')}</button><b><span class="mk"><i></i><i></i></span>Orchard</b><button aria-label="お知らせ">${icon('bell')}</button></div>
<div class="v on" data-v="home">${chips(['最新', '解説', '速報', 'ひとこと', '深掘り'], 0)}${F.map(card).join('')}</div>
<div class="v" data-v="library"><div class="grid">${['日銀', '株式', '為替', '賃金', '物価', 'FRB'].map((w) => cover({ w }, '')).join('')}</div></div>
<div class="v" data-v="people">${posts.map(([w, r, t, n]) => `<div class="post"><div class="ch">${face(w)}<span><b>${w}</b><br><small>${r}</small></span></div><p>${t}</p><div class="cf">${vote(n)}<button class="rp">${icon('reply')}返信</button></div></div>`).join('')}</div>
<div class="v" data-v="chat">${chips(['すべて', '個人', 'グループ'], 0)}${rooms.map(([n, t, w, b, g]) => `<div class="room">${face(n, g)}<div><b>${n}</b><p>${t}</p></div><span>${w}${b ? `<i class="bd" style="font-style:normal">${b}</i>` : ''}</span></div>`).join('')}</div>
<div class="v" data-v="search">${chips(['いま話題', '記事', '人'], 0)}${F.map((f) => `<div class="card"><div class="row">${cover({ w: f.w }, 'sm')}<div style="flex:1"><h3 data-art>${f.t}</h3><p class="lab">${f.c}件の声</p></div></div></div>`).join('')}</div>
<nav class="tabs"><div>${tabs.map(([i, l], n) => `<button data-t="${i}" aria-label="${l}"${n ? '' : ' aria-current="page"'}>${icon(i)}</button>`).join('')}</div><button data-t="search" aria-label="検索">${icon('search')}</button></nav>
<div class="art" id="art"><div class="cover"><div class="new">${sv('日銀')}</div></div><div class="bd0"><p class="lab">金融政策 · 12:18</p><h2>日銀は金利0.75%で据え置き。でも声明にちょっと変化あり</h2><p class="x">日銀は今回の会合で、政策金利を変えないと決めました。市場の関心は、「次にいつ上げるのか」にすでに移っていました。</p>
<div class="key"><b>政策金利</b>${num('0.75%')}<small>前回と同じ</small></div><div class="pl" id="pl"><b>次に動くのは、いつだと思う？</b>${poll.map(([l, p]) => `<button data-p="${p}"><i></i><span>${l}</span>${num(p + '%')}</button>`).join('')}<small>答えると結果が見られます</small></div>
<h4>みんなの声</h4><div id="cs">${cm('c1', 's.tanaka', '債券ストラテジスト', '「一部に」から「広がり」へ。12月を織り込みに行く動きは自然だと思う。', 48, cm('c2', 'Mia Chen', 'FX Sales, Singapore', 'Agree, but JPY barely moved.', 21) + cm('c3', 'a.ishii', '生保 運用', '12月は年末の流動性も気になる。決めるなら1月では？', 6))}${cm('c4', 'y.okada', '地銀 運用部', '地銀としては据え置きでひと安心。', 31)}</div></div></div>
<div class="bar" id="bar"><button id="bk" aria-label="戻る">${icon('back')}</button><span><button class="sv0" aria-label="保存">${icon('save')}</button><button aria-label="共有">${icon('share')}</button></span></div>
<form id="fm"><input id="in" aria-label="コメント" placeholder="あなたはどう思う？" autocomplete="off"><button aria-label="送る">${icon('send')}</button></form><div class="toast" id="to" role="status"><span>${icon('check')}</span><span id="tt"></span></div></div>
<div class="side"><section><h2>ボタン<small>押すと丸が弾む</small></h2><div class="fl">${btn('書く', 'pen')}${btn('グループに入る', 'people', 'dk')}${btn('通報する', 'flag', 'rd')}${btn('送信中', 'send', '', 'disabled')}</div></section>
<section><h2>いいね<small>Orchard は果樹園。▲が木、丸が実。押すと実が跳ぶ</small></h2><div class="lk fl">${vote(128)}<button class="sv" aria-pressed="false" aria-label="保存">${icon('save')}</button></div></section>
<section><h2>アイコン<small>${icons.length}種類</small></h2><div class="ics">${icons.map((n) => icon(n)).join('')}</div></section>
<section><h2>絞り込み</h2>${chips(['人気順', '新しい順', '自分の声'], 0)}</section>
<section><h2>人の顔<small>写真がない人には、名前から決まる模様</small></h2><div class="fl fcs">${names.map((n) => face(n)).join('')}${face('マクロ勉強会', 1)}</div></section>
<section><h2>大事な数字</h2><div class="fl nm">${num('0.75%')}${num('38412')}${num('152.80')}</div></section>
<section><h2>切り替えと待ち時間</h2><div class="fl" style="gap:36px"><button class="sw" role="switch" aria-checked="true" aria-label="お知らせを受け取る"></button><div class="ld" role="img" aria-label="読み込み中"><i></i><i></i><i></i></div></div></section></div></div></div>
<script>
const $=s=>document.querySelector(s),A=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let par=null,tm;
const toast=t=>{$('#tt').textContent=t;$('#to').classList.add('on');clearTimeout(tm);tm=setTimeout(()=>$('#to').classList.remove('on'),1700)};
const art=on=>{['#art','#bar','#fm'].forEach(s=>$(s).classList.toggle('on',on));if(on)$('#art').scrollTop=0;reply(null)};
const reply=(who,el)=>{A('.kids').forEach(k=>k.classList.remove('lit'));par=el?el.closest('.cm'):null;$('#in').placeholder=who?who+' さんへの返信':'あなたはどう思う？';if(el){const k=par.querySelector(':scope>.kids')||par.closest('.kids');k&&k.classList.add('lit');$('#in').focus({preventScroll:true})}};
const roll=(u,on)=>{const n=+u.dataset.n+(on?1:0),b=u.querySelector('.num'),o=b.lastElementChild,s=document.createElement('span');u.setAttribute('aria-pressed',on);u.setAttribute('aria-label','いいね '+n);s.textContent=n.toLocaleString();b.replaceChildren(o,s);if(calm)return o.remove();const y=on?20:-20,E={duration:280,easing:'cubic-bezier(.2,.8,.2,1)'};s.animate([{transform:'translateY('+y+'px)'},{transform:'none'}],E);o.animate([{transform:'none'},{transform:'translateY('+-y+'px)'}],{...E,fill:'forwards'}).onfinish=()=>o.remove();if(on){const [l]=u.querySelectorAll('path');u.querySelector('circle').animate([{transform:'none'},{transform:'translateY(-26px)',offset:.45},{transform:'translateY(2px)',offset:.85},{transform:'none'}],{duration:560,easing:'cubic-bezier(.3,0,.3,1)'});l.animate([{transform:'none'},{transform:'translateY(1.5px) scaleX(1.1)',offset:.3},{transform:'none'}],{duration:560})}};
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let x;
if(x=q('.up'))return roll(x,x.getAttribute('aria-pressed')!=='true');
if(x=q('.sv')){const on=x.getAttribute('aria-pressed')!=='true';x.setAttribute('aria-pressed',on);if(x.closest('.phone'))toast(on?'保存しました':'保存を外しました');if(on&&!calm)x.firstElementChild.animate([{transform:'none'},{transform:'scaleY(.7) translateY(4px)'},{transform:'scaleY(1.15)'},{transform:'none'}],{duration:380});return}
if(x=q('.chips button')){[...x.parentNode.children].forEach(b=>b.setAttribute('aria-pressed',b===x));return}
if(x=q('.sw'))return x.setAttribute('aria-checked',x.getAttribute('aria-checked')!=='true');
if(x=q('[data-t]')){A('[data-t]').forEach(b=>b===x?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));A('.v').forEach(v=>v.classList.toggle('on',v.dataset.v===x.dataset.t));return}
if(x=q('#pl button')){$('#pl').classList.add('dn');A('#pl button').forEach(b=>{b.classList.toggle('me',b===x);b.querySelector('i').style.width=b.dataset.p+'%';b.classList.toggle('me',b===x)});$('#pl small').textContent='答えました。理由もコメントで聞かせてください';return}
if(x=q('[data-rp]'))return reply(x.dataset.rp,x);if(q('#bk'))return art(false);if(q('.sv0'))return toast('保存しました');if(q('[data-art]'))return art(true)});
$('#art').onscroll=()=>$('#bar').classList.toggle('dn',$('#art').scrollTop>150);$('#fm').onsubmit=e=>{e.preventDefault();const t=$('#in').value.trim();if(!t)return;const n=$('#c4').cloneNode(true);n.removeAttribute('id');n.classList.add('hi');n.querySelector('.fc').outerHTML=${JSON.stringify(face('あなた'))};n.querySelector('b').textContent='あなた';n.querySelector('small').textContent='たった今';n.querySelector('p').textContent=t;const u=n.querySelector('.up');u.dataset.n=0;u.setAttribute('aria-pressed',false);u.querySelector('.num').innerHTML='<span>0</span>';n.querySelector('.rp').dataset.rp='あなた';let h=$('#cs');if(par){h=par.querySelector(':scope>.kids')||par.closest('.kids');if(!h){h=document.createElement('div');h.className='kids';par.append(h)}h.append(n)}else h.prepend(n);$('#in').value='';reply(null);n.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});toast('コメントしました')};
</script></html>`;
writeFileSync('orchard-ui.html', html);
