#!/usr/bin/env python3
"""2026-12-16 요원 영입 미션/비용 개편 (TEST, Claude)

- 미션 26종(겹침 없음), 비용: 롱샷 무료 / 나머지 크레딧 3,000 + 에테르 7~15 + 다른 재화 2종 각 20
- 챕터 개방 조건 제거
- 서버: supabase/test/r130_recruit_missions.sql (aiu_recruit_agent_r130, 미션 계산, 새 누적 기록)
- 클라이언트: 아래 블록이 AGENTS 비용/조건, canRecruit, recruit(로컬), unlockText, 작전 보고(새 기록)를 바꿈
사용: python3 tools/ui/recruit_1216.py   (여러 번 실행해도 같은 결과)
"""
import re
from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / 'docs/test/index.html'
MA, MB = '<!--RECRUIT130 BEGIN-->', '<!--RECRUIT130 END-->'

REPL = [
    ("pending.kind==='recruit'?'aiu_recruit_agent_r127'", "pending.kind==='recruit'?'aiu_recruit_agent_r130'"),
    ("['Insufficient credits','Insufficient cores','Recruitment condition not met',", "['Insufficient credits','Insufficient cores','Insufficient materials','Recruitment condition not met',"),
    # 로컬(레거시) 정산: 새 기록 합치기
    ("for(const [k,v] of Object.entries(report127()))if(k!=='evolutions'&&k!=='awakenings')progression[k]=(progression[k]||0)+v;",
     "if(window.r130LocalMerge)r130LocalMerge(report127(),win);else for(const [k,v] of Object.entries(report127()))if(k!=='evolutions'&&k!=='awakenings')progression[k]=(progression[k]||0)+v;"),
    # 부서지는 오브젝트 파괴 수
    ("o.hp-=n;if(o.hp>0)return;burst(o.x,o.y,'#b9a88c',12,120);", "o.hp-=n;if(o.hp>0)return;contractAdd('objectsBroken');burst(o.x,o.y,'#b9a88c',12,120);"),
    # 유물 상자 획득
    ("if(chest.artifact){sound('artifact');", "if(chest.artifact){contractAdd('relics');sound('artifact');"),
    # 습격 격퇴
    ("function raidScreenCue(kind){raidCue={kind,at:time,run:p};", "function raidScreenCue(kind){raidCue={kind,at:time,run:p};if(kind==='success')contractAdd('raids');"),
]

