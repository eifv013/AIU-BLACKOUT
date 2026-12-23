"""프리즘을 쓰는 버튼마다 확인 창이 뜨는지, 취소하면 안 빠지는지, 확인하면 정확히 빠지는지 검사. ui/ 폴더를 막아 앱과 같은 조건으로 본다."""
import asyncio,sys,os
from playwright.async_api import async_playwright
BOOT="()=>{try{loginMenu=function(){}}catch(_){};document.getElementById('aiuBoot')?.remove();currentCombatServerMode=()=>'local';progression.prisms=1000;progression.moduleTickets=0;progression.cores=500;profile.credits=500000;menu()}"
bad=0
def ck(n,ok,d=''):
  global bad;bad+=not ok;print('통과' if ok else '실패',n,d)
SH=sys.argv[1] if len(sys.argv)>1 else None
async def m():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page(viewport={'width':396,'height':858},device_scale_factor=2,is_mobile=True,has_touch=True)
    er=[];pg.on('pageerror',lambda e:er.append(str(e)[:200]))
    await pg.route('**/test/ui/**',lambda r:r.abort());await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(4500);E=pg.evaluate
    await E(BOOT);await pg.wait_for_timeout(500)
    P=lambda:E("progression.prisms");W=lambda:E("!!document.querySelector('#gameDlg .paBox')")
    async def three(name,click,cost,shot=None):
      a=await P();await E(click);await pg.wait_for_timeout(500);w=await W();t=await E("document.querySelector('#gameDlg .paBox')?.innerText.replace(/\\s+/g,' ')||''")
      if shot and SH:await pg.wait_for_timeout(300);await pg.screenshot(path=f'{SH}/{shot}.png')
      ck(name+' 확인 창',w,t);ck(name+' 그림 정상',await E("[...document.querySelectorAll('#gameDlg img')].every(i=>i.complete&&i.naturalWidth>0)&&!!document.querySelector('#gameDlg .paIc img,#gameDlg .paIc svg')"))
      if not w:return
      ck(name+' 누르기 전에는 안 빠짐',await P()==a);await pg.click('#gameDlg .paNo');await pg.wait_for_timeout(300);ck(name+' 취소하면 그대로',await P()==a and not await W())
      await E(click);await pg.wait_for_timeout(400);await pg.click('#gameDlg .paGo');await pg.wait_for_timeout(900);ck(name+f' 확인하면 {cost} 빠짐',await P()==a-cost,f'{a} → {await P()}')
    go="[...document.querySelectorAll('nav button')].find(b=>b.textContent.includes('%s')).click();"
    # 보급 > 주간(프리즘 상품), 모듈(뽑기권)
    await E("()=>{%s;0}"%(go%'보급'));await pg.wait_for_timeout(700)
    tab=lambda t:E("(t)=>{[...document.querySelectorAll('#panel .svRail button')].find(b=>b.textContent.includes(t)).click();0}",t)
    tile=lambda t:"()=>{const x=[...document.querySelectorAll('#panel .svT')].find(e=>e.querySelector('b').textContent.trim()==='%s');(x.querySelector('button')||x).click();0}"%t
    await tab('주간');await pg.wait_for_timeout(600)
    for n,c in (('크레딧 교환',5),('전술 지원 패키지',8),('8시간 성장 가속권',15),('24시간 성장 가속권',40)):await three('주간 '+n,tile(n),c,'shop' if c==8 else None)
    a=await P();await E(tile('에테르 교환'));await pg.wait_for_timeout(400);ck('크레딧 상품은 원래 확인 창 그대로',await E("!!document.querySelector('#gameDlg')&&!document.querySelector('.paBox')"));await E("document.getElementById('gameDlg')?.remove()")
    await tab('모듈');await pg.wait_for_timeout(600)
    for n,c in ((1,30),(10,270)):
      k=await E("progression.moduleTickets||0");await three(f'모듈 뽑기권 {n}장',tile(f'모듈 뽑기권 {n}장'),c,'ticket' if n==10 else None);ck(f'뽑기권 {n}장 들어옴',await E("progression.moduleTickets")==k+n)
    # 모듈 각인
    await E("()=>{progression.moduleTickets=0;progression.prisms=1000;%s;0}"%(go%'모듈'));await pg.wait_for_timeout(700)
    await E("()=>{[...document.querySelectorAll('#panel .m16Tabs button,#panel .m2Pg2 button,#panel button')].find(b=>/^각인/.test(b.textContent.trim())).click();0}");await pg.wait_for_timeout(700)
    ten="()=>{document.querySelector('#panel .m2GaB .ten').click();0}"
    await three('모듈 각인 10회',ten,270,'gacha')
    await pg.wait_for_timeout(1500);await E("()=>{document.querySelectorAll('body>div').forEach(d=>{if(+getComputedStyle(d).zIndex>8000)d.remove()});progression.moduleTickets=10;%s;0}"%(go%'요원'));await pg.wait_for_timeout(500);await E("()=>{%s;0}"%(go%'모듈'));await pg.wait_for_timeout(600);await E("()=>{const b=[...document.querySelectorAll('#panel button')].find(b=>/^각인/.test(b.textContent.trim()));b&&b.click();0}");await pg.wait_for_timeout(600)
    a=await P();await E(ten);await pg.wait_for_timeout(700);ck('뽑기권으로 각인하면 확인 창 없음',not await W() and await P()==a and await E("progression.moduleTickets")==0)
    # 부족할 때
    r=await E("async()=>{document.getElementById('gameDlg')?.remove();progression.prisms=5;const v=await aiuPrismAsk('시험',30);const t=document.querySelector('#gameDlg')?.innerText||'';document.getElementById('gameDlg')?.remove();return [v,t.includes('프리즘 부족')]}");ck('부족하면 충전 창',r==[False,True],str(r))
    r=await E("async()=>{progression.prisms=100;const q=aiuPrismAsk('시험',30);document.getElementById('gameDlg').click();return [await q,!!document.getElementById('gameDlg')]}");ck('바깥을 누르면 취소',r==[False,False],str(r))
    # 코드 전체: 프리즘을 쓰는 서버 호출과 차감 앞에 확인이 있는지
    s=open('docs/test/index.html',encoding='utf8').read()
    for k in ("'aiu_module_ticket_buy_r132'","act('gacha',n)","act('purchase')","'aiu_tactical_module_accelerate'","'aiu_tactical_module_unlock'","request('nickname',{new_nickname:n})"):
      i=s.find(k);q=s[max(0,i-900):i];ck('확인 있음 '+k,i>0 and ('aiuPrismAsk' in q or 'confirm(' in q))
    ck('오류 없음',not er,str(er[:3]));await b.close()
  print('실패',bad);sys.exit(1 if bad else 0)
asyncio.run(m())
