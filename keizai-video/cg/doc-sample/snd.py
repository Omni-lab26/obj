# 11.2 s mix: voice + synthesised low drone, clicks, room tone, sub hits, riser. Nothing licensed.
import numpy as np, subprocess, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; D=11.2; N=int(D*SR); t=np.arange(N)/SR; rng=np.random.default_rng(5)
def load(ss,to,tempo=1.12):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-to',str(to),'-i','all.m4a','-af',f'atempo={tempo},highpass=f=70,afade=t=in:d=0.01','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True,check=True); return np.frombuffer(r.stdout,'float32').copy()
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
for ss,to,at in ((0,4.40,.55),(4.83,8.62,4.62),(9.17,11.88,8.08)): put(voice,load(ss,to),at)
V=np.stack([voice]*2,1)+rev(voice,.7,3500)*.045
# drone: low D with slow beating, opens a little toward the end, cut dead at lights-out
dr=np.zeros((N,2))
for k,(fr,g) in enumerate(((36.7,.9),(36.95,.7),(73.4,.42),(73.9,.3),(110.2,.16),(146.6,.07),(155.6,.05))):
    for c in (0,1): dr[:,c]+=g*np.sin(2*np.pi*fr*(1+.0006*c)*t+k*1.7+c)*(1+.25*np.sin(2*np.pi*(.09+.05*k)*t+k))
air=f(rng.standard_normal(N),120,900); dr+=air[:,None]*.09
sw=np.interp(t,[0,.35,1.2,4.3,6.1,7.9,10.3,10.62,10.66],[.15,.2,.55,.6,.85,.7,1.25,1.3,0])
dr*=sw[:,None]
# high uneasy string-like tone under line 2-3
st=sum(np.sin(2*np.pi*fr*t+3*np.sin(2*np.pi*.18*t+i)*.4)*g for i,(fr,g) in enumerate(((587.3,.5),(622.3,.22),(880.4,.14))))
st*=np.interp(t,[0,5.9,6.4,8,10.4,10.62,10.66],[0,0,.5,.55,1,1.1,0]); st=rev(f(st,300,2500),1.8)*.02
fx=np.zeros(N)
def click(sharp=1.0,seed=0):
    r=np.random.default_rng(seed); n=int(.09*SR); tt=np.arange(n)/SR
    x=f(r.standard_normal(n),1200,7500)*np.exp(-tt/.004)*sharp+.7*np.sin(2*np.pi*310*tt)*np.exp(-tt/.012)
    y=np.zeros(int(.16*SR)); y[:n]+=x*.55; o=int(.028*SR); y[o:o+n]+=x; return y
def sub(fr=52,l=1.4):
    n=int(l*SR); tt=np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(fr*(1+1.2*np.exp(-tt/.03)))/SR)*np.exp(-tt/(l/4))
put(fx,click(1,1),10/24-.028); 
CH=7.95; BL=5.95
put(fx,click(1.1,2),BL+15/24-.028); 
for i,k in enumerate((4,16,28)): put(fx,click(1,3+i),CH+k/24-.028)
OFF=CH+65/24; put(fx,click(1.3,8),OFF-.028)
lo=np.zeros(N); put(lo,sub(46,2.0)*.8,BL+15/24); 
for i,k in enumerate((4,16,28)): put(lo,sub(58-4*i,1.0)*(.42+.1*i),CH+k/24)
put(lo,sub(40,2.2)*.9,OFF)
F=np.stack([fx]*2,1)*.5+rev(fx,2.4,4500,3)*.35
# pen/clock: a quiet clock once a second in the first shot
ck=np.zeros(N)
for i in range(5): put(ck,click(.6,20)[:int(.05*SR)],.95+i*.8)
C=rev(ck,.9,5000,4)*.05
duck=1-.45*np.clip(np.convolve(np.abs(voice),np.ones(4800)/4800,'same')*14,0,1)
M=V*1.0+(dr*.13+st)*duck[:,None]+F*.55+np.stack([lo]*2,1)*.34+C
M[-int(.05*SR):]*=np.linspace(1,0,int(.05*SR))[:,None]
M=np.tanh(M*1.05)
with wave.open('mix.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(M,-1,1)*32000).astype('<i2').tobytes())
e=np.abs(voice); 
for a,b in ((0,4.62),(4.62,8.08),(8.08,D)):
    i=np.where(e[int(a*SR):int(b*SR)]>.02)[0]; print('voice',round(a+i[0]/SR,2),round(a+i[-1]/SR,2))
