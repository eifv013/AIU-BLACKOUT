import pathlib
R=pathlib.Path('/home/claude/aiu-blackout/docs/test');H=pathlib.Path(__file__).parent
s=(R/'deep_lab.html').read_text().replace('<title>작전 시안 / ','<title>전투 화면 시안 / ',1)
a='R_=W/2-30';assert s.count(a)==1;s=s.replace(a,"R_=W/2-(document.body.dataset.hv==='4'||dx>0?112:30)")  # 화면 밖 목표 표시가 옆 버튼 밑에 깔리지 않게
s+='\n<style>'+(H/'hv.css').read_text()+'</style>\n<script type="text/plain" id="hvSrc">'+(H/'hv.js').read_text()+'''</script>
<script>(()=>{const h0=()=>document.documentElement.clientHeight;Object.defineProperty(window,'innerHeight',{configurable:true,get:()=>h0()-44});
const t=setInterval(()=>{if(!window.__dp||!document.querySelector('#dp .md'))return;clearInterval(t);const b=document.createElement('div');b.id='hvBar';b.innerHTML=[2,4].map(n=>`<span data-v="${n}" class="${n===2?'on':''}">${n}</span>`).join('')+'<em></em>'+['섬멸','봉쇄','격전','추격'].map((n,i)=>`<span class="s${i?'':' on'}" data-k="${i}">${n}</span>`).join('');document.documentElement.append(b);document.body.classList.add('hvOn');dispatchEvent(new Event('resize'));
b.onclick=e=>{const q=e.target.closest('span');if(!q)return;const v=q.dataset.v,k=q.dataset.k;b.querySelectorAll(v?'[data-v]':'[data-k]').forEach(x=>x.classList.toggle('on',x===q));v?hvSet(+v):hvGo(+k)};
__dp.go(document.getElementById('hvSrc').textContent)},150)})()</script>'''
(R/'hud_lab.html').write_text(s)
