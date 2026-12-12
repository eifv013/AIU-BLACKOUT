"""2026-12-11 새 융합 전용 연출(통과분) TEST 반영: 스칼렛 크레센트(nf01)=시안2, 이벤트 호라이즌(nf02)=시안3, 레이저 윈드(nf03)=시안3.
fu3_draft.js(거친 질감 포함)를 요원 갈래 모듈 안에 붙이고, extendedFusionAttack에서 세 융합만 전용 연출로 돌림(피해는 연출 쪽 fdHit, 위력은 게임 power 반영). 멱등(표식 /*FU3G1211*/)."""
import sys,io,json,base64,pathlib
from PIL import Image
R=pathlib.Path(__file__).resolve().parents[2]
P=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else R/'docs/test/index.html'
d=(R/'tools/skillfx/fu3_draft.js').read_text()
tex={}
for f in sorted((R/'tools/skillfx/rough/out').glob('*.png')):
    if f.stem.startswith(('rake','hatch','thorn','rib','arm','claw')):continue  # 시도분(안 씀)
    buf=io.BytesIO();Image.open(f).save(buf,'WEBP',quality=90,method=6);tex[f.stem]='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
assert d.count('/*RX_TEX*/{}')==1
d=d.replace('/*RX_TEX*/{}',json.dumps(tex))
A,B='/*FU3G1211*/','/*FU3G1211END*/'
s=P.read_text()
if A in s:
    i=s.index(A);j=s.index(B)+len(B);s=s[:i]+s[j:]
HOOK="""
(()=>{const MAP={nf01:'sc2',nf02:'eh3',nf03:'rw3',nf04:'fl3',nf05:'kw2',nf06:'df2',nf07:'fs1',nf08:'tb2',nf09:'rk3',nf10:'sf3',nf11:'pn1',nf12:'sv2',nf13:'ps2',nf14:'dr2'};const go=()=>{if(typeof extendedFusionAttack!=='function'||extendedFusionAttack.__fu3)return!!(typeof extendedFusionAttack==='function');const _e=extendedFusionAttack;const w=function(id,f,m,target,power){const fn=MAP[id];if(fn&&window.__fd3&&window.__fd3[fn]){window.__sgPow=power/1.9;try{window.__fd3[fn]()}catch(e){console.warn('fu3',e)}return true}return _e.apply(this,arguments)};w.__fu3=1;extendedFusionAttack=w;return true};if(!go())setTimeout(go,1500)})();
"""
assert s.count('window.__agBr=F;')==1
s=s.replace('window.__agBr=F;',A+'\n'+d+'\n'+HOOK+B+'\nwindow.__agBr=F;')
P.write_text(s);print('ok',len(tex))
