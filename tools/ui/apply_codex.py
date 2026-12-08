# 2026-12-08 사용자: 도감(진화, 융합, 공명, 각성) 개편 시안 진행. 선, 테두리, 설명 빼고 칸을 나눠 잘 보이게
p='docs/test/index.html';s=open(p,encoding='utf-8').read()
def rep(a,b,mark):
    global s
    if mark in s: return
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)
# 1) 도감 창: 위 요약 줄, 빈 화면 글, 새 줄 그리기
rep("const info=document.createElement('p');info.textContent=rows.filter(q=>q.ready).length+' 가능 / '+rows.length+' 경로';popup.append(info);renderGrowthRouteRows(popup,rows);if(!rows.length){const empty=document.createElement('p');empty.textContent='현재 보유 스킬과 연결되는 경로 없음';popup.append(empty)}",
    "const info=document.createElement('div');info.className='cdxSum';const ia=document.createElement('span');ia.innerHTML='<b>'+rows.filter(q=>q.ready).length+'</b> / '+rows.length+' 가능';info.append(ia);const perm=cdxPerm(type);if(perm){const ib=document.createElement('span');ib.textContent=perm;info.append(ib)}popup.append(info);cdxRender(popup,rows);if(!rows.length){const empty=document.createElement('div');empty.className='cdxEmpty';empty.textContent='연결된 경로 없음';popup.append(empty)}",
    "info.className='cdxSum'")
