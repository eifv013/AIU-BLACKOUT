from PIL import Image,ImageFilter,ImageOps
import numpy as np,glob,os
from scipy import ndimage as nd
D=glob.glob('/tmp/claude-tool-results/*/')[0]
def rd(k):return np.asarray(Image.open(glob.glob(D+'*'+k+'.jpg')[0]).convert('RGB')).astype(np.float32)
P=[(0,0),(700,0),(0,400),(700,400)]
def sheet(B,Wt):
  b=np.zeros((1024,1536,3),np.float32);w=np.full((1024,1536,3),255,np.float32)
  for (x,y),kb,kw in zip(P,B,Wt):
    h=min(768,1024-y);n=min(1024,1536-x);b[y:y+h,x:x+n]=rd(kb)[:h,:n];w[y:y+h,x:x+n]=rd(kw)[:h,:n]
  a=1-np.clip((w-b).mean(2)/255,0,1);a=np.clip((a-.06)/.88,0,1);c=np.where(a[...,None]>.02,b/np.maximum(a[...,None],.02),0)
  return np.dstack([np.clip(c,0,255),a*255]).astype(np.uint8)
G=sheet(['h0n8xb-93037618','lc7wj0-c812eb2e','bsooza-bc95dcd6','ujue03-510e29c5'],['3doasm-5a7cb145','wntakr-5198d642','7a5bwy-106f40c2','a3xes9-dfaa62eb'])
I=sheet(['fn84ui-3fc65100','ttbtxu-fc0f657b','x98rpl-eadca9c5','x3mdgx-0b4f8b1e'],['7jbxtc-91615354','m9cw4h-06c4cba1','0sbn5a-231d88ca','57bvep-8cea6ad9'])
Image.fromarray(G).save('src/gauges.png');Image.fromarray(I).save('src/icons.png')
os.makedirs('hud',exist_ok=True)
# 아이콘: 이어진 덩어리로 나눔
m=I[...,3]>60;L,n=nd.label(nd.binary_dilation(m,iterations=5));ob=nd.find_objects(L);S=[(o,i+1) for i,o in enumerate(ob) if (m[o]&(L[o]==i+1)).sum()>4000];print(len(S))
S.sort(key=lambda q:(round(((q[0][0].start+q[0][0].stop)/2)/341-.5),q[0][1].start))
N=['p00','p01','p10','p11','p20','p21','p30','p31','sum','def','eli','exe']
for (o,i),nm in zip(S,N):
  c=I[o].copy();c[...,3]=np.where(L[o]==i,c[...,3],0);q=Image.fromarray(c);q=q.crop(q.getbbox());q.thumbnail((150,150),Image.LANCZOS);q.save(f'hud/{nm}.webp',quality=88,method=6);print(nm,q.size)
