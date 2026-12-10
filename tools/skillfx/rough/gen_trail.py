"""칼자국 궤적(trail) 질감 — 참고(핀터레스트 '검 궤적' 질감, Dual Slash, 붉은 검 궤적, 불티 궤적):
오른쪽 끝이 가장 밝고 뾰족한 머리, 왼쪽으로 갈수록 결 따라 줄무늬로 찢어지며 연기처럼 흩어지는 꼬리. 바깥 날(위쪽)이 밝음.
trailN_b(몸통) trailN_e(바깥 날 밝은 결) trailN_c(머리와 날의 가장 밝은 심). 512로 만들어 256으로 줄임"""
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
    for k in range(o):t=t+amp*vnoise(int(sx*2**k)+1,int(sy*2**k)+1,seed+k);tot+=amp;amp*=.5
    return t/tot
def ss(a,b,x):
    d=b-a;d=np.where(np.abs(d)<1e-6,1e-6,d);t=np.clip((x-a)/d,0,1);return t*t*(3-2*t)
def save(name,A):
    A=np.clip(np.nan_to_num(A),0,1);im=Image.fromarray((A*255).astype(np.uint8),'L').resize((256,256),Image.LANCZOS)
    rgba=Image.new('RGBA',(256,256),(255,255,255,0));rgba.putalpha(im);rgba.save(OUT+'/'+name+'.png')
def trail(n,seed,bend,W):
    u=X/N;v=Y/N
    yc=.5+bend*(1-4*(u-.5)**2)-bend*.5                  # 살짝 휜 중심선
    prof=np.where(u<.9,(u/.9)**.8,np.clip(1-(u-.9)/.1,0,1)**1.3)  # 꼬리→굵어짐→머리는 뾰족
    w=W*prof
    off=(v-yc)/np.maximum(w,1e-4)                       # -1(바깥 날,위) .. 1(안쪽,아래)
    st=fbm(1.2,26,seed,5)                               # 결: 가로로 길게 늘어난 줄무늬
    st2=fbm(3,60,seed+5,3)
    band=ss(1.15,.55,np.abs(off+.1*(st2-.5)))
    # 꼬리 쪽으로 갈수록 결 따라 찢어져 사라짐(문턱이 꼬리 쪽에서 높아짐)
    thr=.62-.62*ss(0,.8,u)
    body=band*ss(thr,thr+.22,st)*(.3+.7*st2)
    # 바깥쪽 가는 실 연기(결 방향으로 삐져나온 갈래)
    wisp=ss(2.4,1.0,np.abs(off))*ss(.62,.8,st2)*ss(.1,.5,u)*(np.abs(off)>.9)
    body=np.maximum(body,wisp*.55)
    edge=body*ss(-.15,-.8,off)
    core=ss(.35,.08,np.abs(off+.62))*ss(.25,.95,u)*np.clip(prof*1.2,0,1)*ss(.3,.55,st2+.2)
    head=ss(.012,0,np.abs(v-yc+w*.55))*ss(.8,.97,u)*(u<.995)
    save('trail%d_b'%n,body);save('trail%d_e'%n,np.maximum(edge,head*.8));save('trail%d_c'%n,np.maximum(core,head))
for n,(b,w) in enumerate([(.09,.075),(.14,.06),(.05,.085)]):trail(n,1200+n*31,b,w)
print('ok')
