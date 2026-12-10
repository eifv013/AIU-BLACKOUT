"""2026-12-10 융합, 공명, 각성 아이콘: 선 그림(SVG 두세 개) 대신 첫 재료 기본 스킬 아이콘 그림을 공용으로(요원 아이콘 말고 무기 아이콘, 융합마다 달라 보이게). 멱등."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
old="_art=v.keys.length===1?((_ag&&_ag.weapon===v.keys[0]&&AGENT_ICONS[_ag.id])||WEAPON_ICONS[v.keys[0]]):null;if(_art){"
new="_k=v.keys.length===1?v.keys[0]:v.keys.find(k=>WEAPON_ICONS[k]),_art=_k?((v.keys.length===1&&_ag&&_ag.weapon===_k&&AGENT_ICONS[_ag.id])||WEAPON_ICONS[_k]):null;if(_art){el.classList.remove('multi','triple');"
prev="_k=v.keys.length===1?v.keys[0]:(v.keys.find(k=>_ag&&_ag.weapon===k)||v.keys.find(k=>WEAPON_ICONS[k])),_art=_k?((_ag&&_ag.weapon===_k&&AGENT_ICONS[_ag.id])||WEAPON_ICONS[_k]):null;if(_art){el.classList.remove('multi','triple');"
if prev in s:s=s.replace(prev,new)
if new not in s:
    assert s.count(old)==1,s.count(old);s=s.replace(old,new)
open(P,'w',encoding='utf-8').write(s);print('ok')
