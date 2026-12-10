"""붉은 보름달 표면 질감: 둥근 원판 + 바다(어두운 얼룩) + 크레이터 + 가장자리 어두워짐(알파로 밝기 차이). moon0"""
import numpy as np,os,sys
from PIL import Image
N=512;OUT=sys.argv[1];Y,X=np.mgrid[0:N,0:N].astype(np.float32)
def vnoise(s,seed):
    r=np.random.default_rng(seed);g=r.random((s+3,s+3)).astype(np.float32);u=X/N*s;v=Y/N*s;i=u.astype(int);j=v.astype(int);fu=u-i;fv=v-j;fu=fu*fu*(3-2*fu);fv=fv*fv*(3-2*fv)
    a=g[j,i];b=g[j,i+1];c=g[j+1,i];d=g[j+1,i+1];return a+(b-a)*fu+(c-a)*fv+(a-b-c+d)*fu*fv
def fbm(s,seed,o=6):
    t=0;amp=1;tot=0
    for k in range(o):t=t+amp*vnoise(s*2**k,seed+k);tot+=amp;amp*=.5
    return t/tot
def ss(a,b,x):
    d=b-a;d=np.where(np.abs(d)<1e-6,1e-6,d);t=np.clip((x-a)/d,0,1);return t*t*(3-2*t)
r=np.hypot(X-N/2,Y-N/2)/(N*.46)
disc=ss(1.0,.985,r)
mare=ss(.48,.62,fbm(3,77))          # 어두운 바다
cr=np.zeros_like(r);rg=np.random.default_rng(5)
for k in range(22):
    cx,cy=rg.uniform(.15,.85)*N,rg.uniform(.15,.85)*N;R=rg.uniform(.008,.04)*N
    d=np.hypot(X-cx,Y-cy)/R;cr+=np.where(d<1,-.22*(1-d**2),0)+np.where((d>.85)&(d<1.15),.08*(1-np.abs(d-1)/.15),0)
limb=np.sqrt(np.clip(1-r**2,0,1))**.8
A=disc*np.clip((.35+.65*limb)*(1-.45*mare)+cr*.5+.22*(fbm(24,9,5)-.5),0,1)
im=Image.fromarray((A*255).astype(np.uint8),'L').resize((256,256),Image.LANCZOS)
rgba=Image.new('RGBA',(256,256),(255,255,255,0));rgba.putalpha(im);rgba.save(OUT+'/moon0.png')
# 달 둘레 거친 빛무리(일렁이는 불꽃 같은 테두리, 링 선이 아니라 번짐)
g=ss(1.6,.95,r)*ss(.85,1.0,r)*(.5+.5*fbm(10,31,4))
im=Image.fromarray((np.clip(g,0,1)*255).astype(np.uint8),'L').resize((256,256),Image.LANCZOS)
rgba=Image.new('RGBA',(256,256),(255,255,255,0));rgba.putalpha(im);rgba.save(OUT+'/moonhalo.png');print('ok')
