"""거친 이펙트 질감(알파 마스크) 생성기 — 2026-12-11 융합 시안 6차
참고: 사용자 참고 그림(할퀸 자국+보랏빛 연기+핏방울, 붉은 번개 회오리, 보랏빛 불꽃 찌르기, 소울모 소용돌이)과
핀터레스트(피 리본 소용돌이, 번개 테두리 균열, 잔해 도는 블랙홀, 번개 감긴 연기 회오리).
공통 특징: 짙은 몸통 + 밝은 가장자리만, 찢어진 끝, 결이 있는 붓질, 튀는 방울, 연기 섞임.
게임 KIMG(256x256 알파 마스크, kTint로 색칠)와 같은 형식으로 만든다."""
import numpy as np,sys,os,json,base64,io
from PIL import Image
N=256;rng=np.random.default_rng(7)
Y,X=np.mgrid[0:N,0:N].astype(np.float32)
def vnoise(sx,sy,seed):
    r=np.random.default_rng(seed);g=r.random((sy+3,sx+3)).astype(np.float32)
    u=X/N*sx;v=Y/N*sy;i=u.astype(int);j=v.astype(int);fu=u-i;fv=v-j
    fu=fu*fu*(3-2*fu);fv=fv*fv*(3-2*fv)
    a=g[j,i];b=g[j,i+1];c=g[j+1,i];d=g[j+1,i+1]
    return a+(b-a)*fu+(c-a)*fv+(a-b-c+d)*fu*fv
def fbm(s,seed,oct=5):
    t=np.zeros((N,N),np.float32);amp=1;tot=0
    for o in range(oct):
        t+=amp*vnoise(s*2**o,s*2**o,seed+o);tot+=amp;amp*=.5
    return t/tot
def sstep(a,b,x):
    d=b-a;d=np.where(np.abs(d)<1e-6,1e-6,d);t=np.clip((x-a)/d,0,1);return t*t*(3-2*t)
def save(name,A):
    A=np.clip(np.nan_to_num(A),0,1);im=Image.fromarray((A*255).astype(np.uint8),'L')
    rgba=Image.new('RGBA',(N,N),(255,255,255,0));rgba.putalpha(im);rgba.save(OUT+'/'+name+'.png')
OUT=sys.argv[1] if len(sys.argv)>1 else '.';os.makedirs(OUT,exist_ok=True)

# 1) 피 리본(찢긴 칼자국): 원호를 따라 휘는 띠. 양끝은 찢어진 바늘, 가장자리는 들쭉날쭉, 속에는 붓 결.
#    body=짙은 몸통 전체, edge=바깥 날 쪽 밝은 띠(몸통의 바깥 25%), 두 장을 겹쳐 칠함
def ribbon(name,seed,R=.4,span=2.0,w=.085,curl=.0,split=True):
    cx,cy=N*.5,N*.5+N*R*.62
    dx,dy=(X-cx)/N,(Y-cy)/N;r=np.hypot(dx,dy);a=np.arctan2(dy,dx)+np.pi/2
    t=(a+span/2)/span;inside=(t>0)&(t<1);tt=np.clip(t,0,1)
    prof=np.where(tt<.3,(tt/.3)**.6,((1-tt)/.7)**1.15)
    n1=fbm(5,seed);n2=fbm(26,seed+10,3);n3=fbm(60,seed+30,2)
    Rr=R*(1-curl*tt**2)+.012*(n1-.5)
    width=w*prof*(1+.5*(n1-.5))
    off=(r-Rr)/np.maximum(width,1e-4)
    # 찢긴 가장자리: 경계 위치를 잔 노이즈로 흔듦
    edgeN=.8+.35*(n2-.5)+.25*(n3-.5)
    body=sstep(edgeN,edgeN-.18,np.abs(off))*inside
    # 결: 진행 방향 긴 줄(진하고 옅은 줄이 섞임)
    st=fbm(3,seed+20,4);stri=.55+.45*np.sin(off*9+st*8+n2*2)
    body=body*(.62+.38*stri)
    if split:  # 끝 30%는 가닥으로 갈라짐
        fib=.5+.5*np.sin(off*7.5+seed+st*3)
        body*=np.where(tt>.7,sstep(.35,.7,fib+(1-tt)*1.6),1)
        body*=np.where(tt<.12,sstep(.35,.7,fib+tt*4),1)
    edge=sstep(-.15,-.7,off)*body*(.6+.4*stri)
    hi=sstep(-.55,-.85,off)*body
    save(name+'_b',body);save(name+'_e',edge);save(name+'_h',hi)
for k,(R,sp,w,cu) in enumerate([(.4,2.0,.085,0),(.36,1.8,.11,.18),(.43,2.3,.07,.05)]):
    ribbon('rib%d'%k,100+k*7,R,sp,w,cu)