JS=r"""
// 2026-12-08 도감 개편: 재료 칸 + 재료 칸, 레벨 칸, 상태는 색 글자(테두리 칸 없음)
function cdxPerm(type){const lv=type==='fusion'?[20,40,60]:type==='awakening'?[30,50,70]:null;if(!lv)return '';const used=type==='fusion'?Object.keys(p.fusions).length:Object.values(p.awakened).filter(Boolean).length,next=lv[used],k=type==='fusion'?'융합':'각성';return next===undefined?k+' 권한 소진':p.level<next?k+' Lv.'+next+'부터':''}
function cdxPips(n,m,mk){const w=document.createElement('div');w.className='cdxPips';for(let i=1;i<=m;i++){const e=document.createElement('i');if(i<=n)e.className='on';else if(mk&&mk.includes(i))e.className='mk';w.append(e)}return w}
function cdxMat(id,tr){const m=buildMaterial(id),el=document.createElement('div');el.className='cdxMat'+(m.lv?'':' off');try{el.append(skillGlyph(id,'evolution'))}catch(_){}const t=document.createElement('div');t.className='cdxT';const n=document.createElement('b');n.textContent=m.name;t.append(n);if(m.lv)t.append(p.evolved[id]?Object.assign(document.createElement('small'),{textContent:'진화 완료'}):cdxPips(m.lv,8));else if(tr===undefined)t.append(Object.assign(document.createElement('small'),{textContent:m.locked?'융합에 사용됨':'미보유'}));if(tr!==undefined){const b=document.createElement('small');b.textContent=SKILL_TRAITS[id][tr][0];if(p.traitsChosen[id]===tr)b.className='ok';t.append(b)}el.append(t);return el}
function cdxRender(root,rows){for(const q of rows){const el=document.createElement('div');el.className='cdxRow';el.dataset.status=q.done?'done':q.ready?'ready':q.owned?'wait':'need';const hd=document.createElement('div');hd.className='cdxHd';const nm=document.createElement('b');nm.textContent=String(q.name).replace(' → 갈래 선택 전','');const st=document.createElement('small');st.className='cdxSt';let lv=0;if(q.type==='evolution')lv=p.weapons[q.id]||0;st.textContent=q.done?'완료':q.ready?'선택 가능':q.type==='evolution'?(lv<8?'Lv 부족':'갈래 필요'):q.owned?'Lv 부족':'재료 없음';hd.append(nm,st);el.append(hd);const body=document.createElement('div');
 if(q.type==='fusion'&&FUSIONS[q.id]){const f=FUSIONS[q.id];body.className='cdxMats';body.append(cdxMat(f.a,f.ta),Object.assign(document.createElement('span'),{className:'cdxPlus',textContent:'+'}),cdxMat(f.b,f.tb))}
 else if(q.type==='evolution'){body.className='cdxMats one';const m=document.createElement('div');m.className='cdxMat';try{m.append(skillGlyph(q.id,'evolution'))}catch(_){}const t=document.createElement('div');t.className='cdxT';t.append(Object.assign(document.createElement('b'),{textContent:'Lv.'+lv+' / 8'}),cdxPips(lv,8,[5,8]));m.append(t);const r=q.parts&&q.parts[2];if(r&&!q.done){const x=document.createElement('em');x.textContent=r.text;m.append(x)}body.append(m)}
 else{body.className='cdxMats grid';for(const part of q.parts||[]){const m=document.createElement('div');m.className='cdxMat'+(part.ok?'':' dim');if(part.g){try{m.append(skillGlyph(part.g[0],part.g[1]))}catch(_){}}m.append(Object.assign(document.createElement('b'),{textContent:part.text}));body.append(m)}}
 el.append(body);root.append(el)}}
"""
rep("function renderLevelBuildPath(){",JS+"function renderLevelBuildPath(){","function cdxRender(root,rows)")
CSS="""/* cdx 도감 개편 */
#panel .growthGuidePopup{border:0!important;background:#13121d!important;box-shadow:0 0 40px #000d!important;padding:12px!important}
#panel .growthGuidePopup header{border-bottom:0!important;background:#13121d!important;padding:10px 12px 8px!important}
#panel .growthGuidePopup header b{font-size:19px!important;font-weight:900}
#panel .growthGuidePopup header button{border:0!important;background:#2a2540!important;box-shadow:none!important;border-radius:8px!important}
#panel .growthGuidePopup .cdxSum{display:flex;justify-content:space-between;align-items:baseline;margin:2px 2px 10px;font-size:13px;color:#a79fc0}
#panel .growthGuidePopup .cdxSum b{color:#fff;font-size:18px}
#panel .growthGuidePopup .cdxEmpty{background:#1b1929;border-radius:10px;padding:24px 10px;text-align:center;color:#a79fc0;font-size:14px;margin-bottom:10px}
#panel .growthGuidePopup .cdxRow{background:#1b1929;border-radius:10px;padding:11px;margin-bottom:8px;text-align:left}
#panel .growthGuidePopup .cdxHd{display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;gap:8px}
#panel .growthGuidePopup .cdxHd b{font-size:16px;font-weight:900;color:#f2ecff;overflow-wrap:anywhere}
#panel .growthGuidePopup .cdxSt{font-size:12.5px;font-weight:800;white-space:nowrap;color:#8a84a0}
#panel .growthGuidePopup .cdxRow[data-status=wait] .cdxSt{color:#e0b25c}
#panel .growthGuidePopup .cdxRow[data-status=ready] .cdxSt{color:#6fe0a8}
#panel .growthGuidePopup .cdxRow[data-status=done] .cdxSt{color:#e8c783}
#panel .growthGuidePopup .cdxMats{display:grid;grid-template-columns:minmax(0,1fr) 16px minmax(0,1fr);align-items:center;gap:5px}
#panel .growthGuidePopup .cdxMats.one{grid-template-columns:1fr}
#panel .growthGuidePopup .cdxMats.grid{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}
#panel .growthGuidePopup .cdxPlus{text-align:center;color:#6d6688;font-weight:900}
#panel .growthGuidePopup .cdxMat{display:flex;align-items:center;gap:8px;background:#141320;border-radius:8px;padding:7px 8px;min-width:0}
#panel .growthGuidePopup .cdxMat svg{width:28px;height:28px;flex:none}
#panel .growthGuidePopup .cdxMat.off svg,#panel .growthGuidePopup .cdxMat.dim svg{opacity:.35;filter:grayscale(.6)}
#panel .growthGuidePopup .cdxMat.off b,#panel .growthGuidePopup .cdxMat.dim b{color:#8a84a0}
#panel .growthGuidePopup .cdxT{display:grid;gap:3px;min-width:0}
#panel .growthGuidePopup .cdxMat b{font-size:13px;font-weight:700;color:#efeaf8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#panel .growthGuidePopup .cdxMat small{font-size:11.5px;color:#8a84a0;white-space:nowrap}
#panel .growthGuidePopup .cdxMat small.ok{color:#6fe0a8}
#panel .growthGuidePopup .cdxMat em{font-style:normal;margin-left:auto;font-size:12px;color:#e0b25c;white-space:nowrap}
#panel .growthGuidePopup .cdxPips{display:flex;gap:3px}
#panel .growthGuidePopup .cdxPips i{width:9px;height:4px;border-radius:2px;background:#2f2b44}
#panel .growthGuidePopup .cdxPips i.on{background:#b58cff}
#panel .growthGuidePopup .cdxPips i.mk{background:#5b4a7d}
"""
rep("#panel .growthGuidePopup header b{font-size:16px}","#panel .growthGuidePopup header b{font-size:16px}\n"+CSS,"/* cdx 도감 개편 */")
rep("/* cdx 도감 개편 */","/* cdx 도감 개편 */\n#panel .growthGuidePopup>button{border:0!important;background:#2a2540!important;box-shadow:none!important;border-radius:10px!important}","growthGuidePopup>button{border:0")
open(p,'w',encoding='utf-8').write(s);print('ok')
