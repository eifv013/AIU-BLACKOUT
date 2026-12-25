import json,glob,base64,io,numpy as np,cv2
from PIL import Image,ImageDraw
from rembg import new_session,remove
S=new_session('isnet-general-use');T=new_session('isnet-anime')
F=sorted(glob.glob('/home/claude/aiu-blackout/docs/test/agent-art/*.json'));sh=[Image.new('RGB',(9*200,3*268),(120,115,130)) for _ in range(2)]
for i,f in enumerate(F):
  j=json.load(open(f));n=j['id'];m=Image.open(io.BytesIO(base64.b64decode(j['profile'].split(',')[1]))).convert('RGB');m.save(f'prof/{n}.png')
  a=np.asarray(remove(m,session=S,only_mask=True)).astype(np.float32);b=np.asarray(remove(m,session=T,only_mask=True)).astype(np.float32);np.save(f'cut/{n}_a.npy',a);np.save(f'cut/{n}_b.npy',b)
  for k,q in enumerate((a,b)):
    c=m.convert('RGBA');c.putalpha(Image.fromarray(q.astype(np.uint8)));c=c.resize((198,264));sh[k].paste(c,(i%9*200,i//9*268),c)
sh[0].save('/tmp/ma.png');sh[1].save('/tmp/mb.png')
