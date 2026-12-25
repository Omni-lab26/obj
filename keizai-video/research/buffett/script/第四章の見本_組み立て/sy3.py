import cv2,numpy as np
exec(open('sync.py').read().split('for t,s in')[0])
def seq(p,a,n):
    # decode with ffmpeg: exact times, small grey pictures
    v='scale=1920:1080,' if 0 else ''
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(n),'-i',p,'-vf','fps=24,'+(f'scale=1920:1080,crop={int(260*sc)}:{int(290*sc)}:{x0+int(300*sc)}:{y0+int(60*sc)}' if p==F else 'crop=260:290:300:60')+',scale=130:145,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    return np.frombuffer(r,'u1').reshape(-1,145,130).astype('f')
T=[]
for t,s in ((3,44.5),(8,49.5),(128,103.9),(133,108.9),(141,116.9)):
    A=seq(F,t,3); B=seq(SRC,s-1.2,5.4); T+=[np.hstack([A[0],B[29]])]; r=[]
    g=lambda X:np.diff(cv2.blur(X.transpose(1,2,0),(5,5)),axis=2).clip(-25,25)
    for k in range(0,len(B)-len(A)): a,b=g(A),g(B[k:k+len(A)]); r.append((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()))
    k=int(np.argmax(r)); print(t,'映像の元位置',round(s-1.2+k/24,2),'期待',s,'相関',round(max(r),2),'5番目',round(sorted(r)[-5],2))
cv2.imwrite('sy.jpg',np.vstack(T))
