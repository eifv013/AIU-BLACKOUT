import numpy as np, cv2, os, sys
from PIL import Image, ImageDraw
# gpt/b5x.webp(통짜 맵) → site/m/sNN.webp 가공 + 자리 잡기용 눈금 그림(shots/gNN.png)
for a in sys.argv[1:]:
    si=int(a); f=f'gpt/b{50+si}.webp'
    if not os.path.exists(f): print('없음',si); continue
    t=np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255
    t=cv2.resize(t,(1800,1800),interpolation=cv2.INTER_LANCZOS4)
    g=(t*[.2126,.7152,.0722]).sum(2,keepdims=True); t=g+(t-g)*.72
    gm=(np.asarray(Image.open(f'site/g/s{si:02d}.webp').convert('RGB')).astype(np.float32)/255).mean((0,1)); gl=float((gm*[.2126,.7152,.0722]).sum()); tm=t.mean((0,1)); tl=float((tm*[.2126,.7152,.0722]).sum())
    t=t*(1+((gm/gl)/(tm/tl)-1)*.55)          # 지역 바닥의 색 기운 쪽으로 당긴다
    L=float((t*[.2126,.7152,.0722]).sum(2).mean()); t=t*((.19 if si==15 else .15)/L)
    m=t.max(2,keepdims=True); cap=.5; t=np.where(m>cap*.6,t*((cap*.6+(m-cap*.6)/(1+(m-cap*.6)/(cap*.4)))/np.maximum(m,1e-4)),t)
    os.makedirs('site/m',exist_ok=True); Image.fromarray((np.clip(t,0,1)*255+.5).astype(np.uint8)).save(f'site/m/s{si:02d}.webp',quality=86,method=4)
    im=Image.open(f).convert('RGB').resize((600,600)); d=ImageDraw.Draw(im)
    for k in range(1,10):
        d.line([(k*60,0),(k*60,600)],fill=(255,255,0),width=1); d.line([(0,k*60),(600,k*60)],fill=(255,255,0),width=1); d.text((k*60+2,2),str(k),fill=(255,255,0)); d.text((2,k*60+2),str(k),fill=(255,255,0))
    im.save(f'shots/g{si:02d}.png')
print('ok')
