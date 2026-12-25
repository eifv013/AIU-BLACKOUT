"""시안 카드 묶음: 실제로 불러온 파일만 모음"""
import asyncio,shutil,pathlib,json,os
from playwright.async_api import async_playwright as P
R=pathlib.Path('/home/claude/aiu-blackout/docs/test');O=pathlib.Path('/home/claude/deep/art_patrol');shutil.rmtree(O,ignore_errors=True);O.mkdir()
h=(R/'patrol_lab.html').read_text();U=set()
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=await b.new_page(viewport={'width':396,'height':902});g.on('response',lambda r:r.status<400 and '/test/' in r.url and U.add(r.url.split('/test/')[1].split('?')[0]))
    await g.goto('http://localhost:8765/test/patrol_lab.html');await g.wait_for_function('window.pReady',timeout=90000)
    for v in(1,2,3,4):await g.click(f'#hvBar [data-v="{v}"]');await g.wait_for_timeout(9000);await g.click('[data-p=take]:visible');await g.wait_for_timeout(500);await g.click('#hvBar [data-t="28800"]')
    await b.close()
asyncio.run(m());U.discard('patrol_lab.html');n=0
for u in sorted(U):
  f=R/u
  if f.is_file():(O/u).parent.mkdir(parents=True,exist_ok=True);shutil.copy(f,O/u);n+=f.stat().st_size
(O/'index.html').write_text('<!DOCTYPE html>\n<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>순찰 개편 시안</title></head><body>\n'+h)
print(len(U),n//1000,'KB');json.dump([{"as":os.path.relpath(os.path.join(d,f),O),"path":os.path.join(d,f)} for d,_,F in os.walk(O) for f in F],open('/tmp/files.json','w'))
