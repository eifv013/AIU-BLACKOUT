import base64,json,io
from PIL import Image
R='/home/claude/aiu-blackout/';b=lambda p,m:'data:%s;base64,'%m+base64.b64encode(open(p,'rb').read()).decode()
def im(p,w,crop=None,q=82):
  i=Image.open(p).convert('RGB')
  if crop:i=i.crop(crop)
  if i.width>w:i=i.resize((w,i.height*w//i.width),Image.LANCZOS)
  o=io.BytesIO();i.save(o,'WEBP',quality=q);return 'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
I={k:b(R+f'docs/test/ui/res/{k}.webp','image/webp') for k in 'credits cores parts ticket1 ticket3 ticket8 alloy tacticalData residualCore prisms moduleTickets shop_season'.split()}
I['att']=im('att.png',1104,None,88);I['lobby']=im('lobby.png',792)
s=open('page6.html',encoding='utf8').read()
for k,f in {'FBL':'fb_l','FBB':'fb_b','TI4':'ti_400','TI7':'ti_700'}.items():s=s.replace('@'+k+'@',b(R+f'tools/ui/font1219/{f}.woff2','font/woff2'))
s=s.replace('@IMGS@',json.dumps(I));open('index6.html','w',encoding='utf8').write(s);print(len(s))
