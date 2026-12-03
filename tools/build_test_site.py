"""테스트 서버 페이지 생성기.

feature 브랜치의 docs/index.html을 받아 main 브랜치의 docs/test/index.html로 만든다.
GitHub Pages에서 https://eifv013.github.io/AIU-BLACKOUT/test/ 로 열린다.
출시 화면(https://eifv013.github.io/AIU-BLACKOUT/)은 건드리지 않는다.

바꾸는 것 (게임 로직은 그대로)
1. 기기 저장 공간 분리: 출시 버전과 주소(origin)가 같아 localStorage를 함께 쓰게 되므로
   모든 키 앞에 'aiu-test:'를 붙인다. 로그인 정보도 따로 저장되어 테스트 서버는 따로 로그인한다.
2. 화면 구분: 브라우저 제목 앞에 [TEST], 화면 왼쪽 아래 작은 TEST 표시.
3. 이메일 인증 복귀 주소를 테스트 주소로.
4. 서버를 운영 DB가 아니라 테스트 DB(AIU BLACKOUT TEST, biqeyjrcrushhbsndlnr)로 연결 (2026-12-01 분리).
   테스트 서버에서 만든 계정, 출격, 구매는 운영 데이터에 섞이지 않는다.

사용: python3 tools/build_test_site.py <feature의 index.html> <출력 경로> <커밋 해시>
"""
import sys

src, out, commit = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(src, encoding='utf-8').read()


def replace_once(old, new, label):
    global s
    n = s.count(old)
    if n != 1:
        raise SystemExit(f'[{label}] 기준 문장 {n}회 발견 (1회여야 함) - 중단')
    s = s.replace(old, new)


# 1) 저장 공간 분리: 다른 어떤 스크립트보다 먼저 실행되도록 <head> 바로 뒤가 아니라 문서 맨 앞 <meta charset> 뒤에 넣는다.
STORAGE_SHIM = (
    '<script>'
    '/* 테스트 서버: 출시 버전과 같은 주소라 기기 저장 공간을 aiu-test: 접두사로 분리 */'
    '(()=>{const P="aiu-test:",S=Storage.prototype,g=S.getItem,t=S.setItem,r=S.removeItem;'
    'S.getItem=function(k){return g.call(this,P+k)};'
    'S.setItem=function(k,v){return t.call(this,P+k,v)};'
    'S.removeItem=function(k){return r.call(this,P+k)};'
    'S.clear=function(){for(let i=this.length-1;i>=0;i--){const k=Storage.prototype.key.call(this,i);if(k&&k.startsWith(P))r.call(this,k)}};'
    '})();</script>'
)
HEAD = '<!doctype html><html lang="ko"><meta charset="utf-8">'
if not s.startswith(HEAD):
    raise SystemExit('[저장 공간 분리] 문서 시작 형식이 예상과 다름 - 중단')
s = HEAD + STORAGE_SHIM + s[len(HEAD):]   # 문서 맨 앞(다른 모든 스크립트보다 먼저)에만 삽입

# 2) 화면 구분
replace_once('<title>AIU: BLACKOUT SURVIVORS</title>',
             '<title>[TEST] AIU: BLACKOUT SURVIVORS</title>', '제목')
BADGE = (
    '<div id="aiuTestBadge" style="position:fixed;left:calc(10px + env(safe-area-inset-left,0px));bottom:calc(8px + env(safe-area-inset-bottom,0px));'
    'z-index:2147483647;pointer-events:none;font:400 10px/1.3 system-ui;letter-spacing:.03em;color:rgba(225,229,240,.55);text-shadow:none;'
    'background:none;border:0;padding:0">TEST ' + commit[:7] + '</div>'
)
BADGE += "<script>(()=>{const b=document.getElementById('aiuTestBadge');const base=b.textContent;let last=null;function refresh(){const id=typeof currentIdentity==='function'?currentIdentity()?.id:null;const uid=typeof id==='string'&&/^[0-9]{10}$/.test(id)?id:'';if(uid===last)return;last=uid;b.textContent=uid?'UID '+uid+'  /  '+base:base;}refresh();setInterval(refresh,500);})();</script>"
replace_once('</body>', BADGE + '</body>', '테스트 표시') if '</body>' in s else None
if 'aiuTestBadge' not in s:
    # </body>가 없는 문서(생략형)면 끝에 붙인다
    s = s + BADGE

# 3) 이메일 인증 복귀 주소
replace_once("CLOUD_REDIRECT='https://eifv013.github.io/AIU-BLACKOUT/'",
             "CLOUD_REDIRECT='https://eifv013.github.io/AIU-BLACKOUT/test/'", '복귀 주소')

# 4) 테스트 DB 연결 (공개용 키라 코드에 넣어도 됨)
TEST_URL = 'https://biqeyjrcrushhbsndlnr.supabase.co'
TEST_KEY = 'sb_publishable_OMdqIAeeKats2_Hj_DF8kQ_OpEmj677'
replace_once("CLOUD_URL='https://wgupfihtptdnlnpzzbpz.supabase.co'", "CLOUD_URL='" + TEST_URL + "'", '테스트 DB 주소')
replace_once("CLOUD_KEY='sb_publishable_YmWNt03rDXfnQdEnwY5hGA_udqUdPb0'", "CLOUD_KEY='" + TEST_KEY + "'", '테스트 DB 키')
if 'wgupfihtptdnlnpzzbpz' in s:
    raise SystemExit('[테스트 DB 연결] 운영 DB 주소가 남아 있음 - 중단')

open(out, 'w', encoding='utf-8').write(s)
print('테스트 페이지 생성:', out, commit[:7])
