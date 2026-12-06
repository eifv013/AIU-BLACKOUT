'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),http=require('node:http');
const {chromium}=require('playwright');
const file='docs/test/index.html',original=fs.readFileSync(file,'utf8');
let src=original;
function replace(a,b){assert.equal(src.split(a).length,2,'guard: '+a.slice(0,100));src=src.replace(a,b)}
replace('roll:walk*amplitude*(phase<stance?-.11*Math.sin(phase/stance*Math.PI*2):.28*Math.sin(swing*Math.PI*2)),',
'roll:walk*amplitude*(phase<stance?-.11*Math.sin(motionEase(phase/stance)*Math.PI*2):.28*Math.sin(motionEase(swing)*Math.PI*2)),');
replace('  const speed=teleported?0:dist/dt;\n  s.walk+=',
'  const speed=teleported?0:dist/dt;\n  // Discontinuous position changes must not drag the limbs or loose fabric across the screen.\n  if(teleported){s.walk=0;for(const d of [s.hairDrag,s.hemDrag]){d.x=d.y=d.vx=d.vy=0;}}\n  s.walk+=');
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
  const sheet=document.createElement('canvas');sheet.width=1120;sheet.height=9*105+32;const g=sheet.getContext('2d');
  g.fillStyle='#111923';g.fillRect(0,0,sheet.width,sheet.height);g.fillStyle='#dbeafe';g.font='14px sans-serif';g.fillText('TEST renderer / walking frames / '+(group+1)+'/3',12,20);
  for(let row=group*9;row<group*9+9;row++){
   const [id,r]=rows[row];assert(r===row,'row order');agentIndex=AGENTS.findIndex(a=>a.id===id);assert(agentIndex>=0,id);
   stageIndex=0;p={x:0,y:0};time=0;
   const state=operativePose();let frames=0,nonempty=0,contacts=0,maxRollSlope=0;
   const evaluateRoll=(phase)=>fieldFootTarget({...state,phase,walk:1,face:1},row,0,0).roll;
   for(const edge of [0,.53,1]){const h=1e-5,a=evaluateRoll((edge-h+1)%1),b=evaluateRoll(edge%1),c=evaluateRoll((edge+h)%1);maxRollSlope=Math.max(maxRollSlope,Math.abs((b-a)/h),Math.abs((c-b)/h));}
   assert(maxRollSlope<.01,id+' ankle roll boundary '+maxRollSlope);
   for(let di=0;di<4;di++){
    const [dx,dy]=direction[di];
    for(let j=0;j<36;j++){
     time+=1/60;p.x+=dx*145/60;p.y+=dy*145/60;settleOperativeStep();
     if(j%6!==5)continue;
     const c=document.createElement('canvas');c.width=140;c.height=105;const ctx=c.getContext('2d');ctx.translate(70-p.x,66-p.y);
     assert(drawFieldOperative(ctx),id+' draw');
     const rig=fieldRigCache;
     assert(rig.poses[0].every(m=>m.verts.every(v=>v.slice(2,4).every(Number.isFinite))),id+' mesh');
     const pixels=ctx.getImageData(0,0,140,105).data;let alpha=0;for(let k=3;k<pixels.length;k+=4)if(pixels[k]>60)alpha++;
     assert(alpha>120,id+' empty raster '+alpha);nonempty++;
     if(di<2&&j%12===5){const x=112+(di*3+Math.floor(j/12))*164,y=32+(row%9)*105;g.drawImage(c,x,y); }
     frames++;
    }
   }
   time+=1/60;p.x+=1000;settleOperativeStep();assert(state.walk===0&&[state.hairDrag,state.hemDrag].every(d=>d.x===0&&d.y===0&&d.vx===0&&d.vy===0),id+' teleport drag reset');
   g.fillStyle='#dbeafe';g.fillText(id,12,32+(row%9)*105+50);checks.push({id,frames,nonempty,maxRollSlope});
  }
  sheets.push(sheet.toDataURL('image/png').split(',')[1]);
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
  assert.equal(result.checks.length,27);assert.equal(result.checks.reduce((n,r)=>n+r.nonempty,0),648);
  fs.mkdirSync('gait-review-results',{recursive:true});
  result.sheets.forEach((s,i)=>fs.writeFileSync('gait-review-results/agents-'+(i+1)+'.png',Buffer.from(s,'base64')));
  fs.writeFileSync('gait-review-results/report.json',JSON.stringify(result.checks,null,2));
  console.log('REAL CANVAS: 27 agents, 648 rendered frames, roll-boundary and teleport assertions passed');
  if(process.argv.includes('--apply'))fs.writeFileSync(file,src);
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
