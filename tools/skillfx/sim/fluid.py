"""스킬 연출용 3차원 불, 연기 계산기 + 비스듬한 게임 시점 그리기.
   T 열, D 연기, S 색 섞임. 바닥은 막혀 있고 옆은 열려 있음(가장자리에서 사그라짐).
   쓰기: sims.py 참고. 결과는 장면마다 잘라 쓰는 webp 한 장"""
import numpy as np, scipy.fft as F
from numba import njit, prange
from PIL import Image
f4=np.float32
@njit(parallel=True,fastmath=True,cache=True)
def samp(a,X,Y,Z,out):
    nx,ny,nz=a.shape
    for i in prange(nx):
        for j in range(ny):
            for k in range(nz):
                x=min(max(X[i,j,k],0.),nx-1.001);y=min(max(Y[i,j,k],0.),ny-1.001);z=min(max(Z[i,j,k],0.),nz-1.001)
                a0=int(x);b0=int(y);c0=int(z);fx=x-a0;fy=y-b0;fz=z-c0
                v=((a[a0,b0,c0]*(1-fx)+a[a0+1,b0,c0]*fx)*(1-fy)+(a[a0,b0+1,c0]*(1-fx)+a[a0+1,b0+1,c0]*fx)*fy)*(1-fz)+((a[a0,b0,c0+1]*(1-fx)+a[a0+1,b0,c0+1]*fx)*(1-fy)+(a[a0,b0+1,c0+1]*(1-fx)+a[a0+1,b0+1,c0+1]*fx)*fy)*fz
                out[i,j,k]=v
    return out
@njit(parallel=True,fastmath=True,cache=True)
def back(u,v,w,dt,X,Y,Z):
    nx,ny,nz=u.shape
    for i in prange(nx):
        for j in range(ny):
            for k in range(nz):
                X[i,j,k]=i-dt*u[i,j,k];Y[i,j,k]=j-dt*v[i,j,k];Z[i,j,k]=k-dt*w[i,j,k]
@njit(parallel=True,fastmath=True,cache=True)
def mac(a,f,b,X,Y,Z,out):
    nx,ny,nz=a.shape
    for i in prange(nx):
        for j in range(ny):
            for k in range(nz):
                x=min(max(X[i,j,k],0.),nx-1.001);y=min(max(Y[i,j,k],0.),ny-1.001);z=min(max(Z[i,j,k],0.),nz-1.001)
                a0=int(x);b0=int(y);c0=int(z);lo=1e9;hi=-1e9
                for p in range(2):
                    for q in range(2):
                        for r in range(2):
                            t=a[a0+p,b0+q,c0+r];lo=min(lo,t);hi=max(hi,t)
                out[i,j,k]=min(max(f[i,j,k]+.5*(a[i,j,k]-b[i,j,k]),lo),hi)
@njit(parallel=True,fastmath=True,cache=True)
def conf(u,v,w,eps,cap):
    nx,ny,nz=u.shape;ox=np.zeros_like(u);oy=np.zeros_like(u);oz=np.zeros_like(u);m=np.zeros_like(u)
    for i in prange(1,nx-1):
        for j in range(1,ny-1):
            for k in range(1,nz-1):
                a=(w[i,j+1,k]-w[i,j-1,k]-v[i,j,k+1]+v[i,j,k-1])*.5;b=(u[i,j,k+1]-u[i,j,k-1]-w[i+1,j,k]+w[i-1,j,k])*.5;c=(v[i+1,j,k]-v[i-1,j,k]-u[i,j+1,k]+u[i,j-1,k])*.5
                ox[i,j,k]=a;oy[i,j,k]=b;oz[i,j,k]=c;m[i,j,k]=(a*a+b*b+c*c)**.5
    for i in prange(2,nx-2):
        for j in range(2,ny-2):
            for k in range(2,nz-2):
                gx=m[i+1,j,k]-m[i-1,j,k];gy=m[i,j+1,k]-m[i,j-1,k];gz=m[i,j,k+1]-m[i,j,k-1];L=(gx*gx+gy*gy+gz*gz)**.5+1e-4
                gx/=L;gy/=L;gz/=L;s=eps*min(1.,cap/(m[i,j,k]+1e-4))
                u[i,j,k]+=s*(gy*oz[i,j,k]-gz*oy[i,j,k]);v[i,j,k]+=s*(gz*ox[i,j,k]-gx*oz[i,j,k]);w[i,j,k]+=s*(gx*oy[i,j,k]-gy*ox[i,j,k])
