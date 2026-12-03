const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'docs/test/index.html'), 'utf8');
const mixer = html.slice(html.indexOf('const AUDIO_FILES='), html.indexOf('function separateEnemies'));

function setup() {
  const calls = [];
  const listeners = {};
  const duckTargets = [];
  const amp = () => ({ value: 0, cancelScheduledValues() {}, setTargetAtTime(value) { this.value = value; } });
  const node = () => ({ connect(dest) { return dest; }, disconnect() {} });
  const context = vm.createContext({
    location: { hostname: 'example.com', pathname: '/test/' },
    document: { hidden: false, addEventListener(name, fn) { listeners[name] = fn; } },
    window: {}, navigator: { vibrate(pattern) { calls.push(pattern); return true; } },
    performance: { now: () => context.now }, now: 1000, calls,
    visual: { sound: true, vibration: true, sfxVolume: 100, bgmVolume: 50 },
    mode: 'menu', p: null, boss: null, stageIndex: 0, chapterIndex: 0, STAGES: Array(20).fill({}), amp, node, duckTargets
  });
  vm.runInContext(mixer, context);
  const run = code => vm.runInContext(code, context);
  run(`audio={state:'running', currentTime:1,
    createGain:()=>({...node(),gain:amp()}),
    createBufferSource:()=>({...node(),start(){calls.push(this.buffer)},stop(){this.onended()}})};
    sfxBus=audio.createGain();bgmBus=audio.createGain();
    bgmDuck={gain:{cancelScheduledValues(){},setTargetAtTime(value){duckTargets.push(value)}}};`);
  return { run, context, calls, duckTargets };
}

test('all samples and scene tracks ship with an individual CC0 record', () => {
  assert.doesNotMatch(html, /createOscillator/);
  const { run } = setup();
  const files = [...run('Object.values(AUDIO_FILES).flat().map(x=>x+".wav")'),
    ...run('MUSIC_CUES.map(x=>x+".mp3")')].sort();
  const assets = path.join(root, 'docs/test/audio');
  assert.deepEqual(fs.readdirSync(assets).sort(), files);
  const licenses = fs.readFileSync(path.join(root, 'AUDIO_LICENSES.md'), 'utf8');
  for (const file of files) {
    assert.ok(licenses.split('\n').some(line => line.startsWith('| `'+file+'`') && line.includes('| CC0 1.0 |')), file);
    assert.ok(fs.statSync(path.join(assets, file)).size > 44, file);
  }
});

test('combat scene survives overlays and boss outranks raid', () => {
  const { run } = setup();
  assert.equal(run('audioScene()'), 'menu');
  assert.equal(run("mode='play';p={wave:{}};audioScene()"), 'stage-01');
  assert.equal(run("p.wave.active={};mode='level';audioScene()"), 'raid');
  assert.equal(run("boss={hp:1};mode='pause';audioScene()"), 'boss');
  assert.equal(run("boss.hp=0;audioScene()"), 'raid');
  assert.equal(run("mode='end';audioScene()"), 'menu');
});

test('the four chapter briefings and all twenty stages select unique music', () => {
  const { run } = setup();
  const stages = run("p={};mode='play';STAGES.map((_,i)=>(stageIndex=i,audioScene()))");
  const chapters = run("mode='setup';stageIndex=0;[0,1,2,3].map(i=>(chapterIndex=i,audioScene()))");
  assert.equal(new Set([...stages,...chapters]).size, 24);
  assert.equal(chapters[0], 'chapter-1');
  assert.equal(chapters[3], 'chapter-4');
  assert.equal(stages[19], 'stage-20');
});

test('independent volume, variants, debounce, and reserved progression voice', () => {
  const { run, calls, duckTargets } = setup();
  assert.equal(run('syncVolume(); sfxBus.gain.value'), 8);
  assert.equal(run('bgmBus.gain.value'), 50/18.75);
  run(`for(const file of Object.values(AUDIO_FILES).flat())samples.set(file,file);
    sound('shot');sound('shot');audio.currentTime+=.2;sound('shot');
    sound('blade');sound('bolt');sound('hurt');sound('level');sound('upgrade');`);
  assert.deepEqual(calls, ['shot', 'shot2', 'hurt', 'level']);
  assert.deepEqual(duckTargets, [.76, 1, .76, 1, .55, 1]);
  run("for(const voice of voices)voice.stop();visual.sound=false;syncVolume();sound('purchase')");
  assert.equal(run('sfxBus.gain.value'), 0);
  assert.equal(run('bgmBus.gain.value'), 50/18.75);
  assert.equal(run('voices.size'), 0);
});

test('native rejection falls back to the browser and menu haptics do not suppress combat', () => {
  const { run, context, calls } = setup();
  run('window.AIUHaptics={vibrate:()=>false}');
  assert.equal(run('deviceVibrate(10,false,true)'), true);
  assert.equal(run('deviceVibrate([35,20,45])'), true);
  context.now += 50;
  assert.equal(run('deviceVibrate(10,false,true)'), false);
  assert.equal(run('deviceVibrate(80,true)'), true);
  assert.deepEqual(calls.map(value => Array.from(value)), [[10], [35, 20, 45], [80]]);
  assert.equal(run('visual.vibration=false;deviceVibrate(20,true)'), false);
});

test('menu taps use the lighter native tap when the app provides it', () => {
  const { run, context, calls } = setup();
  run('globalThis.taps=[];globalThis.full=[];window.AIUHaptics={tap:ms=>{taps.push(ms);return true},vibrate:j=>{full.push(j);return true}}');
  assert.equal(run('deviceVibrate(8,false,true)'), true);
  assert.deepEqual(Array.from(run('taps')), [8]);
  assert.equal(run('full.length'), 0);
  context.now += 400;
  assert.equal(run('deviceVibrate([35,20,45])'), true);
  assert.equal(run('full.length'), 1);
  assert.equal(run('taps.length'), 1);
  run('window.AIUHaptics={tap:()=>false,vibrate:()=>false}');
  context.now += 400;
  assert.equal(run('deviceVibrate(8,false,true)'), true);
  assert.deepEqual(Array.from(calls[calls.length-1]), [8]);
});
