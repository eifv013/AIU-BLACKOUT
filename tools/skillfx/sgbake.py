# 요원 전용 기본 스킬 그림 굽기(2026-12-07): 스킬마다 유체 시뮬레이션(또는 번개 가지 생성)으로 장면 묶음을 새로 만들어 webp 묶음으로 저장
# 모드: burst(가운데서 터져 퍼짐), plume(아래에서 피어오름, 이어짐), swirl(소용돌이 안개, 이어짐), ring(바깥으로 밀려 나가는 먼지 띠),
#       curtain(가로로 늘어선 빛의 막이 솟음, 이어짐), gather(바깥에서 가운데로 모여듦), slash(빠르게 그어지는 기류), bolt(번개 가지)
import numpy as np,sys,json,base64,io
from scipy.ndimage import map_coordinates,gaussian_filter
from PIL import Image
G=72
yy,xx=np.mgrid[0:G,0:G].astype(float)
def adv(f,u,v,dt=1.0):return map_coordinates(f,[yy-v*dt,xx-u*dt],order=1,mode='constant',cval=0)
def project(u,v,it=24):
    div=(np.roll(u,-1,1)-np.roll(u,1,1)+np.roll(v,-1,0)-np.roll(v,1,0))*.5;p=np.zeros_like(u)
    for _ in range(it):p=(np.roll(p,1,0)+np.roll(p,-1,0)+np.roll(p,1,1)+np.roll(p,-1,1)-div)/4
    return u-(np.roll(p,-1,1)-np.roll(p,1,1))*.5,v-(np.roll(p,-1,0)-np.roll(p,1,0))*.5
def vort(u,v,eps):
    w=(np.roll(v,-1,1)-np.roll(v,1,1)-np.roll(u,-1,0)+np.roll(u,1,0))*.5;aw=np.abs(w)
    gx=(np.roll(aw,-1,1)-np.roll(aw,1,1))*.5;gy=(np.roll(aw,-1,0)-np.roll(aw,1,0))*.5;l=np.sqrt(gx*gx+gy*gy)+1e-5
    return u+eps*(gy/l*w),v+eps*(-gx/l*w)
