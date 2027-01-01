"""제로 섹터 검사(2026-12-24). 가짜 서버로 본 게임 입구 → 네 콘텐츠 → 정산 → 본부 복귀. ui/ 폴더를 막아 앱과 같은 조건.  쓰기: zero_check.py [사진 폴더] [폭] [높이] [요원 수]"""
import asyncio,sys,re,pathlib,os
from playwright.async_api import async_playwright
SH=sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='-' else None;W=int(sys.argv[2]) if len(sys.argv)>2 else 396;H=int(sys.argv[3]) if len(sys.argv)>3 else 858;OW=int(sys.argv[4]) if len(sys.argv)>4 else 6
BOT=re.search(r"BOT='''(.*?)'''",(pathlib.Path(__file__).resolve().parents[1]/'ui/deeplab1223/g.py').read_text(),re.S).group(1)
bad=0;cnt=0
def ck(n,ok,d=''):
  global bad,cnt;cnt+=1;bad+=not ok;print('통과' if ok else '실패',n,d,flush=True)
BOOT="""(n)=>{try{loginMenu=function(){}}catch(_){};try{aiuBoot.finish()}catch(_){};document.getElementById('aiuBoot')?.remove();progression.owned=AGENTS.slice(0,n).map(a=>a.id);progression.sectorUnlocked=6;progression.prisms=50;profile.credits=1000;
 const S=window.__f={fail:'',net:false,calls:{push(c){if(c[0].startsWith('aiu_zero'))this.a.push(c)},a:[],at(i){return this.a.at(i)},filter(f){return this.a.filter(f)},toJSON(){return this.a}},left:{deep:3,hold:5,raid:2,nem:3},corr:[4,4,8,12,16,14,18,22,26,40,28,32,36,48,72,42,46,66,84,100],assign:{},got:[],nem:{lv:1,wd:1,met:false},runs:{},n:0};
 const view=()=>JSON.parse(JSON.stringify({success:true,left:S.left,corr:S.corr,assign:S.assign,got:S.got,nem:S.nem,prism:true,reset:1000,day_left:1000,module:{_v2:1,e:{fire:.1,health:.1}},research:[5,2,5,3,4,0,0,0]}));
 const pay=r=>{const d={profile:{...profile},progression:JSON.parse(JSON.stringify(progression))};for(const k in r){if(k==='credits')d.profile.credits+=r[k];else if(k!=='parts')d.progression[k]=(d.progression[k]||0)+r[k]}S.v++;return {save_data:d,save_version:S.v,rewards:r}};S.v=7;
 currentCombatServerMode=()=>'server';cloudUser={id:'u1'};cloudReady=true;cloudVersion=7;cloudDirty=false;cloudBusy=false;combatFinishPending=null;serverRecoveryBlocked=false;
 cloud={rpc:async(n,a)=>{S.calls.push([n,JSON.parse(JSON.stringify(a||{}))]);await new Promise(r=>setTimeout(r,120));if(S.net)throw Error('network');if(S.fail)return {error:{message:S.fail,code:'P0001'}};
  if(n==='aiu_zero_week')return {data:{success:true,week:{z_deep:0,z_hold:0,z_raid:0,z_nem:0},period:''}};if(n==='aiu_zero_status')return {data:view()};if(n==='aiu_zero_assign'){S.assign=a.p_assign;return {data:view()}}
  if(n==='aiu_zero_begin'){if(S.left[a.p_kind]<1)return {error:{message:'Daily limit',code:'P0001'}};const id='r'+(++S.n);S.runs[id]={kind:a.p_kind,arg:a.p_arg};return {data:{...view(),run:id,arg:a.p_arg}}}
  if(n==='aiu_zero_finish'){const q=S.runs[a.p_run],p=a.p;let r={};if(!q)return {error:{message:'Unknown run',code:'P0001'}};if(q.done)return {data:{...view(),...pay({}),rewards:q.done,duplicate:true}};
   if(p.nem){S.nem=p.nem.r==='win'?{lv:1,wd:1,met:true}:{lv:S.nem.lv+(p.nem.r==='run'?1:2),wd:p.nem.wd,met:true};if(p.nem.r==='win')r.residualCore=5}
   if(q.kind==='deep'&&p.w!=='fail')r.credits=700;if(q.kind==='raid'&&p.w==='win')r.credits=600;if(q.kind==='hold'){if(p.w==='win'){r.credits=500;S.corr[q.arg.s]=Math.max(0,p.cv-40)}if(p.w==='lost'){S.corr[q.arg.s]=100;delete S.assign[q.arg.s]}}
   if(Object.keys(r).length)S.left[q.kind]--;q.done=r;return {data:{...view(),...pay(r)}}}
  if(n==='aiu_zero_tier'){S.got.push(a.p_tier);return {data:{...view(),...pay({cores:12})}}}
  return {error:{message:'x',code:'P0001'}}}};menu();0}"""
