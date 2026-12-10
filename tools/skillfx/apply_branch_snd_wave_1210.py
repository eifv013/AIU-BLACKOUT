"""2026-12-10 요원 갈래 효과음을 원래 기본 스킬(무기 갈래)처럼: 원래 스킬은 시전 때 + 큰 타격(폭발, 내리찍기)마다 소리, 잔타격은 건너뜀.
→ 한 번 쓸 때 첫 타격에 소리, 그 뒤 타격 묶음은 0.25초 넘게 떨어져 있을 때만 다시, 한 번 쓸 때 최대 4번. 다른 시전 소리와 0.08초 안이면 생략. 멱등."""
import sys,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
new="/*2026-12-10 요원 갈래 효과음: 원래 스킬처럼 큰 타격 묶음마다(0.25초 간격, 한 번 쓸 때 최대 4번)*/let __hitSndAt=-9;window.__fxHitSnd=b=>{if(!audio)return;const t=audio.currentTime;if((b.n||0)>=4||t-(b.last??-9)<.25)return;b.last=t;b.n=(b.n||0)+1;if(t-__hitSndAt<.08)return;__hitSndAt=t;skillSound(b.k,b.evo)};"
if new not in s:
    s,n=re.subn(r"/\*2026-12-10 요원 갈래:[^*]*\*/let __hitSndAt=-9;window\.__fxHitSnd=b=>\{.*?skillSound\(b\.k,b\.evo\)\};",lambda m:new,s,count=1,flags=re.S)
    assert n==1
open(P,'w',encoding='utf-8').write(s);print('ok')
