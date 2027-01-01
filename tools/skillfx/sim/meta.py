"""구운 시트의 장수와 크기를 docs/test/fx6/sim.fx.js 에 적음(멱등)"""
import re,json,pathlib;from PIL import Image
R=pathlib.Path(__file__).resolve().parents[3]/'docs/test'
#  이름: (장수, 바닥 중심 높이 비율)
A=dict(hell=(51,1-26/224),boom=(42,1-30/184),meteor=(24,1-38/176),cloud=(32,.5),beam=(24,.5),melt=(36,1-16/112),geyser=(36,1-26/144),maw=(46,1-14/136),wisp=(24,.5),neutron=(47,1-34/128));M={}
for k,(n,ay) in A.items():
    f=R/f'fx/s27/{k}.webp'
    if f.exists():
        W,H=Image.open(f).size;M[k]=dict(n=n,w=W//8,h=H//((n+7)//8),ay=round(ay,4))
p=R/'fx6/sim.fx.js';s=p.read_text();s=re.sub(r'/\*META\*/.*?/\*END\*/',lambda m:'/*META*/'+json.dumps(M)+'/*END*/',s,flags=re.S);p.write_text(s);print(M)
