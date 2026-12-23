"""제로 섹터 몬스터 12종: 부위 그림(src/N.jpg, ChatGPT)을 오려 관절 뼈대로 움직이고 프레임 시트로 굽는다.
 - 다리: 2관절 역기구학(IK). 발 목표점을 먼저 정하므로 디딘 발은 바닥에서 같은 속도로 뒤로 흐른다(미끄러짐 없음).
 - 망토, 꼬리, 갈기: 관절 하나가 아니라 길이 방향으로 휘어지는 부드러운 휨(bend).
 좌표는 모두 1024폭 부위 그림의 픽셀. 각도는 도(시계 방향 +)."""
import cv2,numpy as np,math,json,sys,pathlib
H=pathlib.Path(__file__).resolve().parent;NF=16;TAU=math.tau
def key(n):
    im=cv2.imread(str(H/f'src/{n}.jpg')).astype(np.float32);b,g,r=cv2.split(im);mx=np.maximum(r,b)
    a=1-np.clip((g-mx-14)/92,0,1);g=np.minimum(g,mx*1.0+2);a[684:]=0
    # 가장자리 초록 섞임 되돌리기(배경색 0,255,0을 뺀 원래 색)
    s=np.maximum(a,.18);b,r=b/s,r/s;g=np.minimum(g,np.maximum(r,b))
    rgb=np.clip(np.dstack([b,g,r]),0,255);return np.dstack([rgb*a[...,None],a*255]).astype(np.float32)
class Part:
    def __init__(s,sh,box,piv,end=None,scale=1,flip=False,bend=None):
        x0,y0,x1,y1=box;pad=6;x0=max(0,x0-pad);y0=max(0,y0-pad)
        A=sh[...,3];m=(A>40).astype(np.uint8);n,L,st,c=cv2.connectedComponentsWithStats(cv2.dilate(m,np.ones((5,5),np.uint8)))
        ok=np.zeros(n,bool)
        for i in range(1,n):ok[i]=x0<=c[i][0]<=x1 and y0<=c[i][1]<=y1 and st[i][4]>40
        im=(sh*ok[L][...,None])[y0:y1+pad,x0:x1+pad].copy();s.p=np.array(piv,float)-[x0,y0];s.e=np.array(end if end else piv,float)-[x0,y0];s.o=np.array([x0,y0],float)
        s.w=im.shape[1];s.flip=flip
        if flip:im=im[:,::-1].copy();s.p[0]=s.w-1-s.p[0];s.e[0]=s.w-1-s.e[0]
        s.im=im;s.k=scale;s.v=(s.e-s.p)*scale;s.L=float(np.hypot(*s.v));s.a0=math.degrees(math.atan2(s.v[1],s.v[0]))
    def loc(s,q):  # 부위 그림 좌표 → 관절 기준 좌표
        q=np.array(q,float)-s.o
        if s.flip:q[0]=s.w-1-q[0]
        return (q-s.p)*s.k
R=lambda a:np.array([[math.cos(math.radians(a)),-math.sin(math.radians(a))],[math.sin(math.radians(a)),math.cos(math.radians(a))]])
class Cv:
    S=1.0;W=1700;HH=1300;O=np.array([420.,400.])
    def __init__(s):s.c=np.zeros((s.HH,s.W,4),np.float32)
    def put(s,pt,at,ang=0,dark=1,bend=None,k=1):
        """bend=(최대각, 위상, 물결수): 끝으로 갈수록 크게 휘는 천과 꼬리"""
        im=pt.im
        if bend:
            A,ph,wv=bend;h,w=im.shape[:2];pd=70;im=cv2.copyMakeBorder(im,pd,pd,pd,pd,cv2.BORDER_CONSTANT);h,w=im.shape[:2];Y,X=np.mgrid[0:h,0:w].astype(np.float32);px,py=pt.p[0]+pd,pt.p[1]+pd
            d=(pt.e-pt.p);L=np.hypot(*d) or 1;u=d/L;dx,dy=X-px,Y-py;t=np.clip((dx*u[0]+dy*u[1])/L,0,1.25);th=-np.radians(A)*t*np.sin(ph-wv*t*TAU)
            c,sn=np.cos(th),np.sin(th);im=cv2.remap(im,(px+dx*c-dy*sn).astype(np.float32),(py+dx*sn+dy*c).astype(np.float32),cv2.INTER_LINEAR);p=pt.p+pd
        else:p=pt.p
        M=R(ang)*pt.k*k;t=np.array(at,float)+s.O-M@p;h,w=im.shape[:2]
        q=np.array([[0,0],[w,0],[0,h],[w,h]],float)@M.T+t;x0,y0=np.maximum(np.floor(q.min(0)).astype(int)-1,0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+2,[s.W,s.HH])
        l=cv2.warpAffine(im,np.c_[M,t-[x0,y0]],(int(x1-x0),int(y1-y0)),flags=cv2.INTER_LINEAR)
        if dark!=1:l[...,:3]*=dark
        v=s.c[y0:y1,x0:x1];v*=1-l[...,3:4]/255;v+=l
