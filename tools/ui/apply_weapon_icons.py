# 2026-12-08 (2차) 가-3 스타일 아이콘: 기본 스킬 13종 + 요원 전용 14종(현재 요원의 기본 스킬 칸에 표시)(선 기호 대신 그림). 뱀서, 매직서바이벌, 서바이버.io 비교: 물건 하나가 칸을 채우고 바탕은 단순, 26px에서도 알아보이게
p='docs/test/index.html';s=open(p,encoding='utf-8').read()
def rep(a,b,mark):
    global s
    if mark in s: return
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)
J=open('tools/ui/weapon_icons.js',encoding='utf-8').read()
rep("function skillVisual(id,kind){",J+"\nfunction skillVisual(id,kind){","const WEAPON_ICONS=")
rep("for(const k of v.keys){const part=document.createElement('span');",
    "if(v.keys.length===1&&WEAPON_ICONS[v.keys[0]]){const part=document.createElement('span');part.className='skillArt';part.innerHTML='<img src=\"'+WEAPON_ICONS[v.keys[0]]+'\" alt=\"\">';el.classList.add('art');el.append(part);return el}for(const k of v.keys){const part=document.createElement('span');",
    "part.className='skillArt'")
rep("#skillHud .skillTile.skillClosed svg{width:16px;height:16px}",
    "#skillHud .skillTile.skillClosed svg{width:16px;height:16px}\n/* 칠한 아이콘 */.skillGlyph.art .skillArt{display:block}.skillGlyph.art img{display:block;width:19px;height:19px;object-fit:cover;border-radius:18%}#hud #skillHud .skillGlyph.art{filter:none}#hud #skillHud .skillGlyph.art .skillArt,#hud #skillHud .skillGlyph.art img{width:100%;height:100%}.levelSkillChoice .skillGlyph.art img{width:38px;height:38px}#panel.growthScreen .levelSkillChoice .skillGlyph.art img{width:44px;height:44px}#panel .growthGuidePopup .cdxMat .skillGlyph.art img{width:30px;height:30px}#panel .rosterEmblem .skillGlyph.art img,#panel .rosterTile .skillGlyph.art img,#panel .hqProfilePhoto .skillGlyph.art img{width:100%;height:100%}",
    "/* 칠한 아이콘 */")
open(p,'w',encoding='utf-8').write(s);print('ok')
# 요원 전용 아이콘: 현재 요원의 기본 스킬 칸이면 요원 아이콘
s=open(p,encoding='utf-8').read()
a="if(v.keys.length===1&&WEAPON_ICONS[v.keys[0]]){const part=document.createElement('span');part.className='skillArt';part.innerHTML='<img src=\"'+WEAPON_ICONS[v.keys[0]]+'\" alt=\"\">';"
b="const _ag=(typeof AGENTS!=='undefined'&&typeof agentIndex!=='undefined')?AGENTS[agentIndex]:null,_art=v.keys.length===1?((_ag&&_ag.weapon===v.keys[0]&&AGENT_ICONS[_ag.id])||WEAPON_ICONS[v.keys[0]]):null;if(_art){const part=document.createElement('span');part.className='skillArt';part.innerHTML='<img src=\"'+_art+'\" alt=\"\">';"
if '_art=v.keys' not in s:
    assert s.count(a)==1; s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s);print('agent ok')
