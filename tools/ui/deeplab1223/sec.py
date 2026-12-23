"""섹터 그림 20장: 새 맵 4종을 자리만 옮겨 찍어 화면 배경으로 씀"""
import asyncio,io
from PIL import Image,ImageEnhance
from playwright.async_api import async_playwright as P
import cv2,numpy as np
def nobar(im):
  a=np.array(im);h,w=a.shape[:2];y,x=h//2,w//2;q=a[y-110:y+110,x-90:x+90].copy();m=((q[...,1].astype(int)-q[...,0]>50)).astype(np.uint8)*255;m=cv2.dilate(m,np.ones((9,13)));a[y-110:y+110,x-90:x+90]=cv2.inpaint(q,m,5,cv2.INPAINT_TELEA);return Image.fromarray(a)
POS=[(0,40),(430,-250),(-380,330),(300,380),(-420,-300)]
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=await b.new_context(viewport={'width':560,'height':700},device_scale_factor=1.5);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.on('response',lambda r:er.append(r.url) if r.status==404 and '/z/' in r.url else 0)
    await g.goto('http://localhost:8765/test/deep_lab.html');await g.wait_for_selector('.md',timeout=30000)
    for s in range(20):
      x,y=POS[s%5];await g.evaluate(f"__dp.go(`(async()=>{{await deploy([0,22,13],{s});el.hidden=true;hud.hidden=true;TK={{}};tickWeapons=()=>{{}};paintFieldAgent=()=>{{}};AIU_HZ.tick=()=>{{}};stageEnvironment=()=>{{}};p.x={x};p.y={y};for(const q of SQ)if(q.o){{q.o.x=p.x;q.o.y=p.y}}window.AIU_HZ_OFF=1;p.maxHp=p.hp=1e8;enemies.length=0;mode='play';spawn=1e9;last=performance.now()}})()`)")
      await g.wait_for_timeout(1500);im=nobar(Image.open(io.BytesIO(await g.screenshot())).convert('RGB'));w,h=im.size;im=im.crop((0,int(h*.12),w,int(h*.12)+int(w*.72)));ImageEnhance.Contrast(im).enhance(1.1).resize((660,475),Image.LANCZOS).save(f'sn_{s}.jpg',quality=86)
    print(er[:4]);await b.close()
asyncio.run(m())
