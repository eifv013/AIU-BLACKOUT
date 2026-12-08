from PIL import Image
import base64,io
import numpy as np
def fea(im,f):
  w,h=im.size;y,x=np.mgrid[0:h,0:w];dx=np.minimum(x,w-1-x)/(w*f);dy=np.minimum(y,h-1-y)/(h*f)
  a=np.clip(np.minimum(dx,dy),0,1);a=(a*a*(3-2*a)*255).astype('uint8')
  im=im.convert('RGBA');im.putalpha(Image.fromarray(a));return im
def uri(name,w,q=72,feather=0):
  im=Image.open(name).convert('RGB')
  if feather: im=fea(im,feather)
  if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
  b=io.BytesIO();im.save(b,'WEBP',quality=q);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
A={'hero':uri('hero_c.png',560,68),'sel':uri('sel_c.png',190),'uns':uri('uns_c.png',155),
'd0':uri('d0.png',272,80,.06),'d1':uri('d1.png',300,80,.06),'d2':uri('d2.png',295,80,.06),'goal':uri('goal_c.png',760,66),
'c0':uri('c0.png',220,80,.16),'c1':uri('c1.png',220,80,.16),'c2':uri('c2.png',230,80,.16),'eq':uri('eq.png',196),'au':uri('au.png',196),'go':uri('go.png',420)}
print(sum(len(v) for v in A.values()))
css=f'''<style id="briefingArt">
/* 2026-12-09 작전 준비 그림 교체: GPT가 그린 화면(tools/ui/ref/gpt_briefing.jpg)에서 판, 문장, 상자, 단추를 오려 씀 */
.bf2 .b2Hero{{background:#0b0812 url({A['hero']}) left center/cover no-repeat!important;border-radius:4px!important}}
.bf2 .b2Shade{{background:linear-gradient(0deg,#0b0812 0,rgba(11,8,18,.15) 40%,transparent 70%),linear-gradient(90deg,rgba(11,8,18,.7) 0,rgba(11,8,18,.2) 55%,transparent 80%)!important}}
.bf2 .b2Info b{{font-size:36px!important;letter-spacing:.02em;text-shadow:0 3px 0 #0006,0 0 18px #000!important}}
.bf2 .b2Op{{border-radius:3px!important;background:rgba(8,6,14,.8)!important}}
.bf2 .uiwrap{{padding-bottom:140px!important}}
.bf2 .b2Dots{{gap:0!important;margin:0}}
.bf2 .b2Dot{{border-radius:0!important;background:url({A['uns']}) center/100% 100% no-repeat!important;height:48px!important;display:flex!important;flex-direction:column;justify-content:center;padding:0!important}}
.bf2 .b2Dot.on{{background-image:url({A['sel']})!important}}
.bf2 .b2Dot b{{width:100%;text-align:center;line-height:48px!important;font-size:18px!important;font-weight:900;font-style:italic;margin-left:-6px;color:#9c94ab!important;text-shadow:0 2px 0 #000}}
.bf2 .b2Dot.on b{{color:#fff!important;text-shadow:0 0 10px #b68cff,0 2px 0 #2a1747}}
.bf2 .b2Dot small{{display:none!important}}
.bf2 .b2Dot.lock{{opacity:.45!important}}
.bf2 .b2Diff{{gap:4px!important}}
.bf2 .b2D{{border-radius:0!important;padding:0!important;background:transparent!important;opacity:1!important;transform:none!important;gap:3px!important}}
.bf2 .b2D::before{{content:"";display:block;width:100%;aspect-ratio:2.05;background:center/contain no-repeat;filter:brightness(.55) saturate(.55);transition:filter .15s}}
.bf2 .b2D:nth-child(1)::before{{background-image:url({A['d0']})}}
.bf2 .b2D:nth-child(2)::before{{background-image:url({A['d1']})}}
.bf2 .b2D:nth-child(3)::before{{background-image:url({A['d2']})}}
.bf2 .b2D.on::before{{filter:brightness(1.2) saturate(1.15) drop-shadow(0 0 10px var(--dglow,#b68cff))}}
.bf2 .b2D:nth-child(1){{--dglow:#c9d4ff}}.bf2 .b2D:nth-child(2){{--dglow:#ff8a3a}}.bf2 .b2D:nth-child(3){{--dglow:#b45cff}}
.bf2 .b2D>svg,.bf2 .b2D>b{{display:none!important}}
.bf2 .b2Goals{{background:url({A['goal']}) center/100% 100% no-repeat;padding:16px 20px!important;gap:9px!important;margin:0 -2px}}
.bf2 .b2G{{color:#a49bb3!important;text-shadow:0 2px 0 #000}}
.bf2 .b2G i{{color:#5a5268!important;text-shadow:0 2px 0 #000}}
.bf2 .b2G.ok{{color:#f2ecf8!important}}.bf2 .b2G.ok i{{color:#ffd36b!important}}
.bf2 .b2Chests{{gap:4px!important}}
.bf2 .b2C{{background:transparent!important;border-radius:0!important;padding:0 0 6px!important;opacity:1!important}}
.bf2 .b2C.ready{{background:radial-gradient(50% 42% at 50% 45%,rgba(176,104,255,.45),transparent 75%)!important}}
.bf2 .b2C::before{{content:"";display:block;width:100%;aspect-ratio:1.4;background:center bottom/contain no-repeat}}
.bf2 .b2C:nth-child(1)::before{{background-image:url({A['c0']})}}
.bf2 .b2C:nth-child(2)::before{{background-image:url({A['c1']})}}
.bf2 .b2C:nth-child(3)::before{{background-image:url({A['c2']})}}
.bf2 .b2C>svg,.bf2 .b2C>em{{display:none!important}}
.bf2 .b2C.shut::before{{filter:brightness(.5) saturate(.4)}}
.bf2 .b2C.shut .b2Rw{{opacity:.55}}
.bf2 .b2C.open::before{{filter:brightness(.32) grayscale(.7)}}
.bf2 .b2C.open .b2Rw{{opacity:.35}}
.bf2 .b2C.ready::before{{filter:brightness(1.15);animation:b2bob 1.1s ease-in-out infinite}}
.bf2 .b2Bar{{align-items:center!important;gap:6px!important}}
.bf2 .b2Rd{{width:84px!important;height:53px!important;flex:none!important;border-radius:0!important;background:center/100% 100% no-repeat!important;filter:brightness(.8)}}
.bf2 .b2Rd:nth-child(1){{background-image:url({A['eq']})!important}}
.bf2 .b2Rd:nth-child(2){{background-image:url({A['au']})!important}}
.bf2 .b2Rd>svg{{display:none!important}}
.bf2 .b2Rd small{{font-size:0!important}}
.bf2 .b2Rd.on{{filter:brightness(1.15) drop-shadow(0 0 8px #a46bff)}}
.bf2 .b2Go{{flex:1!important;height:74px!important;padding:0!important;border-radius:0!important;background:url({A['go']}) center/100% 100% no-repeat!important;color:transparent!important;font-size:0!important;box-shadow:none!important}}
.bf2 .b2Go:active{{filter:brightness(1.2)}}
</style>'''
open('/tmp/ga/art_block.html','w').write(css)
