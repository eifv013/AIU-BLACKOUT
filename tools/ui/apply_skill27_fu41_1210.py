"""2026-12-10 사용자 지시: 스킬 27종 분리 + 새 융합 41 / 공명 21 / 각성 21 적용 (TEST 전용, 멱등).

1) 요원 스킬 14종을 기본 스킬 칸 대체가 아닌 별도 스킬(sg_<요원>)로 분리
   - 요원은 자기 요원 스킬로 시작, 기본 13종은 기본 요원 또는 그 계열 요원 보유 시 획득 가능
   - 요원 스킬도 그 요원을 보유하면 어떤 요원으로 출전해도 획득 가능
   - 요원 갈래 연출 함수의 AG()가 현재 요원(agentIndex)을 바꾸지 않게 고침(색만 바꿈)
2) 기존 융합(기본 9 + 확장 51)과 공명 30을 지우고 새 표(융합 41, 공명 21, 각성 21)로 교체
   데이터: tools/ui/fusion41_1210.json
"""
import json, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
HTML = ROOT / 'docs/test/index.html'
DATA = pathlib.Path(__file__).with_name('fusion41_1210.json')
MARK = '/*SG27_1210*/'

s = HTML.read_text()
if MARK in s:
    print('already applied'); sys.exit(0)

d = json.loads(DATA.read_text())

def obj(name):
    i = s.index('const ' + name + '=') + len('const ' + name + '=')
    depth = 0
    for j in range(i, len(s)):
        c = s[j]
        if c == '{': depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0: return s[i:j + 1]

SIG = json.loads(obj('SIGNATURES'))
EVO = json.loads(obj('EVOLUTION_BRANCH_NAMES'))
WNAME = dict(re.findall(r"(\w+):\{name:'([^']+)',desc:'[^']*',cd:", obj('WEAPONS')))
ab = s[s.index('const AGENT_BRANCHES='):s.index('const __TRAIT_BASE=')]
AGB = {m.group(1): json.loads('[' + m.group(2).replace("'", '"') + ']') for m in re.finditer(r"\n (\w+):\{mul:\[[^\]]*\],fx:\[[^\]]*\],names:\[([^\]]*)\]", ab)}
AGB = {k: [x for x in v] for k, v in AGB.items()}
assert len(AGB) == 14, AGB.keys()

# 스킬 이름 → 무기 id
skill_id = {v: k for k, v in WNAME.items()}
for aid in AGB:
    skill_id[SIG[aid]['name']] = 'sg_' + aid
branches = dict(EVO)
for aid, names in AGB.items():
    branches['sg_' + aid] = names

SHAPE_TXT = {'slash': '광역 베기', 'beam': '직선 관통 피해', 'cone': '전방 피해', 'self': '주변 광역 피해', 'target': '범위 피해'}
MECH_TXT = {'pull': '흡인', 'pullslow': '흡인, 감속', 'push': '넉백', 'slow': '감속', 'chain': '연쇄 피해', 'fire': '추가 폭발', 'burst': '추가 폭발'}
RAD = {'slash': 150, 'beam': 110, 'cone': 190, 'self': 170, 'target': 160}

def shape_of(t):
    if '베기' in t: return 'slash'
    if any(k in t for k in ('직선', '관통', '광선', '단일')): return 'beam'
    if '전방' in t: return 'cone'
    if any(k in t for k in ('제자리', '반격', '주변')): return 'self'
    return 'target'

def mech_of(t):
    if '흡인' in t and '감속' in t: return 'pullslow'
    if '흡인' in t: return 'pull'
    if '넉백' in t: return 'push'
    if '감속' in t: return 'slow'
    if any(k in t for k in ('연쇄', '전격', '전류', '도탄', '낙뢰')): return 'chain'
    if any(k in t for k in ('화염', '불기둥', '용암')): return 'fire'
    return 'burst'

fus = {}
ids = []
for i, (name, ba, sa, bb, sb) in enumerate(d['fs'], 1):
    a, b = skill_id[sa], skill_id[sb]
    ta, tb = branches[a].index(ba), branches[b].index(bb)
    txt = d['desc'].get(ba, '') + ' ' + d['desc'].get(bb, '')
    sh, me = shape_of(txt), mech_of(txt)
    fid = 'nf%02d' % i
    ids.append(fid)
    fus[fid] = {'a': a, 'b': b, 'ta': ta, 'tb': tb, 'name': name, 'awake': '', 'shape': sh, 'mechanic': me,
                'rad': RAD[sh], 'base': 130, 'cd': 2.9, 'desc': SHAPE_TXT[sh] + ', ' + MECH_TXT[me]}
reso = {}
for k, rn, an, pa, pb in d['R']:
    P, Q = fus[ids[pa - 1]], fus[ids[pb - 1]]
    if not P['awake']: P['awake'] = an
    if not Q['awake']: Q['awake'] = an
    reso['nr_' + k] = {'parent': ids[pa - 1], 'partner': ids[pb - 1], 'third': None, 'name': rn, 'awake': an,
                       'shape': P['shape'], 'mechanic': P['mechanic'], 'rad': P['rad'] + 20, 'base': 165, 'cd': 3.0,
                       'desc': P['desc']}

