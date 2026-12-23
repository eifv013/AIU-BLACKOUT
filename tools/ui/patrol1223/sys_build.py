import base64,json,io
from PIL import Image,ImageEnhance
R='/home/claude/aiu-blackout/';G=R+'docs/test/';P='/home/claude/pat/'
b=lambda p,m:'data:%s;base64,'%m+base64.b64encode(open(p,'rb').read()).decode()
def enc(i,q=80):
  o=io.BytesIO();i.save(o,'WEBP',quality=q);return 'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
I={k:b(G+f'ui/res/{k}.webp','image/webp') for k in 'credits cores prisms parts alloy tacticalData residualCore moduleTickets'.split()}
for i in range(8):I[f't{i}']=enc(Image.open(G+f'ui/trait/{i}_2.webp').convert('RGBA').resize((96,96),Image.LANCZOS),84)
for i in range(14):
  m=Image.open(P+f'sc/map{i}.jpg');m=ImageEnhance.Contrast(ImageEnhance.Brightness(m).enhance(1.7)).enhance(1.12);I[f'm{i}']=enc(m.resize((780,658),Image.LANCZOS),70)
AG={0:'nightfall',1:'vesper',2:'blaze',3:'longshot',4:'rampart',5:'halo',6:'scanner',7:'breaker',9:'inferno',10:'frost',12:'thunder',13:'vortex'}
for n,k in AG.items():
  a=Image.open(G+f'fx/r122/a{n:02d}.webp').convert('RGBA').crop((0,0,1728,180));I[f'a{n}']=enc(a,82)
  p=Image.open(f'/tmp/aiu_art/agents/{k}_profile.jpg').convert('RGB');w,h=p.size;I[f'p{n}']=enc(p.crop((int(w*.1),0,int(w*.9),int(w*.8*1.12))).resize((200,224),Image.LANCZOS),82)
def bs(n,q):return Image.open(G+f'fx/r125/m{n:02d}.webp').convert('RGBA').crop((0,768,2560,1088))
for n in (0,2,4,6,9,11,13):I[f'b{n}']=enc(bs(n,0).resize((2560,320)),76)
for n in (3,5,9,1,13):I[f'e{n}']=enc(Image.open(G+f'fx/r125/m{n:02d}.webp').convert('RGBA').crop((0,0,256,256)),84)
s=open('page.html',encoding='utf8').read()
for k,f in {'FBL':'fb_l','FBB':'fb_b','TI4':'ti_400','TI7':'ti_700'}.items():s=s.replace('@'+k+'@',b(R+f'tools/ui/font1219/{f}.woff2','font/woff2'))
s=s.replace('@IMGS@',json.dumps(I));open('index.html','w',encoding='utf8').write(s);print(len(s)//1024,'KB')
