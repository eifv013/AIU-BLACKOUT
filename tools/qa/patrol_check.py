"""순찰 검사(2026-12-25). 가짜 서버로 본부 요원 칸: 현장, 쉼터, 받기, 광고, 메뉴 이동, 제로 섹터, 전투. 쓰기: patrol_check.py [사진 폴더|-] [폭] [높이]  (ZAPP=1 앱 조건)"""
import asyncio,sys,re,pathlib,os
from playwright.async_api import async_playwright as P
Q=pathlib.Path(__file__).resolve().parent;BOOT=re.search(r'BOOT="""(.*?)"""',(Q/'zero_check.py').read_text(),re.S).group(1)
SH=sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='-' else None;W=int(sys.argv[2]) if len(sys.argv)>2 else 396;H=int(sys.argv[3]) if len(sys.argv)>3 else 858;bad=n=0
def ck(t,ok,d=''):
  global bad,n;n+=1;bad+=not ok;print('통과' if ok else '실패',t,d,flush=True)
SRV="""()=>{const o=cloud.rpc,S=window.__p={sec:15120,used:0,calls:[],fail:0,get at(){return this._a??=performance.now()},set at(v){this._a=v}};const it=s=>({credits:Math.floor(s/3600*560),cores:Math.floor(s/7200),parts:Math.floor(s/600),alloy:Math.floor(s/7200),tacticalData:Math.floor(s/7200),residualCore:Math.floor(s/7200)});
 const now=()=>Math.min(28800,Math.floor(S.sec+(performance.now()-S.at)/1000)),st=()=>({success:true,counts:{patrol:S.used},total:0,steps:[],patrol:{sec:now(),cap:28800,rate:560,credits:0,cores:0,items:it(now()),ad:it(7200)}});
 const pay=i=>{const d={profile:{...profile,credits:profile.credits+i.credits},progression:JSON.parse(JSON.stringify(progression))};for(const k of['cores','alloy','tacticalData','residualCore'])d.progression[k]=(d.progression[k]||0)+i[k];return{success:true,items:i,save_data:d,save_version:cloudVersion+1}};
 validCloudSave=()=>true;cloud={...cloud,rpc:async(n,a)=>{if(n==='aiu_ad_status_r137')return{data:st()};if(n==='aiu_patrol_claim_r137'){S.calls.push(n);await new Promise(r=>setTimeout(r,250));if(S.fail)return{error:{message:'network'}};const i=it(now());if(now()<600)return{error:{message:'Patrol not ready'}};S.sec=0;S.at=performance.now();return{data:{...pay(i),status:st()}}}if(n==='aiu_ad_claim_r137'){S.calls.push(n+a.p_kind);if(S.used)return{error:{message:'Ad limit reached'}};S.used=1;return{data:{...pay(it(7200)),status:st()}}}return o(n,a)}};aiuPatrol.drop();aiuPatrol.sync(true);menu();0}"""
