"""2026-12-10 요원 갈래 효과음: 맞을 때마다 → 한 번 쓸 때 첫 타격 순간에 한 번만(정신없음 지적). 다른 시전과 0.15초 안에 겹치면 생략. 멱등."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
old="let __hitSndAt=-9;window.__fxHitSnd=b=>{if(!audio)return;const t=audio.currentTime;if(t-(b.last??-9)<.12||t-__hitSndAt<.06)return;b.last=__hitSndAt=t;skillSound(b.k,b.evo)};"
new="let __hitSndAt=-9;window.__fxHitSnd=b=>{if(b.done||!audio)return;b.done=1;const t=audio.currentTime;if(t-__hitSndAt<.15)return;__hitSndAt=t;skillSound(b.k,b.evo)};"
if new not in s:
    assert s.count(old)==1;s=s.replace(old,new)
s=s.replace("/*2026-12-10 요원 갈래: 맞는 순간 소리(한 시전에 0.12초 간격, 전체 0.06초 간격)*/","/*2026-12-10 요원 갈래: 한 번 쓸 때 첫 타격 순간에 소리 한 번*/")
open(P,'w',encoding='utf-8').write(s);print('ok')
