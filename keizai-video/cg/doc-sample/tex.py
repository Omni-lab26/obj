from PIL import Image, ImageDraw, ImageFont, ImageFilter
import random, numpy as np
random.seed(4); np.random.seed(4)
W,H=1700,2200
F="/usr/share/fonts/truetype/liberation/LiberationSerif-%s.ttf"
def base():
    n=np.random.normal(0,1,(H,W)); im=Image.fromarray(np.clip(236+n*3,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))
    a=np.asarray(im).astype(float); return Image.fromarray(np.stack([a*1.0,a*.975,a*.91],2).clip(0,255).astype('uint8'))
def words(n):
    # letter shapes only: scrambled, not readable text
    out=[]
    for _ in range(n): out.append(''.join(random.choice('aeonrstilhcdumpg') for _ in range(random.randint(2,9))))
    return ' '.join(out)
def page(title):
    im=base(); d=ImageDraw.Draw(im); y=330 if title else 220
    ink=(28,26,30)
    if title:
        for t,s,st in (("LAST WILL AND TESTAMENT",92,'Bold'),("OF",54,'Regular'),("WARREN E. BUFFETT",92,'Bold')):
            f=ImageFont.truetype(F%st,s); w=d.textlength(t,font=f); d.text(((W-w)/2,y),t,font=f,fill=ink); y+=s+62
        d.line((560,y+20,1140,y+20),fill=ink,width=3); y+=120
    f=ImageFont.truetype(F%'Regular',40)
    while y<H-260:
        k=random.randint(3,6)
        for i in range(k):
            x=230+(90 if i==0 else 0); line=''
            lim=(W-230 if i<k-1 else random.randint(700,1300))
            while x+d.textlength(line,font=f)<lim-90: line+=words(1)+' '
            d.text((x,y),line,font=f,fill=(44,42,46)); y+=66
        y+=44
    return im
page(True).save('tex/p1.png'); page(False).save('tex/p2.png')
