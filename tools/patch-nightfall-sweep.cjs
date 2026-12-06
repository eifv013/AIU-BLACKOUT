// Prepared TEST-only patch, not yet applied. Run with node tools/patch-nightfall-sweep.cjs --apply.
// Without --apply this only checks anchors and does not change the game.
const fs=require('node:fs');
const path=require('node:path');
const file=path.resolve(__dirname,'../docs/test/index.html');
const edits=[
  [
    "if(!native&&time-s.mainCastAt<.28)return;",
    "if(!native&&time-s.mainCastAt<(a.id==='nightfall'?.42:.28))return;"
  ],
  [
    "function fieldBodyState(s,row,pose){",
    "// Nightfall: shoulder-led sword sweep, visual only.\nfunction fieldNightfallSweep(age){\n  if(age<0||age>=.42)return 0;\n  if(age<.065)return -.62*motionEase(age/.065);\n  if(age<.235)return -.62+1.20*motionEase((age-.065)/.17);\n  return .58*(1-motionEase((age-.235)/.185));\n}\nfunction fieldBodyState(s,row,pose){"
  ],
  [
    "  const hit=motion?motionClamp(1-(time-s.hurtAt)/.17):0;\n  const hipX=",
    "  const slash=motion&&row===0&&pose===2&&s.nativeCast?fieldNightfallSweep(time-s.castAt):0;\n  const hit=motion?motionClamp(1-(time-s.hurtAt)/.17):0;\n  const hipX="
  ],
  [
    "return {m,row,pose,w,wave,hipX,hipY,chest,aim,lean:w*s.dirX*s.face*4.2+recoil*(fieldGunRows.has(row)?-4.0:4.4)-hit*3,\n    twist:w*energy*2.4,head:",
    "return {m,row,pose,w,wave,hipX,hipY,chest,aim,slash,lean:w*s.dirX*s.face*4.2+recoil*(row===0?0:fieldGunRows.has(row)?-4.0:4.4)-hit*3+slash*3.1,\n    twist:w*energy*2.4+slash*4.2,head:"
  ],
  [
    "hemX:motion?s.hemDrag.x*s.face:0,hemY:motion?s.hemDrag.y:0,",
    "hemX:motion?s.hemDrag.x*s.face-(row===0&&pose===2&&s.nativeCast?fieldNightfallSweep(time-s.castAt-.065)*6:0):0,hemY:motion?s.hemDrag.y:0,"
  ],
  [
    "const a=b.aim*grip+carrySwing",
    "const swordGrip=b.row===0&&b.pose===2?motionEase((x-shoulderX+4)/24)*(1-motionEase((y-m[2]+2)/20)):0;\n  const a=b.aim*grip+b.slash*swordGrip+carrySwing"
  ],
  [
    "const duration=a.id==='requiem'?.32:.17,casting=age>=0&&age<.25||a.weapon==='flame'&&p.flameStream;",
    "const duration=a.id==='requiem'?.32:.17,casting=age>=0&&age<(row===0&&s.nativeCast?.42:.25)||a.weapon==='flame'&&p.flameStream;"
  ],
  [
    "  if(casting&&age>=0&&age<.095&&s.nativeCast&&!visual.reducedUnlock&&!reducedCombatMotion.matches){",
    "  if(row===0&&casting&&s.nativeCast&&age>=.075&&age<.30&&!visual.reducedUnlock&&!reducedCombatMotion.matches){\n    const q=[0,0],back=[0,0];\n    fieldUpperPoint(body.m[7],body.m[8],body,q);\n    fieldUpperPoint(body.m[7],body.m[8],{...body,slash:fieldNightfallSweep(Math.max(.065,age-.055))},back);\n    const fade=motionClamp(1-(age-.20)/.10)*motionClamp((age-.075)/.04);\n    c.save();c.globalAlpha*=fade*.72;c.lineCap='round';c.strokeStyle='#a66cff';c.shadowColor='#8545ff';c.shadowBlur=9;c.lineWidth=5;\n    c.beginPath();c.moveTo(back[0]-fieldRigOrigin,back[1]-fieldRigFloor);\n    c.quadraticCurveTo((back[0]+q[0])*.5-fieldRigOrigin+2,(back[1]+q[1])*.5-fieldRigFloor,q[0]-fieldRigOrigin,q[1]-fieldRigFloor);c.stroke();\n    c.shadowBlur=0;c.strokeStyle='#ecd9ff';c.lineWidth=1.6;c.stroke();c.restore();\n  }\n  if(row!==0&&casting&&age>=0&&age<.095&&s.nativeCast&&!visual.reducedUnlock&&!reducedCombatMotion.matches){"
  ]
];
let source=fs.readFileSync(file,'utf8');
for(const [before,after] of edits){
  if(source.split(before).length!==2)throw new Error('Expected exactly one anchor: '+before.slice(0,100));
  source=source.replace(before,after);
}
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const sweep=a=>a<0||a>=.42?0:a<.065?-.62*ease(a/.065):a<.235?-.62+1.20*ease((a-.065)/.17):.58*(1-ease((a-.235)/.185));
for(const [a,v] of [[0,0],[.065,-.62],[.235,.58],[.42,0]])if(Math.abs(sweep(a)-v)>1e-8)throw new Error('Sweep check failed');
if(process.argv.includes('--apply')){fs.writeFileSync(file,source,'utf8');console.log('Applied TEST source patch; browser motion verification still required.');}
else console.log('All 8 anchors and sweep checkpoints passed. No changes made.');
