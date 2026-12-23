"""출석체크 검사(2026-12-23). ui/ 폴더를 막아 앱과 같은 조건. 로컬 모드 전체 흐름 + 가짜 서버로 성공, 거절, 계정 바뀜, 자정.  쓰기: attend_check.py [사진 폴더] [폭] [높이]"""
import asyncio,sys,json
from playwright.async_api import async_playwright
SH=sys.argv[1] if len(sys.argv)>1 else None;W=int(sys.argv[2]) if len(sys.argv)>2 else 396;H=int(sys.argv[3]) if len(sys.argv)>3 else 858
BOOT="()=>{try{loginMenu=function(){}}catch(_){};document.getElementById('aiuBoot')?.remove();currentCombatServerMode=()=>'local';progression.prisms=257;progression.moduleTickets=0;profile.credits=5000;menu()}"
bad=0;cnt=0
def ck(n,ok,d=''):
  global bad,cnt;cnt+=1;bad+=not ok;print('통과' if ok else '실패',n,d)
OVER="""()=>{const o=[];const w=document.querySelector('#att23 .w').getBoundingClientRect();if(w.left<0||w.right>innerWidth+.5||w.top<0||w.bottom>innerHeight+.5)o.push('창이 화면 밖 '+[w.left,w.top,w.right,w.bottom].map(Math.round));
 document.querySelectorAll('#att23 .gr .tl, #att23 .btn, #att23 .pass>span, #att23 .wk button').forEach(t=>{const q=t.getBoundingClientRect();if(t.scrollWidth>t.clientWidth+1)o.push('글 넘침 '+t.innerText.replace(/\\s+/g,' '));t.querySelectorAll('.nn,.am,u,.pr,.pz').forEach(x=>{const r=document.createRange();r.selectNodeContents(x);const b=r.getBoundingClientRect();if(b.width&&(b.left<q.left-1||b.right>q.right+1||b.bottom>q.bottom+1))o.push('칸 밖 글 '+x.textContent)})});
 document.querySelectorAll('#att23 img').forEach(i=>{if(!i.complete||!i.naturalWidth)o.push('그림 깨짐 '+i.outerHTML.slice(0,60));const r=i.getBoundingClientRect();if(r.width>90)o.push('그림 큼 '+r.width)});return o}"""
