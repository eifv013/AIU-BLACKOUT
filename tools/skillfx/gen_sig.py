# chain.js에서 요원 전용 기본 스킬 부분만 잘라 TEST용 sig14_test.js를 만든다(줄 번호 대신 표시 문자열로 찾음)
L=open('/home/claude/cand_sk/chain.js').read().split('\n')
def find(pfx):
    r=[i for i,x in enumerate(L) if x.startswith(pfx)]
    assert len(r)==1,(pfx,len(r));return r[0]
iu=find('const sgLive=R=>');iu2=find('const uTarget=(R)=>');ik=find('const SG_K=');ie=find('const sgField=(x,y,r,dl,dur,o)=>')
ib=find('// Kenney Particle Pack 1.1');iw=find('// 실험실: 요원 전용 스킬을 쓸 때 화면의 요원을')
s='\n// ===== 요원 전용 기본 스킬(실험실 chain.js에서 잘라 옴): 14명 모두 TEST에서 자기 전용 연출로 나감 =====\n'
s+='\n'.join(L[iu-1:iu2+1]+L[ik:ik+4]+L[ik+5:ie+1]+L[ib:iw])+'\n'
a="damage(o.e,o.dmg*((typeof CONFIG!=='undefined'&&CONFIG.damage)?p.damage/CONFIG.damage:1),o.col||'#ffffff')"
assert s.count(a)==1
s=s.replace(a,"damage(o.e,o.dmg*(window.__sgPow!=null?window.__sgPow*(sgIsObj(o.e)?Math.max(.5,window.__sgMul??1):(window.__sgMul??1)):((typeof CONFIG!=='undefined'&&CONFIG.damage)?p.damage/CONFIG.damage:1)),o.col||'#ffffff')")
s+="window.__SIG_ON=new Set(['vesper','ironside','aegis','blackbox','ghost','reaper','oracle','eclipse','bolt','phantom','titan','exorcist','judge','requiem']);\n"
# 요원마다 무기 쿨다운이 달라 같은 한 번 피해라도 초당 피해가 크게 갈림 → 원래 기본 스킬(TEST 실측) 대비 비슷한 배율이 되도록 요원별 배수
s+="window.__SIG_MUL="+open('/home/claude/cand_sk/sig_mul.json').read().strip()+";\nfor(const id of window.__SIG_ON){const f=KG[id];if(typeof f==='function')KG[id]=lv=>{window.__sgMul=window.__SIG_MUL[id]??1;return f(lv)}}\n"
open('/home/claude/cand_sk/sig14_test.js','w').write(s)