def ik(H0,F,l1,l2,side):
    d=F-H0;D=np.hypot(*d);D=min(max(D,abs(l1-l2)+2),(l1+l2)*.995);a=math.atan2(d[1],d[0]);b=math.acos(np.clip((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1));return H0+l1*np.array([math.cos(a+side*b),math.sin(a+side*b)])
def foot(ph,cx,gy,stride,lift,duty=.6):
    """ph 0~1. 디딤 구간은 바닥에서 일정한 속도로 뒤로, 나머지는 들어서 앞으로"""
    if MODE!='w':
        ph=(ph-CT)%1;lift=0
    ph%=1
    if ph<duty:return np.array([cx+stride*(.5-ph/duty),gy])
    u=(ph-duty)/(1-duty);e=u*u*(3-2*u);return np.array([cx+stride*(-.5+e),gy-lift*math.sin(math.pi*u)])
def leg(cv,up,lo,hip,F,side,dark=1,k=1):
    hip=np.array(hip,float);K=ik(hip,F,up.L*k,lo.L*k,side);d=F-K
    a1=math.degrees(math.atan2(*(K-hip)[::-1]))-up.a0;a2=math.degrees(math.atan2(d[1],d[0]))-lo.a0
    return K,a1,a2
def dleg(cv,up,lo,hip,F,side,dark=1,k=1,lofirst=True):
    K,a1,a2=leg(cv,up,lo,hip,F,side,dark,k)
    if lofirst:cv.put(lo,K,a2,dark,k=k);cv.put(up,hip,a1,dark,k=k)
    else:cv.put(up,hip,a1,dark,k=k);cv.put(lo,K,a2,dark,k=k)
BR=0   # 부위 파괴: 1=뼈 칼날 없음, 2=고리 없음, 3=둘 다
FD=.5;MODE='w';CT=0;K=WU=ST=0.   # K: 공격 힘(-1 뒤로 젖힘 ~ +1 내리침), WU 준비, ST 타격
s_=lambda t,o=0:math.sin(TAU*(t+o))*(1 if MODE=='w' else .42)
KF=[-.35,-.8,-1,-.95,.75,1,.7,.25]
def hang(par,at,ang,q):return np.array(at,float)+R(ang)@par.loc(q)   # 부모 위의 점
def snap(sh,box,line):
    """부러진 부위: box 안에서 꺾은선(line) 위쪽을 들쭉날쭉하게 잘라 낸 그림과 떨어진 조각"""
    x=np.arange(sh.shape[1]);y=np.interp(x,*zip(*line))+5*np.sin(x*.55)+4*np.sin(x*1.31+1);Y=np.arange(sh.shape[0])[:,None];m=(Y<y)&(x>=box[0])&(x<=box[2])&(Y>=box[1])&(Y<=box[3])
    a=sh.copy();a[m]=0;b=np.zeros_like(sh);b[m]=sh[m];return a,b
SNAP={8:((785,30,995,262),[(780,190),(868,178),(890,160),(925,160),(950,178),(1000,205)]),10:((540,20,805,300),[(540,150),(600,132),(660,112),(720,104),(805,122)])}
RIG={}
def rig(n):
    def d(f):RIG[n]=f;return f
    return d
@rig(0)
def hound(P):
    sh=key(0);T=P(sh,(540,40,835,242),(690,160));H_=P(sh,(875,98,1002,240),(892,142));Ta=P(sh,(662,252,870,452),(855,275),(735,440));k=.8
    fu,fl=P(sh,(510,458,612,632),(588,488),(557,612),k),P(sh,(650,465,750,646),(673,486),(700,632),k);hu,hl=P(sh,(762,452,866,648),(843,478),(795,628),k),P(sh,(885,455,1010,646),(932,480),(958,632),k)
    def f(t):
        c=Cv();a=3.2*s_(2*t,.1)-9*WU+7*ST;b=np.array([690.+52*K,160+7*s_(2*t)+16*WU-8*ST]);g=418;w=lambda q:hang(T,b,a,q);st,li=136,46
        dleg(c,fu,fl,w((800,178)),foot(t+.5,832,g-8,st,li),1,FD);dleg(c,hu,hl,w((625,158)),foot(t+.08,610,g-8,st,li),-1,FD)
        c.put(Ta,w((562,150)),a-12+7*s_(t),1,(17,TAU*t,.55));c.put(T,b,a);c.put(H_,w((808,140)),a*.4+6+5*s_(2*t,.3)-24*WU+16*ST)
        dleg(c,hu,hl,w((596,160)),foot(t+.58,570,g,st,li),-1);dleg(c,fu,fl,w((775,182)),foot(t,790,g,st,li),1);return c.c
    return f
@rig(1)
def stalker(P):
    sh=key(1);T=P(sh,(478,28,684,310),(590,250),(500,280));H_=P(sh,(712,88,850,240),(742,205));ua,fa=P(sh,(908,65,984,262),(945,98),(922,243)),P(sh,(505,315,610,676),(523,334),(560,640));th,sn=P(sh,(690,348,792,576),(725,382),(768,552)),P(sh,(858,343,994,636),(926,368),(912,624))
    def f(t):
        c=Cv();a=5+2.5*s_(2*t)-9*WU+13*ST;b=np.array([590.+44*K,268+9*s_(2*t,.05)+10*ST]);g=640;w=lambda q:hang(T,b,a,q)
        def arm(o,at,d):
            a1=8+17*s_(t,o)-(150*WU+48*ST)*(1 if o==0 else .5);c.put(fa,hang(ua,at,a1,(922,243)),a1-14+13*s_(t,o-.12),d);c.put(ua,at,a1,d)
        arm(.5,w((660,92)),FD);dleg(c,th,sn,w((600,255)),foot(t+.5,600,g-8,170,46,.58),-1,FD,lofirst=False)
        c.put(T,b,a);c.put(H_,w((668,88)),a+16+7*s_(2*t,.35));dleg(c,th,sn,w((584,258)),foot(t,565,g,170,46,.58),-1,1,lofirst=False);arm(0,w((638,92)),1);return c.c
    return f
@rig(2)
def reaper(P):
    sh=key(2);B=P(sh,(502,85,840,306),(700,230));H_=P(sh,(855,135,994,262),(890,193));u,l=P(sh,(578,340,724,534),(705,364),(598,512),.95),P(sh,(855,322,964,646),(876,347),(918,636));ul,ll=P(sh,(578,340,724,534),(705,364),(598,512),.95,True),P(sh,(855,322,964,646),(876,347),(918,636),1,True)
    def f(t):
        c=Cv();a=2.5*s_(2*t)-11*WU+5*ST;b=np.array([700.+30*K,230+7*s_(2*t)]);g=520;w=lambda q:hang(B,b,a,q);S=lambda x,hx,hy,o,d:dleg(c,*((ul,ll) if x<hx else (u,l)),w((hx,hy)),foot(t+o,x,g-(0 if d==1 else 10),84,52,.62)+(np.array([95*ST+40*WU,-215*WU-30*ST]) if x>880 else 0),(1 if x<hx else -1),d,lofirst=False)
        S(545,715,250,.5,FD);S(735,770,248,.17,FD);S(965,812,232,.83,FD);c.put(B,b,a);c.put(H_,w((822,206)),a+7*s_(2*t,.3));S(450,700,258,0,1);S(655,752,262,.67,1);S(905,806,240,.33,1);return c.c
    return f
@rig(3)
def wraith(P):
    sh=key(3);C=P(sh,(588,195,777,390),(680,300));S=P(sh,(552,20,804,190),(735,140));J=P(sh,(860,95,970,188),(874,108));KL=P(sh,(522,393,752,676),(708,410),(580,640),1.3);ua,fa=P(sh,(842,215,927,380),(893,238),(863,360)),P(sh,(818,420,1005,640),(835,438),(960,600))
    def f(t):
        c=Cv();b=np.array([680.+46*K,300+12*s_(t)-24*WU]);a=4*s_(t,.2)-10*WU+14*ST;w=lambda q:hang(C,b,a,q)
        def arm(at,o,b1,b2,d):
            a1=b1+9*s_(t,o)-120*WU-42*ST;c.put(ua,at,a1,d);c.put(fa,hang(ua,at,a1,(863,360)),a1+b2+12*s_(t,o-.15),d)
        arm(w((752,280)),.45,-6,-34,FD);c.put(KL,w((676,338)),a+4*s_(t,.3),1,(15,TAU*t,.8));c.put(C,b,a);h=w((752,226));ha=5*s_(t,.35);c.put(J,hang(S,h,ha,(709,152)),ha+5+9*(.5+.5*s_(t,.1))+16*ST,.85);c.put(S,h,ha);arm(w((612,262)),0,8,-6,1);return c.c
    return f
@rig(4)
def brute(P):
    sh=key(4);T=P(sh,(605,5,927,280),(760,150));ua,fa=P(sh,(545,285,704,490),(615,335),(672,455)),P(sh,(733,300,997,492),(777,338),(945,452));th,sn=P(sh,(578,505,717,668),(655,545),(655,640),1.05),P(sh,(775,500,915,654),(845,538),(845,646),1.05)
    def f(t):
        c=Cv();a=3*s_(2*t,.1)-13*WU+6*ST;b=np.array([760.+22*K,150+9*s_(2*t)-16*WU+14*ST]);g=424;w=lambda q:hang(T,b,a,q)
        dleg(c,ua,fa,w((848,150)),foot(t+.5,925,g-8,130,44,.62),1,FD);dleg(c,th,sn,w((742,232)),foot(t+.05,735,g-6,86,28,.62),-1,FD)
        c.put(T,b,a);dleg(c,th,sn,w((694,222)),foot(t+.55,672,g,86,28,.62),-1);dleg(c,ua,fa,w((772,108)),foot(t,822,g,130,44,.62)+[60*WU+80*ST,-290*WU],1);return c.c
    return f
@rig(5)
def ray(P):
    sh=key(5);B=P(sh,(585,285,1005,446),(780,365));wi=P(sh,(815,90,994,260),(975,240),(842,117));wo=P(sh,(545,22,792,292),(770,204),(600,130));t1=P(sh,(560,445,892,552),(588,470),(874,494),.8,True);t2=P(sh,(562,550,937,660),(580,583),(900,590),.8,True)
    def f(t):
        c=Cv();b=np.array([780.+70*K,365-16*s_(t,.1)-46*WU+30*ST]);a=-3*s_(t)-20*WU+20*ST;w=lambda q:hang(B,b,a,q)
        def wing(at,d):
            i=-14+34*s_(t)+44*WU-20*ST+(20 if d==FD else 0);c.put(wo,hang(wi,at,i,(842,117)),i+4+30*s_(t,-.16),d);c.put(wi,at,i,d)
        wing(w((800,322)),FD);ta=a+6*s_(t,-.1);at=w((612,358));c.put(t1,at,ta,1,(20,TAU*(t-.1),.35));e=hang(t1,at,ta+13*s_(t,-.45),(874,494));c.put(t2,e,ta+24*s_(t,-.4),1,(26,TAU*(t-.3),.5));c.put(B,b,a);wing(w((765,322)),1);return c.c
    return f
@rig(6)
def executioner(P):
    sh=key(6);T=P(sh,(508,33,624,243),(565,215));H_=P(sh,(670,52,794,186),(752,166));Ca=P(sh,(820,48,998,227),(984,62),(840,215),1.9);ua,bl=P(sh,(503,270,585,404),(545,300),(536,385),1.15),P(sh,(630,275,832,456),(655,300),(820,440),1.4);oa=P(sh,(865,262,969,468),(893,282),(945,460),1.12);th,sn=P(sh,(560,458,630,622),(585,486),(601,600),1.34),P(sh,(738,473,850,658),(769,496),(785,650),1.34)
    def f(t):
        c=Cv();a=4+1.6*s_(2*t)-9*WU+12*ST;b=np.array([565.+46*K,218+8*s_(2*t,.05)+10*ST]);g=570;w=lambda q:hang(T,b,a,q)
        c.put(oa,w((592,92)),a+4+15*s_(t),FD);dleg(c,th,sn,w((575,212)),foot(t+.5,585,g-8,150,40,.6),-1,FD,lofirst=False);dleg(c,th,sn,w((556,214)),foot(t,560,g,150,40,.6),-1,1,lofirst=False)
        c.put(Ca,w((545,58)),-14+3*s_(t),.9,(13,TAU*t,.7));c.put(H_,w((568,46)),a*.4+2.5*s_(2*t,.3));c.put(T,b,a);at=w((528,88));a1=12+11*s_(t,.5)-165*WU-38*ST;c.put(bl,hang(ua,at,a1,(536,385)),a1-4+5*s_(t,.4)-20*WU+22*ST);c.put(ua,at,a1);return c.c
    return f
@rig(7)
def centipede(P):
    sh=key(7);H_=P(sh,(660,25,990,221),(684,130),None,.86);G=P(sh,(588,268,810,434),(700,350),None,.72);Lg=P(sh,(850,268,997,466),(872,295),(952,460),.74);Tl=P(sh,(572,498,969,662),(946,570),None,.62)
    def f(t):
        c=Cv();n=6;pts=[]
        for i in range(n+1):
            x=900-i*94;u=i/n;pts.append(np.array([x+math.exp(-u*4)*80*K,math.exp(-u*4)*(-60*WU+70*ST)+470-215*math.exp(-u*3.6)-26*math.sin(TAU*(t-u*1.15))]))
        ang=lambda i:math.degrees(math.atan2(*(pts[max(0,i-1)]-pts[min(n,i+1)])[::-1]))
        for i in range(n):
            o=t*2+i*.17;c.put(Lg,pts[i]+R(ang(i))@np.array([14,26]),ang(i)*.5+18+22*math.sin(TAU*o+2.6)-6,FD)
        c.put(Tl,pts[n]+[34,4],ang(n)+7*s_(t,-.9))
        for i in range(n-1,-1,-1):
            c.put(G,pts[i],ang(i),1-.018*i);o=t*2+i*.17;c.put(Lg,pts[i]+R(ang(i))@np.array([-4,32]),ang(i)*.5+14+24*math.sin(TAU*o))
        c.put(H_,pts[0]+R(ang(0))@np.array([36,-6]),ang(0)*.4+16+5*s_(2*t)-20*WU+16*ST);return c.c
    return f
@rig(8)
def beast(P):
    sh=key(8);T=P(sh,(520,73,784,274),(640,180));H_=P(sh,(785,35,992,264),(885,190));H2=P(snap(sh,*SNAP[8])[0],(865,150,992,264),(885,190));Ta=P(sh,(510,308,685,463),(670,333),(560,450));fu,fl=P(sh,(707,300,822,444),(783,335),(742,424)),P(sh,(598,486,712,650),(640,506),(668,638));hu,hl=P(sh,(865,295,992,453),(897,328),(912,434)),P(sh,(788,486,914,650),(852,506),(868,638))
    def f(t):
        c=Cv();a=2.2*s_(2*t,.1)-8*WU+7*ST;b=np.array([640.+50*K,180+6*s_(2*t)+8*WU]);g=386;w=lambda q:hang(T,b,a,q);st,li=92,34
        dleg(c,fu,fl,w((738,178)),foot(t+.5,772,g-8,st,li,.64),1,FD);dleg(c,hu,hl,w((590,160)),foot(t+.2,604,g-8,st,li,.64),-1,FD)
        BR&2 or c.put(Ta,w((540,160)),6*s_(t),1,(18,TAU*t,.6));dleg(c,hu,hl,w((562,162)),foot(t+.7,562,g,st,li,.64),-1);c.put(T,b,a);dleg(c,fu,fl,w((708,186)),foot(t,722,g,st,li,.64),1);c.put(H2 if BR&1 else H_,w((742,92)),a*.3+4*s_(2*t,.3)-16*WU+30*ST);return c.c
    return f
@rig(9)
def judge(P):
    sh=key(9);T=P(sh,(515,195,674,407),(600,300));Ho=P(sh,(558,18,730,185),(642,168));Hl=P(sh,(787,10,970,196),(875,103));Ro=P(sh,(502,415,667,680),(612,428),(585,670),1.32);ua,fa=P(sh,(735,227,799,367),(757,248),(776,345)),P(sh,(862,222,982,414),(880,238),(960,400));Bl=P(sh,(713,458,992,606),(730,475),(985,602),.86,True)
    def f(t):
        c=Cv();b=np.array([600.+30*K,300+11*s_(t)-30*WU]);a=1.6*s_(t,.2)-6*WU+9*ST;w=lambda q:hang(T,b,a,q);BR&2 or c.put(Hl,w((590,150)),10*s_(t,.1),.95)
        for i,an in enumerate([] if BR&1 else [218,198,178,157,139,122]):c.put(Bl,w((540,236+i*9)),an-Bl.a0+(5+i*.6)*s_(t,-.07*i)+(2.5-i)*(9*WU-5*ST)+24*ST,.95-.0*i)
        def arm(at,o,b1,b2,d):a1=b1+6*s_(t,o)-105*WU-62*ST;c.put(ua,at,a1,d);c.put(fa,hang(ua,at,a1,(776,345)),a1+b2+8*s_(t,o-.15),d)
        arm(w((646,262)),.4,-22,-30,FD);c.put(Ro,w((610,372)),a+2*s_(t,.3),1,(11,TAU*t,.8));c.put(T,b,a);c.put(Ho,w((612,238)),a+2.5*s_(t,.3),1);arm(w((584,264)),0,4,-4,1);return c.c
    return f
@rig(10)
def titan(P):
    sh=key(10);T=P(sh,(545,28,802,292),(660,190));T2=P(snap(sh,*SNAP[10])[0],(545,95,802,292),(660,190));S=P(sh,(840,90,990,205),(858,150),None,1.1);J=P(sh,(845,213,970,287),(862,230),None,1.1);k=1.12;ua,fa=P(sh,(540,300,648,490),(588,330),(615,465),k),P(sh,(697,342,1000,488),(720,366),(905,440),k);Ta=P(sh,(550,500,962,660),(938,526),(580,620))
    def f(t):
        c=Cv();a=3.5*s_(t,.1)-2-12*WU+6*ST;b=np.array([660.+24*K,190+9*s_(2*t)-18*WU+14*ST]);g=478;w=lambda q:hang(T,b,a,q)
        dleg(c,ua,fa,w((735,190)),foot(t+.5,838,g-10,150,58,.64),1,FD);BR&2 or c.put(Ta,w((585,215)),a-4+4*s_(t),.92,(18,TAU*t,.6));c.put(T2 if BR&1 else T,b,a)
        h=w((772,160));ha=3+4*s_(t,.35);c.put(J,hang(S,h,ha,(878,186)),ha+4+9*(.5+.5*s_(t,.2))+16*ST,.9);c.put(S,h,ha);dleg(c,ua,fa,w((630,186)),foot(t,690,g,150,58,.64)+[210*WU+110*ST,-250*WU],1);return c.c
    return f
@rig(11)
def sun(P):
    sh=key(11);T=P(sh,(463,65,574,272),(520,180));D=P(sh,(600,55,794,264),(716,175),None,1.12);Lo=P(sh,(355,315,582,664),(548,330),(420,640),1.28);ua,fa=P(sh,(868,70,934,245),(897,98),(885,225),1.15),P(sh,(667,325,750,624),(687,343),(715,610),1.12);Ha=P(sh,(773,328,1010,594),(860,455))
    def f(t):
        c=Cv();b=np.array([520.+26*K,180+12*s_(t)-26*WU]);a=2*s_(t,.2)-5*WU+8*ST;w=lambda q:hang(T,b,a,q);BR&2 or c.put(Ha,w((424,62)),6*s_(t,.1),.95)
        def arm(at,o,b1,b2,d):a1=b1+7*s_(t,o)-140*WU-58*ST;c.put(fa,hang(ua,at,a1,(885,225)),a1+b2+8*s_(t,o-.15),d);c.put(ua,at,a1,d)
        arm(w((552,118)),.45,-16,-10,FD);c.put(Lo,w((515,250)),a+3*s_(t,.3),1,(12,TAU*t,.8));c.put(T,b,a);BR&1 or arm(w((488,104)),0,4,-6,1);c.put(D,w((556,40)),3*s_(t,.4),1,k=1+.025*s_(2*t)+.16*WU+.06*ST);return c.c
    return f
FLOAT={3,5,9,11}
def bake(n,br=0):
    """8칸 x 4줄: 0~15 걷기, 16~23 대기, 24~31 공격(24~27 준비, 28~31 타격)"""
    global MODE,CT,K,WU,ST,BR
    f=RIG[n](Part);F=[];G=[]
    for i in range(32):
        MODE,CT,K='w',i/NF,0.
        if i>=24:MODE,CT,K='a',(i-24)/8*.4,KF[i-24]
        elif i>=16:MODE,CT='i',(i-16)/8
        WU,ST=max(-K,0),max(K,0);BR=0;F.append(f(CT))
        if br:BR=br;G.append(f(CT))
    am=[x[...,3]>12 for x in F];al=np.any(am,0);ys,xs=np.where(al);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    wy,wx=np.where(np.any(am[:16],0));cx=float(np.where(am[0])[1].mean());fl=wy.max()+1
    cell=256 if n<6 else 384;m=4;k=min((cell-2*m)/(x1-x0),(cell-2*m)/(y1-y0));out=np.zeros((cell*4,cell*8,4),np.float32)
    W,Hh=int((x1-x0)*k),int((y1-y0)*k);ox,oy=(cell-W)//2,cell-m-Hh
    if br:F=G
    for i,x in enumerate(F):out[i//8*cell+oy:i//8*cell+oy+Hh,i%8*cell+ox:i%8*cell+ox+W]=cv2.resize(x[y0:y1,x0:x1],(W,Hh),interpolation=cv2.INTER_AREA)
    a=out[...,3:4];rgb=np.where(a>0,out[...,:3]*255/np.maximum(a,1),0);rgb=np.clip(rgb*1.12+4,0,255)
    n=f'{n}_{br}' if br else n;r=np.dstack([rgb,a]).clip(0,255).astype(np.uint8);d=H/'out';d.mkdir(exist_ok=True);cv2.imwrite(str(d/f'{n}.png'),r)
    from PIL import Image;im=Image.open(d/f'{n}.png');im.save(d/(f'z{n}.webp' if br else f'z{n:02d}.webp'),quality=84,method=5)
    if br:return
    # 화면용 한 장(대기 자세)
    q=im.crop((0,2*cell,cell,3*cell));q.crop(q.getbbox()).save(d/f'g{n:02d}.webp',quality=90)
    M=dict(n=n,cell=cell,h=round((wy.max()+1-wy.min())*k/cell,4),w=round((wx.max()+1-wx.min())*k/cell,4),f=round((oy+(fl-y0)*k)/cell,4),cx=round((ox+(cx-x0)*k)/cell,4),k=round(k/cell,6))
    print(M,(d/f'z{n:02d}.webp').stat().st_size//1024,'KB',flush=True);return M
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor as E
    ns=[int(a) for a in sys.argv[1:]] or sorted(RIG)
    with E(2) as e:r=list(e.map(bake,ns))
    p=H/'out/meta.json';o=json.loads(p.read_text()) if p.exists() else {};o.update({str(m['n']):m for m in r});p.write_text(json.dumps(o))
