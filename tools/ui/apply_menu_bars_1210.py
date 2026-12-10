"""2026-12-10 메뉴 진행 막대(요원 도감 숙련, 작전 임무, 업적, 연구 작업 등 .progressTrack/.hqProgress)도 HUD와 같은 가죽 띠 + 보라 성운 채움으로,
요원 변경 창의 요원 설명을 스킬 이름으로 통일(레퀴엠 긴 문장 문제), 블랙박스 설명의 '투척'을 '생성'으로. 여러 번 실행해도 같은 결과."""
import re,sys,base64,os
P='docs/test/index.html';s=open(P,encoding='utf-8').read()
du=lambda n:'data:image/webp;base64,'+base64.b64encode(open('docs/test/hud/'+n,'rb').read()).decode()
CSS=('<style id="menuBars1210">/* 2026-12-10 메뉴 진행 막대: 가죽 띠 바탕(HUD와 같은 그림) 안쪽 홈에 보라 성운 채움. 채움은 늘이지 않고 가로로 이어 붙임 */'
 'html body #panel .progressTrack,html body #panel .hqProgress,html body .progressTrack,html body .hqProgress{box-sizing:border-box!important;height:12px!important;padding:2px 3.6%!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:hidden!important;background:url('+du('bar_track.webp')+') 0 0/100% 100% no-repeat!important}'
 'html body #panel .progressTrack span,html body #panel .hqProgress i,html body .progressTrack span,html body .hqProgress i{display:block!important;height:100%!important;max-width:100%;border-radius:0!important;box-shadow:none!important;background:url('+du('menu_fill.webp')+') 0 0/auto 100% repeat-x!important}'
 '</style>')
s=re.sub(r'<style id="menuBars1210">.*?</style>','',s,flags=re.S)
i=s.index('id="hudNoItem1210"');i=s.index('</style>',i)+len('</style>');s=s[:i]+CSS+s[i:]
# 요원 변경 창: 역할 문구 대신 스킬 이름(짧고 통일)
# 2차(사용자): 스킬 이름 말고 간단한 스킬 설명 — 고유 무기 설명(signature.desc), 긴 것만 짧게
OLD1="b.querySelector('small').textContent=cur&&a.id===cur.id?'출격 중':(a.role||'').split('/')[0].trim();"
OLD2="b.querySelector('small').textContent=cur&&a.id===cur.id?'출격 중':(a.signature?.name||(a.role||'').split('/')[0].trim());"
NEW="b.querySelector('small').textContent=cur&&a.id===cur.id?'출격 중':(({nightfall:'근접 광역 검격',vesper:'원거리 광역 통제',blaze:'원거리 폭발 화력',longshot:'원거리 관통 저격',rampart:'방패 방어 넉백',halo:'자가 회복 생존',scanner:'탐지 감속 지원',breaker:'근접 파쇄 강타',echo:'반향 연속 타격',inferno:'근접 화염 채찍',frost:'광역 군중 제어',anchor:'낙하 충격 제압',thunder:'속공 연쇄 전격',vortex:'흡인 군중 제어',requiem:'표식 처형 저격',ironside:'방어 후 반격',blackbox:'흡인 봉쇄',ghost:'단일 표적 암살',judge:'정예 사냥 저격',aegis:'방벽 방어',oracle:'원거리 약화 표식',eclipse:'중심부 집중 화력',reaper:'저체력 처형',bolt:'표적 전격 폭발',phantom:'환영 이중 타격',titan:'중장갑 돌파',exorcist:'보호막 파괴 정화'})[a.id]||a.signature?.desc||(a.role||'').split('/')[0].trim());"
OLD5="b.querySelector('small').textContent=cur&&a.id===cur.id?'출격 중':(({vesper:'차원 억제장 및 감속',requiem:'표식 관통 후 표식 폭발',judge:'정예 우선 정밀 사격',blackbox:'큐브 충격 및 흡인'})[a.id]||a.signature?.desc||(a.role||'').split('/')[0].trim());"
OLD4="b.querySelector('small').textContent=cur&&a.id===cur.id?'출격 중':(({requiem:'표식 관통 후 표식 폭발',judge:'정예 우선 정밀 사격',blackbox:'큐브 충격 및 흡인'})[a.id]||(a.role||'').split('/')[0].trim());"
OLD3="b.querySelector('small').textContent=cur&&a.id===cur.id?'출격 중':(({vesper:'차원 억제장 및 감속',requiem:'표식 관통 후 표식 폭발',judge:'정예 우선 정밀 사격',blackbox:'큐브 충격 및 흡인'})[a.id]||a.signature?.desc||(a.role||'').split('/')[0].trim());"
s=s.replace(OLD1,NEW,1).replace(OLD2,NEW,1).replace(OLD3,NEW,1).replace(OLD4,NEW,1).replace(OLD5,NEW,1)
s=s.replace('"desc":"사슬 상자 투척 충격 및 흡인"','"desc":"봉인 큐브 생성 충격 및 흡인"')
open(P,'w',encoding='utf-8').write(s)
print('ok','menuBars1210' in s,"a.signature?.name||(a.role" in s,'투척 충격 및 흡인' in s)
