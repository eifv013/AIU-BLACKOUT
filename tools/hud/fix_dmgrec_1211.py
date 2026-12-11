"""2026-12-11 전투 기록에 스킬 피해가 '기타'로 잡히던 문제.
원인: 스킬 연출(브리프 스킬, 융합 연출)은 피해를 예약(kPush, kLater)으로 나중에 넣는데, 그때는 무기 표시(vfxWeaponContext)가 이미 지워져 있어 '_other'로 기록됨.
수정: 예약을 만들 때 그 순간의 무기 표시를 함께 저장(o.wc)하고, 피해를 넣을 때와 예약 함수를 실행할 때 잠깐 되살림. 멱등."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read();n=0
WC="(typeof vfxWeaponContext!=='undefined'?vfxWeaponContext:null)"
def rep(a,b):
    global s,n
    if b in s:return
    assert s.count(a)==1,(s.count(a),a[:70]);s=s.replace(a,b);n+=1
rep("function add(o){if(window.__brTag&&!o.snd)o.snd=window.__brTag;",
    "function add(o){if(window.__brTag&&!o.snd)o.snd=window.__brTag;/*DMGREC1211*/if(o.wc===undefined)o.wc="+WC+";")
rep("R.kLater=(c,o)=>{if(!o.done){o.done=1;const _bt=window.__brTag;window.__brTag=o.snd||null;try{o.fn()}catch(_){}window.__brTag=_bt}};",
    "R.kLater=(c,o)=>{if(!o.done){o.done=1;const _bt=window.__brTag,_wc="+WC+";window.__brTag=o.snd||null;if(o.wc&&typeof vfxWeaponContext!=='undefined')vfxWeaponContext=o.wc;try{o.fn()}catch(_){}window.__brTag=_bt;if(o.wc&&typeof vfxWeaponContext!=='undefined')vfxWeaponContext=_wc}};")
rep("o.hit=1;if(o.snd)try{window.__fxHitSnd&&window.__fxHitSnd(o.snd)}catch(_){}try{damage(",
    "o.hit=1;if(o.snd)try{window.__fxHitSnd&&window.__fxHitSnd(o.snd)}catch(_){}const _wc="+WC+";if(o.wc&&typeof vfxWeaponContext!=='undefined')vfxWeaponContext=o.wc;try{damage(")
rep(",o.col||'#ffffff')}catch(_){}}_push(c,o,q,age)}}",
    ",o.col||'#ffffff')}catch(_){}if(o.wc&&typeof vfxWeaponContext!=='undefined')vfxWeaponContext=_wc}_push(c,o,q,age)}}")
open(P,'w',encoding='utf-8').write(s);print('ok',n)
