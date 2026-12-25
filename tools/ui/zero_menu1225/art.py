import asyncio,shutil,pathlib
from playwright.async_api import async_playwright as P
R=pathlib.Path('/home/claude/aiu-blackout/docs/test');O=pathlib.Path('/home/claude/deep/art_menu');shutil.rmtree(O,ignore_errors=True);O.mkdir()
h=(R/'menu_lab.html').read_text();U=set()
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=await b.new_page(viewport={'width':396,'height':902});g.on('response',lambda r:r.status<400 and '/test/' in r.url and U.add(r.url.split('/test/')[1].split('?')[0]))
    await g.goto('http://localhost:8765/test/menu_lab.html');await g.wait_for_selector('.zsB',timeout=60000)
    for v in(1,2,3,4):await g.evaluate(f'mvSet({v})');await g.wait_for_timeout(500)
    await g.locator('.zsB').click();await g.wait_for_selector('#zh');await g.wait_for_timeout(2500);await g.evaluate("document.querySelector('#zh').remove()")
    for i in range(5):
      await g.evaluate(f"document.querySelectorAll('.hqDock button,.dock button')[{i}]?.click()");await g.wait_for_timeout(1200)
      try:await g.evaluate("menu()")
      except Exception as e:print(i,str(e)[:90])
    await b.close()
asyncio.run(m())
U.discard('menu_lab.html');n=0
for u in sorted(U):
  f=R/u
  if f.is_file():(O/u).parent.mkdir(parents=True,exist_ok=True);shutil.copy(f,O/u);n+=f.stat().st_size
h2='<!DOCTYPE html>\n<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>본부 제로 섹터 칸 시안</title></head><body>\n'+h
(O/'index.html').write_text(h2);print(len(U),n//1000,'KB')
