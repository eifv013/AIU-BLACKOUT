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
NEW="b.querySelector('small').textContent=cur&&a.id===cur.id?'출격 중':(({nightfall:'근접 범위 광역 피해',vesper:'표적 주변 감속 및 표식',blaze:'원거리 범위 폭발',longshot:'일직선 관통 피해',rampart:'근접 적 넉백',halo:'주변 피해 및 자가 회복',scanner:'넓은 범위 피해 및 감속',breaker:'근접 광역 피해 및 넉백',echo:'주변 광역 피해 및 감속',inferno:'전방 부채꼴 화염 피해',frost:'주변 적 긴 감속',anchor:'주변 광역 넉백',thunder:'근처 적 연쇄 피해',vortex:'표적 주변 끌어당김',requiem:'일직선 관통 저격',ironside:'주변 넉백 및 보호막',blackbox:'표적 끌어당김 및 감속',ghost:'단일 표적 큰 피해',judge:'정예 우선 단일 사격',aegis:'주변 감속 및 보호막',oracle:'원거리 감속 및 표식',eclipse:'표적 끌어당김 피해',reaper:'저체력 대상 추가 피해',bolt:'표적 주변 전격 피해',phantom:'표적 지점 광역 감속',titan:'주변 넉백 및 장갑 무시',exorcist:'보호막 파괴 및 회복'})[a.id]||a.signature?.desc||(a.role||'').split('/')[0].trim());"
OLD5="b.querySelector('small').textContent=cur&&a.id===cur.id?'출격 중':(({vesper:'차원 억제장 및 감속',requiem:'표식 관통 후 표식 폭발',judge:'정예 우선 정밀 사격',blackbox:'큐브 충격 및 흡인'})[a.id]||a.signature?.desc||(a.role||'').split('/')[0].trim());"
OLD4="b.querySelector('small').textContent=cur&&a.id===cur.id?'출격 중':(({requiem:'표식 관통 후 표식 폭발',judge:'정예 우선 정밀 사격',blackbox:'큐브 충격 및 흡인'})[a.id]||(a.role||'').split('/')[0].trim());"
OLD3="b.querySelector('small').textContent=cur&&a.id===cur.id?'출격 중':(({vesper:'차원 억제장 및 감속',requiem:'표식 관통 후 표식 폭발',judge:'정예 우선 정밀 사격',blackbox:'큐브 충격 및 흡인'})[a.id]||a.signature?.desc||(a.role||'').split('/')[0].trim());"
s=s.replace(OLD1,NEW,1).replace(OLD2,NEW,1).replace(OLD3,NEW,1).replace(OLD4,NEW,1).replace(OLD5,NEW,1)
s=s.replace('"desc":"사슬 상자 투척 충격 및 흡인"','"desc":"봉인 큐브 생성 충격 및 흡인"')
open(P,'w',encoding='utf-8').write(s)
print('ok','menuBars1210' in s,"a.signature?.name||(a.role" in s,'투척 충격 및 흡인' in s)
