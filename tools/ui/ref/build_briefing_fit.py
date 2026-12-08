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
{B} .b2{{gap:8px!important}}
{B} .b2Hero{{height:clamp(230px,calc(100dvh - 414px - env(safe-area-inset-bottom,0px)),480px)!important;border-radius:0!important;clip-path:none!important;background:{BG}!important;margin:0!important}}
{B} .b2Hero::before,{B} .b2Hero::after{{display:none!important}}
{B} .b2Art{{position:absolute!important;inset:0!important;right:0!important;width:100%!important;height:100%!important;object-fit:cover!important;object-position:50% 12%!important;-webkit-mask-image:none!important;mask-image:none!important}}
{B} .b2Shade{{background:linear-gradient(0deg,{BG} 0%,{BG}d9 14%,rgba(13,11,22,.25) 45%,transparent 70%),linear-gradient(90deg,rgba(13,11,22,.85) 0%,rgba(13,11,22,.35) 45%,transparent 70%)!important;clip-path:none!important}}
{B} .b2Op{{top:calc(62px + env(safe-area-inset-top,0px))!important;left:12px!important}}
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
{B} .b2C .b2Ch{{width:72%!important;aspect-ratio:1.45!important}}
{B} .b2Rw i{{font-size:11px!important}}
{B} .b2Bar{{left:10px!important;right:10px!important;bottom:calc(8px + env(safe-area-inset-bottom,0px))!important;gap:5px!important}}
{B} .b2Rd{{width:58px!important;height:62px!important;padding:4px 0!important}}
{B} .b2Rd>svg{{display:none!important}}
{B} .b2Rd .b2Ico{{width:34px;height:34px;clip-path:polygon(5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%,0 5px)}}
{B} .b2Rd small{{font-size:10px!important;color:#d9c8f2!important}}{B} .b2Rd{{opacity:1!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important}}
{B} .b2Go{{height:62px!important;padding:0!important;display:flex!important;align-items:center!important;justify-content:center!important;text-align:center!important;font-size:22px!important}}
</style>
<script id="briefingFitJs">
/* 작전 준비 그림 넣기: 위험도/장비/자동 아이콘(GPT), 위 그림은 요원 전신 일러스트(agent-art) */
(function(){{const ICO={json.dumps(U)};
if(typeof setup!=='function')return;const base=setup;
setup=function(){{const r=base.apply(this,arguments);try{{const pn=document.getElementById('panel');if(!pn||!pn.classList.contains('bf2'))return r;
 pn.querySelectorAll('.b2D').forEach((b,i)=>{{const s=b.querySelector(':scope>svg');if(s){{const im=new Image();im.className='b2Ico';im.alt='';im.src=ICO[i]||ICO[0];s.replaceWith(im)}}const bb=b.querySelector(':scope>b'),sm=b.querySelector(':scope>small');if(bb&&!b.querySelector('.b2DT')){{const t=document.createElement('span');t.className='b2DT';t.append(bb,sm||'');b.append(t)}}}});
 const rd=pn.querySelectorAll('.b2Rd');rd.forEach((b,i)=>{{const s=b.querySelector(':scope>svg');if(s){{const im=new Image();im.className='b2Ico';im.alt='';im.src=i===0?ICO[3]:(b.classList.contains('on')?ICO[4]:ICO[5]);s.replaceWith(im)}}}});
 const art=pn.querySelector('.b2Art'),a=(typeof AGENTS!=='undefined'&&AGENTS[agentIndex])||null;
 if(a&&typeof loadAgentArtPack==='function')loadAgentArtPack().then(pk=>{{const src=pk&&(pk.profiles?.[a.id]||pk.fullbody?.[a.id]);if(!src)return;let im=pn.querySelector('.b2Art');if(!im){{im=new Image();im.className='b2Art';im.alt='';pn.querySelector('.b2Hero')?.prepend(im)}}im.src=src}}).catch(()=>{{}});
}}catch(_){{}}return r}};
}})();
</script>'''
open('/tmp/bfit/block.html','w').write(css);print(len(css))
