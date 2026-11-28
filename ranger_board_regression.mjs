// Ranger Global Daevanion scorer: real node IDs, cost classes, skill gains,
// percent units, effective-rank caps and scenario behavior. NOT measured DPS.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const {ranger:data}=JSON.parse(read('classes_data.json'));
const ctx=vm.createContext({console});
vm.runInContext(read('js/ranger_global_policy.js')+'\nglobalThis.policy=RangerGlobalPolicy;',ctx);
const policy=ctx.policy;
const nodes=data.boards.flatMap(board=>board.nodes);
const skill=id=>data.skills[id]?.name;
const findSkill=name=>nodes.find(n=>n[6].some(([key])=>typeof key==='number'&&skill(key)===name));
const findStat=name=>nodes.find(n=>n[6].some(([key])=>key===name));
const score=(ids,mastery={},gear={},context='party',goal='performance')=>
  policy.scoreBoard(data,new Set(ids),mastery,gear,context,goal);
for(const name of ['Focused Eye',"Hunter's Resolve","Hunter's Soul",
  'Deadshot','Snipe','Gale Arrow','Tempest Shot','Drill Dart'])
  assert(findSkill(name),'Missing client-derived Ranger board node: '+name);
for(const name of ['CombatSpeed','AmplifyAllDamage','HPMax','MPMax','Critical'])
  assert(findStat(name),'Missing real Ranger stat tile: '+name);
const focused=findSkill('Focused Eye'),mp=findStat('MPMax');
assert(score([focused[0]])>score([mp[0]])*5,
  'Ranger damage passive must outrank a cheap MP detour');
assert(score([focused[0]],{'Focused Eye':20})===0,
  'Already maxed Focused Eye must not be recommended for another bonus');
assert(score([focused[0]],{'Focused Eye':18},{'Focused Eye':2})===0,
  'Gear + Mastery rank cap must count before board level purchase');
const speed=findStat('CombatSpeed'),damage=findStat('AmplifyAllDamage');
assert(score([damage[0]])>score([mp[0]]),'Damage Boost must outrank MP filler in PvE');
assert(score([speed[0]])<score([focused[0]])*2,
  'Raw percentage magnitude must not overwhelm Ranger skill priorities');
const hp=findStat('HPMax');
assert(score([hp[0]],{}, {},'solo','survivability')>
       score([hp[0]],{}, {},'solo','performance'),
  'Solo survivability board must value HP more than pure DPS mode');
const snare=findSkill('Snare Shot');
assert(score([snare[0]],{}, {},'pvp-abyss-solo','performance')>
       score([snare[0]],{}, {},'party','performance'),
  'PvP Ranger should value manual control more than PvE');
const attack=findSkill('Deadshot');
assert(score([attack[0]],{Deadshot:15},{} ) >
       score([attack[0]],{Deadshot:16},{} ),
  'Board that unlocks Deadshot Lv16 Specialty must score above redundant rank');
assert.match(read('js/app.js'),/RangerGlobalPolicy\.scoreBoard\(boardData,candidate\.selected/);
assert.match(read('js/optimizer/objectives.js'),/RangerGlobalPolicy\.scoreBoard\(classData,selected/);
console.log('PASS real Global Ranger Daevanion nodes: effective rank caps, Focused Eye, major damage stats, PvP/survival objectives, Specialty breakpoints and consistent scorer integration.');
