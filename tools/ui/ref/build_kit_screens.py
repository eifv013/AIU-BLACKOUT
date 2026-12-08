import json,base64,io,numpy as np
from PIL import Image
F=json.load(open('/tmp/hqframes.json'));ART=json.load(open('/tmp/hqart.json'))
LO=F['button.hqStatus::after']['url'];HI=F['button.hqIdentity::after,#panel .uiwrap.hqRedesign button.hqOperation::after']['url']
OCT='polygon(9px 0,calc(100% - 9px) 0,100% 9px,100% calc(100% - 9px),calc(100% - 9px) 100%,9px 100%,0 calc(100% - 9px),0 9px)'
FILL='linear-gradient(100deg,#1e1830e6,#16121fd9)';FILLHI='radial-gradient(120% 140% at 0% 0%,#6a3fb0f2,#2c1c4ae6 60%,#1d1530e6)';SELF=FILLHI;OCT6='polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)'
GLOW='drop-shadow(0 0 2px #ead2ff) drop-shadow(0 0 5px #a45cff)'
def fea(im,f):
  w,h=im.size;y,x=np.mgrid[0:h,0:w];dx=np.minimum(x,w-1-x)/(w*f);dy=np.minimum(y,h-1-y)/(h*f)
  a=np.clip(np.minimum(dx,dy),0,1);a=(a*a*(3-2*a)*255).astype('uint8');im=im.convert('RGBA');im.putalpha(Image.fromarray(a));return im
def uri(p,w,q=80,f=0):
  im=Image.open(p).convert('RGB')
  if im.width>w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
  if f:im=fea(im,f)
  b=io.BytesIO();im.save(b,'WEBP',quality=q);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
C0=uri('/tmp/ga/c0.png',200,80,.16);C1=uri('/tmp/ga/c1.png',200,80,.16);C2=uri('/tmp/ga/c2.png',210,80,.16)
CASE=uri('/tmp/gc/chest.png',620,78,.12);BG=uri('/tmp/gc/bg.png',360,60)
def frame(sel,hi=False,fill=None):
  if fill and 'url(' in fill:  # 큰 주 단추(출격, 작전 복귀, 모두 받기): 메인 작전 시작과 같은 그림 + 빛 테두리
    return (f'{sel}{{position:relative!important;isolation:isolate!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;outline:0!important}}'
          f'{sel}::before{{content:""!important;display:block!important;position:absolute!important;inset:0;z-index:-1;background:{fill};clip-path:{OCT};pointer-events:none}}'
          f'{sel}::after{{content:""!important;display:block!important;position:absolute!important;inset:0;z-index:3;pointer-events:none;background:{HI} center/100% 100% no-repeat;filter:{GLOW}}}')
  return (f'{sel}{{position:relative!important;isolation:isolate!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;outline:0!important}}'
          f'{sel}::before{{content:""!important;display:block!important;position:absolute!important;inset:0;z-index:-1;background:{FILLHI if hi else FILL};clip-path:{OCT6};pointer-events:none}}'
          f'{sel}::after{{display:none!important}}')
def hi(sel):
  return f'{sel}::before{{background:{SELF}!important}}{sel}{{color:#fff!important}}'
