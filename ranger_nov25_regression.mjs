// NCSOFT Global November 25, 2026: fifth Stigma slot + Ranger skill changes.
// Source: NCSOFT official EN patch and independently sampled Global Ranger builds.
// This verifies legal mechanics and recommendation ownership, not measured DPS.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const load=p=>JSON.parse(read(p));
const stigmas=load('stigmas.json'),specs=load('specialties.json');
const ctx=vm.createContext({console});
vm.runInContext(read('js/ranger_global_policy.js')+
  '\nglobalThis.policy=RangerGlobalPolicy;',ctx);
const p=ctx.policy,known=new Set(Object.keys(stigmas.ranger));
assert.equal(p.GLOBAL_STIGMA_SLOTS,5);
assert.equal(p.BOW_OF_BLESSING_CD,90);
assert.equal(p.MARKING_SHOT_SPEC1_PERFECT_CHANCE,10);
assert.equal(stigmas.ranger['Bow of Blessing'].cooldownSeconds,90);
assert.match(specs.ranger['Marking Shot'].options['1'],/10% Perfect Chance/);
let cases=0;
for(const mode of p.VALID_MODES){
 for(const foe of ['all','ranger','sorcerer','spiritmaster','cleric','chanter','templar','gladiator','assassin']){
  for(const goal of ['performance','survivability']){
   const names=p.recommended(mode,goal,foe);
   assert.equal(names.length,5,mode+' requires five equipped Stigmas');
   assert.equal(new Set(names).size,5,mode+' duplicates a Stigma');
   for(const name of names)assert(known.has(name),mode+' unknown Stigma: '+name);
   const stages=p.stages(names,mode,goal);
   assert(stages.length>=5);
   for(const [name,rank] of stages)
    assert(names.includes(name)&&[1,5,10,15,20].includes(rank),
      mode+' has invalid Stigma milestone '+name+' Lv'+rank);
   let allocated={},spent=0,limit=30;
   for(const name of names)allocated[name]=0;
   for(const [name,target] of stages){
    while(allocated[name]<target){
     const next=allocated[name]+1,cost=next<=5?1:next<=10?2:next<=15?4:8;
     if(spent+cost>limit)break;
     spent+=cost;allocated[name]=next;
    }
   }
   assert.equal(spent,30,mode+' must spend all affordable 30 fresh45 points');
   assert(Math.max(...Object.values(allocated))>=10,
      mode+' must reach a Lv10 Stigma breakpoint at fresh45');
   assert.equal(allocated['Bow of Blessing'],10,
      mode+' should prioritize Bow of Blessing Lv10 before low-value scattered ranks');
   assert(Object.values(allocated).every(n=>n>=1),
      mode+' leaves equipped Stigma untrained at 30 points');
   const spentFromRanks=Object.values(allocated).reduce((total,rank)=>{
     for(let lv=1;lv<=rank;lv++)total+=lv<=5?1:lv<=10?2:lv<=15?4:8;
     return total;
   },0);
   assert.equal(spentFromRanks,spent,
     mode+' actual ranks must match total 1/2/4/8 upgrade expenditure');
   cases++;
  }
 }
}
const party=p.recommended('party');
assert.deepEqual(Array.from(party),[
 "Vaizel's Authority",'Bow of Blessing','Supporting Fire','Griffon Arrow','Explosive Arrow']);
assert(p.recommended('solo','survivability').includes("Mother Nature's Breath"));
assert(!p.recommended('solo','survivability').includes('Explosive Arrow'));
assert(p.recommended('pvp-abyss-group').includes('Arrow Storm'));
assert(p.recommended('pvp-abyss-solo','performance','cleric').includes('Sealing Arrow'));
assert.notDeepEqual(Array.from(p.recommended('pvp-arena','performance','ranger')),
 Array.from(p.recommended('pvp-arena','performance','templar')));
for(const path of ['js/app.js','js/v2.js','js/share.js','js/build_modes.js']){
 const source=read(path);
 assert.match(source,/GLOBAL_STIGMA_SLOTS/,path+' still assumes four Stigmas');
}
const app=read('js/app.js');
assert.match(app,/RangerGlobalPolicy\.recommended\(/);
assert.match(app,/RangerGlobalPolicy\.stages\(/);
assert.match(app,/at>=45\?GLOBAL_STIGMA_SLOTS:raw\.slots/);
assert.match(app,/state\.class==='ranger'\|\|!!a\.manualStigma/);
const ui=read('js/v2.js');
assert.match(ui,/length:GLOBAL_STIGMA_SLOTS/);
assert.match(ui,/STIGMA_SLOT_UNLOCKS\[i\]/);
assert.match(read('js/share.js'),/\[4,GLOBAL_STIGMA_SLOTS\]\.includes/);
console.log('PASS: '+cases+' Ranger context/opponent/objective combinations; 5 equipped; 30-point legal ranks; patch timing, specialties and 4-slot migration.');