async def m():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=2,is_mobile=True,has_touch=True)
    er=[];pg.on('pageerror',lambda e:er.append(str(e)[:200]))
    await pg.route('**/test/ui/**',lambda r:r.abort());await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(4000);E=pg.evaluate
    w=lambda t=350:pg.wait_for_timeout(t)
    async def shot(n):
      if SH:await w(500);await pg.screenshot(path=f'{SH}/{n}.png')
    # 12일째, 5·8·9일 못 받음
    seed="(a)=>{localStorage.setItem('aiu-attend-v1',JSON.stringify({start:new Date(Date.now()+9*36e5-a.t*864e5+864e5).toISOString().slice(0,10),got:a.g}));0}"
    await E(seed,{'t':12,'g':[1,2,3,4,6,7,10,11]});await E(BOOT);await w(700)
    ck('본부 아이콘과 느낌표',await E("!!document.querySelector('.at23B .at23D')"))
    ck('본부 아이콘 화면 안, 제목과 안 겹침',await E("(()=>{const t=document.querySelector('.hqTools').getBoundingClientRect(),h=document.querySelector('.hqBrand h1');const r=document.createRange();r.selectNodeContents(h);const q=r.getBoundingClientRect();return t.right<=innerWidth&&(q.right<=t.left+1||q.top>=t.bottom-1)})()"),str(await E("[...document.querySelectorAll('.hqTool')].map(b=>Math.round(b.getBoundingClientRect().left))")))
    await shot('a0_hq');await pg.click('.at23B');await w(600)
    ck('창 열림, 2주',await E("document.querySelector('#att23 .wk .on')?.textContent.startsWith('2주')"));o=await E(OVER);ck('2주 넘침 없음',not o,o);await shot('a1_open')
    for i in (0,2,3):
      await pg.click(f'#att23 [data-w="{i}"]');await w(150);o=await E(OVER);ck(f'{i+1}주 넘침 없음',not o,o);await shot(f'a2_w{i+1}')
    await pg.click('#att23 [data-a="info"]');await w();ck('가격표',await E("document.querySelectorAll('#att23 .inP tr').length===5"));await shot('a3_info');await pg.click('#att23 [data-a="x"]');ck('가격표 닫힘',not await E("!!document.querySelector('.inP')"))
    await pg.click('#att23 [data-w="1"]');P=lambda:E("progression.prisms")
    await pg.click('#att23 .gr [data-d="13"]');await w(200);ck('아직 못 받는 날은 반응 없음',await E("!window.aiuAttend.get().got.has(13)&&!document.querySelector('.paBox')"))
    c0=await E("progression.tacticalData||0")
    await pg.click('#att23 .gr [data-d="12"]');await w();ck('오늘 바로 받음(창 없음)',await E("window.aiuAttend.get().got.has(12)&&!document.querySelector('.paBox')"));ck('합금 20 지급',await E("progression.alloy")>=20);ck('다음 보상 시간',await E("/^\\d\\d:\\d\\d:\\d\\d$/.test(document.querySelector('#att23 .tm').textContent)"))
    await pg.click('#att23 .gr [data-d="8"]');await w();ck('출석 보충 확인 창이 위에 뜸',await E("(()=>{const b=document.querySelector('.paGo');if(!b)return false;const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))})()"),await E("document.querySelector('.paBox')?.innerText.replace(/\\s+/g,' ')"));await shot('a4_ask')
    a=await P();await pg.click('.paNo');await w();ck('취소하면 그대로',await P()==a and await E("!window.aiuAttend.get().got.has(8)"))
    cr=await E("profile.credits");await pg.click('#att23 .gr [data-d="8"]');await w();await pg.click('.paGo');await w();ck('8일 30 프리즘, 크레딧 15,000',await P()==a-30 and await E("profile.credits")==cr+15000,f'{a}→{await P()}')
    ck('남은 날 가격 20으로 내려감',await E("document.querySelector('#att23 .gr [data-d=\"9\"] .pr').textContent.trim()")=='20')
    a=await P();await pg.click('#att23 [data-a="all"]');await w();await shot('a5_all');await pg.click('.paGo');await w(500);ck('모두 보충 30(20+10)',await P()==a-30,f'{a}→{await P()}');ck('8시간 가속권 0→0, 에테르, 합금',await E("window.aiuAttend.get().got.size===12"))
    await shot('a6_done');await pg.click('#att23 [data-a="close"]');await w();ck('닫으면 느낌표 없음',not await E("!!document.querySelector('.at23D')"))
    # 프리즘 부족
    await E(seed,{'t':12,'g':[]});await E("progression.prisms=5;menu();0");await pg.click('.at23B');await w(500);ck('11일 못 받음 합계 450',(await E("document.querySelector('#att23 [data-a=\"all\"]').innerText.replace(/\\s+/g,' ')")).endswith('450'));o=await E(OVER);ck('못 받은 날 많을 때 넘침 없음',not o,o);await shot('a7_many')
    await pg.click('#att23 .gr [data-d="8"]');await w();ck('부족 창',await E("document.getElementById('gameDlg')?.innerText.includes('프리즘 부족')") and await P()==5);await shot('a8_lack')
    await E("[...document.querySelectorAll('#gameDlg button')].find(b=>b.textContent==='프리즘 충전').click();0");await w(600);await shot('a9_charge');ck('프리즘 충전 화면이 보임(출석 창 닫힘)',await E("!document.getElementById('att23')&&mode==='shop'"))
    # 모든 보상 지급: 28일 모두
    await E(seed,{'t':28,'g':[]});await E("progression.prisms=5000;progression.alloy=0;progression.cores=0;progression.tacticalData=0;progression.residualCore=0;progression.moduleTickets=0;profile.credits=0;mod2LocalState();progression.mod2.parts=0;devState().tickets={'1':0,'3':0,'8':0,'24':0};menu();0");await pg.click('.at23B');await w(500)
    await pg.click('#att23 [data-a="all"]');await w();await pg.click('.paGo');await w(500);await pg.click('#att23 .two [data-d="28"]');await w(400)
    r=await E("[profile.credits,progression.cores,progression.mod2.parts,devState().tickets['8'],devState().tickets['24'],progression.alloy,progression.tacticalData,progression.residualCore,progression.moduleTickets,progression.prisms]")
    ck('28일 전체 지급 합계',r==[75000,75,1250,4,1,90,50,45,15,5000-1250+50],r);ck('28일에는 패스 줄 없음',not await E("!!document.querySelector('#att23 .pass')"));await shot('b1_28');await pg.click('#att23 [data-a="close"]')
    await E(seed,{'t':29,'g':[1]});await E("menu();0");await pg.click('.at23B');await w(400);ck('29일째는 새 주기 1일',await E("window.aiuAttend.get().today===1&&window.aiuAttend.get().got.size===0"));await pg.click('#att23',position={'x':3,'y':3});await w(200);ck('바깥 누르면 닫힘',not await E("!!document.getElementById('att23')"))
    # 패스 화면, 임무 화면 이동
    await pg.click('.at23B');await w(400);await pg.click('#att23 [data-a="pass"]');await w(500);ck('패스 → 보급 패스 화면',await E("mode==='shop'&&!document.getElementById('att23')&&/패스/.test(panel.innerText)"))
    # 가짜 서버
    await E("""()=>{window.__f={fail:'',calls:[],s:{today:12,claimed:[1,2,3,4,5,6,7,9,10,11],pass:true,mission_done:4,mission_total:4,left:40000,rewards:window.aiuAttend.get().rewards}};
      currentCombatServerMode=()=>'server';cloudUser={id:'u1'};cloudReady=true;cloudVersion=5;cloudDirty=false;cloudBusy=false;const F=window.__f;
      cloud={rpc:async(n,a)=>{F.calls.push([n,a]);await new Promise(r=>setTimeout(r,400));if(n==='aiu_attendance_status')return {data:{success:true,...F.s}};if(n!=='aiu_attendance_claim')return {error:{message:'x'}};if(F.fail)return {error:{message:F.fail}};F.s.claimed.push(...a.p_days);const d={profile:{...profile},progression:JSON.parse(JSON.stringify(progression))};d.progression.prisms-=a.p_price;return {data:{success:true,save_data:d,save_version:a.p_version+1,status:{success:true,...F.s}}}}};document.getElementById('gameDlg')?.remove();menu();0}""");await w(900)
    await pg.click('.at23B');await w(700);ck('서버: 패스 있음, 다음날 보상 받기',await E("document.querySelector('#att23 .pass')?.innerText.includes('다음날 보상 받기')"));o=await E(OVER);ck('패스 있음 넘침 없음',not o,o);await shot('c1_pass')
    await pg.click('#att23 .pass [data-d="13"]');await w(60);ck('서버 응답 전에 바로 받은 표시',await E("!!document.querySelector('#att23 [data-d=\"13\"].got')"));await w(700);ck('서버에 보낸 값',await E("JSON.stringify(window.__f.calls.filter(c=>c[0]=='aiu_attendance_claim').at(-1)[1])")=='{"p_days":[13],"p_price":0,"p_version":5}' and await E("cloudVersion")==6)
    await E("window.__f.fail='Already claimed';0");await pg.click('#att23 .gr [data-d="12"]');await w(1300);ck('서버 거절: 되돌리고 이유 알림',await E("!window.aiuAttend.get().got.has(12)&&document.querySelector('.ad17Toast')?.textContent==='이미 받은 보상이에요'"));ck('거절 뒤 다시 누를 수 있음',not await E("cloudBusy"))
    await E("window.__f.fail='';0");a=await P();await pg.click('#att23 .gr [data-d="8"]');await w();await pg.click('.paGo');await w(900);ck('서버: 8일 10 프리즘',await P()==a-10)
    await pg.dblclick('#att23 .two .btn[data-d="12"]');await w(1000);ck('두 번 눌러도 한 번만 보냄',await E("window.__f.calls.filter(c=>c[0]=='aiu_attendance_claim'&&c[1].p_days[0]===12).length")==2)
    await E("window.__f.s.pass=true;window.__f.s.mission_done=2;0");await pg.click('#att23 [data-a="close"]');await w(300);await pg.click('.at23B');await w(700);await E("window.__f.s={...window.__f.s,today:14,claimed:window.__f.s.claimed,left:1};window.aiuAttend.load();0");await w(2600);ck('자정 지나면 새 날짜로',await E("window.aiuAttend.get().today")==14);await shot('c2_mission')
    ck('임무 버튼',await E("document.querySelector('#att23 [data-a=\"mission\"]')?.textContent==='임무'"));await pg.click('#att23 [data-a="close"]');await w(300)
    await E("cloudUser={id:'u2'};window.__f.s={...window.__f.s,today:1,claimed:[]};menu();0");await w(700);ck('계정 바뀌면 새로 읽음',await E("window.aiuAttend.get().today")==1)
    ck('스크립트 오류 없음',not er,er);await b.close()
  print(f'출석체크 검사 {W}x{H}: {cnt-bad}/{cnt}');sys.exit(bool(bad))
asyncio.run(m())
