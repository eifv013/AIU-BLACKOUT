"""2026-12-16 편의 탭 / MAP / 냉각 장치 지원 TEST 반영. 다시 돌려도 같은 결과(멱등)."""
import re,pathlib
R=pathlib.Path(__file__).resolve().parents[2];P=R/'docs/test/index.html';D=pathlib.Path(__file__).parent/'conv1216'
s=P.read_text(encoding='utf-8')
REPL=[
 ("['free','일일 무료 보급','매일 100 CR 지급','CR',0,1,'daily','credit',100]","['free','일일 무료 보급','매일 1,000 크레딧','CR',0,1,'daily','credit',1000],['freeprism','일일 무료 프리즘','매일 프리즘 20','CR',0,1,'daily','prism',20]"),
 ("if(item==='credit')profile.credits+=n;else if(item==='core')progression.cores+=n;","if(item==='credit')profile.credits+=n;else if(item==='prism')progression.prisms+=n;else if(item==='core')progression.cores+=n;"),
 ("['heal','응급 의료 지원','다음 출격 최대 체력 +10','CR',350,3,'daily','heal',1]","['cool','냉각 장치 지원','다음 출격 쿨타임 -5%','CR',350,3,'daily','cool',1]"),
 ("'의료, 탄약, 회수 지원 각 1개'","'냉각, 탄약, 회수 지원 각 1개'"),
 ("'heal','ammo','scan'","'cool','ammo','scan'"),
 ("if(k==='heal'){p.maxHp+=10;p.hp+=10}","if(k==='cool')p.supplyCool=.05;"),
 ("['응급 의료 지원','다음 출격에서 최대 체력이 10 늘어나요.']","['냉각 장치 지원','다음 출격에서 스킬 쿨타임이 5% 줄어요.']"),
 ("[['heal','의료 지원'],['ammo','탄약 지원']","[['cool','냉각 지원'],['ammo','탄약 지원']"),
 ("  {k:'tickets',name:'성장 가속권',","  {k:'moduleTickets',v:()=>Math.floor(Number(progression.moduleTickets)||0),d:'전술 모듈 보급에 쓰는 뽑기권',get:[T('쿠폰 입력',()=>window.aiuCoupon1216&&aiuCoupon1216()),T('특별 보급관',()=>premiumSupplyMenu(materialsMenu))],use:[T('전술 모듈 보급',()=>window.tactics1216&&tactics1216())]},\n  {k:'tickets',name:'성장 가속권',"),
 ("o=['credits','cores','prisms','merit','alloy','tacticalData','residualCore','tickets']","o=['credits','cores','prisms','merit','alloy','tacticalData','residualCore','tickets','moduleTickets']"),
 ("if(acc){btn('쿠폰 입력','',soon);btn('고객센터','',soon)}","if(acc){btn('쿠폰 입력','',()=>window.aiuCoupon1216&&aiuCoupon1216());btn('고객센터','',()=>window.aiuSupport1216&&aiuSupport1216())}"),
 ('async()=>{if(!root.isConnected||b.disabled||shopBusy)return;b.disabled=true;try{if(cost&&!confirm(',"async()=>{if(!root.isConnected||b.disabled||shopBusy)return;if(k==='PRISM'&&shopBalance(k)<cost){window.aiuNeedPrisms&&aiuNeedPrisms();return}b.disabled=true;try{if(cost&&!confirm("),
 ("!remaining?'missionClaimed':id==='free'?'missionReady':'',!remaining||full||shopBalance(k)<cost);","!remaining?'missionClaimed':id==='free'?'missionReady':'',!remaining||full||(shopBalance(k)<cost&&k!=='PRISM'));"),
 ("async()=>{if(!clockUsable()||!confirm('[작업 배속 구매]","async()=>{if(progression.prisms<LAB_BOOST_COSTS[rate]){window.aiuNeedPrisms&&aiuNeedPrisms();return}if(!clockUsable()||!confirm('[작업 배속 구매]"),
 ("()=>{if(!clockUsable()||!confirm('[연구 배속 구매]","()=>{if(progression.prisms<LAB_BOOST_COSTS[rate]){window.aiuNeedPrisms&&aiuNeedPrisms();return}if(!clockUsable()||!confirm('[연구 배속 구매]"),
 ("k.startsWith('b')?active||(d.boostHours||0)>=6||progression.prisms<LAB_BOOST_COSTS[Number(k[1])]:","k.startsWith('b')?active||(d.boostHours||0)>=6:"),
 ('btn.disabled=progression.prisms<LAB_BOOST_COSTS[rate]||d.boostHours>=6||','btn.disabled=d.boostHours>=6||'),
 ("if(n===ident.nickname)return;if(ident.nickname&&!confirm('프리즘 20개를 사용하여 변경하시겠습니까?'))return;","if(n===ident.nickname)return;if(ident.nickname&&progression.prisms<20){window.aiuNeedPrisms&&aiuNeedPrisms();return}if(ident.nickname&&!confirm('프리즘 20개를 사용하여 변경하시겠습니까?'))return;"),
 ("request('nickname',{new_nickname:n})},'',!!ident.nickname&&progression.prisms<20);","request('nickname',{new_nickname:n})},'',false);"),
]
# 뒤 패치(prism_ask_1223)가 같은 자리를 더 고친 경우도 이미 바뀐 것으로 봄
LATER=[("cost){window.aiuNeedPrisms&&aiuNeedPrisms();return}b.disabled=true;try{if(cost&&!(k==='PRISM'?await aiuPrismAsk(",'async()=>{if(!root.isConnected||b.disabled||shopBusy)return;b.disabled')]
for a,b in REPL:
    if b in s or any(x in s and a.startswith(y) for x,y in LATER): continue  # 이미 바뀜(b가 a를 품는 경우도 있어 먼저 확인)
    if a in s: s=s.replace(a,b)
    else: raise SystemExit('없음: '+a[:60])