GEO="""()=>{const B=[],W=innerWidth,c=document.querySelector('.ptA');c.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;if(r.left<-1||r.right>W+1)B.push('밖 '+e.className);if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&e.clientWidth)B.push('넘침 '+e.className+e.textContent.slice(0,12))});const T=[...c.querySelectorAll('.ptBt,.ptR>span,.ptW,.ptN div>b,.ptN div>small')].map(e=>[e.className||e.tagName,e.getBoundingClientRect()]);for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i][1],b=T[j][1];if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)B.push(T[i][0]+' x '+T[j][0])}const r=document.querySelector('.hqRedesign');if(r.scrollHeight>r.clientHeight+1)B.push('본부 스크롤 '+r.scrollHeight+'/'+r.clientHeight);if(document.documentElement.scrollWidth>W)B.push('가로');const d=document.querySelector('.hqDock').getBoundingClientRect();if(d.bottom>innerHeight)B.push('메뉴 잘림');for(const i of document.querySelectorAll('.hqRedesign img'))if(i.complete&&!i.naturalWidth&&i.src)B.push('깨짐 '+i.src.slice(-40));return B}"""
async def m():
  async with P() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=2,is_mobile=True,has_touch=True);er=[];miss=set()
    g.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));g.on('console',lambda c:('patrol' in c.text or 'zero' in c.text) and er.append(c.text[:300]));g.on('response',lambda r:r.status>=400 and miss.add(r.url[-50:]));E=g.evaluate;w=g.wait_for_timeout;loc=[]
    if os.environ.get('ZAPP'):
      D=Q.parents[1]/'docs/test'
      async def srv(r):
        f=D/r.request.url.split('/AIU-BLACKOUT/test/')[1].split('?')[0];await (r.fulfill(path=str(f),headers={'Access-Control-Allow-Origin':'*'}) if f.is_file() else r.fulfill(status=404,headers={'Access-Control-Allow-Origin':'*'}))
      async def no(r):loc.append(r.request.url);await r.abort()
      await g.route(re.compile('eifv013.github.io/AIU-BLACKOUT/test/'),srv);await g.route(re.compile(r'localhost:8765/test/(map|hud|fx|deep|audio)/'),no);await g.add_init_script('window.AIU_FORCE_APP=1')
    # 앱의 진동, 메인 음악 기능은 안쪽 창에도 똑같이 들어감: 누가 불렀는지 적어 둠
    await g.add_init_script("""(()=>{const I=window!==window.top,L=k=>(...a)=>{try{(window.top.__nat||(window.top.__nat=[])).push([I?'안쪽':'본부',k,...a])}catch(_){}return true};window.AIUHaptics={tap:L('tap'),vibrate:L('vibrate'),cancel:L('cancel')};window.AIUTitleAudio={update:L('bgm')};Navigator.prototype.vibrate=L('nav')})()""")
    cd=await g.context.new_cdp_session(g);inset=lambda t,b:cd.send('Emulation.setSafeAreaInsetsOverride',{'insets':{'top':t,'bottom':b}});await inset(36,24)
    async def shot(k):
      if SH:await g.screenshot(path=f'{SH}/{k}.png')
    S=lambda k:E(f'aiuPatrol.s.{k}')
    async def until(js,t=40):
      for _ in range(int(t/.2)):
        await w(200)
        if await E(js):return True
      return False
    await g.goto('http://localhost:8765/test/index.html',timeout=120000);await w(4000);await E(BOOT,6);await E(SRV);await w(900);await shot('p0_load');ck('불러오는 동안에도 칸이 보임',await E("!!document.querySelector('.ptA .ptC')") and await E("aiuPatrol.s.B?.rate")==560);ck('배치',not(d:=await E(GEO)),d);ck('예전 순찰 카드 없음',await E("!document.querySelector('.ad17Card')&&document.querySelectorAll('.hqCards>*').length===2"))
    ok=await until('aiuPatrol.s.live&&aiuPatrol.s.fade>=1');ck('현장 전투 시작',ok,await E('JSON.stringify(aiuPatrol.s)'));await w(3500);await shot('p1_field')
    F=lambda s:E("document.querySelector('#ptF').contentWindow."+s);k0=await F('__field.s.kills');await until(f"document.querySelector('#ptF').contentWindow.__field.s.kills>{k0}",25);k1=await F('__field.s.kills');ck('몬스터를 잡고 있음',k1>k0,f'{k0}→{k1}');ck('현장은 저장과 로그인을 못 건드림',await E("(()=>{const f=document.querySelector('#ptF').contentWindow;f.localStorage.setItem('zz-test','1');return localStorage.getItem('zz-test')===null&&document.querySelector('#ptF').contentWindow.AIU_ZERO===1})()"));ck('본부는 그대로 본부',await E("mode==='menu'&&p===null"))
    await w(9000);N=await E("__nat||[]");ck('순찰이 진동과 메인 음악을 안 건드림',not[x for x in N if x[0]=='안쪽'],[x for x in N if x[0]=='안쪽'][:6]);B=[x for x in N if x[1]=='bgm'];ck('본부 음악 켜져 있음',B and B[-1][0]=='본부' and B[-1][2] is True,B[-3:]);ck('본부에서 진동 없음',not[x for x in N if x[1] in('vibrate','nav') and x[-1]!=0],N[-4:])
    for a,z in((0,0),(24,0),(44,48)):
      await inset(a,z);await w(400);ck(f'위 {a} 아래 {z} 여백에서 스크롤 없음',await E("[...document.querySelectorAll('#panel,.hqRedesign')].concat(document.scrollingElement).every(e=>e.scrollHeight<=e.clientHeight+1)"))
    await inset(36,24);await w(400)
    t=await E("document.querySelector('.ptT b').textContent");ck('시간 표시',t=='04:12',t)
    # 광고
    c0=await E('[profile.credits,progression.alloy||0]');await g.click('.ptAd');await w(4200);await shot('p2_ad');await w(1800);c1=await E('[profile.credits,progression.alloy||0]');ck('광고 2시간',c1[0]==c0[0]+1120 and c1[1]==c0[1]+1 and await E("document.querySelector('.ptAd').disabled"),[c0,c1])
    # 요원 변경과 메뉴 이동: 현장이 멈췄다가 바뀐 요원으로
    await g.click('.ptSw');await w(900);ck('요원 변경 누르면 요원 화면',await E("mode!=='menu'||!document.querySelector('.ptA')"));k0=await F('__field.s.kills');x0=await F('__field.s.x');await w(1500);ck('다른 메뉴에서는 현장 멈춤',await F('__field.s.x')==x0 and await F('__off')==1)
    await E("(()=>{agentIndex=2;progression.selectedAgent=AGENTS[2].id;menu()})()");ok=await until('aiuPatrol.s.live&&aiuPatrol.s.fade>=1',15);ck('돌아오면 바뀐 요원으로 순찰',ok and await E("document.querySelector('.ptN b').textContent===AGENTS[2].name"));await w(2500);await shot('p3_agent')
    # 가득
    await E("__p.sec=28797;__p.at=performance.now();aiuPatrol.sync(true)");ok=await until("aiuPatrol.s.rest===1",12);await w(5200);await shot('p4_camp');ck('가득 차면 쉼터에서 대기',ok and await E("document.querySelector('.ptN small').textContent==='쉼터 대기'") and await F('__off')==1);ck('쉼터 배치',not(d:=await E(GEO)),d)
    await E('__p.fail=1');c0=await E('profile.credits');await g.click('.ptGo');await w(1500);ck('받기 실패하면 그대로',await E('profile.credits')==c0 and await S('rest')==1 and not await E("document.querySelector('.ptGo').disabled"));await E('__p.fail=0')
    await E("(()=>{const z=document.querySelector('.ptGo');z.click();z.click()})()");await w(750);await shot('p5_take');await w(4500);ck('받기 한 번만, 다시 순찰',await E("__p.calls.filter(x=>x==='aiu_patrol_claim_r137').length")==2 and await E('profile.credits')==c0+4480 and await S('rest')==0 and await E("!document.querySelector('.ptF')&&document.querySelector('.ptGo').disabled"),await E('profile.credits')-c0);wt=await E("document.querySelector('.hqWallet .metric strong').textContent.replace(/,/g,'')*1===Math.floor(profile.credits)");ck('재화 칸 숫자 맞음',wt)
    # 가득인 채로 들어오면 처음부터 쉼터
    await E("__p.sec=28800;__p.at=performance.now();aiuPatrol.drop();aiuPatrol.sync(true)");await w(2500);await E('menu()');await w(500);ck('가득인 채로 열면 바로 쉼터, 창 안 만듦',await S('rest')==1 and not await S('fr'))
    # 제로 섹터
    await E("__p.sec=100;__p.at=performance.now();aiuPatrol.sync(true)");await until('aiuPatrol.s.live',20);await g.click('.zsB');await w(3000);ok=await until("!!aiuZero.on&&!document.querySelector('#zsG')",30);await w(1700);ck('제로 섹터에 들어가면 현장 창 닫음',ok and not await S('fr'));await E('aiuZero.close()');await w(1500);ck('돌아오면 다시 순찰',await until('aiuPatrol.s.live',25));await w(2500);B=[x for x in await E('__nat') if x[1]=='bgm'];ck('제로 섹터에서 돌아와도 음악 켜짐',B[-1][0]=='본부' and B[-1][2] is True,B[-3:])
    os.environ.get('ZAPP') and ck('앱에서 폴더 그림을 안 찾음',not loc,sorted(set(loc))[:9]);ck('화면 오류 0',not er,er[:4]);print('없는 파일',sorted(miss));await b.close()
asyncio.run(m());print(f'{n-bad} / {n} 통과')
