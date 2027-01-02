"""python sims.py 이름 [out폴더] : 시트와 미리보기(/tmp/s_이름.jpg)"""
import sys,time,numpy as np
from fluid import *
def prev(fr,path,n=12,bg=(30,27,34)):
    H,W=fr[0].shape[:2];ix=np.linspace(0,len(fr)-1,n).astype(int);o=np.zeros((2*H,(n//2)*W,3))
    for j,i in enumerate(ix):f=fr[i];o[j//(n//2)*H:(j//(n//2)+1)*H,j%(n//2)*W:(j%(n//2)+1)*W]=f[...,:3]*f[...,3:]+np.array(bg)/255*(1-f[...,3:])
    im=Image.fromarray((o*255).astype(np.uint8));k=min(1,2000/im.width);im.resize((int(im.width*k),int(im.height*k))).save(path,quality=88)
ALL={}
def sim(f):ALL[f.__name__]=f;return f
K=1.
def ns(s,c):return noise((s.n[0],s.n[1],1),c*s.K,s.r)
def puff(s,x,y,z,r,sz=1.):return np.exp(-(((s.gx-x)**2+(s.gy-y)**2+((s.gz-z)/sz)**2)/r**2)).astype(f4)
def push(s,m,x,y,z,p,pz=None):
    """m 안에서 바깥으로 미는 힘(음수면 빨아들임)"""
    dx,dy,dz=s.gx-x,s.gy-y,s.gz-z;L=np.sqrt(dx*dx+dy*dy+dz*dz)+1;q=s.K*p*m/L;s.u+=q*dx;s.v+=q*dy;s.w+=q*dz*(1 if pz is None else pz)
def swirl(s,m,x,y,p):
    dx,dy=s.gx-x,s.gy-y;L=np.hypot(dx,dy)+2;s.u-=s.K*p*m*dy/L;s.v+=s.K*p*m*dx/L
from scipy.ndimage import map_coordinates
def flow(s,t,sw,sp,nr,na,seed,rr,an,zk=.05):
    """한가운데로 감겨 드는 결. 안으로 갈수록 가늘고 빨라짐. 번지지 않고 계속 새로 흘러듦"""
    if not hasattr(s,'fl'):s.fl={}
    if seed not in s.fl:
        r=np.random.default_rng(seed);a=np.zeros((256,256))
        fx=np.fft.fftfreq(256)[:,None]*256;fy=np.fft.fftfreq(256)[None]*256
        for k,(u,v,w) in enumerate(((nr,na,1),(nr*2.2,na*2.1,.6),(nr*4.5,na*4.3,.35))):
            q=np.fft.ifft2(np.fft.fft2(r.standard_normal((256,256)))*np.exp(-(fx/u)**2-(fy/v)**2)).real;a+=w*q/q.std()
        s.fl[seed]=(a/a.std()).astype(f4)
    L=np.log(rr+4);return map_coordinates(s.fl[seed],[(L*64+t*sp*64+s.gz*zk*6)%256,((an/(2*np.pi)+sw*L)*256+s.gz*zk*9)%256],order=1,mode='wrap').astype(f4)
@sim
def hell():
    """헬파이어: 바닥이 타다가 세 번 솟구침. 가운데 기둥, 둘레까지 번짐, 검은 연기 지붕"""
    s=Sim(160,104,208,3,K);s.buoy=.5;s.wt=.02;s.cool=.026;s.soot=.8;s.fade=.02;s.eps=.6;s.turb=.55;fr=[];n3=noise(s.n,6*s.K,s.r)
    rr=np.hypot(s.gx,s.gy*1.05);n1=ns(s,9);n2=ns(s,5);s.soft(78,50)
    for i in range(104):
        t=i/36;low=s.gz<5
        R=14+62*min(1,t/.5);a=np.clip(1-np.abs(n1+.45*np.roll(n2,i//3,0))*2.6,0,1)*np.exp(-(rr/R)**6)*(s.gz<3)*(.5 if t<1.9 else max(0,.5-(t-1.9)*1.2));s.T=np.maximum(s.T,a.astype(f4))
        for(t0,T,r,p,ring) in((.3,.34,15,6.5,0),(.78,.36,20,8.5,36),(1.28,.6,26,11,58)):
            u=(t-t0)/T
            if 0<=u<1:
                k=np.sin(np.pi*min(1,u*.9+.12));m=np.exp(-(rr/r)**2)*(s.gz<9)*(1+.5*n2)
                if ring:m=np.maximum(m,.9*np.exp(-((rr-ring*(.35+.7*u))/10)**2)*np.clip(.6+n1*1.6,0,1.4)*(s.gz<8))
                m=(m*k).astype(f4);m=m*np.clip(.55+1.5*np.roll(n3,(i*3,i*5),(0,1)),0,1.7).astype(f4);s.T=np.maximum(s.T,np.minimum(1.6,m*2));s.w+=s.K*m*p*.45;s.div+=m*.08
        s.step(1.)
        if t>1.95:s.D*=.955
        if i%2==0 and i>=2:fr.append(frame(s,160,224,z0=-26,kd=.17,ke=.15,bright=.95,smoke='#080506',lit='#34211f',glow=.6,sh=.06,er=.75))
    return fr
@sim
def boom():
    """아마겟돈 충돌: 한 덩어리 폭발 + 바닥을 쓸고 나가는 불먼지"""
    s=Sim(176,112,176,5,K);s.buoy=.3;s.wt=.03;s.cool=.03;s.soot=1.;s.fade=.013;s.eps=.6;s.turb=.42;fr=[];n1=ns(s,6);rr=np.hypot(s.gx,s.gy);s.soft(86,54,.45)
    for i in range(84):
        if i<5:m=puff(s,0,0,6,15+i*2,.8)*(1+.55*n1);s.T=np.maximum(s.T,np.minimum(1.9,m*2.3));s.div+=m*.5;push(s,m,0,0,0,7,.9)
        if 1<=i<9:m=(np.exp(-((rr-16-i*6)/9)**2)*(s.gz<7)*np.clip(.8+n1,0,2)).astype(f4);push(s,m,0,0,0,4.2,.2);s.D+=m*.35;s.T=np.maximum(s.T,m*.8)
        s.step(1.)
        if i%2==0:fr.append(frame(s,176,184,z0=-30,kd=.16,ke=.2,bright=1.,smoke='#0c0809',lit='#4f3936',glow=.65,sh=.055,er=.6))
    return fr
@sim
def meteor():
    """떨어지는 운석: 아래로 떨어지는 바위를 기준으로 바람이 위로 흐름. 되풀이됨"""
    s=Sim(112,88,184,7,K);s.buoy=.25;s.wt=0;s.cool=.05;s.soot=.6;s.fade=.03;s.eps=.6;s.turb=.35;fr=[]
    d=np.sqrt(s.gx**2+s.gy**2+(s.gz-34)**2);nz=noise(s.n,7*s.K,s.r);R=17+3*nz;rock=np.clip((R-d)/1.5,0,1).astype(f4);front=np.clip(.16+(s.gy+12)/22,.16,1);s.soft(50,40,.5);cr=np.clip(1-np.abs(noise(s.n,6*s.K,s.r))*7,0,1)*np.clip(1-np.abs(d-R+1.5)/2,0,1)
    for i in range(96):
        sh=np.exp(-((d-R-1.5)/2.4)**2)*np.clip(.75-(s.gz-34)/22,0,1)*(1+.5*np.roll(nz,i*3,0));s.T=np.maximum(s.T,(1.5*sh*front).astype(f4))
        s.w+=s.K*.35*np.exp(-((d-R)/9)**2);s.w=s.w*(1-rock)+s.K*0*rock;s.w+=(s.K*3.0-s.w)*.05*(1-rock);s.u*=1-rock;s.v*=1-rock
        s.step(1.);s.T*=1-rock;s.D*=1-rock
        if i>=48 and i%2==0:
            T,D=s.T,s.D;s.T=T+(cr*.8).astype(f4);s.D=D+rock*6;fr.append(frame(s,112,176,sy=.25,z0=-4,kd=.16,ke=.18,bright=1.,smoke='#0a0607',lit='#42302c',glow=.45,sh=.01,er=.55,rise=3.4));s.T,s.D=T,D
    return fr
@sim
def cloud():
    """아마겟돈 먹구름: 양옆에서 밀려와 화면 위를 덮고, 가운데로 말려 내려옴"""
    s=Sim(208,88,96,9,K);s.buoy=0;s.wt=.012;s.cool=0;s.fade=.003;s.eps=.4;s.turb=.05;fr=[];n=noise(s.n,17*s.K,s.r);n2=noise(s.n,8*s.K,s.r);s.soft(100,42,.3,.05)
    for i in range(96):
        g=min(1,i/34);e=100-92*g;b=np.exp(-((s.gz-52-7*n)/12)**2)*np.exp(-(s.gy/24)**2)
        if i<34:m=(b*np.exp(-((np.abs(s.gx)-e)/13)**2)*np.clip(n+.7*n2+.55,0,1.6)).astype(f4);s.D=np.maximum(s.D,m*1.5)
        s.u-=(s.K*.055*np.sign(s.gx)*b*(1-g*.7)).astype(f4);swirl(s,b.astype(f4),0,0,.035);s.step(1.)
        if i>62:s.D*=.97
        if i%3==0:fr.append(frame(s,208,96,sy=.35,z0=-4,kd=.16,ke=.2,smoke='#05060c',lit='#4a5470',glow=0,sh=.085))
    return fr
JET=[(0,'#000000'),(.12,'#250308'),(.3,'#7c1008'),(.5,'#d93a0a'),(.7,'#ff8420'),(.88,'#ffc75a'),(1,'#fff0c0')]
@sim
def beam():
    """몰튼 레이 줄기: 왼쪽에서 오른쪽으로 밀려가는 쇳물. 되풀이됨"""
    s=Sim(224,64,64,11,K);s.buoy=0;s.wt=0;s.cool=.03;s.soot=1.2;s.fade=.02;s.eps=.6;s.turb=.35;fr=[];c=32;r=np.hypot(s.gy,s.gz-c);X=s.gx+112;s.mask=np.clip(1.25-r/26,.5,1).astype(f4)
    nn=noise(s.n,6*s.K,s.r)
    for i in range(100):
        m=(np.exp(-(r/7.5)**2)*(X<12)*(1+.7*np.roll(nn,i*5,2))).astype(f4);s.T=np.maximum(s.T,np.minimum(1.6,1.5*m))
        core=np.exp(-(r/8)**2).astype(f4);s.u+=(s.K*7.5-s.u)*.3*core;s.T=np.maximum(s.T,core*.8*np.clip(1+1.5*np.roll(nn,int(i*7*s.K),0),0,1.7)*(X<216));s.step(1.)
        if i>=52 and i%2==0:fr.append(frame(s,224,64,sy=0,z0=0,kd=.22,ke=.24,bright=1.05,er=.8,rise=6.5,ax=0,pal=JET,smoke='#10070a',lit='#4a2a26',glow=.9,sh=.02))
    return fr
@sim
def melt():
    """몰튼 레이 자국: 바닥이 녹아 부글거리다 터짐"""
    s=Sim(96,72,112,13,K);s.buoy=.3;s.wt=.03;s.cool=.036;s.soot=.6;s.fade=.035;s.eps=.6;s.turb=.6;fr=[];rr=np.hypot(s.gx,s.gy*1.2);n1=ns(s,5);s.soft(46,34,.35)
    for i in range(72):
        g=min(1,i/10);a=(np.clip(n1*1.6+.55,0,1.3)*np.exp(-(rr/(9+13*g))**4)*(s.gz<4)*max(0,1-max(0,i-36)/26)).astype(f4);s.T=np.maximum(s.T,a*.95)
        if 24<=i<29:m=puff(s,0,0,4,10)*(1+.6*n1);s.T=np.maximum(s.T,np.minimum(1.7,m*2));s.div+=m*.35;push(s,m,0,0,-4,5)
        s.step(1.)
        if i%2==0:fr.append(frame(s,96,112,z0=-16,kd=.16,ke=.16,bright=1.,smoke='#0c0708',lit='#3f2d2a',glow=.6,sh=.06,er=.75))
    return fr
@sim
def geyser():
    """보일링 시: 물방울 수만 개가 여러 갈래로 솟구쳐 무너지고, 바닥을 훑고 번짐. 김은 연기 계산을 겹침"""
    from scipy.ndimage import gaussian_filter as gf
    s=Sim(128,88,144,17,K);s.buoy=0;s.wt=0;s.cool=0;s.soot=0;s.fade=.03;s.eps=.5;s.turb=.3;s.soft(62,42,.45);n3=noise(s.n,5*s.K,s.r);R=np.random.default_rng(4);W,H=int(128*K),int(144*K);gz=26*K;G=.34;st=[]
    J=44;ja=R.uniform(0,2*np.pi,J);jt=np.abs(R.normal(0,.27,J));jv=R.uniform(4.8,8.6,J)*(1-.35*jt);t0=R.uniform(0,9,J);jr=R.uniform(0,15,J);jv[:16]*=R.uniform(.45,.75,16);N=int(950*K*K)
    X=[]
    for a,th,v,b,r0 in zip(ja,jt,jv,t0,jr):
        q=R.normal(0,1,(N,3));u=R.uniform(0,1,N);sp=v*(.42+.58*u**.55)*(1+.05*q[:,0]);tt=th+.10*q[:,1]*(1.5-u);aa=a+.3*q[:,2];b0=b+5.5*(1-u)*R.uniform(.2,1,N)
        X.append(np.stack([r0*np.cos(a)+R.normal(0,1,N)*(1.4+4.2*(1-u)),r0*np.sin(a)+R.normal(0,1,N)*(1.4+4.2*(1-u)),np.zeros(N),sp*np.sin(tt)*np.cos(aa),sp*np.sin(tt)*np.sin(aa),sp*np.cos(tt),b0,R.uniform(0,1,N)],1))
    P=np.concatenate(X);x,y,z,vx,vy,vz,b0,w=P.T;land=np.zeros(len(x));fr=[];
    def splat(mask,wt):
        o=np.zeros((H+8,W+8))
        for k in range(4):
            f=k/4;px=(x-vx*f*mask_v)*K+W/2+4;py=H-gz-((z-vz*f*(land==0)).clip(0)+(y-vy*f*mask_v)*.45)*K+4
            m=mask&(px>1)&(px<W+6)&(py>1)&(py<H+6);ix=px[m].astype(int);iy=py[m].astype(int);fx=px[m]-ix;fy=py[m]-iy;q=wt[m]/4
            for dx,dy,c in((0,0,(1-fx)*(1-fy)),(1,0,fx*(1-fy)),(0,1,(1-fx)*fy),(1,1,fx*fy)):o+=np.bincount((iy+dy)*(W+8)+ix+dx,q*c,(H+8)*(W+8)).reshape(H+8,W+8)
        return o[4:-4,4:-4]
    mask_v=1
    for i in range(72):
        on=i>=b0;fly=on&(land==0);vz[fly]-=G;vx[fly]*=.992;vy[fly]*=.992;x[on]+=vx[on];y[on]+=vy[on];z[fly]+=vz[fly]
        hit=fly&(z<=0)&(vz<0);land[hit]=i+.001;z[hit]=0;sl=R.uniform(.05,1.7,hit.sum());an=np.arctan2(y[hit],x[hit])+R.normal(0,1.5,hit.sum());vx[hit]=vx[hit]*.25+np.cos(an)*sl*1.15;vy[hit]=vy[hit]*.25+np.sin(an)*sl*1.15
        g=land>0;vx[g]*=.9;vy[g]*=.9
        if 6<i<34:m=puff(s,0,0,16+i*1.1,15,1.4)*.15*np.clip(.3+1.9*np.roll(n3,i*3,2),0,2);s.D+=m;s.w+=s.K*.28*m
        s.step(1.)
        if i%2==0:
            life=np.where(land>0,np.clip(1-(i-land)/(16+26*w),0,1),1.);al=on&(life>0)
            A=splat(al&(land==0),np.ones(len(x)))/K**0;B=splat(al&(land>0),life)
            A=gf(A,.8*K**.5);B=gf(B,(1.1*K,1.6*K));r=(A*.2+B*.26)*np.clip(1+.55*gf(np.random.default_rng(i//6).normal(0,1,A.shape),2*K)*5,.35,1.7);big=gf(r,2.2*K);lit=np.clip(.34+.9*(r-big)/(big+.4)+(np.roll(big,-2,0)-np.roll(big,2,0))*.9/(big+.25)+(np.roll(r,-1,0)-np.roll(r,1,0))*.5/(r+.3),0,1.2)
            a=1-np.exp(-r*1.15);hx=lambda h:np.array([int(h[k:k+2],16)/255 for k in(1,3,5)]);d=np.clip(r/3.2,0,1)[...,None];c=hx('#03202a')*(1-d)+hx('#0e4450')*d
            c=c+(hx('#67aeb8')-c)*np.clip(lit[...,None]-.45,0,1)*.7;A1=gf(A,2.2*K);fo=(np.clip((gf(A,.5)-A1)/(A1+.5)*1.5,0,1)*np.clip(A*1.5,0,1)*(.35+.65*np.clip(np.linspace(1.5,0,H)[:,None],0,1)))[...,None];c=np.clip(c+hx('#dcefeb')*np.clip(fo*1.7,0,.85),0,1);water=np.concatenate([c,a[...,None]],-1)
            st=frame(s,128,144,z0=-26,kd=.06,ke=0,smoke='#3c5257',lit='#c3dadb',glow=0,sh=.05,er=.9,rise=1.2);a1=st[...,3:]*.62;a2=water[...,3:];O=a2+a1*(1-a2);c=(c*a2+st[...,:3]*a1*(1-a2))/np.maximum(O,1e-3);fr.append(np.concatenate([c,np.clip(O,0,1)],-1).astype(f4))
    return fr
SOUL=[(0,'#000000'),(.16,'#140c26'),(.42,'#4b3c86'),(.7,'#9d90dd'),(.9,'#d6cff5'),(1,'#f4f1ff')]
@sim
def maw():
    """소울 이터: 검은 안개가 감기며 빨아들이고, 안쪽이 창백하게 타올라 토해 냄"""
    s=Sim(176,128,120,19,K);s.cool=.009;s.buoy=0;s.wt=0;s.soot=.5;s.fade=.012;s.eps=.45;s.turb=.16;fr=[];n=noise(s.n,9*s.K,s.r);ns4=noise(s.n,5*s.K,s.r);c=54;s.soft(86,62,.35)
    rr=np.hypot(s.gx,s.gy)+.5;d=np.sqrt(rr**2+((s.gz-c)*1.5)**2)
    for i in range(92):
        t=i/36
        if t<1.45:
            g=min(1,t/.4);f=1+1.1*max(0,t-.5);q=np.clip(1-rr/92,0,1)**.5;v=2.1*g*f*s.K;h=np.exp(-((s.gz-c)/34)**2)
            s.ex=(-v*q*s.gx/rr-v*2.1*q*s.gy/rr*(14/(rr*.3+8)),-v*q*s.gy/rr+v*2.1*q*s.gx/rr*(14/(rr*.3+8)),-.045*g*s.K*(s.gz-c))
            an=np.arctan2(s.gy*1.3,s.gx);r2=np.hypot(s.gx,s.gy*1.3)+.5;zz=(s.gz-c+10*np.exp(-r2/20)-3*np.sin(an*2+t*2))/(4+r2*.06);disk=np.exp(-zz**2)*np.clip((88-r2)/30,0,1)*np.clip(r2/88/ (1.02-g),0,1)**3
            k1=flow(s,t,.3,1.5,3,7,5,r2,an,.01);k2=flow(s,t,.3,1.9,3.5,16,6,r2,an,.01)
            s.D=(disk*np.clip(.35+.8*k1,0,2.2)*1.9*np.clip(r2/12,0,1)).astype(f4)
            s.T=(disk*np.clip(k2*.8-.25,0,1.5)*(.8+.8*np.exp(-(r2-20)**2/700))*np.clip(r2/14,0,1)*g).astype(f4)
            s.T+=puff(s,0,0,c,3+8*max(0,t-.5))*min(1,max(0,t-.5)/.5)*(1.15+.45*n)
        elif t<1.6:
            s.ex=None;s.u*=.7;s.v*=.7;s.w*=.7;m=puff(s,0,0,c,15)*(1+.6*n);s.T=np.maximum(s.T,np.minimum(1.9,2.2*m));s.div+=m*.55;push(s,m,0,0,c,7.5,.6)
        s.step(1.)
        if i%2==0:fr.append(frame(s,176,136,sy=.45,z0=-14,kd=.19,ke=.13,bright=.85,pal=SOUL,smoke='#040208',lit='#2e2748',glow=.6,sh=.05,er=.6,rise=1.))
    return fr
@sim
def wisp():
    """뜯겨 나온 넋 줄기: 왼쪽(몸)에서 오른쪽(입)으로 가늘어지며 흐름. 되풀이됨"""
    s=Sim(160,40,48,23,K);s.buoy=0;s.wt=0;s.cool=.012;s.soot=.2;s.fade=.03;s.eps=.65;s.turb=.4;fr=[];c=24;r=np.hypot(s.gy,s.gz-c);X=s.gx+80;nn=noise(s.n,7*s.K,s.r)
    for i in range(108):
        w=9*(1-X/190);m=(np.exp(-(r/np.maximum(2,w))**2)).astype(f4);s.u+=(s.K*(2.6+X/50)-s.u)*.16*m;s.v-=s.K*.03*s.gy*(X>50)*.2;s.w-=s.K*.03*(s.gz-c)*(X>50)*.2
        s.T=np.maximum(s.T,(m*np.exp(-((X-10)/8)**2)*np.clip(.9+1.6*np.roll(nn,int(i*4*s.K),2),0,1.6)).astype(f4)*1.1);s.step(1.)
        if i>=60 and i%2==0:fr.append(frame(s,160,48,sy=0,z0=0,kd=.16,ke=.2,bright=1.1,er=.7,rise=3,ax=0,pal=SOUL,smoke='#150f28',lit='#6f66a0',glow=.6,sh=.02))
    return fr
CORE=[(0,'#000000'),(.15,'#2a1a08'),(.4,'#8a6425'),(.65,'#d9b25a'),(.88,'#f5dfa0'),(1,'#fff8df')]
@sim
def neutron():
    """뉴트론 코어: 바닥 먼지와 파편이 한 점으로 눌리고, 멈췄다가, 납작한 열폭풍"""
    s=Sim(208,136,112,29,K);s.buoy=.05;s.wt=.05;s.cool=.026;s.soot=.6;s.fade=.016;s.eps=.42;s.turb=.13;fr=[];n1=ns(s,8);n=noise(s.n,8*s.K,s.r);n5=noise(s.n,4.5*s.K,s.r);c=17;s.soft(102,66,.4);rr=np.hypot(s.gx,s.gy)+.5;d=np.sqrt(rr**2+(s.gz-c)**2)
    for i in range(94):
        t=i/36
        if t<1.2:
            g=min(1,t/.35);v=2.6*g*(1+.7*t)*s.K;q=np.clip(1-rr/108,0,1)**.4;s.ex=(-v*q*s.gx/rr+.55*v*q*-s.gy/rr,-v*q*s.gy/rr+.3*v*q*s.gx/rr,-.05*s.K*g*(s.gz-c)*np.clip(1-rr/60,0,1))
            an=np.arctan2(s.gy*1.3,s.gx);r2=np.hypot(s.gx,s.gy*1.3)+.5;out=102-70*max(0,t-.75)/.45;disk=np.exp(-((s.gz-3-c*np.exp(-r2/22))/(5+r2*.10))**2)*np.clip((out-r2)/26,0,1)*np.clip(r2/102/(1.02-g),0,1)**3
            k1=flow(s,t,.06,2.2+t,5,12,7,r2,an);k2=flow(s,t,.06,3.+t,9,26,8,r2,an)
            s.D=(disk*np.clip(.3+.8*k1,0,2.)*1.15).astype(f4);s.T=(disk*np.clip(k2*.9-.25,0,1.6)*(.45+.6*np.exp(-r2/38))*g).astype(f4)
            e=puff(s,0,0,c,7.5-2.6*t)*min(1,t/.5);s.T=np.maximum(s.T,e*(1.1+.9*t)*(1+.3*n))
        elif t<1.32:s.ex=None;s.u*=.2;s.v*=.2;s.w*=.2;s.D*=.9;s.T=np.maximum(s.T,puff(s,0,0,c,3.4)*2.4)
        elif t<1.46:m=puff(s,0,0,8,17,.6)*(1+.5*n1);s.T=np.maximum(s.T,np.minimum(1.9,2.2*m));s.div+=m*.42;push(s,m,0,0,4,8.5,.45)
        if 1.35<t<1.66:m=(np.exp(-((rr-14-(t-1.35)*200)/10)**2)*(s.gz<7)*np.clip(.8+n1,0,2)).astype(f4);push(s,m,0,0,4,3.4,.1);s.T=np.maximum(s.T,m*.8);s.D+=m*.12
        s.step(1.)
        if i%2==0:fr.append(frame(s,208,128,z0=-34,kd=.16,ke=.18,bright=1.,pal=CORE,smoke='#0b0806',lit='#43382a',glow=.6,sh=.06,er=.6,rise=1.))
    return fr
if __name__=='__main__':
    FK={'hell':1.5,'boom':1.4,'meteor':1.25,'cloud':1.25,'beam':1.25,'melt':1.2,'geyser':1.3,'maw':1.35,'wisp':1.1,'neutron':1.35};arg=float(sys.argv[2]) if len(sys.argv)>2 else 0
    for n in sys.argv[1].split(','):
        K=arg or FK[n];t=time.time();fr=ALL[n]();np.save('/tmp/s_'+n+'.npy',np.array(fr,np.float16));prev(fr,f'/tmp/s_{n}.jpg');import os;os.makedirs('/home/claude/aiu-blackout/docs/test/fx/s27',exist_ok=True)
        if not arg:sheet(fr,f'/home/claude/aiu-blackout/docs/test/fx/s27/{n}.webp')
        print(n,len(fr),fr[0].shape,round(time.time()-t),'초')