OPBG=f'linear-gradient(90deg,#1c102bf0 0%,#241437cc 35%,#24143733 70%),url("{ART["op"]}") right center/cover no-repeat'
B='.bf2';G='#panel.growthScreen';S='.srcChest';P='#panel.srcChestPanel'
css='<style id="kitScreens">\n/* 2026-12-09 작전 준비, 레벨업, 상자 화면을 메인/요원 화면과 같은 틀(모서리 잘린 판 + 보라 빛 테두리)로 통일. 상자, 격리 케이스 그림은 GPT 그림 */\n'
# 작전 준비
css+=f'{B} .b2Hero{{border-radius:0!important;clip-path:{OCT}}}'
css+=f'{B} .b2Dots{{gap:6px!important}}'+frame(f'{B} .b2Dot')+hi(f'{B} .b2Dot.on')+f'{B} .b2Dot.on b{{color:#fff!important}}'
css+=frame(f'{B} .b2D')+hi(f'{B} .b2D.on')+f'{B} .b2D{{padding:10px 0!important;transform:none!important;opacity:1!important}}{B} .b2D:not(.on){{opacity:.75!important}}'
css+=frame(f'{B} .b2Goals')+f'{B} .b2Goals{{padding:12px 16px!important}}'
css+=f'{B} .b2Chests{{gap:6px!important}}'+frame(f'{B} .b2C')+hi(f'{B} .b2C.ready')
css+=f'{B} .b2C>svg,{B} .b2C>em{{display:none!important}}{B} .b2C{{padding:4px 2px 10px!important;opacity:1!important}}'
css+=f'{B} .b2C .b2Ch{{display:block;width:88%;aspect-ratio:1.4;margin:0 auto;background:center bottom/contain no-repeat}}'
css+=f'{B} .b2C.shut .b2Ch{{filter:brightness(.5) saturate(.4)}}{B} .b2C.open .b2Ch{{filter:brightness(.35) grayscale(.7)}}{B} .b2C.ready .b2Ch{{animation:b2bob 1.1s ease-in-out infinite}}'
css+=f'{B} .b2C:nth-child(1) .b2Ch{{background-image:url({C0})}}{B} .b2C:nth-child(2) .b2Ch{{background-image:url({C1})}}{B} .b2C:nth-child(3) .b2Ch{{background-image:url({C2})}}'
css+=f'{B} .uiwrap{{padding-bottom:130px!important}}{B} .b2Bar{{gap:6px!important}}'+frame(f'{B} .b2Rd')+hi(f'{B} .b2Rd.on')+f'{B} .b2Rd{{width:64px!important;color:#e5d2ff!important}}'
css+=frame(f'{B} .b2Go',True,OPBG)+f'{B} .b2Go{{color:#fff!important;font-size:22px!important;font-weight:900;letter-spacing:.08em;text-shadow:0 2px 10px #000}}'
# 레벨업
css+=frame(f'{G} .levelSkillChoice')+f'{G} .levelSkillChoice{{padding:12px 14px!important}}'
css+=f'{G} .levelSkillChoice .skillGlyph{{border-radius:0!important;clip-path:{OCT.replace("9px","6px")}}}'
css+=frame(f'{G} .growthActionRow button')
# 상자
css+=f'{P}{{background:linear-gradient(180deg,rgba(8,6,14,.6),rgba(8,6,14,.85)),url({BG}) center/cover no-repeat!important}}'
css+=f'{S} .stage{{width:min(92vw,360px)!important;height:auto!important;aspect-ratio:830/428;margin:2px auto 0!important}}{S} svg.chest{{display:none!important}}'
css+=f'{S} .stage::after{{content:"";position:absolute;inset:0;background:url({CASE}) center/contain no-repeat;filter:brightness(.55) saturate(.6);transition:filter .45s}}{S}.open .stage::after{{filter:none}}{S}.shake .stage::after{{animation:srcShake .5s ease}}{S} .rays{{opacity:.35}}'
css+=frame(f'{S} .cards>button.levelSkillChoice')+f'{S} .cards .choiceStage,{S} .cards .choicePreview,{S} .hint{{display:none!important}}{S} .cards>button.evoGlow{{box-shadow:none!important}}'+hi(f'{S} .cards>button.evoGlow')
css+=frame(f'{P} .chestContinue',True,OPBG)+f'{P} .chestContinue{{color:#fff!important;font-size:20px!important;font-weight:900;letter-spacing:.08em;min-height:64px}}'
css+='\n</style>'
open('/tmp/kit/screens.html','w').write(css);print(len(css))
M='#panel.missions2'
extra=''
for sel in [f'{M} .msTab',f'{M} .msRow',f'{M} .msWallet',f'{M} .msBtn','#panel.shell .volumeRow','#panel.shell .volumeControls button']: extra+=frame(sel)
extra+=hi(f'{M} .msTab.on')+hi(f'{M} .msBtn.go')+f'{M} .msTab.on{{color:#fff!important}}{M} .msBtn.go{{color:#fff!important}}'
fx=frame(f'{M} .msAll',True,OPBG).replace(f'{M} .msAll{{position:relative!important;','{M} .msAll{{'.replace('{M}',M).replace('{{','{')) 
extra+=fx+f'{M} .msAll{{position:fixed!important;color:#fff!important;letter-spacing:.06em;text-shadow:0 2px 10px #000}}{M} .msAll:disabled,{M} .msAll.off{{filter:grayscale(.6) brightness(.6)}}'
css=open('/tmp/kit/screens.html').read().replace('\n</style>',extra+'\n</style>')
open('/tmp/kit/screens.html','w').write(css);print(len(css))
