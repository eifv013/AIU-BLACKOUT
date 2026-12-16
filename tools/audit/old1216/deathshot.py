import asyncio,json,re
from playwright.async_api import async_playwright
SRC=open('/home/claude/work/old/fxaudit.py').read()
SETUP=re.search(r'SETUP=r"""(.*?)"""',open('/home/claude/aiu-main/tools/balance/dps1216.py').read(),re.S).group(1)
MAP=json.load(open('/home/claude/work/old/b64map.json'))
INIT=SRC.split('INIT=r"""')[1].split('""".replace')[0].replace('__MAP__',json.dumps({k:{'var':v['var'],'key':v['key']} for k,v in MAP.items()},ensure_ascii=False))
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch()
    for _ in range(6):
      pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
      await pg.add_init_script(path='/home/claude/aiu-main/tools/codex_video/harness.js');await pg.add_init_script(INIT)
      await pg.goto('http://localhost:8765/test/index.html',wait_until='load');await pg.wait_for_timeout(5000)
      await pg.evaluate(SETUP);await pg.evaluate("()=>{stageOpen=()=>true;stageIndex=1;operationMode='campaign';diffIndex=0}")
      await pg.evaluate("()=>window.__balStart('vesper')");await pg.wait_for_timeout(2500)
      await pg.evaluate("()=>{window.__virt(true);try{visual.numbers=false}catch(_){}}")
      ok=await pg.evaluate("""()=>{let w=0;const tt=time;while(w<2400&&time===tt){if(mode!=="play")mode="play";__step(1000/60);w++}if(time===tt){try{p.extract=null;p.down=null}catch(_){}for(let i=0;i<600&&time===tt;i++){mode="play";__step(1000/60)}}if(time===tt)return false;
        p.weapons={};p.fusions={};p.cooldowns={};for(let i=0;i<30;i++){mode='play';p.hp=p.maxHp=1e9;__step(1000/60)}enemies.length=0;
        const L=[];for(let k=0;k<6;k++){const e=addEnemy({type:k<4?'normal':'elite',angle:k*1.05,radius:70});if(e){e.speed=0;L.push(e)}}
        for(let i=0;i<20;i++){mode='play';__step(1000/60)}
        for(const e of L)try{damage(e,1e9,'#fff')}catch(_){e.hp=0}
        for(let i=0;i<9;i++){mode='play';__step(1000/60)}return true}""")
      if ok:
        await pg.evaluate("()=>{try{cameraZoom=1.6}catch(_){}}")
        await pg.screenshot(path='/home/claude/work/old/death.png');print('ok');await pg.close();break
      await pg.close()
    await b.close()
asyncio.run(main())
