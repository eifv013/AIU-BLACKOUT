"""30S-F~I, 30S-E 보완: 실제 게임 엔진 검증 (헤드리스 크롬, 서버 통신 차단, 로컬 테스트 플레이)
사용: python3 tests/e2e_30S_FGHI.py docs/index.html <supabase.js> <스크린샷 폴더> [이전 index.html]
- 모든 항목은 실제 엔진 함수를 호출해 확인한다. 실행하지 못한 항목은 FAIL로 남긴다.
"""
import sys, json, os, re
from playwright.sync_api import sync_playwright

html, sbjs, out = sys.argv[1], sys.argv[2], sys.argv[3]
before = sys.argv[4] if len(sys.argv) > 4 else None
os.makedirs(out, exist_ok=True)
SB = open(sbjs, encoding='utf-8').read()
results = []


def check(name, ok, detail=''):
    results.append((name, bool(ok), detail))
    print(('PASS ' if ok else 'FAIL ') + name + (' · ' + str(detail) if detail != '' else ''))


HELPERS = r"""
window.T = {
  async run(stage=0, diff=0, op='campaign'){
    cloudReady=false;cloudUser=null;progression.sectorUnlocked=19;stageIndex=stage;diffIndex=diff;operationMode=op;mode='menu';p=null;
    await startAudited('menu');
    if(mode!=='play'||!p)throw Error('출격 실패 mode='+mode);
    p.next=1e12; return true },
  jump(t){ time=t; const m=bossSchedule(); bossMarks=m.map((v,i)=>i).filter(i=>m[i]<t); boss=null; hazards=[]; },
  ff(sec, keep=true){ let n=Math.round(sec*30); for(let i=0;i<n;i++){ if(keep){p.hp=p.maxHp;p.next=1e12}
      if(mode!=='play'){ if(mode==='fieldShop')return 'shop'; hide(); mode='play' } update(1/30); } return mode },
  sample(n){ const out={elite:0,tank:0,ward:0,shade:0,runner:0,normal:0,hp:0,shield:0,xp:0,drop:{elite:0,heavy:0,normal:0,none:0}};
      for(let i=0;i<n;i++){ if(enemies.length>=400)enemies.length=0; const e=addEnemy(); out[e.type]++; out.hp+=e.maxHp; out.shield+=e.maxShield; out.xp+=enemyXp(e); out.drop[e.dropClass]++ }
      enemies.length=0; return out }
};
"""


def route(r):
    u = r.request.url
    if 'supabase-js' in u:
        return r.fulfill(status=200, content_type='application/javascript', body=SB)
    if 'supabase.co' in u:
        return r.fulfill(status=503, body='{}')
    return r.continue_()


