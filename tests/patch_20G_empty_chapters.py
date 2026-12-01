"""CH.02~04는 구역(STAGES)이 아직 없는 빈 챕터. 누르면 구역 목록이 비고 출격은 CH.01로 나가 혼란스러움.
구역이 없는 챕터는 '준비 중'으로 표시하고 누를 수 없게 한다. 구역이 추가되면(STAGES 5개 단위) 자동으로 열린다."""
import sys
p=sys.argv[1] if len(sys.argv)>1 else 'docs/index.html'
s=open(p,encoding='utf-8').read()
old="for(let c=0;c<4;c++)uiButton(chapters,'CH.0'+(c+1),['최초의 블랙아웃','침식의 확산','도시의 종말','현실의 경계'][c],()=>{chapterIndex=c;setup()},chapterIndex===c?'selected':'');"
new="for(let c=0;c<4;c++){const ready=c*5<STAGES.length;uiButton(chapters,'CH.0'+(c+1),ready?['최초의 블랙아웃','침식의 확산','도시의 종말','현실의 경계'][c]:'준비 중',()=>{chapterIndex=c;setup()},chapterIndex===c?'selected':'',!ready)}"
assert s.count(old)==1
s=s.replace(old,new)
# 다른 경로로 빈 챕터가 선택된 채 들어오면 CH.01로 되돌림
old2="function setup(){let a=restoreAgent();"
assert s.count(old2)==1
s=s.replace(old2,"function setup(){if(chapterIndex*5>=STAGES.length)chapterIndex=Math.floor(stageIndex/5);let a=restoreAgent();")
open(p,'w',encoding='utf-8').write(s);print('patched')
