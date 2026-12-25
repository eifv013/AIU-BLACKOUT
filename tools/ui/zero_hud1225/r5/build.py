import pathlib
R=pathlib.Path('/home/claude/aiu-blackout/docs/test');H=pathlib.Path(__file__).parent
s=(R/'deep_lab.html').read_text().replace('<title>작전 시안 / ','<title>전투 화면 시안 / ',1)
a='R_=W/2-30';assert s.count(a)==1;s=s.replace(a,"R_=W/2-(document.body.dataset.hv==='4'||dx>0?112:30)")  # 화면 밖 목표 표시가 옆 버튼 밑에 깔리지 않게
a='T=-H_()/2+168';assert s.count(a)==1;s=s.replace(a,'T=-H_()/2+Math.min(262,H_()*.405)')
s+='\n<style>'+(H/'hv.css').read_text()+'</style>\n<script type="text/plain" id="hvSrc">'+(H/'zfx.js').read_text()+(H/'hv.js').read_text()+'''</script>
<script>(()=>{const h0=()=>document.documentElement.clientHeight;Object.defineProperty(window,'innerHeight',{configurable:true,get:()=>h0()-44});
const t=setInterval(()=>{if(!window.__dp||!document.querySelector('#dp .md'))return;clearInterval(t);const b=document.createElement('div');b.id='hvBar';b.innerHTML=[1,2,3].map((n,i)=>`<span class="${i?'':'on'}" data-e="${i}">${n}</span>`).join('')+'<em></em>'+['본부','전투'].map((n,i)=>`<span class="s${i?'':' on'}" data-k="${i-1}">${n}</span>`).join('');document.documentElement.append(b);document.body.classList.add('hvOn');dispatchEvent(new Event('resize'));
b.onclick=e=>{const q=e.target.closest('span');if(!q)return;const v=q.dataset.v,k=q.dataset.k;if(q.dataset.e){if(__dp.go('busy'))return;b.querySelectorAll('[data-e]').forEach(x=>x.classList.toggle('on',x===q));b.querySelectorAll('[data-k]').forEach(x=>x.classList.toggle('on',x.dataset.k==='-1'));hvEs(+q.dataset.e);return}b.querySelectorAll(v?'[data-v]':'[data-k]').forEach(x=>x.classList.toggle('on',x===q));v?hvSet(+v):+k<0?hvHq():hvGo(+k)};
__dp.go(document.getElementById('hvSrc').textContent)},150)})()</script>'''
import shutil;shutil.copytree(H.parent/'r3/hud',R/'hud/z',dirs_exist_ok=True);shutil.copytree(H.parent/'r4/hud',R/'hud/z',dirs_exist_ok=True);shutil.copytree(H/'hud',R/'hud/z',dirs_exist_ok=True);shutil.copy(H.parent/'r3/src/nx.webp',R/'hud/z/nx.webp')
(R/'hud_lab.html').write_text(s)
