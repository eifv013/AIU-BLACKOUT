import asyncio,json,re,sys
from playwright.async_api import async_playwright
SRC=open('/home/claude/work/old/fxaudit.py').read()
SETUP=re.search(r'SETUP=r"""(.*?)"""',open('/home/claude/aiu-main/tools/balance/dps1216.py').read(),re.S).group(1)
MAP=json.load(open('/home/claude/work/old/b64map.json'))
INIT=SRC.split('INIT=r"""')[1].split('""".replace')[0].replace('__MAP__',json.dumps({k:{'var':v['var'],'key':v['key']} for k,v in MAP.items()},ensure_ascii=False))
STAGES=[int(x) for x in sys.argv[1].split(',')]
async def main():
  out={}
  async with async_playwright() as pw:
    b=await pw.chromium.launch()
    for st in STAGES:
     for a in sys.argv[2].split(','):
      for _try in range(4):
        pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
        await pg.add_init_script(path='/home/claude/aiu-main/tools/codex_video/harness.js');await pg.add_init_script(INIT);await pg.add_init_script(path='/home/claude/work/old/oldhook.js')
        await pg.goto('http://localhost:8765/test/index.html',wait_until='load');await pg.wait_for_timeout(5000)
        await pg.evaluate(SETUP)
        await pg.evaluate("st=>{try{stageOpen=()=>true;stageIndex=st;operationMode='campaign';diffIndex=0;chapterIndex=Math.floor(st/5)}catch(_){}}",st)
        await pg.evaluate("a=>window.__balStart(a)",a);await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{window.__virt(true);try{visual.quality='high';visual.numbers=false}catch(_){}window.__drawn=new Map()}")
        r=await pg.evaluate("""()=>{let w=0;const tt=time;while(w<2400&&time===tt){if(mode!=="play")mode="play";__step(1000/60);w++}if(time===tt){try{p.extract=null;p.down=null}catch(_){}for(let i=0;i<600&&time===tt;i++){mode="play";__step(1000/60)}}window.__drawn=new Map();const dbg0=[stageIndex,operationMode,w];for(let i=0;i<420;i++){if(mode!=='play')mode='play';p.hp=p.maxHp=1e9;__step(1000/60)}
            for(const t of ['elite','tank','runner','ward','shade'])for(let j=0;j<2;j++)try{addEnemy({type:t,radius:120,angle:Math.random()*6.3})}catch(_){}
            for(let i=0;i<120;i++){if(mode!=='play')mode='play';p.hp=p.maxHp;__step(1000/60)}
            let bm=0;try{gaugeMode=()=>false;const marks=bossSchedule();bm=marks[0];if(Number.isFinite(bm))time=Math.max(time,bm+.1)}catch(e){bm=String(e).slice(0,40)}
            for(let i=0;i<480;i++){if(mode!=='play')mode='play';p.hp=p.maxHp;__step(1000/60)}
            const rs=enemies.filter(e=>e.hp>0).map(e=>[e.type,e.species,e.elite?1:0,e.wave?1:0,e.specialRole||'',e.artifactGuard?1:0]);return [Object.fromEntries(window.__drawn),!!boss,STAGES[stageIndex].name,dbg0.concat([bm,Math.round(time),enemies.length]),window.__old,rs]}""")
        if r[3][2]>=2400 and not r[0]:
          await pg.close();continue
        out[f'{st}:{a}']=r;print(st,a,r[2],'OLD',r[4],flush=True)
        try:
          await pg.screenshot(path=f'/home/claude/work/old/st_{st}_{a}.png')
        except Exception:pass
        await pg.close();break
    await b.close()
  json.dump(out,open(f'/home/claude/work/old/stage_{STAGES[0]}_{sys.argv[2]}.json','w'),ensure_ascii=False)
asyncio.run(main())
