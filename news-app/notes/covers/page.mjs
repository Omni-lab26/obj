import { words, svg } from './letters.mjs';
import { writeFileSync } from 'node:fs';
const sv = (w, p = 0.4) => svg(w, { pad: p, bg: 'var(--cv)' });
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
    v: '下げたのは半導体だけで、値上がりした銘柄のほうが多い。指数だけ見ると間違えそう。',
    p: '日経平均は3日ぶりに下がり、終わり値は38,412円でした。ここ数日上がり続けていた半導体の会社の株に、「いったん利益を確定しておこう」という売りが出たのが大きな理由です。',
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
    c: 12,
    who: 's.tanaka',
    v: '「一部に」から「広がり」へ。12月を織り込みに行く動きは自然だと思う。',
    p: '日銀は今回の会合で、政策金利を0.75%のまま変えないと決めました。市場の関心は「据え置くかどうか」ではなく、「次にいつ上げるのか」にすでに移っていました。',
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
    p: 'お昼のドル円は152円台。朝から、海外から物を買う会社の「ドルを買って円を売る」注文が多く入っています。',
  },
  {
    id: 'fomc',
    w: 'FRB',
    lab: '米国の取引終わり',
    tm: '7:00',
    k: '解説',
    len: '9:22',
    t: 'FOMCの議事要旨、12月の利下げには慎重な人が多めでした',
    up: 236,
    c: 3,
    who: 'Mia Chen',
    v: 'Dec cut is a coin toss now. Payrolls will decide.',
    p: '米国の中央銀行（FRB）が、前回の会合での話し合いのメモを公表しました。12月にもう一度利下げするかについて、「急がなくていい」という声が多かったようです。',
  },
  {
    id: 'wage',
    w: '賃金',
    lab: '読む時間 8分',
    tm: '昨日',
    k: '深掘り',
    len: '',
    t: 'なぜ日本の賃金は30年上がりにくかったのか。グラフで振り返る',
    up: 640,
    c: 3,
    who: 'n.sato',
    v: '給料より雇用を守った、という説明がいちばん腑に落ちた。',
    p: '「日本の給料はなぜ上がらなかったのか」。よく聞く問いですが、答えはひとつではありません。データを見ながらゆっくり読み解きます。',
  },
  {
    id: 'rice',
    w: '物価',
    lab: '家計',
    tm: '昨日',
    k: '解説',
    len: '',
    t: 'お米の値段、去年より2割高いまま。家計への影響は？',
    up: 301,
    c: 0,
    who: '',
    v: '',
    p: 'お米の値段は、去年の同じころより2割ほど高いままです。',
  },
];
const up = '<svg class="ic" viewBox="0 0 24 24"><path d="M12 5 20 18H4Z"/></svg>',
  talk = '<svg class="ic" viewBox="0 0 24 24"><path d="M4 5h16v11H10l-4 4v-4H4Z"/></svg>',
  play = '<svg class="pl" viewBox="0 0 10 10"><path d="M2 1l7 4-7 4z"/></svg>';
