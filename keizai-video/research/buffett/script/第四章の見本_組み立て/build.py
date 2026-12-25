import json
R=.96; L={l['id']:l for l in json.load(open('rec/v1.json'))['lines']}
AT=dict(k1=14.4,k2=25.0,k3=34.3,k3b=40.6,k4=50.8,k5=64.5,k6=69.6,k6b=75.4,k7=81.6,k8=89.8,k8b=99.8,k9=114.6)
W1,W2,END=1.6,124.85,148.4
lines=[];e=0
for i,a in AT.items():
    l=L[i]; d=(l['to']-l['ss'])/R; assert a>=e,(i,a,e); lines.append(dict(id=i,text=l['text'],say=l['say'],file='voice/v1.wav',ss=l['ss'],to=l['to'],gap=round(a-e,2))); e=a+d; print(i,a,round(e,1))
ZB,ZM='fonts/ZenMaruGothic-Bold.ttf','fonts/ZenMaruGothic-Medium.ttf'
def t(s,at,to,y,x=120,size=54,**k): return dict(s=s,x=x,y=y,size=size,at=at,to=to,**k)
def q(en,jp,at,to,y,x=120,es=34,js=50,gap=70,**k):
    r=[t(s,at,to,y+i*(es+14),x,es,font=ZM,**k) for i,s in enumerate(en)]; y2=y+len(en)*(es+14)+16
    return r+[t(s,at+.12,to,y2+i*gap,x,js,font=ZB,**k) for i,s in enumerate(jp)]
sh=[]
def put(a,kind,src=None,**k):
    d=dict(id=f's{len(sh)+1:02d}',**{'from':a},kind=kind,**({'src':src,'credit':'一覧表'} if src else {})); d.update(k); sh.append(d)
N=dict(shade=0,grade=dict(sat=1,gam=1,gain=1,vig=.05,grain=.008))
D=dict(shade=.45,grade=dict(sat=1,gam=1,gain=1,vig=.08,grain=.012))
put(0,'black')
put(.5,'clip','src/wb1.mp4',dissolve=.6,text=[t('ウォーレン・バフェット',1.7,6.0,868,size=56),t('2011年',1.85,6.0,948,size=40)]
 +q(['In terms of the work on philanthropy,','my wife and I, when we were in our 20s, decided'],['“寄付については、妻と二人、','20代のときに決めたんです。'],W1+.1,W1+5.1,330)
 +q(["that whatever we had that we didn't need",'should go to somebody that did need it.'],['使わない分は、必要としている','人に渡そう、と”'],W1+5.15,12.4,330),**N)
put(12.7,'photo','src/house.jpg',dissolve=0,views=[[0,.5,.52,1.30],[18.6,.5,.5,1.06]],glide=4.5,text=[t('ネブラスカ州オマハ',13.4,18.6,838,size=60),t('バフェットの自宅',13.6,18.6,922,size=42)],shade=.4,grade=dict(sat=.86,gam=1.05,gain=.95))
put(23.2,'clip','src/sf_a.mp4',dissolve=.8,**D)
put(29.6,'clip','src/sf_b.mp4',text=[t('サンフランシスコ',29.9,33.9,812,size=60),t('1955年撮影',30.05,33.9,896,size=38)]
 +q(['“The worst mistakes involve not understanding','other people as well as you might.”'],['“いちばんひどい失敗は、','人を、十分に理解していないときに起きる”'],34.3,38.0,690,js=52),**D)
