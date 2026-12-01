"""30S-H 서버 연동 클라이언트 검증 (서버 응답은 페이지 안에서 흉내, 실서버 미접속)
사용: python3 tests/e2e_30S_H_server.py docs/index.html <supabase.js>
서버 쪽 검증(SQL)은 supabase/30S/30S-H2_FIELD_SUPPLY_VALIDATION.sql
"""
import sys, os
from playwright.sync_api import sync_playwright

html, sbjs = sys.argv[1], sys.argv[2]
SB = open(sbjs, encoding='utf-8').read()
res = []


def check(n, ok, d=''):
    res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + n + (' · ' + str(d) if d != '' else ''))


FAKE = r"""
window.SRV={purchases:[],calls:[],mode:'normal',delay:0,prices:Object.fromEntries(FIELD_OFFERS.map(o=>[o.id,o.price])),reqs:{}};
const state=()=>({spent:SRV.purchases.reduce((n,x)=>n+x.price,0),claimed_earned:Math.max(0,...SRV.purchases.map(x=>x.earned)),bought:SRV.purchases.map(x=>x.offer_id),purchases:SRV.purchases.map(x=>({offer_id:x.offer_id,price:x.price,at:x.at}))});
cloud.rpc=async(name,args)=>{SRV.calls.push({name,args:JSON.parse(JSON.stringify(args))});if(SRV.delay)await new Promise(r=>setTimeout(r,SRV.delay));
  if(SRV.mode==='network_once'){SRV.mode='normal';if(name==='aiu_field_supply_purchase'){SRV.recordThenFail=true}else throw TypeError('Failed to fetch')}
  if(name==='aiu_field_supply_status')return {data:{success:true,run_id:args.p_run,open:true,offers:Object.entries(SRV.prices).map(([offer_id,price])=>({offer_id,price})),...state()},error:null};
  if(name==='aiu_field_supply_purchase'){
    if(SRV.mode==='reject_funds')return {data:null,error:{message:'Insufficient field supply'}};
    const dup=SRV.reqs[args.p_request];if(dup)return {data:{success:true,duplicate:true,offer_id:dup.offer_id,price:dup.price,...state()},error:null};
    if(SRV.purchases.some(x=>x.offer_id===args.p_offer))return {data:null,error:{message:'Field supply already purchased'}};
    const price=SRV.prices[args.p_offer];const st=state();if(st.spent+price>args.p_earned)return {data:null,error:{message:'Insufficient field supply'}};
    const row={offer_id:args.p_offer,price,earned:args.p_earned,at:args.p_seconds};SRV.purchases.push(row);SRV.reqs[args.p_request]=row;
    if(SRV.recordThenFail){SRV.recordThenFail=false;throw TypeError('Failed to fetch')}
    return {data:{success:true,duplicate:false,offer_id:args.p_offer,price,balance:args.p_earned-st.spent-price,...state()},error:null}}
  return {data:null,error:{message:'unexpected '+name}}};
window.TS={async run(){cloudReady=false;cloudUser=null;progression.sectorUnlocked=19;stageIndex=0;diffIndex=0;operationMode='campaign';mode='menu';p=null;
  await startAudited('menu');p.next=1e12;cloudUser={id:'srv-user'};runAudit={uid:'srv-user',id:'run-srv-1',serverManaged:true};time=300;kills=900;runBosses=1;runCredits=150;
  fieldInitRun();await new Promise(r=>setTimeout(r,30));mode='fieldShop';renderFieldShop('');return fieldServerMode()}};
"""

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 390, 'height': 844})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/*', lambda r: r.fulfill(status=200, content_type='application/javascript', body=SB) if 'supabase-js' in r.request.url
             else (r.fulfill(status=503, body='{}') if 'supabase.co' in r.request.url else r.continue_()))
    pg.goto('file://' + os.path.abspath(html)); pg.wait_for_timeout(1500)
    pg.evaluate(FAKE)
    ev = pg.evaluate

    r = ev("""async()=>{const sm=await TS.run();SRV.calls.length=0;p.field.earned=60;const dmg=p.damage;const x=await buyFieldOfferServer('fire');
        const c=SRV.calls.find(c=>c.name==='aiu_field_supply_purchase');return {sm,x,bal:fieldBalance(),spent:p.field.spent,dmgUp:p.damage>dmg,args:c&&c.args,calls:SRV.calls.length,
        local:Object.keys(localStorage).filter(k=>k.startsWith('aiu-field-')).length}}""")
    a = r.get('args') or {}
    check('C01 서버 전투에서 구매 → 서버 기록 후 차감·효과 적용', r['sm'] and r['x']['ok'] and r['bal'] == 25 and r['spent'] == 35 and r['dmgUp'], r)
    check('C02 서버로 보내는 값: 작전 ID, 요청 ID, 상품, 보유 보급권, 시간·처치·보스·레벨·정산 크레딧(정수)',
          a.get('p_run') == 'run-srv-1' and len(a.get('p_request', '')) == 36 and a.get('p_offer') == 'fire' and a.get('p_earned') == 60
          and a.get('p_seconds') == 300 and a.get('p_kills') == 900 and a.get('p_bosses') == 1 and a.get('p_level') >= 1 and a.get('p_run_credits') == 150, a)
    check('C03 서버 전투에서는 기기 저장소에 구매 기록을 쓰지 않음', r['local'] == 0, r['local'])

    r = ev("""async()=>{SRV.delay=300;SRV.calls.length=0;const p1=buyFieldOfferServer('med'),p2=buyFieldOfferServer('drone');renderFieldShop('');
        const disabled=[...panel.querySelectorAll('.fieldOffer')].every(b=>b.disabled),closeBefore=mode;closeFieldShop();const stillOpen=mode==='fieldShop',back=window.aiuNativeBack();
        const [x1,x2]=await Promise.all([p1,p2]);SRV.delay=0;return {x1,x2,calls:SRV.calls.filter(c=>c.name==='aiu_field_supply_purchase').length,disabled,stillOpen,back,bal:fieldBalance()}}""")
    check('C04 처리 중 다른 구매 요청은 서버로 보내지 않음 (연타·동시 구매 차단)', r['x1']['ok'] and r['x2']['reason'] == 'busy' and r['calls'] == 1 and r['bal'] == 13, r)
    check('C05 처리 중에는 모든 상품 버튼 비활성, 상점 닫기·뒤로가기 막힘', r['disabled'] and r['stillOpen'] and r['back'] == 'saving', r)

    r = ev("""async()=>{SRV.mode='network_once';SRV.calls.length=0;p.field.earned=100;const bal0=fieldBalance(),hp0=p.maxHp;
        const x1=await buyFieldOfferServer('ration');const bal1=fieldBalance(),applied1=p.maxHp>hp0;
        const x2=await buyFieldOfferServer('ration');const reqs=SRV.calls.filter(c=>c.name==='aiu_field_supply_purchase').map(c=>c.args.p_request);
        return {x1,x2,bal0,bal1,bal2:fieldBalance(),applied1,hpUp:p.maxHp-hp0,sameReq:reqs.length===2&&reqs[0]===reqs[1],serverRows:SRV.purchases.filter(x=>x.offer_id==='ration').length}}""")
    check('C06 통신 실패(서버는 기록됨): 차감·효과 없음 → 재시도는 같은 요청 ID', r['x1']['reason'] == 'network' and r['bal1'] == r['bal0'] and not r['applied1'] and r['sameReq'], r)
    check('C07 재시도 결과 서버 중복 응답 → 1회만 차감, 효과 1회 (체력 +15)', r['x2']['ok'] and r['x2']['duplicate'] and r['bal2'] == r['bal0'] - 20 and r['hpUp'] == 15 and r['serverRows'] == 1, r)

    r = ev("""async()=>{SRV.mode='reject_funds';const bal0=fieldBalance(),sp0=p.speed;const x=await buyFieldOfferServer('boost');SRV.mode='normal';
        return {x,same:fieldBalance()===bal0,noEffect:p.speed===sp0,notBought:!p.field.bought.boost}}""")
    check('C08 서버 거부(잔액 부족) → 차감·효과 없음, 미구매 유지', r['x']['reason'] == 'funds' and r['same'] and r['noEffect'] and r['notBought'], r)

    r = ev("""async()=>{SRV.purchases.push({offer_id:'intel',price:25,earned:100,at:310});const xp0=p.xp,bal0=fieldBalance();const x=await buyFieldOfferServer('intel');
        return {x,bought:!!p.field.bought.intel,noEffect:p.xp===xp0,spent:p.field.spent,serverSpent:SRV.purchases.reduce((n,x)=>n+x.price,0),bal:fieldBalance(),bal0}}""")
    check('C09 다른 기기에서 이미 산 상품 → 서버 기록으로 구매 처리, 효과 중복 없음, 사용액은 서버 기준',
          r['x']['reason'] == 'sold' and r['bought'] and r['noEffect'] and r['spent'] == r['serverSpent'], r)

    r = ev("""async()=>{const saved=JSON.parse(JSON.stringify(SRV.purchases));p.damage=CONFIG.damage;p.speed=200;const hp=p.maxHp;
        fieldInitRun();await new Promise(r=>setTimeout(r,50));const f=p.field;
        return {bought:Object.keys(f.bought).sort(),spent:f.spent,earned:f.earned,fireUp:p.damage>CONFIG.damage,hpUp:p.maxHp-hp,serverSpent:saved.reduce((n,x)=>n+x.price,0)}}""")
    check('C10 작전 재진입 시 서버 기록 복원: 구매 목록·사용액·보유 주장값, 지속 효과(화력·식량)만 다시 적용',
          r['spent'] == r['serverSpent'] and 'fire' in r['bought'] and 'ration' in r['bought'] and r['fireUp'] and r['hpUp'] == 15 and r['earned'] >= r['spent'], r)

    r = ev("""async()=>{SRV.prices.cell=1;fieldInitRun();await new Promise(r=>setTimeout(r,50));mode='fieldShop';renderFieldShop('');
        const x=await buyFieldOfferServer('cell');const all=[...panel.querySelectorAll('.fieldOffer')].every(b=>b.disabled);SRV.prices.cell=18;return {x,mismatch:p.field.catalogMismatch,all}}""")
    check('C11 서버 상품 가격과 다르면 구매 막음', r['x']['reason'] == 'catalog' and r['mismatch'] and r['all'], r)

    r = ev("""async()=>{cloudUser=null;runAudit=null;fieldInitRun();p.field.earned=50;mode='fieldShop';const n=SRV.calls.length;const x=buyFieldOffer('med');
        return {local:!fieldServerMode(),x,calls:SRV.calls.length-n}}""")
    check('C12 로컬·BLACK LAB 전투는 기존 방식 유지 (서버 호출 없음)', r['local'] and r['x']['ok'] and r['calls'] == 0, r)
    r = ev("""async()=>{cloudUser={id:'srv-user'};runAudit={uid:'other-user',id:'run-x',serverManaged:true};return fieldServerMode()}""")
    check('C13 로그인 계정과 작전 소유자가 다르면 서버 거래 안 함', r is False, r)
    check('C14 페이지 오류 0건', not errs, errs[:3])
    b.close()
print(f'\n{sum(res)}/{len(res)} 통과')
sys.exit(0 if all(res) else 1)
