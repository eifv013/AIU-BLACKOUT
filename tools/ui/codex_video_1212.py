#!/usr/bin/env python3
"""2026-12-12 스킬 도감 영상 (Claude)

스킬 도감(기본/진화, 융합/각성 탭)의 각 칸을 펼치면 실제 게임에서 녹화한 짧은 스킬 영상이 나온다.
- 단계 버튼: 기본 스킬 이름 / 진화(갈래 3개) / 융합 / 공명 / 각성
- 단계마다 쿨타임, 1회 피해(공격력 대비 %, 녹화할 때 실제로 잰 값)
- 레벨업 강화 목록(레벨업마다 고르는 강화와 최대 횟수)
영상 파일은 docs/test/codex-video/ (녹화 도구: tools/codex_video/). 앱에서는 TEST 서버 주소로 받는다.

사용: python3 tools/ui/codex_video_1212.py <stats.json>
여러 번 실행해도 같은 결과(이미 들어간 블록은 교체).
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
import os
GAME = Path(os.environ.get('CV_GAME') or ROOT / 'docs/test/index.html')
MARK_A, MARK_B = '<!--CODEX_VIDEO BEGIN-->', '<!--CODEX_VIDEO END-->'

REPL = [
    ("if(tab==='basic'){for(const [id,w] of Object.entries(WEAPONS)){", "if(tab==='basic'){for(const [id,w] of (window.codexSkillOrder?codexSkillOrder():Object.entries(WEAPONS))){"),
    ("else if(tab==='fusion'){for(const [id,f] of Object.entries(FUSIONS)){", "else if(tab==='fusion'||tab==='resonance'||tab==='awaken'){for(const [id,f] of (window.codexFusionOrder?codexFusionOrder(tab):Object.entries(FUSIONS))){"),
    ("['fusion','융합 / 각성']", "['fusion','융합'],['resonance','공명'],['awaken','각성']"),
    ("if(tab==='basic'||tab==='fusion')select('계열'", "if(tab==='basic'||tab==='fusion'||tab==='resonance'||tab==='awaken')select('계열'"),
    ("brief:'공명 / '+P.name+' + '+Q.name,", "brief:tab==='awaken'?'공명 '+t.name+' Lv.'+RESO_MAX:'공명 / '+P.name+' + '+Q.name,"),
    ("select('계열',[['all','전체 계열'],...Object.entries(WEAPONS).map(", "select('계열',[['all','전체 계열'],...(window.codexSkillOrder?codexSkillOrder():Object.entries(WEAPONS)).map("),
    ("rows.push({title:name+' → '+evo,brief:w.desc,", "rows.push({vk:'b:'+id,vn:name,title:name+' → '+evo,brief:w.desc,"),
    ("rows.push({title:t.name+' → Ω '+t.awake,", "rows.push({vk:(tab==='awaken'?'a:':'r:')+id,title:tab==='awaken'?'Ω '+t.awake:t.name+' → Ω '+t.awake,"),
    ("rows.push({title:f.name+' → Ω '+AWAKENINGS[id],", "rows.push({vk:'f:'+id,title:f.name+(AWAKENINGS[id]?' → Ω '+AWAKENINGS[id]:''),"),
    ("d.append(h);let detail=document.createElement('div');detail.className='codexDetail';for(const line of a.lines){",
     "d.append(h);let detail=document.createElement('div');detail.className='codexDetail';if(a.vk&&window.codexVideoBlock)codexVideoBlock(detail,d,a);else for(const line of a.lines){"),
]

CSS = r"""
#panel .codexEntry .cvBox{display:grid;gap:8px;margin-top:2px}
#panel .codexEntry .cvVid{position:relative;border-radius:8px;overflow:hidden;background:#000;aspect-ratio:4/3}
#panel .codexEntry .cvVid video{display:block;width:100%;height:100%;object-fit:cover}
#panel .codexEntry .cvWait{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#0d0b13;color:#8a84a0;font-size:15px;font-weight:800}
#panel .codexEntry .cvWait[hidden],#panel .codexEntry .cvVid video[hidden]{display:none}
#panel .codexEntry .cvTag{position:absolute;left:8px;top:8px;padding:2px 8px;border-radius:4px;background:rgba(10,8,18,.74);font-size:12px;font-weight:800;color:#f2ecff}
#panel .codexEntry .cvTag em{font-style:normal;margin-right:5px}
#panel .codexEntry .cvStg{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:5px}
#panel .codexEntry .cvStg button{all:unset;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:44px;padding:3px 2px;border-radius:6px;background:#221f2c;color:#cfc8dc;font-size:12.5px;font-weight:800;line-height:1.2;text-align:center;cursor:pointer;overflow:hidden}
#panel .codexEntry .cvStg button span{display:block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#panel .codexEntry .cvStg button small{display:block;font-size:10.5px;font-weight:800;margin-bottom:1px}
#panel .codexEntry .cvStg button.on{background:#6a44b0;color:#fff}
#panel .codexEntry .cvStg button.on small{color:#fff!important}
#panel .codexEntry .cvFx{font-size:14px;font-weight:800;color:#f2ecff;margin:0 2px}
#panel .codexEntry .cvStat{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
#panel .codexEntry .cvStat div{background:#141320;border-radius:6px;padding:7px 9px}
#panel .codexEntry .cvStat small{display:block;font-size:11.5px;color:#8a84a0}
#panel .codexEntry .cvStat b{display:block;font-size:15px;font-weight:900;color:#f2ecff}
#panel .codexEntry .cvHd{font-size:13px;font-weight:900;color:#d9d2ea;margin:4px 2px 0}
#panel .codexEntry .cvHd small{font-weight:700;color:#8a84a0;margin-left:6px;font-size:11.5px}
#panel .codexEntry .cvMod{display:flex;justify-content:space-between;gap:8px;font-size:13px;color:#cfc8dc;margin:0 2px}
#panel .codexEntry .cvMod i{font-style:normal;color:#8a84a0;white-space:nowrap}
#panel .codexEntry .cvLine{font-size:12.5px;color:#a79fc0;margin:0 2px}
"""

JS = r"""
(function(){
const COL={base:'#d9d2ea',evo:'#f2c25e',fus:'#52b4ff',res:'#b48cff',awk:'#ff5c7a'};
const TAG={evo:'진화',fus:'융합',res:'공명',awk:'각성'};
function src(n,ext){return (window.AIU_ASSET_ROOT||'')+'codex-video/'+n+'.'+ext}
function pct(st){if(!st||!st.hit)return '-';return '공격력의 '+Math.round(st.hit/st.atk*100)+'%'}
function sec(st){return st&&st.cd?(Math.round(st.cd*10)/10)+'초':'-'}
function fxOf(t){return String(t||'').split(' / ')[0]}
function stagesOf(a){const [k,id]=a.vk.split(':');
 if(k==='b')return [{lab:a.vn||WEAPONS[id].name,s:'base',c:'b_'+id,fx:WEAPONS[id].desc},...(SKILL_TRAITS[id]||[]).map((t,i)=>({lab:evolutionBranchName(id,i),s:'evo',c:'e_'+id+'_'+i,fx:fxOf(t[1])}))];
 if(k==='f')return [{lab:FUSIONS[id].name,s:'fus',c:'f_'+id,fx:FUSIONS[id].desc}];
 const t=TRIPLE_FUSIONS[id];return k==='a'?[{lab:t.awake,s:'awk',c:'a_'+id,fx:t.desc}]:[{lab:t.name,s:'res',c:'r_'+id,fx:t.desc}]}
function modsOf(a){const [k,id]=a.vk.split(':');return (k==='b'?MODS[id]:FUSION_MODS[id])||[]}
/* 순서: 요원 탭의 요원 순서(AGENTS). 기본 스킬 = 그 요원의 스킬, 융합 = 재료 스킬 주인 요원 순서, 공명 = 재료 융합 순서 */
function agentRank(w){const i=AGENTS.findIndex(a=>a.weapon===w);return i<0?999:i}
window.codexSkillOrder=function(){return Object.entries(WEAPONS).sort((x,y)=>agentRank(x[0])-agentRank(y[0]))};
window.codexFusionOrder=function(tab){const e=Object.entries(FUSIONS),key=id=>{const f=FUSIONS[id];const r=[agentRank(f.a),agentRank(f.b)].sort((a,b)=>a-b);return r[0]*1000+r[1]};
 const fu=e.filter(([id])=>!TRIPLE_FUSIONS[id]).sort((x,y)=>key(x[0])-key(y[0])),pos=Object.fromEntries(fu.map(([id],i)=>[id,i]));
 const rk=id=>{const t=TRIPLE_FUSIONS[id],r=[pos[t.parent]??999,pos[t.partner]??999].sort((a,b)=>a-b);return r[0]*1000+r[1]};
 const tr=e.filter(([id])=>TRIPLE_FUSIONS[id]).sort((x,y)=>rk(x[0])-rk(y[0]));return tab==='fusion'?fu:tab==='resonance'||tab==='awaken'?tr:fu.concat(tr)};
let io=null;
function watch(v){try{if(!io)io=new IntersectionObserver(es=>{for(const x of es){const v=x.target;if(!x.isIntersecting)v.pause();else if(v.closest('details')?.open&&v.dataset.on)v.play().catch(()=>{})}},{threshold:.3});io.observe(v)}catch(_){}}
window.codexVideoBlock=function(detail,d,a){
 const st=stagesOf(a),S=window.CODEX_VIDEO_STATS||{};let cur=0;
 const box=document.createElement('div');box.className='cvBox';detail.append(box);
 const vb=document.createElement('div');vb.className='cvVid';const v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='none';
 const tag=document.createElement('span');tag.className='cvTag';const wait=document.createElement('div');wait.className='cvWait';wait.textContent='준비중';vb.append(v,wait,tag);box.append(vb);
 let row=null;if(st.length>1){row=document.createElement('div');row.className='cvStg';box.append(row)}
 const fx=document.createElement('div');fx.className='cvFx';box.append(fx);
 const stat=document.createElement('div');stat.className='cvStat';box.append(stat);
 const [k]=a.vk.split(':');
 if(k!=='b')for(const line of a.lines){if(/\(최대 \d+회\)$/.test(line)||st.some(x=>x.fx===line)||(k==='f'&&/^각성: 융합/.test(line))||(k==='a'&&/^(두 융합|각성: 공명)/.test(line)))continue;const t=document.createElement('small');t.className='cvLine';t.textContent=line;box.append(t)}
 const mods=modsOf(a);if(mods.length){const h=document.createElement('div');h.className='cvHd';h.textContent='레벨업 때 올릴 수 있는 강화';box.append(h);for(const m of mods){const r=document.createElement('div');r.className='cvMod';const n=document.createElement('span');n.textContent=m[1];const i=document.createElement('i');i.textContent='최대 '+m[2]+'회';r.append(n,i);box.append(r)}}
 function show(i){cur=i;const s=st[i];const ok=!window.CODEX_VIDEO_CLIPS||CODEX_VIDEO_CLIPS.has(s.c);wait.hidden=ok;v.hidden=!ok;if(!ok){v.pause();v.removeAttribute('src');delete v.dataset.src;v.removeAttribute('poster')}else{v.poster=src(s.c,'jpg');v.dataset.src=src(s.c,'mp4')}
  tag.replaceChildren();if(TAG[s.s]){const e=document.createElement('em');e.style.color=COL[s.s];e.textContent=TAG[s.s];tag.append(e)}tag.append(document.createTextNode(s.lab));
  fx.textContent=s.fx;const ss=S[s.c];stat.innerHTML='';for(const [l,val] of [['쿨타임',sec(ss)],['1타 피해',pct(ss)]]){const c=document.createElement('div');const a1=document.createElement('small');a1.textContent=l;const b1=document.createElement('b');b1.textContent=val;c.append(a1,b1);stat.append(c)}
  if(row)for(const b of row.children)b.classList.toggle('on',+b.dataset.k===i);
  if(d.open&&ok){v.src=v.dataset.src;v.dataset.on=1;v.play().catch(()=>{})}}
 if(row)st.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.dataset.k=i;if(TAG[s.s]){const sm=document.createElement('small');sm.style.color=COL[s.s];sm.textContent=TAG[s.s];b.append(sm)}const sp=document.createElement('span');sp.textContent=s.lab;b.append(sp);b.onclick=e=>{e.preventDefault();e.stopPropagation();show(i)};row.append(b)});
 d.addEventListener('toggle',()=>{if(d.open){for(const o of document.querySelectorAll('#panel details.codexEntry[open]'))if(o!==d)o.open=false;for(const o of document.querySelectorAll('#panel .cvVid video'))if(o!==v)o.pause();if(!v.dataset.src)return;if(!v.src||v.src!==v.dataset.src)v.src=v.dataset.src;v.dataset.on=1;v.play().catch(()=>{})}else{v.pause();delete v.dataset.on}});
 watch(v);show(0)};
})();
"""


def main():
    stats = json.load(open(sys.argv[1]))
    s = GAME.read_text(encoding='utf-8')
    for a, b in REPL:
        if b in s:
            continue
        assert s.count(a) == 1, a
        s = s.replace(a, b)
    s = re.sub(re.escape(MARK_A) + r'.*?' + re.escape(MARK_B), '', s, flags=re.S)
    slim = {k: {'cd': round(v['cd'], 3), 'hit': round(v['hit'], 2), 'atk': round(v['atk'], 3)} for k, v in sorted(stats.items())}
    clips = sorted(x.stem for x in (GAME.parent / 'codex-video').glob('*.mp4'))
    block = (MARK_A + '<style id="codexVideoCss">' + CSS + '</style><script id="codexVideoJs">window.CODEX_VIDEO_STATS='
             + json.dumps(slim, ensure_ascii=False, separators=(',', ':')) + ';window.CODEX_VIDEO_CLIPS=new Set(' + json.dumps(clips, separators=(',', ':')) + ');' + JS + '</script>' + MARK_B)
    i = s.rfind('</body>')
    s = s[:i] + block + s[i:] if i >= 0 else s + block
    GAME.write_text(s, encoding='utf-8')
    print('ok', len(slim))


if __name__ == '__main__':
    main()
