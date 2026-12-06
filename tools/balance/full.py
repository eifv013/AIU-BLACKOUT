import asyncio,json,sys
from playwright.async_api import async_playwright
CFG=[('Lv1',1,False,-1),('Lv5 갈래1',5,False,0),('Lv5 갈래2',5,False,1),('Lv5 갈래3',5,False,2),('Lv8 갈래1',8,False,0),('Lv8 갈래2',8,False,1),('Lv8 갈래3',8,False,2),('진화 갈래1',8,True,0),('진화 갈래2',8,True,1),('진화 갈래3',8,True,2)]
async def main():
    N=int(sys.argv[1]);MODE=sys.argv[2]
    async with async_playwright() as pw:
        b=await pw.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
        await pg.goto('http://localhost:8822/index.html');await pg.wait_for_timeout(11000)
        ids=await pg.evaluate("""()=>{document.querySelector('#skLab').style.display='none';window.__en=(n)=>{enemies.length=0;for(let i=0;i<n;i++){try{addEnemy()}catch(_){}}enemies.slice(-n).forEach((e,i)=>{const a=i/n*6.283*3+.3,d=50+(i%6)*24;e.x=p.x+Math.cos(a)*d;e.y=p.y+Math.sin(a)*d;e.hp=e.maxHp=1e9;e.speed=0;e.__x=e.x;e.__y=e.y})};return Object.keys(SKILL_TRAITS)}""")
        res={}
        if MODE=='before':
            await pg.evaluate("()=>{weaponCurve=(id,lv,evo)=>{const b=p.traitsChosen?.[id];return lv>=5&&b!==undefined?(BRANCH_BALANCE[id]?.[b]??1):1};campaignBossBaseHp=campaignBossBaseHp}")
        for w in ids:
            row=[]
            for name,lv,evo,t in CFG:
                r=await pg.evaluate("""async([w,lv,evo,t,N])=>{AIU_SKILL_FX.trait(t);AIU_SKILL_FX.labEquip(w,evo,lv);if(t<0&&p.traitsChosen)delete p.traitsChosen[w];__en(N);hazards.length=0;p.hp=p.maxHp=1e9;const g0=time,w0=performance.now();const iv=setInterval(()=>{for(const e of enemies){if(e.__x!==undefined){e.x=e.__x;e.y=e.__y}}p.hp=1e9},50);await new Promise(r=>{const f=()=>{if(time-g0>=8||performance.now()-w0>45000)r();else requestAnimationFrame(f)};requestAnimationFrame(f)});clearInterval(iv);let d=0;for(const e of enemies){if(e.maxHp===1e9)d+=1e9-e.hp}return Math.round(d/Math.max(.5,time-g0))}""",[w,lv,evo,t,N])
                row.append(r)
            res[w]=row;print(w,row,flush=True);json.dump(res,open(f'/tmp/r5/full_{MODE}_{N}.json','w'))
        await b.close()
asyncio.run(main())