put(38.1,'clip','src/sf_c.mp4',text=q(['“She left Omaha in 1977','and there really isn’t much to say about that.”'],['“妻は1977年に、オマハを出ました。','それについて、話すことは、あまりないんです”'],40.6,47.3,690,js=52),**D)
put(47.7,'black',dissolve=.6)
put(49.0,'clip','src/cody_a.mp4',dissolve=.9,text=[t('2004年7月28日',50.8,56.2,838,size=60),t('ワイオミング州コーディ',51.0,56.2,922,size=44)],**D)
put(58.2,'clip','src/cody_b.mp4',dissolve=1.6,**N)
put(63.4,'black',text=q(['“Something happened to Mom.'],['“お母さんに、何かあった。'],69.6,74.6,300,x=300,es=40,js=62)+q(['I’m in an ambulance.'],['いま、救急車の中だ。'],71.4,74.6,490,x=300,es=40,js=62)+q(['You need to come.”'],['来てくれ”'],73.0,74.6,680,x=300,es=40,js=62))
put(76.9,'clip','src/room.mp4',dissolve=2.2,text=[t('再現イメージ',79.4,84.0,70,x=1690,size=28)]+q(['“I was so proud of him.'],['“父を、誇りに思いました。'],89.8,92.2,800)+q(['He knew what he was supposed to do and he did it,','which was nothing.”'],['何をすべきか分かっていて、そのとおりにした。','それは、何もしないことでした”'],92.3,98.4,740),**N)
put(106.6,'black',dissolve=0,text=[t('2004年7月29日',108.0,112.6,440,x=960,size=52,align='center'),t('スーザン・バフェット　72歳',109.0,112.6,530,x=960,size=64,align='center')])
put(113.2,'photo','src/house_n.jpg',dissolve=1.2,again='妻が出ていった家が、妻を亡くした人の家になる',views=[[0,.5,.5,1.08],[118.4,.5,.53,1.36]],glide=5.5,**N)
put(124.3,'clip','src/wb2.mp4',dissolve=.5,text=[t('2011年',125.3,130.2,948,size=40)]
 +q(['I was extremely lucky in the two most important','people to me in my life, my dad and my wife,'],['“私は本当に幸運でした。','人生でいちばん大切な二人、','父と、妻に恵まれた。'],W2+.1,W2+9.2,300)
 +q(['the first wife that died a few years ago,','but we were married for over 50 years.'],['最初の妻は、数年前に','亡くなりました。','50年以上、夫婦でした。'],W2+9.3,W2+13.1,300)+[t('（2006年に再婚）',W2+9.6,W2+13.1,640,size=30)]
 +q(['They both extended to me','unconditional love,'],['父も、妻も、','無条件の愛をくれました。'],W2+13.2,W2+15.45,300)
 +q(['and there’s no power on earth, in my view,','like unconditional love.'],['無条件の愛ほど強いものは、','この世にないと思います”'],W2+15.5,W2+20.5,300),**N)
put(W2+20.62,'black')
M='../../n20/snd/music/'; F='../../n20/snd/fx/'
import glob,os
g=lambda d,k:[p for p in glob.glob(d+'*.wav') if os.path.basename(p).startswith(k+'_')][0]
am=lambda k,a,ss,to,db,f,**o:dict(src=g(F,k),at=a,ss=ss,to=to,db=db,fade=list(f),**o)
snd=dict(amb=[am('x24',12.6,1,12.6,-34,(.4,2)),am('x21',22.6,0,25.6,-34,(1.5,2)),am('x20',37.4,0,11.3,-33,(2,1.5)),
  dict(synth='wind',at=48.4,to=63.4,db=-33,lo=120,hi=1300,fade=[1.5,.05]),am('x18',49.4,0,10,-34,(1.5,2)),
  am('x22',76.2,0,19.8,-34,(2.5,2)),am('x22',94,0,12.6,-34,(2,.05)),am('x23',84.0,0,13,-41,(3,4)),dict(synth='wind',at=113.0,to=124.4,db=-38,lo=120,hi=1100,fade=[1.5,1.5])],
 fx=[dict(src=g(F,'x09'),at=61.5,db=-4,ss=0,to=3.2,tail=1.2),dict(src=g(F,'x09'),at=68.5,db=-14,ss=22.8,to=24.2,tail=.5)],
 music=[dict(src=g(M,'m08'),ss=0,at=22.8,to=47.9,db=-25,fade=[2.5,2.5]),dict(src=g(M,'m07'),ss=0,at=113.4,to=END,db=-25,fade=[3,2.6])],
 ride=.8,duck_db=-3,music_under=13,gap_db=15,gap_at=[['k1',24],['k5',60],['k6',60],['k7',22],['k9',60],['end',60]],silence=[[63.4,64.4],[106.6,113.0]],room_db=-50,lufs=-16)
json.dump(dict(title='第四章の見本',fps=24,tone='balanced',voice_rate=R,tail=round(END-e,2),dissolve=0,font='fonts/KiwiMaru-Medium.ttf',voices={'narrator':{}},lines=lines,shots=sh,sound=snd),open('project.json','w'),ensure_ascii=False,indent=1); print('全体',END)
