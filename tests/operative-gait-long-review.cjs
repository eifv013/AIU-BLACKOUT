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
window.__gaitReview=async()=>{
 await agentAtlas.decode();
 const rows=[...agentSpriteRows.entries()],sheets=[],checks=[];
 const direction=[[1,0],[0,1],[-1,0],[0,-1]];
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 for(let group=0;group<3;group++){
  const panels=direction.map(([dx,dy],di)=>{
   const sheet=document.createElement('canvas');sheet.width=128+12*180;sheet.height=9*180+32;const g=sheet.getContext('2d');
   g.fillStyle='#111923';g.fillRect(0,0,sheet.width,sheet.height);g.fillStyle='#dbeafe';g.font='14px sans-serif';g.fillText('TEST renderer 3x, 4s / '+['right','down','left','up'][di]+' / '+(group+1)+'/3',12,20);
   return {sheet,g};
  });
  for(let row=group*9;row<group*9+9;row++){
   const [id,r]=rows[row];assert(r===row,'row order');agentIndex=AGENTS.findIndex(a=>a.id===id);assert(agentIndex>=0,id);
   stageIndex=0;p={x:0,y:0};time=0;
   const state=operativePose();let frames=0,nonempty=0,contacts=0,maxRollSlope=0;
   const evaluateRoll=(phase)=>fieldFootTarget({...state,phase,walk:1,face:1},row,0,0).roll;
   for(const edge of [0,.53,1]){const h=1e-5,a=evaluateRoll((edge-h+1)%1),b=evaluateRoll(edge%1),c=evaluateRoll((edge+h)%1);maxRollSlope=Math.max(maxRollSlope,Math.abs((b-a)/h),Math.abs((c-b)/h));}
   assert(maxRollSlope<.01,id+' ankle roll boundary '+maxRollSlope);
   for(let di=0;di<4;di++){
    const [dx,dy]=direction[di];
    for(let warm=0;warm<60;warm++){time+=1/60;p.x+=dx*145/60;p.y+=dy*145/60;settleOperativeStep();}
    for(let j=0;j<240;j++){
     time+=1/60;p.x+=dx*145/60;p.y+=dy*145/60;settleOperativeStep();
     if(j%20!==19)continue;
     const c=document.createElement('canvas');c.width=180;c.height=180;const ctx=c.getContext('2d');ctx.translate(90,140);ctx.scale(3,3);ctx.translate(-p.x,-p.y);
     assert(drawFieldOperative(ctx),id+' draw');
     const rig=fieldRigCache;
     assert(rig.poses[0].every(m=>m.verts.every(v=>v.slice(2,4).every(Number.isFinite))),id+' mesh');
     const pixels=ctx.getImageData(0,0,180,180).data;let alpha=0;for(let k=3;k<pixels.length;k+=4)if(pixels[k]>60)alpha++;
     assert(alpha>120,id+' empty raster '+alpha);nonempty++;
     const x=128+Math.floor(j/20)*180,y=32+(row%9)*180;panels[di].g.drawImage(c,x,y);
     frames++;
    }
   }
   for(let j=0;j<120;j++){time+=1/60;settleOperativeStep();}
   assert(Number.isFinite(state.walk)&&state.walk<.04,id+' stop residual walk '+state.walk);
   time+=1/60;p.x+=1000;settleOperativeStep();assert(state.walk===0&&[state.hairDrag,state.hemDrag].every(d=>d.x===0&&d.y===0&&d.vx===0&&d.vy===0),id+' teleport drag reset');
   for(const {g} of panels){g.fillStyle='#dbeafe';g.fillText(id,12,32+(row%9)*180+90);}checks.push({id,frames,nonempty,maxRollSlope});
  }
  for(const {sheet} of panels)sheets.push(sheet.toDataURL('image/png').split(',')[1]);
 }
 return {checks,sheets};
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
  const result=await page.evaluate(()=>window.__gaitReview());
  assert.equal(result.checks.length,27);assert.equal(result.checks.reduce((n,r)=>n+r.nonempty,0),1296);
  fs.mkdirSync('gait-review-results',{recursive:true});
  result.sheets.forEach((s,i)=>fs.writeFileSync('gait-review-results/group-'+(Math.floor(i/4)+1)+'-'+['right','down','left','up'][i%4]+'.png',Buffer.from(s,'base64')));
  fs.writeFileSync('gait-review-results/report.json',JSON.stringify(result.checks,null,2));
  console.log('REAL CANVAS: 27 agents, 1296 rendered frames, four-direction, stop and teleport assertions passed');
  // Review only: never mutate the game or LIVE.
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
