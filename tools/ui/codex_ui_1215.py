#!/usr/bin/env python3
"""2026-12-15 스킬 도감 보기 개선(Claude). 여러 번 실행해도 같은 결과.
- 탭을 한 줄로, 검색과 계열 고르기를 한 줄로(칸 아끼기)
- 목록 칸: 왼쪽에 스킬 아이콘(융합은 재료 둘, 각성은 각성 아이콘), 기본 스킬은 이름 + 진화 갈래 이름 칩
- 펼친 칸: 강화 목록 2칸 배치, 글자 크기 정리
GPT가 만든 부분(각성 행 내용, R127 집중 미리보기, a_nr_D/E 영상 비율)은 건드리지 않음."""
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
G = ROOT / 'docs/test/index.html'
A, B = '<!--CODEX_UI1215 BEGIN-->', '<!--CODEX_UI1215 END-->'
HOOK_OLD = "window.codexVideoBlock=function(detail,d,a){\n"
HOOK_NEW = "window.codexVideoBlock=function(detail,d,a){try{window.codexRow1215&&codexRow1215(d,a)}catch(_){}\n"
BLOCK = A + r"""<style>
#panel .codexTabs{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px}
#panel .codexTabs button{padding:9px 1px;font-size:12px;white-space:nowrap;letter-spacing:-.3px}
#panel .codexControls{grid-template-columns:minmax(0,1fr) 36%;align-items:stretch;gap:5px}
#panel .codexControls .authfield{margin:0;min-width:0;padding:9px 10px;font-size:13px}
#panel .codexControls .codexFilters select{padding:9px 6px}
#panel .codexCount{margin:2px 2px 0}
#panel .codexEntry{padding:8px 9px}
#panel .codexEntry summary{display:grid;grid-template-columns:46px minmax(0,1fr);gap:10px;align-items:center;padding-right:18px}
#panel .codexEntry summary:after{top:50%;transform:translateY(-50%);font-size:16px}
#panel .cxIc{width:46px;height:46px;border-radius:8px;background:#0e0c14;overflow:hidden;position:relative;display:block}
#panel .cxIc img{width:100%;height:100%;object-fit:cover;display:block}
#panel .cxIc.two img{position:absolute;width:33px;height:33px;border-radius:6px}
#panel .cxIc.two img:first-child{left:0;top:0}
#panel .cxIc.two img:last-child{right:0;bottom:0;box-shadow:0 0 0 2px #1b1e2c}
#panel .cxIc .cxOm{position:absolute;left:1px;bottom:0;font-size:13px;font-weight:900;color:#ff5c7a;text-shadow:0 0 3px #000,0 0 6px #000;line-height:1}
#panel .cxTx{min-width:0;display:block}
#panel .cxTx>b{font-size:15px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#panel .cxTx>small{margin-top:3px;font-size:11.5px;line-height:1.35}
#panel .cxCh{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
#panel .cxCh i{font-style:normal;font-size:11px;font-weight:800;color:#f2c25e;background:#2a2333;border-radius:4px;padding:2px 6px;line-height:1.35}
#panel .codexEntry .cvBox{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
#panel .codexEntry .cvBox>*{grid-column:1/-1}
#panel .codexEntry .cvBox>.cvMod{grid-column:auto;display:flex;justify-content:space-between;align-items:center;gap:4px;background:#141320;border-radius:6px;padding:7px 8px;font-size:12px}
#panel .codexEntry .cvBox>.cvMod i{font-style:normal;font-size:11px;color:#9a93b0;white-space:nowrap}
#panel .codexEntry .cvFx{font-size:14px;font-weight:800;color:#f2ecff}
#panel .codexEntry .cvHd{font-size:12.5px;font-weight:800;color:#cfc8dc;margin-top:2px}
#panel .codexEntry .cvLine{margin:0;font-size:12px}
</style><script>
window.codexRow1215=function(d,a){const h=d.querySelector('summary');if(!h||h.dataset.r1215)return;h.dataset.r1215=1;const [k,id]=String(a.vk).split(':');
 const wi=w=>(typeof WEAPON_ICONS!=='undefined'&&WEAPON_ICONS[w])||(String(w).startsWith('sg_')&&typeof AGENT_ICONS!=='undefined'&&AGENT_ICONS[w.slice(3)])||'';
 const img=s=>{const i=new Image();i.src=s;i.alt='';i.decoding='async';return i};
 const ic=document.createElement('span');ic.className='cxIc';
 if(k==='b'){const s=wi(id);if(s)ic.append(img(s))}
 else if(k==='f'&&FUSIONS[id]){const f=FUSIONS[id];const ss=[wi(f.a),wi(f.b)].filter(Boolean);if(ss.length===2)ic.classList.add('two');ss.forEach(s=>ic.append(img(s)))}
 else{const t=typeof TRIPLE_FUSIONS!=='undefined'&&TRIPLE_FUSIONS[id],P=t&&FUSIONS[t.origin127||t.parent];const ss=P?[wi(P.a),wi(P.b)].filter(Boolean):[];if(ss.length===2){ic.classList.add('two');ss.forEach(s=>ic.append(img(s)))}else{const s=typeof GROWTH_ICONS!=='undefined'&&GROWTH_ICONS.awakening;if(s)ic.append(img(s))}const o=document.createElement('b');o.className='cxOm';o.textContent='Ω';ic.append(o)}
 const body=document.createElement('span');body.className='cxTx';while(h.firstChild)body.append(h.firstChild);h.append(ic,body);
 if(k==='b'&&WEAPONS[id]){const t=body.querySelector('b');if(t)t.textContent=a.vn||WEAPONS[id].name;const ch=document.createElement('span');ch.className='cxCh';(SKILL_TRAITS[id]||[]).forEach((x,i)=>{const e=document.createElement('i');e.textContent=evolutionBranchName(id,i);ch.append(e)});if(t&&ch.children.length)t.after(ch)}};
</script>""" + B
def main():
    s = G.read_text()
    if HOOK_NEW not in s:
        assert s.count(HOOK_OLD) == 1, 'hook not found'
        s = s.replace(HOOK_OLD, HOOK_NEW)
    if A in s:
        i = s.index(A); j = s.index(B) + len(B); s = s[:i] + BLOCK + s[j:]
    else:
        k = s.index('<!--CODEX_VIDEO END-->') + len('<!--CODEX_VIDEO END-->'); s = s[:k] + '\n' + BLOCK + s[k:]
    G.write_text(s); print('ok')
main()