const old = {
  株式: ['#EFE9DC', '#16161A', '#A9BB8E', '#FF3B30'],
  日銀: ['#0D0D0F', '#F2F2F3', '#1E1E22', '#FF6A1A'],
  為替: ['#2A1A14', '#FFE9DA', '#A34715', '#FFD25C'],
  FRB: ['#0D0D0F', '#F2F2F3', '#1E1E22', '#FF6A1A'],
  賃金: ['#EFE9DC', '#16161A', '#A9BB8E', '#FF3B30'],
  物価: ['#EFE9DC', '#16161A', '#A9BB8E', '#FF3B30'],
};
const cover = (f, cls) => {
  const o = old[f.w];
  return `<div class="cover ${cls}" data-open="${f.id}"><div class="new">${sv(f.w)}</div><div class="old" style="background:${o[0]};color:${o[1]};--s:${o[2]};--a:${o[3]}"><b>${f.w}</b><i></i></div>${f.len ? `<span class="len">${play}${cls === 'big' ? 'YouTube の解説 · ' : ''}${f.len}</span>` : ''}</div>`;
};
const card = (f, i) =>
  `<article class="card ${f.k === '速報' ? 'brk' : f.k === '深掘り' ? 'deep' : ''}"><div class="by"><span class="mk"><i></i><i></i></span><b>Orchard</b><span class="mono">${f.tm}</span><em>${f.k}</em></div>${i ? `<div class="row"><div><p class="lab">${f.lab}<span>#${f.w}</span></p><h3 data-open="${f.id}">${f.t}</h3></div>${cover(f, 'sm')}</div>` : `${cover(f, 'big')}<p class="lab">${f.lab}<span>#${f.w}</span></p><h3 data-open="${f.id}">${f.t}</h3>`}${f.v ? `<button class="voice" data-open="${f.id}"><b>${f.who}</b>${f.v}</button>` : ''}<div class="acts"><button class="up" data-n="${f.up}" aria-pressed="false" aria-label="▲ ${f.up}">${up}<span class="num"><span>${f.up.toLocaleString()}</span></span></button><span class="act">${talk}${f.c}</span><button class="go" data-open="${f.id}">${f.k === '深掘り' ? 'じっくり読む' : '議論をのぞく'}</button></div></article>`;
