"""메인 화면(본부) 가운데 보석 그림 → 현재 출격 요원 프로필 크게 (2026-12-16 시안 8-2, 멱등, TEST)
- 프로필은 agentArtPack.profiles, 아직 안 불러왔으면 HQ_PORTRAITS 먼저, 불러오면 교체
- 오른쪽, 아래로 배경에 섞이게 흐림(테두리 없음)
"""
import sys,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
old=re.search(r'<div class="hqAgentMark" aria-hidden="true"><svg viewBox="0 0 200 200" fill="none">.*?</svg></div>',s)
NEW='<div class="hqAgentMark hqFace1216" aria-hidden="true"><img alt="" decoding="async"></div>'
if old:s=s[:old.start()]+NEW+s[old.end():]
elif NEW not in s:sys.exit('보석 그림 못 찾음')
a="hero.querySelector('b').textContent=a.name;"
b=a+"{const fi=hero.querySelector('.hqFace1216 img');fi.src=agentArtPack?.profiles?.[a.id]||HQ_PORTRAITS[a.id]||'';if(!agentArtPack)void loadAgentArtPack().then(pk=>{const n=pk?.profiles?.[a.id];if(n&&fi.isConnected)fi.src=n})}/*HQFACE1216*/"
if 'HQFACE1216' not in s:
    if s.count(a)!=1:sys.exit('이름 줄 못 찾음 %d'%s.count(a))
    s=s.replace(a,b)
css='<style id="hqFace1216">.hqAgent{overflow:hidden}.hqAgentMark.hqFace1216{left:0;top:0;bottom:0;width:58%;transform:none;opacity:1;filter:none}.hqAgentMark.hqFace1216 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 20%;-webkit-mask:linear-gradient(90deg,#000 55%,transparent),linear-gradient(#000 70%,transparent);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,#000 55%,transparent),linear-gradient(#000 70%,transparent);mask-composite:intersect}</style>'
if 'id="hqFace1216"' not in s:
    i=s.rfind('</head>');s=s[:i]+css+s[i:]
open(P,'w',encoding='utf-8').write(s);print('ok')