def noise(shape,cell,rng):
    """부드러운 덩어리 잡음 -1..1"""
    from scipy.ndimage import zoom
    cell=np.broadcast_to(np.asarray(cell,float),(3,));c=[max(4,int(np.ceil(n/q))+3) for n,q in zip(shape,cell)];a=rng.standard_normal(c).astype(f4);b=zoom(a,[n/(m-3) for n,m in zip(shape,c)],order=3)
    return np.ascontiguousarray(b[tuple(slice(0,n) for n in shape)]).astype(f4)/1.5
class Sim:
    def __init__(s,nx,ny,nz,seed=1,K=1.):
        nx,ny,nz=[int(round(v*K/8)*8) for v in(nx,ny,nz)];s.K=K;s.n=(nx,ny,nz);s.r=np.random.default_rng(seed);z=lambda:np.zeros(s.n,f4);s.u,s.v,s.w,s.T,s.D,s.S,s.div=[z() for _ in range(7)];s.X,s.Y,s.Z,s.a,s.b,s.c=[z() for _ in range(6)]
        s.gx,s.gy,s.gz=np.meshgrid(np.arange(nx,dtype=f4)-nx/2,np.arange(ny,dtype=f4)-ny/2,np.arange(nz,dtype=f4),indexing='ij')
        s.kx=(2*np.pi*F.fftfreq(nx))[:,None,None].astype(f4);s.ky=(2*np.pi*F.rfftfreq(ny))[None,:,None].astype(f4);s.kc=(np.pi*np.arange(nz)/nz)[None,None,:].astype(f4)
        e=lambda g,n:np.clip((n/2-np.abs(g))/10,0,1);s.edge=(e(s.gx,nx)*e(s.gy,ny)*np.clip((nz-s.gz)/14,0,1)).astype(f4)
        s.gx/=K;s.gy/=K;s.gz/=K;s.mask=None;s.ex=None;s.buoy=1.;s.wt=.1;s.cool=.03;s.soot=.5;s.fade=.01;s.eps=.35;s.cap=3.;s.drag=.004;s.turb=.0;s.t=0
        s.N=[noise(s.n,11*K,s.r) for _ in range(3)]+[noise(s.n,5*K**.5,s.r) for _ in range(3)]
    def soft(s,rx,ry,w=.3,rate=.12):
        """타원 바깥으로 갈수록 서서히 사그라짐(벽에 쌓이지 않게)"""
        d=np.sqrt((s.gx/rx)**2+(s.gy/ry)**2);s.mask=(1-rate*np.clip((d-(1-w))/w,0,1)**1.5*3).clip(.3,1).astype(f4)
    def project(s):
        k=dict(workers=2);h=lambda a:F.rfftn(a.swapaxes(1,2),axes=(0,2),**k).swapaxes(1,2);g=lambda a:F.irfftn(a.swapaxes(1,2),s=(s.n[0],s.n[1]),axes=(0,2),**k).swapaxes(1,2)
        U=h(F.dct(s.u,axis=2,**k));V=h(F.dct(s.v,axis=2,**k));W=h(F.dst(s.w,axis=2,**k));W=np.concatenate([np.zeros_like(W[:,:,:1]),W[:,:,:-1]],2)
        Q=h(F.dct(s.div,axis=2,**k));d=1j*s.kx*U+1j*s.ky*V+s.kc*W-Q;K=s.kx**2+s.ky**2+s.kc**2;K[0,0,0]=1;P=-d/K
        U-=1j*s.kx*P;V-=1j*s.ky*P;W+=s.kc*P;W=np.concatenate([W[:,:,1:],np.zeros_like(W[:,:,:1])],2)
        s.u=np.ascontiguousarray(F.idct(g(U),axis=2,**k)).astype(f4);s.v=np.ascontiguousarray(F.idct(g(V),axis=2,**k)).astype(f4);s.w=np.ascontiguousarray(F.idst(g(W),axis=2,**k)).astype(f4)
    def adv(s,q,sharp=True):
        samp(q,s.X,s.Y,s.Z,s.a)
        if not sharp:return s.a.copy()
        samp(s.a,s.X2,s.Y2,s.Z2,s.b);mac(q,s.a,s.b,s.X,s.Y,s.Z,s.c);return s.c.copy()
    def step(s,dt=1.):
        s.w+=dt*s.K*(s.buoy*s.T-s.wt*s.D)
        if s.turb:
            m=s.K*s.turb*np.minimum(1,s.T+s.D);j=int(s.t*3)
            for q,a,b in((s.u,0,3),(s.v,1,4),(s.w,2,5)):q+=m*(np.roll(s.N[a],-j,2)+.6*np.roll(s.N[b],-2*j,2))
        conf(s.u,s.v,s.w,s.eps*s.K,s.cap);s.project();s.div[:]=0
        q=(s.u,s.v,s.w) if s.ex is None else tuple(a+b.astype(f4) for a,b in zip((s.u,s.v,s.w),s.ex))
        back(*q,dt,s.X,s.Y,s.Z)
        if not hasattr(s,'X2'):s.X2,s.Y2,s.Z2=[np.zeros(s.n,f4) for _ in range(3)]
        back(*q,-dt,s.X2,s.Y2,s.Z2)
        s.T,s.D,s.S=s.adv(s.T),s.adv(s.D),s.adv(s.S);s.u,s.v,s.w=s.adv(s.u),s.adv(s.v),s.adv(s.w)
        c=np.minimum(s.T,s.cool*dt*(.35+s.T));s.T-=c;s.D+=c*s.soot;s.D*=(1-s.fade*dt)
        k=1-s.drag*dt
        for q in(s.u,s.v,s.w):q*=k*s.edge
        M=s.edge if s.mask is None else s.edge*s.mask
        s.T*=M;s.D*=M;s.S*=M;s.t+=dt
