import json,re
F=json.load(open('/tmp/hqframes.json'));ART=json.load(open('/tmp/hqart.json'))
LO=F['button.hqStatus::after']['url'];HI=F['button.hqIdentity::after,#panel .uiwrap.hqRedesign button.hqOperation::after']['url'];BL=F['button.hqMission::after']['url']
OCT='polygon(9px 0,calc(100% - 9px) 0,100% 9px,100% calc(100% - 9px),calc(100% - 9px) 100%,9px 100%,0 calc(100% - 9px),0 9px)'
FILL='linear-gradient(112deg,#251b38e6,#141322 85%)'
FILLHI='linear-gradient(112deg,#3a2658f0,#1a1530 85%)'
W='#panel.shell .uiwrap:not(.hqRedesign):not(.rosterV5)'
# 메뉴 공통 칸(버튼, 수치 칸, 판)
CARD=[f'{W} > button:not(.back):not(.navHome)',f'{W} section > button',f'{W} .choicegrid > button',f'{W} .metric',f'{W} .premiumEntry',f'{W} .sectionlist > button',f'{W} .uicard',f'{W} button.rewardStateCard']
C=','.join(CARD);CA=','.join(x+'::after' for x in CARD);CB=','.join(x+'::before' for x in CARD)
SEL=','.join(x+'.selected::after' for x in CARD[:3])+','+','.join(x+'.on::after' for x in CARD[:3])
SELB=','.join(x+'.selected::before' for x in CARD[:3])
css=f'''<style id="aiuKit">
/* 2026-12-09 모든 메뉴를 메인, 요원 화면과 같은 틀로: 모서리 잘린 판 + 보라 빛 테두리(메인의 hqStatus, hqIdentity 테두리 그림을 그대로 씀). 노란 선택 칸 없음 */
{W}{{--kitLo:{LO};--kitHi:{HI}}}
{W} nav.navTop{{position:relative;isolation:isolate;border:0!important;border-radius:0!important;background:radial-gradient(60% 70% at 50% 55%,#0c0b16e0,#0c0b1600 100%),linear-gradient(0deg,#141221 0%,#14122100 60%),url("{ART['band']}") right 30%/cover no-repeat!important;min-height:76px;box-shadow:none!important}}
{W} nav.navTop .navTitle small{{letter-spacing:.18em;color:#c9b3ef!important}}
{W} nav.navTop .navTitle b{{font-size:22px!important;color:#fff!important;text-shadow:0 2px 10px #000}}
{W} nav.navTop button.back,{W} nav.navTop button.navHome{{position:relative;border:0!important;border-radius:0!important;background:#191428e0!important;clip-path:{OCT};box-shadow:none!important;color:#e5d2ff!important}}
{C}{{position:relative;isolation:isolate;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;outline:0!important}}
{CB}{{content:"";position:absolute;inset:0;z-index:-1;background:{FILL};clip-path:{OCT};pointer-events:none}}
{CA}{{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;background:{LO} center/100% 100% no-repeat}}
{SELB}{{background:{FILLHI}}}
{SEL}{{background-image:{HI}!important;filter:drop-shadow(0 0 2px #ead2ff) drop-shadow(0 0 5px #a45cff)}}
{W} .choicegrid > button.selected,{W} .choicegrid > button.on{{color:#fff!important}}
{W} .selectedMark{{display:none!important}}
{W} section > h3{{color:#cbb3f2!important;letter-spacing:.06em;border:0!important}}
{W} section > h3::before,{W} section > h3::after{{display:none!important}}
</style>'''
open('/tmp/kit/kit.html','w').write(css);print(len(css))
