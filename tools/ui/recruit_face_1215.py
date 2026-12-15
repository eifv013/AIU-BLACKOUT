"""요원 영입 뒤 '합류' 알림에 예전 그림이 나오던 것 수정 (멱등, TEST)
- joined127이 예전 내장 그림(HQ_PORTRAITS)만 썼음 → 현재 프로필 그림(agentArtPack.profiles)을 쓰고, 아직 못 받았으면 받아서 바꿈
"""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
a="face.src=HQ_PORTRAITS[a.id];face.alt='';"
b="face.src=(typeof agentArtPack!=='undefined'&&agentArtPack?.profiles?.[a.id])||HQ_PORTRAITS[a.id];face.alt='';/*FACE1215*/try{if(typeof agentArtPack==='undefined'||!agentArtPack)void loadAgentArtPack().then(k=>{const n=k?.profiles?.[a.id];if(n&&face.isConnected)face.src=n})}catch(_){}"
if b not in s:
    if s.count(a)!=1: sys.exit('못 찾음')
    s=s.replace(a,b)
open(P,'w',encoding='utf-8').write(s);print('ok')
