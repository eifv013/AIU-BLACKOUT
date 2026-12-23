import base64,json,io,os
from PIL import Image,ImageEnhance
R='/home/claude/aiu-blackout/';G=R+'docs/test/';P='/home/claude/pat/'
b=lambda p,m:'data:%s;base64,'%m+base64.b64encode(open(p,'rb').read()).decode()
def enc(i,q=80):
  o=io.BytesIO();i.save(o,'WEBP',quality=q);return 'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
if not os.path.exists('im.json'):
  I={k:b(G+f'ui/res/{k}.webp','image/webp') for k in 'credits cores prisms parts alloy tacticalData residualCore moduleTickets crate_parts'.split()}
  for i in range(8):I[f't{i}']=enc(Image.open(G+f'ui/trait/{i}_2.webp').convert('RGBA').resize((96,96),Image.LANCZOS),84)
  for i in range(20):
    m=Image.open(P+f'sc2/map{i}.jpg').convert('RGB');m=ImageEnhance.Contrast(ImageEnhance.Brightness(m).enhance(1.62)).enhance(1.14)
    I[f'm{i}']=enc(m.resize((1360,1148),Image.LANCZOS),64);I[f'n{i}']=enc(m.crop((420,300,1380,1110)).resize((300,253),Image.LANCZOS),76)
  AG={0:'nightfall',1:'vesper',2:'blaze',3:'longshot',4:'rampart',5:'halo',6:'scanner',7:'breaker',9:'inferno',10:'frost',12:'thunder',13:'vortex'}
  for n,k in AG.items():
    I[f'a{n}']=enc(Image.open(G+f'fx/r122/a{n:02d}.webp').convert('RGBA').resize((1152,1080),Image.LANCZOS),64)
    p=Image.open(f'/tmp/aiu_art/agents/{k}_profile.jpg').convert('RGB');w,h=p.size;I[f'p{n}']=enc(p.crop((int(w*.1),0,int(w*.9),int(w*.8*1.12))).resize((200,224),Image.LANCZOS),82)
  for n in range(14):
    s=Image.open(G+f'fx/r125/m{n:02d}.webp').convert('RGBA')
    for r,c in ((0,'e'),(1,'f')):I[f'{c}{n}']=enc(s.crop((0,r*256,2048,r*256+256)).resize((1280,160),Image.LANCZOS),76)
    if n<13:I[f'b{n}']=enc(s.crop((0,768,2560,1088)).resize((1792,224),Image.LANCZOS),68)
  I['ice']=enc(Image.open(G+'fx/r123/1.webp').convert('RGBA').resize((1024,1024),Image.LANCZOS),76)
  I['lobby']=enc(Image.open('/home/claude/att/lobby.png').convert('RGB'),84)
  json.dump(I,open('im.json','w'))
I=open('im.json').read()
s=open('page.html',encoding='utf8').read().replace('@CSS@',open('style.css',encoding='utf8').read()).replace('@JS@',open('engine.js',encoding='utf8').read()+open('app.js',encoding='utf8').read())
for k,f in {'FBL':'fb_l','FBB':'fb_b','TI4':'ti_400','TI7':'ti_700'}.items():s=s.replace('@'+k+'@',b(R+f'tools/ui/font1219/{f}.woff2','font/woff2'))
s=s.replace('@IMGS@',I);open('index.html','w',encoding='utf8').write(s);print(len(s)//1024,'KB')