js=(D/'conv.js').read_text(encoding='utf-8');css=(D/'conv.css').read_text(encoding='utf-8')
S=D.parent/'shop1216';js+='\n(()=>{const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};\n'+(S/'shop.js').read_text(encoding='utf-8')+'\n})();';css+='\n'+(S/'shop.css').read_text(encoding='utf-8')
blk='<!--CONV1216 BEGIN--><style id="conv1216css">'+css+'</style><script id="conv1216">'+js+'</script><!--CONV1216 END-->'
if '<!--CONV1216 BEGIN-->' in s: s=re.sub(r'<!--CONV1216 BEGIN-->.*?<!--CONV1216 END-->',lambda m:blk,s,flags=re.S)
else:
    i=s.rfind('</body>');s=s[:i]+blk+s[i:] if i>=0 else s+blk
P.write_text(s,encoding='utf-8');print('ok',len(blk)//1024,'KB')

# 2026-12-17 ui/res, ui/mod 그림을 index.html 안에 넣음(앱은 index.html 한 장만 읽어서 바깥 파일이 깨짐).
# 그림 주소 'ui/res/x.webp?v=..' 를 넣어 둔 data 주소로 바꿔 주는 작은 장치를 <head> 맨 앞에 둠.
import base64
s=P.read_text(encoding='utf-8')
UI=P.parent/'ui';M={}
for f in sorted(UI.rglob('*.webp')):
    M[f.parent.name+'/'+f.stem]='data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode()
import json as _j
shim=('<!--UIRES BEGIN--><script id="uires">(()=>{const M='+_j.dumps(M)+';const map=v=>{if(typeof v!=="string")return v;const m=v.match(/^(?:\\.\\/)?ui\\/(res|mod|trait)\\/([^?.]+)\\.webp/);return m&&M[m[1]+"/"+m[2]]||v};window.__uires=map;'
 'const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,"src");Object.defineProperty(HTMLImageElement.prototype,"src",{configurable:true,get(){return d.get.call(this)},set(v){d.set.call(this,map(v))}});'
 'const fix=n=>{if(n.nodeType!==1)return;const a=n.tagName==="IMG"?[n]:n.querySelectorAll?n.querySelectorAll("img"):[];for(const i of a){const s=i.getAttribute("src");if(s&&/^(\\.\\/)?ui\\//.test(s)){const t=map(s);if(t!==s)i.setAttribute("src",t)}}};'
 'new MutationObserver(l=>{for(const r of l){if(r.type==="attributes")fix(r.target);else r.addedNodes.forEach(fix)}}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src"]})})()</script><!--UIRES END-->')
if '<!--UIRES BEGIN-->' in s: s=re.sub(r'<!--UIRES BEGIN-->.*?<!--UIRES END-->',lambda m:shim,s,flags=re.S)
else:
    i=s.find('<head>');i=i+6 if i>=0 else 0;s=s[:i]+shim+s[i:]
P.write_text(s,encoding='utf-8');print('uires',len(M),len(shim)//1024,'KB')
