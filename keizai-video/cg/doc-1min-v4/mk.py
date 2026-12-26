# One continuous take. The pauses are the reader's own; the only edit is room for the figure on black.
import json
R=1.06; LEAD=1.9; HOLD=1.35
raw=dict(q1=(.30,4.38),n2a=(5.55,6.11),n2b=(6.45,9.46),n3a=(10.6,13.65),n3b=(14.5,17.6),n4a=(18.5,19.92),n4b=(20.13,23.25),n4c=(24.0,25.82),n5a=(26.3,28.98),n5b=(29.27,31.95),n6a=(33.2,37.1),n6b=(37.9,39.6),n6c=(39.85,41.5),n7a=(42.8,44.07),n7b=(44.98,46.2),n7c=(46.42,48.42),n8a=(49.6,50.64),n8b=(51.05,51.8),n8c=(52.75,54.4),n9=(55.2,58.85),q2=(59.8,64.0))
CUT=32.35
T=lambda x:round(LEAD+(x-.3)/R+(HOLD if x>CUT else 0),3)
A={k:T(a) for k,(a,b) in raw.items()}; E={k:T(b) for k,(a,b) in raw.items()}
C=dict(R=R,LEAD=LEAD,HOLD=HOLD,CUT=CUT,at=A,e=E,end=round(E['q2']+.45+3.6,3),hush=round(E['n5b']+.14,3),out=E['q2']+.45)
C['shots']=[['film',0,A['n2a']-.25],['b1',A['n2a']-.25,A['n3a']-.2],['b2',A['n3a']-.2,A['n3b']-.05],['court',A['n3b']-.05,A['n3b']+2.0],['run2',A['n3b']+2.0,A['n4c']-.15],['b5',A['n4c']-.15,A['n5a']+.1],['b6',A['n5a']+.1,C['hush']],['zero',C['hush'],A['n6a']-.35],['b7',A['n6a']-.35,A['n6b']-.12],['road',A['n6b']-.12,A['n6c']-.2],['kids',A['n6c']-.2,A['n7a']-.3],['slips',A['n7a']-.3,A['n8a']-.35],['b8',A['n8a']-.35,A['n9']-.3],['b9',A['n9']-.3,A['q2']-.45],['pen',A['q2']-.45,C['out']],['title',C['out'],C['end']]]
C['land']=[A['n7a']+.35,A['n7b']+.55,A['n7c']+.35]
C['slip']=[[C['land'][0],.5,3200,.45],[C['land'][1],.42,1500,.25]]
C['amb']=[['../doc2/audio/a1_ネブラスカの野原_夕方_2013.wav',5,14.6,A['n6a']-.3,120,6000,.16,1.2,1.4]]
json.dump(C,open('cues.json','w')); print(C['end']); print([(n,round(a,2),round(b-a,2)) for n,a,b in C['shots']])
