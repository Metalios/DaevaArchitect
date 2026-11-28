/* AION 2 Global Ranger recommendation policy (Nov 25, 2026).
 * NCSOFT official update: fifth Stigma at Lv45, Bow of Blessing CD 120->90s,
 * Marking Shot Specialty 1 +5% -> +10% Perfect Chance.
 * https://store.steampowered.com/news/app/3393110/view/675138605143818271
 * Sampled real Global Ranger Stigmas on Nov26:
 * https://aion.nerfplz.com/builds/ranger/stigmas/
 * These choices are evidence-weighted starting points, not measured best DPS.
 */
const RangerGlobalPolicy=(()=>{
 'use strict';
 const PVESTIGMAS=["Vaizel's Authority",'Bow of Blessing','Supporting Fire','Griffon Arrow','Explosive Arrow'];
 const VALID_MODES=['party','solo','pvp','pvp-arena','pvp-abyss-solo','pvp-abyss-group'];
 const matchups={ranger:'ranged',sorcerer:'ranged',spiritmaster:'ranged',
   cleric:'healer',chanter:'healer',templar:'melee',gladiator:'melee',assassin:'melee'};
 function recommended(context='party',objective='performance',opponent='all'){
   if(!VALID_MODES.includes(context))context='party';
   if(context==='party')return [...PVESTIGMAS];
   if(context==='solo'){
     if(objective==='survivability')return [...PVESTIGMAS.slice(0,4),"Mother Nature's Breath"];
     return [...PVESTIGMAS];
   }
   if(context==='pvp-abyss-group')return ["Vaizel's Authority",'Bow of Blessing','Supporting Fire','Sealing Arrow','Arrow Storm'];
   const archetype=matchups[opponent]||opponent;
   if(archetype==='healer')return ["Vaizel's Authority",'Bow of Blessing','Supporting Fire','Sealing Arrow','Explosive Arrow'];
   if(context==='pvp-abyss-solo')
     return ["Vaizel's Authority",'Bow of Blessing',"Mother Nature's Breath",'Sealing Arrow','Stealth'];
   if(archetype==='ranged')return ["Vaizel's Authority",'Bow of Blessing',"Mother Nature's Breath",'Sealing Arrow','Stealth'];
   return ["Vaizel's Authority",'Bow of Blessing',"Mother Nature's Breath",'Sealing Arrow','Ensnaring Trap'];
 }
 function stages(equipped,context='party',objective='performance'){
   const selected=[...new Set(equipped.filter(Boolean))];
   const pvp=context.startsWith('pvp'),survival=objective==='survivability';
   // At the fresh-45 30-point budget, unlock each equipped Stigma at Lv1
   // before pushing one high-impact Lv10 perk. Upgrading all five to Lv5
   // first costs 25 points and prevents any Lv10 perk (next ranks cost 2).
   // A legal full-spend five-slot target is 10/5/5/4/1 = 30 points.
   // Later milestones use the actual 1/2/4/8 per-rank cost function.
   const order=(!pvp?
     ["Vaizel's Authority",'Bow of Blessing','Supporting Fire','Griffon Arrow','Explosive Arrow',"Mother Nature's Breath"]:
     ['Bow of Blessing',"Vaizel's Authority",'Sealing Arrow',"Mother Nature's Breath",'Ensnaring Trap',
       'Stealth','Supporting Fire','Explosive Arrow','Arrow Storm'])
     .filter(name=>selected.includes(name));
   const remaining=selected.filter(name=>!order.includes(name));
   const names=[...order,...remaining];
   const starter=names.includes('Bow of Blessing')?'Bow of Blessing':names[0];
   const rows=names.map(name=>[name,1]);
   // A 10-rank purchase costs 15 shards. Starting each of five equipped
   // skills at Lv1 avoids unusable fifth-slot recommendations and reserves
   // the remaining budget for the best affordable first perk.
   if(starter)rows.push([starter,10]);
   for(const name of names)if(name!==starter)rows.push([name,5]);
   const up=(name,rank)=>{if(selected.includes(name))rows.push([name,rank]);};
   if(!pvp){
     up('Bow of Blessing',10);up('Supporting Fire',10);up("Vaizel's Authority",10);
     up('Griffon Arrow',10);up('Explosive Arrow',10);
     up('Griffon Arrow',15);up("Vaizel's Authority",15);
     up('Bow of Blessing',15);up('Supporting Fire',15);
     if(survival){up("Mother Nature's Breath",10);up("Mother Nature's Breath",15);}
     up("Vaizel's Authority",20);up('Explosive Arrow',15);
     up('Supporting Fire',20);up('Griffon Arrow',20);up('Bow of Blessing',20);
     up('Explosive Arrow',20);up("Mother Nature's Breath",20);
   }else{
     up('Bow of Blessing',10);up("Vaizel's Authority",10);
     up('Sealing Arrow',10);up("Mother Nature's Breath",10);
     up('Ensnaring Trap',10);up('Stealth',15);
     up('Bow of Blessing',15);up("Vaizel's Authority",15);
     up('Sealing Arrow',15);up("Mother Nature's Breath",15);
     for(const name of names)up(name,20);
   }
   for(const name of names)for(const rank of [10,15,20])up(name,rank);
   return rows;
 }
 // Comparative Daevanion-node model, grounded in the Global 4-board
 // Ranger routes published by Whelps and the independent class guides.
 // This is NOT an exact server DPS or Combat Power calculation.
 const BOARD_SKILL_WEIGHTS=Object.freeze({
   'Focused Eye':19,"Hunter's Resolve":16,"Hunter's Soul":11,
   Deadshot:15,Snipe:14,'Drill Dart':13,'Gale Arrow':13,
   'Tempest Shot':14,'Burst Arrow':9,'Marking Shot':8,'Snare Shot':7,
   'Concentrated Fire':5,'Vigilant Eye':4,'Rooting Eye':3
 });
 const BOARD_STAT_WEIGHTS=Object.freeze({
   CombatSpeed:7,CoolTimeDecrease:7,AmplifyAllDamage:9,
   AmplifyCriticalDamage:8,AdditionalHitRate:8,
   FixingDamage:.75,Critical:.40,HPMax:.015,
   DecreaseDamage:2.5,DecreaseCriticalDamage:2.3,
   Defense:.018,CriticalResist:.05,MPMax:.002,
   AdditionalHitResistRate:2.0
 });
 const BOARD_SPECIALTY_GATES=Object.freeze({
   Deadshot:[8,12,16,20],Snipe:[8,12,16,20],
   'Gale Arrow':[8,12,16,20],'Drill Dart':[8,12,16,20],
   'Tempest Shot':[8,12,16,20],'Burst Arrow':[8,12,16,20],
   'Marking Shot':[8,12,16,20],'Snare Shot':[8,12,16,20]
 });
 /**
  * Grade ACTUAL purchased nodes, not merely their raw board graphic tier.
  * Percent-based stats use client metadata divisors. Flat HP, attack and
  * crit use separate transparent heuristic scale factors so HP +100 and
  * damage boost +1.5% cannot be compared as raw 100 versus 150.
  * Skill gains saturate at the effective level cap after Mastery/gear.
  * At each objective the same scorer grades seed paths, later purchased
  * connected nodes and final candidates; no speculative class-DPS tie break.
  */
 const BOARD_NODE_INDEX=new WeakMap();
 function scoreBoard(classData,selected,mastery={},gear={},context='party',objective='performance'){
   const chosen=new Set(selected||[]),skills={},stats={};
   // Cache node lookups once per class-data object. Repeated board-candidate
   // scoring otherwise scans all ~376 Ranger tiles for EVERY eligible
   // frontier node, causing multi-second rerenders at larger crystal budgets.
   let index=BOARD_NODE_INDEX.get(classData);
   if(!index){
     index=new Map(classData.boards.flatMap(b=>b.nodes.map(n=>[n[0],n])));
     BOARD_NODE_INDEX.set(classData,index);
   }
   for(const id of chosen){
     const n=index.get(id);
     if(!n||!n[5])continue;
     for(const [key,amount] of n[6]||[]){
       const name=typeof key==='number'?classData.skills[key]?.name:null;
       if(name)skills[name]=(skills[name]||0)+amount;
       else if(typeof key==='string')stats[key]=(stats[key]||0)+amount;
     }
   }
   const pvp=String(context).startsWith('pvp');
   const survival=objective==='survivability'||objective==='control';
   let score=0;
   for(const [name,added] of Object.entries(skills)){
     const before=Math.max(1,(Number(mastery[name])||1)+(Number(gear[name])||0));
     const gained=Math.max(0,Math.min(Number(added)||0,20-before));
     if(!gained)continue;
     let weight=BOARD_SKILL_WEIGHTS[name]||1.5;
     if(pvp){
       if(['Snare Shot','Rooting Eye','Vigilant Eye','Defiance',
         'Suppressing Arrow'].includes(name))weight*=2.2;
       if(['Deadshot','Focused Eye','Snipe'].includes(name))weight*=.9;
     }else if(survival){
       if(['Vigilant Eye','Wind Vigor','Unyielding Resolve'].includes(name))weight*=3;
       if(['Focused Eye',"Hunter's Resolve"].includes(name))weight*=.9;
     }
     score+=gained*weight;
     for(const threshold of BOARD_SPECIALTY_GATES[name]||[]){
       if(before<threshold&&before+gained>=threshold)
         score+=weight*(threshold===16?1.3:threshold===12?1.05:.65);
     }
   }
   for(const [key,amount] of Object.entries(stats)){
     const meta=classData.stats[key],unit=meta?.pct?
       Number(amount)/(meta?.div||100):Number(amount);
     let weight=BOARD_STAT_WEIGHTS[key]||0.003;
     if(pvp){
       if(['HPMax','DecreaseDamage','DecreaseCriticalDamage','Defense',
         'CriticalResist','AdditionalHitResistRate'].includes(key))
         weight*=context==='pvp-abyss-group'?2.0:1.5;
     }else if(survival){
       if(['HPMax','DecreaseDamage','DecreaseCriticalDamage','Defense',
         'CriticalResist'].includes(key))weight*=2.3;
     }
     if(objective==='burst'&&['CombatSpeed','AmplifyAllDamage',
       'AmplifyCriticalDamage','AdditionalHitRate'].includes(key))weight*=1.3;
     if(objective==='sustained'&&['CoolTimeDecrease','CombatSpeed',
       'AdditionalHitRate'].includes(key))weight*=1.25;
     score+=unit*weight;
   }
   return score;
 }
 function guidance(context='party',opponent='all'){
   if(context==='party')return 'Group PvE: maintain Marking Shot Precision, charge Deadshot manually, align Bow of Blessing with Vaizel when it is available, and use Griffon Crimson Flames with frequent attacks. Explosive Arrow is the fifth equipped Stigma.';
   if(context==='solo')return 'Solo Nightmare: retain the Marking Shot -> charged Deadshot burst window and reliable movement, use slow/Root setup only against susceptible targets, and swap Explosive to Mother Nature’s Breath when survival matters more than clear speed.';
   if(context==='pvp-abyss-group')return 'Group Abyss: maintain ranged pressure, save Sealing Arrow for an important interrupt and place Arrow Storm deliberately into grouped enemies. Use offensive buffs during a real focus-fire window.';
   return 'PvP: time Sealing Arrow, Snare and emergency defenses manually; keep at least one escape available. Choose the fifth Stigma for this matchup, not by PvE dummy DPS.';
 }
 return Object.freeze({PVESTIGMAS,VALID_MODES,recommended,stages,guidance,
  scoreBoard,BOARD_SKILL_WEIGHTS,BOARD_STAT_WEIGHTS,
  GLOBAL_STIGMA_SLOTS:5,BOW_OF_BLESSING_CD:90,MARKING_SHOT_SPEC1_PERFECT_CHANCE:10});
})();