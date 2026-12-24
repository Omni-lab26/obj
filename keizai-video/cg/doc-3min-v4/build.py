import json,os
L=[('a1','アメリカの投資家、ウォーレン・バフェットさん。11歳で初めて株を買い、世界でも指折りの大富豪になった人です。'),
('a2','2026年の12月、96歳で亡くなりました。そのとき持っていた財産は、およそ25兆円。'),
('b1','これだけのお金、いったい、どこへ行くんでしょうか。ふつうに考えれば、子どもたちが受け継ぎますよね。'),
('b2','ところがバフェットさんは、ずっと前から、財産のほとんどを寄付する、と決めていたんです。'),
('c1','じゃあ、子どもには、本当に何も残さなかったのか。裁判所に出された遺言を見てみると、実は、そうじゃないんです。'),
('c2','子どもは三人。ひとりに、現金でおよそ32億円ずつ。ほかに、農場や土地なども残しています。'),
('c3','ものすごい大金です。でも、この現金は、三人分を足しても、バフェットさんが持っていた株の、1パーセントにも届かない。'),
('d1','なぜ、もっと残さなかったのか。その手がかりが、本人が2024年に書いた手紙の中にあります。'),
('d2','とても裕福な親は、子どもに、何でもできるだけのお金は残すべきだ。でも、何もしなくていいほどは、残すべきじゃない。'),
('d3','お金は、やりたいことを助けてくれる。でも多すぎると、自分で何かをする理由まで、なくなってしまう。そう考えていたんでしょうね。'),
('e1','では、残りの株は、どうなるのか。遺言では、新しい慈善財団に入ることになっています。つまり、世の中のために配るお金です。'),
('e2','そして、それを配る役目を任されたのが、さっきの三人の子どもたちでした。'),
('e3','自分のものには、ならない。でも、使い道は、三人が決める。'),
('f1','ただ、最初から任せられたわけじゃありません。2004年に、最初の妻のスージーさんが亡くなったとき、子どもたちには、まだ、これほどの大金を扱う準備ができていなかった。手紙に、そう書いています。'),
('f2','それでもバフェットさんは、2006年から、子どもたちの財団に毎年寄付を続けました。そのあいだ、三人の仕事ぶりを、20年近く見てきたんです。'),
('f3','そして、こう書きました。三人のことはよく知っている。心から信頼している、と。'),
('g1','その三人に、ひとつ、大事な条件をつけました。寄付先は、全員が賛成しないと決められない。'),
('g2','面倒に聞こえますよね。でも、大金を配る立場になると、お金を出してほしいという頼みが、次々にやってくる。'),
('g3','そんなとき、きょうだいが賛成しないから、と言えば、その場できっぱり断れる。子どもたちを守る決まりでもあったんです。'),
('h1','巨額の財産を渡す代わりに、信頼して、役目を渡す。それが、バフェットさんの残し方でした。'),
('h2','そして同じ手紙の中で、世の中のすべての親に、こうすすめています。'),
('h3','子どもが大人になったら、遺言は、署名する前に読んでもらいなさい。'),
('h4','なぜ、と聞かれたとき、自分はもう、答えられないから。')]
old={}
if os.path.exists('project.json'): old={l['id']:l for l in json.load(open('project.json'))['lines']}
lines=[]
for i,t in L:
    l=dict(id=i,gap=6.6 if i=='a1' else 1.8,text=t,say=t.replace('遺言','ゆいごん'))
    for k in ('file','ss','to','take'):
        if k in old.get(i,{}): l[k]=old[i][k]
    lines.append(l)