JS = r"""
(function(){
/* 영입 미션: [기록, 필요 수, 화면 글, 단위] — 서버 aiu_recruit_mission_r130 과 같은 계산 */
const M={
 vesper:['agentsCleared',8,'서로 다른 요원으로 클리어','명'],blaze:['armoryMods',10,'무기 개조','회'],longshot:['clears',1,'작전 클리어',''],
 rampart:['endlessMin',20,'무한 격리 생존','분'],halo:['healing',5000,'실제 체력 회복',''],scanner:['rescues',30,'돌발 임무 성공',''],
 breaker:['raids',40,'습격 격퇴',''],echo:['mastery15',3,'숙련 Lv.15 요원','명'],inferno:['fastClears',5,'11분 안에 클리어',''],
 frost:['levelUps',600,'누적 레벨업',''],anchor:['supplyGained',3000,'보급물자 모으기',''],thunder:['branches',20,'서로 다른 진화 갈래 사용','종'],
 vortex:['hq',10,'본부 시설 업그레이드',''],requiem:['stars',15,'별 목표 달성',''],ironside:['creditsSpent',50000,'크레딧 사용',''],
 blackbox:['research',10,'연구개발 완료',''],ghost:['cleanMinute',5,'60초 연속 무피해',''],judge:['hardClears',6,'위험 클리어',''],
 aegis:['objectsBroken',300,'오브젝트 파괴',''],oracle:['lv70',1,'작전 중 레벨 70 달성',''],eclipse:['awakenings',3,'Ω 각성',''],
 reaper:['relics',60,'유물 획득',''],bolt:['clears',15,'정화 완료',''],phantom:['envClean',10,'맵 효과에 안 맞고 클리어',''],
 titan:['kills',50000,'누적 처치',''],exorcist:['ownedOthers',10,'요원 영입','명']};
const E={vesper:7,blaze:12,rampart:13,halo:7,scanner:10,breaker:7,echo:12,inferno:8,frost:7,anchor:8,thunder:10,vortex:13,requiem:8,ironside:15,blackbox:9,ghost:12,judge:9,aegis:10,oracle:9,eclipse:9,reaper:9,bolt:9,phantom:12,titan:8,exorcist:9};
const PAIR=[['alloy','tacticalData'],['tacticalData','residualCore'],['residualCore','alloy']];
const ORDER=['vesper','blaze','longshot','rampart','halo','scanner','breaker','echo','inferno','frost','anchor','thunder','vortex','requiem','ironside','blackbox','ghost','judge','aegis','oracle','eclipse','reaper','bolt','phantom','titan','exorcist'];
const COST={};ORDER.forEach((id,i)=>{if(id==='longshot'){COST[id]={};return}const c={credits:3000,cores:E[id]};for(const k of PAIR[i%3])c[k]=20;COST[id]=c});
window.RECRUIT130={M,COST};
const RESEARCH_KEYS=['coolBoost','rangeBoost','armor','xpBoost','creditsBoost','magnet','recovery','coreBoost','enemyBoost','eliteBoost','bossDamage','eliteDamage','startingXp','labSpeed'];
const num=v=>Number.isFinite(+v)&&+v>0?Math.floor(+v):0;
const sumObj=o=>o&&typeof o==='object'?Object.values(o).reduce((a,v)=>a+num(v),0):0;
function have(id){const m=M[id];if(!m)return 0;const g=progression,w=profile;switch(m[0]){
 case 'agentsCleared':return Object.values(g.agentClears||{}).filter(r=>r&&Object.values(r).some(v=>v===true)).length;
 case 'armoryMods':return Object.values(g.armory||{}).reduce((a,v)=>a+sumObj(v?.levels),0);
 case 'clears':return num(w.clears);
 case 'endlessMin':return Math.floor(num(g.endlessBest)/60);
 case 'mastery15':return Object.values(g.mastery||{}).filter(x=>num(x)>=30450).length;
 case 'branches':return Array.isArray(g.branchesUsed)?g.branchesUsed.length:0;
 case 'hq':return sumObj(g.hqFacilities);
 case 'stars':return Object.values(g.stageStarClaims||{}).filter(v=>v===true).length;
 case 'research':return num(w.damage)+num(w.health)+num(w.speed)+RESEARCH_KEYS.reduce((a,k)=>a+num(g[k]),0)+sumObj(g.advancedResearch);
 case 'lv70':return num(g.maxLevel)>=70?1:0;
 case 'ownedOthers':return Math.max(0,(g.owned||[]).length-1);
 case 'creditsSpent':return Math.max(num(g.creditsSpent),num(window.__r131spent));
 default:return num(g[m[0]]);}}
window.recruitProgress130=id=>({have:have(id),need:M[id]?.[1]||0});
for(const a of AGENTS){const c=COST[a.id];if(!c)continue;a.cost=c.credits||0;a.coreCost=c.cores||0;a.extraCost=Object.fromEntries(Object.entries(c).filter(([k])=>k!=='credits'&&k!=='cores'));a.req=null;a.sector=0}
function wallet(k){return k==='credits'?num(profile.credits):num(progression[k])}
function costOk(a){const c=COST[a.id]||{};return Object.entries(c).every(([k,v])=>wallet(k)>=v)}
function missionOk(a){if(!M[a.id])return true;const p=recruitProgress130(a.id);return p.have>=p.need}
canRecruit=function(a){return (!cloudUser||['legacy','server'].includes(currentCombatServerMode()))&&!owned(a)&&missionOk(a)&&costOk(a)};
recruit=function(a){if(!localGrowthAllowed())return false;if(!canRecruit(a))return;for(const [k,v] of Object.entries(COST[a.id]||{})){if(k==='credits')profile.credits-=v;else progression[k]=num(progression[k])-v}progression.owned.push(a.id);if(typeof joined127==='function')joined127(a);saveProfile();saveProgress()};
const UNIT_NUM=id=>M[id][3]==='명'||M[id][3]==='종'||M[id][3]==='분'||M[id][3]==='회'?M[id][3]:'';
unlockText=function(a){if(owned(a))return '영입 완료';const m=M[a.id];if(!m)return '';const p=recruitProgress130(a.id);const u=UNIT_NUM(a.id);return m[2]+' '+Math.min(p.have,p.need).toLocaleString()+'/'+p.need.toLocaleString()+u};
window.recruitCostHtml130=function(a){const c=COST[a.id];if(!c)return '';if(!Object.keys(c).length)return '<span class="rc130"><b>무료</b></span>';return Object.entries(c).map(([k,v])=>'<span class="rc130'+(wallet(k)<v?' short':'')+'">'+(typeof resourceIcon==='function'?resourceIcon(k):'')+'<b>'+v.toLocaleString()+'</b></span>').join('')};
/* 요원 화면: 미션 아래에 비용 아이콘 줄 */
const _ar=agentRoster;agentRoster=function(){const r=_ar.apply(this,arguments);try{const hint=document.querySelector('.rosterUnlock');const a=AGENTS.find(x=>x.id===arguments[0])||(typeof restoreAgent==='function'?restoreAgent():null);if(hint&&!hint.nextElementSibling?.classList.contains('rc130row')){if(a&&!owned(a)&&M[a.id]){const pr=recruitProgress130(a.id),m=M[a.id],u=UNIT_NUM(a.id),done=pr.have>=pr.need;hint.classList.add('rc130m');if(done)hint.classList.add('done');hint.innerHTML='<span class="rc130t"></span><span class="rc130n"></span><span class="rc130bar"><i></i></span>';hint.querySelector('.rc130t').textContent=m[2];hint.querySelector('.rc130n').textContent=Math.min(pr.have,pr.need).toLocaleString()+' / '+pr.need.toLocaleString()+u;hint.querySelector('.rc130bar i').style.width=Math.min(100,pr.need?pr.have/pr.need*100:100)+'%';const row=document.createElement('div');row.className='rc130row';row.innerHTML=recruitCostHtml130(a);hint.after(row)}}}catch(_){}return r};
/* 작전 보고에 새 기록 추가 */
const _rep=report127;report127=function(){const v=_rep();const m=p?.contract127||{};for(const k of ['raids','objectsBroken','relics'])v[k]=Math.max(0,Math.floor(m[k]||0));v.supplyGained=Math.max(0,Math.floor(p?.field?.earned||0));v.envClean=(runStat?.().envHits||0)===0?1:0;let n=0;for(const [id,on] of Object.entries(p?.evolved||{})){if(!on||n>=12)continue;const b=p.traitsChosen?.[id];if(Number.isInteger(b)&&b>=0&&b<=2&&/^[a-z_]+$/.test(id)){v['br_'+id+'_'+b]=1;n++}}return v};
window.r130LocalMerge=function(rep,win){for(const [k,v] of Object.entries(rep)){if(k==='evolutions'||k==='awakenings'||k.startsWith('br_'))continue;if(k==='envClean'){if(win&&v===1)progression.envClean=num(progression.envClean)+1;continue}progression[k]=num(progression[k])+v}
 const br=new Set(Array.isArray(progression.branchesUsed)?progression.branchesUsed:[]);for(const k of Object.keys(rep))if(k.startsWith('br_'))br.add(k.slice(3).replace(/_([0-2])$/,':$1'));progression.branchesUsed=[...br].sort();
 if(win&&operationMode==='campaign'&&time<=660)progression.fastClears=num(progression.fastClears)+1;
 progression.levelUps=num(progression.levelUps)+Math.max(0,Math.min(200,(p?.level||1)-1));progression.maxLevel=Math.max(num(progression.maxLevel),Math.min(200,p?.level||1))};
/* 로컬 저장에서 크레딧이 줄면 사용량 누적 (서버 계정은 서버가 셈) */
let lastCr=null;const _sp=saveProfile;saveProfile=function(){try{if(!cloudUser||currentCombatServerMode()==='legacy'){const c=num(profile.credits);if(lastCr!=null&&c<lastCr)progression.creditsSpent=num(progression.creditsSpent)+(lastCr-c);lastCr=c}}catch(_){}return _sp.apply(this,arguments)};
})();
"""

