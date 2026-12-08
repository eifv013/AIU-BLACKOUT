import json
ART=json.load(open('/tmp/hqart.json'))
P='html body #panel#panel.shell:has(> .uiwrap:not(.hqRedesign):not(.rosterV5))'
W='html body #panel#panel.shell > .uiwrap.uiwrap:not(.hqRedesign):not(.rosterV5)'
BG='#0d0b16'
OCT='polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)'
FACE='linear-gradient(100deg,#1e1830e6,#16121fd9)'
SELF='radial-gradient(120% 140% at 0% 0%,#6a3fb0f2,#2c1c4ae6 60%,#1d1530e6)'
CARD=[f'{W} > button:not(.back):not(.navHome)',f'{W} section > button',f'{W} .choicegrid > button',f'{W} .metric',f'{W} .premiumEntry',f'{W} .sectionlist > button',f'{W} .uicard',f'{W} button.rewardStateCard',f'{W} .volumeRow']
C=','.join(CARD)
def each(suf): return ','.join(x+suf for x in CARD)
SEL=','.join(x+s for x in CARD for s in ['.selected','.on','.active','[aria-pressed="true"]'])
css=f'''<style id="aiuKit">
/* 2026-12-09 모든 메뉴: 화면 전체 사용(바깥 여백 없음), 선(테두리) 없음, 칸은 면으로. 고른 것은 보라색 면 + 빛 + 흰 굵은 글자, 켜짐/꺼짐은 오른쪽 스위치 */
{P}{{padding:0!important;background:{BG}!important}}
{W}{{padding:0 0 calc(16px + env(safe-area-inset-bottom,0px))!important;margin:0!important;width:100%!important;max-width:none!important}}
{W} > *:not(nav){{margin-left:10px!important;margin-right:10px!important}}
{W} nav.navTop{{position:relative;margin:0 0 8px!important;border:0!important;border-radius:0!important;box-shadow:none!important;min-height:86px;padding:calc(10px + env(safe-area-inset-top,0px)) 10px 14px!important;background:linear-gradient(0deg,{BG} 0%,#0d0b1600 55%),radial-gradient(70% 80% at 50% 50%,#0c0b16b0,#0c0b1600 100%),url("{ART['band']}") right 30%/cover no-repeat!important}}
{W} nav.navTop::before,{W} nav.navTop::after{{display:none!important}}
{W} nav.navTop .navTitle small{{letter-spacing:.18em;color:#c9b3ef!important}}
{W} nav.navTop .navTitle b{{font-size:22px!important;color:#fff!important;text-shadow:0 2px 10px #000}}
{W} nav.navTop button.back,{W} nav.navTop button.navHome{{border:0!important;border-radius:0!important;background:#16121fcc!important;clip-path:{OCT};box-shadow:none!important;color:#e5d2ff!important}}
{C}{{position:relative;isolation:isolate;border:0!important;border-radius:0!important;background:{FACE}!important;clip-path:{OCT};box-shadow:none!important;outline:0!important}}
{each('::after')}{{display:none!important}}
{each('::before')}{{display:none!important}}
{SEL}{{background:{SELF}!important;color:#fff!important}}
{','.join(x+s+' b' for x in CARD for s in ['.selected','.on','.active'])}{{color:#fff!important}}
{W} .selectedMark{{display:none!important}}
{W} section{{margin-top:6px!important}}
{W} section > h3{{margin:0 0 6px!important;font-size:13px!important;color:#b59cf0!important;letter-spacing:.08em;border:0!important}}
{W} section > h3::before,{W} section > h3::after{{display:none!important}}
{W} .sectionlist{{gap:6px!important}}
/* 고르는 묶음(선택 표시가 있는 목록)은 한 줄로 나란히 */
{W} .sectionlist:has(> button.selected):not(:has(> button.kitToggle)){{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:6px!important}}
{W} .sectionlist:has(> button.selected):not(:has(> button.kitToggle)) > button{{text-align:center;justify-content:center;padding:12px 6px!important;min-height:0!important}}
/* 켜짐/꺼짐 줄: 이름 왼쪽, 스위치 오른쪽 */
{W} button.kitToggle{{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;gap:10px;padding:12px 14px!important;min-height:0!important;text-align:left}}
{W} button.kitToggle > small{{position:relative;flex:none;width:46px;height:24px;font-size:0!important;margin:0!important;padding:0!important;background:#2a2438!important;border:0!important;clip-path:polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px)}}
{W} button.kitToggle > small::after{{content:"";position:absolute;top:4px;left:4px;width:16px;height:16px;background:#6c637c;transition:left .15s}}
{W} button.kitToggle.kitOn > small{{background:#7a4ad0!important;box-shadow:0 0 10px #a45cff}}
{W} button.kitToggle.kitOn > small::after{{left:26px;background:#fff}}
{W} .volumeRow{{padding:8px 10px 8px 14px!important}}
{W} .volumeControls button{{border:0!important;border-radius:0!important;background:#2a2438!important;clip-path:{OCT};box-shadow:none!important}}
{W} .volumeControls button::before,{W} .volumeControls button::after{{display:none!important}}
</style>
<script id="aiuKitJs">
/* 켜짐/꺼짐 글이 있는 단추를 스위치 줄로 표시 */
(function(){{if(typeof show!=='function')return;const mark=()=>{{try{{document.querySelectorAll('#panel .uiwrap button').forEach(b=>{{const sm=b.querySelector(':scope>small');if(!sm)return;const t=sm.textContent.trim();if(t==='켜짐'||t==='꺼짐'){{b.classList.add('kitToggle');b.classList.toggle('kitOn',t==='켜짐')}}}})}}catch(_){{}}}};
const s0=show;show=function(){{const r=s0.apply(this,arguments);mark();setTimeout(mark,0);return r}};
new MutationObserver(()=>mark()).observe(document.getElementById('panel')||document.body,{{childList:true,subtree:true}});}})();
</script>'''
open('/tmp/kit/kit2.html','w').write(css);print(len(css))
