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
const server=http.createServer((req,res)=>{if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html)}else{res.writeHead(404);res.end()}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({headless:true});
 try{
  fs.mkdirSync('hq-visual-results',{recursive:true});
  for(const [label,width,height] of [['phone',390,844],['compact',360,640],['desktop',1100,875]]){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',route=>route.request().url().startsWith(url)||route.request().url().startsWith('data:')?route.continue():route.abort());
   await page.goto(url,{waitUntil:'domcontentloaded'});
   await page.locator('.hqRedesign').waitFor({state:'visible',timeout:20000});
   await page.evaluate(()=>document.fonts.ready);
   const actual=await page.evaluate(()=>{
    const q=s=>document.querySelector(s),style=(s,p)=>getComputedStyle(q(s),p);
    const rect=s=>{const r=q(s).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,right:r.right}};
    return {revision:q('#aiuTestBadge').textContent,profile:style('.hqIdentity').display,headerArt:style('.hqBrand','::before').backgroundImage.includes('data:image/webp'),opArt:style('.hqOperation').backgroundImage.includes('data:image/webp'),opFrame:style('.hqOperation','::after').backgroundImage.includes('data:image/svg+xml'),opTitle:parseFloat(style('.hqOperation>b').fontSize),emblem:q('.hqAgentMark svg')!==null,heroPortrait:q('.hqHeroPortrait')!==null,footer:rect('.hqRedesign footer'),badge:rect('#aiuTestBadge'),root:rect('.hqRedesign'),order:['.hqBrand','.hqIdentity','.hqAgent','.hqWallet','.hqCards','.hqOperation','.hqDock'].map(s=>rect(s).y),tabs:[...q('.hqDock').querySelectorAll('b')].map(x=>x.textContent),horizontal:q('#panel').scrollWidth>q('#panel').clientWidth+1};
   });
   fs.writeFileSync('hq-visual-results/'+label+'.json',JSON.stringify({actual,errors},null,2));
   await page.screenshot({path:'hq-visual-results/'+label+'.png',fullPage:false});
   assert(actual.revision.includes('ART-01'),label+' revision');
   assert.equal(actual.profile,'grid');assert(actual.headerArt&&actual.opArt&&actual.opFrame,'art/frame CSS');
   assert(actual.opTitle>=26);assert(actual.emblem&&!actual.heroPortrait);
   assert.deepEqual(actual.tabs,['전술','요원','본부','연구개발','보급']);
   assert(actual.order.every((v,i,a)=>!i||v>a[i-1]),'vertical order');
   assert(!actual.horizontal,'horizontal overflow');
   assert(Math.abs(actual.footer.bottom-actual.badge.bottom)<=2,'footer baseline');
   assert(actual.footer.bottom<=height+1,'footer visible');
   await page.locator('.hqSwap').click();await page.locator('.rosterHQ').waitFor({state:'visible'});
   assert(await page.locator('.rosterActions button.primary').count()===1,'deploy button');
   assert(await page.locator('.rosterActions .rosterFeature').count()===2,'trait and armory');
   await page.waitForFunction(()=>document.querySelectorAll('.rosterTile .hqPortrait.hasPortrait').length===27);
   assert.equal(await page.locator('.rosterTile').count(),27,'all agents');
   assert.equal(await page.locator('.rosterArtEntry').count(),1,'full-body archive entry');
   const roster=await page.evaluate(()=>{const body=document.querySelector('.rosterBody'),dock=document.querySelector('.rosterDock'),footer=document.querySelector('.rosterV5 footer');const r=body.getBoundingClientRect();body.scrollTop=body.scrollHeight;const t=document.querySelector('.rosterTile:last-child').getBoundingClientRect();return {bodyBottom:r.bottom,dockTop:dock.getBoundingClientRect().top,footerBottom:footer.getBoundingClientRect().bottom,lastBottom:t.bottom,scroll:body.scrollHeight>body.clientHeight}});assert(roster.bodyBottom<=roster.dockTop+1,'dock does not obscure roster');assert(roster.footerBottom<=height+1,'roster footer visible');assert(roster.lastBottom<=roster.bodyBottom+1,'last agent accessible');
   await page.locator('.rosterRoleFilters button[data-role="defense"]').click();assert(await page.locator('.rosterTile').count()>0);assert(await page.locator('.rosterTile').count()<27);await page.locator('.rosterRoleFilters button[data-role="all"]').click();
   await page.screenshot({path:'hq-visual-results/'+label+'-roster.png',fullPage:false});
   await page.locator('.rosterDock button').filter({hasText:'본부'}).click();
   await page.locator('.hqRedesign').waitFor({state:'visible'});
   assert.deepEqual(errors,[],label+' runtime errors');
   await page.close();
  }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
