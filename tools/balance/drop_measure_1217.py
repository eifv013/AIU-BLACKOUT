import asyncio,json,sys
from playwright.async_api import async_playwright
MIN=float(sys.argv[1]) if len(sys.argv)>1 else 10
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=0.2)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
        await pg.add_init_script(path='/home/claude/aiu-main/tools/codex_video/harness.js')
        await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(6000)
        await pg.evaluate("""()=>{try{loginMenu=function(){}}catch(_){};document.getElementById('aiuBoot')?.remove();progression.owned=AGENTS.map(a=>a.id);menu();setup();start();try{visual.numbers=false;visual.shake=false;visual.sound=false;visual.autoLevel=true}catch(_){}
          window.__C={calls:{},made:{},kills:{},env:{},chest:0};
          const _d=dropFieldItem;dropFieldItem=function(e){const dc=e.type==='boss'?'boss':(e.dropClass||(e.elite?'elite':e.type==='tank'||e.type==='ward'?'heavy':'normal'));__C.calls[dc]=(__C.calls[dc]||0)+1;const n=p.drops.length;const r=_d.apply(this,arguments);if(p.drops.length>n){const id=p.drops[p.drops.length-1].id;__C.made[id]=(__C.made[id]||0)+1}return r};
          return [mode,operationMode,typeof diffIndex!=='undefined'?diffIndex:null,stageIndex]}""")
        await pg.wait_for_timeout(2500);await pg.evaluate("()=>window.__virt(true)")
        out=await pg.evaluate("""(MIN)=>{const t0=time;let st=0,lastMode='';const log=[];
          while(time-t0<MIN*60&&st<MIN*60*75){p.hp=p.maxHp;if(st%120===0){p.damage=Math.max(p.damage,CONFIG.damage*40)}
            if(mode!=='play'){lastMode=mode;const bt=[...document.querySelectorAll('#panel button')].filter(x=>!x.disabled&&x.offsetParent);if(bt.length)bt[0].click()}
            window.__vt+=1000/60;if(mode==='play')update(1/60);else __step(1000/60);st++;
            if(st%3600===0)log.push([Math.round(time-t0),kills,enemies.length,p.drops.length,chests.length,mode,p.level])}
          return {t:Math.round(time-t0),kills,C:__C,drops:p.drops.map(d=>d.id),items:p.items,log,lastMode,policy:fieldDropPolicy(),next:p.nextFieldDrop}}""",MIN)
        print(json.dumps(out,ensure_ascii=False));print(errs[:5]);await b.close()
asyncio.run(main())
