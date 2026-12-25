import cv2,numpy as np,subprocess,sys
exec(open('src.py').read().split("k=sys.argv[1]")[0])
def sf(f,a,b,sec,out):
    # 1955 widescreen amateur film (720x486, picture 704x286): keep its wide shape, black above and below
    v=cv2.VideoCapture('../../doc7/sf/'+f); fps=v.get(5); v.set(cv2.CAP_PROP_POS_FRAMES,int(a*fps)); F=[]
    for i in range(int((b-a)*fps)+1):
        ok,x=v.read()
        if not ok: break
        F.append(x[101:383,14:714])
    p=pipe(out); n=int(sec*24); hh=868; y=(H-hh)//2
    for i in range(n):
        q=i/(n-1)*(len(F)-1); j=int(q); r=q-j; g=F[j].astype('f')
        if len(F)/fps<sec*.97 and j+1<len(F): g=g*(1-r)+F[j+1]*r
        g=cv2.resize(g,(W,hh),interpolation=cv2.INTER_LANCZOS4); g=g+(g-cv2.GaussianBlur(g,(0,0),2.4))*.45; g=g/255; L=g.mean(2,keepdims=True); g=L+(g-L)*.92
        o=np.zeros((H,W,3),'f'); o[y:y+hh]=g; p.stdin.write((np.clip(o,0,1)*255).astype('uint8').tobytes())
    p.stdin.close(); p.wait(); print(out,len(F)/fps,'→',sec)
def cody(img,out,sec,z0,z1,c0,c1,dusk):
    I=cv2.imread('../../doc7/raw/'+img).astype('f')/255; h,w=I.shape[:2]; p=pipe(out); n=int(sec*24)
    if dusk:
        lin=I**2.2; L=lin.mean(2,keepdims=True); lin=(L+(lin-L)*.55)*np.array([1.05,.62,.42],'f')*.34; yy=np.linspace(0,1,h)[:,None,None]; lin*= (1.15-.55*yy); I=np.clip(lin,0,1)**(1/2.2)
    else: L=I.mean(2,keepdims=True); I=(L+(I-L)*.82)*np.array([.90,.96,1.02],'f'); I=I**1.12
    for i in range(n):
        t=i/n; t=t*t*(3-2*t)*.35+t*.65; z=z0*(z1/z0)**t; ww=w/z; hh=ww*9/16; cx=(c0[0]+(c1[0]-c0[0])*t)*w; cy=(c0[1]+(c1[1]-c0[1])*t)*h; cx=min(max(cx,ww/2),w-ww/2); cy=min(max(cy,hh/2),h-hh/2)
        g=cv2.warpAffine(I,np.array([[ww/W,0,cx-ww/2],[0,hh/H,cy-hh/2]],'f'),(W,H),flags=cv2.INTER_AREA|cv2.WARP_INVERSE_MAP)
        p.stdin.write((np.clip(g,0,1)*255).astype('uint8').tobytes())
    p.stdin.close(); p.wait()
k=sys.argv[1]
if k=='a': sf('brg.mov',4.6,11.2,6.6,'src/sf_a.mp4'); sf('sun.mov',18.2,22.0,9.6,'src/sf_c.mp4')
if k=='b': sf('brg.mov',13.3,20.6,8.6,'src/sf_b.mp4')
if k=='c': cody('cody1.jpg','src/cody_a.mp4',11,1.0,1.16,(.5,.62),(.62,.60),0)
if k=='d': cody('cody2.jpg','src/cody_b.mp4',7,1.3,1.22,(.5,.45),(.45,.42),1)
