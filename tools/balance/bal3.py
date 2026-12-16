"""2026-12-16 스킬 피해 패치용 측정(스킬마다 새 페이지라 앞 스킬 잔여 효과가 섞이지 않음). dps1216.py의 SETUP을 그대로 쓰고, damage()를 감싸 어느 스킬 이름(vfxWeaponContext)으로 들어온 피해인지 함께 센다.
사용: python3 bal2.py <나눔번호> <나눔수> <출력이름> [probe]"""
import asyncio,json,sys,re,os
from playwright.async_api import async_playwright
SRC=open(__file__.replace('bal3.py','dps1216.py'),encoding='utf8').read()
SETUP=re.search(r'SETUP=r"""(.*?)"""',SRC,re.S).group(1)
WRAP=r"""(()=>{if(window.__ctxWrap)return;window.__ctxWrap=1;window.__ctxD={};const _d=damage;damage=function(e,n,c,o){const h0=e&&e.dummy?e.hp:null;const r=_d.apply(this,arguments);if(h0!=null){const k=(typeof vfxWeaponContext!=='undefined'&&vfxWeaponContext)||'_none';__ctxD[k]=(__ctxD[k]||0)+(h0-e.hp)}return r}})();0"""
SPECS="""()=>{const o=[];for(const id of Object.keys(SKILL_TRAITS)){o.push(['기본',id,WEAPONS[id].name,'Lv1',{kind:'basic',id,lv:1}]);for(let b=0;b<3;b++){const bn=(SKILL_TRAITS[id][b]||[])[0]||('갈래'+(b+1));o.push(['Lv8',id,WEAPONS[id].name,bn,{kind:'basic',id,lv:8,branch:b}]);o.push(['진화',id,WEAPONS[id].name,bn,{kind:'basic',id,lv:8,branch:b,evo:true}])}}
          for(const [id,f] of Object.entries(FUSIONS)){if(f.origin127){o.push(['각성만',id,f.name,FUSIONS[f.origin127].name,{kind:'awake',id,alv:1,alone:true}])}else{o.push(['융합5',id,f.name,'',{kind:'fusion',id,lv:5}])}}return o}"""
async def main():
    K=int(sys.argv[1]);N=int(sys.argv[2]);NAME=sys.argv[3];PROBE=sys.argv[4] if len(sys.argv)>4 else ''
    OUT=f'/home/claude/work/bal/{NAME}_{K}.json'
    async with async_playwright() as pw:
        b=await pw.chromium.launch()
        async def fresh():
            pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=0.2)
            pg.on('pageerror',lambda e:print('ERR',str(e)[:160],flush=True))
            await pg.add_init_script(path='/home/claude/aiu-main/tools/codex_video/harness.js')
            await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(4000)
            await pg.evaluate(SETUP);await pg.evaluate("()=>window.__balStart('frost')");await pg.wait_for_timeout(1500);await pg.evaluate("()=>window.__virt(true)");await pg.evaluate("()=>window.__balWarm()")
            if os.environ.get('BAL_MODS'):await pg.evaluate("m=>{applyModuleCombatStats(p,JSON.parse(m),CONFIG,CRIT_CAP,GLOBAL_CD_FLOOR)}",os.environ['BAL_MODS'])
            await pg.evaluate(WRAP);return pg
        pg=await fresh()
        specs=await pg.evaluate(SPECS)
        if PROBE=='FA':specs=[s for s in specs if s[0] in ('융합5','각성만')]
        elif PROBE:specs=[s for s in specs if s[1] in PROBE.split(',')]
        await pg.close()
        res=[]
        for i,sp in enumerate(specs):
            if i%N!=K:continue
            pg=await fresh();row=[];ctx={}
            for n in (1,8,30):
                await pg.evaluate("()=>{window.__ctxD={}}")
                try:row.append(await pg.evaluate("([s,n])=>window.__balRun(s,n,16)",[sp[4],n]))
                except Exception as ex:row.append(-1);print('FAIL',sp[1],str(ex)[:120],flush=True)
                if n==8:ctx=await pg.evaluate("()=>__ctxD")
            await pg.close()
            res.append(sp[:4]+[row,ctx]);print(i,sp[0],sp[1],sp[2],sp[3],row,{k:round(v) for k,v in ctx.items()},flush=True)
            json.dump(res,open(OUT,'w'),ensure_ascii=False)
        await b.close()
asyncio.run(main())