SG_BLOCK = MARK + r"""
(()=>{try{window.SG_OWNER={};window.SG_BASE={};
for(const [aid,b] of Object.entries(AGENT_BRANCHES)){const a=AGENTS.find(x=>x.id===aid);if(!a)continue;const base=a.baseWeapon||a.weapon;if(!WEAPONS[base]||!__TRAIT_BASE[base])continue;const id='sg_'+aid,sg=SIGNATURES[aid]||{};
 a.baseWeapon=base;a.weapon=id;SG_OWNER[id]=a;SG_BASE[id]=base;
 WEAPONS[id]={name:sg.name||a.name,desc:sg.desc||WEAPONS[base].desc,cd:WEAPONS[base].cd,color:a.color||WEAPONS[base].color};
 EVOLUTIONS[id]=sg.evo||EVOLUTIONS[base];
 SKILL_TRAITS[id]=__TRAIT_BASE[base].map((t,i)=>{const stat=String(t[1]).split(' / ').slice(1);return [b.names[i],[b.desc[i],...stat].join(' / '),JSON.parse(JSON.stringify(t[2]||{}))]});
 EVOLUTION_BRANCH_NAMES[id]=b.names.slice();
 for(const T of [MODS,SKILL_CADENCE,SKILL_BALANCE,BRANCH_BALANCE,WEAPON_CURVE,VFX_WEAPON_STYLE,SKILL_GLYPHS,ARMORY_NAMES,SKILL_AUDIO])if(T&&T[base]!==undefined&&T[id]===undefined)T[id]=T[base];
 try{WEAPON_ICONS[id]=AGENT_ICONS[aid]||WEAPON_ICONS[base]}catch(_){}
}}catch(err){console.error(err)}})();
/*FU41_1210*/
(()=>{try{const NF=""" + json.dumps(fus, ensure_ascii=False) + ",NR=" + json.dumps(reso, ensure_ascii=False) + r""";
for(const T of [FUSIONS,EXTENDED_FUSIONS,TRIPLE_FUSIONS,AWAKENINGS])for(const k of Object.keys(T))delete T[k];
for(const [id,f] of Object.entries(NF)){f.color=WEAPONS[f.a]?.color||'#ffffff';EXTENDED_FUSIONS[id]=f;FUSIONS[id]=f;FUSION_MODS[id]=[...fusionCommon,...(['chain','burst','fire','pull','pullslow','push'].includes(f.mechanic)?[['extra','추가 효과 강화 +10%',2]]:[]),...(['slow','pullslow'].includes(f.mechanic)?[['duration','보조 효과 지속 +0.5초',2]]:[])]}
for(const [id,t] of Object.entries(NR)){t.third=FUSIONS[t.partner].a;t.color=FUSIONS[t.parent].color;TRIPLE_FUSIONS[id]=t;FUSIONS[id]={...t,a:FUSIONS[t.parent].a,b:FUSIONS[t.parent].b};AWAKENINGS[id]=t.awake;FUSION_MODS[id]=[...fusionCommon,['extra','추가 효과 강화 +10%',2],['duration','보조 효과 지속 +0.5초',2]]}
}catch(err){console.error(err)}})();
"""

def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (old[:80], n)
    s = s.replace(old, new)

# 1) 요원 갈래 이름 바꿔 끼우기 중단(요원 스킬이 따로 있으므로)
i = s.index('function applyAgentBranches(){')
j = s.index('function signatureAttack(', i)
s = s[:i] + 'function applyAgentBranches(){}\n' + s[j:]
k = s.index('let rifleQueue=[],rifleOwner=null')
s = s[:k] + SG_BLOCK + s[k:]

# 2) 요원 스킬은 그 스킬 주인 요원으로 시전(현재 요원과 무관)
rep("let sig=signatureAttack(AGENTS[agentIndex],id,target,power*(AGENTS[agentIndex].id==='vesper'?.90:1),r,m,evo);if(sig!==null){if(sig){if(!window.__brCastNow)skillSound(SIGNATURE_AUDIO[AGENTS[agentIndex].id]||id,evo);",
    "let __o=(window.SG_OWNER&&SG_OWNER[id])||AGENTS[agentIndex];let sig=signatureAttack(__o,id,target,power*(__o.id==='vesper'?.90:1),r,m,evo);if(sig!==null){if(sig){if(!window.__brCastNow)skillSound(SIGNATURE_AUDIO[__o.id]||id,evo);")

# 3) 요원 갈래 연출이 현재 요원을 바꾸지 않게(색만)
rep("const AG=id=>{try{const i=AGENTS.findIndex(a=>a.id===id);if(i>=0)agentIndex=i}catch(_){}PC=PAL[id]||PC};",
    "const AG=id=>{PC=PAL[id]||PC};")

# 4) 기본 스킬 획득 조건: 그 계열 요원(요원 스킬 주인 포함) 보유
rep("AGENTS.some(a=>a.weapon===id&&owned(a))", "AGENTS.some(a=>(a.weapon===id||a.baseWeapon===id)&&owned(a))", 2)

# 5) 지운 기본 융합 색 참조를 값으로
rep("color===FUSIONS.storm.color", "color==='#ffd184'")

# 6) 요원 정보 글: 요원 스킬은 따로 있는 스킬이라 '계열' 표기 뺌
rep("WEAPONS[a.weapon].name+' 계열 / 진화 갈래 '", "(a.baseWeapon?'':WEAPONS[a.weapon].name+' 계열 / ')+'진화 갈래 '")

HTML.write_text(s)
print('applied', len(fus), 'fusions', len(reso), 'reso')
