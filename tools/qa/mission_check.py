"""주간 임무(제로 섹터 4종) 화면 검사(2026-12-26). 가짜 서버. 쓰기: mission_check.py [사진 폴더|-] [폭] [높이]"""
import asyncio,sys,re,pathlib
from playwright.async_api import async_playwright as P
Q=pathlib.Path(__file__).resolve().parent;BOOT=re.search(r'BOOT="""(.*?)"""',(Q/'zero_check.py').read_text(),re.S).group(1)
SH=sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='-' else None;W=int(sys.argv[2]) if len(sys.argv)>2 else 396;H=int(sys.argv[3]) if len(sys.argv)>3 else 858;bad=n=0
def ck(t,ok,d=''):
  global bad,n;n+=1;bad+=not ok;print('통과' if ok else '실패',t,d,flush=True)
SRV="""()=>{const o=cloud.rpc,S=window.__m={n:{z_deep:7,z_hold:12,z_raid:2,z_nem:0},calls:[],wk:0};clockGuard=()=>true;clockUsable=()=>true;gameNow=()=>Date.now();const K={z_deep:{credits:5000},z_hold:{cores:10},z_raid:{alloy:8},z_nem:{credits:5000},z_all:{prisms:10}};
 cloud={...cloud,rpc:async(k,a)=>{if(k==='aiu_zero_week'){S.wk++;return{data:{success:true,week:{...S.n},period:periods().week}}}return o(k,a)}};flushCloud=async()=>true;cloudDirty=false;
 v2Transaction=async(k,p)=>{S.calls.push(p);const st=progression[p.category];st.claims[p.reward]=true;const r=K[p.reward]||{};profile.credits+=r.credits||0;for(const c of['cores','alloy','prisms'])progression[c]=(progression[c]||0)+(r[c]||0);return{}};menu();0}"""
ROW="[...document.querySelectorAll('.msRow')].map(e=>e.querySelector('.msMain b').textContent+' '+e.querySelector('.msNum').textContent+' '+e.querySelector('.msBtn').textContent)"
async def m():
  JUMP="(()=>{const pn=performance.now.bind(performance);performance.now=()=>pn()+70000})()"
  async with P() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=2,is_mobile=True,has_touch=True);er=[];E=g.evaluate;w=g.wait_for_timeout
    g.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]))
    await g.goto('http://localhost:8765/test/index.html',timeout=120000);await w(4000);await E(BOOT,6);await w(600);await E(JUMP);await E(SRV);await w(1200)
    ck('본부 느낌표에 제로 섹터 임무 포함',await E("aiuMissionReady()")>=2 and await E("mode==='menu'"))
    await E("missionMenu('weekly')");await w(600);r=await E(ROW);ck('주간 10줄',len(r)==10,r);ck('횟수 표시',r[5:]==['하강 완료 7 / 7 받기','봉쇄 성공 12 / 12 받기','격전 승리 2 / 5 진행','처형자 처치 0 / 5 진행','제로 섹터 모두 완료 0 / 4 진행'],r[5:]);ck('제목',await E("document.querySelector('.msHead').textContent==='제로 섹터'"))
    ck('넘침 없음',await E("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.msRow *')].every(e=>e.getBoundingClientRect().right<=innerWidth&&(getComputedStyle(e).display==='inline'||!e.clientWidth||e.scrollWidth<=e.clientWidth+1))"))
    if SH:await g.screenshot(path=f'{SH}/m1.png');await E("[...document.querySelectorAll('.msRow')].at(-1).scrollIntoView({block:'center'})");await w(300);await g.screenshot(path=f'{SH}/m2.png')
    ck('마지막 줄이 모두 받기에 안 가림',await E("(()=>{const p=[...document.querySelectorAll('#panel,#panel *')].find(e=>e.scrollHeight>e.clientHeight+4&&/auto|scroll/.test(getComputedStyle(e).overflowY));if(p)p.scrollTop=1e5;return [...document.querySelectorAll('.msRow')].at(-1).getBoundingClientRect().bottom<=document.querySelector('.msAll').getBoundingClientRect().top+1})()"))
    c=await E('[profile.credits,progression.cores]');await E("[...document.querySelectorAll('.msRow')][5].querySelector('.msBtn').click()");await w(500);ck('하나 받기',await E('profile.credits')==c[0]+5000 and await E("document.querySelectorAll('.msRow')[5].classList.contains('done')"))
    await E("(()=>{__m.n={z_deep:9,z_hold:12,z_raid:5,z_nem:5}})()");await E("document.querySelector('.msTab').click()");await w(300)
    await E(JUMP);await E("missionMenu('weekly')");await w(700);await g.click('.msAll');await w(1200);r=await E(ROW);ck('모두 받기, 보너스까지',all(x.endswith('완료') for x in r[5:]) and r[5].startswith('하강 완료 7 / 7') and [x['reward'] for x in await E('__m.calls')][-1]=='z_all',r[5:])
    await E("(()=>{progression.owned=progression.owned.slice(0,2);missionMenu('weekly')})()");await w(300);ck('제로 섹터가 잠겨 있으면 안 보임',await E("document.querySelectorAll('.msRow').length")==5);await E("missionMenu('daily')");await w(200);ck('일일은 그대로',await E("document.querySelectorAll('.msRow').length")==5);ck('화면 오류 0',not er,er[:3]);await b.close()
asyncio.run(m());print(f'{n-bad} / {n} 통과')
