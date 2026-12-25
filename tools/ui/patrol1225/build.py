"""순찰 개편 시안: 실제 본부 + 실제 전투 엔진(deep.js). docs/test/patrol_lab.html(커밋하지 말 것)"""
import pathlib,re
H=pathlib.Path(__file__).resolve().parent;U=H.parent;R=U.parents[1]/'docs/test'
s=(R/'index.html').read_text();i=s.index('/*ONLINE_ONLY BEGIN*/');j=s.index('/*ONLINE_ONLY END*/');s=s[:i]+s[j:]
BOOT=re.search(r'BOOT="""(.*?)"""',(U.parent/'qa/zero_check.py').read_text(),re.S).group(1)
bar=(U/'zero_hud1225/r5/hv.css').read_text();bar=bar[bar.index('#hvBar{'):bar.index('/* 융합 등장 */')]
s=s.replace('<title>','<title>순찰 개편 시안 / ',1)
s+='\n<style>'+(U/'deeplab1223/deep.css').read_text()+bar+(H/'p.css').read_text()+'''</style>
<script>window.__o={dcb:drawCreatureBody,mo:fieldMotion121.creature,fs:drawFinalSource};window.__boot=async()=>{('''+BOOT+''')(6);progression.prisms=1280;profile.credits=48200;progression.cores=36;progression.sectorUnlocked=6;menu()}</script>
<script>
'''+(U/'deeplab1223/deep.js').read_text()+'''
</script><script type="text/plain" id="pSrc">'''+(H/'p.js').read_text()+'''</script>
<script>(()=>{const h0=()=>document.documentElement.clientHeight;Object.defineProperty(window,'innerHeight',{configurable:true,get:()=>h0()-44});
const t=setInterval(()=>{if(!window.__dp||!document.querySelector('#dp .md'))return;clearInterval(t);const b=document.createElement('div');b.id='hvBar';b.innerHTML=[1,2,3,4].map(n=>`<span data-v="${n}" class="${n===1?'on':''}">${n}</span>`).join('')+'<em></em>'+[['4시간',15120],['가득',28800]].map(([n,v],i)=>`<span class="s${i?'':' on'}" data-t="${v}">${n}</span>`).join('');document.documentElement.append(b);document.body.classList.add('hvOn');dispatchEvent(new Event('resize'));
b.onclick=e=>{const q=e.target.closest('span');if(!q||!window.pReady)return;const v=q.dataset.v;b.querySelectorAll(v?'[data-v]':'[data-t]').forEach(x=>x.classList.toggle('on',x===q));v?pSet(+v):pTime(+q.dataset.t)};
document.body.append(Object.assign(document.createElement('div'),{id:'pWait'}));document.getElementById('pWait').style.cssText='position:absolute;inset:0;z-index:99;background:#08060c';const w=setInterval(()=>{if(window.pReady||window.pErr){clearInterval(w);setTimeout(()=>document.getElementById('pWait').remove(),900)}},100);
__dp.go(document.getElementById('pSrc').textContent)},150)})()</script>'''
(R/'patrol_lab.html').write_text(s);print(len(s))