@njit(parallel=True,fastmath=True,cache=True)
def march(T,D,S,L,W,H,sy,x0,z0,px,kd,ke,out,gain):
    """앞(아래쪽)부터 뒤로 쌓음. sy=바닥 눌림. out: 빛 rgb + 가림 + (열 평균)"""
    nx,ny,nz=T.shape
    for iy in prange(H):
        for ix in range(W):
            x=x0+ix*px;v=z0+(H-1-iy)*px;tr=1.;r0=0.;g0=0.;b0=0.;hh=0.
            if x<0 or x>nx-1.01:continue
            a0=int(x);fx=x-a0
            for q in range(ny-1):
                # q=0 이 앞. 깊이 y가 뒤로 갈수록 화면에서 위로
                z=v-(q-ny*.5)*sy
                if z<0:continue
                if z>nz-1.01:continue
                c0=int(z);fz=z-c0
                t=(T[a0,q,c0]*(1-fx)+T[a0+1,q,c0]*fx)*(1-fz)+(T[a0,q,c0+1]*(1-fx)+T[a0+1,q,c0+1]*fx)*fz
                d=(D[a0,q,c0]*(1-fx)+D[a0+1,q,c0]*fx)*(1-fz)+(D[a0,q,c0+1]*(1-fx)+D[a0+1,q,c0+1]*fx)*fz
                if t<.004 and d<.004:continue
                l=(L[a0,q,c0]*(1-fx)+L[a0+1,q,c0]*fx)*(1-fz)+(L[a0,q,c0+1]*(1-fx)+L[a0+1,q,c0+1]*fx)*fz
                s=(S[a0,q,c0]*(1-fx)+S[a0+1,q,c0]*fx)*(1-fz)+(S[a0,q,c0+1]*(1-fx)+S[a0+1,q,c0+1]*fx)*fz
                da=1-np.exp(-kd*d);e=ke*t*t
                r0+=tr*(e+0.);g0+=tr*da*l;b0+=tr*da*s;hh+=tr*ke*t
                tr*=(1-da)*np.exp(-e*.35)
                if tr<.01:break
            out[iy,ix,0]=r0*gain;out[iy,ix,1]=g0;out[iy,ix,2]=b0;out[iy,ix,3]=1-tr;out[iy,ix,4]=hh*gain
