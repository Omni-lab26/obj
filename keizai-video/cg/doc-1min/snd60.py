# 11.2 s mix: voice + synthesised low drone, clicks, room tone, sub hits, riser. Nothing licensed.
import numpy as np, subprocess, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; import json; C=json.load(open('cues.json')); D=C['end']; N=int(D*SR); t=np.arange(N)/SR; rng=np.random.default_rng(5)
def load(ss,to,tempo=C['R']):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-to',str(to),'-i','one.m4a','-af',f'atempo={tempo},highpass=f=70,afade=t=in:d=0.01','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True,check=True); return np.frombuffer(r.stdout,'float32').copy()
def f(x,lo=None,hi=None,o=2):
    if lo: x=sosfilt(butter(o,lo,'high',fs=SR,output='sos'),x)
    if hi: x=sosfilt(butter(o,hi,'low',fs=SR,output='sos'),x)
    return x
def rev(x,sec,bright=2500,seed=1):
    n=int(sec*SR); r=np.random.default_rng(seed); ir=np.stack([f(r.standard_normal(n),90,bright)*np.exp(-np.arange(n)/SR*6.9/sec) for _ in range(2)],1); ir/=np.sqrt((ir**2).sum(0))
    return np.stack([fftconvolve(x,ir[:,c])[:N] for c in (0,1)],1)
def put(dst,x,at):
    a=int(at*SR); b=min(len(dst),a+len(x)); dst[a:b]+=x[:b-a]
voice=np.zeros(N)
for k,(ss,to) in C['seg'].items(): put(voice,load(ss,to),C['at'][k])
V=np.stack([voice]*2,1)+rev(voice,.7,3500)*.045
# drone: low D with slow beating, opens a little toward the end, cut dead at lights-out
dr=np.zeros((N,2))
for k,(fr,g) in enumerate(((36.7,.9),(36.95,.7),(73.4,.42),(73.9,.3),(110.2,.16),(146.6,.07),(155.6,.05))):
    for c in (0,1): dr[:,c]+=g*np.sin(2*np.pi*fr*(1+.0006*c)*t+k*1.7+c)*(1+.25*np.sin(2*np.pi*(.09+.05*k)*t+k))
air=f(rng.standard_normal(N),120,900); dr+=air[:,None]*.09
h=C['hush']; off=C['off']; o=C['out']; s6=C['at']['s6']; q=C['at']['s10']
# The bed drops to nothing three times: at 0.04 %, when the chairs go dark, and after the last word.
dr*=np.interp(t,[0,.35,1.2,h-3,h-.03,h+.02,s6-.6,s6+.5,off-2,off-.02,off+.02,off+1.0,q,o-1.5,o-.02,o+.05,o+.6,D-.8,D],[.15,.2,.55,.7,1.15,0,0,.5,1.1,1.2,0,.45,.55,1.15,1.3,0,.5,.5,0])[:,None]
st=sum(np.sin(2*np.pi*fr*t+3*np.sin(2*np.pi*.18*t+i)*.4)*g for i,(fr,g) in enumerate(((587.3,.5),(622.3,.22),(880.4,.14))))
st*=np.interp(t,[0,C['at']['s3b']-.5,C['at']['s3b']+1,C['at']['s4'],C['at']['s4']+1,h-2.5,h-.03,h+.02,C['at']['s7b'],off-1,off-.02,off+.02,q,C['noth'],o-.02,o+.05,D],[0,0,.4,.25,.2,.45,1.1,0,.15,.6,.8,0,.2,.6,1.1,0,0]); st=rev(f(st,300,2500),1.8)*.02
fx=np.zeros(N); lo=np.zeros(N)
def click(sharp=1.0,seed=0):
    r=np.random.default_rng(seed); n=int(.09*SR); tt=np.arange(n)/SR
    x=f(r.standard_normal(n),1200,7500)*np.exp(-tt/.004)*sharp+.7*np.sin(2*np.pi*310*tt)*np.exp(-tt/.012)
    y=np.zeros(int(.16*SR)); y[:n]+=x*.55; a=int(.028*SR); y[a:a+n]+=x; return y
def sub(fr=52,l=1.4):
    n=int(l*SR); tt=np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(fr*(1+1.2*np.exp(-tt/.03)))/SR)*np.exp(-tt/(l/4))
def swipe(l,seed): # paper under a hand
    n=int(l*SR); x=f(np.random.default_rng(seed).standard_normal(n),900,5200); return x*np.sin(np.pi*np.arange(n)/n)**2*(.6+.4*np.sin(2*np.pi*7*np.arange(n)/SR))
put(fx,click(1,1),10/24-.028); put(fx,click(.8,30),C['lamp']-.028)
for i,x in enumerate(C['lights']): put(fx,click(1,3+i),x-.028); put(lo,sub(58-4*i,1.0)*(.42+.1*i),x)
for x in (off,o): put(fx,click(1.3,8),x-.028); put(lo,sub(40,2.2)*.9,x)
put(lo,sub(46,2.4)*.95,h); put(lo,sub(50,1.6)*.4,C['shots'][2][1])
for n_,a,b in C['shots']:
    if n_ in('pg8','pg12','quote'): put(fx,swipe(.55,int(a*10))*.16,a-.1)
F=np.stack([fx]*2,1)*.5+rev(fx,2.4,4500,3)*.35
# pen/clock: a quiet clock once a second in the first shot
ck=np.zeros(N)
for x in list(np.arange(.95,C['shots'][0][2],.8))+list(np.arange(C['shots'][3][1]+.3,h-.6,.8)): put(ck,click(.6,20)[:int(.05*SR)],x)
C=rev(ck,.9,5000,4)*.05
duck=1-.45*np.clip(np.convolve(np.abs(voice),np.ones(4800)/4800,'same')*14,0,1)
M=V*1.0+(dr*.13+st)*duck[:,None]+F*.55+np.stack([lo]*2,1)*.34+C
M[-int(.05*SR):]*=np.linspace(1,0,int(.05*SR))[:,None]
M=np.tanh(M*1.05)
with wave.open('mix60.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(M,-1,1)*32000).astype('<i2').tobytes())
