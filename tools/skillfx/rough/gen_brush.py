"""붓 결 질감: 가는 가닥(섬유) 수십 개를 겹쳐 그려 마른 붓으로 그은 듯한 거친 띠를 만든다(1024로 그려 256으로 줄임).
rib*: 휘는 칼자국/피 리본, arm*: 소용돌이 팔, claw*: 할퀸 자국 3줄"""
import numpy as np,os,sys
from PIL import Image,ImageDraw,ImageFilter
S=1024;OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
def save(name,img):
    a=img.resize((256,256),Image.LANCZOS);rgba=Image.new('RGBA',(256,256),(255,255,255,0));rgba.putalpha(a);rgba.save(OUT+'/'+name+'.png')
def stroke(dr,pts,w0,w1,val,taper=(.12,.25)):
    # 가닥 하나: 점 목록을 따라 굵기가 변하는 다각형. 양끝은 바늘처럼
    n=len(pts);L=[];Rr=[]
    for i,(x,y) in enumerate(pts):
        u=i/(n-1);px,py=pts[max(0,i-1)];qx,qy=pts[min(n-1,i+1)];tx,ty=qx-px,qy-py;l=np.hypot(tx,ty)+1e-6;nx,ny=-ty/l,tx/l
        k=min(1,u/taper[0])**.7*min(1,(1-u)/taper[1])**1.1;w=(w0+(w1-w0)*u)*k
        L.append((x+nx*w,y+ny*w));Rr.append((x-nx*w,y-ny*w))
    dr.polygon(L+Rr[::-1],fill=int(val))
def band(name,seed,arcfn,width,nf=170,edge_side=-1):
    r=np.random.default_rng(seed)
    body=Image.new('L',(S,S),0);edge=Image.new('L',(S,S),0);hi=Image.new('L',(S,S),0)
    db,de,dh=ImageDraw.Draw(body),ImageDraw.Draw(edge),ImageDraw.Draw(hi)
    for f in range(nf):
        off=r.uniform(-1,1);ao=abs(off)
        u0=r.uniform(0,.3)*(.4+ao);u1=1-r.uniform(0,.35)*(.3+ao)
        wob=r.uniform(-.08,.08);fw=r.uniform(1.0,5.5)*(1.2-ao*.5)
        # 마른 붓: 가닥이 한두 번 끊김
        cuts=sorted(r.uniform(u0,u1,r.integers(0,3)))
        segs=[];a0=u0
        for c in cuts:
            if c-a0>.04:segs.append((a0,c-r.uniform(.01,.04)))
            a0=c
        segs.append((a0,u1))
        v=r.uniform(70,255)*(1-.35*ao)
        for (s0,s1) in segs:
            if s1-s0<.03:continue
            pts=[]
            for i in range(40):
                u=s0+(s1-s0)*i/39;x,y,nx,ny,wid=arcfn(u)
                o=off*wid*width+wob*wid*width*np.sin(u*9+f)
                pts.append((x+nx*o,y+ny*o))
            stroke(db,pts,fw,fw*r.uniform(.3,1.1),v,(.15,.3))
            if off*edge_side>.35:stroke(de,pts,fw,fw*.8,min(255,v+80),(.15,.3))
            if off*edge_side>.75:stroke(dh,pts,fw*.6,fw*.3,255,(.15,.3))
    # 가장자리에서 튀어나간 파편(바깥쪽으로 짧은 가시)
    for k in range(40):
        u=r.uniform(.15,.9);x,y,nx,ny,wid=arcfn(u);sd=1 if r.random()<.5 else -1
        L=r.uniform(.4,1.6)*wid;x0=x+nx*wid*width*sd*.85;y0=y+ny*wid*width*sd*.85
        tx,ty=-ny*(1 if r.random()<.5 else -1),nx
        ang=r.uniform(.15,.6);dx=nx*sd*np.cos(ang)+tx*np.sin(ang);dy=ny*sd*np.cos(ang)+ty*np.sin(ang)
        pts=[(x0+dx*L*i/9,y0+dy*L*i/9) for i in range(10)]
        stroke(db,pts,r.uniform(1.5,4),.5,r.uniform(90,220),(.05,.6))
    body=body.filter(ImageFilter.GaussianBlur(.8));edge=edge.filter(ImageFilter.GaussianBlur(1.2))
    save(name+'_b',body);save(name+'_e',edge);save(name+'_h',hi.filter(ImageFilter.GaussianBlur(.8)))
def arcf(R,span,curl,cy=.62):
    cx,cyy=S*.5,S*(.5+R*cy)
    def f(u):
        a=-np.pi/2+span*(u-.5);rr=R*S*(1-curl*u*u)
        x=cx+np.cos(a)*rr;y=cyy+np.sin(a)*rr;nx,ny=np.cos(a),np.sin(a)
        prof=(u/.3)**.6 if u<.3 else ((1-u)/.7)**1.1
        return x,y,nx,ny,S*.075*max(prof,.02)
    return f
for k,(R,sp,cu) in enumerate([(.42,2.0,0),(.38,1.8,.2),(.44,2.3,.06)]):
    band('rib%d'%k,100+k*7,arcf(R,sp,cu),1.0)
def spiral(turns,seed):
    def f(u):
        rr=S*(.05+.43*u);a=u*turns*2*np.pi;x=S/2+np.cos(a)*rr;y=S/2+np.sin(a)*rr
        tx=-np.sin(a)*rr*turns*2*np.pi+np.cos(a)*S*.43;ty=np.cos(a)*rr*turns*2*np.pi+np.sin(a)*S*.43;l=np.hypot(tx,ty);nx,ny=-ty/l,tx/l
        prof=np.sin(np.pi*min(1,u*1.05))**.6*(1-.3*u)
        return x,y,nx,ny,S*.085*max(prof,.02)
    return f
band('arm0',400,spiral(.55,400),1.0,nf=170);band('arm1',411,spiral(.8,411),1.0,nf=170)
# 할퀸 자국 3줄(참고: 붉은 할퀸 자국에 보랏빛 연기) — 살짝 휘어 나란히, 각 줄은 찢긴 붓 결
def claws(name,seed):
    r=np.random.default_rng(seed);body=Image.new('L',(S,S),0);db=ImageDraw.Draw(body);edge=Image.new('L',(S,S),0);de=ImageDraw.Draw(edge)
    for c in range(3):
        ox=(c-1)*S*.17;
        for f in range(26):
            off=r.uniform(-1,1);u0=r.uniform(0,.2);u1=1-r.uniform(0,.25);fw=r.uniform(.8,4)*2.2
            pts=[]
            for i in range(50):
                u=u0+(u1-u0)*i/49;x=S*.5+ox+S*.28*np.sin((u-.5)*1.1)+(u-.5)*S*.12;y=S*(.12+.76*u)
                w=S*.035*np.sin(np.pi*u)**.7;pts.append((x+off*w,y))
            v=r.uniform(130,255);stroke(db,pts,fw,fw*.6,v,(.2,.2))
            if off<-.3:stroke(de,pts,fw,fw*.6,255,(.2,.2))
    save(name+'_b',body.filter(ImageFilter.GaussianBlur(1.2)));save(name+'_e',edge.filter(ImageFilter.GaussianBlur(1.5)))
claws('claw0',800)
print('ok')
