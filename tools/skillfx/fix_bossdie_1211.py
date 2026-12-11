"""2026-12-11 사용자: 근원체 등장 연출은 있는데 격파 연출이 없음.
예전 bossDeathFx: 흰 원판 + 고리 선 3개 + 세모 조각(조잡, 선) → 새 격파 연출(window.__fdBossDie, fu3_draft.js) + 등장 이름표(plate2)와 같은 틀의 '격파' 이름표(plate3). 멱등."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read();n=0
i=s.find("function bossDeathFx(e){");j=s.find("\n}\n",i)+3
new="""function bossDeathFx(e){
  if(FX.v.kill==='off')return;
  /*BOSSDIE1211*/let ok=false;try{ok=!!(window.__fdBossDie&&window.__fdBossDie(e))}catch(_){}
  if(!ok){hitStop(160);shake=Math.max(shake,14);add({k:'flash',x:e.x,y:e.y,r:(e.r||40)*2.4,dur:.18})}
  vib([40,30,80]);try{FX.overlay.push({k:'plate3',t0:now()+520,dur:2600,info:stageBossInfo(e)})}catch(_){}
}
"""
if '/*BOSSDIE1211*/' not in s:
    s=s[:i]+new+s[j:];n+=1
# 격파 이름표: 등장 이름표(plate2)를 그대로 본떠 글과 색만 바꿈
if "o.k==='plate3'" not in s:
    a=s.find("}else if(o.k==='plate2'){");b=s.find("}else if(o.k==='",a+10)
    blk=s[a:b]
    blk3=blk.replace("o.k==='plate2'","o.k==='plate3'").replace("'SOURCE ENTITY '+String(o.info.idx).padStart(2,'0')","'SOURCE ENTITY '+String(o.info.idx).padStart(2,'0')+'  NEUTRALIZED'").replace("txt('근원체',x0,y+3,15,'#ffb3c0','800','left')","txt('격파',x0,y+3,15,'#ffd9a0','800','left')").replace("oc.measureText('근원체')","oc.measureText('격파')").replace("'#ff4d6b'","'#ffcf70'").replace("'#ff9a7a'","'#ffd9a0'").replace("rgba(255,80,100,.6)","rgba(255,200,120,.55)").replace("rgba(10,4,8,","rgba(58,6,14,").replace("oc.fillRect(cx-58,y-36,6,6)","oc.fillRect(cx-152,y-36,6,6)")
    s=s[:b]+blk3+s[b:];n+=1
_a="const v=FX.v.boss;if(v==='off')return;const info=stageBossInfo(b),t=now();"
if _a+"b.__fxInfo=info;" not in s:
    assert s.count(_a)==1;s=s.replace(_a,_a+"b.__fxInfo=info;");n+=1
s=s.replace("info:stageBossInfo(e)})}catch(_){}","info:e.__fxInfo||stageBossInfo(e)})}catch(_){}")
open(P,'w',encoding='utf-8').write(s);print('ok',n)
