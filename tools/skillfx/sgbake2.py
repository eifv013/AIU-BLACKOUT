# 요원 전용 기본 스킬 그림 굽기 2차(2026-12-07): 1차(72칸, 덩어리 한 겹)가 뭉개져서 방식을 바꿈
# - 격자 128칸, 여러 겹 잡음으로 넣어 결이 살아 있게
# - 열기(밝은 심: 더하기 빛)와 연기(어두운 몸통: 덮어 그리기)를 따로 구움 → 그릴 때 두 장을 겹침
# - 불티(입자)를 유체 흐름에 태워 함께 구움
import numpy as np,sys,ast,base64,io
from scipy.ndimage import map_coordinates,gaussian_filter
from PIL import Image
G=128
yy,xx=np.mgrid[0:G,0:G].astype(float);cx=cy=G/2
def adv(f,u,v):return map_coordinates(f,[yy-v,xx-u],order=1,mode='constant',cval=0)
def project(u,v,it=30):
    div=(np.roll(u,-1,1)-np.roll(u,1,1)+np.roll(v,-1,0)-np.roll(v,1,0))*.5;p=np.zeros_like(u)
    for _ in range(it):p=(np.roll(p,1,0)+np.roll(p,-1,0)+np.roll(p,1,1)+np.roll(p,-1,1)-div)/4
    return u-(np.roll(p,-1,1)-np.roll(p,1,1))*.5,v-(np.roll(p,-1,0)-np.roll(p,1,0))*.5
def vort(u,v,e):
    w=(np.roll(v,-1,1)-np.roll(v,1,1)-np.roll(u,-1,0)+np.roll(u,1,0))*.5;aw=np.abs(w)
    gx=(np.roll(aw,-1,1)-np.roll(aw,1,1))*.5;gy=(np.roll(aw,-1,0)-np.roll(aw,1,0))*.5;l=np.sqrt(gx*gx+gy*gy)+1e-5
    return u+e*(gy/l*w),v+e*(-gx/l*w)
def fbm(rng,sc=(2,4,8)):
    n=np.zeros((G,G))
    for i,s in enumerate(sc):n+=gaussian_filter(rng.random((G,G)),s)*(0.5**i)
    n-=n.min();return n/(n.max()+1e-6)
