// TEST only. Dry run by default; --apply writes after checks.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const path=require('node:path').resolve(__dirname,'../docs/test/index.html');
const source=fs.readFileSync(path,'utf8');
const before='  const homeX=m[index]+(track-m[index])*walk*.91;\n  const homeY=m[index+1]+(rest[index+1]-m[index+1])*walk*.80;';
const after='  // Nightfall keeps the same ground-space foot targets while walking and slashing.\n  const homeX=m[index]+(track-m[index])*walk*(row===0?1:.91);\n  const homeY=m[index+1]+(rest[index+1]-m[index+1])*walk*(row===0?1:.80);';
const beforeCount=source.split(before).length-1, afterCount=source.split(after).length-1;
assert.ok((beforeCount===1&&afterCount===0)||(beforeCount===0&&afterCount===1),'Expected exactly one original or patched foot-target block');
const base=source.includes(before)?source:source.replace(after,before);
const next=base.replace(before,after);
const landmarks=JSON.parse(base.match(/const fieldLandmarks=(\[\[\[.*?\]\]\]);/)[1]);
const clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function build(html,reduced=false){
  const a=html.indexOf('function fieldFootTarget('),b=html.indexOf('function fieldKnee(',a);
  assert.ok(a>=0&&b>a);
  return new Function('fieldLandmarks','motionClamp','motionEase','fieldRigFloor','fieldHeavyRows','fieldHoverRows','visual','reducedCombatMotion','time',html.slice(a,b)+';return fieldFootTarget;')(landmarks,clamp,ease,140,new Set([4,7,11,15,19,25]),new Set([5,13,20]),{reducedUnlock:reduced},{matches:false},0);
}
const old=build(base),patched=build(next),reduced=build(next,true);
let maxBefore=0,count=0;
for(let i=0;i<100;i++)for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]])for(const side of [0,1]){
 const s={walk:1,phase:i/100,face:1,dirX:dx,dirY:dy};
 for(const pose of [1,2]){
  const a=old(s,0,0,side),b=old(s,0,pose,side);
  maxBefore=Math.max(maxBefore,Math.hypot(a.x-b.x,a.y-b.y));
  assert.deepEqual(patched(s,0,0,side),patched(s,0,pose,side));count++;
 }
 for(let row=1;row<27;row++)for(let pose=0;pose<3;pose++)assert.deepEqual(old(s,row,pose,side),patched(s,row,pose,side));
 for(let pose=0;pose<3;pose++){assert.deepEqual(old({...s,walk:0},0,pose,side),patched({...s,walk:0},0,pose,side));assert.deepEqual(patched({...s,walk:0},0,pose,side),reduced(s,0,pose,side));}
}
let scripts=0;
for(const m of next.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
 if(/\bsrc\s*=|type\s*=\s*["'](?:module|application\/json)/i.test(m[1])||!m[2].trim())continue;
 new vm.Script(m[2]);scripts++;
}
assert.ok(scripts>0);
if(process.argv.includes('--apply'))fs.writeFileSync(path,next);
console.log({count,maxBefore,maxAfter:0,scripts,applied:process.argv.includes('--apply')});
