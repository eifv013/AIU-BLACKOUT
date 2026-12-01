"""BLACK LAB 독립 실험실(샌드박스 iframe)에서 30S-F~I 동작 확인
사용: python3 tests/e2e_30S_blacklab.py docs/index.html <supabase.js> <스크린샷 폴더>
- 실제 blackLabSandbox()로 엔진을 분리해 띄운다 (서버 통신 없음, 테스트 계정 흉내)
"""
import sys, os
from playwright.sync_api import sync_playwright

html, sbjs, out = sys.argv[1], sys.argv[2], sys.argv[3]
SB = open(sbjs, encoding='utf-8').read()
res = []


def check(n, ok, d=''):
    res.append(ok); print(('PASS ' if ok else 'FAIL ') + n + (' · ' + str(d) if d != '' else ''))


with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    errs = []
    pg.on('pageerror', lambda e: errs.append('parent:' + str(e)))
    pg.route('**/*', lambda r: r.fulfill(status=200, content_type='application/javascript', body=SB) if 'supabase-js' in r.request.url
             else (r.fulfill(status=503, body='{}') if 'supabase.co' in r.request.url else r.continue_()))
    pg.goto('file://' + os.path.abspath(html)); pg.wait_for_timeout(1500)
    r = pg.evaluate("""()=>{cloudUser={id:'lab-user'};cloudReady=true;mode='blackLab';const save=freshSave();save.progression.sectorUnlocked=19;
        try{blackLabSandbox('lab-user',save,()=>{});return {ok:!!blackLabSandboxClose,mode}}catch(e){return {err:String(e)}}}""")
    check('B01 BLACK LAB 엔진 분리 (샌드박스 교체 지점 일치)', r.get('ok') and r.get('mode') == 'blackLabSandbox', r)
    pg.wait_for_timeout(2500)
    fr = [f for f in pg.frames if f != pg.main_frame]
    check('B02 샌드박스 iframe 생성, 메뉴 표시', len(fr) == 1 and '독립 전투 실험' in fr[0].evaluate("document.body.innerText"), len(fr))
    f = fr[0]
    f.on = None
    r = f.evaluate("""async()=>{const out={};out.cloud=cloud===null;out.hud=!!document.querySelector('#fieldCurrency');
        stageIndex=0;diffIndex=2;operationMode='campaign';mode='menu';try{await startAudited('menu')}catch(e){out.err=String(e)}out.mode=mode;out.field=!!(p&&p.field);return out}""")
    check('B03 샌드박스 안에서 Ω 출격, 서버 연결 없음, 보급권 HUD 존재', r.get('cloud') and r.get('hud') and r.get('mode') == 'play' and r.get('field'), r)
    r = f.evaluate("""()=>{p.next=1e12;const jump=t=>{time=t;const m=bossSchedule();bossMarks=m.map((v,i)=>i).filter(i=>m[i]<t);boss=null;hazards=[]};
        const ff=s=>{for(let i=0;i<s*30;i++){p.hp=p.maxHp;if(mode!=='play')return mode;update(1/30)}return mode};
        const o=fieldOfficerTimes()[0];jump(o-.05);ff(.1);const off=!!p.field.officer;p.x=p.field.officer.x;p.y=p.field.officer.y;const m=ff(.1);
        closeFieldShop();const w=massiveWaveTimes()[0];jump(w-.05);enemies.length=0;ff(3);const wave={active:massiveWaveActive(),n:enemies.filter(e=>e.wave).length};
        for(const e of enemies)if(e.wave)e.hp=0;ff(2);for(const e of enemies)if(e.wave)e.hp=0;ff(.5);wave.cleared=p.wave.cleared;wave.earned=p.field.earned;
        p.field.officer={x:p.x,y:p.y,left:30,at:0};ff(.1);
        p.field.earned+=40;renderFieldShop('');return {wave,off,shop:m,shop2:mode,offers:document.querySelectorAll('.fieldOffer').length}}""")
    check('B04 샌드박스: 대규모 웨이브 생성·격퇴 보상 (Ω 72체, 보급권 +8)', r['wave']['active'] and r['wave']['n'] >= 60 and r['wave']['cleared'] == 1 and r['wave']['earned'] == 8, r['wave'])
    check('B05 샌드박스: 보급관 등장, 접근 시 상점 8개 상품', r['off'] and r['shop'] == 'fieldShop' and r['shop2'] == 'fieldShop' and r['offers'] == 8, r)
    pg.screenshot(path=out + '/30S-BLACKLAB_field_shop.png')
    r = f.evaluate("""()=>{runAudit={id:'lab-run'};fieldSave();fieldClear();const restored=fieldRestore();runAudit=null;window.__noStorage=!restored;return 1}""")
    check('B05b 저장소 없는 샌드박스에서도 기록 저장·복원 시도 시 오류 없음', f.evaluate('window.__noStorage') is True, '')
    r = f.evaluate("""()=>{document.querySelectorAll('.fieldOffer')[0].click();const after=fieldBalance();document.querySelector('.fieldShopBack').click();hudAt=0;draw();
        return {after,mode,hud:document.querySelector('#fieldCurrency .fieldAmount').textContent}}""")
    check('B06 샌드박스: 화면에서 구매 → 잔액 36, 전투 복귀, HUD 반영', r['after'] == 36 and r['mode'] == 'play' and r['hud'] == '36', r)
    pg.screenshot(path=out + '/30S-BLACKLAB_hud.png')
    r = pg.evaluate("()=>({profile:profile.credits,runCredits})")
    check('B07 부모 화면(운영 엔진) 재화 변화 없음', r['profile'] == 0 and r['runCredits'] == 0, r)
    check('B08 오류 0건', not errs, errs[:3])
    b.close()
print(f'\n{sum(res)}/{len(res)} 통과')
sys.exit(0 if all(res) else 1)
