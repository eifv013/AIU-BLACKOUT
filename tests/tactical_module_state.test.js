'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeModuleStatus } = require('../tools/tactical_module_state');
const base = () => ({slots:3,revision:1,owned:['fire','health','magnet'],levels:{fire:1,health:1,magnet:1},equipped:['fire','magnet'],slot_map:{2:'fire',3:'magnet'}});
test('preserves sparse slots and revision',()=>assert.deepEqual(normalizeModuleStatus(base()),{slots:[null,'fire','magnet'],equipped:['fire','magnet'],owned:['fire','health','magnet'],levels:{fire:1,health:1,magnet:1},revision:1}));
test('empty loadout',()=>assert.deepEqual(normalizeModuleStatus({...base(),equipped:[],slot_map:{}}).slots,[null,null,null]));
test('eight slots',()=>assert.deepEqual(normalizeModuleStatus({...base(),slots:8,equipped:['magnet'],slot_map:{8:'magnet'}}).slots,[null,null,null,null,null,null,null,'magnet']));
test('missing explicit mapping rejected',()=>assert.throws(()=>normalizeModuleStatus({...base(),slot_map:undefined})));
test('duplicate equipped module rejected',()=>assert.throws(()=>normalizeModuleStatus({...base(),slot_map:{1:'fire',2:'fire'}})));
test('unowned module rejected',()=>assert.throws(()=>normalizeModuleStatus({...base(),slot_map:{1:'crit'}})));
test('out of range and noncanonical keys rejected',()=>{for(const key of ['0','4','01','1.5'])assert.throws(()=>normalizeModuleStatus({...base(),slot_map:{[key]:'fire'}}));});
test('legacy array mismatch rejected',()=>assert.throws(()=>normalizeModuleStatus({...base(),equipped:['magnet','fire']})));
test('invalid ownership or level rejected',()=>{assert.throws(()=>normalizeModuleStatus({...base(),owned:['fire','fire']}));assert.throws(()=>normalizeModuleStatus({...base(),levels:{fire:11,health:1,magnet:1}}));});
test('invalid revision and slot count rejected',()=>{for(const revision of [-1,1.5,Number.MAX_SAFE_INTEGER+1])assert.throws(()=>normalizeModuleStatus({...base(),revision}));for(const slots of [2,9,3.5])assert.throws(()=>normalizeModuleStatus({...base(),slots}));});
test('does not mutate server response',()=>{const raw=base(),before=JSON.stringify(raw);const result=normalizeModuleStatus(raw);result.slots[1]=null;result.levels.fire=9;assert.equal(JSON.stringify(raw),before);});

test('accepts repository compatibility field',()=>assert.deepEqual(normalizeModuleStatus({...base(),slot_map:undefined,equipped_slots:{2:'fire',3:'magnet'}}).slots,[null,'fire','magnet']));
test('rejects conflicting slot map aliases',()=>assert.throws(()=>normalizeModuleStatus({...base(),equipped_slots:{1:'fire'}})));
