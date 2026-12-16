"""옛날 그림 정리 (2026-12-16, 멱등, TEST)
1) 몬스터, 보스 그림: 예전 묶음(residentAtlas, districtFauna, districtLieutenants, sourceAtlas, creatureAtlas)을 지우고
   살아 있을 때와 쓰러질 때 모두 R125 새 그림(fieldMotion121.creature)만 쓰게 함
   - hasResidentArt가 예전 묶음 크기를 보고 새 그림 사용 여부를 정하던 것 → 종 번호만 봄
   - 쓰러짐(drawFallenCreature): 새 그림을 옆 캔버스에 그린 뒤 가로 6조각으로 어긋나며 사라지게(예전과 같은 움직임)
   - 새 그림을 아직 못 받았으면 예전 그림 대신 아무것도 안 그림(그림자만)
   - 얼음 가둠 상자 크기(iceBox)는 예전 묶음 유무와 상관없이 기존 값 그대로
2) 요원 걷기: 예전 묶음(agentAtlas) 삭제. V7 새 걷기 그림만 씀
3) 안 쓰는 그림: 저지/레퀴엠 컷인 상반신 2장, 레퀴엠 저격총 오린 그림 삭제(쓰는 곳이 모두 그림 없으면 그리지 않음)
"""
import sys,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read();n0=len(s)
B64=r"data:image/[a-z]+;base64,[A-Za-z0-9+/=]+"
def sub(rx,rep,need=True):
    global s
    s2,k=re.subn(rx,rep,s)
    if k==0 and need and rep not in s:sys.exit('못 찾음: '+rx[:70])
    s=s2
# --- 그림 데이터 삭제 ---
for name in ['districtFauna','districtLieutenants','residentAtlas','agentAtlas','sourceAtlas']:
    sub(name+r"\.src\s*=\s*'"+B64+"';?","/*OLDART1216 "+name+"*/")
sub(r"creatureAtlas\.src\s*=\s*'"+B64+"';?","/*OLDART1216 creatureAtlas*/")
sub(r'for\(const \[k,v\] of Object\.entries\(\{"cut_judge": "'+B64+r'", "cut_requiem": "'+B64+r'"\}\)\)\{const im=new Image\(\);im\.onload=\(\)=>\{KART\[k\]=im\};im\.src=v\}',"/*OLDART1216 cutin*/")
sub(r'\{const im=new Image\(\);im\.onload=\(\)=>\{KART\.rifle=im\};im\.src="'+B64+r'"\}',"/*OLDART1216 rifle*/")
# --- 코드 ---
def rep(a,b):
    global s
    if b in s:return
    parts=[re.escape(x) for x in re.split(r'\s+',a.strip())]
    rx=r'\s*'.join(parts)
    ms=list(re.finditer(rx,s))
    if len(ms)!=1:sys.exit('못 찾음/여러 곳(%d): '%len(ms)+a[:80])
    m=ms[0];s=s[:m.start()]+b+s[m.end():]
rep("function hasResidentArt(index){   if(!Number.isInteger(index)||!residentForms[index])return false;   const image=residentSheet(index);   return image.naturalWidth===756 && image.naturalHeight===(index>=20?3360:1680); }",
    "function hasResidentArt(index){/*OLDART1216*/return Number.isInteger(index)&&!!residentForms[index]}")
rep("const form=native?residentForms[e.species]:originForm(e),sheet=fieldTinted(native?residentSheet(e.species):creatureAtlas);",
    "const form=native?residentForms[e.species]:originForm(e),sheet=null;/*OLDART1216*/")
rep("c.restore();return true}   const baseline=native?residentBaseline(e.species):fieldSoles.creature[form.row];",
    "c.restore();return true}if(native||!sheet){c.restore();return true}/*OLDART1216*/   const baseline=native?residentBaseline(e.species):fieldSoles.creature[form.row];")
rep("function drawDistrictSource(c,e){   if(!sourceReady()||!e.final&&districtLieutenants.naturalWidth!==960)return false;",
    "function drawDistrictSource(c,e){/*OLDART1216*/")
rep("tinted=fieldTinted(districtSheet(stageIndex,e.final));","tinted=null;/*OLDART1216*/")
rep("if(!fieldMotion121.creature(c,e,s,size,motion))   for(let i=0;i<8;i++){","if(!fieldMotion121.creature(c,e,s,size,motion)&&tinted)   for(let i=0;i<8;i++){")
rep("function iceBox(e){let ok=false;try{ok=typeof creatureAtlasReady==='function'&&creatureAtlasReady()}catch(_){ }",
    "function iceBox(e){let ok=true;/*OLDART1216*/")
rep("if(row===undefined||agentAtlas.naturalWidth!==W*6||agentAtlas.naturalHeight!==H*14)return false;",
    "if(row===undefined)return false;/*OLDART1216*/")
rep("if(fieldMotion121.hero(c,row,s))return true;   const pose=0,","if(fieldMotion121.hero(c,row,s))return true;return true;/*OLDART1216 예전 걷기 그림 안 씀*/   const pose=0,")
# 쓰러짐: 새 그림으로
m0=re.search(r'function drawFallenCreature\(c,o,q,jitter\)\s*\{',s);i=m0.start() if m0 else -1
if i<0 and 'function drawFallenCreature(c,o,q,jitter){/*OLDART1216*/' not in s:sys.exit('drawFallenCreature 못 찾음')
if i>=0 and 'function drawFallenCreature(c,o,q,jitter){/*OLDART1216' not in s:
    m1=re.compile(r'c\.restore\(\);return true;\s*\}').search(s,i);j=m1.end()
    NEW=r"""function drawFallenCreature(c,o,q,jitter){/*OLDART1216 쓰러짐도 새 그림*/
  if(!o.creature)return false;
  const boss=o.creature==='boss'||o.creature==='final',fake={type:boss?'boss':o.creature,final:o.creature==='final',species:o.species,r:o.r};
  const size=o.r*(o.drawScale||1.2),D=Math.max(8,Math.ceil(size*2.4)),S=Math.min(2,560/D),W=Math.ceil(D*S);
  const cv=drawFallenCreature.cv||(drawFallenCreature.cv=document.createElement('canvas')),x=cv.getContext('2d');
  if(cv.width!==W){cv.width=W;cv.height=W}else x.clearRect(0,0,W,W);
  x.setTransform(S*(o.face||1),0,0,S,W/2,W*.86);
  let ok=false;try{ok=fieldMotion121.creature(x,fake,{phase:((o.frame|0)%8)/8},size,true)}catch(_){ok=false}
  x.setTransform(1,0,0,1,0,0);if(!ok)return false;
  if(q<.14){x.globalCompositeOperation='source-atop';x.fillStyle='#ffffff';x.globalAlpha=.92;x.fillRect(0,0,W,W);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  const gy=o.y+o.r*(boss?.92:.77),k=1/S,count=6,fade=1-q/.7;
  c.save();c.globalAlpha=Math.max(0,fade);
  for(let i=0;i<count;i++){const top=Math.floor(W*i/count),bot=Math.floor(W*(i+1)/count),sh=bot-top;if(sh<1)continue;
    const shift=q<.14?0:(jitter(i,Math.floor(q*13))-.5)*o.r*q*2.2;
    c.drawImage(cv,0,top,W,sh,o.x-W*k/2+shift,gy-W*.86*k+top*k,W*k,sh*k)}
  c.restore();return true}"""
    s=s[:i]+NEW+s[j:]
open(P,'w',encoding='utf-8').write(s);print('ok',(n0-len(s))//1024,'KB 줄어듦')
