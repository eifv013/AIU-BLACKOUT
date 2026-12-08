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

/* 위 머리띠(뒤로, 홈)는 스크롤해도 항상 고정 */
{W} nav.navTop{{position:sticky!important;top:0;z-index:30}}
{P}{{overflow-y:auto}}
/* 환경 설정: patch.gg Quarantine 설정 화면처럼 칸 없이 글 목록. 이름 왼쪽, 값 오른쪽, 고른 줄은 밝은 띠 + ▶ */
{W}.kitSettings{{background:linear-gradient(180deg,#0d0b16f2,#0d0b16d9 40%,#0d0b16f5),url("{ART['band']}") center top/cover fixed no-repeat!important;min-height:100%}}
{W}.kitSettings section{{margin-top:14px!important}}
{W}.kitSettings section > h3{{font-size:11px!important;letter-spacing:.28em!important;color:#8f7fb0!important;margin:0 0 4px 4px!important}}
{W}.kitSettings .sectionlist{{display:flex!important;flex-direction:column!important;gap:0!important}}
{W}.kitSettings .sectionlist > button,{W}.kitSettings .sectionlist > .volumeRow,{W}.kitSettings section > button{{background:transparent!important;clip-path:none!important;padding:9px 10px!important;min-height:0!important;display:flex!important;flex-direction:row!important;justify-content:space-between!important;align-items:center!important;text-align:left!important;color:#cfc6dd!important;font-size:15px}}
{W}.kitSettings .sectionlist > button b,{W}.kitSettings .volumeRow > b{{font-weight:700!important;letter-spacing:.04em;color:inherit!important;font-size:15px!important}}
{W}.kitSettings .sectionlist > button.selected{{background:#ece3fb!important;color:#120e1b!important}}
{W}.kitSettings .sectionlist > button.selected b{{color:#120e1b!important}}
{W}.kitSettings .sectionlist > button.selected::before{{content:"▶"!important;display:inline!important;position:static!important;background:none!important;clip-path:none!important;margin-right:8px;font-size:12px}}
{W}.kitSettings .sectionlist > button.selected{{justify-content:flex-start!important}}
{W}.kitSettings button.kitToggle > small{{all:unset!important;font-size:14px!important;font-weight:900!important;letter-spacing:.08em;color:#6e6580!important}}
{W}.kitSettings button.kitToggle > small::after{{display:none!important}}
{W}.kitSettings button.kitToggle.kitOn{{background:transparent!important}}
{W}.kitSettings button.kitToggle.kitOn > small{{color:#e9dcff!important}}
{W}.kitSettings .volumeControls{{display:flex;align-items:center;gap:8px}}
{W}.kitSettings .volumeControls button{{background:transparent!important;clip-path:none!important;color:#cfc6dd!important;min-width:28px;padding:2px 6px!important;font-size:16px}}
{W}.kitSettings .volumeControls span{{min-width:44px;text-align:right;color:#e9dcff!important;font-weight:900;font-variant-numeric:tabular-nums}}
{W}.kitSettings .volumeControls .kitVolBar{{display:block;width:96px;height:10px;background:#2a2438;position:relative}}
{W}.kitSettings .volumeControls .kitVolBar i{{position:absolute;left:0;top:0;bottom:0;background:#e9dcff}}
{W}.kitSettings .sectionlist.sectionlist.sectionlist{{display:flex!important;flex-direction:column!important;gap:0!important;grid-template-columns:none!important}}{W}.kitSettings .sectionlist > button.kitToggle.selected{{background:transparent!important;color:#cfc6dd!important;justify-content:space-between!important}}{W}.kitSettings .sectionlist > button.kitToggle.selected b{{color:#cfc6dd!important}}{W}.kitSettings .sectionlist > button.kitToggle.selected::before{{display:none!important;content:none!important}}{W}.kitSettings .sectionlist > button:not(.kitToggle){{text-align:left!important;justify-content:flex-start!important}}{W}.kitSettings .sectionlist > button:active{{background:#ffffff14!important}}
</style>
<script id="aiuKitJs">
/* 켜짐/꺼짐 글이 있는 단추를 스위치 줄로 표시 */
(function(){{if(typeof show!=='function')return;const mark=()=>{{try{{document.querySelectorAll('#panel .uiwrap button').forEach(b=>{{const sm=b.querySelector(':scope>small');if(!sm)return;const t=sm.textContent.trim();if(t==='켜짐'||t==='꺼짐'){{b.classList.add('kitToggle');b.classList.toggle('kitOn',t==='켜짐')}}}});const w=document.querySelector('#panel .uiwrap');if(w&&w.querySelector('.volumeRow')){{w.classList.add('kitSettings');w.querySelectorAll('.volumeControls').forEach(vc=>{{const sp=vc.querySelector('span');if(!sp)return;let bar=vc.querySelector('.kitVolBar');if(!bar){{bar=document.createElement('em');bar.className='kitVolBar';bar.innerHTML='<i></i>';sp.before(bar)}}const v=parseInt(sp.textContent)||0;bar.querySelector('i').style.width=Math.max(0,Math.min(100,v))+'%'}})}}}}catch(_){{}}}};
const s0=show;show=function(){{const r=s0.apply(this,arguments);mark();setTimeout(mark,0);return r}};
new MutationObserver(()=>mark()).observe(document.getElementById('panel')||document.body,{{childList:true,subtree:true}});}})();
</script>'''
open('/tmp/kit/kit2.html','w').write(css);print(len(css))
