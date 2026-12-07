# 2D 연기/불 유체 시뮬(안정 유체): 아래 불씨에서 열이 올라가며 소용돌이 → 실제 불꽃처럼 갈라지고 흩어지는 모양을 구워 장면 묶음으로
import numpy as np
from scipy.ndimage import map_coordinates,gaussian_filter
rng=np.random.default_rng(3)
W,H=80,160
u=np.zeros((H,W));v=np.zeros((H,W));T=np.zeros((H,W));D=np.zeros((H,W))
yy,xx=np.mgrid[0:H,0:W].astype(float)
def adv(f,u,v,dt):
    return map_coordinates(f,[yy-v*dt,xx-u*dt],order=1,mode='constant',cval=0)
def project(u,v,it=30):
    div=(np.roll(u,-1,1)-np.roll(u,1,1)+np.roll(v,-1,0)-np.roll(v,1,0))*.5
    p=np.zeros_like(u)
    for _ in range(it):
        p=(np.roll(p,1,0)+np.roll(p,-1,0)+np.roll(p,1,1)+np.roll(p,-1,1)-div)/4
        p[0,:]=p[1,:];p[-1,:]=p[-2,:];p[:,0]=p[:,1];p[:,-1]=p[:,-2]
    u=u-(np.roll(p,-1,1)-np.roll(p,1,1))*.5;v=v-(np.roll(p,-1,0)-np.roll(p,1,0))*.5
    return u,v
def vort(u,v,eps):
    w=(np.roll(v,-1,1)-np.roll(v,1,1)-np.roll(u,-1,0)+np.roll(u,1,0))*.5
    aw=np.abs(w);gx=(np.roll(aw,-1,1)-np.roll(aw,1,1))*.5;gy=(np.roll(aw,-1,0)-np.roll(aw,1,0))*.5
    l=np.sqrt(gx*gx+gy*gy)+1e-5;nx,ny=gx/l,gy/l
    return u+eps*(ny*w),v+eps*(-nx*w)
frames=[];dt=1.0
src_x=W/2
for step in range(620):
    # 바닥 불씨(아래쪽, y 큰 쪽이 바닥): 넓은 타원 + 흔들리는 잡음
    n=rng.random(W)
    n=gaussian_filter(n,2.0)
    prof=np.exp(-((np.arange(W)-src_x)/(W*.27))**2)
    hgt=(4+10*gaussian_filter(rng.random(W),3)*prof).astype(int)
    for x in range(W):
        for k in range(hgt[x]):
            row=H-6-k;w=np.exp(-(k/(hgt[x]+1))**2*2)
            T[row,x]+=prof[x]*(0.5+0.9*n[x])*0.42*w
            D[row,x]+=prof[x]*(0.4+n[x])*0.2*w
    v+= -0.09*T  # 부력(위로 = y 감소)
    u+= (rng.random((H,W))-.5)*0.08*(T>0.05)
    u,v=vort(u,v,0.35)
    u,v=project(u,v)
    u=adv(u,u,v,dt);v=adv(v,u,v,dt);T=adv(T,u,v,dt);D=adv(D,u,v,dt)
    u,v=project(u,v)
    T*=0.962;D*=0.985
    T=np.clip(T,0,3)
    if step>=380 and step%2==0:frames.append((T.copy(),D.copy()))
np.save('/tmp/firesim/frames.npy',np.array(frames))
print(len(frames),T.max(),D.max())
