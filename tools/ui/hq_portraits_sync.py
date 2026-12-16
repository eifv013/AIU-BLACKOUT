"""본부/요원 화면의 기본 초상화(HQ_PORTRAITS)를 현재 요원 그림(docs/test/agent-art/<id>.json 의 profile)으로 다시 만든다.
왜: HQ_PORTRAITS는 새 프로필을 받기 전(앱 첫 실행, 느린 인터넷)에 대신 보이는 그림이라,
    요원 그림을 바꿀 때 같이 안 바꾸면 예전 얼굴이 잠깐 보인다 (2026-12-16 사용자 지적).
쓰는 법:
  python3 tools/ui/hq_portraits_sync.py            → index.html 의 HQ_PORTRAITS 를 현재 프로필로 바꿈 (멱등)
  python3 tools/ui/hq_portraits_sync.py --check    → 바꿀 필요가 있으면 1로 끝남 (올리기 전 검사에서 씀)
기본 초상화는 240x320 webp(품질 80)로 줄여 넣는다. 요원 그림을 바꾸면 이 스크립트를 꼭 다시 돌릴 것.
"""
import sys,re,json,base64,io,os,hashlib
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P=os.path.join(ROOT,'docs/test/index.html');ART=os.path.join(ROOT,'docs/test/agent-art')
check='--check' in sys.argv
s=open(P,encoding='utf-8').read()
m=re.search(r'const HQ_PORTRAITS=\{(.*?)\};',s,re.S)
if not m:sys.exit('HQ_PORTRAITS 를 못 찾음')
ids=re.findall(r'"(\w+)":"data:',m.group(1))
def small(id):
    d=json.load(open(os.path.join(ART,id+'.json'),encoding='utf-8'))
    im=Image.open(io.BytesIO(base64.b64decode(d['profile'].split(',',1)[1]))).convert('RGB')
    im=im.resize((240,320),Image.LANCZOS);b=io.BytesIO();im.save(b,'WEBP',quality=80,method=6)
    return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def sig(uri):  # 그림 지문: 12x16 흑백으로 줄인 값 (인코더 차이에 둔감)
    im=Image.open(io.BytesIO(base64.b64decode(uri.split(',',1)[1]))).convert('L').resize((12,16),Image.BILINEAR)
    return list(im.tobytes())
cur=dict(re.findall(r'"(\w+)":"(data:image/webp;base64,[^"]+)"',m.group(1)))
bad=[]
for id in ids:
    want=sig(small(id));have=sig(cur[id])
    if sum(abs(a-b) for a,b in zip(want,have))/len(want)>6:bad.append(id)
if check:
    if bad:print('기본 초상화가 현재 요원 그림과 다름:',' '.join(bad));sys.exit(1)
    print('기본 초상화 = 현재 요원 그림 (%d명)'%len(ids));sys.exit(0)
if not bad:print('이미 같음');sys.exit(0)
new='const HQ_PORTRAITS={'+','.join('"%s":"%s"'%(id,small(id)) for id in ids)+'};'
s=s[:m.start()]+new+s[m.end():]
open(P,'w',encoding='utf-8').write(s);print('바꿈:',' '.join(bad))
