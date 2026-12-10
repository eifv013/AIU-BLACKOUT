"""검붉은 보름달(일식 테 + 번개 갈래)과 섬광(십자 방추 + 네 갈래 별) 질감 — 참고: 사용자가 보낸 검붉은 달(칠흑 원판, 붉게 타는 테, 테에서 뻗는 가는 번개, 아래로 떨어지는 빛줄기), 붉은 십자 섬광(가운데 네 갈래 별, 길게 엇갈린 방추 — 흰 테두리 안에 검은 심, 붉은 번짐)"""
import numpy as np,sys,math
from PIL import Image,ImageDraw,ImageFilter
N=512;OUT=sys.argv[1];Y,X=np.mgrid[0:N,0:N].astype(np.float32)
def vnoise(s,seed):
    r=np.random.default_rng(seed);g=r.random((s+3,s+3)).astype(np.float32);u=X/N*s;v=Y/N*s;i=u.astype(int);j=v.astype(int);fu=u-i;fv=v-j;fu=fu*fu*(3-2*fu);fv=fv*fv*(3-2*fv)
    a=g[j,i];b=g[j,i+1];c=g[j+1,i];d=g[j+1,i+1];return a+(b-a)*fu+(c-a)*fv+(a-b-c+d)*fu*fv
def fbm(s,seed,o=4):
    t=0;amp=1;tot=0
    for k in range(o):t=t+amp*vnoise(s*2**k,seed+k);tot+=amp;amp*=.5
    return t/tot
def ss(a,b,x):
    d=b-a;d=np.where(np.abs(d)<1e-6,1e-6,d);t=np.clip((x-a)/d,0,1);return t*t*(3-2*t)
def save(name,A):
    A=np.clip(np.nan_to_num(A),0,1);im=Image.fromarray((A*255).astype(np.uint8),'L').resize((256,256),Image.LANCZOS)
    rgba=Image.new('RGBA',(256,256),(255,255,255,0));rgba.putalpha(im);rgba.save(OUT+'/'+name+'.png')
cx=cy=N/2;R0=N*.27;r=np.hypot(X-cx,Y-cy)/R0;ang=np.arctan2(Y-cy,X-cx)
# 달: 칠흑 원판(가장자리 쪽으로 붉은 기운이 스밈)
save('emoon_k',ss(1.02,.98,r));save('emoon_i',ss(1.0,.97,r)*ss(.55,1.0,r)*(.6+.4*fbm(8,3)))
# 테: 가늘고 뜨거운 테 + 바깥으로 번지는 빛(끊김 없이 타되 밝기가 일렁임)
rim=np.exp(-((r-1)/.025)**2)*(.75+.25*fbm(12,5))+np.exp(-((r-1)/.09)**2)*.45*(.5+.5*fbm(6,7))
save('emoon_r',rim)
# 번개 갈래: 테에서 바깥으로 갈라지며 뻗는 가는 번개(아래쪽은 빛줄기 뿌리로 모임)
img=Image.new('L',(N,N),0);d=ImageDraw.Draw(img);rg=np.random.default_rng(11)
def bolt(x,y,a,L,w,dep):
    for k in range(int(L/6)):
        a+=rg.normal(0,.45);nx,ny=x+math.cos(a)*6,y+math.sin(a)*6;d.line([(x,y),(nx,ny)],fill=int(255*min(1,w/2)),width=max(1,int(w)));x,y=nx,ny;w*=.985
        if dep<3 and rg.random()<.07:bolt(x,y,a+rg.choice([-1,1])*rg.uniform(.5,1.1),L*.5,w*.7,dep+1)
for k in range(26):
    a=rg.uniform(0,2*math.pi)
    if abs(math.sin(a)-1)<.15 and rg.random()<.5:continue
    bolt(cx+math.cos(a)*R0*1.01,cy+math.sin(a)*R0*1.01,a+rg.normal(0,.35),rg.uniform(40,120),rg.uniform(1.5,2.6),0)
L=np.asarray(img).astype(np.float32)/255;Lg=np.asarray(img.filter(ImageFilter.GaussianBlur(4))).astype(np.float32)/255
save('emoon_l',np.clip(L+Lg*1.6,0,1))
# 방추(섬광 줄기): 가로로 긴 뾰족한 방추, 흰 테두리 + 검은 심 + 붉은 번짐
u=(X-cx)/(N*.5);v=(Y-cy)/(N*.5);w=.055*np.clip(1-np.abs(u),0,1)**1.4
q=np.abs(v)/np.maximum(w,1e-4)
save('spin_w',ss(1.15,.85,q)*ss(.35,.7,q)*ss(1,.97,np.abs(u)))
save('spin_k',ss(.75,.45,q)*ss(1,.9,np.abs(u)))
save('spin_g',np.exp(-(v/(.09*np.clip(1-np.abs(u),0,1)**.8+.01))**2)*np.clip(1-np.abs(u),0,1)**.6)
# 네 갈래 별(오목한 별)
ax,ay=np.abs(X-cx)/(N*.5),np.abs(Y-cy)/(N*.5)
st=(np.sqrt(ax)+np.sqrt(ay))
save('star4',ss(.62,.5,st));save('star4g',np.clip(1-st/1.1,0,1)**2)
print('ok')
