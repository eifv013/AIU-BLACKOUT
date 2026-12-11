"""별빛(starq) — 실버 코멧 별 모양 개선(2026-12-11, 사용자: 별 모양 퀄리티, 자연스럽게). 딱딱한 + 모양(star4) 대신:
부드러운 핵 + 길이가 서로 다른 가는 빛살 6~8개(끝으로 갈수록 가늘고 흐려짐) + 옅은 빛무리. starqN_w(빛살과 핵) starqN_h(빛무리)."""
import numpy as np,sys
from PIL import Image
N=512;OUT=sys.argv[1];Y,X=np.mgrid[0:N,0:N].astype(np.float32);x=(X-N/2)/(N/2);y=(Y-N/2)/(N/2);r=np.hypot(x,y)+1e-6;th=np.arctan2(y,x)
def save(name,A):
    A=np.clip(A,0,1);im=Image.fromarray((A*255).astype(np.uint8),'L').resize((256,256),Image.LANCZOS);rgba=Image.new('RGBA',(256,256),(255,255,255,0));rgba.putalpha(im);rgba.save(OUT+'/'+name+'.png')
def star(n,seed,rays):
    rg=np.random.default_rng(seed);A=np.zeros_like(r)
    for k,(ang,L,w) in enumerate(rays):
        d=np.angle(np.exp(1j*(th-ang)));along=r*np.cos(d);perp=np.abs(r*np.sin(d))
        wid=w*(1-np.clip(along/L,0,1))**1.6+.002            # 끝으로 갈수록 가늘어짐
        A=np.maximum(A,np.exp(-(perp/wid)**2)*(along>0)*np.clip(1-along/L,0,1)**1.3)
    core=np.exp(-(r/.06)**2)+.55*np.exp(-(r/.16)**2)
    save('starq%d_w'%n,np.clip(A*.95+core,0,1));save('starq%d_h'%n,np.exp(-(r/.38)**2)*.8+np.exp(-(r/.75)**2)*.25)
base=[0,np.pi/2,np.pi,3*np.pi/2]
star(0,1,[(a,.95 if i%2==0 else .78,.035) for i,a in enumerate(base)]+[(a+np.pi/4,.42,.022) for a in base])
star(1,2,[(a+.12,[.9,.62,.84,.58][i],.03) for i,a in enumerate(base)]+[(a+np.pi/4+.1,[.36,.5,.3,.46][i],.018) for i,a in enumerate(base)])
star(2,3,[(i*np.pi/3+.3,[.9,.5,.75,.55,.85,.45][i],.026) for i in range(6)])
print('ok')
