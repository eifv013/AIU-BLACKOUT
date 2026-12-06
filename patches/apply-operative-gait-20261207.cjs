// TEST only. Run from repository root: node patches/apply-operative-gait-20261207.cjs
// Strict replacement guards prevent overwriting unrelated changes.
const fs=require('node:fs');
const path='docs/test/index.html';
let c=fs.readFileSync(path,'utf8');
const pairs=[
  [
    "const old=s.phase;s.phase=(old+pace*dt)%1;",
    "const old=s.phase;s.phase=(old+pace*dt)%1;\n    if(s.walkFace===undefined)s.walkFace=1;\n    if(Math.abs(s.dirX)>.18)s.walkFace=s.dirX<0?-1:1;"
  ],
  [
    "const side=s.phase<.5?0:1,foot=fieldFootTarget(s,row,0,side);\n      fieldContact(p.x+(foot.x-fieldRigOrigin)*fieldActorScale*s.face,",
    "const side=s.phase<.5?0:1,walkState={...s,face:s.walkFace||1},foot=fieldFootTarget(walkState,row,0,side);\n      fieldContact(p.x+(foot.x-fieldRigOrigin)*fieldActorScale*walkState.face,"
  ],
  [
    "const amplitude=hover?.13:row===14?.72:1;",
    "const amplitude=hover?.13:row===1?.70:row===14?.72:1;"
  ],
  [
    "const track=rest[1]+(side?1:-1)*Math.min(10,Math.abs(rest[index]-rest[1]));",
    "const track=rest[index];"
  ],
  [
    "  return {x:homeX+walk*amplitude*sweep*distance*s.dirX*s.face,\n    y:homeY-(hover?5.2+(moving?2.5*Math.sin(time*2.65+row*.73):0):0)+walk*amplitude*(sweep*distance*s.dirY*.55-lift),",
    "  let x=homeX+walk*amplitude*sweep*distance*s.dirX*s.face;\n  let y=homeY-(hover?5.2+(moving?2.5*Math.sin(time*2.65+row*.73):0):0)+walk*amplitude*(sweep*distance*s.dirY*.55-lift);\n  // Limit the ankle to the two-bone reach; shadows and skin use the same target.\n  if(!hover&&walk>0){\n    const wave=s.phase*Math.PI*2,hx=m[1]+(side?3.6:-3.6),hy=m[2];\n    const X=hx+walk*(Math.sin(wave)*1.6+s.dirX*s.face*1.1),Y=hy+walk*(.8+1.3*Math.cos(wave*2));\n    const length=Math.hypot(m[index]-hx,m[index+1]-4-hy),dx=x-X,dy=y-4-Y,d=Math.hypot(dx,dy)||1;\n    const reach=motionClamp(d,length*(row===1?.94:.89),length*1.012);\n    x=X+dx*reach/d;y=Y+dy*reach/d+4;\n  }\n  return {x,y,"
  ],
  [
    "  if(state.walk>.04&&Math.abs(state.dirX)>.12)state.walkFace=state.dirX<0?-1:1;\n",
    ""
  ]
];
for(const [a,b] of pairs){if(c.split(a).length!==2)throw Error('Replacement not unique: '+a.slice(0,90));c=c.replace(a,b);}
const start=c.indexOf('function fieldFootTarget('),end=c.indexOf('function fieldBone(',start);
const section=c.slice(start,end),lm=c.match(/const fieldLandmarks=(\[\[\[.*?\]\]\]);/);
if(!lm)throw Error('landmarks not found');const landmarks=JSON.parse(lm[1]);if(landmarks.length!==27)throw Error('unexpected roster');
const test=new Function('fieldLandmarks','fieldHeavyRows','fieldHoverRows','fieldRigFloor','visual','reducedCombatMotion','time','motionClamp','motionEase',section+'\nreturn fieldFootTarget;');
const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x)),heavy=new Set([4,7,11,15,19,25]),hover=new Set([5,13,20]);
const fn=test(landmarks,heavy,hover,140,{reducedUnlock:false},{matches:false},1,clamp,x=>{x=clamp(x);return x*x*(3-2*x)});let total=0;
for(let row=0;row<27;row++)for(let phase=0;phase<1;phase+=.025)for(const [dirX,dirY] of [[1,0],[-1,0],[0,1],[0,-1],[.707,.707]])for(const face of [-1,1])for(const walk of [0,.25,.7,1])for(const side of [0,1]){const s={phase,dirX,dirY,face,walk},t=fn(s,row,0,side);if(![t.x,t.y,t.roll,t.swing].every(Number.isFinite))throw Error('non-finite row '+row);if(!hover.has(row)&&walk>0){const m=landmarks[row][0],i=3+2*side,hx=m[1]+(side?3.6:-3.6),hy=m[2],wave=phase*Math.PI*2,d=Math.hypot(t.x-hx-walk*(Math.sin(wave)*1.6+dirX*face*1.1),t.y-4-hy-walk*(.8+1.3*Math.cos(wave*2))),len=Math.hypot(m[i]-hx,m[i+1]-4-hy);if(d>len*1.012+1e-7||d<len*(row===1?.94:.89)-1e-7)throw Error('reach row '+row)}total++}
fs.writeFileSync(path,c);console.log('Foot target cases passed: '+total+'; TEST file updated locally. Visual verification still required.');
