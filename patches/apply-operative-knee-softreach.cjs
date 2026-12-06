'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const path='docs/test/index.html';
let src=fs.readFileSync(path,'utf8');
function replace(a,b){assert.equal(src.split(a).length,2,'patch guard: '+a);src=src.replace(a,b)}
replace('    const reach=motionClamp(d,length*(row===1?.94:.89),length*1.012);',`    // Soft reach limits prevent an abrupt knee snap at full extension.
    // Slim exposed-leg rigs need a smaller flexion envelope.
    const lower=length*((row===1||row===16)?.95:.92),upper=length*1.006,band=length*.006;
    const softEdge=(v,edge)=>{const t=motionClamp((v-edge+band)/(2*band));return edge+band*t*t;};
    let reach=d;
    if(d<lower+band)reach=softEdge(d,lower);
    else if(d>upper-band)reach=-softEdge(-d,-upper);`);
const a=src.indexOf('function fieldFootTarget('),b=src.indexOf('function fieldBone(',a);
assert(a>=0&&b>a);
const lm=src.match(/const fieldLandmarks=(\[\[\[.*?\]\]\]);/);
assert(lm,'landmarks');const landmarks=JSON.parse(lm[1]);assert.equal(landmarks.length,27);
const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const heavy=new Set([4,7,11,15,19,25]),hover=new Set([5,13,20]);
const {foot,knee}=new Function('fieldLandmarks','fieldHeavyRows','fieldHoverRows','fieldRigFloor','visual','reducedCombatMotion','time','motionClamp','motionEase',src.slice(a,b)+'\nreturn {foot:fieldFootTarget,knee:fieldKnee};')(landmarks,heavy,hover,140,{reducedUnlock:false},{matches:false},1,clamp,ease);
let total=0,maxFlex=0;
for(let row=0;row<27;row++)for(let j=0;j<100;j++)for(const [dirX,dirY] of [[1,0],[-1,0],[0,1],[0,-1],[Math.SQRT1_2,Math.SQRT1_2]])for(const face of [-1,1])for(const walk of [0,.25,.7,1])for(const side of [0,1]){
 const phase=j/100,t=foot({phase,dirX,dirY,face,walk},row,0,side);
 assert([t.x,t.y,t.roll,t.swing].every(Number.isFinite));
 if(walk>0&&!hover.has(row)){
  const m=landmarks[row][0],i=3+side*2,hx=m[1]+(side?3.6:-3.6),hy=m[2],wave=phase*Math.PI*2;
  const X=hx+walk*(Math.sin(wave)*1.6+dirX*face*1.1),Y=hy+walk*(.8+1.3*Math.cos(wave*2));
  const len=Math.hypot(m[i]-hx,m[i+1]-4-hy),d=Math.hypot(t.x-X,t.y-4-Y);
  const lower=(row===1||row===16)?.95:.92;
  assert(d>=len*lower-1e-7&&d<=len*1.006+1e-7,'reach '+row);
  const k=knee(X,Y,t.x,t.y-4,len*.506,1);
  assert(k.every(Number.isFinite));
  assert(Math.abs(Math.hypot(k[0]-X,k[1]-Y)-len*.506)<1e-6,'thigh '+row);
  assert(Math.abs(Math.hypot(t.x-k[0],t.y-4-k[1])-len*.506)<1e-6,'shin '+row);
  const flex=2*Math.acos(clamp(d/(len*1.012)))*180/Math.PI;
  assert(flex<=50,'excess knee flex '+row+' '+flex);maxFlex=Math.max(flex,maxFlex);
 }
 total++;
}
fs.writeFileSync(path,src);
console.log('KNEE REACH: '+total+' cases passed; max ground-rig flex '+maxFlex.toFixed(2)+' degrees; TEST only');
