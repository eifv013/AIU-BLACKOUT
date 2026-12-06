// Requiem: TEST-only guarded patch; default dry run.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path').resolve(__dirname,'../docs/test/index.html');
let html = fs.readFileSync(path,'utf8');
const edits = [
['"requiem":{"name":"진혼 산탄","family":"rifle","evo":"장송의 포화","desc":"근거리 부채꼴 산탄"}','"requiem":{"name":"진혼 저격","family":"rifle","evo":"장송의 포화","desc":"저격총 인출 후 장거리 직선 관통 사격"}'],
['  const recoil=motion&&pose===2?Math.exp(-Math.max(0,time-s.castAt)*15):0;', '  const shotAge=time-(s.shot?.at??-Infinity);\n  const sniperKick=shotAge>=0&&shotAge<.28?motionEase(Math.min(1,shotAge/.035))*(1-motionEase(motionClamp((shotAge-.035)/.245))):0;\n  const recoil=motion&&pose===2?(row===14?sniperKick:Math.exp(-Math.max(0,time-s.castAt)*15)):0;'],
['  const transition=mix<1 && !reducedCombatMotion.matches&&!visual.reducedUnlock && !(row===14&&pose===2)&&s.fromPose!==undefined;', '  const transition=mix<1 && !reducedCombatMotion.matches&&!visual.reducedUnlock && !(row===14&&pose===2&&casting)&&s.fromPose!==undefined;']
];
for (const [before,after] of edits) {
  if (html.split(after).length===2 && !html.includes(before)) continue;
  assert.equal(html.split(before).length,2,'Unexpected source: '+before.slice(0,100));
  html=html.replace(before,after);
}
let count=0;
for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
  if (/\bsrc\s*=|type\s*=\s*["'](?:module|application\/json)/i.test(m[1]) || !m[2].trim()) continue;
  new vm.Script(m[2],{filename:'test-inline-'+(++count)+'.js'});
}
assert.ok(count>0,'No inline JS found');
const motionEase=x=>x*x*(3-2*x);
const motionClamp=x=>Math.max(0,Math.min(1,x));
const expr=html.match(/const sniperKick=([^;]+);/)[1];
const kick=new Function('shotAge','motionEase','motionClamp','return '+expr);
const k=t=>kick(t,motionEase,motionClamp);
for (const [t,v] of [[-.1,0],[0,0],[.035,1],[.28,0],[.5,0]]) assert.ok(Math.abs(k(t)-v)<1e-9);
assert.ok(k(.1)>k(.2)&&k(.2)>0);
if(process.argv.includes('--apply'))fs.writeFileSync(path,html);
console.log('Requiem: 3 edits, '+count+' inline JS scripts, 6 recoil assertions; '+(process.argv.includes('--apply')?'applied':'dry run'));