def sim(mode,seed,N,steps,P):
    rng=np.random.default_rng(seed);u=np.zeros((G,G));v=np.zeros((G,G));D=np.zeros((G,G));T=np.zeros((G,G))
    cx=cy=G/2;R=np.hypot(xx-cx,yy-cy)+1e-6;nx,ny=(xx-cx)/R,(yy-cy)/R;frames=[];every=max(1,steps//N)
    for s in range(steps):
        k=s/steps
        if mode=='burst':
            if s<P.get('inj',6):nz=gaussian_filter(rng.random((G,G)),1.5)*2.4;m=np.exp(-(R/P.get('r0',5))**2)*nz;D+=m*1.2;T+=m*1.5;u+=nx*m*P.get('push',3)*1.6;v+=ny*m*P.get('push',3)*1.6
            v-=P.get('buoy',0)*T*.05
        elif mode=='plume':
            prof=np.exp(-((xx[0]-cx)/(G*P.get('w',.12)))**2)*(0.6+0.8*gaussian_filter(rng.random(G),2))
            for j in range(4):D[G-6-j]+=prof*.25;T[G-6-j]+=prof*.3
            v-=P.get('buoy',.09)*T;u+=(rng.random((G,G))-.5)*.06*(D>.05)
        elif mode=='swirl':
            ang=np.exp(-((R-G*P.get('rr',.28))/(G*.12))**2);u+=-ny*ang*P.get('spin',.25);v+=nx*ang*P.get('spin',.25)
            if s%2==0:
                for _ in range(2):a0=rng.uniform(0,6.283);rr=G*P.get('rr',.28)*rng.uniform(.8,1.2);bx=cx+np.cos(a0)*rr;by=cy+np.sin(a0)*rr;D+=np.exp(-((xx-bx)**2+(yy-by)**2)/(2*2.6**2))*.5
        elif mode=='ring':
            if s<P.get('inj',5):
                nz=np.clip(gaussian_filter(rng.random((G,G)),2.5)*3-0.6,0.05,2.2);m=np.exp(-((R-P.get('r0',6))/3)**2)*nz;D+=m*1.3;u+=nx*m*P.get('push',3.5)*1.3;v+=ny*m*P.get('push',3.5)*1.3
                if P.get('core'):c0=np.exp(-(R/P.get('core'))**2)*nz;D+=c0*1.1;T+=c0
        elif mode=='curtain':
            prof=(0.5+gaussian_filter(rng.random(G),1.5)*1.4)*np.exp(-((xx[0]-cx)/(G*P.get('w',.42)))**8)
            for j in range(3):D[G-8-j]+=prof*.22;T[G-8-j]+=prof*.25
            v-=P.get('buoy',.12)*T;u+=(rng.random((G,G))-.5)*.03*(D>.05)
        elif mode=='gather':
            if s<steps*.6 and s%2==0:
                for _ in range(2):a0=rng.uniform(0,6.283);bx=cx+np.cos(a0)*G*.4;by=cy+np.sin(a0)*G*.4;D+=np.exp(-((xx-bx)**2+(yy-by)**2)/(2*2.2**2))*.9
            u-=nx*P.get('pull',.18)*(R>3);v-=ny*P.get('pull',.18)*(R>3);u+=-ny*.08;v+=nx*.08
        elif mode=='slash':
            px=G*.12+G*.76*min(1,k*3);m=np.exp(-((xx-px)/3)**2-((yy-cy)/2.2)**2);D+=m*.9*(k<.34);u+=m*4;v+=(rng.random((G,G))-.5)*m*1.5
        u,v=vort(u,v,P.get('vort',.3));u,v=project(u,v)
        u=adv(u,u,v);v=adv(v,u,v);D=adv(D,u,v);T=adv(T,u,v);u,v=project(u,v)
        D*=P.get('fade',.965);T*=.94;u*=P.get('drag',.985);v*=P.get('drag',.985)
        if s>=P.get('skip',0) and (s-P.get('skip',0))%every==0 and len(frames)<N:frames.append(D.copy())
    while len(frames)<N:frames.append(frames[-1]*.8)
    return frames

def puff_frames(seed,N,P):
    # 입자 덩이 폭발: 덩이마다 속도, 크기, 식는 정도가 달라 자연스럽게 터짐. cone(방향 부채꼴), ring(바깥 띠), flat(바닥 쪽 납작), rise(위로 뜸)
    rng=np.random.default_rng(seed);M=P.get('m',70);ang0=P.get('dir',0.0);spread=P.get('spread',3.1416)
    a=ang0+rng.uniform(-spread,spread,M);sp=rng.uniform(P.get('v0',.3),P.get('v1',1.0),M)*G*.5/N*P.get('speed',2.0)
    r0=rng.uniform(0,P.get('r0',2),M);x=G*P.get('ox',.5)+np.cos(a)*r0;y=G/2+np.sin(a)*r0;vx=np.cos(a)*sp;vy=np.sin(a)*sp*(P.get('flat',1.0))
    sz=rng.uniform(1.2,2.6,M)*P.get('size',1.0);heat=rng.uniform(.25,.5,M);out=[]
    noise=gaussian_filter(rng.random((G,G)),1.2)
    for f in range(N):
        D=np.zeros((G,G))
        for i in range(M):
            g=np.exp(-((xx-x[i])**2+(yy-y[i])**2)/(2*sz[i]**2))
            D+=g*heat[i]
        D*=(0.6+0.8*np.roll(noise,f,1))
        out.append(D*P.get('amp',.9))
        x+=vx;y+=vy;vx*=P.get('drag',.86);vy*=P.get('drag',.86);vy-=P.get('rise',0.0);sz*=P.get('grow',1.07);heat*=P.get('cool',.9)
    return out
def bolt_frames(seed,N,P):
    rng=np.random.default_rng(seed);out=[]
    for f in range(N):
        img=np.zeros((G*2,G*2));
        def br(x,y,a,L,w,d):
            if d>6 or L<3:return
            for i in range(int(L)):
                a+=rng.normal(0,.35);x+=np.cos(a);y+=np.sin(a)
                if 0<=x<G*2 and 0<=y<G*2:img[int(y),int(x)]+=w
                if rng.random()<.05*(1+d*.3):br(x,y,a+rng.choice([-1,1])*rng.uniform(.4,1),L*.5,w*.6,d+1)
        n=P.get('arms',6)
        for k in range(n):br(G,G,k/n*6.283+rng.uniform(-.3,.3),G*.9*(0.6+0.4*rng.random())*(0.4+0.6*min(1,f/3)),1.0,0)
        img=gaussian_filter(img,.8)*2+gaussian_filter(img,3)*6;fade=1 if f<N*.4 else max(0,1-(f-N*.4)/(N*.6))
        out.append(np.clip(img*fade,0,3)[::2,::2])
    return out
def ramp(t,R):
    R=np.array(R,float);o=np.zeros(t.shape+(3,))
    for c in range(3):o[...,c]=np.interp(t,R[:,0],R[:,c+1])
    return o
def render(frames,R,PX,gain,soft=.7,mask=True):
    imgs=[]
    for D in frames:
        D=gaussian_filter(D,soft);t=1-np.exp(-np.maximum(D,0)*gain*1.3);col=ramp(t**.8,R);a=np.clip(t*1.6,0,1)**1.1
        if mask:  # 사각 가장자리 감춤
            e=np.clip(np.minimum.reduce([xx,yy,G-1-xx,G-1-yy])/5,0,1);a=a*e
        imgs.append(Image.fromarray(np.dstack([col,a*255]).astype('uint8'),'RGBA').resize((PX,PX),Image.BILINEAR))
    return imgs
def sheet(imgs,PX,cols=8):
    rows=(len(imgs)+cols-1)//cols;S=Image.new('RGBA',(PX*cols,PX*rows))
    for i,im in enumerate(imgs):S.paste(im,((i%cols)*PX,(i//cols)*PX))
    b=io.BytesIO();S.save(b,'WEBP',quality=80,method=6);return S,b.getvalue()
import ast;SPEC=ast.literal_eval(open(sys.argv[1]).read())
out={};pv=[]
for key,sp in SPEC.items():
    N=sp.get('n',24);PX=sp.get('px',112)
    fr=bolt_frames(sp.get('seed',1),N,sp.get('p',{})) if sp['mode']=='bolt' else puff_frames(sp.get('seed',1),N,sp.get('p',{})) if sp['mode']=='puff' else sim(sp['mode'],sp.get('seed',1),N,sp.get('steps',72),sp.get('p',{}))
    imgs=render(fr,sp['ramp'],PX,sp.get('gain',1.2),sp.get('soft',.7))
    S,data=sheet(imgs,PX);out[key]={'src':'data:image/webp;base64,'+base64.b64encode(data).decode(),'n':N,'px':PX,'cols':8,'loop':sp.get('loop',False)}
    bg=Image.new('RGBA',S.size,(18,16,26,255));pv.append(Image.alpha_composite(bg,S).convert('RGB'))
    print(key,len(data))
open(sys.argv[2],'w').write('const SG_SHEETS='+json.dumps(out)+';\n')
H=sum(p.height//2 for p in pv);P=Image.new('RGB',(max(p.width//2 for p in pv),H));y=0
for p in pv:P.paste(p.resize((p.width//2,p.height//2)),(0,y));y+=p.height//2
P.save(sys.argv[3])
