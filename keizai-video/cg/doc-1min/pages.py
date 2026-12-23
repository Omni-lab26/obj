# Paper pages set in type. Will text is word for word from the filed copy (Art. 8 A-C, Art. 12 C); the paper is a re-creation.
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
F='/usr/share/fonts/truetype/liberation/LiberationSerif-%s.ttf'; W=2600
def paper(h,tint,seed):
    r=np.random.default_rng(seed); n=r.normal(0,1,(h,W)); 
    f=lambda s:np.asarray(Image.fromarray((n*40+128).clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(s))).astype('float32')
    a=f(1.2); b=f(9); g=235+(a-a.mean())*.5+(b-b.mean())*2.2; return Image.fromarray(np.stack([g*t for t in tint],2).clip(0,255).astype('uint8'))
def setp(d,x0,x1,y,text,f,lead,ind,ink,find=None):
    # justified paragraph; returns next y and the box of the phrase to be lit
    ws=text.split(' '); lines=[]; cur=[]; x=x0+ind
    for w in ws:
        t=' '.join(cur+[w])
        if d.textlength(t,font=f)>x1-x and cur: lines.append(cur); cur=[w]; x=x0
        else: cur.append(w)
    lines.append(cur); hit={}
    for i,l in enumerate(lines):
        x=x0+(ind if i==0 else 0); tot=sum(d.textlength(w,font=f) for w in l); sp=(x1-x-tot)/(len(l)-1) if i<len(lines)-1 and len(l)>1 else d.textlength(' ',font=f)
        for w in l:
            d.text((x,y),w,font=f,fill=ink); wl=d.textlength(w,font=f)
            for k in (find or []):
                if k in w: hit[k]=(x,y,x+wl,y+f.size)
            x+=wl+sp
        y+=lead
    return y,hit
def will(paras,find,name,lead=104,size=62):
    im=paper(2000,(1,.972,.90),3); d=ImageDraw.Draw(im); f=ImageFont.truetype(F%'Regular',size); y=190; H={}
    d.line((250,0,250,2000),fill=(120,115,110),width=3); d.line((262,0,262,2000),fill=(120,115,110),width=2); d.line((2380,0,2380,2000),fill=(120,115,110),width=3)
    for t,ind in paras:
        y,h=setp(d,330,2310,y,t,f,lead,ind,(34,31,35),find); H.update(h)
    im.filter(ImageFilter.GaussianBlur(.6)).save(name); print(name,H,y); return H
A=will([("to THE JAIN FOUNDATION INC., Seattle, Washington, a nonprofit organization established by my friend, Ajit Jain, if it shall then be in existence as a charitable organization.",0),
 ("EIGHTH: (A) I bequeath to each of my children, HOWARD G. BUFFETT, SUSAN A. BUFFETT and PETER A. BUFFETT, who shall survive me, the sum of Twenty Million Dollars ($20,000,000).",330),
 ("(B) I bequeath the sum of Five hundred thousand Dollars ($500,000) to each of the following persons who shall survive me:",330)],['($20,000,000).','children,'],'pg8.png')
B=will([("(C) Following the determination by my executors in their absolute discretion that it is necessary or advisable to terminate my estate, my executors shall distribute the assets of my Residuary Estate as follows:",330),
 ("(1) All Berkshire Shares and the sum of Ten million Dollars ($10,000,000) shall be distributed to the BUFFETT FAMILY FOUNDATION, to be established by my executors pursuant to the terms and conditions set forth in Subdivision (D) of this Article TWELFTH, and I bequeath and devise it accordingly.",330)],['BUFFETT','FOUNDATION,','All'],'pg12.png')
im=paper(2000,(1,.955,.86),8); d=ImageDraw.Draw(im); f=ImageFont.truetype(F%'Bold',150); ink=(30,27,28)
L=['“enough money so that','they would feel they could','do anything, but not so','much that they could','do nothing.”']; H={}
for i,l in enumerate(L):
    y=330+i*235; d.text((330,y),l,font=f,fill=ink)
    for k in ('enough','anything','nothing'):
        if k in l: x=330+d.textlength(l[:l.index(k)],font=f); H[k]=(x,y,x+d.textlength(k,font=f),y+150)
im.filter(ImageFilter.GaussianBlur(.7)).save('pgq.png'); print(H)
import json; json.dump({'8':A,'12':B,'q':H},open('pages.json','w'))
