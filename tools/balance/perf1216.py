"""스킬 프레임 부담 측정(2026-12-16). 휴대폰 크기(390x844, 3배 해상도)로 실제 그리기까지 돌려 한 프레임 처리 시간을 잰다.
적 30마리를 세워 두고 스킬 하나만 4초 사용. '빈 화면'(스킬 없음)과 비교한 배수로 본다. 서버용 CPU 그리기라 절대 시간은 휴대폰과 다름(상대 비교용).
사용: python3 perf1216.py <나눔 번호> <전체 나눔 수>"""
import asyncio,json,sys,re
from playwright.async_api import async_playwright
SETUP=re.search(r'SETUP=r"""(.*?)"""',open('/home/claude/aiu-main/tools/balance/dps1216.py').read(),re.S).group(1)
PERF=r"""
window.__perfRun=(s,n,frames)=>{window.__balType='normal';try{operationMode='endless'}catch(_){}for(const k in p.cooldowns)p.cooldowns[k]=1e9;for(let i=0;i<100;i++){if(mode!=='play'){try{mode='play'}catch(_){}}__step(1000/60)}try{fx.length=0;particles.length=0;if(typeof SK!=='undefined'&&SK.list)SK.list.length=0}catch(_){}try{time=20;p.extract=null;p.down=null}catch(_){}
 if(s)__balArm(s);else{p.weapons={};p.fusions={};p.cooldowns={};p.awakened={}}enemies.length=0;const S=__balSpots(n);__balDum(S);const ts=[];let peak=0;
 for(let i=0;i<frames;i++){if(mode!=='play'){try{mode='play'}catch(_){}}if(i%3===0)__balDum(S);const a=Date.now();__step(1000/60);ts.push(Date.now()-a);const c=(typeof fx!=='undefined'?fx.length:0)+(typeof particles!=='undefined'?particles.length:0)+(typeof SK!=='undefined'&&SK.list?SK.list.length:0);if(c>peak)peak=c}
 ts.sort((a,b)=>a-b);const sum=ts.reduce((a,b)=>a+b,0);return [Math.round(sum/ts.length*10)/10,ts[Math.floor(ts.length*.95)],ts[ts.length-1],peak]};0
"""
async def main():
    K=int(sys.argv[1]);N=int(sys.argv[2]);OUT=f'/home/claude/work/bal/perf{sys.argv[3] if len(sys.argv)>3 else ""}_{K}.json'
    async with async_playwright() as pw:
        b=await pw.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=3)
        pg.on('pageerror',lambda e:print('ERR',str(e)[:160],flush=True))
        await pg.add_init_script(path='/home/claude/aiu-main/tools/codex_video/harness.js')
        await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(6000)
        await pg.evaluate(SETUP);await pg.evaluate(PERF);await pg.evaluate("()=>window.__balStart('frost')");await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{window.__virt(true);try{visual.quality='high'}catch(_){}}");await pg.evaluate("()=>window.__perfRun({kind:'basic',id:'rifle',lv:1},30,60)")
        specs=await pg.evaluate("""()=>{const o=[];for(const id of Object.keys(SKILL_TRAITS)){o.push(['기본',id,WEAPONS[id].name,'Lv1',{kind:'basic',id,lv:1}]);for(let b=0;b<3;b++){const bn=(SKILL_TRAITS[id][b]||[])[0]||('갈래'+(b+1));o.push(['진화',id,WEAPONS[id].name,bn,{kind:'basic',id,lv:8,branch:b,evo:true}])}}
          for(const [id,f] of Object.entries(FUSIONS)){if(f.origin127)o.push(['각성',id,f.name,FUSIONS[f.origin127].name,{kind:'awake',id,alv:1,alone:true}]);else o.push(['융합',id,f.name,'',{kind:'fusion',id,lv:5}])}return o}""")
        if len(sys.argv)>3:specs=[s for s in specs if s[0]=='각성']
        res=[]
        for i,sp in enumerate(specs):
            if i%N!=K:continue
            if len(res)%20==0:
                base=await pg.evaluate("()=>window.__perfRun(null,30,120)");res.append(['빈 화면','','','',base]);print('base',base,flush=True)
            try:r=await pg.evaluate("s=>window.__perfRun(s,30,240)",sp[4])
            except Exception as ex:r=[-1,-1,-1,-1];print('FAIL',sp[1],str(ex)[:120],flush=True)
            res.append(sp[:4]+[r]);print(i,sp[0],sp[1],sp[2],sp[3],r,flush=True)
            json.dump(res,open(OUT,'w'),ensure_ascii=False)
        await b.close()
asyncio.run(main())
