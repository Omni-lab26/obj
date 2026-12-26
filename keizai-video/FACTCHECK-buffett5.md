# 事実確認の報告　台本 第5版（バフェットがいない世界で、何が変わるのか）

- 確認した日：2026-12-16（公開予定 12-20 ごろ）
- 確認した台本：`research/buffett/script/台本_第5版_バフェット後.md`（a01〜i10）
- 確認役：台本を書いていない独立の校閲者（FACTCHECK.md のプロンプトに従った）
- 範囲：台本だけ。画面の文字・写真はまだないので見ていない（作ったら、もう一度確認が要る）。
- 書き手のメモ（R9・R10・R6）は手がかりとしてだけ使い、主張はすべて元の資料を自分で開いて確かめた。開けなかったものは「読めなかった」と書いた。
- 遺言は https://steinmetzltd.com/documents/warren-buffett-will.pdf を自分で落とし、26ページを画像にして、関係するページ（表紙、p.1、p.9、p.10、p.13、p.14、p.15、p.16、p.23）を目で読んだ。

---

## 1. 総合判定：**不合格**

資料と合わない文が4つある（f03 ゲイツ財団への寄付が「亡くなったことで終わった」、g08 10年の合計と1年あたりを並べた比べ方、d23 ノボ財団の「77%を持ち続けることが決まっている」、f13 遺言の「12年以内」を「12年くらい」に弱めた）。さらに、遺言（2024年7月）の「株は全部、新しいバフェット家族財団へ」と、本人の2026年の発表（「4つの財団へ、2034年末までに」）を、つながりの説明なしに並べている（d07・f12）。これらを直し、断り書きの足りない所（d13、d26、e05、e07、h07 など）を足せば、合格に近い。

---

## 2. 直す必要があるもの

### G 誤り

| 行 | いまの文 | 問題 | 直した文の案 | 根拠 |
| --- | --- | --- | --- | --- |
| **f03** | その寄付は、亡くなったことで終わりました。 | 亡くなる前に止まっていた。ゲイツ財団が受け取った最後は2025年6月。2026年7月14日の毎年の寄付で、本人はゲイツ財団を外し、4つの家族財団だけに渡した。AP「omitted Bill Gates' foundation from his annual donations this year」「he planned to cut off donations to the Gates Foundation after his death … The decision he announced Tuesday will accelerate that plan.」 | その寄付は、亡くなる前、ことし7月の寄付から、もう止まっていました。 | AP（Josh Funk）2026-07-14 https://www.wafb.com/2026/07/14/buffett-omits-gift-bill-gates-foundation-after-microsoft-cofounders-epstein-ties-disclosed/ ／ バークシャー発表 2026-07-14 https://www.berkshirehathaway.com/news/jul1426.pdf （寄付先は4財団だけ） |
| **g08** | 結果は、インデックスファンドが10年で125.8%。プロの5本は、1年あたり0.3%から6.5%でした。 | 物差しが違うものを並べている。125.8%は10年の合計、0.3〜6.5%は1年あたりの平均。同じ物差しなら、インデックスは1年あたり8.5%、5本は10年の合計で2.8〜87.7%。いまの文だと差が実際より大きく見える。 | 結果は、1年あたりで、インデックスファンドが8.5%。プロの5本は、0.3%から6.5%でした。（合計で言うなら「10年の合計で、インデックスファンドは125.8%、プロの5本は2.8%から87.7%」） | 2017年の手紙 p.12「Final Gain … 125.8%」「Average Annual Gain … 8.5%」、表の脚注「Fund D was liquidated in 2017; its average annual gain is calculated for the nine years」https://www.berkshirehathaway.com/letters/2017ltr.pdf |
| **d23** | やせ薬で知られる製薬会社の票の、約77%を、ずっと持ち続けることが決まっています。 | 決まっているのは「票の過半数を持ち続けること」で、77%ではない。77.3%は2025年末の実際の持ち分。持っているのは財団が100%持つ子会社のノボ・ホールディングス。 | やせ薬で知られる製薬会社の票の、約77%を持っていて、票の過半数を持ち続けることが、財団の決まりで定められています。 | ノボ・ノルディスク財団「Ownership」https://novonordiskfonden.dk/en/who-we-are/ownership/ 「the Foundation must maintain a majority of the votes in the form of A shares」「about 28.1% of the share capital and about 77.3% of the votes」（2025年末、Novo Holdings が保有） |
| **f13** | 残りのお金を受け取るスーザン・トンプソン・バフェット財団にも、12年くらいで使い切ってほしい、と頼んでいます。 | 原文は「12年を超えない」の例示。「くらい」は12年を少し超えてもよいように読め、意味が弱まる。 | 残りのお金を受け取るスーザン・トンプソン・バフェット財団にも、たとえば12年以内といった期間で使い切ってほしい、と頼んでいます。 | 遺言 第12条 C(2)（PDF の p.15）「I request … annual distributions … which will exhaust such fund over a reasonable period of time (such as not longer than 12 years), rather than holding such fund … as a long-term endowment.」 |

### E 食い違い（2つの書類を混ぜている）

| 行 | いまの文 | 問題 | 直した文の案 | 根拠 |
| --- | --- | --- | --- | --- |
| **d07** | 遺言では、この株は全部、新しく作る「バフェット家族財団」へ行きます。 | 遺言（2024年7月）は、遺産の整理が終わったら「All Berkshire Shares」を新しい財団へ（第12条 C(1)）。ただし整理のあいだも、執行者は12か月以内に使う寄付のために株を慈善団体へ渡してよい（第12条 B）。一方、本人の2026年7月・11月の発表は「All my Berkshire shares will be donated to the four foundations」「by December 31, 2034」。2つの関係（家族財団を通って4財団へ行くのか）は、遺言にも発表にも報道にも書かれていない。「全部」と言い切ると、f12 と食い違って聞こえる。 | 遺言では、遺産の整理が終わったとき、残っている株は、新しく作る「バフェット家族財団」へ行くことになっています。 | 遺言 第12条 B・C(1)（PDF p.14・p.15）。バークシャー発表 2026-11-16 https://www.berkshirehathaway.com/news/nov1626.pdf |
| **f12** | そのあと、ことし7月の発表では、もっと早く、2034年の年末までに、4つの家族財団へ、と書いていました。 | ①遺言の「20年」は家族財団が「配り終えて閉じる」期限の好み。7月の「2034年末」は株を「4つの財団へ渡す」期限。別の段階なので「もっと早く」は同じものの比べに聞こえる。②「4つの家族財団」と、遺言の「バフェット家族財団」は別のもの。視聴者が取り違えやすい。③2つの関係は説明されていない。 | そのあと、ことし7月の発表では、残りの株は2034年の年末までに、子どもたちの財団など4つの財団へ渡す、と書いていました。遺言の家族財団と、この4つの財団がどうつながるのかは、まだ発表されていません。 | jul1426.pdf「my remaining shares will be donated to the four foundations one way or the other by December 31, 2034」。nov1626.pdf「four family foundations: … Susan Thompson Buffett Foundation … Sherwood Foundation, … Howard G. Buffett Foundation, and NoVo Foundation」。遺言 第12条 D(2)。AP 2026-12-14「His Berkshire shares will go to the new Buffett Family Foundation to be distributed to charity over the next eight years by his children.」https://www.pbs.org/newshour/nation/warren-buffetts-will-sets-aside-money-for-all-the-longtime-employees-at-berkshire-hathaway-headquarters |

### 断り書きが足りない C・D、言い方の修正

| 行 | いまの文 | 問題 | 直した文の案 | 根拠 |
| --- | --- | --- | --- | --- |
| **e07** | しかも、この株を買うお金の一部は、円で借りているんです。 | 「一部」は少なすぎる。会社は「投じた円とほぼ同じ額」を日本で借りていると書いている。 | しかも、この株を買った額とほぼ同じだけのお金を、円で借りているんです。 | 2025年の手紙 p.16「Berkshire has borrowed in Japan an amount roughly equivalent to the yen invested (cost basis), at an average cost of 1.2%」https://www.berkshirehathaway.com/letters/2025ltr.pdf |
| **e09**（要確認だった所） | 円で借りて、円の株を持てば、円が上がっても下がっても、損得が打ち消し合いやすくなります。 | 説明は正しい。本人がそう書いている（A）。出どころを言うと強くなる。 | （このままでよい。足すなら）バフェットさんは、為替の先は読まず、為替の損得がほぼ打ち消し合う形をめざす、と書いていました。 | 2024年の手紙「Greg and I have no view on future foreign exchange rates and therefore seek a position approximating currency-neutrality.」https://www.berkshirehathaway.com/letters/2024ltr.pdf |
| **e05** | 円で言うと、約2.5兆円が、約5.7兆円です。 | 2025年末のドルの額を、2026年12月1日のレートで円にした番組の計算。「買った額 約2.5兆円」は、実際に円で払った額ではない（買ったのは2019〜2025年で、当時のレートは違う）。 | いまのレートで円にすると、約2.5兆円が約5.7兆円、という計算になります。（または削る） | 番組の計算。時事通信 2026-03-01 は時価を「約５兆４８００億円」と、当時のレートで書いている https://www.jiji.com/jc/article?k=2026030100579&g=int （読めていない。R10 の記載） |
| **e06** | ことしは、5社とも、持ち分が10%を超えました。 | 三菱商事（10.8%）・伊藤忠（10.1%）・三井物産（10.4%）は2025年末にもう10%を超えていた。ことし超えたのは住友商事と丸紅。 | ことしまでに、5社すべてで、持ち分が10%を超えました。 | 2025年の手紙 p.15 の表。CNBC 2026-09-02「Berkshire Hathaway has a greater than 10% stake in five of Japan's largest trading houses」https://www.cnbc.com/2026/09/02/berkshire-ceo-says-japanese-bond-yields-not-a-challenge-for-trading-houses.html |
| **e12** | 株価は、小さく動いただけでした。 | ロイターの記事は12月2日朝（9:48〜11:08）の取引中の値動き。終値は確かめていない。 | 亡くなった翌日の朝の取引では、株価は小さく動いただけでした。 | ロイター 2026-12-02「伊藤忠商事、丸紅、三菱商事、三井物産が小幅安。一方、住友商事は小幅高で推移。」https://finance.yahoo.co.jp/news/detail/d7b3a1998bc177877c414052cb1015404137e53e |
| **d13** | アメリカの税の決まりで、民間の財団は、1つの会社の票を、原則20%までしか持てないんです。 | 条文の20%は「財団と、関係者（理事など）の持ち分を合わせて」。また「持てない」ではなく、超えた分に重い税（10%、期限後は200%）がかかるしくみ。 | アメリカの税の決まりで、民間の財団は、関係する人の分と合わせて、1つの会社の票を原則20%より多く持つと、重い税がかかるんです。 | 26 U.S.C. §4943(c)(2)(A)「20 percent of the voting stock, reduced by … the percentage of the voting stock owned by all disqualified persons」、(a)(1)「10 percent」、(b)「200 percent」https://www.law.cornell.edu/uscode/text/26/4943 |
| **d17** | バフェットさんは、自分の票が、いずれ市場に散っていくように作っていたわけです。 | 本人がそう書いた資料はない。遺言はむしろ「A株をなるべく長く持つ」よう勧めている（第12条 D(9)(a)）。番組の読み。 | 番組の読みですが、バフェットさんの票は、いずれ市場に散っていく作りになっている、と言えそうです。 | 遺言 第12条 D(9)（PDF p.16） |
| **d21** | 財団はフォードの株の88%を持っていて、理由は、持ち物を分けて、危なさを減らすためでした。 | ①財団の株には票がなかった（票はフォード家だけ）。票の話の章なので、言わないと「同じような道」が実際より似て見える。②当時の報道の理由は「to diversify its investments」。「危なさを減らす」は足した解釈。 | 財団はフォードの株の88%を持っていましたが、票のない株でした。売る理由は、投資先を分散するためでした。 | TIME 1955-11-14「the Foundation's 3,089,908 Ford shares (88% of all Ford stock) do not include voting shares」「to diversify its investments」https://content.time.com/time/subscriber/article/0,33009,823982-1,00.html |
| **d26** | いま、お金で数えて、バフェットさんの次に大きいのは、バンガードという会社です。 | 根拠は2025年12月末の13F（会社の委任状説明書が引用）。「いま」の数字ではない。また、バフェット氏の株はいま遺産（執行者）が持つ。 | 去年の末の届け出では、お金で数えて、バフェットさんの次に大きかったのは、バンガードという会社です。 | 2026年の委任状説明書「The Vanguard Group … reported on a Form 13F … for the quarter ended December 31, 2025 … 157,103,196 shares of Class B Stock … 11.4%」「Blackrock … 8.8%」https://www.sec.gov/Archives/edgar/data/1067983/000119312526106253/d882687ddef14a.htm |
| **h07**（要確認だった所） | バフェットさんが出すなら大丈夫だ、と市場が受け止めたことで、お金以上の意味があった出資だと言われています。 | 「と言われています」の出どころがない。ロイター 12/2 にもこの趣旨の文はない。当時の AP と、のちの Fortune に「信任票」という言い方がある。 | 当時のAP通信は、この出資を「大きな信任票」と伝えました。バフェットさんが出すなら大丈夫だ、という合図になった、という見方です。 | AP 2008-09-24（MPR 掲載）「a huge vote of confidence」、ゴールドマン株は時間外で約5%高 https://www.mprnews.org/story/2008/09/24/buffet ／ Fortune（Stephen Gandel）2013-03-28「Buffett's investment in Goldman was seen as a vote of confidence in the firm and U.S. banks in general」https://fortune.com/2013/03/28/what-buffett-deal-says-about-goldman-sachs/ |
| **c12**（要確認だった所） | 日本の国の1年の予算の、半分くらいにあたる額ですよね。 | 2026年度の一般会計当初予算は122兆3,092億円。56.2÷122.3＝46%。「半分くらい」は許せるが、「半分近く」が正確。何の予算かも言う。 | 日本の国の、ことしの年度の予算、約122兆円の、半分近くにあたる額ですよね。 | 財務省「令和8年度予算」資料「1,223,092億円」https://www.mof.go.jp/policy/budget/report/46_report/r08.pdf 、成立 2026-04-07 https://www.mof.go.jp/policy/budget/budger_workflow/budget/fy2026/index.html |
| **c03**（要確認だった所） | バークシャーの電力会社を育てて、27年間、バフェットさんの隣で働いてきた人です。 | 「27年間」は本人の追悼文どおり（A）。電力会社の経歴は本当（2008〜2018年にバークシャー・ハサウェイ・エナジーの CEO、そこで33年）。「育てて」は評価の言葉なので、事実の言い方にするのが安全。 | バークシャーの電力・エネルギー会社のトップを務め、27年間、バフェットさんと一緒に働いてきた人です。 | 委任状説明書「Between 2008 and 2018, Mr. Abel served as the Chief Executive Officer of Berkshire Hathaway Energy」「33 years of experience in various positions at BHE」。追悼文 dec0126.pdf「For 27 years, I had the privilege of working alongside Warren」 |
| **a06** | 奥さんのアストリッドさんに残す1億ドル、約160億円の使い方です。 | 遺言は1億ドルを奥さんのための信託（Marital Trust）に入れる形。奥さんに直接渡すのではない。 | 奥さんのアストリッドさんのために、信託に入れる1億ドル、約160億円の使い方です。 | 遺言 第9条 A・B（PDF p.10）「the sum of One hundred million Dollars」「a separate trust (the "Marital Trust") for the primary benefit of my wife」 |
| **a14** | 亡くなって2週間たったいま、 | 公開は12月20日ごろで、そのとき19日。 | 亡くなって2週間あまりたったいま、 | 発表 dec0126.pdf（12月1日） |
| **b08** | 公平に言うと、この時期は、利上げなどで市場全体が下げていました。 | FRB の利上げ（12月9日）は確か。ただ12月10日の急落を AP は物価高と AI 関連株の売りで説明していて、利上げだけが理由ではない。 | 公平に言うと、この時期は、利上げや物価高への不安などで、市場全体が下げていました。 | ロイター（GV Wire 転載）2026-12-09「The Federal Reserve increased interest rates by a quarter of a percentage point on Wednesday」https://gvwire.com/2026/12/09/instant-view-fed-unanimously-raises-rates-by-a-quarter-point/ ／ AP（Times Free Press）2026-12-10「inflation remains too high」https://www.timesfreepress.com/news/2026/dec/10/the-sp-500-sinks-2-9-and-the-dow-drops-1500-in-a-wipeout-on-wall-street-as-inflation-stays-high/ （有料で冒頭のみ読めた） |
| **g03** | バフェットさんは、2014年の手紙にも、ほとんど同じことを書いていました。 | バークシャーでは「2014年の手紙」は2015年に出た手紙を指す。g04 の「2014年2月」と合わせる。 | バフェットさんは、2014年2月の手紙にも、ほとんど同じことを書いていました。 | 2013年の手紙（日付 2014-02-28）https://www.berkshirehathaway.com/letters/2013ltr.pdf |

