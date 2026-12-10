"""HUD 그림 교체: index.html 안에 넣어 둔 data URL(옛 그림)을 새 그림으로 바꾸고 hud/ 파일도 갱신. 사용: swap_hud_art.py 이름.webp 새그림.png [폭]"""
import sys,base64,io
from PIL import Image
P='docs/test/index.html';name,src=sys.argv[1],sys.argv[2];w=int(sys.argv[3]) if len(sys.argv)>3 else 1080
path='docs/test/hud/'+name
old='data:image/webp;base64,'+base64.b64encode(open(path,'rb').read()).decode()
im=Image.open(src);im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS);b=io.BytesIO();im.save(b,'WEBP',quality=88);data=b.getvalue()
new='data:image/webp;base64,'+base64.b64encode(data).decode()
s=open(P,encoding='utf-8').read();n=s.count(old)
if n==0 and new in s: print(name,'이미 교체됨');sys.exit()
s=s.replace(old,new);open(P,'w',encoding='utf-8').write(s);open(path,'wb').write(data);print(name,'교체',n)
