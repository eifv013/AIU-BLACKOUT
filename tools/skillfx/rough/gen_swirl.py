"""소용돌이 발판(swirl) — 사용자 참고 그림(바닥에 깔리는 거친 붓질 소용돌이: 검은 붓 띠 + 붉게 달아오른 결 + 가는 불티 결 + 가장자리 흩어진 검은 조각).
바닥에 눕혀(sy .45) 천천히 돌려 씀. swirlN_k(검은 붓 띠) swirlN_r(달아오른 결) swirlN_h(가는 밝은 결과 불티) swirlN_g(밑에 번지는 빛). 흰색 알파 그림(색은 게임에서 입힘)"""
import numpy as np,sys
from PIL import Image,ImageFilter
N=768;OUT=sys.argv[1];Y,X=np.mgrid[0:N,0:N].astype(np.float32);x=X/N-.5;y=Y/N-.5;r=np.hypot(x,y);th=np.arctan2(y,x)
def ss(a,b,t):
    d=b-a;d=np.where(np.abs(d)<1e-6,1e-6,d);q=np.clip((t-a)/d,0,1);return q*q*(3-2*q)
def nz(a,b,seed):  # 값 잡음(임의 좌표)
    g=np.random.default_rng(seed).random((256,256)).astype(np.float32);i=np.floor(a).astype(int);j=np.floor(b).astype(int);fu=a-i;fv=b-j;fu=fu*fu*(3-2*fu);fv=fv*fv*(3-2*fv);i%=256;j%=256;i1=(i+1)%256;j1=(j+1)%256
    A=g[j,i];B=g[j,i1];C=g[j1,i];D=g[j1,i1];return A+(B-A)*fu+(C-A)*fv+(A-B-C+D)*fu*fv
def save(name,A,res=512):
    A=np.clip(np.nan_to_num(A),0,1);im=Image.fromarray((A*255).astype(np.uint8),'L').resize((res,res),Image.LANCZOS)
    rgba=Image.new('RGBA',(res,res),(255,255,255,0));rgba.putalpha(im);rgba.save(OUT+'/'+name+'.png')
def swirl(n,seed,arms,tight):
    rg=np.random.default_rng(seed);lr=np.log(r+.03)
    phi=th+tight*lr                                  # 로그 나선: 안쪽으로 감겨 듦
    u=(phi/(2*np.pi))*arms;w=nz(u*3+seed,r*40,seed)*.6+nz(u*9,r*120,seed+1)*.4   # 나선 결을 따라 늘어난 잡음
    warp=nz(x*6+7,y*6+3,seed+2)*1.6
    A=.5+.5*np.sin(arms*phi+warp)                       # 나선 띠
    env=ss(.5,.33,r)*(.35+.65*ss(.0,.12,r))            # 바깥은 흩어지고 가운데는 옅게
    streak=nz(u*2.2,r*220,seed+3)                      # 붓 결(나선 방향으로 길쭉)
    chunk=nz(u*1.2+3,r*14,seed+9)
    body=ss(.38+.45*(chunk-.5),.5+.4*(chunk-.5),A)*env*(.8+.2*streak)*ss(.25,.4,nz(u*4,r*60,seed+10)+.2)
    # 가장자리 흩어진 검은 조각(나선 방향으로 길쭉한 마른 붓 자국)
    sh=np.zeros_like(r)
    for k in range(110):
        rr=rg.uniform(.2,.49);t0=rg.uniform(-np.pi,np.pi);L=rg.uniform(.06,.3);wd=rg.uniform(.005,.016)
        dth=np.angle(np.exp(1j*(th-t0)));tt=dth/L;ins=(tt>-.5)&(tt<.5);rc=rr-tight*.004*dth
        sh=np.maximum(sh,ss(wd,wd*.2,np.abs(r-rc))*ins*np.maximum(0,np.cos(np.clip(tt,-.5,.5)*np.pi))**.7*rg.uniform(.5,1))
    K=np.clip(body+sh*.9,0,1)
    edge=np.clip(body-ss(.52,.75,A)*env*.9,0,1)        # 띠 안쪽 가장자리가 달아오름
    hot=nz(u*1.5+5,r*30,seed+4)
    Rd=np.clip(edge*1.8*(.5+.5*streak),0,1)*ss(.5,.75,hot)*(.5+.5*ss(.05,.25,r))
    # 가는 밝은 결: 나선 방향 짧은 줄 + 불티 점
    fine=ss(.9,.97,nz(u*6,r*500,seed+5))*Rd
    H=np.zeros_like(r)
    for k in range(120):
        rr=rg.uniform(.05,.46);t0=rg.uniform(-np.pi,np.pi);s=rg.uniform(.0015,.004)
        H=np.maximum(H,ss(s,0,np.hypot(x-rr*np.cos(t0),y-rr*np.sin(t0)))*rg.uniform(.6,1))
    Hh=np.clip(fine*.9+H,0,1)
    G=np.asarray(Image.fromarray((np.clip(body*.6+Rd,0,1)*255).astype(np.uint8),'L').filter(ImageFilter.GaussianBlur(18))).astype(np.float32)/255*1.5
    save('swirl%d_k'%n,K);save('swirl%d_r'%n,Rd);save('swirl%d_h'%n,Hh);save('swirl%d_g'%n,np.clip(G,0,1),256)
swirl(0,8100,3,3.2);swirl(1,8200,4,3.8)
print('ok')
