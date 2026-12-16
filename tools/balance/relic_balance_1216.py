"""유물 밸런스 개편 (2026-12-16 사용자 시안 TEST 반영, 멱등)
- 유물 20종 x 4등급 수치 상향, 등급 사이 차이 확대. Ω 등급에 추가 효과(bonus) 1개
- 생체 표본: 최대 체력 고정값 → 퍼센트
- 조건부 피해(정예, 표식, 감속 적) 합산 상한 16% → 45% (새 수치가 묻히지 않게)
- 전투 장비 6종 조정 + 생존 한계 장치/종결 프로토콜이 같은 계열 유물 효과를 덮어쓰던 버그(= → +=) 수정
"""
import sys,re,json
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
NEW={'damage':([6,10,15,22],['critd',10]),'cool':([4,7,10,14],['speed',5]),'range':([6,10,15,22],['slow',.3]),'crit':([4,7,10,15],['critd',15]),
'critd':([12,20,30,45],['crit',5]),'armor':([4,6,9,13],['hp',8]),'hp':([6,10,15,22],['regen',.3]),'speed':([4,7,10,14],['magnet',30]),
'regen':([.15,.25,.4,.6],['hp',8]),'xp':([5,8,12,18],['magnet',30]),'magnet':([20,35,50,70],['xp',6]),'pierce':([8,14,20,30],['elite',8]),
'shield':([12,20,30,45],['pierce',10]),'boss':([8,13,19,28],['elite',10]),'slow':([.3,.5,.75,1.1],['chilled',8]),'execute':([15,25,40,60],['damage',5]),
'low':([15,25,40,60],['armor',6]),'elite':([8,13,19,28],['boss',10]),'marked':([10,16,24,35],['crit',4]),'chilled':([10,16,24,35],['slow',.3])}
BL={'critd':'치명타 피해 +{}%','speed':'이동 속도 +{}%','slow':'감속 지속 +{}초','crit':'치명타 확률 +{}%','hp':'최대 체력 +{}%','regen':'초당 회복 +{}','magnet':'회수 범위 +{}','xp':'경험치 +{}%','elite':'정예 피해 +{}%','pierce':'장갑 무시 +{}%','chilled':'감속 적 피해 +{}%','damage':'기본 피해 +{}%','armor':'피해 감소 {}%','boss':'보스 피해 +{}%'}
fmt=lambda v:(('%g'%v))
st=s.find('const ARTIFACTS=')+len('const ARTIFACTS=');arts,end=json.JSONDecoder().raw_decode(s[st:]);en=st+end
for a in arts:
    vals,bonus=NEW[a['key']];v=vals[a['t']-1]
    d=a.get('base_desc') or a['desc']
    a['base_desc']=d
    nd=re.sub(r'(\d+(?:\.\d+)?)(?!.*\d)',fmt(v),d)
    if a['key']=='hp':nd=re.sub(r'\+(\d+(?:\.\d+)?)$',r'+\1%',nd)
    if a['key']=='regen':nd=nd.replace(' HP','')
    a['value']=v
    if a['t']==4:a['bonus']=bonus;nd+=', '+BL[bonus[0]].format(fmt(bonus[1]))
    else:a.pop('bonus',None)
    a['desc']=nd