WH='The White House (Public Domain)'; CH='Carol M. Highsmith Archive, Library of Congress'
def T(s,x=120,y=880,size=44,**k): return dict(s=s,x=x,y=y,size=size,**k)
def Z(id,fr,kind,src,**k): return dict(id=id,**{'from':fr},kind=kind,**(dict(src='src/'+src) if src else {}),**k)
sh=[
Z('s0',0,'page','w-01.png',credit='遺言の写し 1ページ',desk=True,side=1,room=1.75,focus=[.35,.345,.64,.415],focus_at=2.2,fade=[1.0,0],text=[T('遺言',size=64,x=140,y=830,at=3.2)],role='これは何の紙？'),
Z('s1','a1-0.7','clip','int.mp4',credit=WH,off=0.3,tone='low',grade=dict(gam=1.1,gain=1.0,sat=.7),cam=dict(z=[1.02,1.07],x=.55),text=[T('ウォーレン・バフェットさん',size=56,x=140,y=430,at='a1+0.9'),T('1930 – 2026',size=36,x=142,y=516,at='a1+1.6',space=3)],role='主人公に会う'),
Z('s1b','a1+4.7','photo','young.jpg',credit='Woodrow Wilson High School (Public Domain)',tone='balanced',views=[[0,.625,.36,1.9],['a1+6.1',.56,.5,1.0]],text=[T('1947年',size=60,x=200,y=470,at='a1+6.8'),T('高校生のころ',size=40,x=202,y=556,at='a1+6.8')],shade=0,role='若いころ：目→全体'),
Z('s2','a2-0.4','photo','bf3_bh_meeting_2025.jpg',credit='Good-investing (CC0)',tone='balanced',views=[[0,.86,.27,1.75],['a2+3.2',.5,.5,1.0]],glide=5,creep=.004,text=[T('およそ25兆円',size=84,y=800,at='a2.end-1.9')],role='壇上→会場ぜんぶ'),
Z('s3','b1-0.4','photo','bf3_house.jpg',credit='Smallbones (Public Domain)',tone='balanced',views=[[0,.55,.60,1.7],['b1+0.9',.45,.5,1.0]],glide=2.2,role='玄関→家'),
Z('s3b','b1+3.4','clip','girl.mp4',credit='American Thrift 1962 (Public Domain)',off=3,tone='balanced',cam=dict(z=[1.0,1.03]),role='家に帰る子ども'),
Z('s4','b2+0.3','clip','stand.mp4',credit=WH,off=1,tone='balanced',grade=dict(sat=.72),cam=dict(z=[1.12,1.2],x=.5,y=.42),role='本人の決心'),
dict(id='title',**{'from':'b2.end+0.5'},kind='title',text=[T('子どもに財産を残さなかった',size=80,y=420,x=960,align='center',space=5,at='b2.end+0.9'),T('大富豪の考え方',size=80,y=540,x=960,align='center',space=5,at='b2.end+0.9')]),
Z('s5','c1-0.5','photo','court.jpg',credit=CH,tone='balanced',views=[[0,.70,.17,2.3],['c1+1.6',.5,.80,2.0],['c1+5.0',.5,.55,1.0]],glide=2.2,fade=[.5,0],role='旗→入口→裁判所'),
Z('s6','c2-0.6','page','w-09.png',credit='遺言の写し 第8条(A)',desk=True,side=1,room=1.9,focus=[.13,0.5593,.70,0.5793],focus_at='c2+0.4',role='書類'),
Z('s6x','c2+1.5','page','w-09.png',credit='遺言の写し 第8条(A)',desk=True,lit=True,dissolve=0,side=1,room=1.05,focus=[.13,0.5593,.70,0.5793],again='同じ行へ、書類→行→金額と3段で近づく',role='行'),
Z('s6y','c2+2.6','page','w-09.png',credit='遺言の写し 第8条(A)',desk=True,lit=True,dissolve=0,side=1,near=.30,focus=[.47,.562,.597,.577],again='同じ行へ、書類→行→金額と3段で近づく',text=[T('1人　現金　約32億円',size=66,y=800,at='c2+2.9')],role='金額'),
Z('s6b','c2+5.7','clip','tractor.mp4',credit='American Harvest 1951 (Public Domain)',tone='balanced',cam=dict(z=[1.0,1.0]),role='農場や土地'),
Z('s7','c3+1.2','photo','stock.jpg',credit='鉄道会社の古い株券',tone='low',views=[[0,.52,.34,2.0],['c3+2.8',.5,.52,1.0],['c3+6.1',.86,.42,1.8]],glide=2.2,role='汽車→株券→100の数字'),
dict(id='zero',**{'from':'c3.end+0.12'},kind='black',text=[T('3人分の現金は、バフェットさんの株の',size=36,x=960,y=380,align='center',at='c3.end+0.3'),T('約0.04%',size=130,x=960,y=440,align='center',at='c3.end+0.3',space=4)]),
Z('s8','d1-0.45','photo','bf5_buffett_2010_white_house.jpg',credit='The White House / Pete Souza (Public Domain)',tone='balanced',fade=[.6,0],views=[[0,.6,.86,1.12],['d1+2.0',.5,.28,1.0]],glide=2.8,role='手もとの紙→顔'),
Z('s9','d2-0.6','page','L-1.png',credit='本人の手紙 2024-11-25 1ページ',desk=True,side=-1,room=1.25,focus=[.112,.540,.86,.576],focus_at='d2+0.6',text=[T('何でもできるだけのお金は、残すべきだ。',size=48,y=800,at='d2+0.4'),T('何もしなくていいほどは、残すべきじゃない。',size=48,y=872,at='d2.end-3.7')],role='本人の言葉'),
Z('s10','d3-0.4','clip','living.mp4',credit='American Thrift 1962 (Public Domain)',rate=.78,tone='balanced',cam=dict(z=[1.0,1.22],x=[.5,.62],y=[.5,.42]),role='話す親と、聞く子'),
Z('s12','e1-3.1','photo','bf5_omaha_aerial_2026.jpg',credit='Quintin Soloviev (CC BY 4.0)',tone='bright',views=[[0,.42,.36,1.6],['e1-1.2',.5,.5,1.0]],glide=4.5,shade=.8,text=[T('アメリカ・ネブラスカ州　オマハ',size=54,y=900,at='e1-2.4',to='e1+1.8')],role='町の中心→町ぜんぶ'),
Z('s12b','e1+5.9','photo','bf_foodbank_shelves.jpg',credit='USDA (Public Domain)',tone='balanced',cam=dict(z=[1.12,1.12],x=[.3,.7],y=.6),role='配られる物'),
Z('s13','e2-0.5','clip','names.mp4',credit='遺言の写し 第8条',tone='balanced',grade=dict(gam=1.0,gain=1.05,sat=1),cam=dict(z=[1,1.03]),text=[T('長女 スーザンさん',size=40,x=180,at='e2+0.9'),T('長男 ハワードさん',size=40,x=740,at='e2+1.8'),T('次男 ピーターさん',size=40,x=1300,at='e2+2.7')],shade=.97,role='任された人'),
Z('s14','e3-0.3','clip','table.mp4',credit='In the Suburbs 1957 (Public Domain)',tone='balanced',rate=.78,cam=dict(z=[1.03,1.05]),role='座る人のいない食卓'),
Z('s15','f1-0.4','photo','dusk.jpg',credit=CH,tone='low',grade=dict(gam=1.05,gain=1.1),cam=dict(z=[1.16,1.1],x=[.35,.65],y=.5),text=[T('2004年',size=66,y=830,x=140,at='f1+3.4')],role='別れ'),
Z('s16','f1+6.3','page','L-1.png',credit='本人の手紙 2024-11-25 1ページ',desk=True,side=1,room=1.25,focus=[.112,.607,.86,.643],focus_at='f1+7.6',text=[T('子どもたちは、まだ準備ができていなかった。',size=48,y=840,at='f1+8.2')],again='1回目は考え方、ここでは「まだ任せられない」と書いた別の行',role='まだ早い'),
Z('s17','f2-0.4','photo','bf5_hgbf_fire_trucks_odesa_2023.jpg',credit='State Emergency Service of Ukraine (CC BY 4.0)',tone='balanced',cam=dict(z=[1.22,1.02],x=[.62,.5],y=.5),text=[T('長男の財団が贈った消防車',size=44,y=850,at='f2+1.2'),T('2023年　ウクライナ',size=34,y=916,at='f2+1.2')],role='子どもの仕事'),
Z('s17b','f2+5.4','photo','bf3_howard_2016_stage.jpg',credit='USDA / Lance Cheung (Public Domain)',tone='balanced',cam=dict(z=[1.22,1.02],x=[.42,.5],y=[.3,.45]),text=[T('長男 ハワードさん',size=40,at='f2+6.2')],role='その人の顔'),
Z('s18','f3-0.6','page','L-2.png',credit='本人の手紙 2024-11-25 2ページ',desk=True,side=1,room=1.25,focus=[.112,.107,.56,.125],focus_at='f3+0.9',text=[T('3人のことは、よく知っている。',size=48,y=800,at='f3+1.7'),T('心から、信頼している。',size=48,y=872,at='f3.end-2.6')],role='信頼'),
Z('s19','g1-0.6','clip','slips.mp4',credit='番組のCG',tone='low',rate=1.0,grade=dict(gam=1.0,gain=1.0,sat=1),cam=dict(z=[1.0,1.03]),label_needed=True,text=[T('再現イメージ',size=26,x=1800,y=70,align='right',alpha=.6)],role='全員の賛成'),
Z('s20','g2-0.4','clip','letters.mp4',credit='American Thrift 1962 (Public Domain)',tone='balanced',rate=.88,cam=dict(z=[1.04,1.1]),role='次々に来る頼み'),
Z('s21','g3-0.4','photo','bf4_three_keys.jpg',credit='darkday (CC BY 2.0)',tone='balanced',views=[[0,.20,.62,2.0],['g3+0.9',.53,.62,2.0],['g3+2.7',.86,.62,2.0],['g3+4.7',.5,.5,1.0]],glide=1.5,creep=.003,role='錠1→2→3→3つ全部'),
Z('s21b','g3.end+0.5','clip','autumn.mp4',credit='American Thrift 1962 (Public Domain)',rate=.8,tone='balanced',cam=dict(z=[1.03,1.05]),role='考える時間'),
Z('s22','h1-0.5','clip','int.mp4',credit=WH,off=24,tone='low',grade=dict(gam=1.1,gain=1.0,sat=.7),cam=dict(z=[1.0,1.06],x=.55),again='はじめは「誰か」、ここでは考えが分かったあとの顔',role='まとめ'),
Z('s23','h2-0.4','clip','tree.mp4',credit='In the Suburbs 1957 (Public Domain)',rate=.75,tone='balanced',cam=dict(z=[1.03,1.05]),role='世の中の親'),
Z('s24','h3-0.5','clip','pen.mp4',credit='番組のCG',tone='low',rate=1.0,grade=dict(gam=1.25,gain=1.0,sat=1),cam=dict(z=[1.12,1.18],y=.6),label_needed=True,text=[T('再現イメージ',size=26,x=1800,y=70,align='right',alpha=.6),T('子どもが大人になったら、遺言は、',size=48,x=140,y=830,at='h3+0.1'),T('署名する前に読んでもらいなさい。',size=48,x=140,y=902,at='h3+1.8')],role='署名の前'),
Z('s25','h4-0.3','photo','ball.jpg',credit='Minda Haas Kuhlmann (CC BY 2.0)',tone='bright',grade=dict(gain=.95),fade=[0,1.0],views=[[0,.36,.29,1.7],['h4+0.7',.42,.22,1.05]],glide=2.6,creep=.003,role='グローブ→もういない人'),
dict(id='q',**{'from':'h4.end+2.6'},kind='black',text=[T('あなたなら、何を残しますか',size=60,x=960,y=480,align='center',space=5,at='h4.end+3.0')])]
holds=dict(b1=1.8,c1=4.8,d1=2.8,e1=3.2,f1=3.6,f2=.4,g1=3.2,g2=.3,h1=4.6,h2=.4)
for l in lines:
    if l['id'] in holds: l['hold']=holds[l['id']]
