# puts the man's own voice into the mix at the narrator's level
import numpy as np,subprocess,json,re
SR=48000; rd=lambda p,c:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ar',str(SR),'-ac',str(c),'-f','f32le','-'],capture_output=True).stdout,'f4').copy()
m=rd('narr.wav',2).reshape(-1,2); d=json.load(open('project.json')); on=lambda x:np.sqrt((x[np.abs(x)>.02]**2).mean())
AT=__import__('ast').literal_eval(re.search(r'AT=dict\((.*?)\)',open('build.py').read())[0][3:].replace('dict(','{"').replace('=','":').replace(',',',"').replace(')','}'))
nar=m[int(AT['k2']*SR):int(AT['k3b']*SR+6*SR)].mean(1); ref=on(nar)
for f,at in (('src/w1.wav',1.6),('src/w2.wav',124.85)):
    x=rd(f,1); x*=ref/on(x)*1.0; n=len(x); e=np.clip(np.arange(n)/SR/.06,0,1)*np.clip((n-np.arange(n))/SR/.12,0,1); x=np.tanh(x*e*1.05); i=int(at*SR); m[i:i+n]+=x[:,None]; 
    b=(m[i:i+n].mean(1)-x); print(f,'下の音は声より',round(20*np.log10(ref/(np.sqrt((b**2).mean())+1e-9)),1),'dB小さい')
import wave
w=wave.open('raw2.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(m*.7,-1,1)*32000).astype('<i2').tobytes()); w.close()
l=float(re.findall(r'I:\s+(-[\d.]+) LUFS',subprocess.run(['ffmpeg','-nostdin','-i','raw2.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
subprocess.run(['ffmpeg','-v','error','-y','-i','raw2.wav','-af',f'volume={-15-l}dB,alimiter=limit=0.84:level=false','mix.wav'])
x=rd('mix.wav',1); k=len(x)//SR; print('1秒ごと',' '.join(str(int(20*np.log10(np.sqrt((x[i*SR:(i+1)*SR]**2).mean())+1e-6))) for i in range(k)))
