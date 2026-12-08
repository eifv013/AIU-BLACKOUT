# 2026-12-08 사용자: 터치하고 들어갈 때 번쩍임이 너무 많음 -> 번개, 정전 깜빡임, 화면 깜빡임 없이 자연스럽게 겹쳐 넘어가기
p='docs/test/index.html';s=open(p,encoding='utf-8').read()
def rep(a,b,mark=None):
    global s
    if (mark or b) in s: return
    assert s.count(a)==1,a[:60]; s=s.replace(a,b)
rep("root.classList.add('entering');strike(true);nextBolt=","root.classList.add('entering');nextBolt=")
rep("res()},1050);setTimeout(()=>{stopFx();root.remove();setTimeout(()=>document.body.classList.remove('aiuEntering'),900)},1450)",
    "res()},120);setTimeout(()=>{stopFx();root.remove();setTimeout(()=>document.body.classList.remove('aiuEntering'),700)},760)")
css="/* aiuSoftEnter */#aiuBoot.entering .bootArt{animation:none!important}#aiuBoot.entering .bootFlash,#aiuBoot.entering .bootWarp{display:none!important}#aiuBoot.leaving{animation:aiuSoftOut .6s ease-in-out forwards!important}body.aiuEntering #panel{animation:aiuSoftIn .6s ease-in-out both!important}@keyframes aiuSoftOut{from{opacity:1}to{opacity:0}}@keyframes aiuSoftIn{from{opacity:0}to{opacity:1}}"
rep("#aiuBoot.entering .bootArt{animation:bootBlackout 1.05s steps(1,end) forwards!important}",css,mark="/* aiuSoftEnter */")
open(p,'w',encoding='utf-8').write(s);print('ok')
