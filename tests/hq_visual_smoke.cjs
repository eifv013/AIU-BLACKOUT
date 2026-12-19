const {chromium}=require('playwright');
const fs=require('node:fs');
const http=require('node:http');
const assert=require('node:assert/strict');
const src=fs.readFileSync('docs/test/index.html','utf8');
const marker='bootCloud();requestAnimationFrame(frame);';
const pos=src.lastIndexOf(marker);
assert(pos>=0,'boot marker missing');
// Test-only local boot. Never authenticate, send network requests or modify deployed HTML.
const html=src.slice(0,pos)+"window.aiuPatchBootOK=true;window.aiuBoot?.finish();menu();"+src.slice(pos+marker.length);
const server=http.createServer((req,res)=>{if(req.url.split('?')[0]==='/build.json'){res.writeHead(200,{'Content-Type':'application/json'});res.end(fs.readFileSync('docs/test/build.json'));return}if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html)}else{res.writeHead(404);res.end()}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({headless:true,executablePath:process.env.AIU_CHROME||undefined});
 try{
  fs.mkdirSync('hq-visual-results',{recursive:true});
  for(const [label,width,height] of [['phone',390,844],['compact',360,640],['desktop',1100,875]]){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
   await page.addInitScript(()=>{window.__txOff=1});/* 2026-12-19 메뉴 전환 때 이전 화면을 잠깐 겹쳐 두는 연출은 이 검사에서 끔(같은 칸이 두 개 잡힘) */
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   // 2026-12-10: 게임이 요원 그림 주소 뒤에 ?v=날짜(새 그림 받기)를 붙이기 시작해서, 예전 규칙(.json으로 끝남)으로는 그림 요청을 못 알아보고 막았음.
   // 뒤에 ?v=… 가 붙어도 저장소의 같은 그림 파일을 내주도록 규칙을 넓힘.
   await page.route('**/*',route=>{const u=route.request().url();const m=u.match(/^https:\/\/eifv013\.github\.io\/AIU-BLACKOUT\/test\/agent-art\/([a-z]+)\.json(?:\?[^#]*)?$/);if(m)return route.fulfill({contentType:'application/json',path:'docs/test/agent-art/'+m[1]+'.json',headers:{'access-control-allow-origin':'*'}});return u.startsWith(url)||u.startsWith('data:')?route.continue():route.abort()});
   await page.goto(url,{waitUntil:'domcontentloaded'});
   await page.locator('.hqRedesign').waitFor({state:'visible',timeout:20000});
   await page.evaluate(()=>document.fonts.ready);
   const actual=await page.evaluate(()=>{
    const q=s=>document.querySelector(s),style=(s,p)=>getComputedStyle(q(s),p);
    const rect=s=>{const r=q(s).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,right:r.right}};
    return {revision:q('#aiuTestBadge').textContent,profile:style('.hqIdentity').display,headerArt:style('.hqBrand','::before').backgroundImage.includes('data:image/webp'),opArt:style('.hqOperation').backgroundImage.includes('data:image/webp'),opFrame:style('.hqOperation','::after').backgroundImage.includes('data:image/svg+xml'),opTitle:parseFloat(style('.hqOperation>b').fontSize),emblem:q('.hqAgentMark.hqFace1216 img')!==null,heroPortrait:q('.hqHeroPortrait')!==null,footer:rect('.hqRedesign footer'),badge:rect('#aiuTestBadge'),root:rect('.hqRedesign'),order:['.hqBrand','.hqIdentity','.hqAgent','.hqWallet','.hqCards','.hqOperation','.hqDock'].map(s=>rect(s).y),tabs:[...q('.hqDock').querySelectorAll('b')].map(x=>x.textContent),horizontal:q('#panel').scrollWidth>q('#panel').clientWidth+1};
   });
   fs.writeFileSync('hq-visual-results/'+label+'.json',JSON.stringify({actual,errors},null,2));
   await page.screenshot({path:'hq-visual-results/'+label+'.png',fullPage:false});
   // 화면 버전(ART-02, ART-03 …)은 패치마다 바뀌므로 특정 번호 대신 형식만 확인한다.
   assert(/ART-\d+/.test(actual.revision),label+' revision');
   assert.equal(actual.profile,'grid');assert(actual.headerArt&&actual.opArt&&actual.opFrame,'art/frame CSS');
   assert(actual.opTitle>=26);// 2026-12-16: 가운데 보석 선 그림 → 현재 출격 요원 프로필(사용자 선택 8-2). 프로필 그림 칸이 있어야 함
   assert(actual.emblem&&!actual.heroPortrait);
   assert.deepEqual(actual.tabs,['전술','요원','본부','연구개발','보급']);
   // 세로 순서 검사는 휴대폰 폭에서만 한다. 넓은 화면(desktop)은 의도적으로 두 칸 배치라 같은 높이에 놓인다.
   if(width<600)assert(actual.order.every((v,i,a)=>!i||v>a[i-1]),label+' vertical order');
   assert(!actual.horizontal,'horizontal overflow');
   assert(Math.abs(actual.footer.bottom-actual.badge.bottom)<=2,'footer baseline');
   assert(actual.footer.bottom<=height+1,'footer visible');
   await page.locator('.hqSwap').click();await page.locator('.rosterHQ').waitFor({state:'visible'});
   assert(await page.locator('.rosterBody > button.deploy130.primary').count()===1,'deploy button');
   assert(await page.locator('.rosterActions .rosterFeature').count()===2,'trait and armory');
   await page.waitForFunction(()=>document.querySelectorAll('.rosterTile .hqPortrait.hasPortrait').length===27);
   assert.equal(await page.locator('.rosterTile').count(),27,'all agents');
   await page.waitForFunction(()=>typeof agentArtPack!=='undefined'&&agentArtPack&&Object.keys(agentArtPack.profiles).length===27);
   const art=await page.evaluate(async()=>{const entries=Object.entries(agentArtPack.profiles);const results=await Promise.all([...entries,...Object.entries(agentArtPack.fullbody)].map(async([id,src])=>{const img=new Image();img.src=src;await img.decode();return [id,img.naturalWidth,img.naturalHeight]}));return {profiles:entries.length,fullbody:Object.keys(agentArtPack.fullbody).length,decoded:results.filter(x=>x[1]>0&&x[2]>0).length,originalTiles:[...document.querySelectorAll('.rosterTile img')].filter(img=>Object.values(agentArtPack.profiles).includes(img.src)).length}});
   assert.equal(art.profiles,27);assert.equal(art.fullbody,27);assert.equal(art.decoded,54);
   await page.waitForFunction(()=>[...document.querySelectorAll('.rosterTile img')].filter(img=>Object.values(agentArtPack.profiles).includes(img.src)).length===27);
   assert.equal(await page.locator('.rosterArtEntry').count(),1,'full-body archive entry');
   const roster=await page.evaluate(()=>{const body=document.querySelector('.rosterBody'),dock=document.querySelector('.rosterDock'),footer=document.querySelector('.rosterV5 footer');const grid=document.querySelector('.rosterGrid'),toolbar=document.querySelector('.rosterToolbar'),before=toolbar.getBoundingClientRect().top;const r=body.getBoundingClientRect();grid.scrollTop=grid.scrollHeight;const t=document.querySelector('.rosterTile:last-child').getBoundingClientRect();return {bodyBottom:r.bottom,dockTop:dock.getBoundingClientRect().top,footerBottom:footer.getBoundingClientRect().bottom,lastBottom:t.bottom,scroll:grid.scrollHeight>grid.clientHeight,fixed:toolbar.getBoundingClientRect().top===before}});assert(roster.fixed,'fixed search');assert(roster.bodyBottom<=roster.dockTop+1,'dock does not obscure roster');assert(roster.footerBottom<=height+1,'roster footer visible');assert(roster.lastBottom<=roster.bodyBottom+1,'last agent accessible');
   await page.locator('.rosterRoleFilters button[data-role="defense"]').click();assert(await page.locator('.rosterTile').count()>0);assert(await page.locator('.rosterTile').count()<27);await page.locator('.rosterRoleFilters button[data-role="all"]').click();
   await page.screenshot({path:'hq-visual-results/'+label+'-roster.png',fullPage:false});
   await page.evaluate(()=>{progression.mastery.nightfall=594000;agentRoster('nightfall')});
   await page.locator('.rewards130').click();
   assert.equal(await page.locator('.a17M').count(),8);/* 2026-12-17 숙련 보상이 팝업에서 탭 화면으로 바뀜 */
   await page.locator('.a17M').last().locator('button').click();
   await page.locator('.a17M').last().getByText('장착 중').waitFor({timeout:3500});
   assert(await page.evaluate(()=>{let p=document.querySelector('#panel .m16Scroll');return p.scrollWidth<=p.clientWidth+1}),'mastery tab width');
   await page.screenshot({path:'hq-visual-results/'+label+'-mastery.png'});
   await page.evaluate(()=>agentRoster('nightfall'));
   assert.equal(await page.locator('.tag130').innerText(),'암전의 전설');
   await page.locator('.rosterDock button').filter({hasText:'본부'}).click();
   await page.locator('.hqRedesign').waitFor({state:'visible'});
   assert.deepEqual(errors,[],label+' runtime errors');
   await page.close();
  }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
