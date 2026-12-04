"""라이브(정식) 페이지 생성기. build_test_site.py의 반대 방향.

docs/test/index.html(TEST)을 받아 docs/index.html(LIVE)로 만든다. 게임 로직은 그대로 두고
1. aiu-test: 저장 공간 분리 스크립트 제거
2. 제목 [TEST] 표시와 왼쪽 아래 TEST/UID 표시 제거
3. 이메일 인증 복귀 주소를 정식 주소로
4. 서버를 운영 DB(AIU : BLACKOUT, wgupfihtptdnlnpzzbpz)로
5. 효과음/음악 주소를 정식 audio 폴더(docs/audio)로

사용: python3 tools/build_live_site.py docs/test/index.html docs/index.html
"""
import re, sys

src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()


def once(old, new, label):
    global s
    n = s.count(old)
    if n != 1:
        raise SystemExit(f'[{label}] 기준 문장 {n}회 발견 (1회여야 함) - 중단')
    s = s.replace(old, new)


m = re.search(r'<script>/\* 테스트 서버:[^<]*</script>', s)
if not m:
    raise SystemExit('[저장 공간] TEST 저장 공간 스크립트를 못 찾음 - 중단')
s = s[:m.start()] + s[m.end():]
once('<title>[TEST] AIU: BLACKOUT SURVIVORS</title>', '<title>AIU: BLACKOUT SURVIVORS</title>', '제목')
m = re.search(r'<div id="aiuTestBadge".*?</div><script>\(\(\)=>\{const b=document\.getElementById\(\'aiuTestBadge\'\).*?</script>', s, re.S)
if not m:
    raise SystemExit('[TEST 표시] 못 찾음 - 중단')
s = s[:m.start()] + s[m.end():]
once("CLOUD_REDIRECT='https://eifv013.github.io/AIU-BLACKOUT/test/'", "CLOUD_REDIRECT='https://eifv013.github.io/AIU-BLACKOUT/'", '복귀 주소')
once("CLOUD_URL='https://biqeyjrcrushhbsndlnr.supabase.co'", "CLOUD_URL='https://wgupfihtptdnlnpzzbpz.supabase.co'", '운영 DB 주소')
once("CLOUD_KEY='sb_publishable_OMdqIAeeKats2_Hj_DF8kQ_OpEmj677'", "CLOUD_KEY='sb_publishable_YmWNt03rDXfnQdEnwY5hGA_udqUdPb0'", '운영 DB 키')
n = s.count("'https://eifv013.github.io/AIU-BLACKOUT/test/audio/'")
if n != 2:
    raise SystemExit(f'[음원 주소] {n}회 (2회여야 함) - 중단')
s = s.replace("'https://eifv013.github.io/AIU-BLACKOUT/test/audio/'", "'https://eifv013.github.io/AIU-BLACKOUT/audio/'")
# 요원 일러스트 팩(docs/test/agent-art → docs/agent-art, 폴더 복사는 따로)
if "AGENT_ART_URL='https://eifv013.github.io/AIU-BLACKOUT/test/agent-art/'" in s:
    once("AGENT_ART_URL='https://eifv013.github.io/AIU-BLACKOUT/test/agent-art/'", "AGENT_ART_URL='https://eifv013.github.io/AIU-BLACKOUT/agent-art/'", '일러스트 주소')
# CSS에 #aiuTestBadge 선택자가 남는 건 무해(요소가 없음). 요소와 스크립트만 없으면 됨
for bad in ('biqeyjrcrushhbsndlnr', 'aiu-test:', 'id="aiuTestBadge"', "getElementById('aiuTestBadge')", '[TEST]', 'AIU-BLACKOUT/test'):
    if bad in s:
        raise SystemExit(f'[검사] TEST 흔적 남음: {bad} - 중단')
open(out, 'w', encoding='utf-8').write(s)
print('라이브 페이지 생성:', out, len(s))