const why = {
  日銀: '「日」の真ん中を、太陽の丸に',
  株式: '「式」の点を、丸いひとつに',
  為替: '「為」の4つの点を、4枚の硬貨に',
  賃金: '「貝」の足を、車輪のような丸に',
  物価: '「価」の箱に、小さな値札の点',
  FRB: '文字の穴を、丸で埋める',
};
const html = `<title>Orchard 表紙の案</title><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{--bg:#000;--cv:#050506;--tx:#F2F2F3;--mu:#9A9CA3;--ac:#FF6A1A;--al:#FF3B30;--dp:#9B7BFF;--cr:#FFF3C9;color-scheme:dark}
*{box-sizing:border-box;margin:0}body{background:var(--bg);color:var(--tx);font:15px/1.75 -apple-system,"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;text-align:left}button:focus-visible,[data-open]:focus-visible{outline:2px solid var(--cr);outline-offset:3px}
.wrap{max-width:1180px;margin:0 auto;padding:clamp(28px,6vw,72px) clamp(16px,4vw,40px) 90px}
.hero svg{display:block;width:100%;height:auto}.hero{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(18px,4vw,56px) clamp(18px,4vw,60px);align-items:center}
h1{font-size:clamp(24px,4vw,36px);line-height:1.4;margin:clamp(36px,6vw,64px) 0 8px;text-wrap:balance;word-break:auto-phrase}.sub{color:var(--mu);max-width:38em}
h2{font-size:21px;margin:0 0 6px}.main{display:grid;grid-template-columns:393px 1fr;gap:64px;margin-top:64px;align-items:start}
.phone{position:relative;width:100%;max-width:393px;height:800px;background:#111214;border-radius:44px;overflow:hidden;border:1px solid #2b2c30;isolation:isolate;margin:auto}
.feed{position:absolute;inset:0;overflow-y:auto;padding:64px 0 90px;scrollbar-width:none}.feed::-webkit-scrollbar,.art::-webkit-scrollbar{display:none}
.top{position:absolute;inset:0 0 auto;height:64px;display:flex;align-items:center;justify-content:center;gap:7px;font-weight:700;font-size:18px;z-index:3;background:linear-gradient(#111214 55%,#11121400);pointer-events:none}
.mk{display:inline-flex;align-items:flex-end;gap:2.5px;height:14px}.mk i{width:4px;background:var(--ac);border-radius:1px;height:100%}.mk i+i{height:62%}
.card{position:relative;padding:18px 16px;border-bottom:1px solid #ffffff12}.brk:before,.deep:before{content:"";position:absolute;inset:0 auto 0 0;width:3px;background:var(--al)}.deep:before{background:var(--dp)}
.by{display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:12px}.by .mk{height:11px;width:26px;justify-content:center}.mono{color:var(--mu);font:12px ui-monospace,Menlo,monospace}.by em{margin-left:auto;font:700 10px/1 inherit;font-style:normal;font-size:10.5px;padding:3px 9px;border-radius:99px;background:#ffffff1a}.brk .by em{background:var(--al)}.deep .by em{background:#9b7bff33;color:#C4B0FF}
.cover{position:relative;overflow:hidden;background:var(--cv);border-radius:16px;cursor:pointer;box-shadow:inset 0 0 0 1px #ffffff14}.cover .new{position:absolute;inset:0;display:grid;place-items:center}.big{aspect-ratio:16/10;margin-bottom:14px}.big .new{padding:18px 20px 40px}.sm{width:112px;height:112px;border-radius:12px;flex:none}.sm .new{padding:0 7px 14px}.cover svg:not(.pl){width:100%;height:100%;display:block}
.old{position:absolute;inset:0;display:none;font-family:"Hiragino Mincho ProN","Noto Serif JP","Noto Serif CJK JP",serif}.old b{position:absolute;left:8%;bottom:26%;font-size:27cqw;line-height:1;z-index:1}.cover{container-type:inline-size}.old i{position:absolute;left:8%;bottom:20%;width:26%;height:2px;background:var(--a)}.old:before{content:"";position:absolute;inset:0 6% 0 52%;background:repeating-linear-gradient(90deg,var(--s) 0 15%,#0000 15% 28%)}
.isold .old{display:block}.isold .new{visibility:hidden}
.len{position:absolute;left:10px;bottom:10px;display:flex;align-items:center;gap:5px;font-size:11px;line-height:1;font-weight:600;padding:6px 10px;border-radius:99px;background:#1b1b1fe0}.sm .len{left:6px;bottom:6px;font-size:10px;padding:4px 7px}.pl{width:8px;height:8px;fill:#fff}
.row{display:flex;gap:14px}.row>div:first-child{flex:1;min-width:0}.lab{font-size:11px;line-height:1.5;color:var(--mu)}.lab span{color:#4AA3FF;font-weight:600;margin-left:8px}
h3{font-size:17px;line-height:1.45;margin-top:4px;cursor:pointer;word-break:auto-phrase;text-wrap:pretty}
.voice{display:block;width:100%;margin-top:12px;padding:12px;border-radius:12px;background:#1C1D20;font-size:12.5px;line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#ffffffe0}.voice b{margin-right:8px;color:#fff}
.acts{display:flex;align-items:center;gap:4px;margin:8px 0 0 -8px;color:#a5a6ab;font:12.5px ui-monospace,Menlo,monospace}.up,.act{display:flex;align-items:center;gap:6px;height:44px;padding:0 9px}.ic{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round}.up .ic{transition:fill .15s}.up[aria-pressed=true]{color:var(--ac)}.up[aria-pressed=true] .ic{fill:var(--ac)}
.num{display:inline-grid;overflow:hidden;height:18px;line-height:18px}.num span{grid-area:1/1}.go{margin-left:auto;font:600 12px/1 -apple-system,"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",sans-serif;color:#fff;border:1px solid #ffffff2e;border-radius:99px;padding:11px 14px}
.brk .by .mono:before{content:"";display:inline-block;width:7px;height:7px;border-radius:9px;background:var(--al);margin-right:7px;animation:pu 1.8s infinite}@keyframes pu{0%{box-shadow:0 0 0 0 #ff3b3090}70%,100%{box-shadow:0 0 0 8px #ff3b3000}}
.art{position:absolute;inset:0;background:#000;z-index:5;overflow-y:auto;visibility:hidden;scrollbar-width:none}.art.on{visibility:visible}.art .cover{border-radius:0;height:300px;aspect-ratio:auto;box-shadow:none;margin:0}.art .new{padding:60px 26px 26px!important}.art .len{display:none}.body{padding:18px 18px 110px}.body h3{font-size:21px;cursor:auto}.body p.x{margin:14px 0 26px;line-height:1.9;color:#ffffffe0}
.back{position:absolute;z-index:7;left:14px;top:14px;width:44px;height:44px;border-radius:50%;background:#26272bd9;display:none;place-items:center}.back.on{display:grid}.back svg{width:18px;fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.cm{padding:12px 12px;border-radius:12px;margin:0 -12px 4px}.cm b{font-size:12.5px}.cm small{color:var(--mu);margin-left:7px}.cm p{font-size:13.5px;line-height:1.6}.cm.hi{animation:hi 2.2s}@keyframes hi{0%,35%{background:#ff6a1a38}100%{background:#ff6a1a00}}
form{position:absolute;z-index:7;inset:auto 0 0;display:none;gap:8px;padding:10px 14px 18px;background:#1c1d21}form.on{display:flex}input{flex:1;min-width:0;height:44px;border-radius:22px;border:1px solid #34363B;background:#26272B;color:#fff;padding:0 16px;font-size:16px}form button{height:44px;padding:0 18px;border-radius:22px;background:var(--ac);color:#160700;font-weight:700}
.sw{display:inline-flex;background:#1C1D20;border-radius:99px;padding:4px;margin:14px 0 30px}.sw button{padding:9px 18px;border-radius:99px;font-size:13px;font-weight:600;color:var(--mu)}.sw [aria-pressed=true]{background:var(--cr);color:#111}
.list{display:grid;gap:22px;padding:0;list-style:none}.list li{display:grid;grid-template-columns:150px 1fr;gap:22px;align-items:center}.list svg{width:100%;height:66px}.list b{display:block;font-size:14px}.list span{color:var(--mu);font-size:13.5px}
.try{margin:38px 0 0;padding:0;list-style:none;border-top:1px solid #2b2c30}.try li{padding:13px 0;border-bottom:1px solid #2b2c30;font-size:14px;color:#ffffffd0}.try b{color:var(--cr);margin-right:10px}
@media(max-width:900px){.main{grid-template-columns:1fr;gap:44px;margin-top:40px}.phone{height:min(800px,86vh)}.hero{grid-template-columns:1fr 1fr}.list li{grid-template-columns:118px 1fr;gap:16px}.list svg{height:52px}.side{order:2}}
@media(prefers-reduced-motion:no-preference){.d{transform-box:fill-box;transform-origin:center;animation:pop .55s cubic-bezier(.3,1.6,.5,1) both;animation-delay:calc(var(--i)*35ms + 150ms)}@keyframes pop{from{transform:scale(0)}}.isold .d{animation:none}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style><div class="wrap"><div class="hero" style="--cv:#000">${Object.keys(words)
  .map((w) => svg(w, { pad: 0, bg: '#000' }))
  .join('')}</div>
<h1>話題の漢字を、そのまま表紙に。</h1><p class="sub">太い面と丸だけで組んだ、Orchard のための文字です。話題ごとに形と色が決まっているので、読む前に何の話か分かります。</p>
<div class="main"><div class="phone" id="ph"><div class="top"><span class="mk"><i></i><i></i></span>Orchard</div><div class="feed">${F.map(card).join('')}</div><div class="art" id="art"></div><button class="back" id="bk" aria-label="戻る"><svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7"/></svg></button><form id="fm"><input id="in" aria-label="コメント" placeholder="あなたはどう思う？" autocomplete="off"><button>送る</button></form></div>
<div class="side"><h2>いまの表紙と比べる</h2><div class="sw"><button data-m="new" aria-pressed="true">新しい案</button><button data-m="old" aria-pressed="false">いまの表紙</button></div>
<ul class="list">${Object.keys(words)
  .map(
    (w) => `<li style="--cv:#000">${svg(w, { pad: 0, bg: '#000' })}<div><b>${w}</b><span>${why[w]}</span></div></li>`
  )
  .join('')}</ul>
<ul class="try"><li><b>▲を押す</b>印が跳ねて、数字が入れ替わる</li><li><b>記事を押す</b>表紙がそのまま広がる</li><li><b>記事でコメントを送る</b>書いた声がしばらく光る</li></ul></div></div></div>
<script>
const F=${JSON.stringify(F.map(({ id, t, lab, w, who, v, p, tm }) => ({ id, t, lab, w, who, v, p, tm })))},$=s=>document.querySelector(s),ph=$('#ph'),art=$('#art'),bk=$('#bk'),fm=$('#fm'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let from=null;const mine={};
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const cm=(who,t,hi)=>'<div class="cm'+(hi?' hi':'')+'"><b>'+who+'</b><small>'+(hi?'たった今':'18分前')+'</small><p>'+esc(t)+'</p></div>';
const clip=()=>{const r=from.getBoundingClientRect(),p=ph.getBoundingClientRect();return 'inset('+Math.max(0,r.top-p.top)+'px '+(p.right-r.right)+'px '+Math.max(0,p.bottom-r.bottom)+'px '+(r.left-p.left)+'px round 14px)'};
const fly=back=>{const c=art.querySelector('.cover'),r=from.getBoundingClientRect(),a=c.getBoundingClientRect();const k={transform:'translate('+(r.left+r.width/2-a.left-a.width/2)+'px,'+(r.top+r.height/2-a.top-a.height/2)+'px) scale('+(r.width/a.width)+')'};const o={duration:calm?0:back?300:420,easing:'cubic-bezier(.2,.85,.25,1)',direction:back?'reverse':'normal'};c.animate([k,{transform:'none'}],o);return art.animate([{clipPath:clip()},{clipPath:'inset(0 0 0 0 round 0px)'}],o)};
function open(id,el){const f=F.find(x=>x.id===id);from=el.closest('.card').querySelector('.cover');const c=from.cloneNode(true);c.className='cover big';c.removeAttribute('data-open');c.querySelectorAll('.d').forEach(d=>d.style.animation='none');art.innerHTML='';art.append(c);art.insertAdjacentHTML('beforeend','<div class="body"><p class="lab">'+f.lab+'<span>#'+f.w+'</span></p><h3>'+f.t+'</h3><p class="x">'+f.p+'</p><h2>みんなの声</h2><div id="cs">'+(mine[id]||[]).map(t=>cm('あなた',t)).join('')+(f.v?cm(f.who,f.v):'')+'</div></div>');art.dataset.id=id;art.scrollTop=0;art.classList.add('on');bk.classList.add('on');fm.classList.add('on');fly()}
bk.onclick=()=>{art.scrollTop=0;bk.classList.remove('on');fm.classList.remove('on');fly(true).onfinish=()=>art.classList.remove('on')};
fm.onsubmit=e=>{e.preventDefault();const t=$('#in').value.trim();if(!t)return;(mine[art.dataset.id]??=[]).unshift(t);$('#in').value='';$('#cs').insertAdjacentHTML('afterbegin',cm('あなた',t,1));$('#cs').firstChild.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})};
document.addEventListener('click',e=>{const u=e.target.closest('.up');if(u){const on=u.getAttribute('aria-pressed')!=='true',n=+u.dataset.n+(on?1:0),b=u.querySelector('.num'),o=b.lastElementChild,s=document.createElement('span');u.setAttribute('aria-pressed',on);u.setAttribute('aria-label','▲ '+n);s.textContent=n.toLocaleString();b.replaceChildren(o,s);if(calm){o.remove();return}const y=on?18:-18;s.animate([{transform:'translateY('+y+'px)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});o.animate([{transform:'none'},{transform:'translateY('+-y+'px)'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'}).onfinish=()=>o.remove();if(on)u.querySelector('.ic').animate([{transform:'none'},{transform:'translateY(-6px) scale(1.25)'},{transform:'none'}],{duration:380,easing:'cubic-bezier(.3,1.5,.5,1)'});return}
const m=e.target.closest('[data-m]');if(m){ph.classList.toggle('isold',m.dataset.m==='old');document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b===m));return}
const o=e.target.closest('[data-open]');if(o)open(o.dataset.open,o)});
</script>`;
writeFileSync('orchard-covers.html', '<!DOCTYPE html><html lang="ja">' + html + '</html>');
