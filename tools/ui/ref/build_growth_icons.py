import base64,io,json
from PIL import Image
im=Image.open('/home/claude/aiu-main/tools/ui/ref/gpt_icons16_growth_passive.jpg').convert('RGB')
def cell(n):
  r,c=divmod(n,4);x0=round(c*313.5)+8;y0=round(r*313.5)+8
  t=im.crop((x0,y0,x0+298,y0+298)).resize((128,128),Image.LANCZOS);b=io.BytesIO();t.save(b,'WEBP',quality=84);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
G={k:cell(i) for i,k in enumerate(['evolution','fusion','resonance','awakening'])}
P={k:cell(4+i) for i,k in enumerate(['power','cool','crit','critd','range','pierce','armor','hp','speed','regen','xp','magnet'])}
js=f'''<script id="growthIconsJs">
/* 2026-12-09 진화/융합/공명/각성 문장, 패시브 12종 아이콘: GPT 그림(tools/ui/ref/gpt_icons16_growth_passive.jpg) */
const GROWTH_ICONS={json.dumps(G)};const PASSIVE_ICONS={json.dumps(P)};
(function(){{if(typeof skillGlyph==='function'){{const g0=skillGlyph;skillGlyph=function(id,kind){{if(kind==='passive'&&PASSIVE_ICONS[id]){{const el=document.createElement('span');el.className='skillGlyph art';el.dataset.stage='passive';el.setAttribute('aria-hidden','true');el.innerHTML='<span class="skillArt"><img src="'+PASSIVE_ICONS[id]+'" alt=""></span>';return el}}return g0.apply(this,arguments)}}}}
const fix=()=>{{try{{document.querySelectorAll('#panel .growthEmblems button[data-growth-stage]').forEach(b=>{{const k=b.dataset.growthStage,s=b.querySelector(':scope>svg');if(s&&GROWTH_ICONS[k]){{const im=new Image();im.className='gEmb';im.alt='';im.src=GROWTH_ICONS[k];s.replaceWith(im)}}}})}}catch(_){{}}}};
new MutationObserver(fix).observe(document.getElementById('panel')||document.body,{{childList:true,subtree:true}});}})();
</script>
<style id="growthIcons">#panel .growthEmblems img.gEmb{{width:42px;height:42px;display:block;margin:0 auto 2px;clip-path:polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)}}</style>'''
open('/tmp/gi/block.html','w').write(js);print(len(js))
