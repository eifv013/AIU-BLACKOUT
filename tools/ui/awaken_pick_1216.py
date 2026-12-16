"""레벨업 각성 선택 변경 (2026-12-16, 멱등, TEST)
전: 융합 Lv.5가 되면 레벨업 카드 3장 중 2장이 각성 두 갈래(광역, 집중)로 바로 나옴
후: '융합 스킬 각성' 카드 1장만 나오고, 누르면 팝업에서 두 갈래 중 하나를 고름. 팝업을 닫으면 아무것도 고르지 않은 상태로 돌아감
- 자동 성장(자동 선택)은 예전처럼 첫 갈래(광역)를 고름
- 봉인 모드일 때는 팝업을 띄우지 않고 봉인으로 처리
"""
import sys,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
A="if(lv===5&&!taken127(key)&&canAwaken())for(const id of routes127[key]||[])list.push(['Ω 각성: '+AWAKENINGS[id],()=>awaken127(key,id),'awakening',id])"
Bk="if(lv===5&&!taken127(key)&&canAwaken()&&routes127[key]?.length){const r=routes127[key];list.push(['Ω 융합 스킬 각성 / '+FUSIONS[key].name,()=>awaken127(key,r[0]),'awakening',r[0],null,'awpick:'+key])}/*AWPICK1216*/"
if Bk not in s:
    if s.count(A)!=1:sys.exit('branches127 못 찾음')
    s=s.replace(A,Bk)
BEG,END='/*AWPICK1216 BEGIN*/','/*AWPICK1216 END*/'
JS=BEG+r"""
(function(){
 const D0=window.decorateLevelChoice;if(typeof D0!=='function'||D0.__aw)return;
 const desc=(id)=>{const f=FUSIONS[id]||{};let t=f.focus127?'보스, 정예 우선, 집중 3연타':(f.desc||'');return t.replace(/\s*·\s*/g,', ')};
 function close(){const o=document.getElementById('awPick1216');if(!o)return;o.classList.add('out');setTimeout(()=>o.remove(),160)}
 function open(key,b,u){
  close();const r=routes127[key]||[];if(r.length<2){b.__awOk=true;b.click();return}
  const o=document.createElement('div');o.id='awPick1216';o.setAttribute('role','dialog');
  const box=document.createElement('div');box.className='awBox';o.append(box);
  const x=document.createElement('button');x.className='awX';x.setAttribute('aria-label','닫기');x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';x.onclick=close;box.append(x);
  const h=document.createElement('div');h.className='awHead';h.innerHTML='<small>융합 스킬 각성</small><b></b>';h.querySelector('b').textContent=FUSIONS[key].name;box.append(h);
  r.forEach((id,i)=>{const f=FUSIONS[id]||{},c=document.createElement('button');c.className='awOpt';c.style.setProperty('--skill',f.color||'#b48cff');
   const g=skillGlyph(id,'awakening');g.classList.add('awIco');
   const t=document.createElement('span');t.className='awTxt';t.innerHTML='<small></small><b></b><em></em>';t.querySelector('small').textContent=f.focus127?'집중':'광역';t.querySelector('b').textContent=AWAKENINGS[id]||f.name;t.querySelector('em').textContent=desc(id);
   c.append(g,t);c.onclick=()=>{close();u[1]=()=>awaken127(key,id);u[3]=id;b.__awOk=true;b.click()};box.append(c)});
  o.addEventListener('pointerdown',e=>{if(e.target===o)close()});
  document.body.append(o);try{sound&&sound('click')}catch(_){}
 }
 const W=function(b,u){const out=D0.apply(this,arguments);try{const tag=u&&u[5];if(typeof tag==='string'&&tag.startsWith('awpick:')){const key=tag.slice(7);b.classList.add('awPickCard');
   const ch=document.createElement('i');ch.className='awChev';ch.setAttribute('aria-hidden','true');ch.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>';b.append(ch);
   b.addEventListener('click',e=>{if(b.__awOk){b.__awOk=false;return}if(document.querySelector('.growthActionHint.banHint'))return;e.stopImmediatePropagation();e.preventDefault();open(key,b,u)},true)}}catch(_){}return out};
 W.__aw=1;window.decorateLevelChoice=W;
 const st=document.createElement('style');st.textContent=`
 .awPickCard{position:relative}.awPickCard .awChev{position:absolute;right:12px;top:50%;width:22px;height:22px;margin-top:-11px;color:var(--skill,#ff5c7a);opacity:.9}.awPickCard .awChev svg{width:100%;height:100%}
 #awPick1216{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:radial-gradient(90% 70% at 50% 45%,#120a1ccc,#05030ae8);animation:awIn .16s ease-out}
 #awPick1216.out{animation:awOut .16s ease-in forwards}
 @keyframes awIn{from{opacity:0}to{opacity:1}}@keyframes awOut{to{opacity:0}}
 #awPick1216 .awBox{position:relative;width:min(92vw,380px);padding:18px 14px 14px;background:linear-gradient(180deg,#24122e,#130b1c 70%);box-shadow:0 0 40px #ff5c7a2e,0 20px 60px #000c;clip-path:polygon(0 10px,10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%)}
 #awPick1216 .awX{all:unset;position:absolute;right:8px;top:8px;width:34px;height:34px;display:grid;place-items:center;color:#cbbfe0;cursor:pointer}#awPick1216 .awX svg{width:20px;height:20px}
 #awPick1216 .awHead{text-align:center;margin:0 34px 14px}#awPick1216 .awHead small{display:block;font-size:12px;letter-spacing:4px;font-weight:900;color:#ff6d88}#awPick1216 .awHead b{display:block;font-size:21px;font-weight:900;color:#fff;margin-top:2px}
 #awPick1216 .awOpt{all:unset;box-sizing:border-box;display:grid;grid-template-columns:76px 1fr;gap:12px;align-items:center;width:100%;padding:10px;margin-top:8px;cursor:pointer;background:linear-gradient(90deg,color-mix(in srgb,var(--skill) 30%,#1a1024),#140d1d 75%)}
 #awPick1216 .awOpt:active{filter:brightness(1.25)}
 #awPick1216 .awIco{width:76px;height:76px;font-size:76px;display:block}
 #awPick1216 .awIco .skillArt,#awPick1216 .awIco .skillArt img{width:100%;height:100%;display:block;object-fit:cover}
 #awPick1216 .awTxt small{display:inline-block;font-size:12px;font-weight:900;padding:1px 8px;color:#fff;background:var(--skill)}
 #awPick1216 .awTxt b{display:block;font-size:20px;font-weight:900;color:#fff;margin:5px 0 3px}
 #awPick1216 .awTxt em{display:block;font-style:normal;font-size:13.5px;color:#cfc4e2}`;document.head.append(st);
})();
"""+END
s=re.sub(re.escape(BEG)+'.*?'+re.escape(END),'',s,flags=re.S)
i=s.rfind('</script>');s=s[:i]+JS+s[i:]
open(P,'w',encoding='utf-8').write(s);print('ok')
