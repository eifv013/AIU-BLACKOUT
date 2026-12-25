from PIL import Image
import numpy as np,glob
D=glob.glob('/tmp/claude-tool-results/*/')[0];O=lambda k:Image.open(glob.glob(D+'*'+k+'.jpg')[0]).convert('RGB')
g=Image.new('RGB',(1024,1536));g.paste(O('7zopkf-46c97fb7'),(0,0));g.paste(O('53a7s1-20a04a62'),(0,768));g.save('src/gate.png')
# 오른쪽은 왼쪽을 뒤집은 것과 거의 같으므로 각각 잘라 씀
g.crop((0,0,512,1536)).save('hud/gl.webp',quality=86,method=6);g.crop((512,0,1024,1536)).save('hud/gr.webp',quality=86,method=6)
b=np.asarray(O('n0qyx9-60b2bfd0')).astype(np.float32)[:760,:760];w=np.asarray(O('70824t-300fe402')).astype(np.float32)[:760,:760]
a=1-np.clip((w-b).mean(2)/255,0,1);a=np.clip((a-.08)/.84,0,1);y,x=np.mgrid[:760,:760];cx=cy=379.5;dx=x-cx;dy=y-cy;r=np.hypot(dx,dy);a[r<300]=1;a[r>381]=0
c=np.where(a[...,None]>.02,b/np.maximum(a[...,None],.02),0).clip(0,255);c[r<148]=0
Image.fromarray(np.dstack([c,a*255]).astype(np.uint8)).save('src/lock.png')
th=np.arctan2(dy,dx);k=np.round(th/(np.pi/4))*np.pi/4;off=np.abs(np.sin(th-k)*r);hw=np.interp(r,[165,185,262,300],[5,12,50,400]);claw=(off<hw)&(r>168)
s=lambda v,e=2.5:np.clip(v/e+.5,0,1)
oa=np.maximum(s(r-256),s(hw-off)*s(r-170))*a
Image.fromarray(np.dstack([c,oa*255]).astype(np.uint8)).resize((640,640),Image.LANCZOS).save('hud/lo.webp',quality=88,method=6)
rot=np.asarray(Image.fromarray(np.dstack([c,a*255]).astype(np.uint8)).rotate(22.5,resample=Image.BICUBIC)).astype(np.float32)
m=np.clip(s(hw+7-off,8),0,1)[...,None]*(r>160)[...,None];inn=c*(1-m)+rot[...,:3]*m;ia=s(272-r)
Image.fromarray(np.dstack([inn.clip(0,255),ia*255]).astype(np.uint8)).resize((640,640),Image.LANCZOS).save('hud/li.webp',quality=88,method=6)
t=Image.new('RGB',(1300,520),(90,85,100))
for i,n in enumerate(('lo','li')):
  q=Image.open(f'hud/{n}.webp').convert('RGBA').resize((500,500));t.paste(q,(i*510,5),q)
t.paste(g.resize((270,405)),(1025,5));t.save('/tmp/l.png')
