"""2026-12-11 사용자: 갈래(Lv.5 특성) 선택 창에도 레벨업 창 위의 융합/각성 레벨 칸과 도감(진화, 융합, 공명, 각성) 줄을 넣기. 멱등."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read();n=0
a="let label=document.createElement('b');label.textContent=weaponName(id);panel.append(label);SKILL_TRAITS[id].forEach("
b="/*TRAITQUOTA1211*/try{panel.classList.add('traitScreen');renderGrowthQuota(panel)}catch(_){}let label=document.createElement('b');label.textContent=weaponName(id);panel.append(label);SKILL_TRAITS[id].forEach("
if b not in s:
    assert s.count(a)==1;s=s.replace(a,b);n+=1
css='<style id="traitQuota1211">html body #panel.traitScreen .growthEmblems button{border:0!important;box-shadow:none!important;background:transparent!important;outline:0!important}html body #panel.traitScreen .growthCircuitBox{margin:6px auto 14px!important}</style>'
if 'id="traitQuota1211"' not in s:s=s.rstrip()+'\n'+css+'\n';n+=1
open(P,'w',encoding='utf-8').write(s);print('ok',n)
