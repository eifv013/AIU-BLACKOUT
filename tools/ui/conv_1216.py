"""2026-12-16 편의 탭 / MAP / 냉각 장치 지원 TEST 반영. 다시 돌려도 같은 결과(멱등)."""
import re,pathlib
R=pathlib.Path(__file__).resolve().parents[2];P=R/'docs/test/index.html';D=pathlib.Path(__file__).parent/'conv1216'
s=P.read_text(encoding='utf-8')
REPL=[
 ("['heal','응급 의료 지원','다음 출격 최대 체력 +10','CR',350,3,'daily','heal',1]","['cool','냉각 장치 지원','다음 출격 쿨타임 -5%','CR',350,3,'daily','cool',1]"),
 ("'의료, 탄약, 회수 지원 각 1개'","'냉각, 탄약, 회수 지원 각 1개'"),
 ("'heal','ammo','scan'","'cool','ammo','scan'"),
 ("if(k==='heal'){p.maxHp+=10;p.hp+=10}","if(k==='cool')p.supplyCool=.05;"),
 ("['응급 의료 지원','다음 출격에서 최대 체력이 10 늘어나요.']","['냉각 장치 지원','다음 출격에서 스킬 쿨타임이 5% 줄어요.']"),
]
for a,b in REPL:
    if a in s: s=s.replace(a,b)
    elif b not in s: raise SystemExit('없음: '+a[:60])
js=(D/'conv.js').read_text(encoding='utf-8');css=(D/'conv.css').read_text(encoding='utf-8')
blk='<!--CONV1216 BEGIN--><style id="conv1216css">'+css+'</style><script id="conv1216">'+js+'</script><!--CONV1216 END-->'
if '<!--CONV1216 BEGIN-->' in s: s=re.sub(r'<!--CONV1216 BEGIN-->.*?<!--CONV1216 END-->',lambda m:blk,s,flags=re.S)
else:
    i=s.rfind('</body>');s=s[:i]+blk+s[i:] if i>=0 else s+blk
P.write_text(s,encoding='utf-8');print('ok',len(blk)//1024,'KB')
