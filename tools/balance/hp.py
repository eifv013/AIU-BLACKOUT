import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844})
        await pg.goto('http://localhost:8822/index.html');await pg.wait_for_timeout(9000)
        r=await pg.evaluate("""()=>{const out={stages:[],cfg:{damage:CONFIG.damage,agent:AGENTS[agentIndex].id,dmg:AGENTS[agentIndex].dmg,pd:p.damage,eff:effectiveDamageScale(p.damage/CONFIG.damage),eff0:effectiveDamageScale(AGENTS[agentIndex].dmg),effMax:effectiveDamageScale(AGENTS[agentIndex].dmg*2),marks:(()=>{try{return bossSchedule()}catch(e){return String(e)}})()}};
          for(const s of [0,4,9,14,19]){const S=STAGES[s],dur=S.duration;for(const d of [0,2]){const row={s,name:S.name,scale:S.scale,dur,d,hp:{},boss:[]};for(const q of [0,.5,1]){const t=q*dur,pr=enemyPressure(t,dur);const f=(type,base)=>Math.round(base*S.scale*(DIFF[d].hp||DIFF[d].scale)*pr.hp*enemyDurability(type,d,false)*enemyTimeTraits(type,t,dur).hp);row.hp[q]={normal:f('normal',75+15*Math.min(1,t/75)),tank:f('tank',225),elite:f('elite',190)}}
            for(let i=0;i<3;i++){const t=dur*[.33,.66,1][i];row.boss.push(Math.round(campaignBossBaseHp(i,dur)*S.scale*DIFF[d].scale*(1+.2*Math.max(0,dur/600-1))*BOSS_TUNING[d].hp*bossTimeGrowth(t,dur,d)))}out.stages.push(row)}}return out}""")
        json.dump(r,open('/tmp/hp.json','w'),ensure_ascii=False);print(json.dumps(r['cfg'],ensure_ascii=False))
        for row in r['stages']:print(row['s'],row['name'],'난이도',row['d'],'배율',row['scale'],row['dur'],row['hp'],row['boss'])
        await b.close()
asyncio.run(main())
