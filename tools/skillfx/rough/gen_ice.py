"""얼음 가시(ice)·오로라(aurora) 그림 — 녹턴 2026-12-11(사용자: 불꽃 말고 아예 다른 것, 오로라 장막 부자연).
iceN: 바닥에서 솟는 얼음 가시(아래가 밑동). 왼면 밝은 하늘빛, 오른면 짙은 남색, 가운데 모서리 흰 빛, 속이 비치는 반투명, 면에 거친 붓 결과 금. 색까지 칠한 그림.
auroraN: 하늘에 걸리는 오로라 띠 — 아래 가장자리가 가장 밝고 위로 갈수록 세로 빛살로 흩어지며 사라짐. 초록→하늘→보라."""
import numpy as np,sys
from PIL import Image,ImageFilter
OUT=sys.argv[1]
def nz(a,b,seed):
    seed=int(seed*1000)
    g=np.random.default_rng(seed).random((256,256)).astype(np.float32);i=np.floor(a).astype(int);j=np.floor(b).astype(int);fu=a-i;fv=b-j;fu=fu*fu*(3-2*fu);fv=fv*fv*(3-2*fv);i%=256;j%=256;i1=(i+1)%256;j1=(j+1)%256
    A=g[j,i];B=g[j,i1];C=g[j1,i];D=g[j1,i1];return A+(B-A)*fu+(C-A)*fv+(A-B-C+D)*fu*fv
def ss(a,b,t):
    d=b-a;d=np.where(np.abs(d)<1e-6,1e-6,d);q=np.clip((t-a)/d,0,1);return q*q*(3-2*q)
def ice(n,seed,W,tilt):
    H=512;Wd=256;Y,X=np.mgrid[0:H,0:Wd].astype(np.float32);u=(X-Wd/2)/(Wd/2);v=1-Y/H   # v=0 밑동, 1 끝
    cx=tilt*v;half=W*(1-v)**.85*(1+.15*(nz(v*12,seed,seed)-.5));d=u-cx
    body=ss(half+.02,half-.01,np.abs(d))*(v<.995)
    left=d<0;sh=np.where(left,1-np.clip(-d/np.maximum(half,1e-3),0,1)*.35,.55-np.clip(d/np.maximum(half,1e-3),0,1)*.25)
    stroke=nz(X/6+seed,Y/40,seed+1)*.5+nz(X/14,Y/90,seed+2)*.5
    edge=ss(.03,0,np.abs(d))*body          # 가운데 모서리 빛
    rim=ss(.06,.0,half-np.abs(d))*body*.6
    crack=ss(.93,.98,nz(X/3+seed*3,Y/12,seed+3))*body
    base=np.array([90,190,255],np.float32);dark=np.array([20,60,140],np.float32);lite=np.array([210,245,255],np.float32)
    col=dark[None,None]*(1-sh[...,None])+base[None,None]*sh[...,None];col=col*(.82+.3*stroke[...,None])
    col=col+(lite-col)*np.clip(edge*1.2+rim+crack*.8,0,1)[...,None]
    al=body*(.62+.3*sh+.3*edge)*(.35+.65*ss(0,.25,v))
    im=np.dstack([np.clip(col,0,255),np.clip(al,0,1)*255]).astype(np.uint8);Image.fromarray(im,'RGBA').resize((128,256),Image.LANCZOS).save(OUT+'/ice%d.png'%n)
for n,(W,t) in enumerate([(.42,.05),(.34,-.12),(.5,.18),(.28,0)]):ice(n,900+n,W,t)
def aurora(n,seed):
    H,W=256,768;Y,X=np.mgrid[0:H,0:W].astype(np.float32);x=X/W;y=Y/H
    edge=.72+.1*np.sin(x*6.3+seed)+.06*np.sin(x*15+seed*2)+.04*(nz(x*20,seed,seed)-.5)   # 아래 가장자리(물결)
    t=edge-y                                                      # 가장자리에서 위로 거리
    rays=nz(x*140,y*3+seed,seed+1)*.6+nz(x*60,y*2,seed+2)*.4      # 세로 빛살
    I=np.where(t>0,np.exp(-t/.22)*(.45+.75*rays),np.exp(t/.02))*ss(0,.15,x)*ss(1,.85,x)
    I=I*(.6+.4*nz(x*5,seed,seed+3))
    g=np.clip(t/.5,0,1)
    c0=np.array([90,255,170],np.float32);c1=np.array([70,200,255],np.float32);c2=np.array([150,110,255],np.float32)
    col=np.where(g[...,None]<.5,c0+(c1-c0)*(g[...,None]*2),c1+(c2-c1)*((g[...,None]-.5)*2))
    col=col+(255-col)*np.clip((I-.9)*2,0,1)[...,None]*.6
    al=np.clip(I,0,1)
    im=Image.fromarray(np.dstack([col,al*255]).astype(np.uint8),'RGBA').filter(ImageFilter.GaussianBlur(1.2));im.resize((512,170),Image.LANCZOS).save(OUT+'/aurora%d.png'%n)
aurora(0,1.3);aurora(1,4.1)
print('ok')
