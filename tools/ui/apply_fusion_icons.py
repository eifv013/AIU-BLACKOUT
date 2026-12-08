# 2026-12-08 사용자: 융합 아이콘을 재료 두 개 겹친 것 말고 융합마다 따로 + 스킬 잠긴 칸 크기 맞추기
p='docs/test/index.html';s=open(p,encoding='utf-8').read()
def rep(a,b,mark):
    global s
    if mark in s: return
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)
G=open('tools/ui/fusion_glyphs.js',encoding='utf-8').read()
rep("function skillVisual(id,kind){",G+"\nfunction skillVisual(id,kind){","const FUSION_GLYPHS=")
# 2026-12-08 사용자 반려로 융합 전용 아이콘 표시는 끔(잠긴 칸 수정만 유지)
#rep("if(f)return {keys:[f.a,f.b,...(tr?[FUSIONS[tr.partner].a]:[])],color:f.color,","if(f)return {keys:FUSION_GLYPHS[id]?[id]:[f.a,f.b,...(tr?[FUSIONS[tr.partner].a]:[])],color:f.color,","keys:FUSION_GLYPHS[id]?[id]")
rep("part.style.color=WEAPONS[k]?.color||v.color;part.innerHTML='<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\">'+(SKILL_GLYPHS[k]||SKILL_GLYPHS.supply)",
    "part.style.color=(FUSION_GLYPHS[k]?v.color:WEAPONS[k]?.color)||v.color;part.innerHTML='<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\">'+(SKILL_GLYPHS[k]||FUSION_GLYPHS[k]||SKILL_GLYPHS.supply)","SKILL_GLYPHS[k]||FUSION_GLYPHS[k]")
rep("#skillHud .skillTile.skillClosed svg{width:16px;height:16px}",
    "#skillHud .skillTile.skillClosed svg{width:16px;height:16px}\n/* 잠긴 칸: 다른 칸과 같은 크기, 점선 없음 */#skillHud .skillTile.skillClosed{min-height:0!important;height:auto!important;aspect-ratio:1!important;border:1px solid #2c2838!important;background:#0f0e17!important;color:#5a5370!important;box-sizing:border-box!important}",
    "/* 잠긴 칸: 다른 칸과 같은 크기")
open(p,'w',encoding='utf-8').write(s);print('ok')