def run(sp):
    P=sp['p'];rng=np.random.default_rng(sp.get('seed',1));N=sp.get('n',24);steps=sp.get('steps',60);skip=P.get('skip',0)
    u=np.zeros((G,G));v=np.zeros((G,G));H=np.zeros((G,G));S=np.zeros((G,G))
    R=np.hypot(xx-cx,yy-cy)+1e-6;nx,ny=(xx-cx)/R,(yy-cy)/R
    em=[];out=[];every=max(1,(steps-skip)//N)
    for s in range(steps):
        k=s/steps;inj=P.get('inj',6)
        for src in P['src']:
            t=src[0]
            if t=='core' and s<inj:   # 가운데서 터짐
                n=fbm(rng);m=np.exp(-(R/src[1])**2)*(0.4+1.2*n);H+=m*src[2];S+=m*src[3];u+=nx*m*src[4];v+=ny*m*src[4]
                if s==0:
                    for _ in range(src[5]):a=rng.uniform(0,6.283);sp_=rng.uniform(.6,1.4)*src[4]*2.2;em.append([cx,cy,np.cos(a)*sp_,np.sin(a)*sp_,rng.uniform(.6,1)])
            elif t=='cone' and s<inj: # 한 방향 원뿔(총구 섬광)
                ang=np.arctan2(yy-cy,xx-G*.18);m=np.exp(-((xx-G*.18)/src[1])**2-((yy-cy)/(src[1]*.6))**2)*(0.4+1.2*fbm(rng));H+=m*src[2];S+=m*src[3];u+=m*src[4];v+=(yy-cy)/G*m*src[4]*.8
            elif t=='ring' and s<inj:
                n=fbm(rng,(3,6));m=np.exp(-((R-src[1])/2.5)**2)*(0.2+1.6*n);H+=m*src[2];S+=m*src[3];u+=nx*m*src[4];v+=ny*m*src[4]
            elif t=='plume':          # 아래에서 계속 피어오름
                n=fbm(rng);prof=np.exp(-((xx-cx)/(G*src[1]))**2)*np.exp(-((yy-G*.82)/4)**2)*(0.3+1.4*n);H+=prof*src[2];S+=prof*src[3];v-=src[4]*(H+S*.3)
                if s%3==0:em.append([cx+rng.normal(0,G*src[1]*.6),G*.8,rng.normal(0,.3),-rng.uniform(.6,1.4),rng.uniform(.5,1)])
            elif t=='swirl':
                ang=np.exp(-((R-G*src[1])/(G*.1))**2);u+=-ny*ang*src[4];v+=nx*ang*src[4]
                if s%2==0:
                    for _ in range(3):a=rng.uniform(0,6.283);rr=G*src[1]*rng.uniform(.75,1.25);m=np.exp(-((xx-cx-np.cos(a)*rr)**2+(yy-cy-np.sin(a)*rr)**2)/(2*rng.uniform(2,4)**2));H+=m*src[2];S+=m*src[3]
            elif t=='gather' and s<steps*.65:
                if s%2==0:
                    for _ in range(3):a=rng.uniform(0,6.283);rr=G*rng.uniform(.34,.44);m=np.exp(-((xx-cx-np.cos(a)*rr)**2+(yy-cy-np.sin(a)*rr)**2)/(2*2.5**2));H+=m*src[2];S+=m*src[3]
                u-=nx*src[4]*(R>4);v-=ny*src[4]*(R>4);u+=-ny*src[4]*.5;v+=nx*src[4]*.5
            elif t=='sweep':          # 한쪽에서 반대쪽으로 빠르게 그어짐(칼바람, 탄도)
                if k<src[1]:
                    p0=G*.08+G*.84*min(1,max(0,(s-1)/steps)/src[1]);p1=G*.08+G*.84*min(1,k/src[1])
                    seg=np.clip((xx-p0)/max(p1-p0,1e-3),0,1);d=np.hypot(xx-(p0+(p1-p0)*seg),(yy-cy)/src[2]*2.2)
                    m=np.exp(-(d/2.2)**2)*(0.6+0.8*fbm(rng,(1,2)));H+=m*src[3];S+=m*src[3]*.3;u+=m*src[4]
            elif t=='curtain':
                n=fbm(rng);prof=np.exp(-((xx-cx)/(G*src[1]))**6)*np.exp(-((yy-G*.84)/3)**2)*(0.3+1.5*n);H+=prof*src[2];S+=prof*src[3];v-=src[4]*(H+S*.2)
        u,v=vort(u,v,P.get('vort',.4));u,v=project(u,v)
        u=adv(u,u,v);v=adv(v,u,v);H=adv(H,u,v);S=adv(S,u,v);u,v=project(u,v)
        H*=P.get('hfade',.93);S*=P.get('sfade',.97);u*=.985;v*=.985
        for e in em:
            ix,iy=int(np.clip(e[0],0,G-1)),int(np.clip(e[1],0,G-1));e[2]=e[2]*.96+u[iy,ix]*.1;e[3]=e[3]*.96+v[iy,ix]*.1-P.get('erise',0);e[0]+=e[2];e[1]+=e[3];e[4]*=P.get('efade',.95)
        if s>=skip and (s-skip)%every==0 and len(out)<N:
            E=np.zeros((G,G))
            for e in em:
                for kk in range(3):
                    x=int(e[0]-e[2]*kk*.6);y=int(e[1]-e[3]*kk*.6)
                    if 0<=x<G and 0<=y<G:E[y,x]+=e[4]*(1-kk*.3)
            out.append((H.copy(),S.copy(),gaussian_filter(E,.6)*3))
    while len(out)<N:h,s_,e=out[-1];out.append((h*.8,s_*.85,e*.8))
    return out
def ramp(t,R):
    R=np.array(R,float);o=np.zeros(t.shape+(3,))
    for c in range(3):o[...,c]=np.interp(t,R[:,0],R[:,c+1])
    return o
def frames(sp,fr):
    PX=sp.get('px',160);edge=np.clip(np.minimum.reduce([xx,yy,G-1-xx,G-1-yy])/8,0,1)
    if sp.get('bfade'):edge=edge*np.clip((G*sp['bfade']-yy)/14,0,1)  # 아래쪽 끝이 선처럼 잘려 보이지 않게 부드럽게 사라짐
    hot=[];smk=[]
    for H,S,E in fr:
        th=1-np.exp(-(gaussian_filter(H,.6)+E)*sp.get('hg',1.2));col=ramp(th,sp['hot']);a=np.clip(th*1.4,0,1)*edge
        hot.append(Image.fromarray(np.dstack([col,a*255]).astype('uint8'),'RGBA').resize((PX,PX),Image.LANCZOS))
        ts=1-np.exp(-gaussian_filter(S,.9)*sp.get('sg',1.0));c2=ramp(ts,sp.get('smoke',[[0,10,10,14],[1,60,60,70]]));a2=np.clip(ts*1.2,0,.92)*edge
        smk.append(Image.fromarray(np.dstack([c2,a2*255]).astype('uint8'),'RGBA').resize((PX,PX),Image.LANCZOS))
    return hot,smk
def pack(imgs,PX):
    S=Image.new('RGBA',(PX*8,PX*((len(imgs)+7)//8)))
    for i,im in enumerate(imgs):S.paste(im,((i%8)*PX,(i//8)*PX))
    b=io.BytesIO();S.save(b,'WEBP',quality=82,method=6);return S,b.getvalue()
SPEC=ast.literal_eval(open(sys.argv[1]).read());only=sys.argv[4].split(',') if len(sys.argv)>4 else None
import json,os
out=json.load(open(sys.argv[2])) if os.path.exists(sys.argv[2]) and only else {}
pv=[]
for key,sp in SPEC.items():
    if only and key not in only:continue
    fr=run(sp);hot,smk=frames(sp,fr);PX=sp.get('px',160)
    Sh,dh=pack(hot,PX);Ss,ds=pack(smk,PX)
    out[key]={'hot':'data:image/webp;base64,'+base64.b64encode(dh).decode(),'smk':'data:image/webp;base64,'+base64.b64encode(ds).decode() if sp.get('smoke') else None,'n':len(hot),'px':PX,'loop':sp.get('loop',False)}
    # 미리보기: 5장면, 연기 위에 열기
    row=Image.new('RGB',(PX*5,PX),(20,18,26))
    for j,f in enumerate(np.linspace(0,len(hot)-1,5).astype(int)):
        bg=Image.new('RGBA',(PX,PX),(20,18,26,255));
        if sp.get('smoke'):bg=Image.alpha_composite(bg,smk[f])
        hh=np.array(hot[f]).astype(float);b=np.array(bg).astype(float);a=hh[...,3:4]/255;b[...,:3]=np.clip(b[...,:3]+hh[...,:3]*a,0,255);row.paste(Image.fromarray(b.astype('uint8')).convert('RGB'),(j*PX,0))
    pv.append(row);print(key,len(dh)+len(ds),flush=True)
json.dump(out,open(sys.argv[2],'w'))
if pv:
    P=Image.new('RGB',(max(r.width for r in pv),sum(r.height for r in pv)));y=0
    for r in pv:P.paste(r,(0,y));y+=r.height
    P.save(sys.argv[3])
