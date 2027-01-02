"""보일링 시 물결: 프레데터 각성의 붓질 물결(fx/r126/ocean.webp)에서 밀려오는 물 20장만 오려 청록으로 바꾸고 양끝을 붓질처럼 흩뜨림"""
import numpy as np,pathlib;from PIL import Image
from scipy.ndimage import gaussian_filter
R=pathlib.Path(__file__).resolve().parents[3]/'docs/test/fx';im=np.asarray(Image.open(R/'r126/ocean.webp').convert('RGBA')).astype(float)/255
W,H=336,168;o=np.zeros((H*4,W*5,4));rng=np.random.default_rng(3);n=gaussian_filter(rng.normal(0,1,(H,W)),(3,14));n/=n.std();x=np.linspace(-1,1,W)[None]
from scipy.ndimage import median_filter
for k in range(20):
    i=60+k;f=im[i//10*H:(i//10+1)*H,i%10*W:(i%10+1)*W].copy();l=f[...,:3].max(-1)*f[...,3];y=np.arange(H)[:,None]
    b=gaussian_filter(l,(2.2,2.2));top=np.zeros(W)
    for q in range(W):
        t=112
        while t>30 and b[t,q]>.2:t-=1
        top[q]=t
    m=gaussian_filter(median_filter(top,45),6);top=gaussian_filter(np.clip(median_filter(top,9),m-16,m+9),1.6)
    top=top+34*np.abs(x[0])**3  # 양옆으로 갈수록 낮아지는 물마루
    a=np.clip((y-top[None]+5)/7,0,1)*np.clip((128-24*np.abs(x)**2-y)/34+.3*n,0,1)*np.clip((1-np.abs(x)+.16*n-.06)*3.,0,1)
    L=np.clip(l*1.25,0,1);c=np.stack([np.interp(L,[0,.25,.5,.75,1],v) for v in ([.01,.02,.10,.42,.92],[.05,.20,.44,.78,1.],[.08,.25,.48,.78,.97])],-1)
    o[k//5*H:(k//5+1)*H,k%5*W:(k%5+1)*W]=np.concatenate([c,(a*np.clip(.55+L*1.2,0,1))[...,None]],-1)
im2=Image.fromarray((o*255).astype('uint8'));im2.save(R/'r27/sea.webp',quality=84,method=6);im2.crop((0,0,W*3,H*2)).save('/tmp/sea.png')
