"""몰튼 레이 시트: 둘레의 옅은 네모 얼룩을 걷고, 컷 가장자리에서 그림이 잘려 보이지 않게 붓질처럼 흩뜨림. 원본 시트에 한 번만 실행"""
import numpy as np;from PIL import Image
from scipy.ndimage import gaussian_filter as G
p='docs/test/fx/r28/nf22.webp';im=np.asarray(Image.open(p).convert('RGBA')).astype(float)/255
s=open('docs/test/fx6/nf22.fx.js').read();i=s.index('const frames=');fr=eval(s[i+13:s.index('];',i)+1]);n=G(np.random.default_rng(2).normal(0,1,(464,288)),(5,9));n/=n.std()
for sx,sy,w,h,x,y in fr:
    if not w:continue
    a=im[sy:sy+h,sx:sx+w];X=((np.arange(w)+x)/287)[None];Y=((np.arange(h)+y)/463)[:,None];N=n[y:y+h,x:x+w]
    e=np.minimum(np.clip(np.minimum(X,1-X)/.12+.35*N*(np.minimum(X,1-X)<.16),0,1),np.clip((1-Y)/.085+.4*N*((1-Y)<.12)-.15,0,1));e=e*e*(3-2*e)
    a[...,3]=np.clip((a[...,3]-.07)/.93,0,1)*np.clip(a[...,3]*3.2,0,1)*e
Image.fromarray((im*255+.5).astype('uint8')).save(p,quality=84,method=6,alpha_quality=90)
