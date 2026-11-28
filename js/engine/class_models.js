'use strict';
/**
 * Global PvE class-synergy evaluator.
 * Mechanics come from dated Global-client guides and the imported in-game
 * node/stigma datasets. Numeric utility coefficients are comparative
 * hypotheses, NOT measured DPS/HPS or authoritative server formulas.
 *
 * Deliberately keep the model inspectable, deterministic and free of remote
 * runtime dependencies; community adoption is prior evidence, not proof.
 */
const ClassCombatModels=(()=>{
 const VERSION='global-2026-10-21-research-2026-10-27';
 const profiles={
  gladiator:{
   offense:['Overhead Slam','Rending Blow','Ruinous Blow','Keen Strike','Leaping Slam','Sword Aura Rampage'],
   defense:['Blood Absorption','Protection Armor','Survival Stance','Survival Willpower','Experienced Counterstrike'],
   support:['Experienced Counterstrike','Murderous Burst','Identify Weakness'],
   milestones:{'Overhead Slam':[12,16,20],'Rending Blow':[16],'Lunge Stance':[20]},
   burstBuffs:['Rage Burst',"Zikel's Blessing"],
   survivalStigmas:['Focused Block','Lifestealing Blade','Wave Armor','Lunge Stance'],
   damageStigmas:['Lunge Stance',"Zikel's Blessing",'Rage Burst','Focused Block'],
   evidence:'https://aion2data.com/guides/gladiator/pve',
   mechanics:'Overhead Slam 16 cooldown removal; Rending Blow 16 MP; Lunge Stance 20 crit-triggered cooldown changes'
  },
  templar:{
   offense:['Judgment','Warding Strike','Vicious Strike','Pummel','Punishment','Shield Smite','Annihilate'],
   defense:['Enhance Health','Warding Shield','Ironclad Defense','Guarding Seal','Block Pain','Survival Willpower'],
   support:['Fury','Insulting Roar','Impact Hit','Warding Strike'],
   milestones:{Judgment:[12,16,20],'Warding Strike':[16],Pummel:[12],Taunt:[5,15]},
   burstBuffs:['Noble Armor','Battlefield Banner'],
   survivalStigmas:['Doom Shield','Shield of Protection','Noble Armor','Taunt'],
   damageStigmas:['Doom Shield','Battlefield Banner','Noble Armor',"Empyrean Lord's Punishment"],
   evidence:'https://aion2data.com/guides/templar/pve',
   mechanics:'Judgment 16 cooldown removal following triggers; Warding Strike 16 party tolerance; Taunt Shrink debuff'
  },
  assassin:{
   offense:['Heart Gore','Quick Slice','Insignia Explosion','Savage Roar','Storm Rampage','Whirlwind Slice'],
   defense:['Revitalization Contract','Determination','Heightened Sixth Sense','Assault Stance'],
   support:['Defense Break','Apply Poison','Exploit Weakness'],
   milestones:{'Heart Gore':[12,16],'Quick Slice':[12,16],'Insignia Explosion':[16],'Illusive Clone':[20]},
   burstBuffs:['Illusive Clone','Swift Contract',"Triniel's Dagger"],
   survivalStigmas:['Evasion Contract','Evasion Stance','Illusive Clone','Swift Contract'],
   damageStigmas:['Illusive Clone','Swift Contract','Savage Fang',"Triniel's Dagger"],
   evidence:'https://aion2data.com/guides/assassin/pve',
   mechanics:'Heart Gore 16 crit resets; Quick Slice 12 Explosion cooldown; Clone and Swift Contract timing; positional back attacks'
  },
  ranger:{
   offense:['Marking Shot','Deadshot','Snipe','Gale Arrow','Drill Dart','Tempest Shot','Burst Arrow'],
   defense:['Vigilant Eye','Wind Vigor','Unyielding Resolve','Revitalization Contract'],
   support:['Focused Eye',"Hunter's Resolve","Hunter's Soul",'Concentrated Fire'],
   milestones:{'Marking Shot':[8,12,16],Deadshot:[16],Snipe:[12,16],'Gale Arrow':[16],"Vaizel's Authority":[20]},
   burstBuffs:["Vaizel's Authority",'Bow of Blessing'],
   survivalStigmas:["Mother Nature's Breath",'Bow of Blessing',"Vaizel's Authority",'Supporting Fire','Sealing Arrow'],
   damageStigmas:["Vaizel's Authority",'Bow of Blessing','Supporting Fire','Griffon Arrow','Explosive Arrow'],
   evidence:'https://aion2data.com/guides/ranger/pve',
   mechanics:'Global Nov 25: five Stigmas, Marking Shot 10% Perfect Chance Specialty, manually charged Deadshot, Snipe cooldowns, Bow 90s cooldown and Vaizel Lv20 crit-based reductions'
  },
  sorcerer:{
   offense:['Hellfire','Firestorm','Blaze','Bittercold Wind',"Winter's Shackles",'Flame Arrow','Frost Burst'],
   defense:['Robe of Earth','Grace of Resistance','Absorb Essence','Robe of Cold','Cold Snap','Revitalization Contract'],
   support:['Robe of Flame','Fire Mark','Grace of Enhancement','Wish of Concentration'],
   milestones:{Hellfire:[8,12,16,20],Firestorm:[12,16,20],
    'Wish of Concentration':[12,16,20],"Winter's Shackles":[8,16],Frost:[8,12]},
   burstBuffs:['Element Enhancement','Delayed Explosion'],
   survivalStigmas:['Steel Barrier','Arctic Armor','Hibernation','Element Enhancement'],
   damageStigmas:['Element Enhancement','Delayed Explosion','Fire Wall','Cold Storm'],
   evidence:'https://aion2.gaming.tools/classes/sorcerer',
   mechanics:'Manually charge Hellfire; stack separately timed Wish, Element and Delayed buffs; keep defensive Stigmas and control reactive.'
  },
  spiritmaster:{
   offense:['Elemental Fusion','Combustion','Summon: Fire Spirit','Summon: Water Spirit','Summon: Earth Spirit','Dimensional Control','Jointstrike: Curse','Cold Shock'],
   defense:['Spirit Protection','Spirit Revitalization','Spirit Communion','Revitalization Contract'],
   support:['Spirit Strike','Mental Focus','Element Unification','Consecutive Countercurrent'],
   milestones:{'Elemental Fusion':[16,20],Combustion:[16,20],'Summon: Fire Spirit':[16],'Summon: Water Spirit':[16],'Summon: Earth Spirit':[16],'Summon: Wind Spirit':[16]},
   burstBuffs:['Summon: Ancient Spirit',"Enhance: Spirit's Benediction",'Jointstrike: Corrode'],
   survivalStigmas:['Summon: Ancient Spirit',"Enhance: Spirit's Benediction",'Siphon','Jointstrike: Corrode'],
   damageStigmas:['Summon: Ancient Spirit',"Enhance: Spirit's Benediction",'Jointstrike: Corrode','Flame Blessing'],
   evidence:'https://aion2data.com/guides/spiritmaster/pve-spirit-cycle',
   mechanics:'Four Elements stacks from spirit cycling; Fusion payoff; three-versus-four summon strategy uncertain'
  },
  cleric:{
   offense:['Condemnation','Judgment Thunder','Chain of Torment','Debilitating Mark','Bolt',"Earth's Retribution"],
   defense:['Healing Light','Radiant Recovery','Light of Regeneration','Healing Enhancement',"Earth's Grace",'Radiant Benediction'],
   support:['Divine Aura','Prayer of Concentration','Healing Enhancement','Light of Regeneration'],
   milestones:{Condemnation:[12,16,20],'Judgment Thunder':[16],'Chain of Torment':[12],"Earth's Retribution":[12]},
   burstBuffs:['Earth Punishment','Prayer of Amplification','Noble Aura'],
   survivalStigmas:['Light of Protection','Summon Resurrection','Noble Aura','Earth Punishment'],
   damageStigmas:['Earth Punishment','Prayer of Amplification','Noble Aura','Light of Protection'],
   evidence:'https://aion2data.com/guides/cleric/pve-condemnation',
   mechanics:'Condemnation 12 crit cooldown reset; Judgment Thunder 16 repeat hit; manual effective healing'
  },
  chanter:{
   offense:['Dark Crush','Spinning Strike','Onslaught','Impactful Crush','Incandescent Blow','Gust Rampage'],
   defense:['Recuperation','Blessing of Life','Protection Circle','Crossguard','Survival Willpower'],
   support:['Inspiring Spell',"Earth's Promise",'Attack Preparation','Recuperation'],
   milestones:{'Dark Crush':[8,16,20],'Spinning Strike':[16],'Onslaught':[16]},
   burstBuffs:['Undefeated Mantra','Power of the Storm',"Marchutan's Wrath"],
   survivalStigmas:['Undefeated Mantra','Sprint Mantra','Healing Touch','Focused Defense'],
   damageStigmas:['Undefeated Mantra','Power of the Storm',"Marchutan's Wrath",'Sprint Mantra'],
   evidence:'https://aion2data.com/guides/chanter/pve',
   mechanics:'Dark Crush trigger gating and 16 cooldown removal; mantras support party; Recuperation heal timing'
  }
 };
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,Number(n)||0));
 const average=(xs)=>xs.length?xs.reduce((s,n)=>s+n,0)/xs.length:0;
 const uniq=(a)=>[...new Set(a)];
 function profile(cls){return profiles[cls]||null}
 // These are mechanically distinct goals, not interchangeable flavor labels.
 // At level 45, Solo PvE assumes Nightmare boss progression and Ascension
 // Trials. Boss crowd-control immunity varies: no default relies on CC landing.
 // Full damage is a deliberate high-risk choice, not the balanced default.
 const sorcererPveGoals={
   party:{
     performance:{
       core:['Hellfire','Firestorm','Wish of Concentration','Blaze',"Winter's Shackles",'Bittercold Wind','Flame Arrow'],
       support:['Robe of Flame','Fire Mark','Grace of Enhancement','Robe of Earth','Absorb Essence'],
       stigmas:['Element Enhancement','Delayed Explosion','Fire Wall','Steel Barrier'],
       priority:['Element Enhancement','Delayed Explosion','Steel Barrier','Fire Wall'],
       why:'Group endgame performance: strong Hellfire windows and reliable boss damage, with Steel Barrier as a defensive safety slot. Swap Steel Barrier for Cold Storm if the group keeps the boss stationary and requires maximum damage.'
     },
     sustained:{
       core:['Firestorm','Bittercold Wind','Blaze','Flame Arrow','Wish of Concentration','Hellfire',"Winter's Shackles"],
       support:['Robe of Flame','Fire Mark','Grace of Enhancement','Absorb Essence'],
       stigmas:['Element Enhancement','Delayed Explosion','Fire Wall','Cold Storm'],
       priority:['Element Enhancement','Fire Wall','Delayed Explosion','Cold Storm'],
       why:'Group sustained DPS: all four offensive Stigmas, repeatable fire throughput, damage-over-time uptime and cooldown efficiency. Trades away Steel Barrier and is most effective when the group holds the boss in ground effects.'
     },
     burst:{
       core:['Hellfire','Wish of Concentration',"Winter's Shackles",'Firestorm','Blaze','Bittercold Wind','Fire Mark'],
       support:['Robe of Flame','Grace of Enhancement','Fire Mark','Absorb Essence'],
       stigmas:['Element Enhancement','Delayed Explosion','Divine Burst','Fire Wall'],
       priority:['Element Enhancement','Delayed Explosion','Divine Burst','Fire Wall'],
       why:'Group burst DPS: a short Hellfire buff window with manual Delayed Explosion and a manual 50-Stagger Divine Burst hit. Not a claim that Divine Burst beats Cold Storm over long fights.'
     },
     survivability:{
       core:['Robe of Earth','Grace of Resistance','Absorb Essence','Cold Snap','Hellfire','Firestorm','Wish of Concentration'],
       support:['Revitalization Contract','Robe of Cold','Grace of Enhancement','Flame Arrow'],
       stigmas:['Element Enhancement','Steel Barrier','Arctic Armor','Hibernation'],
       priority:['Steel Barrier','Hibernation','Arctic Armor','Element Enhancement'],
       why:'Group survivability: explicit shield, mitigation and immunity tools with enough Hellfire damage to continue contributing. These emergency Stigmas must remain manual.'
     }
   },
   solo:{
     performance:{
       core:['Firestorm','Blaze','Hellfire','Wish of Concentration','Robe of Earth','Absorb Essence',"Winter's Shackles"],
       support:['Grace of Enhancement','Robe of Flame','Fire Mark','Cold Snap','Grace of Resistance'],
       stigmas:['Element Enhancement','Delayed Explosion','Steel Barrier','Fire Wall'],
       priority:['Element Enhancement','Steel Barrier','Delayed Explosion','Fire Wall'],
       why:'Level-45 Solo PvE means Nightmare boss progression and Ascension Trials, not quest leveling. Keep a manual Steel Barrier against boss damage, retain Hellfire and the Delayed Explosion window, and use Fire Wall only when the target stays in it. Prioritize survivable kills over static dummy DPS.'
     },
     sustained:{
       core:['Firestorm','Blaze','Flame Arrow','Bittercold Wind','Wish of Concentration','Hellfire','Robe of Flame'],
       support:['Fire Mark','Grace of Enhancement','Absorb Essence','Robe of Earth'],
       stigmas:['Element Enhancement','Delayed Explosion','Fire Wall','Cold Storm'],
       priority:['Element Enhancement','Fire Wall','Delayed Explosion','Cold Storm'],
       why:'Solo endgame sustained damage: deliberately sacrifice the Steel Barrier slot for all four offensive Stigmas. This is a riskier Nightmare speed-clear option, not the recommended safety setup for undergeared progression.'
     },
     burst:{
       core:['Hellfire','Firestorm','Blaze','Wish of Concentration',"Winter's Shackles",'Robe of Flame','Fire Mark'],
       support:['Robe of Earth','Absorb Essence','Grace of Enhancement','Cold Snap'],
       stigmas:['Element Enhancement','Delayed Explosion','Divine Burst','Steel Barrier'],
       priority:['Element Enhancement','Delayed Explosion','Steel Barrier','Divine Burst'],
       why:'Solo Nightmare burst: keep Steel Barrier while prioritizing a fully charged Hellfire during a short safe boss vulnerability window. Divine Burst is a manually timed 50-Stagger hit, not an automatic boss CC guarantee; avoid relying on stationary ground spells.'
     },
     survivability:{
       core:['Robe of Earth','Absorb Essence','Grace of Resistance','Cold Snap','Hellfire','Wish of Concentration','Firestorm'],
       support:['Revitalization Contract','Robe of Cold','Grace of Enhancement','Flame Arrow'],
       stigmas:['Element Enhancement','Steel Barrier','Arctic Armor','Hibernation'],
       priority:['Steel Barrier','Hibernation','Arctic Armor','Element Enhancement'],
       why:'Solo Nightmare progression survival: prioritize damage tolerance, a manual shield and invulnerability/escape while retaining enough fire damage to finish boss phases. No unsupported assumption that Nightmare bosses can be polymorphed or rooted.'
     }
   }
 };
 function sorcererGoal(context,objective){
   return sorcererPveGoals[context]?.[objective]||null;
 }
 function advice(cls,context,objective,base){
   const p=profile(cls);
   if(!base||context==='pvp'||!objective)return base;
   const sorc=cls==='sorcerer'?sorcererGoal(context,objective):null;
   if(sorc){
     return {...base,buildObjective:objective,
       core:[...sorc.core],support:[...sorc.support],
       stigmas:[...sorc.stigmas],stigmaPriority:[...(sorc.priority||sorc.stigmas)],
       stigmaMilestones:undefined,why:sorc.why};
   }
   if(objective==='performance')return base;
   const role=RoleBuildGoals.info(cls,objective);
   if(role){
     // A role selection must modify legal Mastery and Stigma recommendations.
     const priority=uniq([...role.focus,...role.utility,...(p?.offense||base.core||[])]);
     const support=uniq([...role.utility,...(p?.defense||[]),...(p?.support||base.support||[])]).slice(0,8);
     const stigmas=uniq(role.stigma).slice(0,4);
     return {...base,buildObjective:objective,core:priority.slice(0,10),
       support,stigmas,stigmaPriority:[...stigmas],
       stigmaMilestones:undefined,
       why:`${base.why} ${RoleBuildGoals.available(cls,context).find(x=>x.id===objective)?.label||objective}: ${role.description}. ${role.manual} Comparative score is not measured HPS, DPS or threat.`};
   }
   if(!p)return base;
   const survival=objective==='survivability';
   const core=survival?uniq([...p.defense.slice(0,3),...p.offense.slice(0,4)]):
     objective==='burst'?uniq([...p.offense.slice(0,3),...p.offense.slice(3,6)]):
       uniq([...p.offense.slice(0,6)]);
   const support=survival?uniq([...p.defense,...p.support]).slice(0,6):
     uniq([...p.support,...p.defense.slice(0,2)]).slice(0,6);
   const stigmas=survival?p.survivalStigmas:p.damageStigmas;
   return {...base,buildObjective:objective,core,support,stigmas:[...stigmas],
     stigmaPriority:survival?[...stigmas]:[...stigmas],
     stigmaMilestones:undefined,
     why:`${base.why} Research-informed ${objective} objective: ${p.mechanics}. The solver uses comparative mechanics and does not establish measured optimum.`};
 }
 function evaluate({classId,context,objective,build,selectedSpecs={}}){
   // PvP is evaluated against opponent archetypes, not PvE damage goals.
   if(typeof PvpCombatModels!=='undefined'&&PvpCombatModels.isPvp(context))
     return PvpCombatModels.evaluate({classId,context,build,selectedSpecs});
   const p=profile(classId);if(!p)throw Error('Unsupported class combat model: '+classId);
   const ranks=build.mastery||{},board=build.boardSkills||{},gear=build.gearSkills||{},
     stamina=build.boardStats||{},equipStats=build.gearStats||{};
   const rank=name=>clamp((ranks[name]||1)+(board[name]||0)+(gear[name]||0),1,40);
   const stigma=name=>(build.equippedStigmas||[]).includes(name)?clamp(build.stigma?.[name],0,20):0;
   const hasOption=(name,id)=>{
     const entry=typeof SPECS==='undefined'?null:SPECS[classId]?.[name];
     const level=rank(name);
     if(!entry||level<(id<=3?8:id===4?12:16))return false;
     const breakpoint=level>=20?'20':level>=16?'16':level>=12?'12':'8';
     const chosen=Array.isArray(selectedSpecs[name])
       ?selectedSpecs[name]:(entry.picks?.[breakpoint]||[]);
     const slots=level>=20?3:level>=12?2:1;
     return chosen.slice(0,slots).includes(id);
   };
   const effect=name=>rank(name)-1;
   const gate=(name,level)=>rank(name)>=level?1:0;
   const stat=(name)=>Math.max(0,(Number(stamina[name])||0)+(Number(equipStats[name])||0));
   const crit=clamp(stat('Critical')/10000,0,.50); // only known added crit; no invented baseline
   const speed=clamp(stat('CombatSpeed')/10000,0,.70);
   const haste=clamp(stat('CoolTimeDecrease')/10000,0,.60);
   const boost=clamp(stat('AmplifyAllDamage')/10000,0,2);
   const defense=clamp(stat('DecreaseDamage')/10000,0,.70);
   // Exact Global action frames and animation cancels have not been measured.
   // Compute a normalized execution-time sensitivity from selected, unlocked
   // Skill Speed options and recorded Combat Speed. This is NOT a cast timer.
   // An unknown recovery fraction is intentionally left non-speed-scalable.
   const skillSpeed=name=>{
     const entry=typeof SPECS==='undefined'?null:SPECS[classId]?.[name];
     if(!entry)return 0;
     const level=rank(name);
     const breakpoint=level>=20?'20':level>=16?'16':level>=12?'12':level>=8?'8':null;
     const picked=Array.isArray(selectedSpecs[name])
       ?selectedSpecs[name]:(breakpoint?entry.picks?.[breakpoint]||[]:[]);
     const slots=level>=20?3:level>=12?2:level>=8?1:0;
     return clamp(picked.slice(0,slots).reduce((sum,id)=>{
       if(!hasOption(name,id))return sum;
       const text=String(entry.options?.[id]||'');
       const match=text.match(/\+(\d+(?:\.\d+)?)% Skill Speed/i);
       return sum+(match?Number(match[1])/100:0);
     },0),0,.75);
   };
   const speedSamples=p.offense.map((name,i)=>{
     const weight=Math.max(.4,1.15-i*.065);
     const skill=skillSpeed(name);
     // 75/25 execution/recovery split is an uncalibrated sensitivity
     // scenario, not an assertion about AION 2's actual animation rules.
     const normalizedTime=.75/(1+speed+skill)+.25;
     return {name,weight,skill,normalizedTime};
   });
   const allWeight=speedSamples.reduce((sum,x)=>sum+x.weight,0)||1;
   const normalizedActionTime=speedSamples.reduce(
     (sum,x)=>sum+x.weight*x.normalizedTime,0)/allWeight;
   const castThroughput=1/normalizedActionTime;
   const supportRanks=average(p.support.map(name=>1+.028*effect(name)));
   const active=average(p.offense.map((name,i)=> (1+.035*effect(name))*(1.15-i*.065)));
   const survivalRanks=average(p.defense.map(name=>1+.04*effect(name)));
   // Short encounters still benefit from completing casts before the window
   // closes; cooldown reductions may permit a second use but are weaker in
   // short windows. Both are comparative hypotheses, not measured DPS.
   // Global-client base cooldowns permit an exact ceiling on readiness windows
   // for a given time horizon. Actual casts remain unknowable without measured
   // animation locks, movement, priority, target range and reset probabilities.
   // A zero-cooldown filler gains no fictitious cooldown benefit from haste.
   const globalCooldowns=typeof GlobalActionData!=='undefined'?GlobalActionData:null;
   const opportunity=(seconds)=>{
     if(!globalCooldowns)return {ratio:1,observed:0};
     let sum=0,total=0,observed=0;
     for(const {name,weight} of speedSamples){
       const cd=globalCooldowns.lookup(classId,name);
       if(cd===null)continue;
       observed++;
       // Set ranks from actual gear + Daevanion + purchased Mastery.
       const entry=typeof SPECS!=='undefined'?SPECS[classId]?.[name]:null;
       const level=rank(name);
       const tier=level>=20?'20':level>=16?'16':level>=12?'12':
         level>=8?'8':null;
       const picked=Array.isArray(selectedSpecs[name])
         ?selectedSpecs[name]:(tier?entry?.picks?.[tier]||[]:[]);
       const base=globalCooldowns.cooldownWithSpecialties(classId,name,
         level,{[name]:picked},typeof SPECS!=='undefined'?SPECS:{});
       // Comparing two copies of the reduced cooldown previously erased
       // much of the modeled value of a cooldown-reduction Specialty.
       const unmodified=globalCooldowns.readyWindows(cd,seconds,0);
       const reduced=globalCooldowns.readyWindows(base,seconds,haste);
       const relative=unmodified===null||unmodified===0?1:reduced/unmodified;
       sum+=weight*relative;total+=weight;
     }
     return {ratio:total?sum/total:1,observed};
   };
   const sustainedOpportunity=opportunity(180),burstOpportunity=opportunity(30);
   let sustained=active*(1+boost)*(1+.65*crit)*Math.pow(castThroughput,.70)*Math.pow(sustainedOpportunity.ratio,.45),
       burst=active*(1+boost)*(1+.75*crit)*Math.pow(castThroughput,.85)*Math.pow(burstOpportunity.ratio,.20),
       survival=(1+.15*survivalRanks)*(1+defense)*(1+Math.min(1,stat('HPMax')/6000))*
         (1+Math.min(.4,stat('Defense')/12000)),
       party=0,uptime=1;
   let mechanics=[];
   const add=(condition,multiplier,kind,note)=>{
     if(!condition)return;
     if(kind==='burst')burst*=multiplier;
     else if(kind==='survival')survival*=multiplier;
     else if(kind==='party')party+=multiplier-1;
     else if(kind==='uptime')uptime*=multiplier;
     else {sustained*=multiplier;burst*=1+(multiplier-1)*.45}
     mechanics.push(note);
   };
   switch(classId){
    case 'gladiator':
     add(gate('Overhead Slam',16)&&hasOption('Overhead Slam',5),1.72,'sustained','Overhead Slam cooldown removal');
     add(gate('Rending Blow',16)&&hasOption('Rending Blow',5),1.13,'uptime','Rending Blow critical MP return');
     add(stigma('Lunge Stance')>=20,1.28,'sustained','Lunge Stance cooldown proc hypothesis');
     add(stigma("Zikel's Blessing")>=10,1.13,'burst','Zikel PvE buff');
     add(stigma('Focused Block')>=5,1.22,'survival','Focused Block consecutive use');
     add(gate('Overhead Slam',12)&&hasOption('Overhead Slam',4),1.08,'sustained','Overhead Slam guaranteed critical Specialty');
     break;
    case 'templar':
     add(gate('Judgment',16)&&hasOption('Judgment',5),1.78,'sustained','Judgment triggered cooldown removal');
     add(gate('Warding Strike',16)&&hasOption('Warding Strike',5),1.18,'survival','Warding Strike tolerance window');
     add(gate('Warding Strike',16)&&hasOption('Warding Strike',5)&&context==='party',1.2,'party','Warding Strike group mitigation');
     add(stigma('Taunt')>=5&&context==='party',1.13,'party','Taunt Shrink resistance reduction');
     add(stigma('Shield of Protection')>=5,1.25,'survival','Shield of Protection block window');
     add(stigma('Doom Shield')>=5,1.10,'sustained','Doom Shield Judgment trigger');
     add(gate('Pummel',12)&&hasOption('Pummel',4),1.06,'sustained','Pummel Punishment cooldown synergy');
     break;
    case 'assassin':
     add(gate('Quick Slice',12)&&hasOption('Quick Slice',4),1.16,'sustained','Quick Slice Insignia cooldown loop');
     add(gate('Insignia Explosion',16)&&hasOption('Insignia Explosion',5),1.22,'sustained','Insignia Explosion cooldown Specialty');
     add(gate('Heart Gore',16)&&hasOption('Heart Gore',5),1.24,'sustained','Heart Gore critical reset');
     add(stigma('Illusive Clone')>=5,1.25,'burst','Illusive Clone damage window');
     add(stigma('Illusive Clone')>=20,1.18,'burst','Illusive Clone capstone');
     add(stigma('Swift Contract')>=5,1.12,'burst','Swift Contract burst synchronization');
     add(stigma('Evasion Contract')>=5||stigma('Evasion Stance')>=5,1.20,'survival','Assassin defensive Evasion Stigma');
     break;
    case 'ranger':
     add(gate('Deadshot',8)&&hasOption('Deadshot',2),1.13,'burst','Deadshot skill-speed and manual full charge');
     add(gate('Deadshot',12)&&hasOption('Deadshot',4),1.08,'burst','Deadshot multi-hit Specialty');
     add(gate('Snipe',12)&&hasOption('Snipe',4),1.19,'sustained','Snipe Deadshot cooldown interaction');
     add(gate('Gale Arrow',16)&&hasOption('Gale Arrow',5),1.16,'sustained','Gale Arrow buff uptime');
     add(stigma("Vaizel's Authority")>=20,1.31,'sustained','Vaizel critical-hit cooldown return');
     add(stigma('Bow of Blessing')>=15,1.12,'burst','Bow of Blessing critical damage');
     add(stigma("Mother Nature's Breath")>=5,1.16,'survival','Ranger self recovery');
     break;
    case 'sorcerer':
     // Comparative utility complements the dedicated PvE damage simulator;
     // do not treat these rank/defense sensitivities as server-measured DPS.
     add(gate('Firestorm',12)&&hasOption('Firestorm',4),1.10,'sustained','Firestorm fireball Hellfire cooldown reduction');
     add(gate('Hellfire',16)&&hasOption('Hellfire',5),1.13,'burst','Hellfire base cooldown reduction');
     add(gate('Wish of Concentration',16)&&hasOption('Wish of Concentration',5),1.14,'sustained','Wish cooldown reset after expenditure');
     add(gate("Winter's Shackles",8)&&hasOption("Winter's Shackles",3),1.12,'burst','Winter damage amplification window');
     add(stigma('Element Enhancement')>0,1.17,'sustained','Element Enhancement fire/water attack window');
     add(stigma('Element Enhancement')>=10,1.09,'sustained','Element Enhancement Robe of Flame synergy');
     add(stigma('Delayed Explosion')>0,1.13,'burst','Delayed Explosion four-second damage window');
     add(stigma('Fire Wall')>0,1.09,'sustained','Ground fire damage, uptime unmeasured');
     add(stigma('Cold Storm')>0,1.08,'sustained','Ground water damage, uptime unmeasured');
     add(stigma('Steel Barrier')>0,1.25,'survival','Steel Barrier HP shield and tolerance');
     add(stigma('Arctic Armor')>0,1.28,'survival','Arctic Armor mitigation and MP displacement');
     add(stigma('Hibernation')>0,1.26,'survival','Manual Hibernation immunity');
     add(stigma('Hibernation')>=10,1.07,'survival','Hibernation regeneration perk');
     add(stigma('Soul Freeze')>0,1.06,'survival','Manual Seal can create escape windows');
     break;
    case 'spiritmaster':{
     const spirits=['Summon: Fire Spirit','Summon: Water Spirit','Summon: Earth Spirit','Summon: Wind Spirit']
       .filter(name=>rank(name)>=8).length;
     add(gate('Elemental Fusion',20),1.08,'sustained','Fusion third Specialty slot');
     add(hasOption('Elemental Fusion',5),1.17,'sustained','Fusion refund on Four Elements');
     add(gate('Combustion',20)&&hasOption('Combustion',5),1.15,'sustained','Combustion rank 20');
     add(spirits>=3,1.18,'sustained','Spirit cycling elemental generation');
     add(spirits>=4,1.06,'uptime','Four-spirit variant; evidence contested');
     add(stigma('Summon: Ancient Spirit')>=15,1.20,'burst','Ancient Spirit burst');
     add(stigma('Summon: Ancient Spirit')>=20,1.13,'sustained','Ancient Spirit level 20 bonus');
     add(stigma("Enhance: Spirit's Benediction")>=15,1.13,'sustained','Spirit Benediction');
     add(stigma('Siphon')>=5,1.18,'survival','Siphon sustain');
     break;
    }
    case 'cleric':
     add(gate('Condemnation',12)&&hasOption('Condemnation',4),1.65,'sustained','Condemnation critical reset');
     add(gate('Judgment Thunder',16)&&hasOption('Judgment Thunder',5),1.20,'burst','Judgment Thunder guaranteed critical hit');
     add(gate('Chain of Torment',12)&&hasOption('Chain of Torment',4)&&context==='party',1.13,'party','Chain of Torment party debuff');
     add(gate("Earth's Retribution",12)&&hasOption("Earth's Retribution",4),1.12,'sustained','Discharge reduces Bolt cooldown');
     add(stigma('Earth Punishment')>=5,1.18,'sustained','Earth Punishment synergy');
     add(stigma('Light of Protection')>=5,1.22,'survival','Light of Protection shield');
     add(stigma('Summon Resurrection')>=5,1.10,'survival','Resurrection safety utility');
     add(gate('Light of Regeneration',16),1.16,'survival','Healing over time damage tolerance');
     break;
    case 'chanter':{
     const trigger=(gate('Spinning Strike',8)?1:0)+(gate('Impactful Crush',8)?1:0)+(stigma("Marchutan's Wrath")>0?1:0);
     add(gate('Dark Crush',16)&&hasOption('Dark Crush',5)&&trigger>0,1.75,'sustained','Triggered Dark Crush cooldown removal');
     add(gate('Onslaught',12)&&hasOption('Onslaught',4),1.13,'uptime','Onslaught spinning cooldown support');
     add(stigma('Undefeated Mantra')>=5,1.23,'party','Undefeated Mantra group buff');
     add(stigma('Power of the Storm')>=5,1.12,'sustained','Power of the Storm attack window');
     add(stigma('Sprint Mantra')>=5,1.09,'uptime','Sprint Mantra movement uptime');
     add(gate('Recuperation',12),1.17,'survival','Recuperation healing and cleanse');
     break;
    }
   }
   // Model scenario-dependent uptime, not an unexplained overall DPS rank.
   sustained*=uptime;burst*=Math.sqrt(uptime);
   const mobilePenalty=classId==='assassin'?.14:classId==='ranger'?.08:classId==='cleric'?.13:.10;
   const mobility=1-mobilePenalty/(1+.2*speed+Math.max(0,stigma('Sprint Mantra'))*.01);
   sustained*=mobility;
   if(context==='party')party+=(supportRanks-1)*.35;
   else survival*=1.07;
   const performance=context==='party'
      ? .44*sustained+.25*burst+.19*survival+.12*(1+party)
      : .40*sustained+.24*burst+.27*survival+.09*uptime;
   // Existing PvP encounter modes have separate build logic; never reuse a
   // hidden Solo/Group PvE role (e.g. group healer) for Arena scoring.
   const selectedGoal=String(context).startsWith('pvp')?'performance':objective;
   const specialized=RoleBuildGoals.mix(classId,selectedGoal,
     {sustained,burst,survival,party:1+party},rank,stigma);
   const objectiveScore=specialized??(objective==='burst'?burst:
      objective==='sustained'?sustained:
      objective==='survivability'?survival+.08*sustained:
      performance);
   return {score:objectiveScore,sustained,burst,survival,party,uptime,mobility,mechanics,
      castThroughput,normalizedActionTime,combatSpeed:speed,cooldownReduction:haste,
      cooldownOpportunity:{sustained:sustainedOpportunity,burst:burstOpportunity},
      skillSpeedBonuses:speedSamples.filter(x=>x.skill>0).map(x=>({name:x.name,speed:x.skill})),
      classification:'Global-client base-cooldown readiness ceilings plus uncalibrated execution-time sensitivity; not measured DPS or HPS',
      provenance:{version:VERSION,source:p.evidence,assumptions:'rank slopes, encounter uptime and relative utility are uncalibrated'}};
 }
 return Object.freeze({VERSION,profile,advice,evaluate,profiles,sorcererGoal});
})();
