import json
R=1.1
# (file, start, end) of every phrase; pads kept short so breaths of silence are set here, not by the TTS
seg=dict(q1=('q',0,3.86),n2a=('n',0,.86),n2b=('n',1.12,4.26),n3a=('n',4.68,8.2),n3b=('n',8.8,12.25),n4a=('n',13.2,14.85),n4b=('n',15.12,18.5),n4c=('n',19.03,21.1),n5a=('n',21.83,24.7),n5b=('n',24.98,27.75),n6a=('n',28.64,33.16),n6b=('n',33.35,35.3),n6c=('n',35.6,37.6),n7a=('n',38.42,39.9),n7b=('n',40.18,42.0),n7c=('n',42.38,44.6),n8a=('n',45.4,46.5),n8b=('n',46.5,48.25),n8c=('n',48.9,50.95),n9=('n',51.62,55.4),q2=('q',5.08,9.5))
gap=dict(q1=3.0,n2a=1.2,n2b=.05,n3a=.85,n3b=.35,n4a=1.15,n4b=.6,n4c=1.25,n5a=.4,n5b=.65,n6a=3.0,n6b=.6,n6c=1.0,n7a=1.5,n7b=.2,n7c=.7,n8a=1.2,n8b=.3,n8c=.8,n9=1.5,q2=.9)   # research/documentary/04 B-xx
at={};t=0
for k,(w,a,b) in seg.items(): t+=gap[k]; at[k]=round(t,3); t+=(b-a)/R
e={k:round(at[k]+(seg[k][2]-seg[k][1])/R,3) for k in seg}
C=dict(R=R,seg=seg,at=at,e=e,end=round(t+1.0+3.6,3),hush=e['n5b']+.12,out=t+.5)
A=at
C['shots']=[['film',0,A['n2a']-.25],['b1',A['n2a']-.25,A['n3a']-.2],['b2',A['n3a']-.2,A['n3b']-.05],['court',A['n3b']-.05,A['n3b']+2.35],['run2',A['n3b']+2.35,A['n4c']-.15],['b5',A['n4c']-.15,A['n5a']+.1],['b6',A['n5a']+.1,C['hush']],['zero',C['hush'],A['n6a']-.35],['b7',A['n6a']-.35,A['n6b']-.12],['road',A['n6b']-.12,A['n6c']-.3],['kids',A['n6c']-.3,A['n7a']-.3],['slips',A['n7a']-.3,A['n8a']-.35],['b8',A['n8a']-.35,A['n9']-.4],['b9',A['n9']-.4,A['q2']-.55],['pen',A['q2']-.55,C['out']],['title',C['out'],C['end']]]
C['land']=[A['n7a']+.35,A['n7b']+.62,A['n7c']+.35]; C['lf']=[16,40,64]
D2='../doc2/audio/'
C['slip']=[[C['land'][0],.5,3200,.55],[C['land'][1],.42,1500,.30]]
C['amb']=[[D2+'a1_ネブラスカの野原_夕方_2013.wav',5,14.6,A['n6a']-.3,120,6000,.22,1.2,1.4]]
json.dump(C,open('cues.json','w')); print(C['end']); [print(n,round(a,2),round(b-a,2)) for n,a,b in C['shots']]; print({k:v for k,v in at.items()})