def ramp(x,stops):
    xs=np.array([a for a,_ in stops]);c=np.array([[int(h[i:i+2],16)/255 for i in(1,3,5)] for _,h in stops]);return np.stack([np.interp(x,xs,c[:,i]) for i in range(3)],-1)
FIRE=[(0,'#000000'),(.14,'#1d0204'),(.34,'#620607'),(.55,'#ad160a'),(.74,'#e2440f'),(.9,'#ff8c2c'),(1,'#ffd28a')]
def frame(s,W,H,sy=.45,px=1.,x0=None,z0=-10.,kd=.35,ke=.5,gain=1.,pal=FIRE,smoke='#17131a',lit='#6b5a5c',glow=.9,tint=None,sh=.06,bright=1.,er=0.,rise=2.4,ax=2,con=1.,foam=None):
    """한 장: 연기는 위에서 받는 빛 + 둘레 불빛으로 밝아지고, 불은 색 띠로"""
    W=int(W*s.K);H=int(H*s.K);z0*=s.K;kd/=s.K;ke/=s.K;sh/=s.K;nx,ny,nz=s.n;from scipy.ndimage import gaussian_filter
    D=gaussian_filter(s.D,.55);TT=gaussian_filter(s.T,.45)
    if er:
        # 불길 찢기: 흐름을 따라 길쭉한 잡음으로 군데군데 식혀 혀처럼 갈라지게
        if not hasattr(s,'en'):
            q=[6*s.K]*3;q[ax]=15*s.K;h=[3*s.K]*3;h[ax]=7*s.K;s.en=noise(s.n,q,s.r)+.6*noise(s.n,h,s.r)
        e=np.roll(s.en,int(s.t*rise*s.K),ax);e=np.clip(1.02+er*e,.12,1.45);TT=(TT*e).astype(f4);D=(D*np.clip(1+.55*er*e-.55*er,.3,1.6)).astype(f4)
    up=np.cumsum(D[:,:,::-1],2)[:,:,::-1];G=gaussian_filter(s.T[::2,::2,::2],5*s.K);G=np.repeat(np.repeat(np.repeat(G,2,0),2,1),2,2)[:nx,:ny,:nz].astype(f4)
    L=np.ascontiguousarray(np.exp(-sh*up)).astype(f4);o=np.zeros((H,W,5),f4);x0=(nx-W*px)/2 if x0 is None else x0
    march(TT,D,G if tint is None else s.S,L,W,H,sy,x0,z0,px,kd,ke,o,gain)
    e=1-np.exp(-o[...,0]*bright);col=ramp(e,pal);A=o[...,3];hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
    l=o[...,1:2];g=o[...,2:3]
    if con!=1:l=A[...,None]*np.clip(l/np.maximum(A[...,None],1e-3),0,1)**con
    rgb=hx(smoke)*A[...,None]+(hx(lit)-hx(smoke))*l
    if foam:rgb=rgb+hx(foam)*np.clip(l-.42*A[...,None],0,1)*1.3
    if tint is None:rgb=rgb+ramp(np.clip(g[...,0]*glow*3,0,1)*.62,pal)*1.0
    else:rgb=rgb+hx(tint)*g*glow
    rgb=rgb+col*(1-.0);a=np.maximum(A,np.clip(rgb.max(-1),0,1));rgb=np.clip(rgb/np.maximum(a,1e-3)[...,None],0,1)
    return np.concatenate([rgb,np.clip(a,0,1)[...,None]],-1)
def sheet(fr,path,cols=8,q=82):
    H,W=fr[0].shape[:2];n=len(fr);R=(n+cols-1)//cols;o=np.zeros((R*H,cols*W,4),np.uint8)
    for i,f in enumerate(fr):
        m=np.ones((H,W));b=8;r=np.linspace(0,1,b);m[:b]*=r[:,None];m[-b:]*=r[::-1,None];m[:,:b]*=r;m[:,-b:]*=r[::-1]
        f=f.copy();f[...,3]*=m;f[...,3][f[...,3]<.012]=0;o[i//cols*H:(i//cols+1)*H,i%cols*W:(i%cols+1)*W]=(f*255+.5).astype(np.uint8)
    im=Image.fromarray(o);im.save(path,quality=q,method=5,alpha_quality=80);return im
