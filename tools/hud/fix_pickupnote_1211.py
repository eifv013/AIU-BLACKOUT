"""2026-12-11 사용자: 전투 중 줍는 아이템(보급품) 설명이 아예 안 나옴(아래 설명 칸을 지운 뒤로), '보급물자 +3' 글씨는 너무 큼.
수정: 줍는 순간 요원 머리 위에 작게 이름(12px) + 설명(10px)이 떠올랐다 사라짐. 보급 상자 '보급물자 +N'도 같은 작은 글씨로. 멱등."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read();n=0
a="p.itemNotice=(a.grade?'['+ITEM_GRADES[a.grade].name+'] ':'')+a.name+' 획득 / '+a.desc;p.itemNoticeTime=3;"
b=a+"crateFloats.push({text:(a.grade?'['+ITEM_GRADES[a.grade].name+'] ':'')+a.name,sub:a.desc,t0:performance.now()});"
if b not in s:
    assert s.count(a)==1;s=s.replace(a,b);n+=1
i=s.find("function drawCrateFloats(){");j=s.find("\nfunction sourceChestRewards",i);assert i>0 and j>0
new="""function drawCrateFloats(){if(!crateFloats.length)return;const now=performance.now(),LIFE=1800;crateFloats=crateFloats.filter(f=>now-f.t0<LIFE).slice(-3);ctx.save();ctx.textAlign='center';ctx.textBaseline='alphabetic';const FN='-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif',HY=H/2,HX=W/2,Z=typeof cameraZoom==='number'?cameraZoom:1;
 /* 2026-12-11: 요원 머리 위에 작게(이름 12px, 설명 10px), 위로 조금 떠오르며 사라짐 */
 const L=crateFloats.length;crateFloats.forEach((f,i)=>{const q=(now-f.t0)/LIFE,y=HY-70*Z-q*18-(L-1-i)*(f.sub?30:18);ctx.globalAlpha=q<.1?q/.1:1-Math.max(0,(q-.7)/.3);ctx.shadowColor='rgba(0,0,0,.85)';ctx.shadowBlur=3;
  ctx.font='700 12px '+FN;ctx.fillStyle='#ffe2a8';ctx.fillText(f.text,HX,y);if(f.sub){ctx.font='500 10px '+FN;ctx.fillStyle='#d8d0e6';ctx.fillText(f.sub,HX,y+13)}});ctx.restore();ctx.globalAlpha=1}"""
if "요원 머리 위에 작게(이름 12px" not in s:
    s=s[:i]+new+s[j:];n+=1
open(P,'w',encoding='utf-8').write(s);print('ok',n)
