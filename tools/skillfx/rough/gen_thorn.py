"""가시 검격(thorn) 질감 — 참고: 사용자가 보낸 검붉은 검격(검은 몸통의 휜 칼자국, 가장자리를 따라 붉게 타오름, 바깥으로 꼬리 쪽을 향해 휘어 돋은 가시, 양끝 뾰족).
가로 띠(오른쪽=머리). thornN_k(검은 몸통+가시) thornN_g(넓게 번지는 붉은 빛) thornN_r(가장자리 뜨거운 테, 끊김 있음)"""
import numpy as np,sys
from PIL import Image,ImageFilter
N=512;OUT=sys.argv[1];Y,X=np.mgrid[0:N,0:N].astype(np.float32)
def vnoise(sx,sy,seed):
    r=np.random.default_rng(seed);g=r.random((sy+3,sx+3)).astype(np.float32);u=X/N*sx;v=Y/N*sy;i=u.astype(int);j=v.astype(int);fu=u-i;fv=v-j;fu=fu*fu*(3-2*fu);fv=fv*fv*(3-2*fv)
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
def thorn(n,seed,W,nb):
    u=X/N;v=Y/N;rg=np.random.default_rng(seed)
    prof=np.sin(np.clip(u,0,1)*np.pi)**.7*(0.55+0.45*u)          # 양끝 뾰족, 머리 쪽이 조금 굵음
    w=W*prof;yc=.5;n1=fbm(2,40,seed,4);n2=fbm(6,6,seed+9,4)
    top=yc-w*(1+.5*(n1-.5)+.6*(fbm(18,6,seed+11,3)-.5));bot=yc+w*.75*(1+.5*(fbm(2,40,seed+3,4)-.5)+.6*(fbm(18,6,seed+12,3)-.5))
    body=ss(top-.004,top+.006,v)*ss(bot+.004,bot-.006,v)*ss(.0,.04,u)*ss(1,.96,u)
    # 가시: 바깥 날(위)에서 꼬리 쪽으로 휘어 뻗음, 아래쪽에도 몇 개
    sp=np.zeros_like(u)
    for k in range(nb):
        side=-1 if k%3 else 1;u0=rg.uniform(.12,.9);L=rg.uniform(.05,.11)*(.6+.7*np.sin(u0*np.pi));ang=rg.uniform(.35,.8)
        ys=yc+side*W*.8*np.sin(u0*np.pi)**.7*(0.55+0.45*u0)
        # 가시 좌표계: 뿌리(u0,ys)에서 꼬리쪽(-u)·바깥쪽으로
        du=-(u-u0);dv=(v-ys)*side
        t=(du*np.cos(ang)+dv*np.sin(ang))/L;d=(-du*np.sin(ang)+dv*np.cos(ang))
        bend=.45*L*t*t;wd=.016*np.clip(1-t,0,1)**1.3
        sp=np.maximum(sp,ss(-.02,.05,t)*ss(1.0,.9,t)*ss(wd+.003,wd-.002,np.abs(d-bend)))
    k=np.maximum(body,sp)*(.82+.18*n2)
    k=k*ss(.2,.32,fbm(10,10,seed+21,4)+.12*(1-np.abs(v-yc)/W))  # 군데군데 갈라진 틈
    # 거친 붓질: 가장자리를 결 따라 마른 붓처럼 갈라지게, 몸통 안에 붉은 결 줄
    dry=fbm(1.5,60,seed+31,4);edge=np.clip(1-np.abs(v-yc)/np.maximum(W*1.1,1e-3),0,1)
    k=np.maximum(body*(.82+.18*n2)*np.clip(ss(.3,.45,dry+edge*.35),0,1),sp*ss(.2,.32,fbm(10,10,seed+21,4)+.2))
    st=np.maximum(ss(.55,.62,fbm(1.2,48,seed+41,4)),ss(.6,.7,fbm(2,30,seed+43,3))*.6)*k*ss(.08,.3,u)*ss(.98,.8,u)
    save('thorn%d_s'%n,st)
    kb=Image.fromarray((np.clip(k,0,1)*255).astype(np.uint8),'L')
    g=np.asarray(kb.filter(ImageFilter.GaussianBlur(14))).astype(np.float32)/255;g=np.clip(g*2.2,0,1)*(.6+.4*fbm(3,10,seed+5,4))
    e=np.asarray(kb.filter(ImageFilter.GaussianBlur(3))).astype(np.float32)/255
    rim=np.clip(e*(1-k)*3.2,0,1)*ss(.5,.7,fbm(4,30,seed+7,3))+np.clip(e*(1-k)*2,0,1)*.1
    save('thorn%d_k'%n,k);save('thorn%d_g'%n,g);save('thorn%d_r'%n,rim)
for n,(W,nb) in enumerate([(.085,12),(.07,10),(.1,14)]):thorn(n,2400+n*17,W,nb)
print('ok')
