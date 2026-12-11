"""거친 붓 터치에 덮인 검격(hatch) — 참고: 사용자가 그려 준 그림(가운데 가늘고 날카로운 붉은 칼날 한 줄, 그 둘레를 칼날과 같은 결의 짧고 거친 검은 붓 터치가 여러 겹 덮음) + 검붉은 검격 화면.
가로 띠(오른쪽=머리). hatchN_r(붉은 칼날) hatchN_k(검은 붓 터치) hatchN_g(칼날 빛)"""
import numpy as np,sys
from PIL import Image,ImageFilter
N=512;OUT=sys.argv[1];Y,X=np.mgrid[0:N,0:N].astype(np.float32);u=X/N;v=Y/N
def ss(a,b,x):
    d=b-a;d=np.where(np.abs(d)<1e-6,1e-6,d);t=np.clip((x-a)/d,0,1);return t*t*(3-2*t)
def save(name,A):
    A=np.clip(np.nan_to_num(A),0,1);im=Image.fromarray((A*255).astype(np.uint8),'L').resize((256,256),Image.LANCZOS)
    rgba=Image.new('RGBA',(256,256),(255,255,255,0));rgba.putalpha(im);rgba.save(OUT+'/'+name+'.png')
def hatch(n,seed,W,nd):
    rg=np.random.default_rng(seed);yc=.5
    env=np.clip(np.sin(np.clip(u,0,1)*np.pi),0,1)
    # 붉은 칼날: 가늘고 양끝 날카로움, 머리 쪽이 조금 굵음
    bw=.014*env**1.2*(.55+.45*u)+.0005
    red=ss(bw,bw*.25,np.abs(v-yc))*(u>.01)*(u<.99)
    K=np.zeros_like(u)
    for k in range(nd):
        uc=rg.uniform(.04,.96);e=np.sin(uc*np.pi)
        off=rg.choice([-1,1],p=[.62,.38])*rg.uniform(.02,1)**1.3*W*(.35+.65*e)   # 바깥(위)이 더 많음
        if abs(off)<.018:continue
        L=rg.uniform(.07,.17)*(.5+.5*e);u0=uc-L/2;t=(u-u0)/L;ins=(t>0)&(t<1)
        th=rg.uniform(.0025,.0055)*(.5+.5*e)*np.clip(np.sin(np.clip(t,0,1)*np.pi),0,1)**rg.uniform(.6,1.1)
        yy=yc+off+rg.uniform(-.004,.004)+np.sign(off)*rg.uniform(0,.01)*(t-.5)**2   # 칼날 결 따라 살짝 휨
        rough=.88+.12*np.sin(u*rg.uniform(150,320)+rg.uniform(0,6))
        K=np.maximum(K,ss(th*rough+.0008,th*.2,np.abs(v-yy))*ins*rg.uniform(.75,1))
    K=K*(1-red)
    g=np.asarray(Image.fromarray((red*255).astype(np.uint8),'L').filter(ImageFilter.GaussianBlur(7))).astype(np.float32)/255*3
    save('hatch%d_r'%n,red);save('hatch%d_k'%n,K);save('hatch%d_g'%n,np.clip(g,0,1))
for n,(W,nd) in enumerate([(.08,75),(.07,62),(.095,90)]):hatch(n,6100+n*11,W,nd)
print('ok')
