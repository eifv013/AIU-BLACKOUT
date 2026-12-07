import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,zoom
F=np.load('/tmp/firesim/frames.npy')
RAMP=np.array([[0,40,4,4],[.18,110,14,6],[.35,175,34,8],[.52,228,78,16],[.68,252,140,40],[.82,255,198,100],[.93,255,236,186],[1,255,250,235]])
def ramp(t):
    out=np.zeros(t.shape+(3,))
    for c in range(3):out[...,c]=np.interp(t,RAMP[:,0],RAMP[:,c+1])
    return out
def frame(T):
    T=gaussian_filter(T,.7)
    t=np.clip(T/1.6,0,1)
    col=ramp(t**.8)
    a=np.clip((T-0.05)/0.45,0,1)**1.2
    Hh=T.shape[0];yy=np.arange(Hh)[:,None];nb=gaussian_filter(np.random.default_rng(1).random((1,T.shape[1])),[0,3])*10
    a=a*np.clip((Hh-4-yy-nb)/10,0,1)
    img=np.dstack([col,a*255]).astype('uint8')
    return Image.fromarray(img,'RGBA').resize((96,192),Image.BILINEAR)
# 장면 묶음: 48장(끝 12장을 처음과 섞어 이어지게)
N=48;sel=[F[i*2][0] for i in range(N+12)]
loop=[]
for i in range(N):
    if i<12:
        w=i/12;loop.append(sel[i]*w+sel[N+i]*(1-w))
    else:loop.append(sel[i])
cols=8;rows=N//cols
sheet=Image.new('RGBA',(96*cols,192*rows))
for i,T in enumerate(loop):sheet.paste(frame(T),((i%cols)*96,(i//cols)*192))
sheet.save('/tmp/firesim/sheet.png')
sheet.save('/tmp/firesim/sheet.webp','WEBP',quality=82,method=6)
import os;print(sheet.size,os.path.getsize('/tmp/firesim/sheet.webp'))
bg=Image.new('RGBA',sheet.size,(20,18,26,255));Image.alpha_composite(bg,sheet).convert('RGB').resize((96*cols//2*1,192*rows//2*1)).save('/tmp/firesim/pv.png')
