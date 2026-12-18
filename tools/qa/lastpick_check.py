import asyncio
from playwright.async_api import async_playwright
BOOT="()=>{try{loginMenu=function(){}}catch(_){};document.getElementById('aiuBoot')?.remove();currentCombatServerMode=()=>'local';menu()}"
async def m():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    ctx=await b.new_context(viewport={'width':396,'height':858},device_scale_factor=2,is_mobile=True,has_touch=True)
    pg=await ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(4500)
    await pg.evaluate(BOOT);await pg.wait_for_timeout(500)
    # 챕터2 스테이지2(구역 7)까지 열고 고른 뒤 위험도 1, 출격
    await pg.evaluate("()=>{progression.sectorUnlocked=Math.max(progression.sectorUnlocked||0,8);stageIndex=6;chapterIndex=1;diffIndex=1;setup();0}");await pg.wait_for_timeout(700)
    print('고른 뒤',await pg.evaluate("()=>[stageIndex,diffIndex,localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('aiu-lastpick'))),JSON.stringify(progression.lastPick)]"))
    await pg.evaluate("()=>{start();0}");await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{runBosses=3;kills=2689;end(true);0}");await pg.wait_for_timeout(1500)
    print('클리어 뒤',await pg.evaluate("()=>[stageIndex,diffIndex]"))
    # 다음 접속: 새로 고침
    await pg.reload(wait_until='load');await pg.wait_for_timeout(4500)
    await pg.evaluate("()=>{try{loginMenu=function(){}}catch(_){};document.getElementById('aiuBoot')?.remove();currentCombatServerMode=()=>'local';0}")
    print('다시 접속',await pg.evaluate("()=>[stageIndex,diffIndex,chapterIndex,progression.sectorUnlocked,Object.keys(localStorage).filter(k=>/lastpick/.test(k)).map(k=>k+'='+localStorage.getItem(k))]"))
    await pg.evaluate("()=>{delete progression.lastPick;stageIndex=0;diffIndex=0;__aiuLastPick.restore();0}");print('저장 데이터 없이 기기 기록만',await pg.evaluate("()=>[stageIndex,diffIndex]"))
    await pg.evaluate("()=>{menu();setup();0}");await pg.wait_for_timeout(900);await pg.screenshot(path='tr/lp.png')
    print('화면',await pg.evaluate("()=>document.querySelector('#panel')?.innerText.slice(0,160).replace(/\\n/g,' | ')"))
    print(errs[:3])
    await b.close()
asyncio.run(m())
