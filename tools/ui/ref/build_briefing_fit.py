import base64,io,json
from PIL import Image
im=Image.open('/home/claude/aiu-main/tools/ui/ref/gpt_menu_icons6.jpg').convert('RGB')
cells=[(25,170),(440,170),(855,170),(25,695),(440,695),(855,695)]
U=[]
for x,y in cells:
  t=im.crop((x,y,x+380,y+380)).resize((128,128),Image.LANCZOS);b=io.BytesIO();t.save(b,'WEBP',quality=84);U.append('data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode())
B='html body #panel#panel.shell.bf2';P='html body #panel#panel.shell.bf2'
BG='#0d0b16'
css=f'''<style id="briefingFit">
/* 2026-12-09 작전 준비: 한 화면(스크롤 없이), 여백 없이 위 그림이 화면에 녹아들게. 칸은 선 없이 면으로, 고른 것만 보라 빛. 아이콘은 GPT 그림(tools/ui/ref/gpt_menu_icons6.jpg) */
{P}{{padding:0!important;overflow:hidden!important;background:{BG}!important}}
{B} .uiwrap.uiwrap{{padding:0!important;margin:0!important;width:100%!important;position:relative;height:100%;max-width:none!important}}
{B} .uiwrap.uiwrap nav.navTop{{position:absolute!important;top:0;left:0;right:0;z-index:8;margin:0!important;background:linear-gradient(180deg,#0b0812e6 0%,#0b081200 100%)!important;min-height:0!important;padding:calc(6px + env(safe-area-inset-top,0px)) 10px 18px!important}}
{B} .uiwrap nav.navTop::before,{B} .uiwrap nav.navTop::after{{display:none!important}}
{B} .uiwrap.uiwrap.uiwrap > .b2.b2,{B} .uiwrap.uiwrap.uiwrap > .b2Bar.b2Bar{{margin:0!important;}}{B} .uiwrap.uiwrap.uiwrap > .b2.b2{{width:100%!important}}{B} .b2{{gap:7px!important;display:flex!important;flex-direction:column!important;height:calc(100dvh - 80px - env(safe-area-inset-bottom,0px))!important;overflow:hidden}}{B} .b2>*{{flex:none;width:auto!important;max-width:none!important;box-sizing:border-box}}
{B} .b2Hero{{flex:1 1 0!important;min-height:150px!important;height:auto!important;border-radius:0!important;clip-path:none!important;background:{BG}!important;margin:0!important}}
{B} .b2Hero::before,{B} .b2Hero::after{{display:none!important}}
{B} .b2Art{{position:absolute!important;inset:0!important;right:0!important;width:100%!important;height:100%!important;object-fit:cover!important;object-position:50% 12%!important;-webkit-mask-image:none!important;mask-image:none!important}}
{B} .b2Shade{{background:linear-gradient(0deg,{BG} 0%,{BG}d9 14%,rgba(13,11,22,.25) 45%,transparent 70%),linear-gradient(90deg,rgba(13,11,22,.85) 0%,rgba(13,11,22,.35) 45%,transparent 70%)!important;clip-path:none!important}}
{B} .b2Info{{right:12px!important}}{B} .bfEndless{{display:none!important}}{B} .b2Mode{{margin:0 10px!important;display:flex;flex-direction:column;gap:6px}}{B} .b2MTiles{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}}{B} .b2MT{{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:12px 4px;background:#17132299;clip-path:polygon(7px 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%,0 7px)}}{B} .b2MT b{{font-size:17px;color:#fff;font-weight:900}}{B} .b2MT small{{font-size:11px;color:#a99bb6}}{B} .b2MH{{display:flex;justify-content:space-between;align-items:baseline;padding:2px 2px 0}}{B} .b2MH span{{font-size:12px;color:#b59cf0;font-weight:900;letter-spacing:.06em}}{B} .b2MH b{{font-size:13px;color:#efe7f7}}{B} .b2MS{{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}}{B} .b2MS i{{font-style:normal;text-align:center;padding:9px 0;font-size:13px;font-weight:900;color:#6f6680;background:#16121f99;clip-path:polygon(5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%,0 5px)}}{B} .b2MS i.on{{color:#fff;background:radial-gradient(120% 140% at 0% 0%,#6a3fb0f2,#2c1c4ae6 70%)}}{B} .b2Chap{{display:flex;align-items:center;gap:6px;margin:0 10px!important;height:34px}}{B} .b2ChName{{flex:1;display:flex;align-items:baseline;justify-content:center;gap:8px;color:#efe7f7}}{B} .b2ChName small{{font-size:10px;letter-spacing:.2em;color:#b59cf0;font-weight:900}}{B} .b2ChName b{{font-size:15px;font-weight:900}}{B} .b2ChBtn{{all:unset;box-sizing:border-box;width:34px;height:34px;display:flex;align-items:center;justify-content:center;color:#e5d2ff;background:#16121fd9;clip-path:polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px);cursor:pointer}}{B} .b2ChBtn svg{{width:18px;height:18px}}{B} .b2ChBtn:disabled{{opacity:.25}}{B} .b2Ch{{}}{B} .b2Info .b2Ch{{display:none!important}}{B} .b2Row{{display:flex;align-items:center;gap:8px;margin-top:8px;flex-wrap:nowrap}}{B} .b2Row .b2St{{margin:0!important;gap:2px!important}}{B} .b2Row .b2St i{{font-size:22px!important}}{B} .b2Row .b2Op,{B} .b2Row .b2Swap{{all:unset;position:static!important;box-sizing:border-box;padding:7px 12px;font-size:13px;font-weight:900;color:#e9dcff;background:#140f1fd9;clip-path:polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px);cursor:pointer;white-space:nowrap}}{B} .b2Row .b2Swap{{background:linear-gradient(100deg,#5b3a94e6,#2c1c4ae6)}}{B} .b2Ag{{top:calc(66px + env(safe-area-inset-top,0px))!important;bottom:auto!important}}
{B} .b2Info{{left:16px!important;bottom:8px!important}}
{B} .b2Info b{{font-size:32px!important}}
{B} .b2Ag{{bottom:10px!important;right:14px!important}}
{B} .b2Nav{{top:44%!important}}
{B} .b2Dots,{B} .b2Diff,{B} .b2Goals,{B} .b2Chests,{B} .bfMsg{{margin:0 10px!important}}
/* 칸: 선 없이 면 */
{B} .b2Dot::after,{B} .b2D::after,{B} .b2Goals::after,{B} .b2C::after,{B} .b2Rd::after{{display:none!important}}
{B} .b2Dot::before,{B} .b2D::before,{B} .b2C::before,{B} .b2Rd::before{{background:#17132299!important;clip-path:polygon(7px 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%,0 7px)!important}}
{B} .b2Goals::before{{background:linear-gradient(90deg,#1a142799,#17132233)!important;clip-path:none!important}}
{B} .b2Dot.on::before,{B} .b2D.on::before,{B} .b2Rd.on::before{{background:radial-gradient(110% 120% at 50% 0%,#5b3a94e6,#241a3acc 70%)!important}}
{B} .b2C.ready::before{{background:radial-gradient(70% 70% at 50% 45%,#5b3a94cc,#17132299 80%)!important}}
{B} .b2Dots{{gap:5px!important}}
{B} .b2Dot{{padding:5px 0!important}}
{B} .b2Dot b{{font-size:15px!important}}
{B} .b2Dot small{{font-size:10px!important}}
{B} .b2Diff{{gap:5px!important}}
{B} .b2D{{flex-direction:row!important;justify-content:flex-start!important;gap:7px!important;padding:6px 8px!important;opacity:1!important}}
{B} .b2D:not(.on){{opacity:.7!important}}
{B} .b2D>svg{{display:none!important}}
{B} .b2D .b2Ico{{width:34px;height:34px;flex:none;clip-path:polygon(5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%,0 5px)}}
{B} .b2D .b2DT{{display:flex;flex-direction:column;align-items:flex-start;line-height:1.15}}
{B} .b2D b{{font-size:14px!important}}
{B} .b2D small{{font-size:11px!important}}
{B} .b2Goals{{padding:7px 12px!important;gap:3px!important}}
{B} .b2G{{font-size:13px!important}}
{B} .b2Chests{{gap:5px!important}}
{B} .b2C{{padding:0 2px 5px!important}}
{B} .b2C .b2Ch{{width:100%!important;height:58px!important;aspect-ratio:auto!important;background-size:contain!important;background-position:center bottom!important}}
{B} .b2Rw{{display:flex!important;justify-content:center!important;align-items:center!important;gap:6px!important;margin-top:4px!important;flex-wrap:nowrap!important;padding:0 4px}}{B} .b2Rw i{{display:inline-flex!important;align-items:center!important;gap:3px!important;font-size:11px!important;line-height:1!important}}{B} .b2Rw svg,{B} .b2Rw .resIcon,{B} .b2Rw img{{width:14px!important;height:14px!important;animation:none!important;transform:none!important;flex:none}}{B} .b2C.ready .b2Ch{{animation:none!important}}
{B} .b2Bar{{left:10px!important;right:10px!important;bottom:calc(8px + env(safe-area-inset-bottom,0px))!important;gap:5px!important}}
{B} .b2Rd{{width:58px!important;height:62px!important;padding:4px 0!important}}
{B} .b2Rd>svg{{display:none!important}}
{B} .b2Rd .b2Ico{{width:34px;height:34px;clip-path:polygon(5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%,0 5px)}}
{B} .b2Rd small{{font-size:10px!important;color:#d9c8f2!important}}{B} .b2Rd{{opacity:1!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important}}
{B} .b2Go{{height:62px!important;padding:0!important;display:flex!important;align-items:center!important;justify-content:center!important;text-align:center!important;font-size:22px!important}}
body .b2Got{{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:rgba(6,4,12,.55);animation:b2gi .18s ease-out}}body .b2Got .in{{min-width:220px;padding:16px 22px;background:radial-gradient(120% 140% at 0% 0%,#6a3fb0f2,#2c1c4ae6 60%,#1d1530f2);clip-path:polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px);text-align:center;box-shadow:0 0 30px #a45cff80}}body .b2Got b{{display:block;color:#fff;font-size:17px;font-weight:900;margin-bottom:10px}}body .b2Got .g{{display:flex;justify-content:center;gap:14px}}body .b2Got i{{font-style:normal;display:inline-flex;align-items:center;gap:5px;color:#fff;font-weight:900;font-size:18px}}body .b2Got svg,body .b2Got .resIcon,body .b2Got img{{width:22px!important;height:22px!important}}@keyframes b2gi{{from{{opacity:0}}to{{opacity:1}}}}
</style>
<script id="briefingFitJs">
/* 작전 준비 그림 넣기: 위험도/장비/자동 아이콘(GPT), 위 그림은 요원 전신 일러스트(agent-art) */
(function(){{const ICO={json.dumps(U)};
if(typeof setup!=='function')return;const base=setup;
setup=function(){{const r=base.apply(this,arguments);try{{const pn=document.getElementById('panel');if(!pn||!pn.classList.contains('bf2'))return r;
 pn.querySelectorAll('.b2D').forEach((b,i)=>{{const s=b.querySelector(':scope>svg');if(s){{const im=new Image();im.className='b2Ico';im.alt='';im.src=ICO[i]||ICO[0];s.replaceWith(im)}}const bb=b.querySelector(':scope>b'),sm=b.querySelector(':scope>small');if(bb&&!b.querySelector('.b2DT')){{const t=document.createElement('span');t.className='b2DT';t.append(bb,sm||'');b.append(t)}}}});
 const rd=pn.querySelectorAll('.b2Rd');rd.forEach((b,i)=>{{const s=b.querySelector(':scope>svg');if(s){{const im=new Image();im.className='b2Ico';im.alt='';im.src=i===0?ICO[3]:(b.classList.contains('on')?ICO[4]:ICO[5]);s.replaceWith(im)}}}});
 const info=pn.querySelector('.b2Info'),st=pn.querySelector('.b2St'),op=pn.querySelector('.b2Op');if(info&&op&&!pn.querySelector('.b2Row')){{const row=document.createElement('div');row.className='b2Row';if(st)row.append(st);row.append(op);const sw=document.createElement('button');sw.type='button';sw.className='b2Swap';sw.textContent='요원 변경';sw.onclick=ev=>{{ev.stopPropagation();if(typeof agentRoster==='function')agentRoster()}};row.append(sw);info.append(row)}}
 const dots=pn.querySelector('.b2Dots');if(dots&&!pn.querySelector('.b2Chap')){{const CHN=(typeof CH!=='undefined'&&Array.isArray(CH))?CH:['최초의 블랙아웃','침식의 확산','도시의 종말','현실의 경계'];const ci=Math.floor(stageIndex/5),cr=document.createElement('div');cr.className='b2Chap';const mk=(t,d,dis)=>{{const b=document.createElement('button');b.type='button';b.className='b2ChBtn';b.innerHTML=t;b.disabled=dis;b.onclick=ev=>{{ev.stopPropagation();const n=ci+d;if(n<0||n>=CHN.length)return;let j=n*5;for(let k=n*5;k<n*5+5&&k<STAGES.length;k++){{if(stageOpen(k))j=k}}if(!stageOpen(n*5))return;stageIndex=j;chapterIndex=n;setup()}};return b}};const nm=document.createElement('div');nm.className='b2ChName';nm.innerHTML='<small>CHAPTER '+(ci+1)+'</small><b></b>';nm.querySelector('b').textContent=CHN[ci]||'';cr.append(mk('<svg viewBox="0 0 24 24"><path d="m15 4-8 8 8 8Z" fill="currentColor"/></svg>',-1,ci<=0),nm,mk('<svg viewBox="0 0 24 24"><path d="m9 4 8 8-8 8Z" fill="currentColor"/></svg>',1,ci>=CHN.length-1||!stageOpen((ci+1)*5)));dots.before(cr)}}
 if(typeof operationMode!=='undefined'&&operationMode!=='campaign'&&!pn.querySelector('.b2Mode')){{const M={{endless:[['제한 없음','작전 시간'],['5분마다','근원체 출현']],rush:[['5분','작전 시간'],['5단계','근원체 연속']],emergency:[['5분','작전 시간'],['밀집','이상체 무리']],classified:[['10분','작전 시간'],['최대 4종','액티브 스킬']],exploration:[['10분','작전 시간'],['조기 개방','유물 선택']]}}[operationMode]||[];const box=document.createElement('div');box.className='b2Mode';const t=document.createElement('div');t.className='b2MTiles';for(const [v,l] of M){{const d=document.createElement('div');d.className='b2MT';d.innerHTML='<b></b><small></small>';d.querySelector('b').textContent=v;d.querySelector('small').textContent=l;t.append(d)}}const dm=(typeof DIFF!=='undefined'&&DIFF[diffIndex])?DIFF[diffIndex].reward:1;const d2=document.createElement('div');d2.className='b2MT';d2.innerHTML='<b>×'+dm+'</b><small>보상 배율</small>';t.append(d2);box.append(t);
  if(operationMode==='endless'&&typeof endlessMilestones==='function'){{const best=Math.max(0,Number(progression.endlessBest)||0);const h=document.createElement('div');h.className='b2MH';h.innerHTML='<span>도달 기록</span><b></b>';h.querySelector('b').textContent='최고 '+Math.floor(best/60)+'분 '+String(Math.floor(best%60)).padStart(2,'0')+'초';box.append(h);const g=document.createElement('div');g.className='b2MS';for(const m of endlessMilestones(best)){{const c=document.createElement('i');c.className=m.reached?'on':'';c.textContent=Math.floor(m.seconds/60)+'분';g.append(c)}}box.append(g)}}
  pn.querySelector('.bfEndless')?.remove();const anchor=pn.querySelector('.bfMsg')||null;const b2=pn.querySelector('.b2');if(anchor)anchor.before(box);else b2&&b2.append(box)}}
 const art=pn.querySelector('.b2Art'),a=(typeof AGENTS!=='undefined'&&AGENTS[agentIndex])||null;
 if(a&&typeof loadAgentArtPack==='function')loadAgentArtPack().then(pk=>{{const src=pk&&(pk.profiles?.[a.id]||pk.fullbody?.[a.id]);if(!src)return;let im=pn.querySelector('.b2Art');if(!im){{im=new Image();im.className='b2Art';im.alt='';pn.querySelector('.b2Hero')?.prepend(im)}}im.src=src}}).catch(()=>{{}});
}}catch(_){{}}return r}};
 if(typeof claimStageStar==='function'){{const c0=claimStageStar;claimStageStar=async function(i,d,star){{const res=await c0.apply(this,arguments);try{{const rw=stageStarReward(i,d,star);const ov=document.createElement('div');ov.className='b2Got';ov.innerHTML='<div class="in"><b>보상 획득</b><div class="g">'+Object.entries(rw).map(([k,v])=>'<i>'+resourceIcon(k)+'<span>'+Number(v).toLocaleString('ko-KR')+'</span></i>').join('')+'</div></div>';ov.onclick=()=>ov.remove();document.body.append(ov);setTimeout(()=>ov.remove(),2200)}}catch(_){{}}return res}}}}
}})();
</script>'''
open('/tmp/bfit/block.html','w').write(css);print(len(css))
