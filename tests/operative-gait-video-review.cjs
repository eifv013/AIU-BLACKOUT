'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),http=require('node:http');
const {chromium}=require('playwright');
const file='docs/test/index.html',original=fs.readFileSync(file,'utf8');
const src=original;
let scripts=0;for(const m of src.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){if(/\bsrc\s*=|\btype\s*=\s*["'](?:application\/json|module)/i.test(m[1]))continue;new vm.Script(m[2],{filename:'inline-'+(++scripts)+'.js'})}
assert(scripts>0);
const marker='bootCloud();requestAnimationFrame(frame);',pos=src.lastIndexOf(marker);assert(pos>=0,'boot marker');
const hook=String.raw`
window.aiuPatchBootOK=true;window.aiuBoot?.finish();menu();
window.__gaitReview=async(group,di)=>{
 await agentAtlas.decode();
 const rows=[...agentSpriteRows.entries()],frames=Array.from({length:90},()=>{const c=document.createElement('canvas');c.width=660;c.height=720;const g=c.getContext('2d');g.fillStyle='#111923';g.fillRect(0,0,660,720);return c});
 const [dx,dy]=[[1,0],[0,1],[-1,0],[0,-1]][di],checks=[];
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 for(let row=group*9;row<group*9+9;row++){
  const [id,r]=rows[row];assert(r===row,'row order');agentIndex=AGENTS.findIndex(a=>a.id===id);assert(agentIndex>=0,id);
  stageIndex=0;p={x:0,y:0};time=0;
  const state=operativePose();
  // Explicit teleport resets residual motion between agents.
  time+=1/60;p.x+=1000;settleOperativeStep();time+=1/60;p.x-=1000;settleOperativeStep();
  for(let j=0;j<60;j++){time+=1/60;p.x+=dx*145/60;p.y+=dy*145/60;settleOperativeStep();}
  let cycles=0,previous=state.phase;
  for(let j=0;j<180;j++){
   time+=1/60;p.x+=dx*145/60;p.y+=dy*145/60;settleOperativeStep();
   if(state.phase<previous)cycles++;previous=state.phase;
   if(j%2!==1)continue;
   const c=document.createElement('canvas');c.width=220;c.height=220;
   const g=c.getContext('2d');g.translate(110,168);g.scale(3,3);g.translate(-p.x,-p.y);
   assert(drawFieldOperative(g),id+' draw');assert(fieldRigCache.poses[0].every(m=>m.verts.every(v=>v.slice(2,4).every(Number.isFinite))),id+' mesh');
   const pix=g.getImageData(0,0,220,220).data;let alpha=0;for(let k=3;k<pix.length;k+=4)if(pix[k]>60)alpha++;
   assert(alpha>120,id+' empty raster');
   const ctx=frames[j>>1].getContext('2d'),x=(row%3)*220,y=Math.floor((row%9)/3)*240;
   ctx.drawImage(c,x,y);ctx.font='14px sans-serif';ctx.fillStyle='#dbeafe';ctx.textAlign='center';ctx.fillText(id,x+110,y+232);
  }
  checks.push({id,cycles,frames:90});
 }
 return {checks,frames:frames.map(c=>c.toDataURL('image/png').split(',')[1])};
};

`;
const html=src.slice(0,pos)+hook+src.slice(pos+marker.length);
const server=http.createServer((req,res)=>{if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html)}else{res.writeHead(404);res.end()}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.route('**/*',route=>{const u=route.request().url();return u.startsWith(url)||u.startsWith('data:')?route.continue():route.abort()});
  await page.goto(url,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof window.__gaitReview==='function');
  const cp=require('node:child_process'),path=require('node:path');
  fs.mkdirSync('gait-review-results',{recursive:true});const report=[];
  for(let group=0;group<3;group++)for(let di=0;di<4;di++){
    const result=await page.evaluate(([g,d])=>window.__gaitReview(g,d),[group,di]);
    assert.equal(result.checks.length,9);assert.equal(result.frames.length,90);
    const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'aiu-gait-'));
    try{
      result.frames.forEach((f,i)=>fs.writeFileSync(path.join(tmp,String(i).padStart(3,'0')+'.png'),Buffer.from(f,'base64')));
      const name='group-'+(group+1)+'-'+['right','down','left','up'][di];
      cp.execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','30','-i',path.join(tmp,'%03d.png'),'-c:v','libx264','-pix_fmt','yuv420p','-crf','19','gait-review-results/'+name+'.mp4']);
      report.push({name,checks:result.checks});console.log(name+': 810 rendered agent frames');
    }finally{fs.rmSync(tmp,{recursive:true,force:true})}
  }
  fs.writeFileSync('gait-review-results/report.json',JSON.stringify(report,null,2));
  console.log('REAL CANVAS VIDEO: 27 agents, 4 directions, 9720 agent frames, 30fps');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