async def m():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=1.5,is_mobile=True,has_touch=True)
    er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:600]));miss=[];pg.on('response',lambda r:r.status>=400 and miss.append(r.url[-60:]))
    await pg.route('**/test/ui/**',lambda r:r.abort());
    if os.environ.get('ZAPP'):
      # 앱 조건: 게임 파일 하나만 있고 그림은 TEST 서버에서 받음
      D=pathlib.Path(__file__).resolve().parents[2]/'docs/test'
      async def srv(r):
        f=D/r.request.url.split('/AIU-BLACKOUT/test/')[1].split('?')[0]
        await (r.fulfill(path=str(f),headers={'Access-Control-Allow-Origin':'*'}) if f.is_file() else r.fulfill(status=404,headers={'Access-Control-Allow-Origin':'*'}))
      await pg.route(re.compile('eifv013.github.io/AIU-BLACKOUT/test/'),srv);loc=[]
      async def no(r):loc.append(r.request.url);await r.abort()
      await pg.route(re.compile(r'localhost:8765/test/(map|hud|fx|deep|audio)/'),no);await pg.add_init_script('window.AIU_FORCE_APP=1')
    await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(4000);E=pg.evaluate;w=pg.wait_for_timeout
    async def shot(n):
      if SH:await w(350);await pg.screenshot(path=f'{SH}/{n}.png')
    g0=await E("[addEnemy,update,menu.length,start,drawCreatureBody].map(String).join().length");await E(BOOT,OW);await w(900);await shot('z0_hq')
    ck('본부에 입구, 화면 안, 작전 시작과 안 겹침',await E("(()=>{const a=document.querySelector('.zsRow .hqOperation').getBoundingClientRect(),z=document.querySelector('.zsB').getBoundingClientRect();const t=document.querySelector('.zsB b'),r=document.createRange();r.selectNodeContents(t);const q=r.getBoundingClientRect();return a.right<=z.left&&z.right<=innerWidth&&q.right<=z.right&&document.querySelector('.zsRow .hqOperation b').scrollWidth<=a.width})()"))
    ck('본부 가로 넘침 없음',await E("document.documentElement.scrollWidth<=innerWidth"))
    if OW<3:
      await pg.click('.zsB');await w(300);ck('요원 부족 안내',await E("document.querySelector('.ad17Toast')?.textContent.includes('3명')&&!aiuZero.on"));await b.close();return
    await pg.click('.zsB');await w(250);await shot('z1_open');await w(500);await shot('z1_gate')
    fr=None
    for i in range(80):
      await w(500);fr=next((f for f in pg.frames if f.url.startswith('blob:')),None)
      if fr:
        try:
          if await fr.evaluate("!!window.__dp&&!!document.querySelector('#dp .md')"):break
        except Exception:pass
    ck('전투용 창 열림',bool(fr),f'{i*.5}초');await w(900);await shot('z2_home');F=fr.evaluate;ev=lambda s:F("s=>__dp.go(s)",s)
    gt=0
    while gt<8 and await E("!!document.querySelector('#zsG')"):await w(200);gt+=.2
    ck('격리문이 열리고 사라짐',gt<8,f'{gt:.1f}초 뒤');ck('콘텐츠 그림 4장 원본 크기',await F("(async()=>{const r=[];for(const e of document.querySelectorAll('.md .kb')){const i=new Image();i.src=getComputedStyle(e).backgroundImage.slice(5,-2);await i.decode();r.push(i.naturalWidth)}return r.join()})()")=='1536,1536,1536,1536');ck('시계와 배터리 하나만',await F("getComputedStyle(document.querySelector('#aiuStatus')).display")=='none' and await E("getComputedStyle(document.querySelector('#aiuStatus')).display!=='none'"));ck('본 게임 소리와 그리기 멈춤',await E("mode==='zero'"));ck('보유 요원만',await ev("ownL().length")==OW,await ev("[team,rt].join('|')"))
    ck('모듈 효과 받음',await ev("JSON.stringify(moduleCombatSnapshot({}))")=='{"fire":0.1,"health":0.1}');ck('저장소 분리',await F("localStorage.getItem('aiu-profile-v1')")is None)
    await F(BOT,3)
    async def until(v,t=170):
      for _ in range(int(t/.4)):
        await w(400);x=await ev('view')
        if x in v:return x
      return await ev('view')
    # 하강: 잠긴 챕터, 계약, 철수
    await fr.click('[data-go=deep]');await w(1500);await shot('z3_squad');ck('잠긴 챕터 2개',await F("document.querySelectorAll('.chs .lk').length")==2);await fr.click('[data-ch="3"]');await w(200);ck('잠긴 챕터 안 열림',await ev('chap')==1);n=await F("document.querySelectorAll('.sq .pl .mf').length");ck('편성에 보유 요원만',n==OW,n)
    await fr.click('[data-go=deepStart]');x=await until(['doors'],20);await w(1800);ck('하강 출격',x=='doors' and await E("__f.calls.filter(c=>c[0].startsWith('aiu_zero')).at(-1)[0]")=='aiu_zero_begin',x+' '+await E("JSON.stringify(__f.calls)"));await shot('z4_doors')
    await ev("(R.d[0]='supply',R.t[0]='봉인',0)");await fr.click('[data-door="0"]');await w(2500);await shot('z5_fight');x=await until(['gear','rs','result']);await w(900);ck('방 뒤 스킬 장착 화면',x=='gear',x);ck('전투에서 스킬을 주움',await ev('R.g.bag.length')>0,await ev('R.g.bag.length'))
    # 하강 스킬: 합치기(같은 것 3개, 아무거나 3개), 장착, 갈래, 잠긴 칸, 빼기
    await ev("(()=>{const o=ownW(),g=R.g.pool.filter(k=>!o.includes(k));R.g.bag.length=0;R.g.bag.push(...[0,0,0].map(()=>({w:g[0],t:1,b:null})),{w:g[1],t:3,b:null});gear();return 0})()")
    await w(300);await fr.click('[data-gm]');await w(300);ck('같은 것 3개 합치면 2단계 1개',await ev("R.g.bag.length")==2 and await ev("R.g.bag.some(q=>q.t===2)"),await ev("JSON.stringify(R.g.bag)"))
    i=await ev("R.g.bag.findIndex(q=>q.t===3)");a0=await ev("team[0]");await fr.click(f'[data-gb="{i}"]');await fr.click(f'[data-gq="{a0},2"]');await w(200);ck('잠긴 칸에는 안 끼워짐',await ev(f"EX[{a0}][2]===null"))
    if not await ev("R.g.bag.length")==2 or not await F("!!document.querySelector('.gs.ok')"):await fr.click(f'[data-gb="{i}"]')
    await fr.click(f'[data-gq="{a0},0"]');await w(300);ck('3단계는 갈래를 고름',await F("document.querySelectorAll('.gxB [data-gx]').length")==3);await fr.click('.gxB [data-gx="1"]');await w(400);ck('요원 칸에 장착',await ev(f"EX[{a0}][0]?.t===3&&EX[{a0}][0].b===1&&R.g.bag.length===1"),await ev("JSON.stringify(EX)"))
    o=await F("[document.querySelector('#dp').scrollWidth-innerWidth,(b=>b.scrollHeight-b.clientHeight)(document.querySelector('.bxg'))].join()");ck('장착 화면 넘침 없음',o=='0,0',o);await shot('z5b_gear')
    await fr.click('[data-gn]');x=await until(['doors'],8);await w(1500);ck('방 하나 통과',x=='doors' and await ev('R.n')==1,x);ck('끼운 스킬이 전투에 들어감',await ev("skAll().length")==4,await ev("skAll().length"))
    if x=='doors':
      await fr.click('[data-alt]');await w(700);await fr.click('[data-pc]:not([data-pc=back])');await w(1600);ck('침식 계약',await ev('R.px.length')==1);await fr.click('[data-out]');await w(400);await fr.click('.dpPs [data-x="2"]');await until(['result'],8);await w(900)
      c=await E("JSON.stringify(__f.calls.at(-1)[1].p)");ck('철수 정산 내용','"w":"out"' in c and '"rooms":["supply"]' in c and '"pacts":[[1,' in c,c);ck('본 게임 지갑에 들어옴',await E("profile.credits")==1700);await shot('z6_out');await fr.click('[data-go=home]');await w(900);ck('횟수 2/3회',await F("document.querySelector('[data-go=deep] .rt em').textContent")=='2/3회')
    # 봉쇄
    await fr.click('[data-go=hold]');await w(1500);await fr.click('[data-sc="8"]');await w(250);await fr.click('[data-auto]');await w(500);await shot('z7_hold');ck('자동 편성 저장',await E("(__f.assign['8']||[]).length")==3,await E("JSON.stringify(__f.assign)"));o=await F("[document.querySelector('#dp').scrollWidth-innerWidth,document.querySelector('#dp').scrollHeight-document.querySelector('#dp').clientHeight].join()");ck('봉쇄 화면 넘침 없음',o=='0,0',o)
    await fr.click('[data-sortie]');x=await until(['fight'],15);await w(2500);await shot('z8_hold');x=await until(['hold']);await w(1200);c=await E("JSON.stringify(__f.calls.filter(c=>c[0]=='aiu_zero_finish').at(-1)[1].p)");ck('봉쇄 정산','"w":"' in c and x=='hold',c);await shot('z9_got');await w(2500);await fr.click('[data-go=home]');await w(800)
    # 격전: 포기하면 실패로
    await fr.click('[data-go=raid]');await w(1500);await shot('za_raid');o=await F("[document.querySelector('#dp').scrollWidth-innerWidth,document.querySelector('#dp').scrollHeight-document.querySelector('#dp').clientHeight].join()");ck('격전 화면 넘침 없음',o=='0,0',o);await ev("(rd=0,0)");await fr.click('[data-go=raidStart]');await until(['fight'],15);await w(2500);await shot('zb_raid');r=await ev("(()=>{const s=ZT.research,o=RUN,t=currentDamageTaken();ZT.research=null;const t0=currentDamageTaken();const e=()=>({x:0,y:0,r:9,hp:1e9,maxHp:1e9,type:'walker',shield:0,armor:0});const c=p.crit;p.crit=0;const m=(x,n=400)=>{let a=0;for(let i=0;i<n;i++){const h=x.hp;damage(x,100,'#fff',{});a+=h-x.hp}return a/n};const a=m(e());ZT.research=s;RUN=null;const b=m(e()),k=m({...e(),nem:1});RUN={kind:'deep'};const d=m(e());RUN=o;p.crit=c;return [t/t0,b/a,k/b,d/b].map(v=>Math.round(v*100)/100).join()})()");ck('고급 연구 효과(받는 피해 -10%, 피해 +10%, 처형자 +6%, 하강 +12%)',r=='0.9,1.1,1.06,1.12',r);t=await ev("parseInt(TK.count().match(/(\\d+)초/)[1])+(time-TK.t0)");ck('격전 시간 96초',95.9<t<97.1,t);x=await until(['rres'],120);await w(900);c=await E("JSON.stringify(__f.calls.at(-1)[1].p)");ck('격전 정산',x=='rres' and '"w":"' in c,c);await shot('zc_rres');await fr.click('[data-go=raid]');await w(1200);await fr.click('[data-go=raidStart]');await until(['fight'],15);await w(1500);await E("window.aiuNativeBack()");await w(300);ck('뒤로가기 = 일시정지',await F("!!document.querySelector('.dpPs')"));await fr.click('.dpPs [data-x="2"]');x=await until(['rres'],8);await w(500);ck('포기 = 실패 정산',await E("__f.calls.at(-1)[1].p.w")=='fail',x)
    await fr.click('[data-go=raid]');await w(900);await fr.click('.bk');await w(900)
    # 추격
    await fr.click('[data-go=nem]');await w(900);await shot('zd_nem');await fr.click('[data-go=nemGo]');await until(['fight'],15);await w(3000);await shot('ze_nem');x=await until(['nres']);await w(700);c=await E("JSON.stringify(__f.calls.at(-1)[1].p)");ck('추격 정산',x=='nres' and '"nem":{"r":"' in c,c);await shot('zf_nres')
    await fr.click('[data-go=nem]');await w(800);await fr.click('.bk');await w(800)
    # 끊김: 기록해 두고 다음에 다시 보냄
    cr=await E("profile.credits");await fr.click('[data-go=raid]');await w(1200);await ev("(rd=0,0)");await fr.click('[data-go=raidStart]');await until(['fight'],15);await w(1200);await E("__f.net=true;0");await ev("(TK.tick=null,raidResult(true,41.2),0)");await w(700);ck('끊기면 다시 시도 창',await F("document.querySelector('.bxo h2')?.textContent.includes('불안정')"));ck('등장 띠가 창을 안 가림',await F("getComputedStyle(document.querySelector('#fxOverlay')).visibility")=='hidden');await shot('zg_net');await fr.click('.bxo [data-x="1"]');await w(500);ck('기록 보관',await E("aiuZero.plist().length")==1)
    await fr.click('[data-go=raid]');await w(900);await fr.click('.bk');await w(700);await E("__f.net=false;0");await fr.click('[data-exit]');await w(700);ck('본부로 복귀',await E("mode==='menu'&&!document.querySelector('#zs24')&&!!document.querySelector('.zsB')"));ck('본 게임 함수 그대로',await E("[addEnemy,update,menu.length,start,drawCreatureBody].map(String).join().length")==g0 and await E("AGENTS.length===27&&progression.owned.length")==OW)
    await pg.click('.zsB');await w(2500);ck('다음 입장 때 밀린 보상 지급',await E("profile.credits")==cr+600 and await E("aiuZero.plist().length")==0,f"{cr}→{await E('profile.credits')}");await E("aiuZero.close()");await w(600)
    # 문이 닫히는 도중 연타, 뒤로가기
    await E("(()=>{const z=document.querySelector('.zsB');z.click();z.click();0})()");await w(150);await E("window.aiuNativeBack()");await w(2600);ck('문이 닫히는 도중 뒤로가기: 본부로, 문 남지 않음',await E("mode==='menu'&&!aiuZero.on&&!document.querySelector('#zsG')&&!document.querySelector('#zs24')&&document.querySelectorAll('.zsB').length===1"))
    await E("__f.fail='x';0");await pg.click('.zsB');await w(1500);await w(1200);ck('서버 오류면 안내하고 본부 그대로',await E("!aiuZero.on&&mode==='menu'&&!document.querySelector('#zsG')"));await E("__f.fail='';0")
    os.environ.get('ZAPP') and ck('앱에서 폴더 그림을 안 찾음',not loc,sorted(set(loc))[:12]);ck('화면 오류 0',not er,er[:3]);print('없는 파일',sorted(set(miss)));await shot('zz_hq');await b.close()
asyncio.run(m());print(f'{cnt-bad} / {cnt} 통과')
