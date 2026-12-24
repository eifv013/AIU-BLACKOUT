"""실제 엔진 시안(deep_lab.html): TEST index.html + deep.css + deep.js. 인터넷 확인 블록은 뺌."""
import pathlib,re,sys
H=pathlib.Path(__file__).resolve().parent
R=pathlib.Path('/home/claude/aiu-blackout') if H.name=='deep' else H.parents[2]
s=(R/'docs/test/index.html').read_text()
if '<!--ZERO24 BEGIN-->' in s:i=s.index('<!--ZERO24 BEGIN-->');j=s.index('<!--ZERO24 END-->');s=s[:i]+s[j+17:]  # 게임에 들어간 제로 섹터 묶음은 빼고 만듦
i=s.index('/*ONLINE_ONLY BEGIN*/');j=s.index('/*ONLINE_ONLY END*/');s=s[:i]+s[j:]
s=s.replace('<title>','<title>작전 시안 / ',1)
s=s.replace('https://eifv013.github.io/AIU-BLACKOUT/test/audio/','audio/')
s+='\n<style>'+(H/'deep.css').read_text()+'</style>\n<script>\n'+(H/'deep.js').read_text()+'\n</script>\n'
# 제로 섹터 전용 맵: 맵 묶음의 좌표와 그림 주소를 챕터별 4종(map/z)으로 바꿈
import json
Z=json.loads((R/'tools/ui/zero1224/out/zmap.json').read_text());a="const IM={};\n  function im(key,url)";assert s.count(a)==1
s=s.replace(a,"const ZD="+json.dumps({k:Z[k] for k in('props','extra','scene')},separators=(',',':'))+";for(let i=0;i<20;i++)for(const k of ['props','extra','scene'])D[k][i]=ZD[k][i/5|0];const zc=si=>'z/#0'+(si/5|0)+'.webp';\n  "+a)
for x,y in(("'p'+two(si)+'.webp?v=4'","zc(si).replace('#','p')"),("'x'+two(si)+'.webp'","zc(si).replace('#','x')"),("'m/s'+two(si)+'.webp'","zc(si).replace('#','m')"),("'g/s'+two(si)+'.webp')}","zc(si).replace('#','g'))}")):
    if x.endswith('}'):x,y="im('g'+si,'g/s'+two(si)+'.webp')","im('g'+si,zc(si).replace('#','g'))"
    assert s.count(x)==1,(x,s.count(x));s=s.replace(x,y)
import shutil;shutil.copytree(H/'A',R/'docs/test/deep',dirs_exist_ok=True)
(R/'docs/test/deep_lab.html').write_text(s);print(len(s))