# 칸: 빈 것과 찬 것
def gauge(y0,y1,cy0,cy1,nm,sc,hue=None,wide=False,x0=8,x1=1532,cx0=330,cx1=1446):
  a=G[y0:y1,x0:x1].copy();h=a.shape[0];cy0-=y0;cy1-=y0;cx0-=x0;cx1-=x0
  if hue:
    r=a[...,:3].astype(np.float32);orig=a.copy();sel=np.zeros(a.shape[:2],np.float32);sel[cy0-3:cy1+3,cx0-4:cx1-14]=1;sel*=np.clip(1-((r[...,0]>150)&(r[...,2]>110))*1.,0,1);l=r.max(2);new=np.dstack([l*1.02,l*.10+np.maximum(r[...,1]-140,0)*.9,l*.13+np.maximum(r[...,1]-140,0)*.8]);a[...,:3]=np.clip(r*(1-sel[...,None])+new*sel[...,None],0,255)
  if nm=='g_goal':
    r=a[...,:3].astype(np.float32);q=np.zeros(a.shape[:2],np.float32);q[cy0-2:cy1+2,cx0-2:cx1-12]=1;q=q[...,None];o0=a.copy();a[...,:3]=np.clip(r*(1-q)+(r*1.45+np.array([62,20,4]))*q,0,255)
  b0=orig if hue else (o0 if nm=='g_goal' else a)
  if wide:
    k=560-x0;k2=1240-x0;a=np.concatenate([a[:,:k2],a[:,k:]],1);b0=np.concatenate([b0[:,:k2],b0[:,k:]],1);cx1+=k2-k
  e=b0.astype(np.float32);ch=e[cy0:cy1,cx0:cx1,:3]
  sat=ch.max(2)-ch.min(2);mk=nd.gaussian_filter((sat>26).astype(np.float32),5);yy=np.linspace(0,1,cy1-cy0)[:,None];ins=np.clip(np.maximum(mk*2,((yy>.06)&(yy<.94)).astype(np.float32)*1),0,1)
  g=ch.mean(2,keepdims=True)*.10+np.array([13,9,17],np.float32);sh=(.45+.55*np.clip(yy*3,0,1))[...,None];e[cy0:cy1,cx0:cx1,:3]=ch*(1-ins[...,None])+g*sh*ins[...,None]
  W=a.shape[1]
  for t,q in((nm,a),(nm+'_e',np.clip(e,0,255).astype(np.uint8))):
    im=Image.fromarray(q);im=im.resize((int(W*sc),int(h*sc)),Image.LANCZOS);im.save(f'hud/{t}.webp',quality=90,method=6)
  print(nm,(int(W*sc),int(h*sc)),'채움 x',round(cx0/W*100,2),round(cx1/W*100,2),'y',round(cy0/h*100,1),round(cy1/h*100,1))
gauge(92,452,221,329,'g_goal',.6)
gauge(570,956,716,825,'g_cor',.6)
gauge(92,452,221,329,'g_foe',.6,hue=1,wide=True)
# 부위용 짧은 칸: 왼쪽 시작 + 오른쪽 끝
A=Image.fromarray(G)
def short(nm,hue):
  l=A.crop((330,160,620,385));r=A.crop((1250,160,1532,385));c=Image.new('RGBA',(572,225));c.paste(l,(0,0));c.paste(r,(290,0));q=np.asarray(c).copy();y0,y1=61,169;x1=1446-1250+290
  r_=q[...,:3].astype(np.float32);l_=r_[y0:y1,:x1].max(2)
  if hue:o_=r_.copy();r_[y0+2:y1-2,:x1-16]=np.dstack([l_*.72+np.maximum(l_-150,0)*.6,l_*.30+np.maximum(l_-150,0)*.8,np.minimum(255,l_*1.15)])[2:-2,:-16]
  f=q.copy();f[...,:3]=np.clip(r_,0,255);e=(o_ if hue else r_).copy();yy=np.linspace(0,1,y1-y0)[:,None,None];e[y0+5:y1-5,4:x1-8]=(e[y0+5:y1-5,4:x1-8].mean(2,keepdims=True)*.1+np.array([13,9,17]))
  g=q.copy();g[...,:3]=np.clip(e,0,255)
  for t,z in((nm,f),(nm+'_e',g)):Image.fromarray(z).resize((343,135),Image.LANCZOS).save(f'hud/{t}.webp',quality=90)
  print(nm,'채움 끝',round(x1/572*100,1),'y',round(y0/225*100,1),round(y1/225*100,1))
short('g_part',1)
c=Image.new('RGB',(1300,900),(62,56,74));y=5
for t in('g_goal','g_goal_e','g_cor','g_cor_e','g_foe','g_foe_e'):
  q=Image.open(f'hud/{t}.webp').convert('RGBA');q.thumbnail((640,170));c.paste(q,(0 if y<400 or 1 else 0,y),q);y+=148
x=660;y=5
for t in N+['g_part','g_part_e']:
  q=Image.open(f'hud/{t}.webp').convert('RGBA');c.paste(q,(x,y),q);x+=155
  if x>1150:x=660;y+=160
c.save('/tmp/cut.png')
