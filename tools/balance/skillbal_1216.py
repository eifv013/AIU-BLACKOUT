"""2026-12-16 스킬 피해 밸런스 패치 (사용자 지시 '밸런스패치진행해').
skillbal_1216.json 의 배율을 docs/test/index.html 에 <script id="skillBal1216"> 로 넣는다(멱등).
damage() 를 감싸서 지금 피해를 주는 스킬(vfxWeaponContext)과 그 스킬의 단계(기본, 갈래 Lv5~8, 진화, 융합, 각성)에 맞는 배율을 곱한다.
기본 Lv1~4: B, 갈래 고른 Lv5~8: B에서 L로 고르게, 진화: E, 융합: F, 각성: A. 도감 1타 피해 숫자(CODEX_VIDEO_STATS)도 같은 배율로 맞춘다."""
import json,re,os
ROOT=os.path.dirname(os.path.abspath(__file__))+'/../..'
P=ROOT+'/docs/test/index.html';T=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/skillbal_1216.json'))
JS=r"""<script id="skillBal1216">/* 2026-12-16 스킬 피해 밸런스: tools/balance/skillbal_1216.py */
(()=>{const T=__T__;window.SKILL_BAL_1216=T;
function mul(id){try{if(!id||!p)return 1;if(p.awakened&&p.awakened[id])return T.a[id]??1;if(p.fusions&&p.fusions[id])return T.f[id]??1;const lv=p.weapons&&p.weapons[id];if(!lv)return 1;const B=T.b[id]??1,b=p.traitsChosen&&p.traitsChosen[id];if(b===undefined||b===null||lv<5)return B;if(p.evolved&&p.evolved[id])return (T.e[id]||[])[b]??B;const L=(T.l[id]||[])[b]??B;if(lv>=8)return L;let V=T.lv&&T.lv[id];if(V&&Array.isArray(V[0]))V=V[b];if(V){/* 2026-12-22 갈래 Lv5~7: 피해가 Lv4→Lv8로 고르게 늘도록(전에는 배율만 B→L로 옮겨 Lv5가 Lv8보다 세던 문제) */const t=(lv-4)/4,q=V[0]*B/L,r=V[lv-4];if(r>0&&q>0)return L*Math.pow(q,1-t)/r}return B+(L-B)*(lv-5)/3}catch(_){return 1}}
window.skillBalMul1216=mul;
const _d=damage;damage=function(e,n,c,o){const id=typeof vfxWeaponContext!=='undefined'?vfxWeaponContext:null;if(id&&typeof n==='number')n*=mul(id);return _d.call(this,e,n,c,o)};
try{const S=window.CODEX_VIDEO_STATS;if(S&&!S.__bal1216){S.__bal1216=1;for(const k of Object.keys(S)){const v=S[k];if(!v||typeof v.hit!=='number')continue;let m=1,q;if(q=k.match(/^b_(.+)$/))m=T.b[q[1]]??1;else if(q=k.match(/^e_(.+)_(\d)$/))m=(T.e[q[1]]||[])[+q[2]]??(T.b[q[1]]??1);else if(q=k.match(/^f_(.+)$/))m=T.f[q[1]]??1;v.hit*=m;if(typeof v.max==='number')v.max*=m}}}catch(_){}
})();</script>"""
s=open(P,encoding='utf8').read()
# 각성은 그 융합 칸을 바꾸는 단계(사용자 설계): 각성하면 바탕 융합은 사라지고 각성 스킬만 그 칸에 남음
A2="p.fusions[id]=3;p.awakened[id]=1;p.cooldowns[id]=0;runAwakenings++\n}"
if '/*AWREPL1216*/' not in s:
    assert s.count(A2)==1;s=s.replace(A2,"p.fusions[id]=3;p.awakened[id]=1;p.cooldowns[id]=0;runAwakenings++;/*AWREPL1216*/if(p.lastAw127)p.lastAw127[id]=p.lastAw127[key];delete p.fusions[key];delete p.fusionMods[key];delete p.cooldowns[key]\n}")
# 썬더 월: 첫 기둥 줄이 요원에게서 140 떨어져 있어 가까이 붙은 적은 한 번도 안 맞던 것 → 방패를 내려찍는 자리(이미 있는 연출)에 범위 피해 추가
A="dustRing(x0,y0,90*K,T1);add({k:'kLater',dur:.05,delay:T1,fn:()=>{fuShake(1);hitStopFx(30)},t:3});"
if '/*TW1216*/' not in s:
    assert s.count(A)==1;s=s.replace(A,A+"/*TW1216*/kAreaHit(x0,y0,95*K,T1,30*P,ablue,22);")
blk=JS.replace('__T__',json.dumps(T,separators=(',',':')))
s=re.sub(r'<script id="skillBal1216">.*?</script>','',s,flags=re.S)
s=s.rstrip()+'\n'+blk+'\n'
open(P,'w',encoding='utf8').write(s);print('ok',len(blk))
