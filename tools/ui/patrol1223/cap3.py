import asyncio,base64
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page(viewport={'width':900,'height':760},device_scale_factor=1.4,is_mobile=True,has_touch=True)
    await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(4500);E=pg.evaluate
    for i in range(14):
      await E("""(i)=>{try{loginMenu=function(){}}catch(_){};document.getElementById('aiuBoot')?.remove();currentCombatServerMode=()=>'local';progression.sectorUnlocked=20;
       if(!window.__h){window.__h=1;const fr=CanvasRenderingContext2D.prototype.fillRect;CanvasRenderingContext2D.prototype.fillRect=function(x,y,w,h){if(h<9)return;return fr.call(this,x,y,w,h)};const o=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(im,...a){const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(/r12[1235]/.test(im.src||''))return;if(0){const s=(im.src||'canvas').slice(0,60)+' '+w+'x'+h+' n'+a.length;(window.__L=window.__L||new Map()).set(s,im)}return o.call(this,im,...a)}}
       window.__L=new Map();menu();stageIndex=i;setup();stageIndex=i;start();0}""",i);await pg.wait_for_timeout(3500)
      await E("()=>{let s=document.getElementById('hid');if(!s){s=document.createElement('style');s.id='hid';s.textContent='body *:not(#game):not(:has(#game)){visibility:hidden!important}#game{visibility:visible!important}';document.head.append(s)};0}")
      await pg.screenshot(path=f'sc/map{i}.jpg',type='jpeg',quality=92);await E("()=>{document.getElementById('hid').remove();0}")
      await E("()=>{end(false);0}")
    await b.close()
asyncio.run(m())
