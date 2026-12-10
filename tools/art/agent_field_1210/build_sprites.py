import numpy as np,json,base64,io,re
from PIL import Image,ImageDraw
W,H=204,152
rows={'vesper':1,'inferno':9,'frost':10,'ghost':17,'aegis':19}
HAND={'vesper':(240,790),'inferno':(150,690),'frost':(205,700),'ghost':(290,760),'aegis':(700,790)}
res={}
for n,r in rows.items():
  im=Image.open(f'/home/claude/cut/{n}.png').convert('RGBA')
  a=np.array(im)[:,:,3];ys,xs=np.where(a>60);top,bot=ys.min(),ys.max();s=125/(bot-top)
  # 발: 원본 맨 아래 2% 줄
  band=(a[int(bot-(bot-top)*.025):bot+1,:]>90).any(0);cols=np.where(band)[0]
  cl=np.split(cols,np.where(np.diff(cols)>3)[0]+1);cl=sorted(cl,key=len,reverse=True)[:2]
  if len(cl)==2 and len(cl[1])>8: f=sorted([c.mean() for c in cl])
  else: c=cl[0];f=[c.mean()-len(c)*.22,c.mean()+len(c)*.22]
  fl,fr=[x*s for x in f];mid=(fl+fr)/2
  sp=im.crop((0,top,im.width,bot+1)).resize((round(im.width*s),126),Image.LANCZOS)
  dx=round(88-mid)
  cell=Image.new('RGBA',(W,H),(0,0,0,0))
  x0=max(0,-dx);x1=min(sp.width,W-dx);part=sp.crop((x0,0,x1,126));cell.alpha_composite(part,(dx+x0,14))
  c=np.array(cell)[:,:,3]
  def fy(x):x=int(round(x));col=c[:,max(0,x-2):x+3].max(1);return int(np.where(col>90)[0].max())
  lx,rx=fl+dx,fr+dx
  hy=np.where(c[14:30,:]>120);hx=float(np.median(hy[1]))
  hx0,hy0=HAND[n];m7=int(round(hx0*s+dx));m8=int(round((hy0-top)*s+14))
  m=[14,88,78,int(round(lx)),fy(lx),int(round(rx)),fy(rx),m7,m8,int(round(hx)),34]
  res[n]=(cell,m);print(n,m)
P=Image.new('RGBA',(W*5,H),(40,44,56,255))
for i,(n,(cell,m)) in enumerate(res.items()):
  P.alpha_composite(cell,(i*W,0));d=ImageDraw.Draw(P)
  for (x,y,col) in [(m[1],m[2],'yellow'),(m[3],m[4],'red'),(m[5],m[6],'cyan'),(m[9],m[10],'white'),(m[7],m[8],'lime')]:d.ellipse((i*W+x-2,y-2,i*W+x+2,y+2),fill=col)
P.resize((W*5*2,H*2),Image.NEAREST).save('/home/claude/cut/sprites_prev.png')
# 아틀라스 갱신
A=Image.open('/tmp/rig/atlas.png').convert('RGBA')
for n,(cell,m) in res.items():
  r=rows[n]
  for pose in range(3):
    x=((r%2)*3+pose)*W;y=(r//2)*H
    A.paste(Image.new('RGBA',(W,H),(0,0,0,0)),(x,y));A.paste(cell,(x,y))
A.save('/home/claude/cut/atlas_new.png')
json.dump({n:m for n,(c,m) in res.items()},open('/home/claude/cut/landmarks.json','w'))