with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/*', route)
    pg.goto('file://' + os.path.abspath(html))
    pg.wait_for_timeout(1500)
    pg.evaluate(HELPERS)
    ev = pg.evaluate

    # ------------------------------------------------------------------ 30S-F
    d = ev("()=>DIFF.map(x=>[x.scale,x.reward])")
    check('F01 보스·위험 지대·보상 배율(scale, reward) 기존 값 유지', d == [[1, 1], [1.35, 1.5], [1.8, 2]], d)
    ev("()=>T.run(9,0)")
    comp = []
    for df in range(3):
        comp.append(ev("df=>{diffIndex=df;time=missionDuration()*.8;Math.random=(()=>{let s=12345+df;return()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648}})();return T.sample(9000)}", df))
    share = lambda c, k: c[k] / 9000
    heavy = [share(c, 'tank') + share(c, 'ward') for c in comp]
    elite = [share(c, 'elite') for c in comp]
    check('F02 후반 중장갑·장막 비율 일반 < 위험 < Ω', heavy[0] < heavy[1] < heavy[2], [round(x, 3) for x in heavy])
    check('F03 후반 정예 비율 일반 < 위험 < Ω', elite[0] < elite[1] < elite[2], [round(x, 3) for x in elite])
    avg_hp = [c['hp'] / 9000 for c in comp]
    check('F04 적 1체 평균 체력 일반 < 위험 < Ω (역전 없음)', avg_hp[0] < avg_hp[1] < avg_hp[2], [round(x) for x in avg_hp])
    sh = [c['shield'] / 9000 for c in comp]
    check('F05 후반 보호막 총량 일반 < 위험 < Ω (복합 배치)', sh[0] < sh[1] < sh[2], [round(x, 1) for x in sh])
    dd = [{k: round(c['drop'][k] / 9000, 3) for k in ('elite', 'heavy', 'normal')} for c in comp]
    check('F06 보급품 드롭 기준 분포가 난이도와 무관 (빈도 증가 없음)',
          all(abs(dd[i][k] - dd[0][k]) < .015 for i in (1, 2) for k in dd[0]), dd)
    xp = [c['xp'] / 9000 for c in comp]
    check('F07 적 1체 평균 경험치가 난이도와 무관 (성장 역전 방지)', max(xp) / min(xp) < 1.03, [round(x, 2) for x in xp])
    mono = ev("""()=>{let bad=[];for(let st=0;st<20;st++){stageIndex=st;for(const late of [0,.3,.6,1]){let prev=-1,prevH=-1;for(let df=0;df<3;df++){
        let el=0,hv=0;for(let i=0;i<200;i++){const r=(i+.5)/200;if(difficultyUpgrade('normal',DIFF[df],late,r,.999)==='elite')el++;if(difficultyUpgrade('normal',DIFF[df],late,.999,r)!=='normal')hv++}
        if(el<prev||hv<prevH)bad.push([st,late,df]);prev=el;prevH=hv}}
        for(let df=1;df<3;df++)if(DIFF[df].hp<DIFF[df-1].hp||DIFF[df].spawn<DIFF[df-1].spawn||DIFF[df].pressure<DIFF[df-1].pressure||DIFF[df].lateMix<DIFF[df-1].lateMix)bad.push(['param',df])}
        return bad}""")
    check('F08 20개 구역 x 진행도 4단계에서 난이도별 강화 확률·배율 단조 증가', mono == [], mono[:5])
    early_late = ev("()=>{diffIndex=2;stageIndex=9;time=missionDuration()*.2;const a=T.sample(5000);time=missionDuration()*.9;const b=T.sample(5000);return [(a.elite+a.tank+a.ward)/5000,(b.elite+b.tank+b.ward)/5000]}")
    check('F09 Ω 후반 강적 비율이 초반보다 높음', early_late[1] > early_late[0] + .1, [round(x, 3) for x in early_late])
    src = open(html, encoding='utf-8').read()
    check('F10 보스 체력식·패턴 피해식 변경 없음 (DIFF.scale 사용 그대로)',
          'STAGES[stageIndex].scale*DIFF[diffIndex].scale*(1+.20*Math.max(0,STAGES[stageIndex].duration/600-1))' in src
          and 'dmg=(17+b.pattern*3)*DIFF[diffIndex].scale' in src, '')
    if before:
        old = open(before, encoding='utf-8').read()
        pick = lambda t: re.search(r'const FIELD_DROP_POLICY=\[.*?\];\nconst FIELD_DROP_CAP=\d+,FIELD_DROP_GAP=\d+,FIELD_DROP_LIFE=\d+;', t, re.S).group(0)
        check('F11 전술 아이템 드롭 정책 표 (30S-D01/D02) 변경 없음', pick(old) == pick(src), '')
        dur_old = re.search(r'function missionDuration\(\)\{.*?\}', old).group(0)
        check('F12 작전 시간 변경 없음', dur_old in src, '')
        boss_old = re.search(r'function bossSchedule\(\)\{.*?\}', old).group(0)
        check('F13 보스 등장 일정 변경 없음', boss_old in src, '')
    else:
        for n in ('F11', 'F12', 'F13'):
            check(n + ' 이전 버전 비교', False, '이전 index.html 미제공')

    # ------------------------------------------------------------------ 30S-G
    sched = ev("""()=>{const out=[];for(const op of ['campaign','classified','exploration','emergency','rush']){for(let st=0;st<20;st++){stageIndex=st;operationMode=op;time=0;
        const d=missionDuration(),m=bossSchedule(),w=massiveWaveTimes();out.push({op,st,d,w,ok:w.length>0&&w.every(t=>t>=d*.45&&t+MASSIVE_WAVE.timeout<=d&&m.every(b=>b<=t-MASSIVE_WAVE.guard||b>=t+MASSIVE_WAVE.timeout+5))})}}
        operationMode='endless';time=1500;const w=massiveWaveTimes(),m=bossSchedule();out.push({op:'endless',w,ok:w.length>=5&&w.every(t=>m.every(b=>Math.abs(b-t)>=25))});operationMode='campaign';return out}""")
    bad = [x for x in sched if not x['ok']]
    check('G01 작전 6종 x 20구역 웨이브 시점: 후반부, 웨이브 구간 전체가 보스 등장과 겹치지 않음, 작전 시간 안', not bad, bad[:3] or f'{len(sched)}개 일정 확인')
    for df, want in ((0, 40), (1, 56), (2, 72)):
        r = ev("""async df=>{await T.run(0,df);const t=massiveWaveTimes()[0];T.jump(t-.05);enemies.length=0;let maxN=0,other=0;
            const before=new Set();T.ff(.1);if(!massiveWaveActive())return {err:'시작 안 됨',t};
            for(let i=0;i<300&&p.wave.active&&p.wave.active.left>0;i++){const n0=enemies.filter(e=>!e.wave).length;T.ff(1/30);maxN=Math.max(maxN,enemies.length);other+=Math.max(0,enemies.filter(e=>!e.wave).length-n0)}
            const w=enemies.filter(e=>e.wave);return {spawned:p.wave.active?.spawned??-1,budget:p.wave.active?.budget,maxN,other,none:w.every(e=>e.dropClass==='none'&&e.xpClass==='normal'),types:[...new Set(w.map(e=>e.type))].sort()}}""", df)
        check(f'G0{2+df} {["일반","위험","Ω"][df]} 대규모 웨이브 {want}체 생성, 진행 중 일반 출현 0, 웨이브 적 보상 제외',
              r.get('spawned') == want and r.get('other') == 0 and r.get('none') and r.get('maxN', 999) <= 240, r)
    ev("""async()=>{await T.run(0,2);const t=massiveWaveTimes()[0];T.jump(t-.05);enemies.length=0;T.ff(3);hudAt=0;draw()}""")
    pg.screenshot(path=out + '/30S-G_massive_wave_omega_390.png')
    ev("""async()=>{await T.run(0,0);const t=fieldOfficerTimes();T.jump(t[0]-.05);enemies.length=0;T.ff(.1);const o=p.field.officer;p.x=o.x-120;p.y=o.y+60;hudAt=0;draw()}""")
    pg.screenshot(path=out + '/30S-H_officer_field_390.png')
    r = ev("""async()=>{await T.run(0,2);const t=massiveWaveTimes()[0];T.jump(t-.05);enemies.length=0;T.ff(4);const e0=p.field.earned;
        for(const e of enemies)if(e.wave)e.hp=0;T.ff(.2);const e1=p.field.earned,cleared=p.wave.cleared;T.ff(3);for(const e of enemies)if(e.wave)e.hp=0;T.ff(.5);
        return {gain:e1-e0,cleared,again:p.field.earned-e1,active:massiveWaveActive()}}""")
    check('G05 웨이브 전멸 보상 1회만 (Ω 보급권 +8), 처치 보급권 중복 없음', r['gain'] == 8 and r['cleared'] == 1 and r['again'] == 0 and not r['active'], r)
    r = ev("""async()=>{await T.run(0,1);const t=massiveWaveTimes()[0];T.jump(t-.05);boss={type:'boss',hp:1,maxHp:1,name:'test',x:p.x+900,y:p.y};enemies.length=0;
        T.ff(.5);const blocked=!massiveWaveActive();boss=null;T.ff(.2);return {blocked,started:massiveWaveActive()}}""")
    check('G06 보스 교전 중에는 웨이브 대기, 보스 종료 후 시작 (보스 일정 충돌 방지)', r['blocked'] and r['started'], r)
    r = ev("""async()=>{const st=STAGES.findIndex(s=>s.gimmick==='swarm');await T.run(st,1);const t=massiveWaveTimes()[0];T.jump(t-.05);enemies.length=0;T.ff(.1);
        p.nextEnvironment=0;const n0=enemies.filter(e=>!e.wave).length;T.ff(2);return {st,active:massiveWaveActive(),added:enemies.filter(e=>!e.wave).length-n0}}""")
    check('G07 군집 기믹 구역: 웨이브 중 군집 출현 중지 (기존 습격과 중복 방지)', r['active'] and r['added'] == 0, r)
    r = ev("""async()=>{await T.run(0,2);visual.quality='low';const b=massiveWaveBudget();visual.quality='high';
        const t=massiveWaveTimes()[0];T.jump(t-.05);enemies.length=0;for(let i=0;i<230;i++)addEnemy();T.ff(3);return {low:b,max:enemies.length,cap:MASSIVE_WAVE.live}}""")
    check('G08 개체 상한: 이미 230체면 웨이브가 240체를 넘기지 않음, 저사양 75%', r['max'] <= 240 and r['low'] == 54, r)

    # ------------------------------------------------------------------ 30S-H
    r = ev("""async()=>{await T.run(0,0);const f=p.field;const kill=(o)=>{const e=Object.assign(addEnemy(),o);e.hp=0;T.ff(1/30)};
        enemies.length=0;for(let i=0;i<FIELD_CURRENCY.per;i++)kill({xpClass:'normal'});const a=f.earned;
        for(let i=0;i<Math.ceil(FIELD_CURRENCY.per/8);i++)kill({xpClass:'elite',type:'elite',elite:true});const b=f.earned;
        for(let i=0;i<80;i++)kill({wave:9});const c=f.earned;return {normal40:a,elite5:b-a,wave80:c-b}}""")
    check('H01 보급권 적립: 일반 90처치 = 1장, 정예 12처치 = 1장, 웨이브 적 처치 0장', r['normal40'] == 1 and r['elite5'] == 1 and r['wave80'] == 0, r)
    r = ev("""async()=>{await T.run(0,0);const t=fieldOfficerTimes();T.jump(t[0]-.05);enemies.length=0;T.ff(.1);const o=p.field.officer;if(!o)return {err:'미등장',t};
        const appeared={x:Math.round(o.x-p.x),y:Math.round(o.y-p.y),left:o.left};hudAt=0;draw();window.__shot=1;await new Promise(r=>setTimeout(r,50));p.x=o.x;p.y=o.y;const res=T.ff(.1);const t0=time;await new Promise(r=>setTimeout(r,600));
        return {t,appeared,mode,res,frozen:time===t0,officerGone:!p.field.officer}}""")
    check('H02 보급관 등장 → 접근 시 상점 열림, 이용 중 전투 시간 정지', r.get('mode') == 'fieldShop' and r.get('frozen') and r.get('officerGone'), r)
    pg.screenshot(path=out + '/30S-H_field_shop_390.png')
    r = ev("""()=>{const pc=profile.credits,cr=runCredits,cores=progression.cores,f=p.field;f.earned=100;const dmg=p.damage;
        const a=buyFieldOffer('fire'),bal1=fieldBalance(),b=buyFieldOffer('fire'),c=buyFieldOffer('fire'),bal2=fieldBalance();
        const d=buyFieldOffer('plating'),e=buyFieldOffer('intel'),g=buyFieldOffer('ration'),bal3=fieldBalance();
        const sum=f.ledger.reduce((n,x)=>n+x.price,0);
        return {a:a.ok,dmgUp:p.damage>dmg,bal1,b:b.reason,c:c.reason,bal2,d:d.ok,e:e.ok,g:g.reason,bal3,ledgerOk:sum===f.spent&&f.spent+fieldBalance()===f.earned,
          account:profile.credits===pc&&progression.cores===cores,run:runCredits===cr}}""")
    check('H03 구매: 잔액 차감, 효과 적용, 같은 상품 재구매·연타 차단 (1/1)', r['a'] and r['dmgUp'] and r['bal1'] == 65 and r['b'] == 'sold' and r['c'] == 'sold' and r['bal2'] == 65, r)
    check('H04 잔액 부족 시 구매 거부, 차감 없음', r['d'] and r['e'] and r['g'] == 'funds' and r['bal3'] == 10, r)
    check('H05 장부 합계 = 사용액, 계정 재화·정산 크레딧 변화 없음', r['ledgerOk'] and r['account'] and r['run'], r)
    r = ev("""()=>{p.field.earned+=50;renderFieldShop('');const btns=[...panel.querySelectorAll('.fieldOffer')];const fire=btns.find(b=>b.textContent.includes('화력 지원'));
        const med=btns.find(b=>b.textContent.includes('응급 처치'));const before=fieldBalance();med.click();med.click();
        const after=fieldBalance();const again=[...panel.querySelectorAll('.fieldOffer')].find(b=>b.textContent.includes('응급 처치'));
        return {fireDisabled:fire.disabled,fireText:fire.textContent,spent:before-after,medSold:again.disabled&&again.querySelector('.fieldCount').textContent==='구매 1 / 1',count:btns.length}}""")
    check('H06 화면 버튼: 구매 완료 표시 1/1, 두 번 눌러도 1회 차감', r['fireDisabled'] and r['spent'] == 12 and r['medSold'] and r['count'] == 8, r)
    pg.screenshot(path=out + '/30S-H_field_shop_after_buy_390.png')
    r = ev("""()=>{const res=window.aiuNativeBack();return {res,mode}}""")
    check('H07 휴대폰 뒤로가기 → 상점 닫고 전투 복귀', r['res'] == 'handled' and r['mode'] == 'play', r)
    r = ev("""async()=>{await T.run(0,0);const t=fieldOfficerTimes();let below=0;for(let i=0;i<200;i++){p.field.visits=[];p.field.officer=null;T.jump(t[0]);tickFieldOfficer(0);if(p.field.officer.y>p.y+60)below++}return below}""")
    check('H02b 보급관 200회 등장 위치 모두 플레이어 아래쪽 (HUD에 가리지 않음)', r == 200, r)
    r = ev("""async()=>{await T.run(0,0);runAudit={id:'run-30S-test',uid:null};fieldInitRun();p.field.earned=50;mode='fieldShop';
        buyFieldOffer('cell');const key=fieldKey(),saved=JSON.parse(localStorage.getItem(key));
        fieldInitRun();mode='fieldShop';const restored=!!p.field.bought.cell&&p.field.spent===18&&fieldBalance()===32,again=buyFieldOffer('cell').reason;
        localStorage.setItem(key,JSON.stringify({...saved,spent:0,ledger:[]}));const okTamper=fieldValidState({...saved,spent:0});
        localStorage.setItem(key,JSON.stringify({...saved,spent:5}));fieldInitRun();const tampered=p.field.spent===0&&!p.field.bought.cell;
        localStorage.setItem(key,JSON.stringify(saved));runAudit={id:'other-run'};fieldInitRun();const other=p.field.spent===0;
        runAudit={id:'run-30S-test'};fieldClear();const cleared=localStorage.getItem(key)===null;runAudit=null;mode='play';
        return {restored,again,tampered,other,cleared,okTamper}}""")
    check('H08 재접속 악용 방지: 같은 작전 재진입 시 구매 기록 복원 → 재구매 차단', r['restored'] and r['again'] == 'sold', r)
    check('H09 변조된 기록·다른 작전 기록은 복원 안 함, 작전 종료 시 기록 삭제', r['tampered'] and r['other'] and r['cleared'], r)
    r = ev("""async()=>{await T.run(0,0);time=200;kills=500;runBosses=1;runCredits=40;p.level=12;const cp=()=>[Math.floor(time),kills,runBosses,p.level,runCredits];
        const a=cp();p.field.earned=200;mode='fieldShop';for(const o of FIELD_OFFERS)buyFieldOffer(o.id);mode='play';const b=cp();
        return {a,b,mono:b.every((v,i)=>v>=a[i]),creditsSame:a[4]===b[4],spent:p.field.spent}}""")
    check('H10 30R 체크포인트 값(시간, 처치, 보스, 레벨, 정산 크레딧) 구매 후에도 역행 없음', r['mono'] and r['creditsSame'] and r['spent'] == 172, r)
    r = ev("""async()=>{await T.run(0,0);const t=fieldOfficerTimes();T.jump(t[0]-.05);T.ff(.1);p.field.officer.left=.05;T.ff(.2);const gone=!p.field.officer;
        time=t[0]+1;T.ff(.1);return {gone,noRespawn:!p.field.officer,visits:p.field.visits.length}}""")
    check('H11 보급관 대기 시간 종료 후 퇴장, 같은 시점 재등장 없음', r['gone'] and r['noRespawn'] and r['visits'] == 1, r)
    ot = ev("""()=>{const out=[];for(const op of ['campaign','classified','exploration','emergency','rush']){for(let st=0;st<20;st++){stageIndex=st;operationMode=op;time=0;
        const d=missionDuration(),m=bossSchedule(),w=massiveWaveTimes(),o=fieldOfficerTimes();out.push({op,st,o,ok:o.length>=1&&o.every(t=>t>0&&t<d&&m.every(b=>Math.abs(b-t)>=20)&&w.every(x=>t<x-5||t>x+MASSIVE_WAVE.timeout))})}}operationMode='campaign';return out}""")
    bad = [x for x in ot if not x['ok']]
    check('H12 작전 5종 x 20구역 보급관 시점: 보스 ±20초, 웨이브 구간과 겹치지 않음', not bad, bad[:3] or f'{len(ot)}개 일정 확인')

    # ------------------------------------------------------------------ 30S-I
    for vw, vh, tag in ((390, 844, 'android'), (360, 640, 'small'), (412, 915, 'android_large'), (1280, 800, 'pc')):
        pg.set_viewport_size({'width': vw, 'height': vh})
        r = ev("""async()=>{await T.run(0,0);time=300;p.field.earned=37;p.field.spent=0;fieldGain(3);resize&&resize();hudAt=0;draw();
            const hud=document.querySelector('#creditHud'),fc=document.querySelector('#fieldCurrency'),tot=document.querySelector('#creditTotal');
            const r1={amount:fc.querySelector('.fieldAmount').textContent,delta:fc.querySelector('.fieldDelta').textContent,total:tot.textContent,
              over:hud.scrollWidth>hud.clientWidth+1,fcVis:fc.getBoundingClientRect().width>0,icon:!!fc.querySelector('svg'),
              sameRow:Math.abs(fc.getBoundingClientRect().top-tot.getBoundingClientRect().top)<6};
            mode='fieldShop';buyFieldOffer('med');mode='play';hudAt=0;draw();r1.after=fc.querySelector('.fieldAmount').textContent;r1.down=fc.querySelector('.fieldDelta').textContent;r1.cls=fc.querySelector('.fieldDelta').className;return r1}""")
        pg.screenshot(path=f'{out}/30S-I_hud_{tag}_{vw}x{vh}.png', clip={'x': 0, 'y': 0, 'width': vw, 'height': min(vh, 260)})
        check(f'I0 {tag} {vw}x{vh}: 보급권 40 표시, +3 → 구매 후 28, −12, 정산 예상과 같은 줄, 넘침 없음',
              r['amount'] == '40' and r['delta'] == '+3' and r['total'].startswith('정산 예상') and not r['over'] and r['fcVis'] and r['icon']
              and r['sameRow'] and r['after'] == '28' and r['down'] == '−12' and 'down' in r['cls'], r)
    pg.set_viewport_size({'width': 360, 'height': 640})
    ev("""async()=>{await T.run(0,0);p.field.earned=60;mode='fieldShop';buyFieldOffer('fire');renderFieldShop('')}""")
    over = ev("()=>[...panel.querySelectorAll('.fieldOffer')].some(b=>b.scrollWidth>b.clientWidth+1)")
    pg.screenshot(path=out + '/30S-H_field_shop_360x640.png', full_page=True)
    check('I05 360x640 작은 화면 보급관 상품 카드 넘침 없음', not over, over)
    ev("()=>closeFieldShop()")
    pg.set_viewport_size({'width': 390, 'height': 844})

    # ------------------------------------------------------------------ 30S-E 보완 + 회귀
    E = """async(kind)=>{await T.run(0,0);enemies.length=0;const tgt=Object.assign(addEnemy(),{x:p.x+120,y:p.y,hp:1e9,maxHp:1e9});
      const ob={x:0,y:0,r:14,hp:1e6,kind:0};p.breakables=[ob];const m={pierce:0,extra:0,chain:3,range:1,blast:1,push:1,duration:5,awake:false,chill:1};
      const place=(x,y)=>{ob.x=p.x+x;ob.y=p.y+y};let ran;
      if(kind==='fusion_beam'){place(200,0);ran=extendedFusionAttack('t',{rad:150,shape:'beam',mechanic:'slow',base:100,color:'#fff'},m,tgt,1)}
      if(kind==='fusion_cone'){place(90,25);ran=extendedFusionAttack('t',{rad:170,shape:'cone',mechanic:'slow',base:100,color:'#fff'},m,tgt,1)}
      if(kind==='fusion_target'){place(160,30);ran=extendedFusionAttack('t',{rad:150,shape:'target',mechanic:'slow',base:100,color:'#fff'},m,tgt,1)}
      if(kind==='fusion_self'){place(-60,0);ran=extendedFusionAttack('t',{rad:150,shape:'self',mechanic:'slow',base:100,color:'#fff'},m,tgt,1)}
      if(['requiem','reaper','bolt'].includes(kind)){const a=AGENTS.find(x=>x.id===kind);if(kind==='reaper'){tgt.x=p.x+60;place(-70,0)}else if(kind==='requiem'){place(100,30)}else place(150,20);ran=signatureAttack(a,a.weapon,tgt,1,1,m,false)}
      if(kind==='area'){place(10,10);area(p.x,p.y,50,10,'#fff');ran=true}
      if(kind==='line'){place(100,0);hitBreakableLine(p.x,p.y,p.x+200,p.y,14,10);ran=true}
      if(kind==='miss'){place(-300,0);ran=extendedFusionAttack('t',{rad:170,shape:'cone',mechanic:'slow',base:100,color:'#fff'},m,tgt,1)}
      return {ran,hit:ob.hp<1e6}}"""
    for kind, label in (('fusion_beam', '융합 직선형'), ('fusion_cone', '융합 원뿔형'), ('fusion_target', '융합 대상 범위형'), ('fusion_self', '융합 자기 중심형'),
                        ('requiem', '레퀴엠 원뿔'), ('reaper', '리퍼 주변 베기'), ('bolt', '번개 서명 범위')):
        r = ev(E, kind)
        check(f'E0 {label} → 환경 오브젝트 판정 연결', r['ran'] is not False and r['hit'], r)
    for kind, label in (('area', '범위 공격'), ('line', '직선 공격')):
        r = ev(E, kind)
        check(f'E회귀 기존 {label} 판정 유지', r['hit'], r)
    r = ev(E, 'miss')
    check('E회귀 원뿔 범위 밖(뒤쪽) 오브젝트는 맞지 않음', not r['hit'], r)
    r = ev("""async()=>{await T.run(0,0);p.breakables=[];p.nextBreakable=0;for(let i=0;i<10;i++){p.nextBreakable=0;tickBreakables()}return p.breakables.length}""")
    check('E회귀 환경 오브젝트 동시 3개 상한 유지', r <= 3, r)

    # 장시간 실제 진행: Ω 정규 작전 전체 (무적), 오류·상한 확인
    r = ev("""async()=>{await T.run(4,2);p.damage*=60;p.interval*=.5;const d=missionDuration();let maxN=0,waves=0,offi=0,shop=0;finalKilled=false;
        while(time<d-1&&mode!=='end'){const res=T.ff(1);if(res==='shop'){shop++;closeFieldShop()}maxN=Math.max(maxN,enemies.length);if(p.wave?.active)waves=Math.max(waves,p.wave.done.length);if(p.field.officer)offi=Math.max(offi,p.field.visits.length);
          if(p.field.officer){p.x=p.field.officer.x;p.y=p.field.officer.y}}
        return {time:Math.floor(time),d,maxN,waves,cleared:p.wave.cleared,visits:p.field.visits.length,shop,earned:p.field.earned,kills,mode}}""")
    check('S01 Ω 구역 05 전체 진행: 웨이브 2회, 보급관 2회 방문, 적 500체 상한 이하, 오류 없음',
          r['waves'] == 2 and r['visits'] == 2 and r['shop'] == 2 and r['maxN'] <= 500 and not errs, r)
    check('S02 페이지 오류 0건', not errs, errs[:3])
    b.close()

passed = sum(1 for _, ok, _ in results if ok)
print(f'\n{passed}/{len(results)} 통과')
json.dump([{'name': n, 'ok': o, 'detail': str(d)} for n, o, d in results], open(out + '/30S_e2e_results.json', 'w'), ensure_ascii=False, indent=1)
sys.exit(0 if passed == len(results) else 1)