s=s[:st]+json.dumps(arts,ensure_ascii=False,separators=(',',':'))+s[en:]
# 적용 함수: 한 곳에서 처리(추가, 등급 올리기 둘 다)
STAT="function artifactStat1216(k,v,a){/*RELIC1216*/if(k==='damage')p.damage+=CONFIG.damage*v/100;if(k==='cool')p.interval=Math.max(CONFIG.interval*GLOBAL_CD_FLOOR,p.interval*(v>=0?(1-v/100):1/(1+v/100)));if(k==='range')p.itemRange+=v/100;if(k==='crit')p.crit=Math.min(CRIT_CAP,p.crit+v/100);if(k==='critd')p.critMult=Math.min(2.5,p.critMult+v/100);if(k==='armor')p.itemArmor+=v/100;if(k==='hp'){const add=v>=0?Math.round(p.maxHp*v/100):-(a&&a._hp1216||0);if(v>=0&&a)a._hp1216=(a._hp1216||0)+add;p.maxHp+=add;p.hp=Math.max(1,Math.min(p.maxHp,p.hp+Math.max(0,add)))}if(k==='speed')p.speed*=v>=0?1+v/100:1/(1-v/100);if(k==='regen')p.itemRegen+=v;if(k==='xp')p.itemXp+=v/100;if(k==='magnet')p.magnet+=v;if(k==='pierce')p.itemPierce+=v/100;if(k==='shield')p.itemShield+=v/100;if(k==='boss')p.itemBoss+=v/100;if(k==='slow')p.itemSlow+=v;if(k==='execute')p.itemExecute+=v/100;if(k==='low')p.itemLowHp+=v/100}\n"
APPLY="function applyArtifact(a){if(p.artifacts.length>=ARTIFACT_CAP||p.artifacts.some(v=>v.key===a.key))return false;a={...a};p.artifacts.push(a);artifactStat1216(a.key,a.value,a);if(a.bonus)artifactStat1216(a.bonus[0],a.bonus[1],a);return true}"
UPG="function upgradeArtifact(a){const i=p.artifacts.findIndex(x=>x.key===a.key);if(i<0)return applyArtifact(a);const o=p.artifacts[i];if(o.t>=a.t)return false;/* 예전 효과를 빼고 새 등급 효과를 넣음 */if(o.bonus)artifactStat1216(o.bonus[0],-o.bonus[1],o);artifactStat1216(o.key,-o.value,o);a={...a};p.artifacts[i]=a;artifactStat1216(a.key,a.value,a);if(a.bonus)artifactStat1216(a.bonus[0],a.bonus[1],a);return true}"
if 'RELIC1216' not in s:
    i=s.find('function upgradeArtifact(a){');j=s.find('\n',i);s=s[:i]+STAT+UPG+s[j:]
    i=s.find('function applyArtifact(a){');j=s.find('\n',i);s=s[:i]+APPLY+s[j:]
    a="function artifactConditional(key){return (p?.artifacts||[]).filter(a=>a.key===key).reduce((n,a)=>n+a.value/100,0)}"
    assert a in s;s=s.replace(a,"function artifactConditional(key){return (p?.artifacts||[]).reduce((n,a)=>n+(a.key===key?a.value/100:0)+(a.bonus&&a.bonus[0]===key?a.bonus[1]/100:0),0)}")
    assert s.count('*(1+Math.min(.16,(e.elite')==1;s=s.replace('*(1+Math.min(.16,(e.elite','*(1+Math.min(.45,(e.elite')
    R=[("desc:'최대 체력 +10, 체력 10 회복',cap:3,apply:()=>{p.maxHp+=10;p.hp=Math.min(p.maxHp,p.hp+10)}","desc:'최대 체력 +8%, 체력 10% 회복',cap:3,apply:()=>{const add=Math.round(p.maxHp*.08);p.maxHp+=add;p.hp=Math.min(p.maxHp,p.hp+add+p.maxHp*.1)}"),
       ("desc:'치명타 확률 구간별 강화',cap:3,apply:()=>addCrit(.8)","desc:'치명타 확률 +6%',cap:3,apply:()=>p.crit=Math.min(CRIT_CAP,p.crit+.06)"),
       ("desc:'초당 회복 +0.15 (최대 1)',cap:3,apply:()=>p.itemRegen+=.15","desc:'초당 회복 +0.3 (최대 1)',cap:3,apply:()=>p.itemRegen+=.3"),
       ("desc:'경험치 줍는 범위 +25',cap:3,apply:()=>p.magnet+=25","desc:'회수 범위 +30',cap:3,apply:()=>p.magnet+=30"),
       ("desc:'근원체 피해 +10%',cap:2,apply:()=>p.itemBoss+=.1","desc:'근원체 피해 +15%',cap:2,apply:()=>p.itemBoss+=.15"),
       ("desc:'감속 지속 +0.4초',cap:2,apply:()=>p.itemSlow+=.4","desc:'감속 지속 +0.5초',cap:2,apply:()=>p.itemSlow+=.5"),
       ("apply:()=>p.itemLowHp=.25}","apply:()=>p.itemLowHp+=.25}"),("apply:()=>p.itemExecute=.35}","apply:()=>p.itemExecute+=.35}")]
    for a,b in R:
        if s.count(a)!=1:sys.exit('장비 못 찾음: '+a[:40])
        s=s.replace(a,b)
open(P,'w',encoding='utf-8').write(s);print('ok',len(arts))
