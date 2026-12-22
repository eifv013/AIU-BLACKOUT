"""스킬 312단계 피해 측정(이어 재기 지원). bal3.py와 같은 방식: 스킬마다 새 페이지, damage()를 감싸 어느 스킬 이름으로 들어온 피해인지 함께 셈.
사용: python3 measure.py <이름> [스킬id,스킬id...]   → /home/claude/work/bal/<이름>_*.json
이미 잰 단계는 건너뜀(중간에 끊겨도 다시 실행하면 이어서 잼)."""
import asyncio,json,sys,os,re,glob,subprocess,time
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(HERE+'/../../..')
CFG=json.load(open(HERE+'/config.json'))
OUTD='/home/claude/work/bal'
def ensure_server():
    import urllib.request
    try:urllib.request.urlopen('http://localhost:8765/test/index.html',timeout=5);return
    except Exception:pass
    subprocess.Popen(['python3','-m','http.server','8765'],cwd=ROOT+'/docs',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True);time.sleep(2)
WORKER=r'''
import asyncio,json,sys,re,os
sys.path.insert(0,%r)
from playwright.async_api import async_playwright
B3=open(%r,encoding='utf8').read()
SRC=open(%r,encoding='utf8').read()
SETUP=re.search(r'SETUP=r"""(.*?)"""',SRC,re.S).group(1)
WRAP=re.search(r'WRAP=r"""(.*?)"""',B3,re.S).group(1)
SPECS=open(os.environ['SPECS_JS'],encoding='utf8').read() if os.environ.get('SPECS_JS') else re.search(r'SPECS="""(.*?)"""',B3,re.S).group(1)
K,N,NAME,ONLY,SEC=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],sys.argv[4],int(sys.argv[5])
OUT=f'%s/{NAME}_{K}.json'
async def main():
    res=json.load(open(OUT)) if os.path.exists(OUT) else []
    done={(r[0],r[1],r[3]) for r in res}
    async with async_playwright() as pw:
        b=await pw.chromium.launch()
        async def fresh():
            pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=0.2)
            pg.on('pageerror',lambda e:print('ERR',str(e)[:160],flush=True))
            await pg.add_init_script(path=%r)
            await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(4000)
            await pg.evaluate(SETUP);await pg.evaluate("()=>window.__balStart('frost')");await pg.wait_for_timeout(1500);await pg.evaluate("()=>window.__virt(true)");await pg.evaluate("()=>window.__balWarm()")
            await pg.evaluate(WRAP);return pg
        pg=await fresh();specs=await pg.evaluate(SPECS);await pg.close()
        if ONLY:specs=[s for s in specs if s[1] in ONLY.split(',')]
        for i,sp in enumerate(specs):
            if i%%N!=K or (sp[0],sp[1],sp[3]) in done:continue
            pg=await fresh();row=[];ctx={}
            for n in (1,8,30):
                await pg.evaluate("()=>{window.__ctxD={}}")
                try:row.append(await pg.evaluate("([s,n,t])=>window.__balRun(s,n,t)",[sp[4],n,SEC]))
                except Exception as ex:row.append(-1);print('FAIL',sp[1],str(ex)[:120],flush=True)
                if n==8:ctx=await pg.evaluate("()=>__ctxD")
            await pg.close()
            res.append(sp[:4]+[row,ctx]);print(i,sp[0],sp[1],sp[2],sp[3],row,flush=True)
            json.dump(res,open(OUT,'w'),ensure_ascii=False)
        await b.close()
asyncio.run(main())
'''
def main():
    name=sys.argv[1];only=sys.argv[2] if len(sys.argv)>2 else ''
    os.makedirs(OUTD,exist_ok=True);ensure_server()
    import shutil
    tp=f'{OUTD}/{name}_T.json'
    if not os.path.exists(tp):shutil.copy(HERE+'/../skillbal_1216.json',tp)  # 이 측정에 쓰인 배율(분석 기준)
    code=WORKER%(HERE,HERE+'/../bal3.py',HERE+'/../dps1216.py',OUTD,ROOT+'/tools/codex_video/harness.js')
    wp=OUTD+'/_measure_worker.py';open(wp,'w').write(code)
    n=CFG['workers'];ps=[subprocess.Popen(['python3',wp,str(k),str(n),name,only,str(CFG['seconds'])],stdout=open(f'{OUTD}/{name}{k}.log','a'),stderr=subprocess.STDOUT) for k in range(n)]
    for p in ps:p.wait()
    rows=[];[rows.extend(json.load(open(f))) for f in sorted(glob.glob(f'{OUTD}/{name}_[0-9]*.json'))]
    print('측정 완료',len(rows),'단계')
if __name__=='__main__':main()
