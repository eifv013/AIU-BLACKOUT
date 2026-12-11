"""검붉은 칼날(blade) — 처음 스칼렛 칼날 색감(검은 칼날 몸통 + 붉은 날 빛) + 몸통 면에 검붉은 거친 붓 터치(사용자 그림: 칼날 결 따라 짧은 터치가 면과 둘레를 덮음). 양끝 날카로움, 가시 없음.
bladeN_k(검은 몸통) bladeN_r(붉은 날 테) bladeN_t(검붉은 붓 터치) bladeN_g(번지는 빛)"""
import numpy as np,sys
from PIL import Image,ImageFilter
N=512;OUT=sys.argv[1];Y,X=np.mgrid[0:N,0:N].astype(np.float32);u=X/N;v=Y/N
def ss(a,b,x):
    d=b-a;d=np.where(np.abs(d)<1e-6,1e-6,d);t=np.clip((x-a)/d,0,1);return t*t*(3-2*t)
def save(name,A):
    A=np.clip(np.nan_to_num(A),0,1);im=Image.fromarray((A*255).astype(np.uint8),'L').resize((256,256),Image.LANCZOS)
    rgba=Image.new('RGBA',(256,256),(255,255,255,0));rgba.putalpha(im);rgba.save(OUT+'/'+name+'.png')
def vn(sx,sy,seed):
    r=np.random.default_rng(seed);g=r.random((sy+3,sx+3)).astype(np.float32);a_=u*sx;b_=v*sy;i=a_.astype(int);j=b_.astype(int);fu=a_-i;fv=b_-j;fu=fu*fu*(3-2*fu);fv=fv*fv*(3-2*fv)
    a=g[j,i];b=g[j,i+1];c=g[j+1,i];d=g[j+1,i+1];return a+(b-a)*fu+(c-a)*fv+(a-b-c+d)*fu*fv
def blade(n,seed,W,nd):
    rg=np.random.default_rng(seed);yc=.5;n1=vn(24,6,seed)*.6+vn(60,12,seed+1)*.4;n2=vn(24,6,seed+2)*.6+vn(60,12,seed+3)*.4
    env=np.clip(np.sin(np.clip(u,0,1)*np.pi),0,1)**.85*(.6+.4*u)
    top=yc-W*env*(1+.35*(n1-.5));bot=yc+W*.65*env*(1+.45*(n2-.5))   # 마른 붓처럼 들쭉날쭉한 가장자리
    body=ss(top-.003,top+.004,v)*ss(bot+.003,bot-.004,v)*(env>.01)
    kb=Image.fromarray((body*255).astype(np.uint8),'L')
    e=np.asarray(kb.filter(ImageFilter.GaussianBlur(2.2))).astype(np.float32)/255
    rim=(np.clip(e*(1-body)*3,0,1)*.7+ss(top+.014,top+.002,v)*body)*ss(.35,.6,vn(10,3,seed+5))      # 바깥 날이 가장 밝음
    T=np.zeros_like(u)
    for k in range(nd):
        uc=rg.uniform(.05,.95);ee=np.sin(uc*np.pi)**.85*(.6+.4*uc)
        off=rg.uniform(-1.1,.75)*W*ee                                 # 몸통 면 위 + 둘레로 조금 넘침
        L=rg.uniform(.05,.14)*(.5+.5*ee);t=(u-(uc-L/2))/L;ins=(t>0)&(t<1)
        th=rg.uniform(.003,.007)*(.5+.5*ee)*np.clip(np.sin(np.clip(t,0,1)*np.pi),0,1)**rg.uniform(.6,1.1)
        yy=yc+off+np.sign(off+1e-6)*rg.uniform(0,.008)*(t-.5)**2
        rough=.85+.15*np.sin(u*rg.uniform(150,320)+rg.uniform(0,6))
        T=np.maximum(T,ss(th*rough+.0008,th*.2,np.abs(v-yy))*ins*rg.uniform(.6,1))
    yc2=yc-W*.18*env
    core=ss(W*.42*env+.002,W*.05*env,np.abs(v-yc2))*body*(.55+.45*vn(3,30,seed+7))
    U=np.zeros_like(u)
    for k in range(nd//2):
        uc=rg.uniform(.08,.92);ee=np.sin(uc*np.pi)**.85*(.6+.4*uc);off=rg.uniform(-.9,.6)*W*ee
        L=rg.uniform(.04,.11)*(.5+.5*ee);t=(u-(uc-L/2))/L;ins=(t>0)&(t<1)
        th=rg.uniform(.0025,.006)*(.5+.5*ee)*np.clip(np.sin(np.clip(t,0,1)*np.pi),0,1)**.8
        U=np.maximum(U,ss(th+.0008,th*.2,np.abs(v-(yc+off)))*ins*rg.uniform(.6,1))
    save('blade%d_c'%n,core);save('blade%d_u'%n,U*body)
    g=np.asarray(kb.filter(ImageFilter.GaussianBlur(10))).astype(np.float32)/255*1.6
    save('blade%d_k'%n,body);save('blade%d_r'%n,rim);save('blade%d_t'%n,T);save('blade%d_g'%n,np.clip(g,0,1))
for n,(W,nd) in enumerate([(.062,100),(.054,85),(.072,115)]):blade(n,7100+n*11,W,nd)
print('ok')
