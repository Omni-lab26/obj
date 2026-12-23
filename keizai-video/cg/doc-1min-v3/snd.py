# v2 mix. Every kind of sound effect happens once (the paper lands twice, differently, and the third time not at all).
import numpy as np, subprocess, wave, json, os
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; C=json.load(open('cues.json')); D=C['end']; N=int(D*SR); t=np.arange(N)/SR; rng=np.random.default_rng(5); A=C['at']; E=C['e']; h=C['hush']; o=C['out']; SH={n:(a,b) for n,a,b in C['shots']}
def raw(p,ss,to,af='anull'): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-to',str(to),'-i',p,'-af',af,'-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,'float32').copy()
def f(x,lo=None,hi=None,q=2):
    if lo: x=sosfilt(butter(q,lo,'high',fs=SR,output='sos'),x)
    if hi: x=sosfilt(butter(q,hi,'low',fs=SR,output='sos'),x)
    return x
def rev(x,sec,bright=2500,seed=1):
    n=int(sec*SR); r=np.random.default_rng(seed); ir=np.stack([f(r.standard_normal(n),90,bright)*np.exp(-np.arange(n)/SR*6.9/sec) for _ in range(2)],1); ir/=np.sqrt((ir**2).sum(0)); return np.stack([fftconvolve(x,ir[:,c])[:N] for c in (0,1)],1)
def put(d,x,at):
    a=int(at*SR); b=min(len(d),a+len(x)); d[a:b]+=x[:b-a]
def env(*p): return np.interp(t,[q[0] for q in p],[q[1] for q in p])
st2=lambda x:np.stack([x,x],1)
vo,vq=np.zeros(N),np.zeros(N)
for k,(w,a,b) in C['seg'].items(): put(vq if w=='q' else vo,raw(f'v/{w}.m4a',a,b,f"atempo={C['R']},highpass=f=70,afade=t=in:d=0.01"),A[k])
V=st2(vo)+rev(vo,.6,3500)*.035+st2(f(vq,110,5200))*1.0+rev(vq,1.5,2600,7)*.13          # the document voice stands in a larger, darker room
FX=np.zeros((N,2))
# 1. microfilm reader: motor whine and page flutter follow the picture's own speed curve, then the carriage stops
sp=np.gradient(np.interp(t,[0,.55,.8,1.3,1.5,2.0,2.25],[0,1.25,1.42,2.6,2.75,3.96,4.0]),1/SR); sp=np.convolve(sp,np.ones(3600)/3600,'same')/2.4; ph=np.cumsum(sp)/SR
m=(np.sin(2*np.pi*np.cumsum(60+95*sp)/SR)*.35+np.sin(2*np.pi*np.cumsum(121+188*sp)/SR)*.18+f(rng.standard_normal(N),500,3200)*.5*(.35+.65*(np.sin(2*np.pi*ph*34)>0)))*np.clip(sp,0,1.2)*(t<2.5)
z=np.zeros(N); n=int(.5*SR); tt=np.arange(n)/SR; put(z,np.sin(2*np.pi*(88+60*np.exp(-tt/.02))*tt)*np.exp(-tt/.07)+f(rng.standard_normal(n),200,1500)*np.exp(-tt/.02)*.5,2.24)
FX+=rev(f(m,60,4200),.5,3000,4)*.10+st2(f(m,60,4200))*.09+st2(z)*.22+rev(z,1.4,1800,5)*.12
# 1b. the same machine, far quieter: this time the pages are being read, not raced through
k0=SH['run2'][0]; sp2=np.gradient(np.interp(t-k0,[0,.12,.65,.85,1.2,1.65,2.0],[0,.05,1.5,1.75,3.1,4.0,4.02]),1/SR); sp2=np.convolve(sp2,np.ones(3600)/3600,'same')/4.2; p2=np.cumsum(sp2)/SR
m2=(np.sin(2*np.pi*np.cumsum(52+70*sp2)/SR)*.3+f(rng.standard_normal(N),400,2200)*.45*(.4+.6*(np.sin(2*np.pi*p2*26)>0)))*np.clip(sp2,0,1.2)*((t>k0)&(t<k0+2.3)); FX+=rev(f(m2,60,2600),.6,2000,6)*.055+st2(f(m2,60,2400))*.035
# 2. paper: first slip lands, second lands softer and further away, the third makes no sound (it is still blank)
def paper(l,seed,br):
    n=int(l*SR); q=np.arange(n)/SR; r=np.random.default_rng(seed); return f(r.standard_normal(n),350,br)*np.exp(-q/(l/6))*(.55+.45*np.abs(f(r.standard_normal(n),None,45))/.02).clip(0,1.6)
