"""주간 임무에 제로 섹터 4종 + 모두 완료(2026-12-26, 멱등). index.html 안의 missionJs를 고침. 서버 supabase/TEST_WEEKLY_ZERO_20261226.sql의 표와 같은 값. zero_1224 앞에 돌릴 것."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html';s=open(P,encoding='utf-8').read();i=s.index('<script id="missionJs">');j=s.index('</script>',i);b=s[i:j]
def r(a,c):
  global b
  assert b.count(a)==1,(b.count(a),a[:70]);b=b.replace(a,c)
if 'MSZ1226' not in b:
  r("const BONUS={","""/*MSZ1226 제로 섹터 주간 임무: 진행은 서버 기록(aiu_zero_week)에서 받아 옴. 제로 섹터가 열린 뒤에만 보임 */
const ZT=[['z_deep','하강 완료',7,{credits:5000}],['z_hold','봉쇄 성공',12,{cores:10}],['z_raid','격전 승리',5,{alloy:8}],['z_nem','처형자 처치',5,{credits:5000}]],ZB={prisms:10};
let WK=null,wkAt=-1e9,wkP=null;const zeroOpen=()=>(progression.owned||[]).length>=3;
function zeroWeek(force){if(window.AIU_ZERO||!cloudUser||!cloudReady||!zeroOpen()||currentCombatServerMode()!=='server')return Promise.resolve(false);if(WK&&WK.uid!==cloudUser.id){WK=null;force=true}if(wkP)return wkP;if(!force&&performance.now()-wkAt<60000)return Promise.resolve(false);wkAt=performance.now();const uid=cloudUser.id,old=JSON.stringify(WK);
 return wkP=(async()=>{try{const q=await cloud.rpc('aiu_zero_week');if(q.error)throw q.error;if(cloudUser?.id!==uid||!q.data?.week)return false;WK={uid,period:q.data.period,n:q.data.week};return JSON.stringify(WK)!==old}catch(e){console.warn('zero week',e);wkAt=performance.now()-50000;return false}})().finally(()=>{wkP=null})}
const BONUS={""")
  r("times:1,bonus:true});return list}","""times:1,bonus:true});
 if(tab==='weekly'&&zeroOpen()){const w=WK&&WK.uid===cloudUser?.id&&WK.period===st.id?WK.n:{};const z=ZT.map(([id,name,goal,rw])=>({id,name,goal,rw,value:Number(w[id]||0),ready:!cl[id]&&Number(w[id]||0)>=goal,done:!!cl[id],times:1}));z[0].head='제로 섹터';const m=z.filter(r=>r.done).length;list.push(...z,{id:'z_all',name:'제로 섹터 모두 완료',goal:4,rw:ZB,value:m,ready:!cl.z_all&&m>=4,done:!!cl.z_all,times:1,bonus:true})}
 return list}
/* 본부와 임무 화면에서 새 기록을 받아 느낌표와 숫자를 맞춤. 제로 섹터에서 막 나왔으면 바로 받음 */
let zOn=false;setInterval(()=>{const on=!!window.aiuZero?.on;if(zOn&&!on)void zeroWeek(true).then(c=>{if(c&&mode==='menu')menu()});zOn=on},700);
const mz0=menu;menu=function(){const r=mz0.apply(this,arguments);const n=missionRewardCount();void zeroWeek().then(c=>{if(c&&mode==='menu'&&missionRewardCount()!==n)menu()});return r};""")
  r("const msg=el('div','msMsg');const list=rows(tab);","void zeroWeek().then(c=>{if(c&&mode==='missions'&&!busy)missionMenu(tab)});\n const msg=el('div','msMsg');const list=rows(tab);")
  r("for(const r of list){const row=","for(const r of list){if(r.head)W.append(el('div','msHead',r.head));const row=")
s=s[:i]+b+s[j:]
import re;s=re.sub(r'<style id="msz1226">.*?</style>','',s)
c='<style id="msz1226">/* 마지막 줄이 모두 받기 버튼에 가리지 않게 */html body #panel#panel#panel#panel.missions2 .msWrap.msWrap{padding-bottom:calc(112px + env(safe-area-inset-bottom,0px))!important}#panel.missions2 .msHead{font-size:16px;font-weight:800;color:#efe7f7;margin:8px 2px -2px}</style>'
k=s.rfind('</body>');s=s[:k]+c+s[k:]
open(P,'w',encoding='utf-8').write(s);print('ok missions1226')
