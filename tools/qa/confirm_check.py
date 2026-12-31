"""확인 창이 있는 버튼을 게임 화면마다 전부 눌러, '확인'을 누르면 실제로 이어지는지 검사(2027-01-01 명예 상점 구매가 헛돌던 문제).
   쓰기: python3 tools/qa/confirm_check.py [폭] [높이]"""
import asyncio,re,sys,pathlib
from playwright.async_api import async_playwright as P
B=re.search(r'BOOT="""(.*?)"""',(pathlib.Path(__file__).parent/'zero_check.py').read_text(),re.S).group(1)
W,H=(int(x) for x in (sys.argv[1:3] or (396,858)))
U=sys.argv[3] if len(sys.argv)>3 else 'http://localhost:8765/test/index.html'
S={'명예 상점':'honorShop(menu)','업적':'honorMenu(menu)','보급 일일':"shopMenu('daily')",'보급 주간':"shopMenu('weekly')",'보급 모듈':"shopMenu('module')",'연구':'researchMenu()','심화 연구':'advancedResearchMenu()','개발':'developmentMenu()','본부 시설':'hqMenu(menu)','요원 특성':'personnelMenu(restoreAgent(),0,()=>menu())','무기 개조':'armoryMenu(restoreAgent(),()=>menu())','요원 영입':'recruitMenu(menu)','요원 목록':'agentRoster()','신원':'personnelProfile()'}
SET="""()=>{currentCombatServerMode=()=>'local';clockGuard=()=>true;clockUsable=()=>true;devAllowed=()=>true;gameNow=()=>Date.now();window.__C={ask:0,ok:0};const c=window.confirm;window.confirm=m=>{const r=c(m);r?__C.ok++:__C.ask++;return r};
 profile.credits=9e6;for(const k of['cores','prisms','alloy','tacticalData','residualCore'])progression[k]=9e5;progression.sectorUnlocked=19;honorState().claimed=HONOR_TITLES.map(t=>t[0])}"""
async def m():
  bad=0;n=0
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=await b.new_page(viewport={'width':W,'height':H});er=[];g.on('pageerror',lambda e:er.append(str(e)[:160]))
    await g.goto(U);await g.wait_for_timeout(3500);await g.evaluate(B,6);await g.wait_for_timeout(500);await g.evaluate(SET)
    clr="document.querySelectorAll('#gameDlg,#ad17Pop,#m2Sheet,#cvSheet,#m16Road,#r17Pick,.frameReveal,.premiumReveal').forEach(e=>e.remove())"
    for nm,js in S.items():
      try:await g.evaluate(f"()=>{{{clr};menu();{js};0}}")
      except Exception as e:print('실패',nm,str(e)[:120]);bad+=1;continue
      await g.wait_for_timeout(250);L=await g.evaluate("[...document.querySelectorAll('#panel button')].filter(b=>!b.disabled&&!b.closest('nav')&&b.offsetWidth).length");c=0
      for i in range(min(L,60)):
        await g.evaluate(f"()=>{{{clr};mode==='play'&&(mode='menu');panel.hidden=false;menu();{js};__C.ask=__C.ok=0;0}}");await g.wait_for_timeout(60)
        t=await g.evaluate("i=>{const b=[...document.querySelectorAll('#panel button')].filter(b=>!b.disabled&&!b.closest('nav')&&b.offsetWidth)[i];if(!b)return null;const t=b.textContent.trim().slice(0,30);b.click();return t}",i);await g.wait_for_timeout(90)
        if t is None or not await g.evaluate("__C.ask>0&&!!document.querySelector('#gameDlg .gdOk')"):continue
        c+=1;msg=await g.evaluate("document.querySelector('#gameDlg .gdMsg').textContent.slice(0,40)");await g.evaluate("document.querySelector('#gameDlg .gdOk').click()");await g.wait_for_timeout(120)
        ok=await g.evaluate("__C.ok===1&&__C.ask===1")
        if not ok:bad+=1;print('실패',nm,repr(t),repr(msg),await g.evaluate("JSON.stringify(__C)"))
      n+=c;print('통과' if c else '확인 창 없음',nm,'버튼',L,'확인 창',c)
    # 명예 상점: 서버 방식 그대로(응답 모양은 TEST DB의 실제 aiu_honor_frame_action, aiu_my_honor_status와 같게)
    await g.evaluate("""()=>{currentCombatServerMode=()=>'server';const C={steel:5,archive:5,gold:40},h=honorState();h.frames=['standard'];h.frameSelected='standard';const L=()=>{const f=honorState().frames.reduce((n,x)=>n+(HONOR_FRAMES.find(y=>y[0]===x)?.[3]||0),0);return {earned:1650,spent:f,balance:1650-f,frame_receipt_count:0,title_receipt_count:0}};
      const o=cloud.rpc;window.__buy=[];cloud.rpc=async(n,a)=>{await new Promise(r=>setTimeout(r,120));if(n==='aiu_my_honor_status'){const h=honorState();return {data:{success:true,save_version:cloudVersion,ledger:L(),honor:JSON.parse(JSON.stringify(h)),metrics:Object.fromEntries(Object.keys(honorMetrics()).map(k=>[k,1])),claimable_titles:[],suspended_titles:[]}}}
       if(n==='aiu_honor_frame_action'){__buy.push(a);const f=HONOR_FRAMES.find(x=>x[0]===a.p_frame),d=JSON.parse(JSON.stringify({profile,progression}));if(a.p_expected_version!==cloudVersion)return {error:{message:'Save version conflict'}};d.progression.honor.frames.push(f[0]);const l=L();l.spent+=f[3];l.balance-=f[3];return {data:{success:true,duplicate:false,action:a.p_action,frame_id:f[0],changed:true,merit_spent:f[3],frames:d.progression.honor.frames,frame_selected:'standard',ledger:l,save_data:d,save_version:cloudVersion+1}}}return o(n,a)}}""")
    op=f"()=>{{{clr};menu();honorShop(menu);0}}"
    await g.evaluate(op);await g.wait_for_timeout(500);b0=await g.evaluate("meritBalance()")
    await g.click('.r17Bn.buy >> nth=0');await g.wait_for_timeout(200);await g.click('#gameDlg .gdOk');await g.wait_for_timeout(900);r=await g.evaluate("[honorState().frames.length,meritBalance(),__buy.length,document.querySelector('#gameDlg')?.textContent||'']")
    ok=r==[2,b0-5,1,''];bad+=not ok;print('통과' if ok else '실패','명예 상점 서버 구매',b0,'→',r)
    await g.evaluate(op);await g.wait_for_timeout(500);await g.click('.r17Bn.buy >> nth=0');await g.wait_for_timeout(100);await g.evaluate("honorShop(menu)");await g.wait_for_timeout(300);await g.click('#gameDlg .gdOk');await g.wait_for_timeout(900);r2=await g.evaluate("[honorState().frames.length,__buy.length]");ok=r2==[3,2];bad+=not ok;print('통과' if ok else '실패','확인 창 뒤 화면이 다시 그려져도 구매',r2)
    print('오류',er[:4] if er else 0);print(f'확인 창 {n}곳, 실패 {bad}');await b.close()
  sys.exit(bad>0)
asyncio.run(m())
