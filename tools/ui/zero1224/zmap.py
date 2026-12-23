"""제로 섹터 맵: ChatGPT 원본(map/)을 이어 붙여 게임 맵 묶음(docs/test/map/z)으로 만든다.
 m=바닥, g=고운 결, p=장식 6 + 부수는 물건 3, x=작은 잔해 6, o0~7=작동 물건. 좌표는 out/zmap.json"""
import cv2,numpy as np,json,pathlib
from PIL import Image
H=pathlib.Path(__file__).resolve().parent;O=H.parents[2]/'docs/test/map/z';O.mkdir(parents=True,exist_ok=True)
rd=lambda n:cv2.imread(str(H/f'map/{n}.jpg'))
def web(a,p,q=88):Image.fromarray(cv2.cvtColor(a,cv2.COLOR_BGRA2RGBA if a.shape[2]==4 else cv2.COLOR_BGR2RGB)).save(p,quality=q,method=6)
def key(im):
    f=im.astype(np.float32);b,g,r=cv2.split(f);mx=np.maximum(r,b);a=1-np.clip((g-mx-14)/92,0,1);s=np.maximum(a,.2);b,r=b/s,r/s;g=np.minimum(np.minimum(g,mx+2),np.maximum(r,b)*1.0)
    # 유리처럼 비치는 부분과 보랏빛 끝의 초록 기운 제거
    g=np.minimum(g,(r+b)/2);c=np.clip(np.dstack([b,g,r]),0,255)
    # 가장자리 색은 안쪽의 온전한 색을 끌어다 씀(초록과 보라 번짐 제거)
    M=(a>.96).astype(np.float32);M=cv2.erode(M,np.ones((3,3)));w=cv2.GaussianBlur(M,(0,0),2.2);q=cv2.GaussianBlur(c*M[...,None],(0,0),2.2)/np.maximum(w,1e-3)[...,None]
    e=np.clip(w/.12,0,1)*(1-M);c=c*(1-e[...,None])+q*e[...,None];return np.dstack([np.clip(c,0,255),a*255]).astype(np.uint8)
def sheet(n):
    a,b=rd(f's{n}a'),rd(f's{n}b');off=round(404*1280/1536);h=round(1024*1280/1536);c=np.zeros((h,1280,3),np.uint8);c[:]=(0,255,0);c[off:off+b.shape[0]]=b[:h-off];c[:a.shape[0]-4]=a[:-4];return key(c)
def cells(im,cols,rows):
    """붙은 덩어리의 중심으로 어느 칸인지 나눠 물건별로 자른다"""
    m=(im[...,3]>40).astype(np.uint8);n,L,st,c=cv2.connectedComponentsWithStats(cv2.dilate(m,np.ones((5,5),np.uint8)));h,w=m.shape;big={};out=[]
    for i in range(1,n):
        if st[i][4]<60:continue
        k=(min(rows-1,int(c[i][1]/h*rows)),min(cols-1,int(c[i][0]/w*cols)));big.setdefault(k,[]).append(i)
    # 줄 경계를 넘는 큰 물건은 아래쪽(발 위치)으로 줄을 다시 정함
    fix={}
    for k,v in big.items():
        for i in v:
            by=st[i][1]+st[i][3];r=min(range(rows),key=lambda q:abs(by-BASE[rows][q]*h)) if st[i][4]>2500 else k[0];fix.setdefault((r,k[1]),[]).append(i)
    for r in range(rows):
        for q in range(cols):
            ids=fix.get((r,q),[]);o=im.copy();o[~np.isin(L,ids)]=0;ys,xs=np.where(o[...,3]>12);out.append(o[ys.min():ys.max()+1,xs.min():xs.max()+1])
    return out
BASE={3:[.32,.65,.96],2:[.42,.94]}
def pack(items,W):
    x=y=rh=0;pos=[]
    for a in items:
        h,w=a.shape[:2]
        if x+w>W:x=0;y+=rh+4;rh=0
        pos.append((x,y));x+=w+4;rh=max(rh,h)
    s=np.zeros((y+rh,W,4),np.uint8)
    for a,(x,y) in zip(items,pos):s[y:y+a.shape[0],x:x+a.shape[1]]=a
    return s,pos
def meta(a,p,kind,id,ay=.9,sc=1):
    h,w=a.shape[:2];return dict(w=w,h=h,ax=w/2,ay=round(h*ay,1),bw=w,bh=h,kind=kind,id=id,x=p[0],y=p[1],hard=0)
rs=lambda a,k:cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
SP=[[.16,.18],[.83,.15],[.15,.84],[.84,.84],[.36,.13],[.69,.24],[.16,.37],[.85,.38],[.27,.68],[.64,.86],[.38,.85],[.84,.62],[.15,.6],[.72,.7]]
OR=[[0,5,3,1,2,4,1,5,4,3,2,0,4,5],[0,3,4,2,1,5,4,1,2,5,0,3,1,4],[0,2,1,3,4,5,1,4,3,5,2,0,4,1],[0,1,4,3,5,2,2,5,1,4,0,3,5,4]]
D=dict(props=[],extra=[],scene=[])
for n in range(4):
    a,b=rd(f'm{n}a'),rd(f'm{n}b');m=np.vstack([a[:690],b[690-554:]]).astype(np.float32)
    m=np.clip(m*np.array([[1.04,.93,.84],[.93,.92,.94],[1.0,.86,.96],[1.06,.90,.86]][n])*[.80,.76,.78,.74][n],0,255).astype(np.uint8)   # 몬스터보다 뒤로 물러나게 살짝 어둡고 차갑게
    web(m,O/f'm0{n}.webp',86);y,x=[(420,420),(420,480),(60,150),(500,420)][n];q=m[y:y+400,x:x+400];q=np.hstack([q,q[:,::-1]]);web(np.vstack([q,q[::-1]]),O/f'g0{n}.webp',78)
    c=cells(sheet(n),5,3);P=[rs(a,[1.1,1.12,1.08,1.12][n]) for a in c[:6]]+[rs(a,.62) for a in c[6:9]]
    for a in P[:6]:a[...,:3]=(a[...,:3]*[.78,.68,.76,.8][n]).astype(np.uint8)   # 큰 장식은 몬스터보다 덜 밝게
    s,pos=pack(P,1100);web(s,O/f'p0{n}.webp',88)
    D['props'].append([meta(a,p,('b' if i>5 else 'L' if i==5 else 'd'),f'z{i}',.88) for i,(a,p) in enumerate(zip(P,pos))])
    S=[rs(a,.42) for a in c[9:15]];s,pos=pack(S,700);web(s,O/f'x0{n}.webp',86);D['extra'].append([meta(a,p,'s',f's{i}',.8) for i,(a,p) in enumerate(zip(S,pos))])
    D['scene'].append([[f'z{k}',*SP[i]] for i,k in enumerate(OR[n]) if i not in (6,7,11)])
Z=cells(sheet(4),4,2);OB=[]
for i,a in enumerate(Z):web(a,O/f'o{i}.webp',90);OB.append([a.shape[1],a.shape[0]])
D['ob']=OB;(H/'out/zmap.json').write_text(json.dumps(D,separators=(',',':')));print([[q.shape[:2] for q in Z]]);import os;print(sum(os.path.getsize(f) for f in O.glob('*'))//1024,'KB')