for x,l,br,g in C.get('slip',[]):
    z=np.zeros(N); put(z,paper(l,int(l*100),br),x); FX+=st2(z)*g*.5+rev(z,.8,br,int(l*70))*g*.4
# 3. sound that belongs to the archive films (their own tracks) and to places
for p,ss,to,at,lo,hi,g,fi,fo in C.get('amb',[]):
    x=f(raw(p,ss,to),lo,hi); n=len(x); x=x/(np.sqrt((x**2).mean())+1e-9)*.1; w=np.minimum(1,np.arange(n)/SR/max(fi,.005))*np.minimum(1,(n-np.arange(n))/SR/max(fo,.005)); z=np.zeros(N); put(z,x*w,at); FX+=st2(z)*g+rev(z,1.0,hi or 4000,9)*g*.25
# 4. music: none under the opening. One low string-like tone enters with the investor, thickens until the figure, stops dead. A plain piano figure starts with the three children.
def tone(fr,a,b,g,at=1.2,re=1.5):
    e=np.clip((t-a)/at,0,1)*np.clip((b-t)/re,0,1); v=1+.0035*np.sin(2*np.pi*4.6*t+fr)*np.clip((t-a-1)/2,0,1); p=2*np.pi*np.cumsum(fr*v)/SR; return sum(np.sin(k*p)/k**1.7 for k in range(1,7))*e*e*g
s=tone(73.42,A['n2a']-.3,h,.5,3,.01)+tone(110,A['n3b'],h,.32,3,.01)+tone(146.8,A['n4c'],h,.26,2.5,.01)+tone(155.6,A['n5b']-.4,h,.20,2.2,.01)
MU=rev(f(s,60,1500),1.9,1700,11)*.075*np.where(t<h,1,0)[:,None]+st2(f(s,60,1300))*.028
def piano(fr,l=5.5):
    n=int(l*SR); q=np.arange(n)/SR; x=sum(np.sin(2*np.pi*fr*k*np.sqrt(1+.0004*k*k)*q)*np.exp(-q*(.55+.42*k)*(fr/220)**.35)/k**1.55 for k in range(1,9)); x[:int(.004*SR)]*=np.linspace(0,1,int(.004*SR)); return x
P=np.zeros(N); a6=A['n6a']-.55; N0=dict(D3=146.83,F3=174.61,A3=220.,C4=261.63,D4=293.66,E4=329.63,F4=349.23,G3=196.,Bb3=233.08,G4=392.,A4=440.,A2=110.,D2=73.42,Bb2=116.54,G2=98.)
for x,n_,g in ((0,'D3',.8),(0,'A4',.55),(1.9,'F4',.5),(3.8,'Bb2',.75),(3.8,'D4',.5),(5.9,'F4',.40),(E['n6b']+.12-a6,'G2',.8),(E['n6b']+.12-a6,'Bb3',.5),(E['n6c']+.25-a6,'D4',.5),(E['n6c']+.25-a6,'D3',.45)): put(P,piano(N0[n_])*g,a6+x)
b8=A['n8a']-.3
for x,n_,g in ((0,'A2',.8),(0,'E4',.5),(E['n8a']+.2-b8,'C4',.40),(E['n8b']+.15-b8,'D3',.7),(E['n8b']+.15-b8,'F4',.45),(E['n8c']+.3-b8,'A3',.45)): put(P,piano(N0[n_])*g,b8+x)
put(P,piano(N0['D2'],7)*1.0,o+.25); put(P,piano(N0['A3'],7)*.5,o+.25)
P=f(P,40,3400); P*=np.where(t<o,np.clip((C['e']['q2']+.1-t)/1.6,.0,1),1) if False else 1
MU+=st2(P)*.10+rev(P,2.8,2600,13)*.17
# room tone, everywhere except the one true silence
air=f(rng.standard_normal(N),90,1100); air=rev(air,.4,1500,17)*.02
gate=env((0,.6),(h-.005,1),(h+.005,0),(C['at']['n6a']-.6,0),(C['at']['n6a']-.58,1),(D-.6,1),(D,0))
duck=1-.42*np.clip(np.convolve(np.abs(vo+vq),np.ones(6000)/6000,'same')*14,0,1)
M=V+(MU*duck[:,None]+FX*(.55+.45*duck)[:,None]+air)*gate[:,None]; M[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None]; M=np.tanh(M*1.05)
with wave.open('mix.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(M,-1,1)*32000).astype('<i2').tobytes())
def db(x): return 20*np.log10(np.sqrt((x**2).mean())+1e-9)
for n_,a,b in C['shots']: i,j=int(a*SR),int(b*SR); g=lambda X:round(float(db((X*gate[:,None])[i:j])),1); print(n_,'mix',round(float(db(M[i:j])),1),'mu',g(MU),'fx',g(FX))
