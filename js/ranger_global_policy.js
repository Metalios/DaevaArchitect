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
 function guidance(context='party',opponent='all'){
   if(context==='party')return 'Group PvE: maintain Marking Shot Precision, charge Deadshot manually, align Bow of Blessing with Vaizel when it is available, and use Griffon Crimson Flames with frequent attacks. Explosive Arrow is the fifth equipped Stigma.';
   if(context==='solo')return 'Solo Nightmare: retain the Marking Shot -> charged Deadshot burst window and reliable movement, use slow/Root setup only against susceptible targets, and swap Explosive to Mother Nature’s Breath when survival matters more than clear speed.';
   if(context==='pvp-abyss-group')return 'Group Abyss: maintain ranged pressure, save Sealing Arrow for an important interrupt and place Arrow Storm deliberately into grouped enemies. Use offensive buffs during a real focus-fire window.';
   return 'PvP: time Sealing Arrow, Snare and emergency defenses manually; keep at least one escape available. Choose the fifth Stigma for this matchup, not by PvE dummy DPS.';
 }
 return Object.freeze({PVESTIGMAS,VALID_MODES,recommended,stages,guidance,
  GLOBAL_STIGMA_SLOTS:5,BOW_OF_BLESSING_CD:90,MARKING_SHOT_SPEC1_PERFECT_CHANCE:10});
})();