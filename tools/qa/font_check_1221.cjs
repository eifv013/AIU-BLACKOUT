// 패시브 점(●○)이 어떤 글씨로 그려지고 크기가 얼마인지 세 판(글씨체 전 / 글씨체 적용 / 수정)에서 비교
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch();const out={};
for(const [name,port] of [['글씨체 전',8767],['글씨체 적용(문제)',8766],['수정',8765]]){
 const pg=await b.newPage({viewport:{width:396,height:858},deviceScaleFactor:3});
 await pg.route(/supabase|googleapis/,r=>r.abort());
 await pg.goto(`http://localhost:${port}/test/index.html`,{waitUntil:'domcontentloaded',timeout:120000});
 await pg.waitForTimeout(2500);
 const r=await pg.evaluate(async()=>{await document.fonts.ready;const h=document.createElement('div');h.className='passiveHud';h.style.cssText='position:fixed;left:0;top:0;z-index:999999';
  h.innerHTML='<span class="passiveLabel">PASSIVE</span><span class="passiveDot filled">●</span><span class="passiveDot">○</span><span class="t1">★◆✦→</span><span class="t2">현재 패시브 MAX</span>';document.body.append(h);
  await new Promise(r=>setTimeout(r,300));const d=h.querySelectorAll('.passiveDot');return {w:[...d].map(x=>Math.round(x.getBoundingClientRect().width*10)/10),h:Math.round(d[0].getBoundingClientRect().height*10)/10}});
 const cdp=await pg.context().newCDPSession(pg);await cdp.send('DOM.enable');await cdp.send('CSS.enable');const {root}=await cdp.send('DOM.getDocument');
 const fontOf=async sel=>{const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:sel});const f=await cdp.send('CSS.getPlatformFontsForNode',{nodeId});return f.fonts.map(x=>x.familyName).join('+')};
 r.dotFont=await fontOf('.passiveHud .passiveDot');r.symFont=await fontOf('.passiveHud .t1');r.krFont=await fontOf('.passiveHud .t2');out[name]=r;await pg.close()}
console.log(JSON.stringify(out,null,1));await b.close()})();