exec(open('fix.py').read()) if os.path.exists('fix.py') else None
json.dump(dict(title='子どもに財産を残さなかった大富豪の考え方 3分版',fps=24,tone='balanced',voice_rate=0.96,tail=7.2,dissolve=0.8,font='fonts/NotoSansJP-Bold.ttf',voices=dict(narrator=dict(voice='voice_qgvp0jgeldf3',model='gemini-3.8-flash-tts')),lines=lines,shots=sh,sound=dict(
 amb=[dict(synth='wind',at=0.2,to='a1+1',db=-42,lo=120,hi=1400,fade=[1,2]),dict(synth='wind',at='e1-3.2',to='e1+2',db=-44,lo=200,hi=1600,fade=[1,2]),dict(synth='wind',at='g3.end+0.4',to='h1+1',db=-43,lo=120,hi=1400,fade=[1,1.5]),dict(synth='wind',at='e3-0.6',to='f1+8',db=-44,lo=120,hi=1400,fade=[1.5,2])],
 fx=[],
 music=[dict(synth='pad',notes=['D2','A2'],at=1.0,to='b2.end+0.4',db=-34),dict(synth='pad',notes=['D2','A2','F3'],at='c1-0.5',to='c3.end+0.1',db=-34),dict(synth='pad',notes=['D2','A2'],at='b2.end+0.6',to='c1+1',db=-33),dict(synth='pad',notes=['G2','D3','B3'],at='d3+6',to='f1-1.6',db=-36),dict(synth='pad',notes=['A2','E3'],at='e3+3',to='f2',db=-36),dict(synth='pad',notes=['D2','A2','F3'],at='f3+2',to='h1-3.6',db=-36),dict(synth='pad',notes=['Bb2','F3','D4'],at='g3+6.5',to='h2',db=-35),dict(synth='pad',notes=['A2','E3','D4'],at='h3+2',to='h4.end+7',db=-35),
 dict(synth='piano',db=-30,notes=[['b2.end+0.9','D2',.9],['b2.end+0.9','A3',.6],['b2.end+2.6','F3',.4],['d1-0.6','D3',.8],['d1-0.6','A3',.5],['d1+2.2','F4',.4],['d1+5','C4',.4],['d2','Bb2',.7],['d2+3','D4',.45],['d2+6','F3',.4],['d3','G2',.7],['d3+3','Bb3',.45],['d3+6','A3',.4],['e1-0.2','D3',.7],['e2','F4',.45],['e2+2','A3',.45],['e3+2','D4',.4],['f1','A2',.7],['f1+3.4','E4',.45],['f1+7','C4',.4],['f1+10','A3',.4],['f2','F2',.6],['f2+4','C4',.4],['f3','Bb2',.7],['f3+2.4','D4',.5],['f3+4','F4',.4],['h1-0.3','D3',.8],['h1-0.3','A3',.5],['h1+3','F4',.45],['h2','Bb2',.6],['h2+3','D4',.4],['h3+0.5','G2',.6],['h3+3','Bb3',.4],['h4','A2',.7],['h4+2','E4',.4],['h4.end+3.0','D2',.9],['h4.end+3.0','A3',.6],['h4.end+5','D4',.35],[1.0,'D2',.9],[1.0,'A3',.5],[3.0,'F3',.5],[4.6,'E3',.4],['e1-2.8','D3',.9],['e1-1.4','A3',.6],['f1-3.2','A2',.9],['f1-1.7','E4',.5],['g1-2.8','D3',.8],['h1-3.6','Bb2',.9],['h1-2.0','F4',.5]])],
 gap_db=14,gap_at=[['c1',12]],silence=[['c3.end+0.12','d1-0.7']])),open('project.json','w'),ensure_ascii=False,indent=1)
