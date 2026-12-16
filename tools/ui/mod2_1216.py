"""전술 모듈 v2 TEST 반영 (2026-12-16, 멱등). 소스: tools/ui/mod2/{mod2.js,mod2.css,fx.js,assets.js}
 - 전술 탭을 아이템 단위 모듈 화면으로 바꿈(보급, 합성, 강화, 분해, 초월, 장착 8칸, 세트), 서버 aiu_module_v2_*.
 - 전투 스냅샷 v2(수치 그대로) 지원, 모듈 상한 조정, 로컬 작전 스냅샷/보상 상한, 전투 드롭 표시.
 - tactics1216 의 JS(옛 전술 화면)는 빼고 CSS 와 칩 그림만 남김."""
import sys,base64,os,re,json
D=os.path.join(os.path.dirname(__file__),'mod2');T=os.path.join(os.path.dirname(__file__),'tactics1216')
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
def put(s,tag,chunk):
    i=s.rfind(tag)
    return s[:i]+chunk+s[i:] if i>=0 else s.rstrip('\n')+'\n'+chunk+'\n'
chips={k:'data:image/webp;base64,'+base64.b64encode(open(os.path.join(T,f'chip_{k}.webp'),'rb').read()).decode() for k in ['atk','sur','tec','mob','grw','spc']}
a=open(os.path.join(D,'assets.js'),encoding='utf-8').read()
m=json.loads(a[a.index('{'):a.rindex('}')+1]);m['chips']=chips
js=('<script id="mod2js">window.__M2A='+json.dumps(m)+';\n'+open(os.path.join(D,'fx.js'),encoding='utf-8').read()+'\n'
    +open(os.path.join(D,'mod2.js'),encoding='utf-8').read()+'</script>')
css='<style id="mod2css">'+open(os.path.join(D,'mod2.css'),encoding='utf-8').read()+'</style>'
for pat in [r'<script id="mod2js">.*?</script>',r'<style id="mod2css">.*?</style>',r'<script id="tactics1216">.*?</script>']:s=re.sub(pat,'',s,flags=re.S)
# 옛 전술 화면 JS 대신 칩 그림만(다른 화면이 __T1216C 를 씀)
s=put(s,'</body>','<script id="tactics1216">window.__T1216C='+json.dumps(chips)+';</script>')
# 로컬 작전: v2 상태로 스냅샷, 보상 상한을 서버와 맞춤
REP=[("applyModuleCombatStats(p,moduleCombatSnapshot(localModuleState()),","applyModuleCombatStats(p,moduleCombatSnapshot(window.mod2LocalState?mod2LocalState():localModuleState()),"),
     ("return moduleReward(base,rate,.12)}","return moduleReward(base,rate,.6)}"),
     ("masteryGain=moduleReward(masteryGain,p.modules?.mastery,.12);","masteryGain=moduleReward(masteryGain,p.modules?.mastery,.6);"),
     ("coreEarned=moduleReward(coreEarned,p.modules?.core,.08,Math.random());","coreEarned=moduleReward(coreEarned,p.modules?.core,.5,Math.random());")]
for o,n in REP:
    if n in s: continue
    assert s.count(o)==1,('pattern',o[:50],s.count(o))
    s=s.replace(o,n)
s=put(s,'</head>',css);s=put(s,'</body>',js)
open(P,'w',encoding='utf-8').write(s);print('ok')
