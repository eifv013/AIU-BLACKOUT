import base64,json,io,os,glob
from PIL import Image
P3='/home/claude/pat3/';R='/home/claude/aiu-blackout/';G=R+'docs/test/'
b=lambda p,m:'data:%s;base64,'%m+base64.b64encode(open(p,'rb').read()).decode()
def enc(i,q=80):
  o=io.BytesIO();i.save(o,'WEBP',quality=q);return 'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
if not os.path.exists('im.json'):
  O=json.load(open(P3+'im.json'));I={k:v for k,v in O.items() if k[0] in 'mnbeft' and k[1:].isdigit() or k in ('credits','cores','prisms','parts','alloy','tacticalData','residualCore','moduleTickets','crate_parts','ice')}
  J=json.load(open('/tmp/fus.json'))['A']
  for n in (0,22,13,3,18,4,5,26,1,15,23,14):
    I[f'a{n}']=enc(Image.open(G+f'fx/r122/a{n:02d}.webp').convert('RGBA').resize((1152,1080),Image.LANCZOS),64)
    p=Image.open(f'/tmp/aiu_art/agents/{J[n][1]}_profile.jpg').convert('RGB');w,h=p.size;I[f'p{n}']=enc(p.crop((int(w*.1),0,int(w*.9),int(w*.8*1.12))).resize((200,224),Image.LANCZOS),82)
  for f in glob.glob('ic/r_*.webp'):I[os.path.basename(f)[:-5]]=b(f,'image/webp')
  I['supply']=b(G+'ui/res/supplyPass.webp','image/webp')
  for f in glob.glob('v/*.mp4'):I['v_'+os.path.basename(f)[:-4]]=b(f,'video/mp4')
  I={k:v for k,v in I.items() if not(k[0] in 'mn' and k[1:].isdigit() and int(k[1:])>13) and not(k[0]=='b' and k[1:].isdigit() and int(k[1:]) not in (4,9,10,12)) and k not in('ice','cores','alloy','tacticalData_')}
  json.dump(I,open('im.json','w'))
s=open('page.html',encoding='utf8').read().replace('@CSS@',open('style.css',encoding='utf8').read()+open('add.css',encoding='utf8').read()).replace('@JS@',open('engine.js',encoding='utf8').read()+open('app.js',encoding='utf8').read())
for k,f in {'FBL':'fb_l','FBB':'fb_b','TI4':'ti_400','TI7':'ti_700'}.items():s=s.replace('@'+k+'@',b(R+f'tools/ui/font1219/{f}.woff2','font/woff2'))
s=s.replace('@IMGS@',open('im.json').read());open('index.html','w',encoding='utf8').write(s);print(len(s)//1024,'KB')
