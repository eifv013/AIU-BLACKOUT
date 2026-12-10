"""찢긴 자국(gash) 질감: 참고 — 붉은 할퀸 자국(안은 밝게 타오르고 겉은 검붉게 찢김, 보랏빛 연기, 끝에서 피가 흘러내림).
512로 만들어 256으로 줄임. gash{n}_o(겉 찢김, 넓고 들쭉날쭉) _m(가운데 붉은 살) _c(가장 밝은 심, 지그재그로 가늘게) _d(흘러내리는 피)"""
import numpy as np,os,sys
from PIL import Image
N=512;OUT=sys.argv[1]
Y,X=np.mgrid[0:N,0:N].astype(np.float32)
def vnoise(sx,sy,seed):
    r=np.random.default_rng(seed);g=r.random((sy+3,sx+3)).astype(np.float32)
    u=X/N*sx;v=Y/N*sy;i=u.astype(int);j=v.astype(int);fu=u-i;fv=v-j;fu=fu*fu*(3-2*fu);fv=fv*fv*(3-2*fv)
    a=g[j,i];b=g[j,i+1];c=g[j+1,i];d=g[j+1,i+1];return a+(b-a)*fu+(c-a)*fv+(a-b-c+d)*fu*fv
def fbm(sx,sy,seed,o=5):
    t=0;amp=1;tot=0
    for k in range(o):t=t+amp*vnoise(sx*2**k,sy*2**k,seed+k);tot+=amp;amp*=.5
    return t/tot
def ss(a,b,x):
    d=b-a;d=np.where(np.abs(d)<1e-6,1e-6,d);t=np.clip((x-a)/d,0,1);return t*t*(3-2*t)
def save(name,A):
    A=np.clip(np.nan_to_num(A),0,1);im=Image.fromarray((A*255).astype(np.uint8),'L').resize((256,256),Image.LANCZOS)
    rgba=Image.new('RGBA',(256,256),(255,255,255,0));rgba.putalpha(im);rgba.save(OUT+'/'+name+'.png')
def gash(n,seed,bend=.06):
    v=Y/N;u=(X/N-.5);r=np.random.default_rng(seed)
    t=np.clip((v-.05)/.9,0,1);inside=(v>.05)&(v<.95)
    cen=bend*np.sin(np.pi*t)+.02*(fbm(2,6,seed)-.5)
    prof=np.abs(np.sin(np.pi*t))**.5*(1-.3*t)
    W=.05*prof
    side=np.sign(u-cen);d=np.abs(u-cen)
    # 가시(찢긴 살점): 양옆으로 비스듬히 뻗는 뾰족한 가시들. 위치와 길이는 제각각
    barb=np.zeros_like(u)
    for sd in (-1,1):
        for k in range(r.integers(7,12)):
            y0=r.uniform(.1,.88);L=r.uniform(.5,2.4)*r.uniform(.4,1);h=r.uniform(.015,.06)
            dy=(v-y0)/h   # 가시 길이 방향(아래로 비스듬)
            sh=np.clip(1-np.abs(dy+ (d/np.maximum(W,1e-3))*.35),0,1)**3
            barb=np.maximum(barb,np.where(side==sd,sh*L,0))
    rag=fbm(6,30,seed+2,4)
    eo=W*(1.25+barb+.5*(rag-.5))
    o=ss(eo,eo*.7,d)*inside
    em=W*(.85+.55*barb+.45*(rag-.5))
    m=ss(em,em*.6,d)*inside
    # 가운데 갈라진 검은 틈(지그재그)
    zig=cen+.01*(fbm(2,40,seed+4,4)-.5)
    k_=ss(W*.22+.002,W*.05,np.abs(u-zig))*inside*np.abs(np.sin(np.pi*t))**1.2
    # 틈 양옆 밝은 살(가장 뜨거운 곳)
    c=ss(W*.55,W*.25,np.abs(np.abs(u-zig)-W*.3))*inside*np.abs(np.sin(np.pi*t))*ss(.3,.6,fbm(2,16,seed+8,3)+.15)
    dr=np.zeros_like(o)
    for q in range(4):
        tq=r.uniform(.55,.85);y0=.05+.9*tq;x0=float(cen[int(y0*N),N//2])+r.normal(0,.008);L=r.uniform(.07,.16);w=r.uniform(.006,.012)
        yy=(v-y0)/L;inn=(yy>0)&(yy<1);wid=w*(1-.55*yy)
        dr=np.maximum(dr,ss(wid,wid*.3,np.abs(u-x0))*inn);dr=np.maximum(dr,ss(w*1.6,w*.7,np.hypot(u-x0,v-y0-L)))
    save('gash%d_o'%n,np.maximum(o,dr));save('gash%d_m'%n,np.maximum(m,dr*.8));save('gash%d_c'%n,c);save('gash%d_k'%n,k_);save('gash%d_d'%n,dr)
for n in range(4):gash(n,900+n*17,[.03,-.025,.04,.008][n])
print('ok')
