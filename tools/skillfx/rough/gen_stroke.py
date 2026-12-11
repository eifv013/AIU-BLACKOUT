"""붓 획 칼날 질감(stk) — 참고: 사용자가 보낸 번개 칼바람(가는 결 여러 가닥이 모여 하나의 칼날, 가닥마다 양끝이 날카롭게 빠짐, 가운데 흰 심 몇 가닥, 결 사이 틈) .
가로 띠(오른쪽=머리). stkN_b(모든 가닥) stkN_c(밝은 심 가닥). 위쪽이 바깥 날"""
import numpy as np,sys
from PIL import Image
N=512;OUT=sys.argv[1];Y,X=np.mgrid[0:N,0:N].astype(np.float32);u=X/N;v=Y/N
def ss(a,b,x):
    d=b-a;d=np.where(np.abs(d)<1e-6,1e-6,d);t=np.clip((x-a)/d,0,1);return t*t*(3-2*t)
def save(name,A):
    A=np.clip(np.nan_to_num(A),0,1);im=Image.fromarray((A*255).astype(np.uint8),'L').resize((256,256),Image.LANCZOS)
    rgba=Image.new('RGBA',(256,256),(255,255,255,0));rgba.putalpha(im);rgba.save(OUT+'/'+name+'.png')
def stroke(n,seed,W,ns):
    rg=np.random.default_rng(seed);B=np.zeros_like(u);C=np.zeros_like(u)
    for k in range(ns):
        o=rg.uniform(-1,1)              # 띠 안의 자리(-1 바깥 .. 1 안쪽)
        u0=rg.uniform(0,.4);u1=rg.uniform(.6,1.0)   # 바깥 가닥이 길고 머리까지
        if u1-u0<.25:continue
        t=np.clip((u-u0)/(u1-u0),0,1);inside=(u>u0)&(u<u1)
        th=(W/ns*rg.uniform(1.2,3.2))*np.clip(np.sin(t*np.pi),0,1)**rg.uniform(1.3,2.0)*(0.5+0.5*t)   # 양끝 뾰족, 머리 쪽 굵게
        env=np.clip(np.sin((u0+(u1-u0)*t)*np.pi),0,1)**.7
        yc=.5+o*W*env+rg.uniform(-.01,.01)*np.sin(t*rg.uniform(2,5)+rg.uniform(0,6))
        d=np.abs(v-yc);a=ss(th+.002,th*.4,d)*inside*rg.uniform(.6,1)
        B=np.maximum(B,a)
        if abs(o)<.45 and rg.random()<.55:C=np.maximum(C,ss(th*.5+.0015,th*.1,d)*inside*ss(.1,.4,t))
    save('stk%d_b'%n,B);save('stk%d_c'%n,C)
for n,(W,ns) in enumerate([(.07,16),(.06,13),(.085,19)]):stroke(n,3100+n*7,W,ns)
print('ok')
