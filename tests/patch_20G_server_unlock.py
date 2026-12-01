"""20G: 서버 전환 계정의 출격 선택 제한(정규 격리 1구역 일반만) 해제.
보상 규칙이 1개뿐이던 시범 단계 제한. 20G-B로 90개가 모두 켜졌으므로 일반 계정과 같은 해금 규칙을 쓴다.
서버(run_begin)도 구역/작전 해금을 따로 검사하므로 화면을 우회해도 잠긴 작전은 시작되지 않는다."""
import sys
p=sys.argv[1] if len(sys.argv)>1 else 'docs/index.html'
s=open(p,encoding='utf-8').read()
R=[
 ("function setup(){if(currentCombatServerMode()==='server'){operationMode='campaign';stageIndex=0;diffIndex=0;chapterIndex=0;}let a=restoreAgent();",
  "function setup(){let a=restoreAgent();"),
 ("operationMode===id?'selected':'',id!=='campaign'&&(currentCombatServerMode()==='server'||!stageOpen(2)));",
  "operationMode===id?'selected':'',id!=='campaign'&&!stageOpen(2));"),
 ("chapterIndex===c?'selected':'',currentCombatServerMode()==='server'&&c!==0);",
  "chapterIndex===c?'selected':'');"),
 ("i===stageIndex?'selected':'',!stageOpen(i)||(currentCombatServerMode()==='server'&&i!==0))});",
  "i===stageIndex?'selected':'',!stageOpen(i))});"),
 ("i===diffIndex?'selected':'',currentCombatServerMode()==='server'&&i!==0));",
  "i===diffIndex?'selected':''));"),
 ("(currentCombatServerMode()==='server'?'SERVER V2 PILOT · 지원품 '+selectedSupplies.size+'종 / ': '')",
  "(currentCombatServerMode()==='server'?'서버 정산 작전 · 지원품 '+selectedSupplies.size+'종 / ': '')"),
]
R2=[
 # 출격 버튼 쪽에 남아 있던 두 번째 시범 제한 (setup 화면과 별개)
 ("if(currentCombatServerMode()==='server'){if(operationMode!=='campaign'||stageIndex!==0||diffIndex!==0){alert('시범 작전은 SECTOR 01 일반 난이도만 지원합니다.');return;}if(!await checkServerCombatIdle())return;}",
  "if(currentCombatServerMode()==='server'){if(!await checkServerCombatIdle())return;}"),
]
for a,b in R+R2:
    assert s.count(a)==1, a[:60]
    s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s);print('patched',len(R))