# 2) 핏방울 튐: 가운데 별 모양 튐 + 흩어진 방울(크기 제각각, 방울마다 꼬리)
def splat(name,seed):
    r_=np.random.default_rng(seed);A=np.zeros((N,N),np.float32)
    cx=cy=N/2;dx=X-cx;dy=Y-cy;r=np.hypot(dx,dy)/N;a=np.arctan2(dy,dx)
    spikes=np.zeros_like(r)
    for i in range(14):
        an=r_.uniform(-np.pi,np.pi);L=r_.uniform(.14,.42);wd=r_.uniform(.09,.22)
        d=np.abs(np.angle(np.exp(1j*(a-an))))
        spikes=np.maximum(spikes,sstep(wd*(1-r/L),0,d)*sstep(L,L*.6,r))
    core=sstep(.15,.11,r*(1+.7*(fbm(8,seed)-.5)))
    A=np.maximum(core,sstep(.3,.6,spikes))
    for i in range(40):
        an=r_.uniform(-np.pi,np.pi);d=r_.uniform(.18,.47)*N;s=r_.uniform(1.2,5.5)*(1-d/N)
        px=cx+np.cos(an)*d;py=cy+np.sin(an)*d
        q=np.hypot(X-px,Y-py);A=np.maximum(A,sstep(s,s*.4,q))
        # 꼬리
        tx=X-px;ty=Y-py;al=-(tx*np.cos(an)+ty*np.sin(an));pr=np.abs(-tx*np.sin(an)+ty*np.cos(an))
        A=np.maximum(A,sstep(s*.7,0,pr)*sstep(s*4,0,al)*(al>0))
    save(name,A)
splat('splat0',300);splat('splat1',311)

# 3) 소용돌이 팔(블랙홀): 안쪽으로 말려 드는 거친 붓질 띠. 결이 강함, 바깥 끝은 찢어진 갈래
def arm(name,seed,turns=1.0):
    cx=cy=N/2;dx=(X-cx)/N;dy=(Y-cy)/N;r=np.hypot(dx,dy);a=np.arctan2(dy,dx)
    k=turns*2*np.pi/.46
    ph=np.angle(np.exp(1j*(a-r*k)))
    t=np.clip((r-.05)/.43,0,1)
    n2=fbm(24,seed+9,3)
    w=(1.0+.5*(fbm(4,seed)-.5))*np.abs(np.sin(np.pi*np.clip(t,0,1)))**.6*(1-.35*t)
    e=.85+.3*(n2-.5)
    body=sstep(w*e,w*e*.7,np.abs(ph))*(r>.045)*(r<.49)
    st=fbm(3,seed+4,4);stri=.55+.45*np.sin(ph*12+st*7)
    body=body*(.6+.4*stri)
    edge=sstep(.1*w,-.7*w,ph)*body
    save(name+'_b',body);save(name+'_e',edge)
arm('arm0',400,.9);arm('arm1',411,1.3)

# 4) 번개(갈라짐): 지그재그 본줄기 + 곁가지. 심지 가늘고 둘레에 번짐
def bolt(name,seed,branches=5):
    r_=np.random.default_rng(seed);A=np.zeros((N,N),np.float32)
    def path(x0,y0,x1,y1,depth,disp):
        pts=[(x0,y0),(x1,y1)]
        for d in range(depth):
            np_=[]
            for (ax,ay),(bx,by) in zip(pts,pts[1:]):
                mx=(ax+bx)/2+r_.normal(0,disp);my=(ay+by)/2+r_.normal(0,disp*.4)
                np_+= [(ax,ay),(mx,my)]
            np_.append(pts[-1]);pts=np_;disp*=.55
        return pts
    segs=[]
    main=path(N*.5,4,N*.5+r_.normal(0,18),N-4,7,46);segs.append((main,1.0))
    for b in range(branches):
        i=r_.integers(4,len(main)-8);x0,y0=main[i];ang=r_.uniform(.3,1.1)*(1 if r_.random()<.5 else -1)
        L=r_.uniform(40,100);x1=x0+np.sin(ang)*L;y1=y0+np.cos(ang)*L*.8
        segs.append((path(x0,y0,x1,y1,5,18),.55))
    for pts,wt in segs:
        for (ax,ay),(bx,by) in zip(pts,pts[1:]):
            vx,vy=bx-ax,by-ay;L2=vx*vx+vy*vy+1e-6
            tt=np.clip(((X-ax)*vx+(Y-ay)*vy)/L2,0,1);d=np.hypot(X-(ax+vx*tt),Y-(ay+vy*tt))
            A=np.maximum(A,wt*(sstep(2.2*wt,.3,d)+.35*sstep(9*wt,0,d)))
    save(name,A)
for i in range(3):bolt('bolt%d'%i,500+i*13)

# 5) 연기 띠(회오리 몸통): 가로로 길게 흐르는 거친 연기 결
def smokeband(name,seed):
    n=fbm(5,seed);s=fbm(3,seed+2,5)
    yy=(Y/N-.5)/(.28+.12*(n-.5));band=sstep(1,.2,np.abs(yy))
    stri=.5+.5*np.sin((Y/N)*40+s*14)
    ends=sstep(0,.25,X/N)*sstep(1,.75,X/N)
    A=band*(.45+.55*stri)*ends*sstep(.3,.65,fbm(12,seed+5,3)+.2)
    save(name,A)
smokeband('sband0',600);smokeband('sband1',611)

# 6) 찢어진 균열(공간 틈): 가운데 길고 가는 마름모 틈, 가장자리 들쭉날쭉
def rift(name,seed):
    dx=(X/N-.5);dy=(Y/N-.5);t=1-np.abs(dy)/.48
    w=.11*np.clip(t,0,1)**1.4*(1+.6*(fbm(9,seed)-.5))
    A=sstep(w,w*.4,np.abs(dx+ .04*(fbm(3,seed+1)-.5)))*(t>0)
    save(name,A)
rift('rift0',700)
print('ok',sorted(os.listdir(OUT)))
