import base64,json,io,os
from PIL import Image,ImageEnhance
R='/home/claude/aiu-blackout/';G=R+'docs/test/'
b=lambda p,m:'data:%s;base64,'%m+base64.b64encode(open(p,'rb').read()).decode()
def enc(i,q=80):
  o=io.BytesIO();i.save(o,'WEBP',quality=q);return 'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
I={k:b(G+f'ui/res/{k}.webp','image/webp') for k in 'credits cores prisms ad'.split()}
I['lobby']=enc(Image.open('/home/claude/att/lobby.png').convert('RGB'),84)
for i in range(14):
  if i==7:continue
  m=Image.open(f'sc/map{i}.jpg');m=ImageEnhance.Brightness(m).enhance(1.75);m=ImageEnhance.Contrast(m).enhance(1.12);I[f'm{i}']=enc(m.resize((820,692),Image.LANCZOS),72)
m=Image.open('sc/map7.jpg').crop((0,560,1260,1064)) if 0 else ImageEnhance.Brightness(Image.open('sc/map7.jpg')).enhance(1.6);I['m7']=enc(m.resize((820,692)),72)
def strip(p,w,h,row,out):
  a=Image.open(p).convert('RGBA').crop((0,row*h,8*w,row*h+h));return enc(a.resize((8*out,out*h//w),Image.LANCZOS),84)
for n in (0,1,2,3):I[f'a{n}']=strip(G+f'fx/r122/a{n:02d}.webp',216,180,0,216)
for n in (13,11,10,9):I[f'e{n}']=strip(G+f'fx/r125/m{n:02d}.webp',256,256,0,176)
if os.path.exists('truck.png'):
  t=Image.open('truck.png').convert('RGB');I['truck']=enc(t.resize((1000,t.height*1000//t.width),Image.LANCZOS),86)
s=open('page.html',encoding='utf8').read()
for k,f in {'FBL':'fb_l','FBB':'fb_b','TI4':'ti_400','TI7':'ti_700'}.items():s=s.replace('@'+k+'@',b(R+f'tools/ui/font1219/{f}.woff2','font/woff2'))
s=s.replace('@IMGS@',json.dumps(I));open('index.html','w',encoding='utf8').write(s);print(len(s)//1024,'KB')
