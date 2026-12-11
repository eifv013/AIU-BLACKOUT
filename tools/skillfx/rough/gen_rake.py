"""거친 붓 터치 검격(rake) — 참고: 사용자가 보낸 검붉은 검격 확대(검은 붓 자국이 양쪽 가장자리를 이루고 가운데로 붉은 빛이 비침, 붓 자국은 군데군데 끊기고 들쭉날쭉, 결 방향으로 가늘게 갈라져 나가는 붓끝 터치가 비스듬히 뻗음, 양끝 날카로움).
가로 띠(오른쪽=머리). rakeN_k(검은 붓 자국+갈라진 터치) rakeN_s(가운데 붉은 빛 결) rakeN_g(번지는 빛)"""
import numpy as np,sys
from PIL import Image,ImageFilter
N=512;OUT=sys.argv[1];Y,X=np.mgrid[0:N,0:N].astype(np.float32);u=X/N;v=Y/N
def vnoise(sx,sy,seed):
    r=np.random.default_rng(seed);g=r.random((sy+3,sx+3)).astype(np.float32);a_=u*sx;b_=v*sy;i=a_.astype(int);j=b_.astype(int);fu=a_-i;fv=b_-j;fu=fu*fu*(3-2*fu);fv=fv*fv*(3-2*fv)
    a=g[j,i];b=g[j,i+1];c=g[j+1,i];d=g[j+1,i+1];return a+(b-a)*fu+(c-a)*fv+(a-b-c+d)*fu*fv
def fbm(sx,sy,seed,o=4):
    t=0;amp=1;tot=0
    for k in range(o):t=t+amp*vnoise(int(sx*2**k)+1,int(sy*2**k)+1,seed+k);tot+=amp;amp*=.5
    return t/tot
def ss(a,b,x):
    d=b-a;d=np.where(np.abs(d)<1e-6,1e-6,d);t=np.clip((x-a)/d,0,1);return t*t*(3-2*t)
def save(name,A):
    A=np.clip(np.nan_to_num(A),0,1);im=Image.fromarray((A*255).astype(np.uint8),'L').resize((256,256),Image.LANCZOS)
    rgba=Image.new('RGBA',(256,256),(255,255,255,0));rgba.putalpha(im);rgba.save(OUT+'/'+name+'.png')
def rake(n,seed,W,nf):
    rg=np.random.default_rng(seed)
    prof=np.clip(np.sin(np.clip(u,0,1)*np.pi),0,1)**.8*(.6+.4*u)        # 양끝 날카로움
    w=W*prof;yc=.5+.02*np.sin(u*3+seed)
    d=(v-yc)/np.maximum(w,1e-4)                                          # -1..1 띠 안
    e1=fbm(14,30,seed,4);e2=fbm(14,30,seed+9,4);brk=fbm(16,3,seed+3,4)
    # 양 가장자리 검은 붓 자국(바깥 날이 더 굵음), 들쭉날쭉, 군데군데 끊김
    top=ss(-1.45,-1.05,d+.7*(e1-.5))*ss(-.05,-.5,d+.8*(e2-.5))
    bot=ss(1.45,1.05,d-.7*(e2-.5))*ss(.3,.7,d-.8*(e1-.5))
    hull=np.maximum(top,bot*.95)*ss(.36,.42,brk+.12*ss(.3,.7,np.abs(d)))
    core=ss(.8,.1,np.abs(d+.05))*(.35+.65*ss(.4,.6,fbm(1.5,60,seed+5,4)))*(1-hull*.7)*(prof>.05)
    # 갈라져 나가는 붓끝 터치: 가장자리에서 결 방향으로 비스듬히, 가늘고 길게, 끝이 빠짐
    fl=np.zeros_like(u)
    for k in range(nf):
        u0=rg.uniform(.12,.88);sd=rg.choice([-1,1]);dirn=rg.choice([-1,1],p=[.35,.65]);L=rg.uniform(.06,.16);ang=rg.uniform(.15,.4);bend=rg.uniform(.3,.9)
        y0=.5+sd*W*np.sin(u0*np.pi)**.8*(.6+.4*u0)*.9
        du=(u-u0)*dirn;t=du/L;yy=y0+sd*(np.tan(ang)*du+bend*L*t*t*.5)
        wd=.011*np.clip(1-t,0,1)**1.4+.0008
        fl=np.maximum(fl,ss(-.02,.04,t)*ss(1,.85,t)*ss(wd,wd*.3,np.abs(v-yy)))
    k=np.maximum(hull,fl)
    kb=Image.fromarray((np.clip(np.maximum(k,core),0,1)*255).astype(np.uint8),'L')
    g=np.asarray(kb.filter(ImageFilter.GaussianBlur(12))).astype(np.float32)/255*1.8
    save('rake%d_k'%n,k);save('rake%d_s'%n,core);save('rake%d_g'%n,np.clip(g,0,1)*.9)
for n,(W,nf) in enumerate([(.075,16),(.065,13),(.09,18)]):rake(n,5100+n*13,W,nf)
print('ok')
