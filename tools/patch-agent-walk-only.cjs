'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const file=path.resolve(__dirname,'../docs/test/index.html');
const html=fs.readFileSync(file,'utf8');
const start=html.indexOf('function drawFieldOperative(c){'),end=html.indexOf('\n\nconst sourceAtlas=',start);
assert(start>=0&&end>start&&end-start<5000,'renderer boundary changed');
const old=html.slice(start,end);
const replacement="function drawFieldOperative(c){\n  const a=AGENTS[agentIndex],row=agentSpriteRows.get(a.id),W=fieldRigW,H=fieldRigH;\n  if(row===undefined||agentAtlas.naturalWidth!==W*6||agentAtlas.naturalHeight!==H*14)return false;\n  // TEST walk-only: casting still runs in the simulation, not in the body renderer.\n  const state=operativePose();\n  if(state.walkFace===undefined)state.walkFace=1;\n  if(state.walk>.04&&Math.abs(state.dirX)>.12)state.walkFace=state.dirX<0?-1:1;\n  const s={...state,face:state.walkFace,turn:0,gaze:state.dirY*.19};\n  const pose=0,rig=fieldSkin(row),body=fieldBodyState(s,row,pose),air=fieldHoverRows.has(row);\n  drawPrecisionTrace(c,state);\n  fieldShadow(c,p.x,p.y+15,air?12:13,air?4:3.5,air?.56:.82);\n  if(!air){\n    for(let i=0;i<2;i++){\n      const foot=fieldFootTarget(s,row,pose,i);\n      fieldShadow(c,p.x+(foot.x-fieldRigOrigin)*s.face*fieldActorScale,p.y+15+(foot.y-fieldRigFloor)*fieldActorScale,4,1.45,.62-.48*Math.sin(foot.swing*Math.PI)*s.walk);\n    }\n  }\n  c.save();c.translate(p.x,p.y+15);c.scale(s.face*fieldActorScale,fieldActorScale);\n  c.drawImage(fieldRaster(rig,pose,body),-fieldRigOrigin-24,-fieldRigFloor-24);\n  c.restore();return true;\n}";
assert(old===replacement||old.includes('const pose=casting?2:ready?')&&old.includes('drawPrecisionTrace(c,s);'),'renderer precondition failed');
const result=html.slice(0,start)+replacement+html.slice(end);
assert.equal(result.slice(0,start),html.slice(0,start));
assert.equal(result.slice(start+replacement.length),html.slice(end));
let count=0;
for(const match of result.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){
  if(/\bsrc\s*=|\btype\s*=\s*["'](?:application\/json|module)/i.test(match[1]))continue;
  new vm.Script(match[2],{filename:'inline-'+(++count)+'.js'});
}
assert(count>0);
const agents=Array.from({length:27},(_,i)=>({id:String(i)}));
const rows=new Map(agents.map((a,i)=>[a.id,i]));
let draws=0,trace=0,body,scale,footCount=0;
const ctx={AGENTS:agents,agentSpriteRows:rows,fieldRigW:100,fieldRigH:100,agentAtlas:{naturalWidth:600,naturalHeight:1400},fieldHoverRows:new Set([5,13,20]),fieldRigOrigin:85,fieldRigFloor:139,fieldActorScale:1,p:{x:0,y:0},operativePose:()=>ctx.state,fieldSkin:()=>({}),fieldBodyState:(s,r,pose)=>{assert.equal(pose,0);body=s;return {}},drawPrecisionTrace:(c,s)=>{assert.equal(s,ctx.state);trace++},fieldShadow:()=>{},fieldFootTarget:(s,r,pose)=>{assert.equal(pose,0);footCount++;return{x:85,y:139,swing:0}},fieldRaster:(r,pose)=>{assert.equal(pose,0);return{}},canvas:{save(){},translate(){},scale(x){scale=x},drawImage(){draws++},restore(){}}};
vm.createContext(ctx);
vm.runInContext(replacement,ctx);
let cases=0;
for(let row=0;row<27;row++)for(const dir of [-1,0,1])for(const walk of [0,.5,1])for(const cast of [false,true]){
  ctx.agentIndex=row;ctx.state={walk,dirX:dir,dirY:dir===0?1:0,face:-1,walkFace:1,gaze:1,turn:1,castAt:cast?0:-20,nativeCast:cast};
  const expected=walk>.04&&dir===-1?-1:1;
  assert.equal(ctx.drawFieldOperative(ctx.canvas),true);assert.equal(scale,expected);assert.equal(body.face,expected);assert.equal(body.gaze,ctx.state.dirY*.19);assert.equal(body.turn,0);assert.equal(ctx.state.face,-1);cases++;
}
assert.equal(draws,cases);assert.equal(trace,cases);
assert.equal(footCount,24*3*3*2*2);
if(process.argv.includes('--apply'))fs.writeFileSync(file,result);
console.log(JSON.stringify({mode:process.argv.includes('--apply')?'applied':'dry-run',inlineScripts:count,rendererCases:cases,traceCases:trace,footCount}));