小さな言い回しの提案（直さなくても不合格にはしない）：
- g09「手数料は決して減らない」→ 原文「Fees never falter.」は「手数料は決して止まらない／揺るがない」に近い。「どんな年でも、手数料は必ずかかる」と言い換えると正確。
- h10「ほかの人がためらい、怖がっているときに」→「ほかの人がためらったり、怖がったりしているときに」（原文は「tentative or fearful」で「または」）。また原文の主語は「貸借対照表（手元のお金）が、それを可能にする」。h11 がその意味を補っているので許容。
- b07「数字で示した報道は、見つかっていません」→「番組が調べた範囲では、見つかりませんでした」。

---

## 3. 全部の主張の表

判定：A＝一次資料を自分で読んで一致、B＝独立した報道2本以上、C＝1本のみ、D＝解釈、E＝食い違い、F＝確認できず、G＝誤り。「読んだ」は自分で開いて該当の文を読んだか。

| 行 | 主張 | 判定 | 証拠 | 読んだ |
| --- | --- | --- | --- | --- |
| a01 | 12月11日、オマハの裁判所に26ページの書類 | A（写し） | 遺言 PDF 表紙「FILED COUNTY COURT PROBATE DIVISION DEC 11 2026 … DOUGLAS COUNTY COURT OMAHA, NEBRASKA」「PR 26-1950」、26ページ。AP「filed in court on Friday」。裁判所の記録システムの原本は見ていない（法律事務所の写し） | 読んだ |
| a02 | 12月1日に96歳で死去 | A | dec0126.pdf「passed away peacefully today at the age of 96」（December 1, 2026） | 読んだ |
| a03 | 60年にわたって率いた | A | sep1826 の手紙「I have served Berkshire since 1965. Sixty-plus years」。CEO は2025年末まで | 読んだ |
| a04 | 保険・鉄道・電力など | A | dec0126.pdf「insurance and reinsurance, utilities and energy, freight rail transportation …」 | 読んだ |
| a05–a07 | 第9条、1億ドル、90% S&P500 低コスト・10% 満期2年以内の国債 | A（写し）。a06 は言い方を直す | 遺言 第9条 A・B・C（PDF p.10・p.11） | 読んだ |
| a06 | 約160億円 | A（計算） | 1億×159.62＝159.6億。159.62円＝三菱UFJリサーチ&コンサルティング 2026-12-01 TTS 160.62・TTB 158.62 の中値 https://www.murc-kawasesouba.jp/fx/past/index.php?id=261201 | 読んだ |
| a08 | インデックスファンドの説明 | A（用語） | 一般的な定義どおり | — |
| a10 | 「勧めるが、指示はしない」 | A | 第9条 C「I would recommend (but not direct)」 | 読んだ |
| a09, a11–a15 | 番組の見方 | D（「僕は」「思っています」で断りあり） | — | — |
| a14 | 亡くなって2週間 | D→言い方修正 | 公開日には19日 | — |
| b03 | 12/1→12/15 B株 −3.4% | B | StockAnalysis BRK.B 終値 573.72→554.25 https://stockanalysis.com/stocks/brk.b/history/ 。Stock Titan 12/14 の途中経過（−2.2%）とも合う | 読んだ（StockAnalysis） |
| b04 | 同期間 S&P500 −6.9% | B | Yahoo Finance 7,404.20→6,893.46 https://finance.yahoo.com/quote/%5EGSPC/history/ 。12/10 の 7,046.57 は AP の記事と一致 | 読んだ |
| b05 | 市場全体より下げが小さい | A（計算） | 上の2つ | — |
| b06 | 翌日 CNBC「バフェットの割増しは消えた」 | A | CNBC（John Melloy）2026-12-02 9:05 AM「The 'Buffett premium' is gone: …」 | 読んだ |
| b07 | 割増しの大きさを数字で示した報道はない | C（CNBC 自身も数字なし。PBR 1.60 はあるが割増しとは結びつけていない） | 同上 | 読んだ |
| b08 | 利上げなどで市場全体が下げていた | B→言い方修正 | ロイター 12/9（利上げ 4.00〜4.25%）、AP 12/10（物価高・AI 株） | 読んだ（AP は冒頭のみ） |
| b10 | 舵取りは亡くなる前に渡っていた | A | CEO 2026-01-01、会長 2026-09-18 | 読んだ |
| c02 | CEO は2026年1月1日からエイベル氏 | A | 委任状説明書「succeeded Warren Buffett as Berkshire's Chief Executive Officer on January 1, 2026」 | 読んだ |
| c03 | 電力会社、27年間 | A（言い方修正） | 委任状説明書（BHE の CEO 2008〜2018）、追悼文「For 27 years」、ロイター 12/2「spent 27 years working with and learning from Buffett」 | 読んだ |
| c04 | 会長は9月18日からハワード氏 | A | sep1826.pdf | 読んだ |
| c05–c06 | その日の手紙で役目を分けた | A | 「Greg runs the company; Howard will guard its culture and values」 | 読んだ |
| c07–c08 | 保険のたとえ | A（訳は足し引きなし） | 「Think of Howard as a policy the shareholders own and hope never to claim against.」 | 読んだ |
| c09 | 保険の会社らしい言い方 | D（「僕は思いました」で断りあり） | — | — |
| c11 | 9月末、現金と短い国債 3,523億ドル、約56兆円 | A | 10-Q「(net of payables …) of $352.3 billion」https://www.sec.gov/Archives/edgar/data/1067983/000119312526452412/brka-20260930.htm 。これは保険などの事業の分で、未払いを引いた会社の言い方。貸借対照表を全部足すと約3,774億ドル | 読んだ |
| c12 | 日本の国の予算の半分くらい | A（言い方修正） | 財務省 令和8年度一般会計 1,223,092億円。46% | 読んだ（PDF の文字） |
| c13 | 9月までに自社株買い144億ドル | A | 10-Q「acquired $14.4 billion of treasury stock in the first nine months of 2026」 | 読んだ |
| c14 | 社長が会長と相談して決める決まり | A | 10-Q「Chief Executive Officer, after consultation with the Chairman of the Board, believes …」 | 読んだ |
| c15–c16 | 2人で回す形ができている | D（番組の見方） | — | — |
| c17 | 票の3割近く | A | 13D/A 2026-11-17「29.6% of the aggregate voting power」 | 読んだ |
| d02–d03 | A株とB株、A株1株→B株1,500株、お金の価値は同じ | A | compab.pdf「rights of 1/1,500th」「convertible … into 1,500 shares of Class B」 | 読んだ |
| d04 | B株1,500株で0.15票 | A（計算） | 「1/10,000th of the voting rights」→1,500÷10,000 | 読んだ |
| d05–d06 | A株18万株あまり、票29.6%、お金で12.9% | A | 13D/A「182,140 shares of Class A … 29.6% … 12.9% of the economic interest」https://www.sec.gov/Archives/edgar/data/315090/000119312526465884/primary_doc.xml | 読んだ |
| d07 | 株は全部、新しい家族財団へ | E | 遺言 第12条 B・C(1) と、2026年の発表（4財団へ）。上の表 | 読んだ |
| d08 | 財団を動かすのは3人の子ども | A | 遺言 第2条 A（執行者＝ハワード、スーザン、ピーター）、第12条 D(3)「The initial trustees … shall be my three executors」 | 読んだ |
| d09 | 票は多数決、ほかは全員一致 | A | 第12条 D(4)「vote Berkshire Shares by majority decision, but shall exercise all other authority by unanimous decision」 | 読んだ |
| d10 | A株をなるべく長く、票が意味を持つあいだ取締役の席2つ、と勧める | A | 第12条 D(9)「The Foundation would be encouraged: (a) to hold as many Class A Berkshire Shares as long as possible before converting them …; and (b) so long as the Berkshire Shares … have meaningful voting power, to request two seats on the Board」 | 読んだ |
| d11 | 家族が見張り役を続ける設計 | D（d10 の言い換え。2026年の「8年ほどで手放す」発表とは向きが違うことに触れていない） | jul1426.pdf「dispose of all of my Berkshire shares within about eight years」 | 読んだ |
| d13 | 民間財団は票を原則20%まで | D→言い方修正 | §4943(c)(2)(A) | 読んだ |
| d14 | 遺贈分は5年、さらに5年延長あり | A | §4943(c)(6)「5-year period」、(c)(7)「may extend for an additional 5-year period … unusually large gift or bequest」 | 読んだ |
| d15 | ゲイツ財団の信託が2018年、この決まりのために売ったと届け出 | A | 13D 2018「The sales were made to facilitate compliance with federal excise tax rules limiting excess business holdings by private foundations.」https://www.sec.gov/Archives/edgar/data/0001067983/000110465918046338/a18-17436_1sc13d.htm | 読んだ |
| d16 | 全部B株に換えると票は約6% | A（計算） | 下の計算 | — |
| d17 | 票が市場に散るように作っていた | D→断りを足す | — | — |
| d18–d19 | 1956年1月、フォード財団が1,020万株を売り出し | B | TIME 1956-01-02「10.2 million shares」https://time.com/archive/6610460/corporations-the-secrets-of-ford/ 、ヘンリー・フォード博物館「1956, January 17 trading of Common Stock begins」https://askus.thehenryford.org/researchguides/faq/414680 | 読んだ |
| d20 | 当時の米国で最大の株の売り出し | A（当時の報道） | TIME「the biggest common-stock offering in U.S. history」（脚注「Though not the biggest security offering of any kind」）。「普通株の売り出しで」と言えばより正確 | 読んだ |
| d21 | 88%、理由は分散 | B（言い方修正） | TIME 1955-11-14 | 読んだ |
| d22–d23 | ノボ財団、約77%をずっと持ち続ける決まり | G | 財団「Ownership」 | 読んだ |
| d23 | 「やせ薬で知られる」 | A（一般に知られた事実） | ノボ・ノルディスクは肥満症薬ウゴービの会社。財団のページでは確かめていない | — |
| d24 | 家族が見守り、そのあと手放す | D | — | — |
| d26 | お金でバフェット氏の次はバンガード | C（2025年末の届け出。時点を言う） | 委任状説明書。計算で 7.4%（ブラックロック 5.7%） | 読んだ |
| d27 | インデックスファンドを広めた会社 | A | 2016年の手紙（ボーグル氏）、2016年の手紙「a low-cost Vanguard S&P fund」 | 読んだ |
| d28 | 選ばない投資が持ち主の側に回る | D | — | — |
| e02 | 2019年7月から買った | A | 2024年の手紙「Berkshire made its first purchases involving the five in July 2019.」 | 読んだ |
| e03 | 5社の名前 | A | 2025年の手紙 p.15 の表 | 読んだ |
| e04 | 2025年末、154億ドル→354億ドル、2倍以上 | A | 2025年の手紙「Total $15,382 $35,368」（百万ドル、2025-12-31） | 読んだ |
| e05 | 約2.5兆円→約5.7兆円 | D（いまのレートでの換算と言う） | 計算 | — |
| e06 | ことし5社とも10%超 | B（言い方修正） | CNBC 2026-09-02、2025年の手紙 | 読んだ |
| e07 | 買うお金の一部を円で借りる | G寄り→直す（「ほぼ同じ額」） | 2025年の手紙 p.16 | 読んだ |
| e08 | 円建て社債、最新は11月の1,823億円 | A | 424B5「¥182,300,000,000」（2026-11-13 付、発行 2026-11-19）https://www.sec.gov/Archives/edgar/data/1067983/000119312526465047/d86634d424b5.htm 。12/1 以降の新しい発行は確かめていない（R10 は「なし」） | 読んだ |
| e09 | 円で借りて円の株→打ち消し合う | A | 2024年の手紙「seek a position approximating currency-neutrality」 | 読んだ |
| e10 | 去年2月の手紙で、グレッグと後継者が何十年も持つだろう | A（訳は足し引きなし） | 2024年の手紙（日付 2025-02-22）「I expect that Greg and his eventual successors will be holding this Japanese position for many decades」 | 読んだ |
| e11 | エイベル氏もことし9月に何十年も | A（本人の発言の報道） | CNBC 2026-09-02「a long-term investment that we intend to hold for many decades」 | 読んだ |
| e12 | 5社のトップが追悼、株価は小さく動いただけ | B（言い方修正） | ロイター 2026-12-02（5社トップのコメント）https://news.yahoo.co.jp/articles/7976b709d58ac0acc16b430a272300dbd95596ce 、ロイター「ホットストック」 | 読んだ |
| e13 | 日本の投資家に関係する | D（断りあり） | — | — |
| f02 | 2006年から合わせて479億ドル | A | ゲイツ財団ファクトシート「Warren Buffett total giving to the foundation from 2006 through 2025: $47.9 billion」https://www.gatesfoundation.org/about/foundation-fact-sheet | 読んだ |
| f03 | 寄付は亡くなったことで終わった | G | 上の表 | 読んだ |
| f04 | 2045年末に閉じる、2,000億ドル超 | A | Gates Notes「on December 31, 2045, the foundation will close its doors permanently」、財団発表 2025-05「spend more than $200 billion between now and 2045」 | 読んだ |
| f05 | 2010年にゲイツ夫妻とギビング・プレッジ、半分以上を寄付 | A | givingpledge.org「alongside Bill Gates and Melinda French Gates, founded the Giving Pledge in 2010」「give the majority of their wealth」 | 読んだ |
| f06 | 250人超が署名 | A | 同「more than 250 philanthropists」（夫婦・家族で1件の数え方） | 読んだ |
| f08 | 研究所：亡くなった22人のうち果たしたのは8人 | C（団体自身の数え。出どころは言えている） | IPS 2025-07-30「Only 8 of the 22 deceased Pledgers fulfilled their pledges」https://ips-dc.org/release-giving-pledge-at-15/ | 読んだ |
| f09–f10 | 約束だけでは動かない、だから期限を付けた | D（「と思います」で断りあり） | — | — |
| f11 | 遺言：家族財団は20年のうちに配り終えるのが望み | A | 第12条 D(2)「general preference … within 20 years of my death」。直前に「I wish to leave all such decisions to the trustees」 | 読んだ |
| f12 | 7月の発表、2034年末、4つの家族財団へ | A（発表の中身）／E（遺言との混ぜ方） | jul1426.pdf、nov1626.pdf | 読んだ |
| f13 | STBF に12年くらいで使い切って | G | 第12条 C(2) | 読んだ |
| g03–g05 | 2014年2月の手紙、受託者への助言の訳 | A（訳は足し引きなし。「(I suggest Vanguard's.)」を省いたのは可） | 2013年の手紙「My advice to the trustee could not be more simple: Put 10% of the cash in short-term government bonds and 90% in a very low-cost S&P 500 index fund.」（日付 2014-02-28） | 読んだ |
| g07 | 2008年から10年、プロが選んだ5本 | A | 2017年の手紙「a ten-year bet I had made on December 19, 2007」「picked five "funds-of-funds"」 | 読んだ |
| g08 | 125.8% と 0.3〜6.5% | G | 2017年の手紙の表 | 読んだ |
| g09 | 理由の1つは手数料、「成績は来たり去ったり…」 | A（訳は小さな提案あり） | 「fixed fees averaging a staggering 2 1/2% of assets」「Performance comes, performance goes. Fees never falter.」 | 読んだ |
| g10 | ボーグル氏を「私の英雄」 | A | 2016年の手紙「He is a hero to them and to me.」https://www.berkshirehathaway.com/letters/2016ltr.pdf | 読んだ |
| g11–g13 | バフェットさんの答え（番組の要約） | D | — | — |
| h05 | 2008年、ゴールドマン50億ドル、GE30億ドル | A | AP 2008-09-24（ゴールドマン 50億ドル）、GE 10-K 2013「On October 16, 2008, we issued … aggregate liquidation value of $3,000 million … to Berkshire Hathaway」https://www.sec.gov/Archives/edgar/data/40545/000004055414000023/geform10k2013.htm 、2008年の手紙 | 読んだ |
| h06 | 2011年、バンカメに50億ドル | A | 2011年の手紙「a $5 billion 6% preferred stock of Bank of America」 | 読んだ |
| h07 | 市場が「大丈夫だ」と受け止めた、と言われる | C→出どころを言う | AP 2008、Fortune 2013 | 読んだ |
| h08 | 翌日ロイター：エイベル氏が担えるかはまだ分からない | A（報道の文） | ロイター（Jonathan Stempel）2026-12-02「It remains unclear whether Abel can prove to be a lender of last resort.」https://wtvbam.com/2026/12/02/analysis-greg-abel-on-his-own-at-berkshire-following-warren-buffetts-death/ | 読んだ |
| h09–h10 | ことし2月の手紙、ためらい・怖がる時に投資し、嵐で踏みとどまる | A（小さな提案あり） | 2025年の手紙（日付 2026-02-28）「invest when others are tentative or fearful, and stand firm when financial storms roll through」 | 読んだ |
| h11 | それを支えるのが56兆円 | A／D | 同じ手紙「Our cash and U.S. Treasury holdings now exceed $370 billion … our dry powder」 | 読んだ |
| h12–h13, i01–i09 | 番組の見方 | D（「僕は」「と思っています」で断りあり） | — | — |
| i10 | 断り書き | — | — | — |

公開日より後の情報：使っていない（いちばん新しいのは12月15日の終値と、12月14〜15日の遺言の報道）。

---

## 4. 計算の確かめ

| 行 | 式 | 結果 |
| --- | --- | --- |
| a06 | 1億ドル × 159.62円 | 159.6億円 → 約160億円 ✓ |
| b03 | 554.25 ÷ 573.72 − 1 | −3.39% → −3.4% ✓ |
| b04 | 6,893.46 ÷ 7,404.20 − 1 | −6.90% → −6.9% ✓ |
| c11 | 3,523億ドル × 159.62円 | 56.23兆円 → 約56兆円 ✓ |
| c12 | 56.23兆 ÷ 122.31兆 | 46.0% →「半分近く」 |
| d04 | 1,500 × (1/10,000) | 0.15票 ✓ |
| d16 | 全体の票 ＝ 182,140 ÷ 0.296 ＝ 615,338。換えたあと 182,140×0.15 ＝ 27,321票。27,321 ÷ (615,338 − 182,140 + 27,321) | 5.93% → 約6% ✓（ほかの株主が何もしない場合） |
| d26 | A株換算の全体 ＝ 480,476 ＋ 1,403,805,594÷1,500 ＝ 1,416,346。バンガード 157,103,196÷1,500 ＝ 104,735 | 7.39%（ブラックロック 5.71%、バフェット氏 12.86%）✓ ただし持ち株は2025年末、株数は2026年10月末 |
| e04 | 35,368 ÷ 15,382 | 2.30倍 → 「2倍以上」✓ |
| e05 | 15,382百万ドル × 159.62 ／ 35,368百万ドル × 159.62 | 2.46兆円 ／ 5.65兆円（いまのレートでの換算） |
| g08 | 手紙の表 | インデックス：合計125.8%・年8.5%。5本：合計2.8〜87.7%・年0.3〜6.5% |
| d19 | 1,020万株 × 64.50ドル（参考、台本では言っていない） | 約6.58億ドル |
| a14 | 12月20日 − 12月1日 | 19日 |

---

## 5. 台本に足りない視点

1. **遺言と2026年の発表の関係**：遺言は「A株をなるべく長く持つ」「20年以内が好み」。本人の2026年の発表は「8年ほどで全部手放す」「2034年末までに4財団へ」。向きが違う。どちらで動くのか、家族財団と4財団の関係は、遺産からも家族からも発表がない（12月16日時点、SEC に遺産による届け出もない）。d11・d24 の「しばらくは家族が見守る」は、この不確かさを一言添えるべき。
2. **株の議決権をいま誰が持つか**：死去のあと、遺産（執行者＝子ども3人）が持つとみられるが、届け出はまだない（Stock Titan 12/14 も「分からない」と指摘、R9 の記載。自分では読んでいない）。
3. **株価の比べ方の期間**：12月1日の終値は死去の発表の前の値。期間の取り方で「上がった」とも言える（12/1→12/4 は B株 +1.4%）。b08 の断りはあるが、「期間を変えると結果も変わる」と一言あると公平。
4. **「バフェット・プレミアム」はもともと小さかった、という見方**もある（Morningstar 2025、R9 の記載。自分では読んでいない）。
5. **現金の数え方**：3,523億ドルは保険などの事業の分で未払いを引いた額。全部足すと約3,774億ドル、エイベル氏の手紙は「3,700億ドル超」。h11 で「56兆円」とまとめるのは許せるが、概要欄に数え方を書くとよい。
6. **IPS は格差を訴える立場の団体**（台本は言えている）。ギビング・プレッジは法的な縛りのない約束である点も足すと公平。
7. **ゲイツ財団を外した理由**：報道はエプスタイン氏との関係の開示と時期を結びつけたが、本人は理由ではないという趣旨を述べた（R6 の記載。自分では AP 7/15 を読んでいない）。f03 を直すとき、理由を決めつけないこと。

---

## 6. 人の目で確かめること

1. **遺言の写し**：法律事務所（A.H. Steinmetz）が載せた PDF で、裁判所の記録システムの原本ではない。公開前に、AP・Fortune などの報道と食い違いがないか、できれば裁判所の記録で確かめる。今回読んだページ：表紙、p.1、p.9、p.10、p.13、p.14、p.15、p.16、p.23。ほかのページは読んでいない（台本で使っていない）。
2. **株価**：B株の終値は StockAnalysis だけで確かめた。もう1つ（取引所や Yahoo）で12月1日と12月15日の終値を確かめる。
3. **AP 12/10 の記事**は有料で冒頭しか読めなかった。b08 の「利上げなど」の言い方は、全文で確かめるか、上の案に直す。
4. **時事通信 2026-03-01**（e05 の比べ）と **Nikkei 12/2** は開いていない。
5. **e08 の円債**：12月1日〜公開日までに新しい円建て社債が出ていないか、公開の直前に SEC EDGAR で確かめる。
6. **公開の直前に**：遺産による 13D/A、死去の 8-K、家族財団の設立の発表、エイベル氏の新しい発言が出ていないかを確かめる（出ていたら d07・d11・f12 の言い方が変わる）。
7. 画面の文字（図、カード、出典の表記）と写真はまだない。作ったら、この報告の直した文と数字に合っているか、もう一度確認する。とくに g05・g09・h10 の訳のカードは「番組の訳」と原文を並べる。

---

## 第2回（12月16日）

- 確認した日：2026-12-16（公開予定 12-20 ごろ）
- 確認した台本：`research/buffett/script/台本_第5版_バフェット後.md`（第2稿）。初稿との差分を1行ずつ取り、第1回で指摘した行と、新しく足した行・書き換えた行だけを確かめた。
- 確認役：台本を書いていない独立の校閲者。検索の要約は手がかりにだけ使い、主張は元のページ・PDF を自分で開いて該当の文を読んだ。
- 遺言は同じ写し（steinmetzltd.com）をもう一度落とし、PDF の p.15（第12条 C・D）、p.16（D(3)〜(9)）、p.17（D(9)(a)(b)）、p.24（署名 2024年7月）、p.26（受付印）を画像で読んだ。

### 1. 総合判定：**不合格**（直しは小さい）

第1回の G・E はすべて直っていて、新しく足した主張もほとんどが一次資料で確かめられた（d04、d15b、d16、f03b、c13b・c14、e06・e06b、i06b・i06c ほか）。ただ、書き換えた d10 に、遺言にない条件（「配り終えるまでのあいだは」）が入り、遺言の「票が意味を持つあいだは」が落ちた（G）。また d02b の B株を出した理由は、本人の説明（手数料の高い「まねした投資信託」をつぶすため）と力点が違う。この2行を直し、g11 の断りを足せば合格になる。

### 2. 直す必要があるもの

| 行 | いまの文 | 判定・問題 | 直した文の案 | 根拠 |
| --- | --- | --- | --- | --- |
| **d10** | さらに、配り終えるまでのあいだは、A株をなるべく長く持ち、取締役の席を2つ求めるよう勧めています。 | **G**。遺言に「配り終えるまで」という条件はない。席を2つ求めるのは「財団の株の票が意味を持つあいだ」。A株のほうは「B株に換える前に、なるべく長く」。第1稿のほうが正しかった。 | さらに、B株に換えるのはなるべく遅らせてA株で持ち、票が意味を持つあいだは、取締役の席を2つ求めるよう勧めています。 | 遺言 第12条 D(9)（PDF p.16〜17）「(a) to hold as many Class A Berkshire Shares as long as possible before converting them into Class B Berkshire Shares; and (b) so long as the Berkshire Shares held by the Foundation have meaningful voting power, to request two seats on the Board of Directors of Berkshire」 |
| **d02b** | A株は、1株がおよそ1億3,000万円。ふつうの人でも買いやすいように、小さく分けたのがB株です。 | 値段は確認（A）。理由は**本人の説明と力点が違う**（G寄りの D）。1996年の B株について、本人は、贈り物に便利・自分で分割できる、という点に触れたうえで「We are making this move, though, for other reasons」と書き、理由を、手数料の高い「バークシャーのまね」の投資信託が売り込まれるのを防ぐため、としている。B株はそのための「少額の商品」。「ふつうの人が買いやすいように」だけだと、本人が否定した理由に聞こえる。また、いまの1,500分の1は2010年の50分割から。 | A株は、12月15日の終値で、1株およそ1億3,000万円。B株は、その1,500分の1の値段で買える株です。|1996年に、手数料の高い「バークシャーのまね」の投資信託が売り込まれそうになり、それに対抗して、少ない額で直接買える株として作られました。（短くするなら2文目だけ「B株は、その1,500分の1の値段で買える株です。」） | 1995年の手紙（1996年公開）https://www.berkshirehathaway.com/letters/1995.html 「We are making this move, though, for other reasons - having to do with the appearance of expense-laden unit trusts purporting to be low-priced "clones" of Berkshire」「Through our creation of the B stock - a low-denomination product far superior to Berkshire-only trusts - we hope to make the clones unmerchandisable.」「that is the reason we are creating the B stock」。株価：StockAnalysis BRK.A 12/15 終値 829,700.00 https://stockanalysis.com/stocks/brk.a/history/ |
| **g11** | つまり、バフェットさんの答えはこうです。ふつうの人は、自分のような天才を探さなくていい。 | **D（断り不足）**。番組のまとめなのに、本人の答えとして言い切り、「自分のような天才」という、本人が言っていない自画自賛の言葉を本人の口に入れている（初稿は「自分のような人」）。 | つまり、番組なりにまとめると、バフェットさんの答えはこうです。ふつうの人は、腕のいい選び手を探さなくていい。 | 2013年の手紙・2016年の手紙・2017年の手紙に「天才」に当たる自称はない（第1回で読んだ範囲） |

小さな言い回しの提案（直さなくても不合格にはしない）：
- **e01**「『変えない』と約束されている株」：かぎかっこは誰かの発言に見える。本人の言葉は「for the very long term」「committed to supporting their boards」、エイベル氏は「intend to hold」。→「長く持ち続けると言われている株もあります」。
- **h09**「ことし2月に初めて書いた株主への手紙」：原文は「my first annual letter」。→「ことし2月、初めて書いた年に1度の株主への手紙で」。
- **d26**：「大きかった」と過去形にしたので許せるが、第1回の案どおり「去年の末の届け出では」と時点を言うほうが確か。
- **h07** 後半「という合図になったわけです」：8章は「僕の見方」と断ってあるので許せる。「という合図になった、と僕は見ています」ならより安全。
- **d15b**：年に1度の株を受け取っていたのは正確には「ビル&メリンダ・ゲイツ財団信託」。d15 で「信託」と言っているので「財団」でも大きな誤解はない。

### 3. 確かめた主張の表

「読んだ」は自分で開いて該当の文を読んだか。

**第1回で指摘した行**

| 行 | 第2稿の文（要点） | 判定 | 証拠 | 読んだ |
| --- | --- | --- | --- | --- |
| f03 | 7月の寄付から、もう止まっていた | A（直った） | jul1426.pdf：寄付先は4財団だけ「to four foundations: 9,000,000 shares to the Susan Thompson Buffett Foundation and 1,000,000 shares to each of the Sherwood Foundation, Howard G. Buffett Foundation and Novo Foundation」https://www.berkshirehathaway.com/news/jul1426.pdf 。jun2725.pdf では Gates Foundation Trust が入っていた | 読んだ |
| g08 | 1年あたり 8.5%、5本は 0.3〜6.5% | A（直った） | 2017年の手紙の表（第1回で読んだ） | 第1回 |
| d23 | 票の約77%、過半数を持ち続けるのが決まり | A（直った） | 財団「Ownership」（第1回で読んだ）「must maintain a majority of the votes」「about 77.3% of the votes」 | 第1回 |
| f13 | たとえば12年以内といった期間で、使い切ってほしい | A（直った） | 遺言 第12条 C(2)（PDF p.15）「such as not longer than 12 years」 | 読んだ |
| d07 | 遺産の整理が終わったとき、残っている株は家族財団へ | A（直った） | 遺言 第12条 C(1)（PDF p.15）「All Berkshire Shares and the sum of Ten million Dollars ($10,000,000) shall be distributed to the BUFFETT FAMILY FOUNDATION」。第12条 B の整理中の寄付と合わせ、言い方は妥当 | 読んだ |
| f12 | 7月の発表：残りの株は2034年末までに4つの財団へ。子どもたちの財団など | A（直った） | jul1426.pdf「my remaining shares will be donated to the four foundations one way or the other by December 31, 2034」「each of the three foundations managed by each of my children」 | 読んだ |
| e07 | 買った額とほぼ同じだけ円で借りる | A（直った） | 2025年の手紙「Berkshire has borrowed in Japan an amount roughly equivalent to the yen invested (cost basis)」https://www.berkshirehathaway.com/letters/2025ltr.pdf | 読んだ |
| e05 | いまのレートで円にすると | D（断りあり、直った） | 計算 | — |
| e06 | 最初は10%未満にとどめると約束 | A | 2024年の手紙「From the start, we also agreed to keep Berkshire's holdings below 10% of each company's shares.」https://www.berkshirehathaway.com/letters/2024ltr.pdf | 読んだ |
| e12 | 翌日の朝、5社の株は小さく動いただけ | B（直った） | 第1回のロイター | 第1回 |
| d13 | 関係する人の分と合わせて、20%より多く持つと重い税 | A（直った） | §4943（第1回で読んだ） | 第1回 |
| d17 | 配るたびに票は軽くなり市場に散る。僕は本人が選んだ道だと思う | D（断りあり、直った）。前半の仕組みは d04・d16 の事実どおり | — | — |
| d21 | 88%、票のない株、投資先を分けるため | B（直った） | TIME 1955-11-14（第1回で読んだ）「do not include voting shares」「to diversify its investments」 | 第1回 |
| d26 | 大株主の届け出で、次に大きかったのはバンガード | C（時点は言っていないが過去形。上の提案） | 委任状説明書（2025年末の13F） | 第1回 |
| h07 | 当時の AP は、大きな信任票だと伝えた | A（直った） | AP 2008-09-24（MPR 掲載）。記者の地の文で、ゴールドマンへの出資を「a huge vote of confidence for one of the survivors of the credit crisis」。同じ記事で、ゴールドマン株と株価指数先物が時間外で上げた https://www.mprnews.org/story/2008/09/24/buffet | 読んだ |
| c12 | ことしの予算、約122兆円の半分近く | A（直った） | 財務省 令和8年度 1,223,092億円（第1回で読んだ） | 第1回 |
| c03 | 電力・エネルギー会社のトップを務め、27年間 | A（直った） | 委任状説明書・追悼文（第1回） | 第1回 |
| a06 | 奥さんのために、信託に入れる1億ドル | A（直った） | 遺言 第9条 | 第1回 |
| a14 | 亡くなって2週間あまり | A（直った） | 12/1→12/20 で19日 | — |
| b08 | 利上げや物価高への不安などで | B（直った） | 第1回のロイター・AP | 第1回 |
| g03 | 2014年2月の手紙 | A（直った） | 2013年の手紙（2014-02-28） | 第1回 |
| g09 | 手数料は決して止まらない | A（直った） | 「Fees never falter.」 | 第1回 |
| h10 | ためらい、恐れているときに投資し、嵐で踏みとどまる | A | 2025年の手紙「invest when others are tentative or fearful, and stand firm when financial storms roll through」 | 読んだ |

**新しく足した行・書き換えた行**

| 行 | 主張 | 判定 | 証拠 | 読んだ |
| --- | --- | --- | --- | --- |
| a08 | S&P500＝アメリカの代表的な500社の株価をまとめた指数。インデックスファンド＝会社を選ばず指数に連動させる投資信託 | A（用語。一般的な定義どおり。正確には約500社・時価総額で重みづけ） | S&P DJI の公式ページは 403 で読めなかった | 読めなかった |
| d02b | A株1株およそ1億3,000万円 | A（計算） | StockAnalysis BRK.A 12/15 終値 829,700.00。B株の終値 554.25 と 1,500倍の関係が合う | 読んだ |
| d02b | ふつうの人が買いやすいように、小さく分けたのがB株 | G寄りの D→直す | 1995年の手紙（上の表） | 読んだ |
| d03 | いつでもB株1,500株に換えられる | A | compab.pdf「convertible at any time, at the holder's option, into 1,500 shares of Class B」「This conversion privilege does not extend in the opposite direction.」https://www.berkshirehathaway.com/compab.pdf | 読んだ |
| d04 | A株をB株に換えると、票はもとの15% | A（計算） | compab.pdf「a Class B share has 1/10,000th of the voting rights of a Class A share」。1,500×1/10,000＝0.15 | 読んだ |
| d09 | 票は多数決、それ以外は全員一致 | A | 遺言 第12条 D(4)（PDF p.16）「shall exercise the authority to vote Berkshire Shares by majority decision, but shall exercise all other authority by unanimous decision」 | 読んだ |
| d09b | 1人が反対しても家族が動けなくならないための書き分け | D（「僕は…と思います」で断りあり） | — | — |
| d10 | 配り終えるまでのあいだは… | **G** | 上の表 | 読んだ |
| d15b | バフェットさんが毎年株を贈っていた財団 | A（受け取ったのは「Bill & Melinda Gates Foundation Trust」） | jun2824.pdf「The schedule for annual grants was made on June 26, 2006」「9,930,357 to the Bill & Melinda Gates Foundation Trust」https://www.berkshirehathaway.com/news/jun2824.pdf 、jun2725.pdf も同じ | 読んだ |
| d16 | これまでの寄付は毎回、A株をB株に換えてから財団に渡していた | A | jun2824.pdf・jun2725.pdf・jun2123.pdf の本人の言葉「I have converted A shares into B shares before making contributions.」。nov1626.pdf・jul1426.pdf も「convert … Class A shares into … Class B shares … and will donate」 | 読んだ |
| d16b | 残ったA株を全部B株に換えたら、票は29.6%→約6% | A（計算。第1回と同じ。13D/A 2026-11-17 の 182,140株） | EDGAR で 11/17 より後の届け出なし | 読んだ |
| d17 | 番組の見方 | D（断りあり） | — | — |
| d28b | 家族が手を離したあとの見張り役は、まだ決まっていない | D（決めた資料・報道は見つからない） | — | — |
| c04b | 取締役会の説明 | A（用語） | — | — |
| c09 | ふだんは出番がない、道を外れそうなときに止める役。僕はそう受け取った | D（「僕は…受け取りました」で断りあり） | sep1826.pdf の原文は保険のたとえだけ | 第1回 |
| c13 | 9月までに144億ドル買い戻し | A | 10-Q「Berkshire acquired $14.4 billion of treasury stock in the first nine months of 2026」https://www.sec.gov/Archives/edgar/data/1067983/000119312526452412/brka-20260930.htm | 読んだ |
| c13b | 買い戻すと出回る株が減り、1人あたりの取り分が増える | A（仕組みの説明。持ち分の割合が増える、の意味で正しい） | 10-Q の1株あたり計算の説明（平均株数で割る） | 読んだ |
| c14 | 本当の価値より安いと思うときに、社長が会長と相談して決める | A | 10-Q「any time that Berkshire's Chief Executive Officer, after consultation with the Chairman of the Board, believes that the repurchase price is below Berkshire's intrinsic value, conservatively determined」 | 読んだ |
| e06b | 上限に近づくと、5社が上限をゆるめることに同意 | A | 2024年の手紙「But, as we approached this limit, the five companies agreed to moderately relax the ceiling.」 | 読んだ |
| e06b | ことしまでに5社すべてで10%超 | B | CNBC 2026-09-02「Berkshire Hathaway has a greater than 10% stake in five of Japan's largest trading houses」https://www.cnbc.com/2026/09/02/berkshire-ceo-says-japanese-bond-yields-not-a-challenge-for-trading-houses.html ／ MoneyDJ（科技新報 転載）2026-07-02：日本の変更報告書で、三菱商事 9.67%→11.06%（4/30）、住友商事 9.29%→10.30%（5/12）、三井物産 9.82%→10.83%（6/24）、丸紅 9.30%→10.32%（6/25）https://finance.technews.tw/2026/07/02/berkshire-hathaway-boosts-mitsui-marubeni-stake-over-10-percent/ （伊藤忠は同社の3月の記事の見出しのみ。日本の EDINET の原本は見ていない） | 読んだ |
| e08 | いちばん新しい円建て社債は11月の1,823億円 | A（12/16 時点も） | EDGAR：バークシャーの届け出は 2026-11-19 の 8-K が最後で、そのあと 424B5 なし | 読んだ |
| e09b | 為替の先は読まない、だから打ち消し合う形をめざす、と書いた | A | 2024年の手紙「Greg and I have no view on future foreign exchange rates and therefore seek a position approximating currency-neutrality.」 | 読んだ |
| e10 | 去年2月の手紙：グレッグと後継者が何十年も | A | 2024年の手紙「I expect that Greg and his eventual successors will be holding this Japanese position for many decades」 | 読んだ |
| e11 | エイベル氏も9月に何十年も | A | CNBC 2026-09-02「a long-term investment that we intend to hold for many decades」 | 読んだ |
| f03b | 2024年に本人が、この約束は自分が死んだら終わる、と書いていた | A | jun2824.pdf（2024-06-28）「The lifetime commitments expire upon my death or at an earlier time if certain conditions set forth in the 2006 letter occur.」（5つの財団への約束全体の話。2025年の発表も同じ文） | 読んだ |
| f11 | 2024年に書いた遺言、20年のうちに配り終えるのが望み | A | 遺言 署名「this 24th day of July 2024」（PDF p.24）、第12条 D(2)「general preference … within 20 years of my death」（PDF p.15） | 読んだ |
| f12b | 遺言の家族財団と4つの財団のつながりは、まだ発表されていない | A（12/16 時点） | バークシャーの発表は dec0126.pdf が最後 https://www.berkshirehathaway.com/news/2026news.html 。EDGAR に遺産の届け出なし。報道（AP 12/14 系列、Startup Fortune 12/15）は「家族財団が2034年末までに配る」とまとめているが、遺産・家族・会社の説明の引用はない | 読んだ |
| g05b | 受託者＝奥さんのためにお金を預かって管理する人 | A（用語） | 2013年の手紙「My advice to the trustee」（奥さんのための信託） | 第1回 |
| g11 | バフェットさんの答え：自分のような天才を探さなくていい | **D（断り不足）** | 上の表 | — |
| h09 | ことし2月に初めて書いた株主への手紙 | A（言い方の提案あり） | 2025年の手紙「as I write my first annual letter to you」「Gregory E. Abel … February 28, 2026」 | 読んだ |
| i06 | 家族の票が散り、選ばない投資の割合が大きくなる | D（8章の「僕の見方」の続き。S&P500 は浮動株で重みづけるので、家族の株が市場に出るほど指数ファンドの持ち分が増える、という筋は通る） | — | — |
| i06b・i06c | S&P500 の指数ファンドを持つ人は、少しだけバークシャーの持ち主。バークシャーも500社に入っている | A | S&P 2010-01-26「Berkshire Hathaway Inc. (NYSE: BRK.B) will replace Burlington Northern Santa Fe Corp. (NYSE: BNI) in the S&P 100 and S&P 500 indices」https://prnewswire.com/news-releases/standard--poors-announces-changes-to-us-indices-82725322.html ／ CNBC 2010-02-12「Index mutual funds that mimic the performance of the S&P had to buy Berkshire Class B shares」／ いま：SPDR S&P 500 ETF の上位10銘柄（2026-12-15 時点）に「Berkshire Hathaway Inc Class B 1.73%」https://www.ssga.com/us/en/intermediary/etfs/state-street-spdr-sp-500-etf-trust-spy | 読んだ |

### 4. 計算の確かめ

| 行 | 式 | 結果 |
| --- | --- | --- |
| d02b | 829,700ドル × 159.62円 | 1億3,244万円 →「およそ1億3,000万円」✓（12月1日の終値 859,800ドルなら約1億3,700万円。日付を言うとよい） |
| d02b | 829,700 ÷ 1,500 | 553.13ドル（B株の終値 554.25ドルとほぼ同じ）✓ |
| d04 | 1,500 × 1/10,000 ÷ 1 | 0.15 → 15% ✓ |
| d16b | 第1回の計算（182,140株、29.6%） | 5.93% → 約6% ✓ |
| i06b | 1万円 × 1.73% | S&P500 の指数ファンド1万円のうち、約173円分がバークシャー（参考） |

### 5. 台本に足りない視点

1. **B株の生い立ち**：B株はもともと、高い手数料の「まね投信」から小口の投資家を守るために作られた。「選ばない投資・手数料」の章（g）とつながる話で、d02b を直すときに使える。
2. **報道のまとめ方の食い違い**：AP 系列やほかのサイトは「家族財団が2034年末までに配る」と、遺言と2026年の発表を1つにまとめて書いている。台本の f12b（つながりは未発表）は正しいが、視聴者がこうした報道を見て「台本と違う」と思うかもしれない。概要欄で「遺言は20年が望み、2034年は本人の2026年の発表」と分けて書くとよい。
3. **日本の届け出とバークシャーの手紙の割合の違い**：バークシャーの2025年の手紙では、三菱商事・伊藤忠・三井物産は2025年末に10%超。日本の変更報告書では、三菱商事・三井物産が10%を超えたのは2026年（4月・6月）。計算のもとの株数が違うとみられる。台本は「ことしまでに」なのでどちらでも正しいが、画面に%を出すなら出どころを1つに決める。
4. **ゲイツ財団を外した理由**：f03・f03b は理由を決めつけていない（よい）。視聴者が「なぜ早めたのか」と思うので、言うなら「本人は理由をくわしく説明していません」程度にとどめる。

### 6. 人の目で確かめること

1. **公開の直前（12月19日ごろ）に、もう一度**：EDGAR（バフェット氏 CIK 315090、バークシャー CIK 1067983）に、遺産による 13D/A・Form 4、死去の 8-K、新しい円建て社債（424B5）が出ていないか。バークシャーの発表一覧（2026news.html）に家族財団の発表がないか。出ていたら d07・d16・d28b・f12b・e08 の言い方が変わる。12月16日の時点では、どちらにも11月19日より後の届け出・12月1日より後の発表はなかった。
2. **S&P DJI の公式ページ**（a08 の定義、i06c の構成銘柄）は 403 で読めなかった。SPDR の保有一覧と S&P の2010年の発表で代わりに確かめた。
3. **伊藤忠の10%超**と、日本の変更報告書の原本（EDINET）は見ていない。台本の e06b は CNBC と MoneyDJ の2本で B にしたが、画面に会社ごとの%を出すなら EDINET で確かめる。
4. **A株の終値**は StockAnalysis だけ。もう1つ（取引所や Yahoo）で12月15日の値を確かめる。
5. 画面の文字・写真はまだない。作ったら、d10 と d02b の直した文、i06b の「1.73%」（出すなら日付つき）に合っているか、もう一度確認する。

---

## 第3回（12月16日）

- 確かめた行：台本の「## 第3稿の直し」に挙がった d02b、d02c（新しい行）、d10、d26、e01、g11、h09 だけ。
- 確認役：台本を書いていない独立の校閲者。資料は自分で落として読んだ（遺言は p.16〜17 を画像にして目で読んだ）。

### 1. 総合判定：**不合格**（直すのは e01 の1行だけ）

d10・d02b・d02c・g11 は一次資料と合い、第2回の指摘は直った。ただ e01 の「長く持ち続けると**約束されている**株」は言い過ぎ。資料にあるのは「とても長い期間持つ」「何十年も持つと思う」「持つつもりだ」という見込み・意向で、約束ではない（第2回でも「言われている」を提案していたが、「約束」が残った）。e01 を直せば合格。

### 2. 直す必要があるもの

| 行 | いまの文 | 判定・問題 | 直した文の案 | 根拠 |
| --- | --- | --- | --- | --- |
| **e01** | 持ち主が変わっていく一方で、\|長く持ち続けると約束されている株もあります。日本の5大商社の株です。 | **G（言い過ぎ）**。バークシャーが約束したのは「持ち分を10%未満にとどめる」こと（のちに5社がゆるめた）で、持つ期間ではない。期間について本人は「very long term」「I expect … for many decades」、エイベル氏は「intend to hold」。「約束」は意味を強めている。 | 持ち主が変わっていく一方で、\|何十年も持ち続けるつもりだと、会社が言っている株もあります。（44字）＋「日本の5大商社の株です。」 | 2024年の手紙 https://www.berkshirehathaway.com/letters/2024ltr.pdf 「Our holdings of the five are for the very long term, and we are committed to supporting their boards of directors. From the start, we also agreed to keep Berkshire's holdings below 10% of each company's shares.」「I expect that Greg and his eventual successors will be holding this Japanese position for many decades」／CNBC 2026-09-02「a long-term investment that we intend to hold for many decades」（第2回で読んだ。今回は 403 で読めなかった） |

直さなくても不合格にはしない提案：
- **d02b・d02c**：続けて聞くと、1996年から「1,500分の1」だったように聞こえる。1996年は「30分の1」（1995年の手紙「Each share of the "B" will have the rights of 1/30th of an "A" share」）。足すなら d02c のあとに「最初は、A株の30分の1の株でした。」（15字）。
- **d02c**「バークシャーのまね」のかぎかっこ：本人も「"clones"」と引用符つきで書いているので許せる。画面では「番組の訳」と添えるとよい。

### 3. 確かめた主張の表

| 行 | 主張 | 判定 | 証拠 | 読んだ |
| --- | --- | --- | --- | --- |
| d02b | A株は12月15日の終値で1株およそ1億3,000万円 | A | Yahoo Finance BRK-A 日足 2026-12-15 close 829,700.0 ／ StockAnalysis 同日 Close 829,700.00（2つで一致。第2回の「人の目で」4 は済み）。B株の終値 554.25 で 1,500倍の関係も合う | 読んだ |
| d02b | B株は、その1,500分の1の値段で買える株 | A | compab.pdf（2010-01-20 更新）「A share of Class B common stock has the rights of 1/1,500th of a share of Class A」「The Class B can never sell for anything more than a tiny fraction above 1/1,500th of the price of A」（B株が割安になることはありうる、と同じ文書。「買える」はおおむねの意味で許せる）https://www.berkshirehathaway.com/compab.pdf | 読んだ |
| d02c | 1996年に作られた | A | 1996年の手紙「the only stock that Berkshire had outstanding before May 1996」「first in May when we sold the B shares for cash」https://www.berkshirehathaway.com/letters/1996.html | 読んだ |
| d02c | 手数料の高い「バークシャーのまね」の投資信託に対抗して | A | 1995年の手紙「We are making this move, though, for other reasons - having to do with the appearance of expense-laden unit trusts purporting to be low-priced "clones" of Berkshire」「They would be sold by brokers working for big commissions」「that is the reason we are creating the B stock」https://www.berkshirehathaway.com/letters/1995.html | 読んだ |
| d02c | 少ない額でも直接買える株として | A | 同「Through our creation of the B stock - a low-denomination product far superior to Berkshire-only trusts - we hope to make the clones unmerchandisable.」 | 読んだ |
| d10 | B株に換えるのはなるべく遅らせてA株で持つ。票が意味を持つあいだは取締役の席を2つ求める。勧めている | A（直った） | 遺言 第12条 D(9)（PDF p.16〜17、紙の -15-〜-16-）「The Foundation would be encouraged: (a) to hold as many Class A Berkshire Shares as long as possible before converting them into Class B Berkshire Shares; and (b) so long as the Berkshire Shares held by the Foundation have meaningful voting power, to request two seats on the Board of Directors of Berkshire」https://steinmetzltd.com/documents/warren-buffett-will.pdf 。主語（財団）は d07〜d09 の流れで分かる | 読んだ |
| d26 | 去年の末の大株主の届け出で、お金で数えてバフェット氏の次はバンガード | A | 委任状説明書 2026-03-13（DEF 14A）「The Vanguard Group … reported on a Form 13F filed with the SEC for the quarter ended December 31, 2025, it was the beneficial owner of 157,103,196 shares of Class B Stock. Such shares represent 11.4%」、BlackRock 8.8%、State Street 5.3%、バフェット氏「Percentage of Aggregate Economic Interest」13.7 https://www.sec.gov/Archives/edgar/data/1067983/000119312526106253/d882687ddef14a.htm 。5%超の持ち主はこの4者だけなので、2番目はバンガード | 読んだ |
| e01 | 長く持ち続けると約束されている | **G（言い過ぎ）** | 上の表 | 読んだ |
| g11 | 番組なりにまとめると…腕のいい選び手を探さなくていい | D（断りあり、直った）。「天才」は消えた。g05・g08・g09 の内容から外れていない | — | — |
| h09 | ことし2月に初めて書いた、年に1度の株主への手紙 | A（直った） | 2025年の手紙「as I write my first annual letter to you」「Gregory E. Abel Chief Executive Officer February 28, 2026」、h10 の原文「invest when others are tentative or fearful, and stand firm when financial storms roll through」https://www.berkshirehathaway.com/letters/2025ltr.pdf | 読んだ |

### 4. 計算の確かめ

| 行 | 式 | 結果 |
| --- | --- | --- |
| d02b | 829,700ドル × 159.62円（番組のレート、12/1） | 1億3,244万円 → およそ1億3,000万円 ✓ |
| d02b | 829,700ドル × 161.76円（12/15 の終値レート、Yahoo JPY=X） | 1億3,421万円 → それでも「およそ1億3,000万円」✓ |
| d02b | 829,700 ÷ 1,500 | 553.13ドル（B株終値 554.25ドル）✓ |
| d26 | バンガード 157,103,196 ÷ 1,500 ＝ 104,736（A株換算）。全体 510,766 ＋ 1,390,722,404 ÷ 1,500 ＝ 1,437,914 | 約7.3%（BlackRock 約5.6%、State Street 約3.4%、バフェット氏 13.7%）→ 2番目 ✓。株数は委任状の基準日（2026年3月）の数なので、出典メモの「約7.4%」とは少し違う。台本は%を言っていないので問題なし |

### 5. 人の目で確かめること

1. e01 を直したら、画面の文字も同じ言い方にする（「約束」を出さない）。
2. 第2回の「人の目で」1（公開直前の EDGAR と発表一覧の確認）は、まだ残っている。
3. CNBC 2026-09-02 は今回 403 で読めなかった。e01 の案は2024年の手紙だけでも支えられる。

---

## 第4回（12月16日）

- 確かめた所：台本の e01・e13（「## 第4稿の直し」）と、画面の文字の d26・d02c（`src/talk/buffett5.shots.ts` の 569行、747〜753行）。e01・e13 の場面の画面の文字も見た。
- 確認役：台本を書いていない独立の校閲者。委任状説明書は第3回で落とした原本を読み直した。

### 1. 総合判定：**不合格**（直すのは d26 の画面の日付の書き方だけ）

e01・e13 の声と d02c の画面は資料と合う。ただ d26 の画面は、2つの数字を両方とも「2025年末の届け出」としている。バンガードの約7.3%は2025年末の13F によるが、バフェット氏の13.7%は委任状説明書の表にある**2026年3月4日時点**の数字。出典の書き方が資料と合わない（E）。画面の文字を2か所直せば合格。声（d26）は直さなくてよい。

### 2. 直す必要があるもの

| 所 | いまの文字 | 判定・問題 | 直した文の案 | 根拠 |
| --- | --- | --- | --- | --- |
| **d26 画面**（747行 kicker） | 大株主の届け出（2025年末）　お金で数えた割合 | **E**。13.7%は2025年末の数字ではない | 大株主の割合　お金で数えて | 委任状説明書 2026-03-13「Beneficial ownership of the Corporation's Class A and Class B Stock on March 4, 2026 by the executive officers and directors」（この表に Warren E. Buffett「Percentage of Aggregate Economic Interest」13.7）。バンガードは「reported on a Form 13F filed with the SEC for the quarter ended December 31, 2025 … 157,103,196 shares of Class B Stock … 11.4%」https://www.sec.gov/Archives/edgar/data/1067983/000119312526106253/d882687ddef14a.htm |
| **d26 画面**（753行 出典） | 出典：バークシャーの2026年の委任状説明書（2025年末の届け出による） | **E**。同上 | 出典：バークシャーの2026年の委任状説明書（バフェットさんは26年3月4日、バンガードは25年末）（50字） | 同上 |

（別のやり方：バフェット氏も2025年末の数字にそろえる。ただ委任状説明書には載っていないので、ほかの一次資料で探す必要がある。）

直さなくても不合格にはしない提案：
- **e13 画面**（832行）「1人の人ではなく、何十年も持つという会社の考えの上に」：声では「僕はそう見ています」と断っているが、画面の文字だけだと事実のまとめに見える。「（僕の見方）」を足すとより安全。

### 3. 確かめた主張の表

| 所 | 主張 | 判定 | 証拠 | 読んだ |
| --- | --- | --- | --- | --- |
| e01（声） | 何十年も持ち続けるつもりだと、会社が言っている株 | A（直った） | 2024年の手紙（CEO としてのバフェット氏）「Our holdings of the five are for the very long term」「I expect that Greg and his eventual successors will be holding this Japanese position for many decades」https://www.berkshirehathaway.com/letters/2024ltr.pdf ／ CNBC 2026-09-02 エイベル氏「intend to hold for many decades」（第2回で読んだ）。「約束」は消えた | 読んだ（第3回） |
| e01（画面） | 章の題と写真（東京・丸の内）だけ。「約束」の文字はない | A | shots.ts 760〜775行 | 読んだ |
| e13（声） | 商社の株は、1人ではなく、何十年も持つという会社の考えの上に乗っている。僕はそう見ています | D（断りあり、直った） | 「会社の考え」は e10（2024年の手紙）・e11（エイベル氏）の事実で支えられる。「約束」は消えた | 読んだ（第3回） |
| e13（画面） | 1人の人ではなく、何十年も持つという会社の考えの上に | D（声の断りあり。上の提案） | shots.ts 832行 | 読んだ |
| ほかの「約束」 | e06（10%未満）、f03b（寄付の約束）、f05・f08（ギビング・プレッジ）に残る | A（どれも資料にある約束。言い過ぎではない） | 2024年の手紙「we also agreed to keep … below 10%」、jun2824.pdf「lifetime commitments」 | 読んだ（第2回・第3回） |
| d02c（画面） | 1996年、手数料の高い「まね」の投資信託に対抗して作られた（当時はA株の30分の1） | A | 1995年の手紙「Each share of the "B" will have the rights of 1/30th of an "A" share」「Their price, though, should be in the neighborhood of 1/30th of the price of the A shares」、1996年の手紙「Each Class B share has an economic interest equal to 1/30th of that possessed by a Class A share」 | 読んだ（第3回） |
| d26（画面） | バフェットさん 13.7% | A（数字）／**E（時点の書き方）** | 委任状説明書の表（2026年3月4日時点） | 読んだ |
| d26（画面） | バンガード 約7.3% | A（番組の計算として妥当） | 13F（2025年末）157,103,196株。下の計算 | 読んだ |
| d26（画面） | 棒の長さ | A | 13.7×80＝1,096、7.3×80＝584。比が数字と合う | 読んだ |
| d26（声） | 去年の末の届け出で、お金で数えてバフェット氏の次はバンガード | A（第3回のまま） | 5%超はバフェット氏・BlackRock 8.8%・Vanguard 11.4%・State Street 5.3%（B株の割合）。お金で数えるとバンガードが2番目 | 読んだ |

### 4. 計算の確かめ

| 所 | 式 | 結果 |
| --- | --- | --- |
| d26 画面 | 157,103,196 ÷ 1,500 ＝ 104,735（A株換算）÷（510,766 ＋ 1,390,722,404 ÷ 1,500 ＝ 1,437,914） | 7.28% |
| d26 画面 | 委任状の11.4% × 927,148（B株のA株換算）÷ 1,437,914 | 7.35% → どちらでも「約7.3%」✓ |

### 5. 人の目で確かめること

1. d26 の画面を直したら、kicker と出典の行が両方とも直っているかを見る。
2. 第2回の「人の目で」1（公開直前の EDGAR と発表一覧の確認）は、まだ残っている。

### 第4回のあとの直し（制作側）
- d26 の画面：kicker を「大株主の割合　お金で数えて」、出典を「バークシャーの2026年の委任状説明書（バフェットさんは26年3月4日、バンガードは25年末）」に。確認役の案のとおり。
- e13 の画面に「（僕の見方）」を足した。
- 台本（声）は第4回で合格。画面の2か所は確認役の文案をそのまま入れた。

## 第5回（12月16日）：画面の文字と写真・映像の説明（第4回のあとに変わった所）

確認役：台本を書いていない独立の校閲者。範囲は `git diff aa0ae98` の `buffett5.shots.ts` と `credits.json`。文字が変わったのは a05、c02、c17、d18、e01・e02、g11、h05 の7場面。ほかは表示のきっかけ・色・大きさだけ。

### 1. 総合判定：不合格（2か所）
1. e02「住友商事」のカード：写真の出どころは「大手町プレイス ウエストタワー」とだけ書いていて、本社だという裏づけがない。
2. h05〜h07 リーマン本社前の写真：関係のない人（テレビのリポーターなど）の顔が大きく写っている。

### 2. 確かめた所（要約）
- A（正しい）：a05・a06 の文字、c02 の風力発電所の説明（LoC、2016年）、c17 の映像の説明と文字、d18 のフォード財団の建物（2022年）、e01・e02 の「2019年7月から」、三菱商事・三井物産・伊藤忠商事・丸紅の本社写真、リーマンの説明文、h05 の組み合わせ、credits.json の9件。
- D（断りあり）：c02 のエイベル氏の文字の横の風車（人が写らず、どの会社の風車とも言っていない）、g11（「番組のまとめ」の断り）。

### 第5回のあとの直し（制作側）
- 住友商事：会社の公式サイトの会社概要で、本社は「大手町プレイス イーストタワー」（千代田区大手町二丁目3番2号）と確かめた（https://www.sumitomocorp.com/ja/jp/about/company/profile）。写真はウエストタワーのまま、小さい文字を「写真は各社の本社ビル（東京）。住友商事だけは、本社がある大手町プレイスの西側の棟（本社は東側の棟）」に直した。東側の棟の写真は、Wikimedia の回数制限で今日は探せなかった。
- リーマン：原本（3840×2560）の上の部分 x1500〜3100、y0〜900 を切り出し、人が写らない版にした。「SEP 15」の電光の帯は残る。説明の文はそのまま。
- g11：上の行を、確認役の案どおり「番組なりにまとめると、バフェットさんの答えは」に直した。
- 制作側の見立て：上の直しで、第5回の指摘はすべて片づいた。

### 第5回の直しの確認（確認役、12月16日）
**合格**：直した3か所（e02 住友商事の断り、h05 リーマン本社前の切り出し、g11 の前置き）は、どれも直っている。確認役が公式の会社概要を自分で開き、書き出した動画のコマ 16900・27700・26300 で確かめた。概要欄の断り（西側の棟、一部を切り出して使用）も合う。
- 残る「人の目で」：c17 の本人映像（印・文字と顔・本人が話しているように見えないか）、三菱商事の写真を3か所で使う件、伊藤忠の写真が2007年の撮影であること、公開直前の EDGAR と発表一覧の確認。

## 第6回（12月16日）：画面の文字の全部（通し）

確認役：台本を書いていない独立の校閲者。shots.ts の45場面の文字を全部読み、全場面の止め絵を見た。バークシャーの手紙（2016・2017・2024・2025年分）と発表（nov1626・jul1426・jun2824）、伊藤忠商事の発表（2026-03-02）は自分で開いて読んだ。

### 1. 総合判定：不合格（画面の文字だけ。声は直さなくてよい）
- g4（g09）：「手紙（2017年2月）の趣旨」は誤り。「Fees never falter.」は2017年分の手紙で、日付は2018年2月24日。
- e3・e2：出典の行が資料と合わない。「ほぼ同じだけ円で借りている」はエイベル氏の手紙（2026年2月）、「10%未満・上限をゆるめる」は2024年分の手紙（2025年2月）、「5社すべてで10%超」は CNBC と変更報告書の報道。
- d1：棒の「100」「15」に単位がなく、「100票」と読める。
- h07：AP の「信任票」はゴールドマンへの出資についての言葉。次の行は番組の見方なのに、かぎかっこで AP の言葉に見える。
- f10：画面が言い切り（声は「〜んだと思います」）。

### 第6回のあとの直し（制作側。どれも確認役の案のとおり）
- g09「バフェットの株主への手紙（2018年2月）の趣旨」。g10 に「（2017年2月の手紙）」と「『私の英雄だ』は番組の訳」。
- e3 の出典「バークシャーの株主への手紙（2025年2月、2026年2月）、社債の発行の届け出（2026年11月）」、注「バフェットの株主への手紙（2025年2月）」。
- e2 の出典「バークシャーの株主への手紙（2025年2月、2026年2月）、大量保有の変更報告書の報道・CNBC（2026年）」（「各社の発表」はやめた）。
- d1 の棒「100%」「15%」、名前「B株1,500株にすると」。出典を「1995年分の株主への手紙（1996年3月）、株価は終値（StockAnalysis、Yahoo Finance）」。
- h07「AP通信（2008年9月）：ゴールドマンへの出資は『大きな信任票』」「バフェットさんが出すなら大丈夫だ、という合図（番組の見方）」。
- f10「だから、期限を付けたのだと思う（番組の見方）」。
- 提案も入れた：b09「（番組の見方）」、i02「僕の答え：」、f04 の計画の棒を2025年から（「2025〜45年　2,000億ドル超」、「いま」の印は外した）、f1 の出典に「バークシャーの発表（2024年6月）」、a07「約10%」、d07 の矢印「整理が終わったら、残った株を」。

### 第6回の直しの確認（確認役、12月16日）
**合格**：第6回で直すとした6か所と、提案した6か所は、全部直っている。確認役が差分と止め絵（out/fix8、out/fix9）で確かめた。1996年3月1日付の手紙の日付は会社のページで確かめた。
- 人の目で：e2 の右下の出典と左下の「1ドル＝159.62円で換算」が近い（重なりはない）。公開直前の EDGAR と発表一覧の確認、c17 の本人映像の見え方は残っている。

## 3分版（2026-12-17）画面の文字の確認

- 確認した日：2026-12-17
- 確認したもの：`src/short/Short.tsx` の画面の文字（`<Txt>`・`<Source>`・`<Credit>`・地の div）、図が言っていること（ドーナツ、くさび、点の動き、賭けのグラフ、遺言のページ）、写真・映像とクレジット。止め絵は `out/short2/` の19枚を見た。声（台本_第5版_3分.md の23行）は合格済みなので見直していない。ただし、行を抜いたことで画面に断りが要るようになった所は見た。
- 確認役：台本・画面を書いていない独立の校閲者。遺言の写し（steinmetzltd.com）の PDF p.2・p.10・p.11 を画像で読んだ。バークシャーの発表（2025-05-05、2026-09-18、2026-12-01）、ゴールドマンの 8-K（2008-09-29 提出）、AP（PBS 掲載 2026-12-14）を自分で開いた。Wikimedia の API は回数制限で開けず、写真の出どころは手元の記録（`_raw` の説明文、写真候補_第3版・第5版）で確かめた。

### 1. 総合判定：不合格（直すのは画面の3か所。声は直さなくてよい）

1. 遺言の 90%・10% の画面に「約」がない。遺言の原文は「approximately 90%」「approximately 10%」（長い版は第6回で「約」を付けて直してある）。
2. 遺言の場面の出典「遺言 第9条（AP通信の報道から）」が資料と合わない。AP の記事（12月14日）には、第9条も 90%・10% も出てこない。番組は遺言の写しそのものを読んでいる。
3. d28 で、バフェットさんの「票」の点が、バンガードの塊に集まる絵になっている。①バンガードは亡くなる前（2025年末）から大きな持ち主で、バフェットさんの株が回ったわけではない。②バンガードが持つのは票の軽いB株で、票で数えると約2.6%しかない。「大きい」のはお金で数えた場合（約7.3%）。長い版の声 d26 にあった「お金で数えて」が3分版では抜けたので、画面で言わないと、票の話の続きでバンガードが大きな票を持つように見える。

### 2. 表

| 画面の文字・絵 | 判定 | 根拠・出典 | 直し方 |
| --- | --- | --- | --- |
| 12月1日　96歳で死去／ウォーレン・バフェット | OK | dec0126.pdf「passed away peacefully today at the age of 96」（December 1, 2026） | — |
| 写真：U.S. International Trade Administration（Public Domain） | OK | credits.json、概要欄_第5版（SelectUSA 2015、米政府の著作物）。Bar・Company・Votes の丸い顔写真にはクレジットがないが、パブリックドメインで終わりのカードに載っているので可 | — |
| 遺言のページ「遺言／Last Will and Testament」「第7条〜第10条」「説明のためのイメージ（遺言の実物ではありません）」、第9条に赤丸 | OK | 遺言 p.2「declare this to be my last will and testament」。第9条（NINTH）の(C)のすぐ後に第10条（TENTH）が続く（PDF p.11）。実物でないと書いてあるので、行の数や位置は問題にしない | — |
| **90%**／S&P500の インデックスファンド 手数料の安いもの | **要修正** | 遺言 第9条(C)（PDF p.11）「invested approximately 90% in one or more low-cost S&P 500 index funds」。声 a07 も「およそ90%」。長い版の画面は第6回で「約90%」に直した | 「**約90%**」 |
| **10%**／国債（2年以内） | **要修正** | 同「the balance of approximately 10% invested in short-term U.S. government securities with maturities of not more than two (2) years」。「2年以内」が何の2年か分からず、日本の視聴者には日本の国債にも読める | 「**約10%**」／「**米国債（満期2年以内）**」 |
| 90%・10% の帯が何のお金の分け方か | 要確認 | 3分版では a06（奥さんのための信託に入れる1億ドル）を抜いた。a07 の時点では遺産全部の分け方に見える（a09「奥さんのお金は」まで約8秒あく）。遺言 第9条(A)(B)「One hundred million Dollars」「the "Marital Trust"」 | 帯の上に小さく「**奥さんのための信託（1億ドル）の預け方**」を足す（強く勧める） |
| 出典：遺言 第9条（AP通信の報道から） | **要修正** | AP（PBS 掲載）2026-12-14 https://www.pbs.org/newshour/nation/warren-buffetts-will-sets-aside-money-for-all-the-longtime-employees-at-berkshire-hathaway-headquarters には「had talked about … investing it in an index fund」とあるだけで、第9条・90%・10% は書かれていない。番組は遺言の写しを読んでいる | 「出典：**バフェットの遺言 第9条（2024年7月署名、2026年12月11日提出）**」（長い版と同じ） |
| 世界一有名な「株を選ぶ人」／＝ 選ばない投資 | OK（D） | 声 a09 と同じ趣旨の言い回し。インデックスファンドは銘柄を選ばない投資なので、等号の中身は正しい | — |
| S&P500：アメリカの代表的な500社を、選ばずにまるごと | OK | 第2回 a08（一般的な定義。正確には約500社・時価総額で重みづけ） | — |
| 500の四角のうち1つに「バークシャー・ハサウェイ」、「会社」「株の票」「わたしたちのお金」 | OK | 第2回 i06c（S&P 2010-01-26 の発表、SPDR の保有一覧）。ほかの3つは章の見出し | — |
| バークシャー・ハサウェイの中／前の社長 バフェットさん（空いた席から2本の線） | OK | may0525.pdf「Warren Buffett Berkshire's Chairman and CEO」。社長と会長を両方していたので、1つの席から2本に分かれる絵は合う | — |
| 社長（CEO）グレッグ・エイベル／2026年1月1日から | OK | may0525.pdf「appoint Greg Abel to become Berkshire's President and CEO effective on January 1, 2026」。委任状説明書（第1回 c02） | — |
| 取締役会の会長 ハワード・バフェット／長男・9月18日から | OK | sep1826.pdf（September 18, 2026）「Howard G. Buffett … as Chairman of the Board」（同日の発表で「effective immediately」は名誉会長の側の表現。会長の選任も同日）。「長男」：ハワード氏は1954年生まれ、弟ピーター氏は1958年生まれ（一般に知られた生年。今回は一次資料では確かめていない。遺言 p.2 は3人の名前を挙げるだけ） | — |
| 出典：バークシャーの発表（2025年5月・2026年9月） | OK | may0525.pdf（2025-05-05）、sep1826.pdf | — |
| 写真：USDA / Lance Cheung（Public Domain） | OK（概要欄は要確認） | 使っている `bf3_howard_2016.jpg` は Commons「2016_Ag_Outlook_Forum_(20160225-OCE-LSC-0022).jpg」を右の人を落として切り抜いたもの（候補のファイルと見比べた）。概要欄_第5版には **0027** しか載っていない | 3分版の概要欄に「USDA / Lance Cheung（Public Domain）https://commons.wikimedia.org/wiki/File:2016_Ag_Outlook_Forum_(20160225-OCE-LSC-0022).jpg」を載せる |
| 株を持つ人の票／会社を最後に決める（灰色の輪） | OK | 用語の説明 | — |
| 3割近く／バフェットさん1人で、赤いくさび＝輪の29.6% | OK（出典の行は要確認） | 13D/A 2026-11-17「29.6% of the aggregate voting power」（第1回 c17）。くさびの角度は 0.296 周で数字と合う。ただ、この数字の場面に出典の行がない（ほかの数字の場面にはある） | 左下に「出典：**バフェットさんの届け出（2026年11月、米証券取引委員会）**」を足す |
| 遺言：遺産の整理が終わったら／バフェット家族財団／新しく作る、くさびが箱に入る | OK | 遺言 第12条 C(1)「All Berkshire Shares … shall be distributed to the BUFFETT FAMILY FOUNDATION」（第2回で読んだ）。「整理が終わったら」の断りがあり、声 d07 の「残っている株」と合う | — |
| くさびが 29.6% から約6% に細る（d17「票は軽く」） | OK | 残ったA株を全部B株に換えた場合の計算 5.93%（第1回 d16）。画面に数字は出していないので、細り方は「軽くなる」の絵として許せる | — |
| 配るたびに、票は市場へ／本人が選んだ道（番組の見方） | OK（D、断りあり） | 第2回 d17 | — |
| インデックスファンドの会社／バンガード | OK（提案） | 2016年の手紙など（第1回 d27）。バンガードは指数でない投資信託も出しているので、長い版の「インデックスファンドを広めた、投資信託の会社」がより正確 | 「インデックスファンドを広めた会社」（提案） |
| **散った票の点が、緑の塊（バンガード）に集まる**／選ばない投資が バークシャーの大きな持ち主に | **要修正** | 委任状説明書（2026-03-13）「The Vanguard Group … for the quarter ended December 31, 2025 … 157,103,196 shares of Class B Stock … 11.4%」。お金で数えると約7.3%（第4回の計算）。票で数えると 157,103,196÷10,000＝15,710票、全体 182,140÷0.296≒615,338票の約2.6%。①2025年末の持ち分で、亡くなる前から。②票は小さい。点が集まる絵は「バフェットさんの票がバンガードへ移った」と言ってしまう | 絵：赤い点は散ったまま消し、バンガードの塊は**別のもの**として（例：画面の外から灰色の四角が集まる）出す。文字：「バークシャーの|大きな持ち主に」の下に小さく「**お金で数えて、バフェットさんの次（2025年末）**」を足す |
| 出典：大株主の届け出（2025年末） | OK（提案） | 長い版の声 d26 の言い方と同じ。正確には委任状説明書が引くバンガードの 13F | 「出典：**バークシャーの2026年の委任状説明書（バンガードの2025年末の届け出）**」（提案） |
| なぜ、選ばないほうがいいのか／10年の賭け／2008年から10年間／プロが選んだ5本／S&P500のインデックスファンド | OK | 2017年の手紙「a ten-year bet I had made on December 19, 2007」「picked five "funds-of-funds"」（第1回 g07） | — |
| 1年あたりの成績、軸 0・5・10%、インデックス 8.5%、プロの5本 0.3〜6.5% の灰色の帯 | OK | 2017年の手紙の表「Average Annual Gain」S&P 8.5%、5本は 0.3%（D）〜6.5%（C）。帯の上下・赤い棒の高さは軸の目盛りと合う（yv(8.5)、yv(0.3)〜yv(6.5)）。D は9年分（脚注）だが声も同じで、第1回で可とした | — |
| 出典：バークシャーの株主への手紙（2018年2月） | OK | 2017年分の手紙、日付 2018-02-24（第6回） | — |
| 1人の腕より、仕組み | 要確認（D） | 3分版では g11（「番組なりにまとめると」）を抜いたので、賭けの結果のすぐ後に本人の結論のように出る。中身は本人の助言（2016年の手紙「Both large and small investors should stick with low-cost index funds」）から外れてはいない | 小さく「**（番組のまとめ）**」を添える（勧める） |
| でも、1つだけ／仕組みにしきれないもの | OK（D） | 見出しの形で、声 h03「と思います」が支える | — |
| 危ないときに、お金を出す人への 信用（本人の映像、音なし） | OK | 映像の 0.5秒・3秒のコマを見た。WH.GOV の印・名前の字幕・終わりの画面は使う範囲に入っていない | — |
| 映像：The White House（Public Domain） | OK | 写真候補_第5版（obamawhitehouse.archives.gov の著作権方針）、概要欄_第5版に載っている | — |
| 2008年　金融危機／ゴールドマン・サックスに 50億ドル／GEに 30億ドル | OK | ゴールドマン 8-K（2008-09-29 提出）別紙「Berkshire Hathaway to Invest $5 Billion in Goldman Sachs September 23, 2008」https://www.sec.gov/Archives/edgar/data/886982/000095012308011720/y71480exv3w1.htm ／GE 10-K 2013「On October 16, 2008, we issued … $3,000 million … to Berkshire Hathaway」（第1回 h05） | — |
| 出典：各社の米証券取引委員会への届け出 | OK | 上の2つの届け出 | — |
| 写真：2008年9月15日、リーマン・ブラザーズ本社前　Robert Scoble（CC BY 2.0、一部を切り出し） | OK | Commons の説明文（`_raw/lehman_hq_bankruptcy_day_2008.txt`）「Lehman Brothers headquarters in New York City」「Date=2008-09-15」「Author=Robert Scoble」、cc-by-2.0。切り出した絵にも電光の「SEP 15」が写る。人は写っていない（第5回の直し） | — |
| ロイター通信（亡くなった翌日）／エイベルさんに、この役は担えるか／まだ分からない | OK | ロイター（Jonathan Stempel）2026-12-02「It remains unclear whether Abel can prove to be a lender of last resort.」（第1回 h08）。死去は12月1日で、翌日は合う。かぎかっこに入れていないので言い換えで可 | — |
| 次の嵐が来るまでは（静かな水面の写真） | OK（D） | 声 h13「と僕は思います」。写真は場所を言っていない比喩（フランス南部の水辺） | — |
| 写真：Christian Ferrer（CC BY 4.0） | OK（概要欄は要確認） | credits.json、写真一覧.md（Commons「Landscape_in_Peyriac-de-Mer,_february_2018_(05).jpg」）。長い版では外した写真なので、概要欄_第5版に**載っていない**。暗くして拡大している | 3分版の概要欄に「Christian Ferrer（CC BY 4.0）https://commons.wikimedia.org/wiki/File:Landscape_in_Peyriac-de-Mer,_february_2018_(05).jpg　明るさを調整」を載せる |
| 世界一の選び手が、最後に選んだのは／選ばないこと | OK（D） | 声 i08 と同じ番組の言い回し | — |
| お金を任せるとき、あなたは／人／仕組み | OK | 問いかけ | — |
| 終わりのカード：Plotline／バフェットがいない世界で、何が変わるのか／特定の銘柄の売買をすすめるものではありません | OK | 台本_第5版_3分.md の決まりどおり | — |
| 声：AI（Google Gemini）　写真・映像：U.S. International Trade Administration／USDA / Lance Cheung／The White House（いずれも Public Domain）／Robert Scoble（CC BY 2.0）／Christian Ferrer（CC BY 4.0） | OK | 使っている写真・映像は5つの出どころだけ（bf3_buffett_2015、bf3_howard_2016、bf6_wh_buffett_interview、bf6_lehman_hq_2008、bf_calm_water）。credits.json と一致 | — |

### 3. 計算の確かめ

| 所 | 式 | 結果 |
| --- | --- | --- |
| くさび | 0.296 周 | 29.6% ✓ |
| 細ったくさび | 182,140×0.15 ÷（615,338 − 182,140 + 27,321） | 5.93% → 0.06 周 ✓ |
| バンガードの票 | 157,103,196 ÷ 10,000 ＝ 15,710票 ÷ 615,338票 | 約2.6%（持ち株は2025年末、全体の票は2026年11月の届け出から逆算。目安） |
| バンガードのお金 | 第4回の計算 | 約7.3% |
| 賭けのグラフ | 8.5／10、0.3〜6.5／10 の高さ | 目盛りと合う ✓ |

### 4. 人の目で確かめること

1. 3分版の概要欄はまだない。作るときに、ハワードさんの写真（0022）と Christian Ferrer の写真の URL・ライセンス・加工の断りを入れる。Wikimedia は回数制限で今日は開けず、Ferrer の写真のライセンスは手元の記録だけで確かめた。
2. 公開の直前に、EDGAR とバークシャーの発表一覧をもう一度見る（第2回の「人の目で」1）。
3. 2027年に入ってから出すなら、声の「ことし1月1日」がずれる（画面は「2026年1月1日」なので正しいまま）。

判定：不合格（遺言の場面の「約」が抜けている・出典が AP になっている、d28 の点がバンガードに集まる絵とお金で数えた断りがない。この3か所を直せば合格）

### 直しの確認（確認役、12月17日）

確かめたもの：`git diff src/short/Short.tsx` と、書き出した止め絵（フレーム 520・680・870・2040・2600・2740・3600、`npx remotion still`）。

| 所 | 直したあと | 判定 | 根拠 |
| --- | --- | --- | --- |
| 90%・10% | 「約90%」「約10%」「米国債（満期2年以内）」 | OK | 遺言 第9条(C)「approximately 90% … low-cost S&P 500 index funds」「approximately 10% … short-term U.S. government securities with maturities of not more than two (2) years」。止め絵で、「約90%」と「＝ 選ばない投資」は重なっていない |
| 遺言の出典 | 「バフェットの遺言 第9条（2024年7月署名、2026年12月11日提出）」 | OK | 遺言 p.24 の署名（2024年7月24日）、表紙の受付印（DEC 11 2026）（第1回・第2回で読んだ） |
| 帯の上 | 「奥さんのための信託の預け方」（a07 の始めから a09「株を選ぶ人」の前まで） | OK | 遺言 第9条(B)「the "Marital Trust"」「for the primary benefit of my wife」。1億ドルを出さないのは声に合わせたもので問題ない |
| 3割近く の出典 | 「バフェットさんの届け出（2026年11月、米証券取引委員会）」（d07 の前まで） | OK | 13D/A 2026-11-17「29.6% of the aggregate voting power」 |
| d28 の絵 | 赤い票の点は d28 の始めにその場で消える。バンガードは右の外から来る灰色の四角で、票の点とは別の物 | OK | 止め絵 2600・2740 で、赤い点は残っておらず、灰色の塊は別に入ってくる。「バフェットさんの票がバンガードへ移った」とは読めなくなった |
| d28 の文字 | 「インデックスファンドを広めた会社」、「お金で数えて、バフェットさんの次（2025年末）」 | OK | 委任状説明書（2026-03-13）：バンガードは2025年末の 13F で B株の11.4%、お金で数えて約7.3%。ほかの5%超の持ち主（BlackRock 8.8%、State Street 5.3%、いずれも B株の割合）より大きい。バフェット氏の数字は2026年3月4日時点の表だが、1月〜3月に寄付はなく、2025年末の順位も同じとみてよい |
| d28 の出典 | 「バークシャーの2026年の委任状説明書（バンガードの2025年末の届け出）」 | OK | 同上（第4回で指摘した、時点の混ぜ方はしていない） |
| 1人の腕より、仕組み | 「（番組のまとめ）」を添えた | OK（D、断りあり） | — |

残る「人の目で」：3分版の概要欄（ハワードさんの写真 0022 と Christian Ferrer の写真の URL・ライセンス・加工の断り）は、作ってから確かめる。公開直前の EDGAR と発表一覧の確認も残っている。

判定：合格（画面の文字。概要欄は作ったあとに別に確かめる）

### 概要欄の確認（確認役、12月17日）

確かめたもの：`research/buffett/概要欄_3分版.md` の全部。チャプター時刻は `src/short/timeline.ts` と同じ式（最初の行は24フレーム目から、行の長さは voice-manifest の秒×30を切り上げ、行のあとに決まった間）で、各章の最初の行の始まりを計算し直した。

| 所 | いまの文 | 判定 | 根拠 | 直し方 |
| --- | --- | --- | --- | --- |
| 動画の長さ | 約2:55（out/short-v1.mp4） | OK（ファイルは要確認） | TOTAL＝5,236フレーム＝174.5秒＝2:54.5。ただ `out/short-v1.mp4` はまだない | 書き出したら長さを見る |
| チャプター 0:00 | 遺言の、ひとつの一文 | OK | a02 は 24フレーム＝0.8秒。最初の章は 0:00 でよい | — |
| チャプター 0:31 | いなくても回る仕組み | OK | a11 は 953フレーム＝31.77秒 | — |
| チャプター 0:45 | 会社：社長と会長 | OK | c02 は 1,354フレーム＝45.13秒 | — |
| **チャプター 1:00** | 株の票は、どこへ行くのか | **要修正** | c17 は 1,799フレーム＝59.97秒。概要欄の決まり（端数は切り捨て）だと **0:59**。画面も c17 の8フレーム前（59.7秒）から下へ動き出す | 「**0:59** 株の票は、どこへ行くのか」 |
| チャプター 1:32 | なぜ「選ばない」ほうがいいのか | OK | g06 は 2,786フレーム＝92.87秒 | — |
| チャプター 2:03 | 仕組みにできなかったもの | OK | h03 は 3,692フレーム＝123.07秒 | — |
| チャプター 2:35 | あなたは、人を信じますか | OK | i08 は 4,673フレーム＝155.77秒（問いの i09 は 2:41 だが、同じ終わりの章として可）。どの章も10秒以上で、YouTube の章の条件を満たす | — |
| **紹介文** | 奥さんのお金を「選ばない投資」に預けるよう遺言に書いていました | **要修正** | 遺言 第9条(C)「I would recommend (but not direct)」。「書いていました」だと指示に読める。声 a09 も「勧めていた」 | 「世界一有名な『株を選ぶ人』は、奥さんのお金を『選ばない投資』に預けるよう、遺言で**勧めていました**。」 |
| 紹介文 | 遺言の一文から、会社、株の票、わたしたちのお金、そして仕組みにできなかったものまで | OK | 章の並びと合う | — |
| 出典 | 遺言 第9条（2024年7月署名、2026年12月11日にネブラスカ州ダグラス郡の裁判所に提出） | OK | 遺言 p.24 の署名、表紙の受付印「DOUGLAS COUNTY COURT OMAHA, NEBRASKA」「DEC 11 2026」 | — |
| **出典** | バークシャー・ハサウェイの発表（2025年5月、2026年9月18日） | **要修正** | 画面の「12月1日　96歳で死去」の出どころ（dec0126.pdf、2026年12月1日）が出典の一覧にない | 「バークシャー・ハサウェイの発表（2025年5月、2026年9月18日、**2026年12月1日**）」 |
| 出典 | バフェットの届け出（2026年11月、米証券取引委員会） | OK | 13D/A 2026-11-17 | — |
| 出典 | 2026年の委任状説明書（バンガードの2025年末の届け出） | OK | DEF 14A 2026-03-13 | — |
| 出典 | 株主への手紙（2018年2月） | OK | 2017年分の手紙、2018-02-24 | — |
| 出典 | 各社の米証券取引委員会への届け出（2008年） | OK | ゴールドマン 8-K（2008-09-29 提出）「Berkshire Hathaway to Invest $5 Billion」、GE 8-K（2008-10-01 提出）別紙「agreement to sell $3 billion of perpetual preferred stock in a private offering to Berkshire Hathaway」https://www.sec.gov/Archives/edgar/data/40545/000090951808000745/mm10-0108_8ke991.htm | — |
| 出典 | ロイター通信（2026年12月2日） | OK | 第1回 h08 | — |
| 注記 | 「票は軽くなる」の絵は…約6% | OK | 第1回 d16 の計算 5.93% | — |
| 注記 | 遺言のページの絵はイメージ | OK | 画面の断りと同じ | — |
| 音声・音楽 | 声：AI（Google Gemini）／音楽と効果音：番組が作ったもの／売買をすすめるものではありません | OK | `scripts/short_sound.py`「Everything is synthesised here (no samples)」。public/short の pad・効果音6つはこのスクリプトの出力名と一致。終わりのカードの断りと同じ | — |
| 映像 | The White House（Public Domain）2011年2月、受章者紹介、※音を消して使用 | OK（提案） | 写真候補_第5版（元は 640×360、右上に WH.GOV の印）。使っているファイルは 1920×1080 で印が見えない（0.5秒・3秒のコマ）ので、切り抜いているとみられる | 切り抜いているなら「※ 映像は音を消し、**切り抜いて**使っています。」（長い版と同じ言い方。提案） |
| 写真 | U.S. International Trade Administration（PD）SelectUSA 2015 | OK | credits.json、概要欄_第5版 | — |
| 写真 | USDA / Lance Cheung（PD）…-0022.jpg | OK | 使っている `bf3_howard_2016.jpg` は 0022 を切り抜いたもの（第1表で見比べた） | — |
| 写真 | Robert Scoble（CC BY 2.0）一部を切り出して使用 | OK | `_raw` の説明文（Author、Date=2008-09-15、cc-by-2.0）。画面では暗くもしているが、手を加えたことは書いてある | — |
| 写真 | Christian Ferrer（CC BY 4.0）明るさを調整して使用 | OK | credits.json、写真一覧.md。画面では少し拡大もしている。手を加えたことは書いてある | — |
| 写真の数 | 4枚＋映像1本 | OK | Short.tsx で使う写真・映像は5つだけで、全部載っている。終わりのカードのクレジットとも一致 | — |

判定：不合格（チャプターの「1:00」を「0:59」に、紹介文の「書いていました」を「勧めていました」に、出典に「2026年12月1日」の発表を足す。この3か所を直せば合格。画面の文字は合格のまま）

### 概要欄の直しの確認（確認役、12月17日）

`research/buffett/概要欄_3分版.md` を読み直した。直した4か所はどれも案どおりで、ほかの行は前回の確認から変わっていない。

| 所 | 直したあと | 判定 |
| --- | --- | --- |
| チャプター | 「0:59 株の票は、どこへ行くのか」（c17 は59.97秒） | OK |
| 紹介文 | 「…預けるよう、遺言で勧めていました。」（遺言「recommend (but not direct)」） | OK |
| 出典 | 「バークシャー・ハサウェイの発表（2025年5月、2026年9月18日、2026年12月1日）」（dec0126.pdf） | OK |
| 映像の注記 | 「※ 映像は音を消し、切り抜いて使っています。」 | OK |

残る「人の目で」：`out/short-v1.mp4` を書き出したら、長さ（約2:55）を見る。公開の直前に EDGAR とバークシャーの発表一覧をもう一度見る。

判定：合格（概要欄。画面の文字もすでに合格）
