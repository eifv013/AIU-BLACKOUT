"""휴대폰 화면에서 자원 숫자(크레딧 186,273 등)가 두 줄로 꺾이는 문제 수정.
숫자는 한 줄로 고정하고, 칸보다 길면 글자 크기를 줄여 전부 보이게 한다(자르지 않음)."""
import sys
p=sys.argv[1] if len(sys.argv)>1 else 'docs/index.html'
s=open(p,encoding='utf-8').read()
old="function shell(html){show('<div class=\"uiwrap\">'+html+'</div>');panel.classList.add('shell');return panel.firstElementChild}"
assert s.count(old)==1
new=("// 숫자 칸 맞춤: 한 줄 유지, 넘치면 1px씩 줄임(최소 11px)\n"
"function fitMetricNumbers(root){if(!root)return;root.querySelectorAll('.metric strong').forEach(el=>{el.style.whiteSpace='nowrap';el.style.overflowWrap='normal';el.style.fontSize='';let size=parseFloat(getComputedStyle(el).fontSize)||19;let guard=0;while(el.scrollWidth>el.clientWidth+0.5&&size>11&&guard++<12){size-=1;el.style.fontSize=size+'px'}})}\n"
"function shell(html){show('<div class=\"uiwrap\">'+html+'</div>');panel.classList.add('shell');const root=panel.firstElementChild;fitMetricNumbers(root);requestAnimationFrame(()=>fitMetricNumbers(root));return root}")
s=s.replace(old,new)
# 화면 크기 변경 시 다시 맞춤
anchor='async function bootCloud(){'
assert s.count(anchor)==1
s=s.replace(anchor,"addEventListener('resize',()=>fitMetricNumbers(panel));\n"+anchor)
open(p,'w',encoding='utf-8').write(s);print('patched')