CSS = """
#panel button.deploy130 small{color:#ffc2c9!important;font-size:12px!important;font-weight:800!important;opacity:1!important;text-shadow:0 1px 2px rgba(0,0,0,.6)}
#panel button.deploy130:not(:disabled) small{color:#a6f7c9!important}
#panel .rosterTile small{font-size:10px!important;color:#e6e1f2!important;text-shadow:0 1px 2px #000,0 0 5px #000}
#panel .rosterTile.recruitReady small{color:#a6f7c9!important}
#panel .rosterTile .rosterOwnership{font-size:10px!important;font-weight:800!important;color:#fff!important;background:rgba(8,6,14,.82)!important}
#panel .rosterTile.recruitReady .rosterOwnership{color:#a6f7c9!important}
#panel .rosterState{font-size:11px!important;font-weight:800!important}
.rosterActions .rosterUnlock.rc130m{grid-column:1/-1;display:grid!important;height:auto!important;min-height:0!important;max-height:none!important;line-height:1.2!important;overflow:visible!important;white-space:normal!important;grid-template-columns:1fr auto;align-items:end;gap:5px 8px;background:rgba(8,6,14,.62)!important;border-radius:8px!important;padding:8px 10px 9px!important;margin-top:6px!important}
.rosterActions .rc130m .rc130t{font-size:14.5px;font-weight:900;color:#fff;line-height:1.25}
.rosterActions .rc130m .rc130n{font-size:14px;font-weight:900;color:#ffd27a;white-space:nowrap}
.rosterActions .rc130m.done .rc130n{color:#6fe0a8}
.rosterActions .rc130m .rc130bar{grid-column:1/-1;height:6px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}
.rosterActions .rc130m .rc130bar i{display:block;height:100%;background:linear-gradient(90deg,#b58cff,#ffd27a);border-radius:3px}
.rosterActions .rc130m.done .rc130bar i{background:#6fe0a8}
.rosterActions .rc130row{justify-self:stretch!important;grid-column:1/-1;display:flex!important;flex:1 1 100%!important;width:100%!important;min-width:100%;flex-flow:row wrap;align-items:center;gap:4px 12px;margin-top:5px}
.rosterActions .rc130row .rc130{display:inline-flex!important;align-items:center;gap:4px;width:auto!important;font-size:13px;color:#f2ecff}
.rosterActions .rc130row .resourceIcon{width:18px!important;height:18px!important;border:0!important;background:none!important;border-radius:0!important}
.rosterActions .rc130row .resourceIcon svg{width:18px;height:18px}
.rosterActions .rc130row b{font-weight:800}
.rosterActions .rc130row .rc130.short b{color:#ff7a88}
"""


def main():
    s = GAME.read_text(encoding='utf-8')
    for a, b in REPL:
        if b in s:
            continue
        assert s.count(a) == 1, a[:60]
        s = s.replace(a, b)
    s = re.sub(re.escape(MA) + r'.*?' + re.escape(MB), '', s, flags=re.S)
    s += MA + '<style id="recruit130Css">' + CSS + '</style><script id="recruit130Js">' + JS + '</script>' + MB
    GAME.write_text(s, encoding='utf-8')
    print('ok')


if __name__ == '__main__':
    main()
