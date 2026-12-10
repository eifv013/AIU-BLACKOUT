"""2026-12-10 확장 융합 49종 전용 연출: fubr.js(갈래 융합 39 장면 부품) + fu_ext.js(확장 융합 장면)를 TEST skillFxModule 끝에 붙이고 FU[융합]에 연결.
피해는 게임 쪽 그대로, 연출만 바뀜. 아크, 이온 플레어는 apply_fu_basic_new_1210.py 것 유지. 멱등(표식 /*FUEXT1210*/)."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
fb=open('tools/skillfx/fubr.js',encoding='utf-8').read();ex=open('tools/skillfx/fu_ext.js',encoding='utf-8').read()
assert fb.count('window.__brFu=F;')==1
RESO=r"""/* 공명 연출(우선 공용): 재료 융합 두 연출을 0.35초 차이로 겹쳐 보여 줌. 각성은 끝에 큰 광휘 폭발 하나 더 */
const __resoInstall=()=>{if(typeof TRIPLE_FUSIONS==='undefined')return false;for(const id in TRIPLE_FUSIONS){if(FU[id]&&!FU[id].__reso)continue;const t=TRIPLE_FUSIONS[id];const f=(q,s)=>{const sa={...(s||{}),awake:false};try{FU[t.parent]&&FU[t.parent](q,sa)}catch(_){}setTimeout(()=>{try{FU[t.partner]&&FU[t.partner](q,sa)}catch(_){}},350);if(s&&s.awake)setTimeout(()=>{try{const c=q&&q[0]||p;add({t:3,k:'hnova',x:c.x??p.x,y:c.y??p.y,r:230,dur:1.2,color:t.color||'#ff5c7a'});fuShake(1);hitStopFx(40)}catch(_){}},800)};f.__reso=1;FU[id]=f}return true};
if(!__resoInstall())setTimeout(__resoInstall,1500);
"""
code=fb.replace('window.__brFu=F;',ex+'\nwindow.__brFu=F;')+"\nfor(const k in (window.__fuExt||{}))if(k!=='ionflame'&&k!=='thunderblade')FU[k]=(q,s)=>{try{window.__fuExt[k]()}catch(err){console.warn('fuExt',k,err)}};\n"+RESO

s=open(P,encoding='utf-8').read()
A,B='/*FUEXT1210*/','/*FUEXT1210END*/'
if A in s:
    i=s.index(A);j=s.index(B)+len(B);s=s[:i]+s[j:]
a=s.index('<script id="skillFxModule">');b=s.index('</script>',a);k=s.rindex('})();',a,b)
s=s[:k]+A+'\n'+code+'\n'+B+'\n'+s[k:]
open(P,'w',encoding='utf-8').write(s);print('ok')
