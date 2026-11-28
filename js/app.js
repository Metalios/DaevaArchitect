const $ = id => document.getElementById(id);
const CLASS_ORDER = ['templar','gladiator','assassin','ranger','sorcerer','spiritmaster','cleric','chanter'];
const BOARD_NAMES = ['Nezekan','Zikel','Vaizel','Triniel'];
const ALL_BOARD_NAMES = [...BOARD_NAMES,'Ariel','Azphel'];
// Global client grants 29 points from level-ups by 45; the third
// Ascension quest grants one separate Shard when Stigmas unlock at 22.
// Baseline progression assumes that required Ascension quest is complete.
const ASCENSION_STIGMA_SHARD = {unlockLevel:22,points:1};
// Global November 25, 2026: fifth Stigma slot at character level 45.
const GLOBAL_STIGMA_SLOTS=5;
const STIGMA_SLOT_UNLOCKS=[22,27,32,37,45];
const FRESH_45 = {mastery:203,stigma:30,crystals:136};
const BOARD_UNLOCKS = {Nezekan:12,Zikel:20,Vaizel:30,Triniel:40,Ariel:45,Azphel:45};
const LEVEL_MILESTONES = [[4,'First point'],[12,'Nezekan'],[20,'Zikel'],[22,'Stigma I'],[23,'Stigma points'],[27,'Stigma II'],[30,'Vaizel'],[32,'Stigma III'],[37,'Stigma IV'],[40,'Triniel'],[45,'Stigma V / Endgame']];
// The first purchases during leveling go to skills available and useful in the
// opening rotation. Higher targets are still limited by SkillAcquireData gates.
// Verified Global passive-rank exception (2.0.7.0): level 21/23/25 passives
// can be trained to rank 10 immediately on acquisition.
const UNGATED_MASTERY_PASSIVES = {
  templar:['Fury','Survival Willpower','Block Pain'],
  gladiator:['Experienced Counterstrike','Survival Willpower','Murderous Burst'],
  assassin:['Defense Break','Revitalization Contract','Determination'],
  ranger:['Melee Fire','Revitalization Contract',"Hunter's Soul"],
  sorcerer:['Grace of Enhancement','Revitalization Contract','Vitality Evaporation'],
  spiritmaster:['Spirit Communion','Revitalization Contract','Element Unification'],
  cleric:["Earth's Grace",'Survival Willpower','Radiant Benediction'],
  chanter:["Earth's Promise",'Survival Willpower',"Wind's Promise"]
};
const LEVELING_PASSIVE_PRIORITY = {
  templar:['Fury','Insulting Roar','Enhance Health'],
  gladiator:['Experienced Counterstrike','Identify Weakness'],
  assassin:['Defense Break','Apply Poison'],
  ranger:['Focused Eye',"Hunter's Resolve",'Melee Fire'],
  sorcerer:['Grace of Enhancement','Fire Mark'],
  spiritmaster:['Spirit Communion','Mental Focus'],
  cleric:['Healing Enhancement',"Earth's Grace"],
  chanter:['Attack Preparation',"Earth's Promise"]
};
const LEVELING_MASTERY_CORE = {
  templar:[['Pummel',5],['Judgment',5],['Vicious Strike',5],['Enhance Health',5],['Insulting Roar',5],['Fury',5],['Punishment',5],['Annihilate',5]],
  gladiator:[['Keen Strike',5],['Rending Blow',5],['Overhead Slam',5],['Sword Aura Rampage',5],['Leaping Slam',4]],
  assassin:[['Quick Slice',5],['Savage Roar',5],['Heart Gore',5],['Ambush',5],['Shadowstrike',4]],
  ranger:[['Snipe',5],['Tempest Shot',5],['Snare Shot',5],['Drill Dart',5],['Marking Shot',4]],
  sorcerer:[['Flame Arrow',5],['Ice Chain',5],['Firestorm',5],['Blaze',4],['Bittercold Wind',3]],
  spiritmaster:[['Cold Shock',5],['Combustion',5],['Spirit Strike',5],['Summon: Fire Spirit',5],['Jointstrike: Curse',4]],
  cleric:[["Earth's Retribution",5],['Judgment Thunder',5],['Warm Benediction',5],['Divine Aura',5],['Chain of Torment',4]],
  chanter:[['Onslaught',5],['Incandescent Blow',5],['Rushing Smash',5],['Impactful Crush',5],['Blessing of Life',4]]
};
const LEVELING_MASTERY_NEXT = {
  templar:['Pummel','Judgment','Punishment','Annihilate','Vicious Strike','Enhance Health','Insulting Roar','Fury'],
  gladiator:['Overhead Slam','Rending Blow','Ruinous Blow','Keen Strike','Crushing Wave'],
  assassin:['Heart Gore','Quick Slice','Insignia Explosion','Savage Roar','Ambush'],
  ranger:['Snipe','Deadshot','Tempest Shot','Drill Dart','Gale Arrow'],
  sorcerer:['Firestorm','Blaze','Hellfire','Flame Arrow','Ice Chain','Bittercold Wind'],
  spiritmaster:['Combustion','Elemental Fusion','Cold Shock','Summon: Fire Spirit','Jointstrike: Curse'],
  cleric:['Radiant Recovery','Condemnation',"Earth's Retribution",'Healing Light','Chain of Torment'],
  chanter:['Dark Crush','Onslaught','Recuperation','Spinning Strike','Incandescent Blow']
};
const DEFAULT_ACCOUNT = (cls='templar') => ({...FRESH_45,azphel:0,ariel:0,gearRating:0,pveObjective:'performance',context:'party',pvpOpponent:'all',journey:'endgame',endgameContext:'party',levelingContext:'solo',leveling:{level:1,extraByLevel:{}},gear:{},equipment:{},currentRanks:{},buildMode:'custom',manualMastery:{},manualStigma:{},customStigmas:Array(GLOBAL_STIGMA_SLOTS).fill(null),customSpecialties:{},customMacros:{},obtainedNodes:[],boardMode:'custom',customNodes:[],customAzphelNodes:[],customArielNodes:[],titlesOwned:{},faction:'elyos',macroBind:'RMB',quickUse2Bind:'R',goalTarget:['cleric','chanter'].includes(cls)?0:cls==='templar'?60000:100000,goalObserved:0,gearCpTarget:0});
let saved = {};
try { saved = JSON.parse(localStorage.getItem('daeva-architect-all-v1') || localStorage.getItem('aion2-pathfinder-all-v3') || '{}') || {}; } catch (_) {}
let state = {class:CLASS_ORDER.includes(saved.class)?saved.class:null,accounts:saved.accounts||{},gearView:['inventory','inspect'].includes(saved.gearView)?saved.gearView:null,tab:'overview',board:'Nezekan',preview:FRESH_45.crystals,node:null,titleSearch:'',titleSlot:'all',titleOwnership:'all',titleFaction:'all'};
let theme = 'aether';
try { const storedTheme=localStorage.getItem('daeva-architect-theme')||localStorage.getItem('aion2-pathfinder-theme');if(['aether','sanctum','abyss'].includes(storedTheme))theme=storedTheme; } catch (_) {}
function applyTheme(){document.body.dataset.theme=theme;document.querySelectorAll('.theme-picker [data-theme]').forEach(b=>{b.classList.toggle('active',b.dataset.theme===theme);b.setAttribute('aria-pressed',b.dataset.theme===theme)});document.querySelector('meta[name="theme-color"]').content=theme==='sanctum'?'#eaf2f0':theme==='abyss'?'#160f25':'#0b1c2c'}
function account(){
  if(!state.accounts[state.class])state.accounts[state.class]=DEFAULT_ACCOUNT(state.class);
  const a=state.accounts[state.class];
  // Preserve legacy four-slot custom configurations without overriding them.
  if(Array.isArray(a.customStigmas)&&a.customStigmas.length===4)
    a.customStigmas=[...a.customStigmas,null];
  // Older saved recommendations retain their settings until explicitly changed.
  if(!['custom','recommended'].includes(a.buildMode))
    a.buildMode=a.boardMode==='custom'?'custom':'recommended';
  if(typeof RoleBuildGoals!=='undefined'&&!appIsPvpContext(a.context))
    a.pveObjective=RoleBuildGoals.normalize(state.class,a.context,a.pveObjective);
  delete a.gearCombatPower; // Legacy manually entered CP is no longer a build input.
  if(PROFILES[state.class]?.kind!=='healer')delete a.goalObserved;
  return a;
}
function isLeveling(){return account().journey==='leveling'}
function leveling(){
  const a=account();a.leveling ||= {level:1,extraByLevel:{}};
  if(!a.leveling.extraByLevel){
    // Older saves had one extra-points value that incorrectly applied at every level.
    // Keep those earned points at 45; players can enter an earlier total at that level.
    const old=a.leveling.extra||{};
    a.leveling.extraByLevel=Object.values(old).some(Number)?{'45':{mastery:old.mastery||0,stigma:old.stigma||0,crystals:old.crystals||0}}:{};
  }
  return a.leveling;
}
function activeLevelingExtra(){
  const history=leveling().extraByLevel;
  const at=Object.keys(history).map(Number).filter(level=>level<=currentLevel()).sort((a,b)=>b-a)[0];
  return at===undefined?{mastery:0,stigma:0,crystals:0}:history[at];
}
function setLevelingBudget(key,total){
  const level=currentLevel(),extra={...activeLevelingExtra()};
  extra[key]=Math.max(0,total-levelReward()[key]);
  leveling().extraByLevel[level]=extra;
}
function currentLevel(){return isLeveling()?clamp(leveling().level,1,45):45}
function levelReward(){
  const at=currentLevel(),raw=LEVEL_REWARDS[at];
  return {...raw,slots:at>=45?GLOBAL_STIGMA_SLOTS:raw.slots,stigma:raw.stigma+
    (at>=ASCENSION_STIGMA_SHARD.unlockLevel?ASCENSION_STIGMA_SHARD.points:0)};
}
function budget(key){return isLeveling()?levelReward()[key]+(activeLevelingExtra()[key]||0):account()[key]}
function boardOpen(name){return !isLeveling()||currentLevel()>=BOARD_UNLOCKS[name]}
function pointLabels(){
  const a=account();
  for(const key of ['mastery','stigma','crystals']){
    const label=$(`${key==='crystals'?'crystal':key}-hint`);
    if(isLeveling()){
      const base=levelReward()[key],extra=activeLevelingExtra()[key]||0;
      const quest=key==='stigma'&&currentLevel()>=ASCENSION_STIGMA_SHARD.unlockLevel
        ?' (including +1 Ascension quest Shard)':'';
      label.textContent=`Level ${currentLevel()} baseline ${base}${quest} + ${extra} extra earned by this level`;
    }else if(key==='stigma'){
      label.textContent=a.stigma===29&&a.mastery===203&&a.crystals===136
        ?'Saved 29 points. Global fresh 45 after Ascension has 30; use Fresh Global 45 to apply it.'
        :'Four equipped Stigmas · fresh 45 includes 29 leveling + 1 Ascension';
    }else label.textContent={mastery:'Earned total, including spent points',
      crystals:'Four PvE boards'}[key];
  }
}
const ARIEL_STATS={PvEAmplifyDamage:{name:'PvE Damage Boost',pct:true,div:100},PvEDecreaseDamage:{name:'PvE Damage Tolerance',pct:true,div:100},PvEAddDamage:{name:'PvE Attack',div:1},PvEDamageDefense:{name:'PvE Defense',div:1},PvEAccuracy:{name:'PvE Accuracy',div:1},PvEEvasion:{name:'PvE Evasion',div:1},BossNpcAddDamage:{name:'Boss Attack',div:1},BossNpcDefense:{name:'Boss Defense',div:1},BossNpcAmplifyDamage:{name:'Boss Damage Boost',pct:true,div:100},BossNpcDecreaseDamage:{name:'Boss Damage Tolerance',pct:true,div:100}};
function data(){const d=DATA[state.class];if(!d._arielStats){Object.assign(d.stats,ARIEL_STATS);d._arielStats=true}return d}
function profile(){return PROFILES[state.class]}
function esc(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function clamp(v,min,max){v=Number(v);return Number.isFinite(v)?Math.max(min,Math.min(max,Math.floor(v))):min}
function save(){try{localStorage.setItem('daeva-architect-all-v1',JSON.stringify({class:state.class,accounts:state.accounts,gearView:state.gearView}))}catch(_){}
  // Auto-save only the stage explicitly loaded from the build library.
  if(typeof DaevaBuildLibrary!=='undefined')try{DaevaBuildLibrary.onWorkspaceSave()}catch(_){}
}
function skillNames(){return Object.values(data().skills).map(s=>s.name)}
function allBoards(){return [...data().boards,ARIEL[state.class],AZPHEL[state.class]]}
function nodeMap(){return new Map(allBoards().flatMap(b=>b.nodes.map(n=>[n[0],{board:b.name,node:n}]))) }
function obtainedNodes(){const valid=nodeMap();return new Set((account().obtainedNodes||[]).filter(id=>valid.has(id)))}
function storeObtained(nodes){account().obtainedNodes=[...nodes];save()}
function obtainedCrystalSpend(group='crystals'){
  if(typeof group==='boolean')group=group?'azphel':'crystals';
  const nodes=nodeMap(),selected=obtainedNodes();
  return [...selected].reduce((spent,id)=>{
    const entry=nodes.get(id);
    return spent+(entry&&(entry.board==='Azphel'?'azphel':entry.board==='Ariel'?'ariel':'crystals')===group?entry.node[5]:0);
  },0);
}
// An obtained mark is a record of crystals actually spent, not a preview.
// Never let a new mark silently exceed the player's entered total.
let boardPurchaseNotice='';
function toggleBoardObtained(id){
  const entry=nodeMap().get(id);
  if(!entry||entry.node[5]===0||!boardOpen(entry.board))return false;
  const marked=obtainedNodes();
  if(marked.has(id)){marked.delete(id);boardPurchaseNotice='';storeObtained(marked);return true}
  const isAz=entry.board==='Azphel',isAriel=entry.board==='Ariel',budgetTotal=isAz?(account().azphel||0):isAriel?(account().ariel||0):budget('crystals');
  const cost=entry.node[5],spent=obtainedCrystalSpend(isAz?'azphel':isAriel?'ariel':'crystals');
  if(spent+cost>budgetTotal){
    boardPurchaseNotice=`Cannot mark this ${cost}-crystal tile: ${spent} / ${budgetTotal} ${isAz?'Azphel':isAriel?'Ariel':'PvE'} crystals are already spent. Increase your earned total or unmark a tile first.`;
    return false;
  }
  marked.add(id);boardPurchaseNotice='';storeObtained(marked);return true;
}
let liveRoute=null,liveRouteKey='',liveRouteBasis=null;
function appIsPvpContext(mode){return typeof mode==='string'&&/^pvp(?:-|$)/.test(mode)}
function activeRoute(){
  const ctx=account().context,valid=nodeMap();
  // A previous class's cached route must never enter this class's grid.
  // Custom-first rendering can skip the optimizer, so stale liveRoute
  // cannot be replaced by model() as it was in older recommended-only builds.
  const cached=account().buildMode==='recommended'&&Array.isArray(liveRoute)&&liveRoute.every(step=>
    valid.get(step.id)?.board===step.board);
  const route=cached?liveRoute:ROUTES[state.class][appIsPvpContext(ctx)?'pvp':ctx];
  return isLeveling()?route.filter(x=>boardOpen(x.board)):route;
}
function customMode(){return account().boardMode==='custom'}
function customIds(group='crystals'){if(typeof group==='boolean')group=group?'azphel':'crystals';const valid=nodeMap(),key=group==='azphel'?'customAzphelNodes':group==='ariel'?'customArielNodes':'customNodes';return (account()[key]||[]).filter(id=>valid.has(id)&&(valid.get(id).board==='Azphel'?'azphel':valid.get(id).board==='Ariel'?'ariel':'crystals')===group&&(!isLeveling()||boardOpen(valid.get(id).board)))}
function plannedRoute(group='crystals'){if(typeof group==='boolean')group=group?'azphel':'crystals';return customMode()?customIds(group).map(id=>({board:nodeMap().get(id).board,id})):group==='azphel'?azphelRoute():group==='ariel'?arielRoute():activeRoute()}
const SPECIAL_BOARD_ROUTE_CACHE=new Map();
function specialBoardRoute(name){
  const a=account(),context=name==='Azphel'&&
    !appIsPvpContext(a.context)?'pvp':name==='Ariel'&&
    appIsPvpContext(a.context)?'party':a.context;
  const objective=name==='Azphel'||appIsPvpContext(a.context)?
    'performance':a.pveObjective||'performance';
  const equipment=gearEquipment();
  const fingerprint=JSON.stringify([state.class,name,context,objective,a.pvpOpponent||'all',
    equipment,a.gear,a.titlesOwned,
    name==='Ariel'?a.ariel:a.azphel,
    [...obtainedNodes()].filter(id=>nodeMap().get(id)?.board===name).sort((x,y)=>x-y)]);
  if(SPECIAL_BOARD_ROUTE_CACHE.has(fingerprint))
    return SPECIAL_BOARD_ROUTE_CACHE.get(fingerprint);
  const board=name==='Ariel'?ARIEL[state.class]:AZPHEL[state.class];
  let route;
  if(typeof JointProgression!=='undefined'){
    try{
      const totals={},fixed=[...gearFixedTotals().stats,...gearSocketTotals().stats,
        ...gearRolledStatTotals().stats,
        ...gearAmplificationTotals().stats.map(row=>({name:row.stat,value:row.value,unit:row.unit||''}))];
      for(const [key,meta] of Object.entries(data().stats))
        totals[key]=fixed.filter(row=>row.name===meta.name).reduce((sum,row)=>
          sum+(Number(row.value)||0)*(row.unit==='%'?100:1),0);
      const weights=activeWeights(context).stats;
      route=JointProgression.rankConnectedBoard({
        board,context,objective,pvpOpponent:a.pvpOpponent||'all',classId:state.class,role:profile().kind,stats:totals,
        budget:name==='Ariel'?(a.ariel||0):(a.azphel||0),
        locked:[...obtainedNodes()].filter(id=>nodeMap().get(id)?.board===name),
        weights,meta:data().stats
      });
    }catch(error){
      console.warn(name+' contextual board route fallback',error);
    }
  }
  route ||= name==='Azphel'?ROUTES[state.class].azphel:legacyArielRoute();
  if(SPECIAL_BOARD_ROUTE_CACHE.size>16)
    SPECIAL_BOARD_ROUTE_CACHE.delete(SPECIAL_BOARD_ROUTE_CACHE.keys().next().value);
  SPECIAL_BOARD_ROUTE_CACHE.set(fingerprint,route);
  return route;
}
function arielRoute(){return specialBoardRoute('Ariel')}
function azphelRoute(){return specialBoardRoute('Azphel')}
function legacyArielRoute(){
  const b=ARIEL[state.class],visited=new Set(
    b.nodes.filter(n=>n[5]===0).map(n=>n[0])),route=[];
  while(visited.size<b.nodes.length){
    const frontier=b.nodes.filter(n=>!visited.has(n[0])&&
      b.nodes.some(v=>visited.has(v[0])&&
        Math.abs(v[1]-n[1])+Math.abs(v[2]-n[2])===1));
    if(!frontier.length)break;
    frontier.sort((x,y)=>arielNodeScore(y)-arielNodeScore(x)||x[0]-y[0]);
    const n=frontier[0];visited.add(n[0]);route.push({board:'Ariel',id:n[0]});
  }
  return route;
}
function arielNodeScore(n){
  const defens=account().pveObjective==='survivability',
    weights={PvEAmplifyDamage:defens?3:15,BossNpcAmplifyDamage:defens?3:13,
      BossNpcAddDamage:9,PvEAddDamage:9,PvEAccuracy:7,
      PvEDecreaseDamage:defens?15:5,
      BossNpcDecreaseDamage:defens?14:6,HPMax:5,PvEDamageDefense:5};
  return n[6].reduce((a,[k])=>a+(weights[k]||2),0)/Math.max(1,n[5]);
}
function connectedToEarlier(ids){const nodes=nodeMap(),seen=new Set();for(const id of ids){const entry=nodes.get(id);if(!entry)return false;const n=entry.node,board=entry.board,neighbors=allBoards().find(b=>b.name===board).nodes.filter(x=>Math.abs(x[1]-n[1])+Math.abs(x[2]-n[2])===1);if(!neighbors.some(x=>x[5]===0||seen.has(x[0])))return false;seen.add(id)}return true}
function setCustomNode(id){
  const entry=nodeMap().get(id);if(!entry||entry.node[5]===0)return;
  const azphel=entry.board==='Azphel',ariel=entry.board==='Ariel',key=azphel?'customAzphelNodes':ariel?'customArielNodes':'customNodes',ids=[...(account()[key]||[])],at=ids.indexOf(id);
  if(at>=0){ids.splice(at,1);if(!connectedToEarlier(ids)){boardEditNotice='Remove dependent tiles first, starting at the end of that branch.';return}account()[key]=ids;boardEditNotice='Tile removed from your custom plan.'}
  else {const next=[...ids,id],spent=ids.reduce((sum,x)=>sum+nodeMap().get(x).node[5],0)+entry.node[5],limit=azphel?account().azphel||0:ariel?account().ariel||0:budget('crystals');if(!connectedToEarlier(next)){boardEditNotice='Choose a tile touching the start or an already planned tile on this board.';return}if(spent>limit){boardEditNotice=`This plan needs ${spent} ${azphel?'Azphel':'PvE'} crystals; you have ${limit}. Increase your total first.`;return}account()[key]=next;boardEditNotice='Tile added to your custom plan.'}
  save();
}
let boardEditNotice='',boardRecalculationNotice='';
let lastBoardRecalculation=null;
function activeWeights(context=account().context){
  const ctx=context;
  const base=ROUTES[state.class].weights[appIsPvpContext(ctx)?'pvp':ctx];
  const advised=typeof adviceFor==='function'?adviceFor(state.class,ctx,account().pveObjective):null;
  if(!advised)return base;
  const skills={...base.skills};
  // Strongest supported class/core skill recommendations lead board optimization,
  // rather than relying only on the previous generic DPS coefficient weights.
  (advised.core||[]).forEach((name,i)=>{skills[name]=Math.max(skills[name]||0,64-i*6)});
  (advised.support||[]).forEach((name,i)=>{skills[name]=Math.max(skills[name]||0,28-i*3)});
  if(appIsPvpContext(ctx)&&typeof PvpCombatModels!=='undefined')
    for(const name of Object.keys(skills))
      skills[name]*=PvpCombatModels.skillPriority(state.class,ctx,account().pvpOpponent||'all',name);
  const stats={...base.stats};
  const pvpStatScale={
    'pvp-arena':{PvPAddDamage:1.35,PvPAccuracy:1.3,AbnormalAccuracy:1.25,AbnormalResistance:1.25,CombatSpeed:1.15},
    'pvp-abyss-solo':{PvPAddDamage:1.45,PvPAccuracy:1.35,AbnormalAccuracy:1.6,PvPDamageDefense:1.35,PvPEvasion:1.15,AbnormalResistance:1.35,HPMax:1.2,CombatSpeed:1.25,CoolTimeDecrease:1.25},
    'pvp-abyss-group':{PvPDamageDefense:1.65,PvPCriticalResist:1.3,AbnormalResistance:1.4,CoolTimeDecrease:1.2,HPMax:1.35}
  }[ctx]||{};
  for(const [name,scale] of Object.entries(pvpStatScale))stats[name]=(stats[name]||0)*scale;
  // Opponent-specific resistance, accuracy and engagement are relevant to
  // standard Daevanion boards as well as Azphel. Do not apply these bonuses
  // to Ariel when its effective context is PvE.
  if(appIsPvpContext(ctx)&&typeof PvpCombatModels!=='undefined')
    for(const key of Object.keys(stats))
      stats[key]*=PvpCombatModels.statPriority(state.class,ctx,account().pvpOpponent||'all',key);
  return {...base,skills,stats};
}
function recommendedStigmas(){
  const standard=profile().stigmas;
  const variants={templar:{solo:['Doom Shield','Noble Armor',"Empyrean Lord's Punishment",'Executing Blade'],pvp:['Noble Armor','Doom Shield','Taunt','Second Skin']},cleric:{solo:['Earth Punishment','Noble Aura','Prayer of Amplification','Light of Protection'],pvp:['Prayer of Amplification','Light of Protection',"Yustiel's Power",'Absolution']},sorcerer:{pvp:['Element Enhancement','Steel Barrier','Soul Freeze','Hibernation']},gladiator:{pvp:["Zikel's Blessing",'Focused Block','Lifestealing Blade','Armor of Balance']},assassin:{pvp:['Evasion Contract','Smoke Bomb','Swift Contract','Illusive Clone']},ranger:{pvp:["Vaizel's Authority",'Mother Nature\'s Breath','Ensnaring Trap','Stealth']},spiritmaster:{pvp:['Summon: Ancient Spirit',"Enhance: Spirit's Benediction",'Seize Magic','Cry of Terror']},chanter:{solo:['Undefeated Mantra','Sprint Mantra','Power of the Storm',"Marchutan's Wrath"],pvp:['Undefeated Mantra','Barrier Spell','Healing Touch','Focused Defense']}};
  const advised=typeof adviceFor==='function'?adviceFor(state.class,account().context,account().pveObjective):null;
  const result=state.class==='ranger'&&typeof RangerGlobalPolicy!=='undefined'
    ?RangerGlobalPolicy.recommended(account().context,account().pveObjective,
       account().pvpOpponent||'all')
    :advised?.stigmas||variants[state.class]?.[account().context]||standard;
  const baseline=result.length>=4&&result.length<=GLOBAL_STIGMA_SLOTS&&
    new Set(result).size===result.length&&
    result.every(name=>STIGMAS[state.class]?.[name])?result:standard;
  const a=account(),combat=typeof ClassCombatModels!=='undefined'?
    ClassCombatModels.profile(state.class):null;
  // Templar party support's known Shield of Protection/Taunt balance must not
  // be displaced by a generic uncalibrated personal-DPS proxy.
  // An uncalibrated generic Stigma scorer must not erase the deliberate
  // group-vs-Nightmare and balanced-vs-burst-vs-sustain policies. Manual
  // equipment/stigma selections remain authoritative in activeStigmas().
  // Keep Ranger's patch-current sample-based five skills stable until
  // measured combat data justify displacing an equipped Stigma.
  if(state.class==='ranger'||state.class==='sorcerer'&&!isLeveling()&&!appIsPvpContext(a.context))
    return baseline;
  if(!combat||typeof JointProgression==='undefined'||isLeveling()||
     a.customStigmas||a.manualStigma||budget('stigma')<30||
     // A simple personal-DPS proxy must not displace a manually researched
     // healing, tanking, CC or group-support Stigma set.
     (!appIsPvpContext(a.context)&&RoleBuildGoals.info(state.class,a.pveObjective))||
     (state.class==='templar'&&(a.context==='party'||appIsPvpContext(a.context)&&a.context!=='pvp-abyss-solo')))return baseline;
  // Public Global PvP loadouts are candidates, not verified top-ranked builds.
  const observed=appIsPvpContext(a.context)&&typeof PVP_OBSERVATIONS!=='undefined'
    ?PVP_OBSERVATIONS.filter(row=>row.classId===state.class).map(row=>row.stigmas):[];
  const contextualPvp=appIsPvpContext(a.context)?
    Object.values(PVP_VARIANTS[state.class]||{}).map(entry=>entry.stigmas):[];
  const sorcererSwaps=state.class==='sorcerer'&&appIsPvpContext(a.context)?[
    ['Element Enhancement','Arctic Armor','Hibernation','Curse: Tree'],
    ['Element Enhancement','Arctic Armor','Soul Freeze','Steel Barrier']
  ]:[];
  const templarSolo=state.class==='templar'&&a.context==='pvp-abyss-solo';
  const candidates=templarSolo?[
    baseline,
    ['Doom Shield','Grapple','Executing Blade','Second Skin'],
    ['Doom Shield','Grapple','Executing Blade',"Nezekan's Shield"],
    ['Doom Shield','Grapple','Executing Blade','Battlefield Banner'],
    ['Doom Shield','Grapple','Executing Blade',"Empyrean Lord's Punishment"],
    ['Grapple','Executing Blade','Shield of Protection',"Nezekan's Shield"]
  ]:[standard,combat.damageStigmas,combat.survivalStigmas,
    variants[state.class]?.pvp,variants[state.class]?.solo,
    advised?.stigmas,...contextualPvp,...sorcererSwaps,...observed].filter(Array.isArray);
  const key=JSON.stringify([state.class,a.context,a.pveObjective,a.pvpOpponent||'all',
    budget('stigma'),budget('mastery'),a.equipment,a.gear,
    a.obtainedNodes,a.manualMastery,a.customSpecialties,baseline,candidates]);
  if(stigmaLoadoutCache.key===key)return stigmaLoadoutCache.names;
  try{
    const initial=a.manualMastery?
      manualAllocation(a.manualMastery,skillNames(),budget('mastery'),
        masteryCost,1,masteryRankCap):
      allocate(masteryStages(),budget('mastery'),masteryCost,
        skillNames(),1,masteryRankCap);
    const obtained=effects(obtainedNodes());
    const base=engineBuild(initial.levels,obtained,{},[]);
    const selected=JointProgression.chooseStigmaLoadout({
      baseline,candidates,minimumImprovement:appIsPvpContext(a.context)?0.04:0.12,
      isKnown:name=>!!STIGMAS[state.class]?.[name],
      rankPlan:names=>templarSolo&&names.join('|')===baseline.join('|')
        ?allocate(progressionStigmaStages('templar',a.context,names,advised),
          budget('stigma'),stigmaCost,names,0)
        :optimizeRecommendedStigmas(names,budget('stigma'),
          state.class,a.context),
      score:(names,levels)=>{
        const candidate={...base,stigma:levels,equippedStigmas:names};
        const picks=templarSolo
          ?templarPvpSpecialtySeed(candidate,a.customSpecialties||{})
          :a.customSpecialties||{};
        return contextCombatScore(state.class,a.context,candidate,picks,
          a.pveObjective||'performance');
      }
    });
    stigmaLoadoutCache={key,names:selected.names};
    return selected.names;
  }catch(error){
    console.warn('Stigma candidate search fallback',error);
    return baseline;
  }
}
function activeStigmas(){
  const chosen=account().customStigmas;
  if(Array.isArray(chosen)&&chosen.length===GLOBAL_STIGMA_SLOTS&&
    chosen.every(n=>n===null||!!STIGMAS[state.class]?.[n])&&
    new Set(chosen.filter(Boolean)).size===chosen.filter(Boolean).length)return chosen;
  return account().buildMode==='custom'?Array(GLOBAL_STIGMA_SLOTS).fill(null):
    [...recommendedStigmas(),...Array(GLOBAL_STIGMA_SLOTS).fill(null)]
      .slice(0,GLOBAL_STIGMA_SLOTS);
}
function modifiedBuild(){
  const a=account();
  return a.buildMode==='custom'||a.boardMode==='custom'||a.manualMastery!==null&&a.manualMastery!==undefined||
    a.manualStigma!==null&&a.manualStigma!==undefined||
    !!a.customStigmas||Object.keys(a.customSpecialties||{}).length>0;
}
function specialtySlots(level){return level>=20?3:level>=12?2:level>=8?1:0}
function manualAllocation(raw,names,budget,costOfRank,minimum,maximum){
  const values=Object.fromEntries(names.map(name=>[name,clamp(raw[name]??minimum,minimum,typeof maximum==='function'?maximum(name):maximum)]));
  let spent=names.reduce((sum,name)=>{
    for(let rank=minimum+1;rank<=values[name];rank++)sum+=costOfRank(rank);
    return sum;
  },0);
  // A level or point-budget reduction must never produce illegal projections.
  // Drop lowest-priority investments in the rendered plan, not from the saved
  // manual snapshot, so they can return when the user's budget rises again.
  let adjusted=false;
  while(spent>budget){
    let reduced=false;
    for(const name of names.slice().reverse())if(values[name]>minimum){
      spent-=costOfRank(values[name]);values[name]--;reduced=true;adjusted=true;break;
    }
    if(!reduced)break;
  }
  return {levels:values,spent,next:null,adjusted};
}
function stigmaTotal(rank){let value=0;for(let r=1;r<=rank;r++)value+=stigmaCost(r);return value}
function masteryCost(rank){return rank<=4?1:rank<=7?2:4}
function masteryTotal(rank){let points=0;for(let n=2;n<=rank;n++)points+=masteryCost(n);return points}
function stigmaCost(rank){return rank<=5?1:rank<=10?2:rank<=15?4:8}

/* Complete budget-aware Stigma allocation. These utilities compare verified
   perk breakpoints; scores are explicit judgment weights, not measured DPS. */
const TEMPLAR_GROUP_PERKS={
 'Noble Armor':[8,6,5,17,3],
 'Shield of Protection':[8,10,18,3,3],
 Taunt:[8,16,6,6,2],
 'Doom Shield':[8,17,3,2,2]
};
function stigmaUtility(cls,context,name,rank,order){
 if(!rank)return 0;
 if(appIsPvpContext(context)&&typeof PvpCombatModels!=='undefined')
   return PvpCombatModels.stigmaUtility(cls,context,account().pvpOpponent||'all',name,rank);
 const known=cls==='templar'&&context==='party'?TEMPLAR_GROUP_PERKS[name]:null;
 if(known){
   let score=known[0]+Math.min(rank,4)*.1;
   [5,10,15,20].forEach((at,i)=>{if(rank>=at)score+=known[i+1]});
   return score;
 }
 const perk=STIGMAS[cls]?.[name]?.perks||{};
 const priority=Math.max(0,4-order),pvp=appIsPvpContext(context),
   group=context==='party'||context==='pvp-abyss-group';
 let score=8+priority*.5+Math.min(rank,4)*.12;
 for(const [i,at] of [5,10,15,20].entries()){
   if(rank<at)continue;
   const description=String(perk[at]||'');
   let value=[11,6,4,3][i]+priority*[.5,.6,.5,.4][i];
   if(pvp&&/PvP|Seal|Stun|Root|Fear|Blind|Stealth|Evasion|Block|Immun|move|duration|cooldown|Speed|Shield|Resist/i.test(description))value+=3;
   if(group&&/party|nearby|allies|ally|tolerance reduction|Incoming Heal|Protection|Absolution/i.test(description))value+=3;
   if(context==='pvp-abyss-solo'&&/move|Stealth|HP|Evasion|Block|immun|Root|Shield/i.test(description))value+=2;
   if(!pvp&&/PvE|cooldown|Critical|Damage|Fury|Robe|hit/i.test(description))value+=2;
   score+=value;
 }
 return score;
}
function optimizeRecommendedStigmas(names,points,cls=state.class,context=account().context){
 const limit=Math.max(0,Math.min(GLOBAL_STIGMA_SLOTS*stigmaTotal(20),Math.floor(Number(points)||0)));
 const priority=(typeof adviceFor==='function'?adviceFor(cls,context,account().pveObjective):null)?.stigmaPriority||names;
 const costs=Array.from({length:21},(_,rank)=>stigmaTotal(rank));
 let options=new Map([[0,{score:0,ranks:[]}]]);
 for(const name of names){
   const revised=new Map(),order=Math.max(0,priority.indexOf(name));
   for(const [spent,candidate] of options)for(let rank=0;rank<=20;rank++){
     const total=spent+costs[rank];if(total>limit)break;
     // At a fresh-45 budget, secure one meaningful Lv 10 perk instead
     // of distributing points into four Lv 5 perks without a Lv 10.
     // The bonus only applies to 15–30 points, so it cannot distort
     // higher-budget tradeoffs such as the Templar 61-point benchmark.
     const starterBonus=limit>=15&&limit<=30&&rank>=10&&order===0?18:0;
     const score=candidate.score+stigmaUtility(cls,context,name,rank,order)+starterBonus;
     if(!revised.has(total)||score>revised.get(total).score+1e-8)
       revised.set(total,{score,ranks:[...candidate.ranks,rank]});
   }
   options=revised;
 }
 let best=null,spent=0;
 for(const [total,candidate] of options)
   if(!best||candidate.score>best.score+1e-8||
      Math.abs(candidate.score-best.score)<1e-8&&total<spent){best=candidate;spent=total}
 const levels=Object.fromEntries(names.map((name,i)=>[name,best?.ranks[i]||0]));
 const remaining=limit-spent;
 let next=null;
 for(const name of names){
   if(levels[name]>=20)continue;
   const cost=stigmaCost(levels[name]+1);
   if(cost>remaining&&(!next||cost-remaining<next.need))
     next={name,rank:levels[name]+1,cost,need:cost-remaining};
 }
 return {levels,spent,next,method:'Full-budget breakpoint search: research-weighted, not measured DPS'};
}

function masteryRankCap(name){
  if(!isLeveling())return 10;
  const unlocked=SKILL_UNLOCKS[state.class][name];
  if(!unlocked||currentLevel()<unlocked)return 1;
  if(UNGATED_MASTERY_PASSIVES[state.class]?.includes(name))return 10;
  return Math.min(10,2+Math.floor((currentLevel()-unlocked)/3));
}
function masteryStages(boardSkills=null){
  const advised=typeof adviceFor==='function'?adviceFor(state.class,account().context,account().pveObjective):null;
  if(advised){
    const a=account(),skillSet=new Set(skillNames()),unlocks=SKILL_UNLOCKS[state.class];
    const pick=names=>(names||[]).filter((name,i)=>skillSet.has(name)&&(unlocks[name]||1)<=currentLevel()&&(names.indexOf(name)===i));
    const core=pick(advised.core),support=pick(advised.support),rest=pick(skillNames().filter(name=>!core.includes(name)&&!support.includes(name)));
    const obtained=new Set([...obtainedNodes()].filter(id=>nodeMap().has(id)&&boardOpen(nodeMap().get(id).board)));
    const bonuses=boardSkills??effects(obtained).skills,equipped=gearSkillLevels();
    // A character's ACTUAL equipment is optional input, never invented gear.
    // Use those bonuses to avoid wasting scarce purchased ranks on thresholds
    // already attained by the player. This changes a recommendation, not its
    // modified-build flag.
    const threshold=(name,target)=>Math.max(1,Math.min(10,target-(bonuses[name]||0)-(equipped[name]||0)-(a.gear[name]||0)));
    const researched=typeof progressionMasteryStages==='function' ? progressionMasteryStages(state.class,a.context,currentLevel(),isLeveling(),advised,unlocks,skillNames(),threshold) : null;
    if(researched)return researched;
    const stages=[];
    const add=(names,level)=>names.forEach(name=>stages.push([name,threshold(name,level)]));
    const early=isLeveling()&&currentLevel()<=15;
    if(early){
      const foundation=(LEVELING_MASTERY_CORE[state.class]||[]).filter(([name])=>core.includes(name)||support.includes(name));
      for(const [name,wanted] of foundation)stages.push([name,Math.min(5,threshold(name,wanted))]);
    }
    // Explicit priority: establish the class's skill engine, hit real
    // 8/12/16 specialty gates, then build defensive and passive support.
    // Additional board ranks take skills beyond purchasable rank 10.
    add(core.slice(0,4),5);
    add(core.slice(4,7),5);
    add(support.slice(0,3),5);
    add(core.slice(0,3),8);
    add(core.slice(3),8);
    add(support.slice(0,3),8);
    add(core.slice(0,3),12);
    add(core.slice(3),12);
    add(support.slice(0,3),10);
    add(core.slice(0,3),16);
    add(core.slice(3),16);
    add(support.slice(3),8);
    add(rest,5);
    add(support,10);
    add(rest,10);
    return stages;
  }
  const available=stages=>isLeveling()?stages.filter(([name])=>(SKILL_UNLOCKS[state.class][name]||1)<=currentLevel()):stages;
  if(isLeveling()){
    const core=LEVELING_MASTERY_CORE[state.class],next=LEVELING_MASTERY_NEXT[state.class];
    const weights=activeWeights().skills;
    const rest=skillNames().map((name,i)=>({name,i,weight:weights[name]||0})).sort((a,b)=>b.weight-a.weight||a.i-b.i).map(x=>x.name);
    const support=account().context!=='party'?[]:state.class==='cleric'?[['Healing Light',5],['Light of Regeneration',5],['Radiant Recovery',5]]:state.class==='chanter'?[['Recuperation',5],['Protection Circle',5]]:[];
    const passives=(LEVELING_PASSIVE_PRIORITY[state.class]||[]).filter(name=>(SKILL_UNLOCKS[state.class][name]||Infinity)<=currentLevel());
    // Count only obtained nodes and equipped skill bonuses when planning the
    // next breakpoint: a projected (unbought) board tile is not a current rank.
    const ownedSkillBonuses=boardSkills??effects(new Set([...obtainedNodes()].filter(id=>nodeMap().has(id)&&boardOpen(nodeMap().get(id).board)))).skills;
    // Gear is never assumed or used to choose recommended Mastery purchases.
    const target=(name,threshold)=>Math.max(1,Math.min(10,threshold-(ownedSkillBonuses[name]||0)));
    return available([...support,...core,...passives.map(name=>[name,5]),...next.map(name=>[name,target(name,8)]),...rest.map(name=>[name,target(name,8)]),...passives.map(name=>[name,10]),...next.map(name=>[name,target(name,12)]),...rest.map(name=>[name,target(name,12)])]);
  }
  const names=skillNames(); const weights=activeWeights().skills;
  const order=names.map((name,i)=>({name,i,weight:weights[name]||0})).sort((a,b)=>b.weight-a.weight||a.i-b.i).map(x=>x.name);
  const active=new Set(Object.values(data().skills).slice(0,12).map(skill=>skill.name));
  const rotationCore=[profile().weave,...profile().stacks.filter(stack=>!stack.manual).flatMap(stack=>stack.skills),...profile().hotbar.filter(([,cue,tone])=>tone==='heal'||tone==='attack'&&/charg/i.test(cue)).flatMap(([skills])=>skills)].filter(name=>active.has(name));
  const first=[...new Set([...rotationCore,...order.slice(0,8)])];
  const second=order.filter(name=>!first.includes(name)).slice(0,8), third=order.filter(name=>!first.includes(name)&&!second.includes(name));
  return available([...first.map(n=>[n,8]),...first.map(n=>[n,10]),...second.map(n=>[n,8]),...second.map(n=>[n,10]),...third.map(n=>[n,8]),...third.map(n=>[n,10])]);
}
function stigmaStages(){
  const s=activeStigmas().slice(0,isLeveling()?levelReward().slots:GLOBAL_STIGMA_SLOTS).filter(Boolean);
  const advised=typeof adviceFor==='function'?adviceFor(state.class,account().context,account().pveObjective):null;
  if(state.class==='ranger'&&typeof RangerGlobalPolicy!=='undefined')
    return RangerGlobalPolicy.stages(s,account().context,account().pveObjective);
  if(advised){
    const researched=typeof progressionStigmaStages==='function' ? progressionStigmaStages(state.class,account().context,s,advised) : null;
    if(researched)return researched;
    if(Array.isArray(advised.stigmaMilestones)){
      const milestones=advised.stigmaMilestones.filter(([name,rank])=>s.includes(name)&&[5,10,15,20].includes(rank));
      // Explicit research milestones (e.g. Taunt 15, Noble Armor 15 and
      // Shield of Protection 5) take precedence over generic equal leveling.
      // Finish with legal rank-20 targets for customized loadouts.
      return [...milestones,...s.map(name=>[name,20])];
    }
    const priority=[...(advised.stigmaPriority||[]).filter(name=>s.includes(name)),...s.filter(name=>!(advised.stigmaPriority||[]).includes(name))];
    // Slot order follows a verified recommendation, then prioritize the
    // character's most meaningful milestones instead of blindly leveling
    // every skill to each shared bracket first.
    return [...s.map(name=>[name,5]),
      ...priority.slice(0,2).map(name=>[name,10]),
      ...priority.slice(2).map(name=>[name,10]),
      ...priority.slice(0,2).map(name=>[name,15]),
      ...priority.slice(2).map(name=>[name,15]),
      ...priority.slice(0,2).map(name=>[name,20]),
      ...priority.slice(2).map(name=>[name,20])];
  }
  if(state.class==='templar'){
    // Reach each equipped skill's first breakpoint, then its context-defining breakpoints.
    const priority=account().context==='solo'?['Doom Shield','Noble Armor',"Empyrean Lord's Punishment",'Executing Blade']:appIsPvpContext(account().context)?['Noble Armor','Doom Shield','Taunt','Second Skin']:['Noble Armor','Taunt','Doom Shield','Shield of Protection'];
    const equipped=priority.filter(name=>s.includes(name));
    return [...equipped.map(name=>[name,5]),...([10,15,20].flatMap(rank=>equipped.map(name=>[name,rank])))];
  }
  return [5,10,15,20].flatMap(rank=>s.map(name=>[name,rank]));
}
function allocate(stages,budget,costFn,names,base,capFn=null){
  const levels=Object.fromEntries(names.map(n=>[n,base]));let spent=0,firstMiss=null;
  for(const [name,wanted] of stages){
    if(!(name in levels))continue;
    const target=Math.min(wanted,capFn?capFn(name):wanted);
    while(levels[name]<target){
      const cost=costFn(levels[name]+1);
      if(spent+cost>budget){firstMiss ||= {name,rank:levels[name]+1,cost};break}
      levels[name]++;spent+=cost;
    }
  }
  const next=firstMiss?{...firstMiss,need:Math.max(1,firstMiss.cost-(budget-spent))}:null;
  return {levels,spent,next};
}
// A leveling character can spend Stigma points only in unlocked slots.
// Keep the complete four-slot loadout saved so it becomes available as
// levels 22, 27, 32 and 37 unlock the remaining slots. The researched
// leveling sequence spends ranks progressively, unlike the endgame
// breakpoint scorer which may defer intermediate (affordable) ranks.
function recommendedStigmaAllocation(){
  const names=activeStigmas().slice(0,isLeveling()?levelReward().slots:GLOBAL_STIGMA_SLOTS).filter(Boolean);
  const a=account();
  if(state.class==='ranger'&&typeof RangerGlobalPolicy!=='undefined')
    return {names,allocation:allocate(RangerGlobalPolicy.stages(names,a.context,a.pveObjective),
      budget('stigma'),stigmaCost,names,0)};
  const researchedSoloAbyss=state.class==='templar'&&a.context==='pvp-abyss-solo'&&
    !a.customStigmas&&
    ['Doom Shield','Grapple','Executing Blade','Shield of Protection']
      .every(name=>names.includes(name));
  return {names,allocation:isLeveling()||researchedSoloAbyss
    ?allocate(stigmaStages(),budget('stigma'),stigmaCost,names,0)
    :optimizeRecommendedStigmas(names,budget('stigma'))};
}
// Leveling Daevanion is a single Kinah-safe investment route toward Lv45.
function levelingFutureCrystalBudget(){
 return LEVEL_REWARDS[45].crystals+(Number(activeLevelingExtra().crystals)||0);
}
function levelingFutureMastery(boardSkills={}){
 const a=account(),unlocks=SKILL_UNLOCKS[state.class],names=skillNames();
 const advice=adviceFor(state.class,a.context,a.pveObjective),gear=equippedSkillLevelBonuses();
 const adjust=(name,target)=>Math.max(1,Math.min(10,target-(boardSkills[name]||0)-(gear[name]||0)));
 const stages=typeof progressionMasteryStages==='function'
   ?progressionMasteryStages(state.class,a.context,45,false,advice,unlocks,names,adjust)
   :masteryStages(boardSkills);
 const cap=name=>{
   const at=unlocks[name];if(!at||at>45)return 1;
   return UNGATED_MASTERY_PASSIVES[state.class]?.includes(name)
     ?10:Math.min(10,2+Math.floor((45-at)/3));
 };
 return allocate(stages,LEVEL_REWARDS[45].mastery+
   (Number(activeLevelingExtra().mastery)||0),masteryCost,names,1,cap);
}
function levelingEarnedCrystalsAt(level){
 const history=Object.entries(leveling().extraByLevel||{})
   .filter(([at])=>Number(at)<=Math.min(level,currentLevel()))
   .sort(([a],[b])=>Number(b)-Number(a));
 return Math.min(levelingFutureCrystalBudget(),LEVEL_REWARDS[level].crystals+
   (Number(history[0]?.[1]?.crystals)||0));
}
// Fund only eventual Lv45 nodes. Bank points if an optimal final
// connection is still locked; never plan disposable nodes and respecs.
function scheduleLevelingBoardRoute(rankedRoute,finalBudget){
 const cls=data(),fit=fitConnectedBoardBudget(cls,rankedRoute,finalBudget);
 const nodes=new Map(cls.boards.flatMap(b=>b.nodes.map(x=>[x[0],{board:b.name,node:x}])));
 const target=new Set(),priority=new Map();let total=0;
 for(const entry of fit.route){
   const found=nodes.get(entry.id);
   if(!found||total+found.node[5]>finalBudget)break;
   total+=found.node[5];target.add(entry.id);priority.set(entry.id,priority.size);
 }
 const visited=new Set(cls.boards.flatMap(b=>b.nodes.filter(x=>x[5]===0).map(x=>x[0])));
 const neighbors=new Map();
 for(const b of cls.boards){
   const coords=new Map(b.nodes.map(x=>[`${x[1]}:${x[2]}`,x[0]]));
   for(const x of b.nodes)
     neighbors.set(x[0],[[x[1]-1,x[2]],[x[1]+1,x[2]],
       [x[1],x[2]-1],[x[1],x[2]+1]]
       .map(([r,c])=>coords.get(`${r}:${c}`)).filter(id=>id!==undefined));
 }
 const route=[];let spent=0;
 for(let level=12;level<=45;level++){
   const affordable=levelingEarnedCrystalsAt(level);
   while(true){
     let pick=null;
     for(const id of target){
       if(visited.has(id))continue;
       const found=nodes.get(id);
       if(level<(BOARD_UNLOCKS[found.board]??46)||
         spent+found.node[5]>affordable||
         !neighbors.get(id).some(other=>visited.has(other)))continue;
       if(pick===null||priority.get(id)<priority.get(pick))pick=id;
     }
     if(pick===null)break;
     visited.add(pick);spent+=nodes.get(pick).node[5];
     route.push({board:nodes.get(pick).board,id:pick,goal:pick});
   }
 }
 if(route.length!==target.size)
   throw Error('Fresh-45 target contains nodes unreachable during leveling');
 return route;
}
function boardPlan(budget,group='crystals'){
  if(typeof group==='boolean')group=group?'azphel':'crystals';
  const nodes=nodeMap(), owned=new Set(),perBoard=Object.fromEntries(ALL_BOARD_NAMES.map(n=>[n,0]));let spent=0,next=null;
  const route=plannedRoute(group);
  for(const item of route){const n=nodes.get(item.id).node;if(spent+n[5]>budget){next={...item,cost:n[5],need:spent+n[5]-budget};break}spent+=n[5];owned.add(item.id);perBoard[item.board]+=n[5]}
  return {spent,owned,perBoard,next};
}
function routeSteps(route,nodes){let total=0;return route.map((item,index)=>{const node=nodes.get(item.id).node;total+=node[5];return {...item,number:index+1,total,cost:node[5],node}})}
function renderGlobalBoardRoute(m,nodes){
  const actual=obtainedNodes(),steps=routeSteps(plannedRoute(),nodes),upcoming=steps.filter(x=>!actual.has(x.id)),first=upcoming[0],switchBoard=first&&upcoming.find(x=>x.board!==first.board),crystals=budget('crystals');
  // Separate user-recorded purchases from the allocation planned in tabs.
  const marked=steps.filter(x=>actual.has(x.id)),markedCost=obtainedCrystalSpend(false),unmarkedWithinBudget=upcoming.filter(x=>x.total<=crystals).length;
  const banked=crystals-m.boards.spent;
  const crystalNote=customMode()
    ?banked?` · ${banked} unallocated in your custom route`:' · custom route funded'
    :banked&&m.boards.next
      ?` · ${banked} remain (next connected tile needs ${m.boards.next.cost})`
      :banked?` · ${banked} remain; all eligible tiles planned`:' · all earned crystals allocated';
  $('global-route-budget').textContent=`${m.boards.spent} / ${crystals} crystals planned${crystalNote}`;
  $('obtained-status').textContent=`${markedCost} / ${crystals} crystals actually spent · ${Math.max(0,crystals-markedCost)} remaining · ${unmarkedWithinBudget} recommended tiles within the budget still blue`;
  $('global-route-caption').textContent=customMode()
    ? `Your connected custom route is separate from the ${markedCost} / ${crystals} crystals you've marked obtained.`
    : crystals>0&&markedCost>=crystals
      ? `All ${crystals} crystals are marked obtained. Your next suggested path is ready for when you earn more.`
      : `Blue rings show a stable recommended path; clicking a tile turns its ring gold. Your ${markedCost} / ${crystals} actual spending is recorded separately from the allocation planned in each board tab. The path refreshes when your available crystals have been spent.`;
  if(boardRecalculationNotice){
    $('global-route-caption').textContent+=' '+boardRecalculationNotice;
    boardRecalculationNotice='';
  }
  $('global-board-allocation').innerHTML=BOARD_NAMES.map(name=>{const spent=m.boards.perBoard[name],share=m.boards.spent?Math.round(spent/m.boards.spent*100):0,next=upcoming.find(x=>x.board===name),obtained=marked.filter(x=>x.board===name).reduce((sum,x)=>sum+x.cost,0),locked=!boardOpen(name);return `<button type="button" data-board-jump="${name}" class="global-board-card ${state.board===name?'active':''} ${locked?'locked':''}" ${locked?'disabled':''}><span>${name}</span><b>${locked?`Opens at Lv ${BOARD_UNLOCKS[name]}`:`${spent} planned · ${obtained} obtained`}</b><small>${locked?'Future board':`${share}% of planned PvE crystals`}</small><em>${locked?'Locked':next?`Next unmarked at ${next.total} ✧`:customMode()?spent?'All selected tiles obtained':'Choose tiles':'Board complete'}</em><i style="width:${share}%"></i></button>`}).join('');
  $('global-route-next').innerHTML=first?`<button type="button" data-route-node="${first.id}" data-route-board="${first.board}" class="route-jump"><span class="route-step-icon">${nodeVisual(first.node)}</span><span><b>Show next highlighted tile on ${first.board}</b><small>${esc(effectText(first.node))}${first.goal&&first.goal!==first.id?` · connects toward ${esc(effectText(nodes.get(first.goal).node))}`:''} · row ${first.node[1]}, column ${first.node[2]} · ${first.total} total crystals</small></span><strong aria-hidden="true">→</strong></button>`:customMode()?'<p>Select connected tiles on a board to begin your custom route.</p>':'<p>All planned tiles at this level are marked obtained.</p>';
}
function effects(owned){const skills={},stats={},nodes=nodeMap();for(const id of owned){const n=nodes.get(id).node;for(const [key,v] of n[6]){if(typeof key==='number'){const name=data().skills[key]?.name||String(key);skills[name]=(skills[name]||0)+v}else stats[key]=(stats[key]||0)+v}}return {skills,stats}}
function effectText(n){if(!n||!n[6]?.length)return 'Start node';return n[6].map(([key,v])=>{if(typeof key==='number')return `${data().skills[key]?.name||key} +${v} level`;const meta=data().stats[key];return `${meta?.name||key} +${v/(meta?.div||1)}${meta?.pct?'%':''}`}).join(' · ')}
// The two advanced Global boards have no skill nodes. Previously every
// Azphel/Ariel stat node rendered as a dot (or a generic star for core nodes).
// Use the game's node-grade artwork on every stat tile, with readable, distinct
// stat labels that remain available if third-party artwork cannot be loaded.
const BOARD_STAT_LABELS=Object.freeze({
  FixingDamage:'ATK',Critical:'CRIT',CriticalResist:'C-RES',
  Defense:'DEF',HPMax:'HP',MPMax:'MP',HealBoost:'HEAL',
  CombatSpeed:'SPD',CoolTimeDecrease:'CDR',
  AmplifyAllDamage:'DMG',DecreaseDamage:'TOL',
  AmplifyCriticalDamage:'C-DMG',DecreaseCriticalDamage:'C-TOL',
  AdditionalHitRate:'MULTI',AdditionalHitResistRate:'M-RES',
  PvPAddDamage:'P-ATK',PvPDamageDefense:'P-DEF',
  PvPCritical:'P-CRT',PvPCriticalResist:'P-CRE',
  PvPAccuracy:'P-ACC',PvPEvasion:'P-EVA',
  PvPAmplifyDamage:'P-DMG',PvPDecreaseDamage:'P-TOL',
  AbnormalAccuracy:'CC+',AbnormalResistance:'CC-R',
  PvEAddDamage:'E-ATK',PvEDamageDefense:'E-DEF',
  PvEAccuracy:'E-ACC',PvEEvasion:'E-EVA',
  PvEAmplifyDamage:'E-DMG',PvEDecreaseDamage:'E-TOL',
  BossNpcAddDamage:'B-ATK',BossNpcDefense:'B-DEF',
  BossNpcAmplifyDamage:'B-DMG',BossNpcDecreaseDamage:'B-TOL'
});
function nodeShort(n){
  if(n[5]===0)return '✦';
  const key=n[6]?.[0]?.[0];
  if(typeof key==='number')return n[5]===2?'P':'S';
  return BOARD_STAT_LABELS[key]||String(key||'STAT').replace(/[^A-Z]/g,'').slice(0,5)||'STAT';
}
function nodeVisual(n){
  const key=n[6]?.[0]?.[0],name=typeof key==='number'?data().skills[key]?.name:null;
  const icon=name?gameSkillIconUrl(state.class,name):'';
  if(icon){
    const backup='https://aion2.app/db-item-icons/'+gameSkillIconFile(state.class,name).replace(/\.png$/i,'.webp');
    return `<span class="node-icon-fallback" aria-hidden="true">${nodeShort(n)}</span><img class="node-game-icon" src="${icon}" alt="" loading="lazy" decoding="async" data-backup="${backup}" onerror="if(!this.dataset.triedBackup){this.dataset.triedBackup='1';this.src=this.dataset.backup}else{this.hidden=true}">`;
  }
  if(n[5]===0)return '<span class="node-start-symbol" aria-hidden="true">✦</span>';
  const tier=Number(n[5]);
  const label=esc(nodeShort(n));
  if(tier>=1&&tier<=4){
    // Source: published AION 2 grade artwork. Labels are our own semantic
    // fallback and identify distinct stats rather than showing 153 dots.
    const art=`https://aion2.app/icons/daevanion/icon_node_${tier}_on.png`;
    return `<span class="node-stat-fallback" aria-hidden="true">${label}</span><img class="node-stat-game-icon" src="${art}" alt="" loading="lazy" decoding="async" onerror="this.hidden=true"><span class="node-stat-label" aria-hidden="true">${label}</span>`;
  }
  return `<span class="node-stat-fallback" aria-hidden="true">${label}</span>`;
}

// Engine adapter: preserve the saved account schema and budget accounting.
// Current combat calibration covers Global PvE Sorcerer only; other classes
// keep their existing legal progression until their mechanics are validated.
let lastOptimizedCombat=null;
let combatResultCache={key:null,result:null};
// Reuse complete routes when returning to a previously evaluated role.
// The fingerprint includes every purchase, budget and equipment input; a
// class/context change or recorded progression change cannot use stale paths.
const OBJECTIVE_ROUTE_CACHE=new Map();
const OBJECTIVE_ROUTE_CACHE_LIMIT=12;
function rememberObjectiveRoute(key,value){
  if(OBJECTIVE_ROUTE_CACHE.has(key))OBJECTIVE_ROUTE_CACHE.delete(key);
  OBJECTIVE_ROUTE_CACHE.set(key,value);
  if(OBJECTIVE_ROUTE_CACHE.size>OBJECTIVE_ROUTE_CACHE_LIMIT)
    OBJECTIVE_ROUTE_CACHE.delete(OBJECTIVE_ROUTE_CACHE.keys().next().value);
}
let jointResultCache={key:null,result:null};
let stigmaLoadoutCache={key:null,names:null};
let jointSpecialtyCache={key:null,result:null};
let currentCombatEvidence=null;
let latestSpecialtyPlan={classId:null,picks:null};
function equippedSkillLevelBonuses(){
  // Items (including Arcana) and manual +skill entries are INDEPENDENT
  // sources. Object spread would overwrite a rolled +level on the same skill.
  const ranks={...gearSkillLevels()};
  for(const [name,value] of Object.entries(account().gear||{}))
    ranks[name]=(ranks[name]||0)+(Number(value)||0);
  return ranks;
}
function engineBuild(masteryLevels,boardEffects,stigmaLevels,equipped){
  const equippedRanks=equippedSkillLevelBonuses();
  // All explicitly recorded equipment stats contribute: catalog fixed stats,
  // socket stones, recognized Soul Binding roll text and Amplification stars.
  // Do not double-count Arcana divine multipliers as flat base stats.
  const visibleStats=[
    ...gearFixedTotals().stats,
    ...gearSocketTotals().stats,
    ...gearRolledStatTotals().stats,
    ...gearAmplificationTotals().stats.map(row=>({
      name:row.stat,value:row.value,unit:row.unit||''
    }))
  ];
  // Include all recorded stats supported by the imported Global dataset.
  // Unknown equipment bonuses remain unknown; no gear is invented.
  const gearStats={};
  for(const [key,meta] of Object.entries(data().stats)){
    gearStats[key]=visibleStats.filter(row=>row.name===meta.name).reduce(
      (sum,row)=>sum+(Number(row.value)||0)*(row.unit==='%'?100:1),0);
  }
  return {
    mastery:masteryLevels,boardSkills:boardEffects.skills,
    boardStats:boardEffects.stats,gearSkills:equippedRanks,
    gearStats,
    // Arcana main stats are multiplicative divine modifiers, not generic
    // flat Attack or Crit values. Keep their contribution separate.
    arcanaDivine:arcanaDivineTotals(gearEquipment(),
      (slot,item)=>gearIsActive(gearSlot(slot),item)).stats,
    stigma:stigmaLevels,equippedStigmas:equipped,
    context:account().context,pvpOpponent:account().pvpOpponent||'all',
    availableSkills:Object.entries(SKILL_UNLOCKS[state.class]||{})
      .filter(([,at])=>at<=currentLevel()).map(([name])=>name)
  };
}

/** One scoring policy for each class across ranks, Stigmas, Specialties and
 * board candidates. PvP always uses the selected opponent and fight venue;
 * PvE uses the class/role model. Neither score is measured combat output. */
function contextCombatScore(classId,context,build,selectedSpecs={},objective='performance'){
  if(typeof PvpCombatModels!=='undefined'&&PvpCombatModels.isPvp(context))
    return PvpCombatModels.evaluate({classId,context,build,selectedSpecs,
      opponent:build.pvpOpponent||'all'}).score;
  return ClassCombatModels.evaluate({classId,context,objective,build,
    selectedSpecs}).score;
}

function templarPvpSpecialtySeed(build,manual={}){
 // All score comparisons use the ACTUAL projected purchased ranks, connected
 // Daevanion bonuses and equipped skill ranks, not fixed default Specialties.
 const chosen={};
 for(const [name,entry] of Object.entries(SPECS.templar||{})){
   const rank=Math.min(40,(build.mastery?.[name]||1)+
     (build.boardSkills?.[name]||0)+(build.gearSkills?.[name]||0));
   if(rank<8)continue;
   const slots=rank>=20?3:rank>=12?2:1;
   const key=rank>=20?'20':rank>=16?'16':rank>=12?'12':'8';
   const contextual=typeof adviceSpecialtyChoices==='function'
     ?adviceSpecialtyChoices('templar',build.context||account().context,name,rank,entry.options)
     :null;
   const preferred=Array.isArray(manual[name])?manual[name]:
     Array.isArray(contextual)?contextual:entry.picks?.[key]||[];
   chosen[name]=[...new Set(preferred.map(Number))]
     .filter(id=>entry.options?.[id]&&rank>=(id<=3?8:id===4?12:16))
     .slice(0,slots);
 }
 return chosen;
}
function sorcererCombatEligible(){
  return state.class==='sorcerer'&&!appIsPvpContext(account().context)&&typeof GlobalCombatEngine!=='undefined';
}
function chooseCombatBoardRoute(provisional,stigma,gearRanks,target,baseCp,actual){
  const baseWeights=activeWeights(),targets=typeof progressionBoardTargets==='function'
    ?progressionBoardTargets(state.class,account().context,account().pveObjective):{};
  const baseArgs=[data(),baseWeights,provisional.levels,gearRanks,
    baseCp===null?0:target,baseCp,actual,currentLevel(),targets];
  const original=optimizeBoardRoute(...baseArgs);
  // All eight classes, all four PvP venues: compare legal connected board
  // candidates using the SAME opponent-conditioned model that later scores
  // their Stigma, Mastery and Specialty ranks. The standard board is a
  // different currency pool from Azphel and Ariel.
  if(appIsPvpContext(account().context)&&
     !(state.class==='templar'&&account().context==='pvp-abyss-solo')&&
     typeof PvpCombatModels!=='undefined'){
    const a=account(),context=a.context,opponent=a.pvpOpponent||'all',
      names=skillNames(),crystals=budget('crystals');
    const matchupSkills={...baseWeights.skills},matchupStats={...baseWeights.stats};
    for(const name of Object.keys(matchupSkills))
      matchupSkills[name]*=PvpCombatModels.skillPriority(state.class,context,opponent,name);
    for(const key of Object.keys(matchupStats))
      matchupStats[key]*=PvpCombatModels.statPriority(state.class,context,opponent,key);
    const alternate=optimizeBoardRoute(data(),
      {...baseWeights,skills:matchupSkills,stats:matchupStats},
      provisional.levels,gearRanks,baseCp===null?0:target,
      baseCp,actual,currentLevel(),targets);
    const otherStats={};
    for(const plan of [boardPlan(a.ariel||0,'ariel'),boardPlan(a.azphel||0,'azphel')]){
      const extra=effects(plan.owned);
      for(const [key,value] of Object.entries(extra.stats||{}))
        otherStats[key]=(otherStats[key]||0)+value;
    }
    let best=null;
    for(const candidate of [original,alternate]){
      const fitted=fitConnectedBoardBudget(data(),candidate.route,crystals);
      const board=effects(new Set(fitted.route.map(step=>step.id)));
      const funded=a.manualMastery?provisional:allocate(
        masteryStages(board.skills),budget('mastery'),masteryCost,
        names,1,masteryRankCap);
      const stats={...board.stats};
      for(const [key,value] of Object.entries(otherStats))
        stats[key]=(stats[key]||0)+value;
      const build=engineBuild(funded.levels,
        {skills:board.skills,stats},stigma.levels,activeStigmas());
      const score=contextCombatScore(state.class,context,build,
        a.customSpecialties||{},'performance');
      if(!best||score>best.score+1e-9)
        best={score,route:{...candidate,route:fitted.route}};
    }
    return best.route;
  }
  if(state.class==='templar'&&account().context==='pvp-abyss-solo'&&
     !customMode()&&typeof PvpCombatModels!=='undefined'){
    const a=account(),crystals=budget('crystals'),names=skillNames(),
      skills={...baseWeights.skills},stats={...baseWeights.stats};
    // Evaluate two connected, budget-legal candidate routes against actual
    // gear and earned Stigma/Mastery/Azphel. This bounded search avoids
    // the multi-second combinatorial board/Specialty explosion.
    for(const [name,scale] of Object.entries({
      Poach:1.65,'Shield Rush':1.7,'Debilitating Smash':1.7,
      'Shield Smite':1.5,Judgment:1.55,Punishment:1.55,
      Annihilate:1.45,Defiance:1.25}))
      skills[name]=(skills[name]||2)*scale;
    for(const [name,scale] of Object.entries({
      CombatSpeed:1.8,CoolTimeDecrease:1.3,AmplifyAllDamage:1.6,
      Critical:1.45,DecreaseDamage:1.05,HPMax:1.05}))
      stats[name]=(stats[name]||1)*scale;
    const alternate=optimizeBoardRoute(data(),{...baseWeights,skills,stats},
      provisional.levels,gearRanks,baseCp===null?0:target,baseCp,
      actual,currentLevel(),targets);
    const extras=[boardPlan(a.ariel||0,'ariel'),boardPlan(a.azphel||0,'azphel')]
      .map(board=>effects(board.owned));
    const extraStats={};
    for(const entry of extras)for(const [key,value] of Object.entries(entry.stats||{}))
      extraStats[key]=(extraStats[key]||0)+value;
    let best=null;
    for(const route of [original,alternate]){
      const fitted=fitConnectedBoardBudget(data(),route.route,crystals);
      const board=effects(new Set(fitted.route.map(x=>x.id)));
      const planned=a.manualMastery?provisional:allocate(
        masteryStages(board.skills),budget('mastery'),masteryCost,
        names,1,masteryRankCap);
      const funded=a.manualMastery?planned:spendAvailableMastery(
        planned,budget('mastery'),masteryCost,masteryRankCap,names,
        masteryStages(board.skills),baseWeights.skills,board.skills,gearRanks);
      const mergedStats={...board.stats};
      for(const [key,value] of Object.entries(extraStats))
        mergedStats[key]=(mergedStats[key]||0)+value;
      const build=engineBuild(funded.levels,
        {skills:board.skills,stats:mergedStats},
        stigma.levels,activeStigmas());
      const scoreRanks=(masteryRanks,stigmaRanks)=>{
        const candidate={...build,mastery:masteryRanks,stigma:stigmaRanks};
        return PvpCombatModels.evaluate({
          classId:'templar',context:a.context,build:candidate,
          selectedSpecs:templarPvpSpecialtySeed(candidate,a.customSpecialties||{})
        }).score;
      };
      // Do NOT choose a board using a temporary fixed skill distribution:
      // each connected candidate receives its own legal affordable Mastery,
      // Stigma and effective-Specialty reallocation before comparison.
      const candidate=JointProgression.optimizeCombined({
        classId:'templar',context:a.context,objective:'burst',
        mastery:funded,stigma,masteryNames:names,stigmaNames:activeStigmas(),
        masteryBudget:budget('mastery'),stigmaBudget:budget('stigma'),
        masteryCost,stigmaCost,masteryCap:masteryRankCap,
        scoreBuild:scoreRanks,pinMastery:!!a.manualMastery,
        pinStigma:!!a.manualStigma||budget('stigma')<30,
        stigmaFloors:budget('stigma')>=20
          ?Object.fromEntries(activeStigmas().map(name=>[name,5])):{},
        rounds:1,maxMasteryEvaluations:130,maxStigmaEvaluations:90
      });
      const optimizedBuild={...build,mastery:candidate.mastery.levels,
        stigma:candidate.stigma.levels};
      const specialty=JointProgression.optimizeSpecialties({
        skillNames:names,specData:SPECS.templar,manual:a.customSpecialties||{},
        preferred:(name,rank,entry)=>adviceSpecialtyChoices(
          'templar',a.context,name,rank,entry.options),
        effectiveLevel:name=>(optimizedBuild.mastery[name]||1)+
          (optimizedBuild.boardSkills[name]||0)+(optimizedBuild.gearSkills[name]||0),
        score:picks=>PvpCombatModels.evaluate({
          classId:'templar',context:a.context,build:optimizedBuild,
          selectedSpecs:picks
        }).score,
        maxEvaluations:95
      });
      if(!best||specialty.score>best.score+1e-9)
        best={score:specialty.score,route:{...route,route:fitted.route}};
    }
    return best.route;
  }
  if(!sorcererCombatEligible()||customMode())return original;
  const speedWeights={...baseWeights,stats:{...baseWeights.stats,
    CombatSpeed:Math.max(70,(baseWeights.stats.CombatSpeed||0)*2.5),
    CoolTimeDecrease:Math.max(40,(baseWeights.stats.CoolTimeDecrease||0)*2)}};
  const speedRoute=optimizeBoardRoute(data(),speedWeights,provisional.levels,gearRanks,
    baseCp===null?0:target,baseCp,actual,currentLevel(),targets);
  const options=[original,speedRoute];
  const maxCrystals=budget('crystals'),names=skillNames();
  let best=null;
  for(const ranked of options){
    const fitted=fitConnectedBoardBudget(data(),ranked.route,maxCrystals);
    const candidate={...ranked,route:fitted.route};
    const selected=new Set();let spent=0;
    for(const entry of candidate.route){
      const node=nodeMap().get(entry.id)?.node;
      if(!node||spent+node[5]>maxCrystals)break;
      spent+=node[5];selected.add(entry.id);
    }
    const boardEffects=effects(selected);
    const funded=account().manualMastery?provisional:allocate(
      masteryStages(boardEffects.skills),budget('mastery'),masteryCost,names,1,
      isLeveling()?masteryRankCap:null);
    const build=engineBuild(funded.levels,boardEffects,stigma.levels,activeStigmas());
    if(!isLeveling()){
      build.macroLayout='flow';
      build.objective=account().pveObjective;
    }
    const performance=GlobalCombatEngine.tuneSpecialties(build,SPECS.sorcerer,
      account().customSpecialties||{});
    if(!best||performance.robustScore>best.score+1e-8)
      best={candidate,score:performance.robustScore};
  }
  return best?.candidate||{...original,
    route:fitConnectedBoardBudget(data(),original.route,maxCrystals).route};
}
function enhanceSorcererCombat(master,boardEffects,stigmas){
  // The Sorcerer event simulator models damage, not crowd-control uptime.
  // Control goals use researched rank/board priorities and the safe default
  // macro, rather than presenting damage-tuned Specialties as CC-optimal.
  if(RoleBuildGoals.info(state.class,account().pveObjective)||
     account().pveObjective==='survivability'||!sorcererCombatEligible()){
    lastOptimizedCombat=null;return master;
  }
  const a=account(),prepared=engineBuild(master.levels,boardEffects,stigmas.levels,activeStigmas());
  // Solo level-45 / endgame rewards attacks that continue through movement.
  // Leveling remains a separate, forgiving sequence instead of being
  // scored as if its level-6 mobs were Nightmare bosses.
  if(!isLeveling()){
    prepared.macroLayout='flow';
    prepared.objective=a.pveObjective;
  }
  const objective=PVE_OBJECTIVES[a.pveObjective]?a.pveObjective:'performance';
  const scenarios=isLeveling()?GlobalCombatEngine.ENCOUNTERS:
    GlobalCombatEngine.scenariosFor(a.context,objective);
  const key=JSON.stringify([state.class,a.context,objective,currentLevel(),prepared,
    a.manualMastery,a.customSpecialties,budget('mastery')]);
  let result=combatResultCache.key===key?combatResultCache.result:null;
  if(!result){
    let final=master,improvement=null;
    if(!a.manualMastery&&!RoleBuildGoals.info(state.class,objective)){
      const revised=GlobalCombatEngine.refineMastery({
        initial:master.levels,budget:budget('mastery'),cost:masteryCost,
        cap:masteryRankCap,build:prepared,specData:SPECS.sorcerer,
        manualSpecs:a.customSpecialties||{},scenarios
      });
      if(revised.score>0&&revised.spent<=budget('mastery')){
        final={...master,levels:revised.levels,spent:revised.spent};
        improvement=revised.score;
      }
    }
    if(!a.manualMastery)final=spendAvailableMastery(final,budget('mastery'),
      masteryCost,masteryRankCap,skillNames(),masteryStages(boardEffects.skills),
      activeWeights().skills,boardEffects.skills,prepared.gearSkills);
    const finalBuild={...prepared,mastery:final.levels};
    let optimized=GlobalCombatEngine.tuneSpecialties(finalBuild,SPECS.sorcerer,
      a.customSpecialties||{},null,scenarios);
    let macro=GlobalCombatEngine.chooseMacro(finalBuild,optimized.specialties,scenarios);
    if(macro.mode!=='ground'){
      optimized=GlobalCombatEngine.tuneSpecialties({
        ...finalBuild,macroLayout:macro.mode,firePriority:macro.firePriority},
        SPECS.sorcerer,a.customSpecialties||{},optimized.specialties,scenarios);
      macro=GlobalCombatEngine.chooseMacro(finalBuild,optimized.specialties,scenarios);
    }
    const staticSpecs={};
    for(const [name,entry] of Object.entries(SPECS.sorcerer||{})){
      const eff=GlobalCombatEngine.effective(finalBuild,name);
      staticSpecs[name]=Array.isArray(a.customSpecialties?.[name])
        ?a.customSpecialties[name]:GlobalCombatEngine.legalOptions(name,eff,SPECS.sorcerer)
          .filter(id=>(entry.picks?.[eff>=20?'20':eff>=16?'16':eff>=12?'12':eff>=8?'8':'']||[]).includes(id))
          .slice(0,GlobalCombatEngine.slots(eff));
    }
    const original=GlobalCombatEngine.evaluate(finalBuild,staticSpecs,scenarios);
    result={mastery:final,specialties:optimized.specialties,
      score:macro.robustScore,baselineScore:original.robustScore,
      macro:{mode:macro.mode,label:macro.label,steps:[...macro.steps],
        firePriority:macro.firePriority,
        fireComparison:macro.fireComparison,
        wishComparison:macro.wishComparison,
        autoWish:macro.autoWish,
        stacks:macro.stacks.map(stack=>({...stack,skills:[...stack.skills]}))},
      manualPerMinute:macro.manualPerMinute,
      scenarios:macro.samples,source:GlobalCombatEngine.SOURCE,
      calibrated:false,improvement};
    combatResultCache={key,result};
  }
  lastOptimizedCombat=result;
  return result.mastery;
}

function model(){
  const a=account(),names=skillNames();
  // Custom allocations are user-owned. Never invoke an optimizer unless
  // the user explicitly previews or applies its recommendation.
  // Mode, not nullable legacy allocation fields, owns the calculation.
  // An explicitly custom account must never return to automatic recommendations.
  if(a.buildMode==='custom'){
    const mastery=manualAllocation(a.manualMastery||{},names,budget('mastery'),masteryCost,1,masteryRankCap);
    const equipped=activeStigmas().filter(Boolean);
    const stigma=manualAllocation(a.manualStigma||{},equipped,budget('stigma'),stigmaCost,0,20);
    const boards=boardPlan(budget('crystals')),
      azphel=boardPlan(isLeveling()?0:a.azphel||0,'azphel'),
      ariel=boardPlan(isLeveling()?0:a.ariel||0,'ariel');
    const plannedEffects=effects(boards.owned);
    const acquiredEffects=effects(new Set([...obtainedNodes()]
      .filter(id=>nodeMap().has(id)&&boardOpen(nodeMap().get(id).board))));
    latestSpecialtyPlan={classId:state.class,picks:a.customSpecialties||{}};
    lastOptimizedCombat=null;
    return {mastery,stigma,boards,azphel,ariel,effects:plannedEffects,
      acquiredEffects,combat:null,joint:null,specialtyOptimization:null,
      arielEffects:effects(ariel.owned),azphelEffects:effects(azphel.owned)};
  }
  const recommendedMastery=allocate(masteryStages(),budget('mastery'),masteryCost,names,1,isLeveling()?masteryRankCap:null),
    mastery=a.manualMastery?manualAllocation(a.manualMastery,names,budget('mastery'),masteryCost,1,masteryRankCap):recommendedMastery,
    stigmaRecommendation=recommendedStigmaAllocation(),
    stigmas=stigmaRecommendation.names,
    recommendedStigma=stigmaRecommendation.allocation,
    stigma=a.manualStigma?manualAllocation(a.manualStigma,stigmas,budget('stigma'),stigmaCost,0,20):recommendedStigma;
  {
    // Freeze the RECOMMENDED route during each crystal-spending cycle.
    // Previously a.obtainedNodes was part of the optimizer cache key,
    // so EVERY gold click reshuffled the blue recommendations.
    // A new cycle begins only after the full entered PvE budget has been
    // marked obtained, or the user deliberately changes class/context.
    const target=profile().kind==='healer'?0:Number(a.goalTarget)||0;
    const gearRanks=equippedSkillLevelBonuses();
    // Board level unlocks are a real change of eligible path; a level
    // increase inside the same unlock band must not shuffle suggestions.
    // Invalidate only old Ranger recommendations when the node model
    // changes. Already-obtained physical tiles remain locked in the new
    // connected route; custom player-built boards are never replaced.
    const rangerBoardRevision=state.class==='ranger'&&typeof RangerGlobalPolicy!=='undefined'
      ?'ranger-global-node-score-2026-11-28-v1':null;
    const contextKey=isLeveling()
      ?JSON.stringify(['leveling-fresh45-kinah-safe-v1',state.class,a.context,a.pveObjective||'performance',rangerBoardRevision])
      :JSON.stringify([state.class,a.context,a.pvpOpponent||'all',BOARD_NAMES.filter(boardOpen),
        sorcererCombatEligible()?'global-sorcerer-nightmare-goals-v4':state.class==='templar'&&a.context==='pvp-abyss-solo'?'templar-solo-effective-gear-arcana-v2':'objective-board-search-v3',a.pveObjective||'performance',rangerBoardRevision]);
    const snapshot=a.recommendedRouteSnapshot;
    // Prior to any real purchases, changes to the player's goal, mastery,
    // equipment or Stigmas should still influence the recommended route.
    // Once purchases begin, keep that route stable through the whole budget.
    // Equipment may change the CP baseline and, for Sorcerer, speed/skill
    // interactions even when it does not roll a new skill level. Snapshot
    // changes before any obtained tiles, or explicit Recalculate after that.
    const recordedEquipment=gearEquipment();
    const gearBasis=GEAR_SLOTS.map(slot=>{
      const item=recordedEquipment[slot.id];
      return item?[slot.id,item.href,item.itemLevel,item.enhancement,item.amplification,item.amplificationCap,item.amplificationBonuses,
        item.fixedStats,item.skillBonuses,item.stones,item.theostone,item.statNotes,item.arcanaSet]:null;
    });
    const equipmentKey=JSON.stringify([gearBasis,a.gear||{},a.equipment||{}]);
    const basisKey=JSON.stringify([target,a.ariel||0,a.azphel||0,mastery.levels,stigma.levels,gearRanks,
      gearBasis,activeStigmas(),a.titlesOwned,a.cpAnchor,
      a.customSpecialties||{}]);
    const total=budget('crystals'),spent=obtainedCrystalSpend(false);
    const exhausted=total>0&&spent>=total;
    const valid=snapshot?.contextKey===contextKey&&
      Array.isArray(snapshot.route)&&snapshot.route.length>0&&
      snapshot.route.every(x=>nodeMap().has(x.id))&&
      (!isLeveling()||[...obtainedNodes()]
        .filter(id=>BOARD_NAMES.includes(nodeMap().get(id)?.board))
        .every(id=>snapshot.route.some(item=>item.id===id)));
    // Reaching 119/119 triggers precisely ONE route update. It stays
    // stable during later renders, and the next cycle refreshes at 120/120.
    const futureBudget=isLeveling()?levelingFutureCrystalBudget():total;
    const changedEarnedBudget=valid&&(isLeveling()
      ?snapshot.forecastBudget!==futureBudget:snapshot.budget!==total);
    const newBudgetAfterCompletion=!isLeveling()&&valid&&snapshot.completedBudget!==null&&
      snapshot.completedBudget!==undefined&&total>snapshot.completedBudget;
    // Freeze during individual tile clicks, but do not freeze obsolete
    // recommendations when the actual physical gear or Arcana changes.
    const changedEquipment=!isLeveling()&&valid&&snapshot.equipmentKey!==equipmentKey;
    const update=!valid||changedEquipment||changedEarnedBudget||newBudgetAfterCompletion||
      (!isLeveling()&&((exhausted&&snapshot.completedBudget!==total)||
        (spent===0&&snapshot.basisKey!==basisKey)));
    const routeCacheKey=JSON.stringify([contextKey,basisKey,total,
      [...obtainedNodes()].sort((x,y)=>x-y),a.boardMode||'recommended',
      a.customNodes||[],a.customSpecialties||{},budget('mastery'),
      budget('stigma'),currentLevel()]);
    if(update){
      const actual=obtainedNodes();
      const reference={mastery,stigma,boards:{owned:actual},effects:effects(actual)};
      const estimated=estimateCombatPower(reference);
      const baseCp=estimated.ready?estimated.value:null;
      const cached=OBJECTIVE_ROUTE_CACHE.get(routeCacheKey);
      let computed=cached?{
        route:cached.route,initialFocus:cached.initialFocus,
        baseCp:cached.baseCp,diagnostics:cached.diagnostics
      }:null;
       if(!computed&&!appIsPvpContext(a.context) && typeof PveBuildOptimizer!=='undefined'){
         try {
           const boardData=data(),baseWeights=activeWeights(),
              crystalBudget=isLeveling()?futureBudget:budget('crystals'),
              futureMastery=isLeveling()?levelingFutureMastery():mastery,
              futureLevel=isLeveling()?45:currentLevel();
           const objective=PVE_OBJECTIVES[a.pveObjective]?a.pveObjective:'performance';
           const scoreFinal=candidate=>{
             const boardEffects=effects(candidate.selected);
             const proposed=isLeveling()?levelingFutureMastery(boardEffects.skills)
                :a.manualMastery?mastery:allocate(masteryStages(boardEffects.skills),
                  budget('mastery'),masteryCost,names,1,null);
              const futureStigmas=isLeveling()
                ?allocate(progressionStigmaStages(state.class,a.context,activeStigmas(),
                  adviceFor(state.class,a.context,a.pveObjective)),
                  30+(Number(activeLevelingExtra().stigma)||0),
                  stigmaCost,activeStigmas(),0).levels:stigma.levels;
              const build=engineBuild(proposed.levels,boardEffects,futureStigmas,activeStigmas());
             const structuralTie=candidate.score*.0000005;
             // The generic cross-class combat proxy does not know the actual
             // marginal contribution of Focused Eye / Hunter passives or
             // the full Ranger rotation. Rank Ranger board finalists by
             // the source-backed normalised node model, not fictitious DPS.
             if(state.class==='ranger'&&typeof RangerGlobalPolicy!=='undefined')
               return RangerGlobalPolicy.scoreBoard(boardData,candidate.selected,
                 proposed.levels,gearRanks,a.context,objective);
             if(state.class==='sorcerer'&&sorcererCombatEligible()&&
                 !['survivability','control'].includes(objective)&&
                 !RoleBuildGoals.info(state.class,objective)){
               // A full Specialty coordinate search for *every* board
               // finalist was blocking the browser main thread for seconds.
               // Score all finalists with their legal, current-level
               // Specialty presets; then fully tune Mastery/Specialties ONCE
               // for the selected funded route in enhanceSorcererCombat.
               // This is a fixed-policy comparative score, not a promise
               // of globally optimal DPS for each candidate.
               const scenarios=GlobalCombatEngine.scenariosFor(a.context,objective);
               const candidateBuild={...build,macroLayout:'flow',objective};
               const candidateSpecs={};
               for(const [name,entry] of Object.entries(SPECS.sorcerer||{})){
                 const level=GlobalCombatEngine.effective(candidateBuild,name);
                 const key=level>=20?'20':level>=16?'16':
                   level>=12?'12':level>=8?'8':null;
                 const picks=Array.isArray(a.customSpecialties?.[name])
                   ?a.customSpecialties[name]:(key?entry.picks?.[key]||[]:[]);
                 const legal=new Set(GlobalCombatEngine.legalOptions(
                   name,level,SPECS.sorcerer));
                 candidateSpecs[name]=[...new Set(picks.map(Number))]
                   .filter(id=>legal.has(id))
                   .slice(0,GlobalCombatEngine.slots(level));
               }
               return GlobalCombatEngine.evaluate(
                 candidateBuild,candidateSpecs,scenarios).robustScore+
                 structuralTie;
             }
             if(typeof ClassCombatModels!=='undefined'&&ClassCombatModels.profile(state.class))
               return ClassCombatModels.evaluate({classId:state.class,context:a.context,
                 objective,build,selectedSpecs:a.customSpecialties||{}}).score+structuralTie;
             return candidate.score;
           };
           computed=PveBuildOptimizer.optimize({classData:boardData,classId:state.class,context:a.context,
             objective,baseWeights,mastery:futureMastery.levels,gear:gearRanks,
              locked:[...actual].filter(id=>BOARD_NAMES.includes(nodeMap().get(id)?.board)),
              crystalBudget,characterLevel:futureLevel,
             skillTargets:typeof progressionBoardTargets==='function'?progressionBoardTargets(state.class,a.context,a.pveObjective):{},
             scoreFinal});
           a.lastObjectiveAnalysis=computed.diagnostics;
         }catch(error){
           a.lastObjectiveAnalysis={error:String(error),objective:a.pveObjective};
           console.warn('Objective search failed; preserving baseline recommendation',error);
         }
       }
      if(!computed)computed=isLeveling()&&!appIsPvpContext(a.context)
         ?optimizeBoardRoute(data(),activeWeights(),levelingFutureMastery().levels,
           gearRanks,0,null,actual,45,
           typeof progressionBoardTargets==='function'
             ?progressionBoardTargets(state.class,a.context,a.pveObjective):{})
         :chooseCombatBoardRoute(mastery,stigma,gearRanks,target,baseCp,actual);
      if(!cached){
        rememberObjectiveRoute(routeCacheKey,{
          route:computed.route,initialFocus:computed.initialFocus,
          baseCp:computed.baseCp,diagnostics:computed.diagnostics
        });
      }
      if(computed.diagnostics)a.lastObjectiveAnalysis=computed.diagnostics;
      // The optimizer returns a complete future path. Budget fitting only
      // changes recommendation order, never board connectivity or costs.
      const fitted=customMode()?computed.route:isLeveling()&&!appIsPvpContext(a.context)
         ?scheduleLevelingBoardRoute(computed.route,futureBudget)
         :fitConnectedBoardBudget(data(),computed.route,total).route;
      liveRoute=fitted;liveRouteBasis={initialFocus:computed.initialFocus,baseCp:computed.baseCp};
      a.recommendedRouteSnapshot={
        contextKey,basisKey,equipmentKey,route:fitted,budget:total,
         forecastBudget:futureBudget,
         initialFocus:computed.initialFocus,baseCp:computed.baseCp,
        completedBudget:exhausted?total:null
      };
      // Persist the route, not just the obtained marks, so refresh/reopen
      // cannot reshuffle the user's remaining blue highlights.
      save();
    }else{
      liveRoute=snapshot.route;
      liveRouteBasis={initialFocus:snapshot.initialFocus,baseCp:snapshot.baseCp};
    }
    liveRouteKey=contextKey;
  }
  const boards=boardPlan(budget('crystals')),ariel=boardPlan(isLeveling()?0:a.ariel||0,'ariel'),azphel=boardPlan(isLeveling()?0:a.azphel||0,true);
  const plannedEffects=effects(boards.owned);
  const acquiredEffects=effects(new Set([...obtainedNodes()].filter(id=>nodeMap().has(id)&&boardOpen(nodeMap().get(id).board))));
  // The route is picked with the provisional allocation and then Mastery is
  // repriced against the actual funded board bonus. Avoid buying rank targets
  // that the recommended Daevanion route already supplies. Manual allocations
  // remain untouched. Neither kind of plan is an in-game acquisition claim.
  const fundedMastery=a.manualMastery?mastery:allocate(
    masteryStages(plannedEffects.skills),budget('mastery'),masteryCost,names,1,
    isLeveling()?masteryRankCap:null);
  const optimizedMastery=enhanceSorcererCombat(fundedMastery,plannedEffects,stigma);
  const finalMastery=a.manualMastery?optimizedMastery:spendAvailableMastery(
    optimizedMastery,budget('mastery'),masteryCost,masteryRankCap,names,
    masteryStages(plannedEffects.skills),activeWeights().skills,
    plannedEffects.skills,equippedSkillLevelBonuses());
  const arielEffects=effects(ariel.owned),azphelEffects=effects(azphel.owned);
  // Every candidate includes all six boards, without transferring crystals
  // between the independent standard, Ariel and Azphel currency pools.
  const combatStats={...plannedEffects.stats};
  for(const extra of [arielEffects,azphelEffects])
    for(const [key,value] of Object.entries(extra.stats||{}))
      combatStats[key]=(combatStats[key]||0)+value;
  const combatEffects={skills:plannedEffects.skills,stats:combatStats};
  let joint=null,chosenMastery=finalMastery,chosenStigma=stigma;
  // Offensive Sorcerer builds are already adjusted with the dedicated
  // damage event model. A second, generic combat proxy rank exchange would
  // overwrite those results and could reverse the selected macro/skill plan.
  const sorcererDamageGoal=sorcererCombatEligible()&&
    !['survivability','control'].includes(a.pveObjective);
  if(!sorcererDamageGoal&&typeof JointProgression!=='undefined'&&
     typeof ClassCombatModels!=='undefined'&&
     ClassCombatModels.profile(state.class)){
    const fixed=engineBuild(finalMastery.levels,combatEffects,stigma.levels,stigmas);
    const scoring=(masteryRanks,stigmaRanks)=>{
      const proposed={...fixed,mastery:masteryRanks,stigma:stigmaRanks};
      const picks=state.class==='templar'&&a.context==='pvp-abyss-solo'
        ?templarPvpSpecialtySeed(proposed,a.customSpecialties||{})
        :a.customSpecialties||{};
      return contextCombatScore(state.class,a.context,proposed,picks,
        a.pveObjective||'performance');
    };
    const jointKey=JSON.stringify([
      state.class,a.context,a.pveObjective,a.pvpOpponent||'all',currentLevel(),budget('mastery'),
      budget('stigma'),finalMastery.levels,stigma.levels,stigmas,
      combatEffects,fixed.gearSkills,fixed.gearStats,a.customSpecialties,
      !!a.manualMastery,!!a.manualStigma
    ]);
    try{
      joint=jointResultCache.key===jointKey?jointResultCache.result:
        JointProgression.optimizeCombined({
        classId:state.class,context:a.context,objective:a.pveObjective||'performance',
        mastery:finalMastery,stigma,masteryNames:names,stigmaNames:stigmas,
        masteryBudget:budget('mastery'),stigmaBudget:budget('stigma'),
        masteryCost,stigmaCost,masteryCap:masteryRankCap,scoreBuild:scoring,
        pinMastery:!!a.manualMastery,
        pinStigma:state.class==='ranger'||!!a.manualStigma||isLeveling()||budget('stigma')<30,
        maxMasteryEvaluations:appIsPvpContext(a.context)?220:500,
        maxStigmaEvaluations:appIsPvpContext(a.context)?150:350,
        stigmaFloors:state.class==='templar'&&a.context==='pvp-abyss-solo'&&
          !a.manualStigma&&budget('stigma')>=20
          ?Object.fromEntries(stigmas.map(name=>[name,5])):{}});
      jointResultCache={key:jointKey,result:joint};
      chosenMastery=joint.mastery;
      chosenStigma=joint.stigma;
    }catch(error){
      console.warn('Joint progression scoring unavailable; retaining legal baseline',error);
      joint={error:String(error),evidence:'baseline recommendation retained'};
    }
  }
  let specialtyOptimization=null;
  if(!sorcererDamageGoal&&typeof JointProgression!=='undefined'&&
     typeof ClassCombatModels!=='undefined'&&
     ClassCombatModels.profile(state.class)){
    const fixed=engineBuild(chosenMastery.levels,combatEffects,
      chosenStigma.levels,stigmas);
    const key=JSON.stringify([state.class,a.context,a.pveObjective,a.pvpOpponent||'all',
      chosenMastery.levels,chosenStigma.levels,combatEffects,
      fixed.gearSkills,fixed.gearStats,a.customSpecialties,stigmas]);
    try{
      specialtyOptimization=jointSpecialtyCache.key===key?
        jointSpecialtyCache.result:JointProgression.optimizeSpecialties({
          skillNames:names,specData:SPECS[state.class],
          manual:a.customSpecialties||{},
          preferred:state.class==='templar'&&appIsPvpContext(a.context)
            ?(name,rank,entry)=>typeof adviceSpecialtyChoices==='function'
              ?adviceSpecialtyChoices('templar',a.context,name,rank,entry.options)
              :null:null,
          effectiveLevel:name=>Math.min(40,
            (chosenMastery.levels[name]||1)+
            (combatEffects.skills[name]||0)+
            (fixed.gearSkills[name]||0)),
          score:picks=>contextCombatScore(state.class,a.context,fixed,picks,
            a.pveObjective||'performance')
        });
      jointSpecialtyCache={key,result:specialtyOptimization};
    }catch(error){
      console.warn('Specialty local search fallback',error);
    }
  }
  latestSpecialtyPlan={classId:state.class,
    picks:specialtyOptimization?.picks||
      (sorcererDamageGoal?lastOptimizedCombat?.specialties:null)||null};
  return {mastery:chosenMastery,stigma:chosenStigma,boards,ariel,azphel,
    effects:plannedEffects,acquiredEffects,combat:lastOptimizedCombat,
    joint,specialtyOptimization,arielEffects,azphelEffects};
}
function skillLevelBreakdown(name,m){
  const mastery=m.mastery.levels[name]||1,
    purchased=m.acquiredEffects?.skills[name]||0,
    projected=m.effects.skills[name]||0,
    gear=equippedSkillLevelBonuses()[name]||0;
  const entered=Number(account().currentRanks?.[name]);
  const recordedRank=Number.isInteger(entered)&&entered>=1&&entered<=10?entered:null;
  return {mastery,boardOwned:purchased,boardPlanned:projected,gear,recordedRank,
    // Both targets assume the proposed / manually selected Mastery rank. Only
    // withRecorded uses the player's explicitly entered current purchase rank.
    withOwned:Math.min(40,mastery+purchased+gear),
    withPlan:Math.min(40,mastery+projected+gear),
    withRecorded:recordedRank===null?null:Math.min(40,recordedRank+purchased+gear)};
}
function effective(name,m){return skillLevelBreakdown(name,m).withPlan}
function render(){
  applyTheme();
  const selected=CLASS_ORDER.includes(state.class);
  $('class-buttons').innerHTML=CLASS_ORDER.map(c=>`<button type="button" data-class="${c}" class="${state.class===c?'active':''}" aria-pressed="${state.class===c}"><span>${PROFILES[c].name}</span><small>${PROFILES[c].role}</small></button>`).join('');
  $('welcome-panel').hidden=selected;$('planner-content').hidden=!selected;
  $('class-role').textContent=selected?profile().role:'Select a class';
  if(!selected){$('hero-description').textContent='Choose a class to plan leveling from 1 to 45 or build from a fresh Global level 45.';save();return}
  if(currentCombatEvidence&&currentCombatEvidence.classId!==state.class){
    currentCombatEvidence=null;
    $('combat-evidence-status').textContent='Class changed. No combat recording loaded.';
    $('combat-evidence-file').value='';
  }
  const a=account(),m=model(),p=profile();
  document.body.classList.toggle('is-leveling',isLeveling());
  $('hero-description').textContent=isLeveling()?`${p.name} · Level ${currentLevel()} · ${a.context==='solo'?'Solo':'Group'} leveling. Follow the next unlocks and update your earned points as you play.`:p.summary+' Change your point totals to see what to buy now and next.';
  $('class-role').textContent=p.role;$('overview-role').textContent=p.role;
  for(const key of ['mastery','stigma','crystals'])$(`${key==='crystals'?'crystal':key}-input`).value=budget(key);
  pointLabels();$('leveling-controls').hidden=!isLeveling();$('fresh-preset').hidden=isLeveling();$('azphel-control').hidden=isLeveling();$('ariel-control').hidden=isLeveling();$('gear-rating-control').hidden=isLeveling();$('pvp-button').hidden=isLeveling();$('goal-panel').hidden=isLeveling();$('leveling-guide').hidden=!isLeveling();
  for(const [id,active] of [['leveling-mode',isLeveling()],['endgame-mode',!isLeveling()]]){$(id).classList.toggle('active',active);$(id).setAttribute('aria-pressed',active)}
  $('intro-copy').innerHTML=isLeveling()?`Enter <b>total points earned</b>, including spent and unspent. The level-up rewards plus the required +1 Ascension Stigma Shard (from level 22) form the baseline; other earned rewards apply from the level where you enter them onward. Mastery skills, Stigma slots, and boards obey Global level gates. The Rotation & macro tab shows a setup for your current level.`:'Enter <b>total points earned, including spent and unspent</b>. Recommended ranks are a reset plan; displayed in-game skill levels can also include board, gear and Arcana bonuses. Each class saves its own inputs. Research reviewed October 19, 2026.';
  $('reset-button').textContent=isLeveling()?'Reset class progress':'Reset class to fresh 45';
  if(isLeveling())renderLevelControls();
  $('fresh-45-button').classList.toggle('active',Object.entries(FRESH_45).every(([key,value])=>a[key]===value)&&!(a.azphel||0)&&!(a.ariel||0));
  for(const [id,ctx] of [['party-button','party'],['solo-button','solo'],['pvp-button','pvp']]){
 const selected=a.context===ctx||(ctx==='pvp'&&appIsPvpContext(a.context));
 $(id).classList.toggle('active',selected);$(id).setAttribute('aria-pressed',String(selected));
}
$('pvp-variant-control').hidden=isLeveling()||!appIsPvpContext(a.context);
$('pvp-mode-select').value=appIsPvpContext(a.context)?a.context:'pvp';
$('pvp-opponent-select').value=['all','ranged','melee',...Object.keys(PvpCombatModels.OPPONENTS)].includes(a.pvpOpponent)?a.pvpOpponent:'all';
  $('azphel-input').value=a.azphel||0;$('ariel-input').value=a.ariel||0;$('gear-rating-input').value=a.gearRating||'';
  document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===state.tab);b.setAttribute('aria-current',b.dataset.tab===state.tab?'page':'false')});
  $('mobile-more-button').classList.toggle('active',['stigma','rotation','titles','collections','sources'].includes(state.tab));
  document.querySelectorAll('.tab-panel').forEach(el=>el.classList.toggle('active',el.id===state.tab));
  renderOverview(m);renderMobileNext(m);renderMastery(m);renderStigma(m);renderRotation(m);renderBoards(m);renderGear(m);renderTitles();renderSources();if(window.CharacterProgression)window.CharacterProgression.render();save();if(typeof syncV2==='function')syncV2(m);
}
function renderMobileNext(m){
  const el=$('mobile-next');el.hidden=false;
  const first=isLeveling()?LEVELING_MASTERY_CORE[state.class].find(([name,target])=>(m.mastery.levels[name]||1)<Math.min(target,masteryRankCap(name))):null;
  const filled=GEAR_SLOTS.filter(slot=>['left','right'].includes(slot.area)&&gearEquipment()[slot.id]).length;
  const gearFirst=false,boardsNext=!isLeveling()&&!obtainedNodes().size;
  const choice=boardsNext?{title:'Follow your Daevanion route',detail:'Mark the connected nodes you already own; board skill levels combine with Mastery and gear.',tab:'boards'}:first?{title:`Raise ${first[0]} to rank ${Math.min(first[1],masteryRankCap(first[0]))}`,detail:`Current plan: rank ${m.mastery.levels[first[0]]||1}. This skill's next rank is available at your character level.`,tab:'mastery'}:m.mastery.next?{title:`Plan ${m.mastery.next.name} rank ${m.mastery.next.rank}`,detail:`Earn ${m.mastery.next.need} more Mastery point${m.mastery.next.need===1?'':'s'} for this step.`,tab:'mastery'}:m.boards.next?{title:`Open ${m.boards.next.board} next`,detail:`${effectText(nodeMap().get(m.boards.next.id).node)} · ${m.boards.next.need} more crystals for the next connected node.`,tab:'boards'}:{title:'Review your current build',detail:'Your available points are allocated. Check skill specialties and the next board route.',tab:'mastery'};
  $('mobile-next-title').textContent=choice.title;$('mobile-next-description').textContent=choice.detail;el.dataset.targetTab=choice.tab;
}
function renderLevelControls(){
  const level=currentLevel(),r=levelReward(),next=LEVEL_MILESTONES.find(([at])=>at>level);
  $('level-display').textContent=level;$('level-input').value=level;$('level-slider').value=level;
  $('handoff-button').hidden=level<45;
  const stigmaSource=level>=ASCENSION_STIGMA_SHARD.unlockLevel
    ?' (level points + 1 Ascension Shard)':'';
  $('leveling-summary').textContent=`${r.mastery} Mastery · ${r.stigma} Stigma${stigmaSource} · ${r.crystals} crystals from leveling · ${r.slots} Stigma slot${r.slots===1?'':'s'}${next?` · Next: ${next[1]} at ${next[0]}`:''}`;
  $('level-milestones').innerHTML=LEVEL_MILESTONES.map(([at,label])=>`<button type="button" data-milestone="${at}" class="${level>=at?'reached':''} ${level===at?'current':''}"><b>${at}</b><small>${label}</small></button>`).join('');
}
function renderOverview(m){
  if(isLeveling()){renderLevelingOverview(m);return}
  const a=account(),p=profile(),ordered=masteryStages().map(x=>x[0]).filter((v,i,s)=>s.indexOf(v)===i),top=ordered.slice(0,4);
  $('overview-title').textContent=`${p.name}: ${a.buildMode==='custom'?'custom build':'recommended path'}`;
  $('overview-subtitle').textContent=a.buildMode==='custom'?'All selections belong to you. Preview or apply recommendations only when you choose.':p.summary;
  const kpis=[['Top target',top[0]?`Lv ${effective(top[0],m)}`:'—',top[0]||''],['PvE crystals',`${m.boards.spent} / ${a.crystals}`,`${m.boards.perBoard.Nezekan} Nezekan · ${m.boards.perBoard.Zikel} Zikel`],['Stigma bar',`${m.stigma.spent} / ${a.stigma}`,'Four context-specific slots'],['Ready points',`${a.mastery-m.mastery.spent} · ${a.stigma-m.stigma.spent} · ${a.crystals-m.boards.spent}`,'Unspent Mastery · Stigma · PvE crystals']];
  $('kpis').innerHTML=kpis.map(([label,value,detail])=>`<div class="kpi"><div class="k-label">${esc(label)}</div><strong>${esc(value)}</strong><small>${esc(detail)}</small></div>`).join('');
  const gearCount=GEAR_SLOTS.filter(slot=>['left','right'].includes(slot.area)&&gearEquipment()[slot.id]).length;
  $('build-flow').hidden=false;
  $('build-flow').innerHTML=`<button type="button" data-flow-tab="gear"><small>01 / establish your loadout</small><b>Equipment</b><span>${gearCount} / 20 slots recorded · grades, stats and skill rolls</span></button><button type="button" data-flow-tab="boards"><small>02 / route your crystals</small><b>Daevanion</b><span>${m.boards.spent} / ${a.crystals} PvE crystals in the plan</span></button><button type="button" data-flow-tab="mastery"><small>03 / finish the kit</small><b>Mastery & Stigmas</b><span>Use gear and board bonuses to check specialty levels</span></button>`;
  const mode=p.kind==='healer'?'healing':'damage';
  const steps=[`<b>Gear:</b> ${gearCount} / 20 slots recorded. Equip current pieces first; fixed stats, enhancement and rolled skill levels change the final build.`,
    `<b>Daevanion:</b> ${BOARD_NAMES.map(n=>`${n} ${m.boards.perBoard[n]}`).join(' · ')}. ${a.buildMode==='custom'?'Your connected node selections are editable.':'Follow the recommended connected '+(appIsPvpContext(a.context)?'PvP-oriented':'PvE')+' route.'}`,
    `<b>Mastery:</b> ${top.map(n=>`${esc(n)} Lv ${m.mastery.levels[n]||1}`).join(' · ')}. Check specialty unlocks using gear and board bonuses.`,
    `<b>Stigmas:</b> ${activeStigmas().filter(Boolean).map(n=>`${esc(n)} Lv ${m.stigma.levels[n]||0}`).join(' · ')||'No Stigmas selected'}. ${a.buildMode==='custom'?'Equip up to five Stigmas in the editor.':esc(p.swap)}`,
    `<b>${mode==='healing'?'Healing':'Fight'} priority:</b> ${esc(p.rule)}`];
  if(m.joint&&!m.joint.error){
    const updates=m.joint.trace?.reduce((sum,step)=>sum+(step.changes||0),0)||0;
    steps.push(`<b>Combined combat search:</b> Evaluated your recorded gear, projected effective skills, equipped Stigmas and independent board effects in a bounded comparison. ${updates} legal rank adjustments after the initial progression allocation. This is neither measured DPS nor a guarantee of a globally optimal build.`);
  }
  if(a.context==='solo')steps.push(`<b>Level-45 Solo endgame:</b> This path is for Nightmare bosses and Ascension Trials, not quest leveling. Your selected <b>${esc(a.pveObjective)}</b> goal changes actual Mastery, Stigmas and Daevanion priorities. Expect bosses to move and to resist some control effects; reserve defensive actions for their mechanics.`);
  if(appIsPvpContext(a.context)){
    const boardStats={...m.effects.stats};
    for(const extra of [m.arielEffects,m.azphelEffects])
      for(const [key,value] of Object.entries(extra?.stats||{}))boardStats[key]=(boardStats[key]||0)+value;
    const build=engineBuild(m.mastery.levels,{skills:m.effects.skills,stats:boardStats},m.stigma.levels,activeStigmas());
    const summary=PvpCombatModels.evaluate({classId:state.class,context:a.context,build,
      selectedSpecs:latestSpecialtyPlan.picks||a.customSpecialties||{}});
    const target=a.pvpOpponent||'all';
    steps.push(`<b>PvP matchup:</b> ${esc(target==='all'?'all eight classes':target)}. Comparative PvP score ${summary.score.toFixed(2)}; weakest tested scenario: ${esc(summary.worst)}. This is a scenario sensitivity proxy, not a win rate or measured DPS. Azphel uses ${a.azphel||0} separate crystals.`);
    if(state.class==='templar'&&a.context==='pvp-abyss-solo'){
      const pins=[
        a.manualMastery?'Mastery':null,
        a.manualStigma?'Stigma ranks':null,
        a.customStigmas?'Stigma loadout':null,
        Object.keys(a.customSpecialties||{}).length?'Specialties':null,
        a.boardMode==='custom'?'Daevanion boards':null
      ].filter(Boolean);
      steps.push('<b>Solo Abyss objective:</b> Prioritize a short ranged catch-and-kill window, healing denial and enough defense to survive the first counterattack; sustained target uptime is not assumed.');
      if(pins.length)steps.push('<b>Optimization constraints:</b> Your manual '+
        esc(pins.join(', '))+' selections are preserved. Reset those selections to compare a complete recommended respec.');
    }
  }
  $('now-steps').innerHTML=steps.map((v,i)=>`<li><span class="step-num">${i+1}</span><span>${v}</span></li>`).join('');
  const next=[];if(m.mastery.next)next.push([`+${m.mastery.next.need} mastery`,`${m.mastery.next.name} rank ${m.mastery.next.rank}`]);if(m.stigma.next)next.push([`+${m.stigma.next.need} stigma`,`${m.stigma.next.name} rank ${m.stigma.next.rank}`]);if(m.boards.next)next.push([`+${m.boards.next.need} PvE crystals`,`${m.boards.next.board}: ${effectText(nodeMap().get(m.boards.next.id).node)}`]);if(appIsPvpContext(a.context)&&m.azphel.next)next.push([`+${m.azphel.next.need} Azphel crystals`,effectText(nodeMap().get(m.azphel.next.id).node)]);
  const needs=top.map(n=>({name:n,level:effective(n,m)})).find(x=>x.level<16);if(needs)next.push(['Lv 16 specialty',`${needs.name}: ${16-needs.level} more effective levels from mastery, board or gear`]);
  $('next-unlocks').innerHTML=next.length?next.map(([label,detail])=>`<div class="next-unlock"><strong>${esc(label)}</strong><span>${esc(detail)}</span></div>`).join(''):'<p>All planned ranks and nodes are funded.</p>';
  renderGoal(m);
}
function renderLevelingOverview(m){
  $('build-flow').hidden=true;
  const p=profile(),level=currentLevel(),r=levelReward(),solo=account().context==='solo',next=LEVEL_MILESTONES.find(([at])=>at>level),names=masteryStages().map(([name])=>name).filter((v,i,s)=>s.indexOf(v)===i),top=names.slice(0,4),unlocks=Object.entries(SKILL_UNLOCKS[state.class]).filter(([,at])=>at>level).sort((a,b)=>a[1]-b[1]).slice(0,3);
  const band=level<12?'Learn the core loop':level<22?'Build your first board':level<30?'Add Stigmas':level<40?'Expand your kit':'Finish the campaign';
  $('overview-title').textContent=`${p.name} · Level ${level} path`;$('overview-subtitle').textContent=`${solo?'Solo':'Group'} leveling priorities through level 45. Recommendations use skills and systems available at your selected level.`;
  $('leveling-guide').innerHTML=`<div class="leveling-guide-heading"><span class="eyebrow">${solo?'SOLO':'GROUP'} LEVELING · ${esc(band)}</span><h3>${solo?'Keep damage moving and recover between pulls.':'Advance the campaign together and keep roles clear.'}</h3></div><div class="leveling-guide-grid"><div><b>Quest route</b><p>Follow the main story first. Add nearby regional quests and one-time Sealed Dungeon clears when the next chapter needs more EXP or points.</p></div><div><b>${solo?'In combat':'In a party'}</b><p>${solo?'Use your core weave on safe targets, pull a size your defenses and healing can cover, and save escapes for bad pulls.':p.kind==='healer'?'Keep the group alive first, then weave damage when healing is stable.':state.class==='templar'?'Hold enemy attention and face attacks away from allies; use defensive skills for dangerous casts.':'Maintain damage uptime, avoid avoidable hits, and use your control or support when it helps the group.'}</p></div><div><b>Next milestone</b><p>${next?`Level ${next[0]} opens ${esc(next[1])}. Your level-only points will update automatically.`:'Level 45 is ready. Switch to the Level 45 build stage when you finish the campaign.'}</p></div></div>`;
  const kpis=[['Mastery',`${m.mastery.spent} / ${budget('mastery')}`,`${top[0]||'Core skills'} first`],['Stigma slots',`${r.slots} / ${GLOBAL_STIGMA_SLOTS}`,level<22?'First slot at level 22':`${m.stigma.spent} / ${budget('stigma')} points planned`],['Boards open',`${BOARD_NAMES.filter(boardOpen).length} / 4`,`${m.boards.spent} / ${budget('crystals')} crystals planned`],['Next unlock',next?`Lv ${next[0]}`:'Lv 45',next?.[1]||'Move to endgame']];
  $('kpis').innerHTML=kpis.map(([label,value,detail])=>`<div class="kpi"><div class="k-label">${esc(label)}</div><strong>${esc(value)}</strong><small>${esc(detail)}</small></div>`).join('');
  const steps=[`<b>Mastery:</b> ${top.length?top.map(n=>`${esc(n)} rank ${m.mastery.levels[n]||1}`).join(' · '):'Skill points start at level 4.'} The Mastery tab shows only skills unlocked by this level.`,`<b>Stigmas:</b> ${r.slots?activeStigmas().slice(0,r.slots).map(n=>`${esc(n)} Lv ${m.stigma.levels[n]||0}`).join(' · '):'First slot unlocks at level 22; first leveling point arrives at 23.'}`,`<b>Daevanion:</b> ${BOARD_NAMES.filter(boardOpen).length?BOARD_NAMES.filter(boardOpen).map(n=>`${n} ${m.boards.perBoard[n]}`).join(' · '):'Nezekan opens at level 12.'} The route uses unlocked boards only.`,`<b>Fight:</b> Hold ${esc(p.weave)} on ${esc(p.weaveKey||'LMB')} with the current-level Macro during safe damage. Use the Rotation & macro tab for unlocked stacks and manual keys.`];
  $('now-steps').innerHTML=steps.map((v,i)=>`<li><span class="step-num">${i+1}</span><span>${v}</span></li>`).join('');
  const future=[];for(const [name,at] of unlocks)future.push([`Lv ${at} skill`,name,at]);if(next)future.push([`Lv ${next[0]}`,next[1],next[0]]);future.sort((x,y)=>x[2]-y[2]);if(m.mastery.next)future.push([`+${m.mastery.next.need} Mastery`,`${m.mastery.next.name} rank ${m.mastery.next.rank}`]);if(m.boards.next)future.push([`+${m.boards.next.need} crystals`,`${m.boards.next.board}: ${effectText(nodeMap().get(m.boards.next.id).node)}`]);
  $('next-unlocks').innerHTML=future.length?future.slice(0,6).map(([label,detail])=>`<div class="next-unlock"><strong>${esc(label)}</strong><span>${esc(detail)}</span></div>`).join(''):'<p>Level 45 progression is ready.</p>';
}
function renderGoal(m){
  const a=account(),heal=profile().kind==='healer',tank=state.class==='templar';
  $('goal-title').textContent=heal?'Effective healing & survival':tank?'Tank Combat Power goal':'Damage Combat Power goal';
  $('goal-explainer').textContent=heal?'Enter an effective HPS target for your group if you have one. Record healing actually needed, and judge it with deaths and missed mechanics.':`The ${tank?'60k tank':'100k damage'} starting goal is editable. It influences the connected board route: below the target, estimated CP gains receive more weight; after reaching it, role priorities take over. Recorded gear makes this comparison more personal. The CP estimate is not the in-game score.`;
  $('target-label').textContent=heal?'Target effective HPS':'Target Combat Power';
  $('observed-field').hidden=!heal;$('goal-observed').value=heal?a.goalObserved||'':'';
  document.querySelector('.goal-inputs').classList.toggle('single-target',!heal);$('goal-target').value=a.goalTarget||'';
  const target=Number(a.goalTarget)||0;
  if(!heal){
    const estimate=estimateCombatPower(m);
    if(!estimate.ready){$('goal-status').textContent=estimate.reason;return}
    const baseline=estimate.exactBaseline,approx=baseline?'':'≈';
    if(!target){$('goal-status').innerHTML=`${baseline?'Saved in-game baseline':'Estimated planned CP'}: <b>${approx}${estimate.value.toLocaleString()}</b>. Set a target to compare.`;return}
    const percent=Math.min(100,Math.round(estimate.value/target*100)),gap=Math.max(0,target-estimate.value);
    const range=baseline?'Saved in-game CP for the build at calibration.':estimate.calibrated?`Projection from ${estimate.baseline.toLocaleString()} in-game CP · estimated change ${estimate.change>=0?'+':''}${estimate.change.toLocaleString()} CP`:`Planning range ${estimate.low.toLocaleString()}–${estimate.high.toLocaleString()} CP`;
    $('goal-status').innerHTML=`<b>${approx}${percent}% of target</b> · ${gap?`${baseline?'':'estimated '}gap ${approx}${gap.toLocaleString()} CP`:`${baseline?'Baseline':'Estimate'} meets target`}<small>${range}</small><div class="progress"><span style="width:${percent}%"></span></div>`;
    return;
  }
  const observed=Number(a.goalObserved)||0;
  if(!target){$('goal-status').textContent='Set a target when your group has a useful effective HPS benchmark. Prioritize timely heals and survival now.';return}
  if(!observed){$('goal-status').innerHTML=`Target: <b>${target.toLocaleString()}</b> effective HPS · record measured healing to see the gap.`;return}
  const percent=Math.min(100,Math.round(observed/target*100)),gap=Math.max(0,target-observed);
  $('goal-status').innerHTML=`<b>${percent}% of target</b> · ${gap?`${gap.toLocaleString()} to go`:'target reached'}<div class="progress"><span style="width:${percent}%"></span></div>`;
}
function recommendedSpecPicks(name,eff){const spec=SPECS[state.class]?.[name];if(!spec)return [];
  const researched=latestSpecialtyPlan.classId===state.class?
    latestSpecialtyPlan.picks?.[name]:null;
  if(Array.isArray(researched))
    return researched.filter(id=>spec.options?.[id]&&
      eff>=(id<=3?8:id===4?12:16)).slice(0,specialtySlots(eff));
  if(sorcererCombatEligible()&&lastOptimizedCombat?.mastery&&
     Array.isArray(lastOptimizedCombat.specialties?.[name]))
    return lastOptimizedCombat.specialties[name].filter(id=>spec.options?.[id]&&
      eff>=(id<=3?8:id===4?12:16)).slice(0,specialtySlots(eff));let key=eff>=20?'20':eff>=16?'16':eff>=12?'12':eff>=8?'8':null;if(!key)return [];
  const contextual=typeof adviceSpecialtyChoices==='function'?adviceSpecialtyChoices(state.class,account().context,name,eff,spec.options):null;
  if(contextual)return contextual;
  let picks=spec.picks[key]||[];return picks}
function specPicks(name,eff){
  const spec=SPECS[state.class]?.[name],manual=account().customSpecialties?.[name];
  if(!spec||!Array.isArray(manual))return account().buildMode==='custom'?[]:recommendedSpecPicks(name,eff);
  return [...new Set(manual.map(Number))].filter(option=>spec.options[option]&&eff>=(option<=3?8:option===4?12:16)).slice(0,specialtySlots(eff));
}
function renderMastery(m){
  const a=account(),order=masteryStages().map(x=>x[0]).filter((v,i,s)=>s.indexOf(v)===i),query=(state.masterySearch||'').trim().toLocaleLowerCase();
  const opened=new Set([...$('skill-grid').querySelectorAll('details[open][data-detail-id]')].map(el=>el.dataset.detailId));
  const invested=order.filter(name=>(m.mastery.levels[name]||1)>1);
  const shown=order.map((name,i)=>({name,i})).filter(({name})=>name.toLocaleLowerCase().includes(query)&&(!isLeveling()||query||(m.mastery.levels[name]||1)>1));
  $('mastery-search').value=state.masterySearch||'';
  $('mastery-spent').textContent=`${m.mastery.spent} / ${budget('mastery')} Mastery points allocated · ${Math.max(0,budget('mastery')-m.mastery.spent)} unspent`;
  $('mastery-visible').textContent=query?`${shown.length} of ${order.length} unlocked skills match “${state.masterySearch}”`:isLeveling()?`${invested.length} recommended upgrades · ${order.length} skills unlocked at level ${currentLevel()}`:`${order.length} skills · highest priority first`;
  const levelContext=$('mastery-level-context');levelContext.hidden=!isLeveling();
  if(isLeveling()){
    const extra=activeLevelingExtra().mastery||0;
    levelContext.innerHTML=`<div><b>Level ${currentLevel()} Mastery plan</b><span>${levelReward().mastery} points from levels + ${extra} extra earned by this level. Only skills receiving Mastery points appear below; search to inspect any other unlocked skill.</span></div>${extra?'<button type="button" data-reset-level-mastery>Use level-only points</button>':''}`;
  }
  $('mastery-icon-source').href=`https://aion2data.com/classes/${state.class}`;
  $('skill-grid').innerHTML=shown.map(({name,i})=>{
    const breakdown=skillLevelBreakdown(name,m),base=breakdown.mastery,board=breakdown.boardPlanned,boardOwned=breakdown.boardOwned,manualGear=a.gear[name]||0,itemGear=gearSkillLevels()[name]||0,gear=breakdown.gear,bonus=board+gear,ownedBonus=boardOwned+gear,eff=breakdown.withPlan,ownedEff=breakdown.withOwned,current=a.currentRanks?.[name],currentEffectiveLevel=current?Math.min(40,current+ownedBonus):null,spec=SPECS[state.class]?.[name],picks=specPicks(name,eff);
    const skillIcon=gameSkillIconMarkup(state.class,name,'mastery-game-icon');
    const cap=masteryRankCap(name),nextGate=cap<10?(SKILL_UNLOCKS[state.class][name]||1)+3*(cap-1):null;
    const choices=spec?Object.entries(spec.options):[];
    const selected=picks.filter(num=>spec?.options[num]);
    const specialty=spec?`<div class="mastery-specialty"><div class="mastery-specialty-head"><span>Specialties in this plan</span><small>${eff<8?`Opens at projected Lv 8`:`${selected.length} ${selected.length===1?'pick':'picks'} at projected Lv ${eff}`}</small></div>${selected.length?`<ul class="mastery-picked">${selected.map(num=>`<li><span>${num}</span><b>${esc(spec.options[num])}</b></li>`).join('')}</ul>`:`<p class="mastery-pick-empty">${eff<8?'Raise the effective level to 8 to unlock the first specialty.':'No verified specialty picks for this level. Check the skill tooltip in game.'}</p>`}<details class="mastery-disclosure" data-detail-id="${esc(name)}:options" ${opened.has(name+':options')?'open':''}><summary>Compare all ${choices.length} options</summary><ol class="mastery-option-list">${choices.map(([num,label])=>{const required=+num<=3?8:+num===4?12:16,chosen=selected.includes(+num);return `<li class="${chosen?'chosen':''} ${eff<required?'locked':''}"><span class="mastery-option-number">${num}</span><span>${esc(label)}</span><em>${chosen?'Selected':eff<required?`Lv ${required}`:'Available'}</em></li>`}).join('')}</ol></details></div>`:`<div class="mastery-specialty mastery-specialty-none"><span>Specialty guidance</span><p>No verified specialty options for this skill. Check its tooltip in game.</p></div>`;
    return `<article class="skill-card ${i<4?'highlight':''}"><div class="mastery-card-head"><div class="mastery-identity"><span class="mastery-skill-icon">${skillIcon}</span><div><div class="mastery-priority">Priority ${String(i+1).padStart(2,'0')}${isLeveling()?` · Unlocked Lv ${SKILL_UNLOCKS[state.class][name]||1}`:''}</div><h3>${esc(name)}</h3></div></div><div class="mastery-target"><span>Target rank</span><strong>${base}</strong><small>With obtained Lv ${ownedEff} · with plan Lv ${eff}</small></div></div><div class="mastery-rank-track" role="meter" aria-label="${esc(name)} target Mastery rank" aria-valuemin="1" aria-valuemax="10" aria-valuenow="${base}"><span style="width:${base*10}%"></span></div><div class="mastery-numbers"><div><span>Mastery cost</span><strong>${masteryTotal(base)} <small>pts total</small></strong></div><div><span>Board obtained / planned</span><strong>+${boardOwned} / +${board}</strong></div><div><span>Gear / Arcana</span><strong>+${gear}</strong></div><div class="mastery-green"><span>Bonuses obtained / projected</span><strong>+${ownedBonus} / +${bonus}</strong></div></div>${isLeveling()?`<p class="mastery-gate">Rank cap at level ${currentLevel()}: ${cap}${nextGate?` · rank ${cap+1} opens at character Lv ${nextGate}`:''}</p>`:''}${specialty}<details class="mastery-disclosure mastery-adjust" data-detail-id="${esc(name)}:adjust" ${opened.has(name+':adjust')?'open':''}><summary>Adjust bonuses & compare your rank</summary><div class="mastery-adjust-fields"><label>Other bonus levels <small>Manual adjustment; slotted gear adds +${itemGear}</small><input type="number" data-gear="${esc(name)}" min="0" max="30" value="${manualGear}" aria-label="Other bonus levels for ${esc(name)}"></label><label>Your current Mastery rank <small>Optional</small><input type="number" data-current-rank="${esc(name)}" min="1" max="10" placeholder="—" value="${current||''}" aria-label="Current Mastery rank for ${esc(name)}"></label></div>${currentEffectiveLevel?`<p class="mastery-comparison">Your entered rank ${current} + marked-obtained board/gear bonus (+${ownedBonus}) = Lv ${currentEffectiveLevel}. Target rank ${base} + funded board/gear bonus (+${bonus}) = projected Lv ${eff}.</p>`:''}</details></article>`;
  }).join('')||(query?`<div class="mastery-empty">No unlocked skills match “${esc(state.masterySearch)}” at level ${currentLevel()}. Clear the search or choose a higher level.</div>`:isLeveling()?`<div class="mastery-empty">No Mastery upgrades are available at level ${currentLevel()}. Mastery points begin at level 4; your unlocked skills start at rank 1.</div>`:'');
}
function renderStigma(m){
  const p=profile(),a=account(),slots=isLeveling()?levelReward().slots:GLOBAL_STIGMA_SLOTS,selected=activeStigmas().slice(0,slots),mode={party:'Group endgame PvE',solo:'Solo endgame PvE (Nightmare / Ascension)',...PVP_CONTEXT_LABELS}[a.context];$('stigma-spent').textContent=`${m.stigma.spent} / ${budget('stigma')} spent`;$('loadout-title').textContent=isLeveling()?`${p.name} · ${slots} of ${GLOBAL_STIGMA_SLOTS} slots open`:`${p.name} ${mode} bar`;$('loadout-text').textContent=slots?selected.map(n=>n||'Empty slot').join(', ')+'. '+(!isLeveling()&&!appIsPvpContext(a.context)&&state.class==='sorcerer'
    ?(adviceFor(state.class,a.context,a.pveObjective)?.why||p.swap)
    :a.context==='party'?p.swap:'This is a context-specific starting set; compare your live tooltips and matchups.'):'Stigmas open at level 22. The first Stigma point comes at level 23; more slots open at 27, 32 and 37.';
  $('stigma-heading').textContent=isLeveling()?`Stigmas · ${slots} of ${GLOBAL_STIGMA_SLOTS} slots open`:'Five stigma slots';$('stigma-description').textContent=isLeveling()?'Slots open at levels 22, 27, 32, 37 and 45. Leveling points start at 23.':'Points advance up to five equipped choices to their 5, 10, 15 and 20 breakpoints.';
  $('loadout-tags').innerHTML=selected.map(n=>n?`<span class="tag ${m.stigma.levels[n]>=5?'green':''}">${esc(n)} · Lv ${m.stigma.levels[n]||0}</span>`:'<span class="tag">Empty slot · choose a Stigma</span>').join('');
  $('stigma-grid').innerHTML=selected.map(name=>{if(!name)return '<article class="stigma-card"><h3>Empty Stigma slot</h3><p>Open the Stigma editor to equip a skill.</p></article>';
    const info=STIGMAS[state.class]?.[name],lv=m.stigma.levels[name]||0,perks=info?.perks||{};
    return `<article class="stigma-card"><div class="stigma-head">${gameSkillIconMarkup(state.class,name,'stigma-card-game-icon')}<div><h3>${esc(name)}</h3><div class="sub">Equipped · ${esc(info?.base||'Class stigma')}</div></div><div class="lv">Lv ${lv}</div></div><div class="spec-row">${Object.entries(perks).map(([rank,label])=>`<span class="spec ${lv>=+rank?'on':'future'}">Lv ${rank}: ${esc(label)}</span>`).join('')}</div><div class="milestone">${Object.keys(perks).length?lv<20?`Next perk at Lv ${[5,10,15,20].find(x=>x>lv)}`:'All four perks unlocked':'Compare the level perks in game; this planner has not verified their text.'}</div></article>`}).join('');
}
function numbered(items){return items.map((v,i)=>`<li><span class="rotation-num">${String(i+1).padStart(2,'0')}</span><span>${esc(v)}</span></li>`).join('')}
// The recommended macro deliberately uses only a subset of the skillbook.
// Always show where the remaining skills went; this is NOT a live game import.
function renderRotationSkillCoverage(m,p,stacks,hotbar,physicalHotkey){
  if(state.tab!=='rotation')return;
  const anchor=$('macro-stacks');
  if(!anchor)return;
  let host=$('rotation-skill-coverage');
  if(!host){
    host=document.createElement('details');
    host.id='rotation-skill-coverage';
    host.className='rotation-skill-coverage';
    host.open=true;
    anchor.insertAdjacentElement('afterend',host);
  }
  const skills=Object.values(data().skills).map(entry=>entry.name);
  const active=skills.slice(0,12),passive=skills.slice(12);
  const stigmas=Object.keys(STIGMAS[state.class]||{});
  const selected=new Set(activeStigmas());
  const automatic=new Map(),manual=new Map();
  for(const stack of stacks.filter(s=>!s.manual))
    stack.skills.forEach((name,row)=>automatic.set(name,{
      key:physicalHotkey(stack.key),row
    }));
  hotbar.forEach(([names],index)=>names.forEach(name=>manual.set(name,index+1)));
  const equippedRank=name=>m.stigma.levels[name]||0;
  const status=(name,type)=>{
    if(type==='passive')return ['Passive · no macro slot','passive'];
    if(type==='stigma'&&!selected.has(name))return ['Not equipped','unassigned'];
    if(type==='stigma'&&!equippedRank(name))return ['Selected · rank 0','warning'];
    if(type==='active'&&isLeveling()&&(SKILL_UNLOCKS[state.class]?.[name]||1)>currentLevel())
      return ['Unlocks at Lv '+SKILL_UNLOCKS[state.class][name],'unassigned'];
    if(name===p.weave)return [(p.weaveKey||'LMB')+' · basic attack','weave'];
    if(automatic.has(name)){
      const slot=automatic.get(name);
      return ['RMB · '+slot.key+' stack, row '+slot.row,'automatic'];
    }
    if(manual.has(name))return ['Manual key '+manual.get(name),'manual'];
    if(name==='Defiance')return ['Space · manual control break','manual'];
    return type==='stigma'
      ?['Equipped · needs manual/stack slot','warning']
      :['Situational · not on recommended bar','unassigned'];
  };
  const specialNotes={
    'Hellfire':'Full-charge manually; keep its release clear of RMB.',
    'Blaze':'Requires Fire Mark.',
    'Frost Burst':'Requires a Frost trigger.',
    'Flame Scattershot':'Only usable on Stagger.',
    "Winter's Shackles":'Time PvE amplification near Hellfire when available.',
    'Delayed Explosion':'Short damage amplification; manual burst timing.',
    'Fire Wall':'Area attack: reliable only when the boss stays in the effect.',
    'Cold Storm':'Area attack: reliable only when the boss stays in the effect.'
  };
  const signature=JSON.stringify([state.class,currentLevel(),account().context,
    account().pveObjective,m.mastery.levels,m.stigma.levels,
    m.acquiredEffects?.skills,account().gear,account().customSpecialties,
    [...selected],[...automatic.entries()],[...manual.entries()],
    physicalHotkey('R')]);
  if(host.dataset.signature===signature)return;
  host.dataset.signature=signature;
  const card=(name,type)=>{
    const [label,tone]=status(name,type);
    const rank=type==='stigma'?equippedRank(name):(m.mastery.levels[name]||1);
    const owned=type==='stigma'?null:skillLevelBreakdown(name,m).withOwned;
    const levelCopy=type==='stigma'
      ?'Recommended Stigma Lv '+rank:
       'Planned Mastery '+rank+' · with obtained bonuses Lv '+owned;
    const specs=type==='active'?specPicks(name,owned):[];
    const researched=state.class==='sorcerer'&&
      typeof SORCERER_EASY_COMBAT!=='undefined'
      ?SORCERER_EASY_COMBAT[name]?.role:null;
    const note=specialNotes[name]||researched||
      (type==='stigma'?STIGMAS[state.class]?.[name]?.base:null);
    return '<li class="rotation-coverage-skill" data-coverage-type="'+type+
      '" data-coverage-name="'+esc(name)+'" data-coverage-tone="'+tone+'">'+
      '<span class="rotation-coverage-icon">'+
        gameSkillIconMarkup(state.class,name,'rotation-coverage-art')+'</span>'+
      '<span class="rotation-coverage-copy"><strong>'+esc(name)+'</strong>'+
        '<small>'+esc(levelCopy)+'</small>'+
        (note?'<small>'+esc(note)+'</small>':'')+
        (specs.length?'<small>Specialty choices: '+specs.join(', ')+'</small>':'')+
      '</span><span class="rotation-coverage-state">'+esc(label)+'</span></li>';
  };
  const groups=[
    ['active','Active skills',active],
    ['passive','Passive skills',passive],
    ['stigma','All class Stigmas',stigmas]
  ];
  host.innerHTML='<summary>Complete '+esc(p.name)+' skillbook · '+
    active.length+' active / '+passive.length+' passive / '+
    stigmas.length+' Stigmas</summary>'+
    '<p class="rotation-coverage-intro">This lists every skill, including those '+
    'not used by the suggested RMB macro or eight manual keys. '+
    '<strong>The planner does not read your current in-game hotbar.</strong> '+
    'Compare the proposed Q/E/R stacks above with what you have actually bound. '+
    'Skills omitted from the macro are not necessarily weak or unusable.</p>'+
    '<div class="rotation-coverage-groups">'+groups.map(([type,label,names])=>
      '<section class="rotation-coverage-group" aria-label="'+esc(label)+'">'+
      '<h4>'+esc(label)+' <span>'+names.length+'</span></h4>'+
      '<ul class="rotation-coverage-list">'+names.map(name=>card(name,type)).join('')+
      '</ul></section>').join('')+'</div>';
  host.open=true;
}
function renderRotation(m){
  const a=account(),p=typeof progressionRotationProfile==='function' ? progressionRotationProfile(profile(),state.class,a.context,name=>skillLevelBreakdown(name,m).withOwned,activeStigmas().filter(name=>(m.stigma.levels[name]||0)>0),(name,option)=>specPicks(name,skillLevelBreakdown(name,m).withOwned).includes(option),a.pveObjective) : profile(),level=currentLevel(),levelingMode=isLeveling(),main=masteryStages()[0]?.[0]||skillNames()[0],macroKey=['RMB','Mouse 4','MMB','M'].includes(a.macroBind)?a.macroBind:'RMB',weaveKey=p.weaveKey||'LMB';
  const quickUse2Bind=a.quickUse2Bind==='T'?'T':'R';
  if(!levelingMode&&typeof GlobalRotationPolicy!=='undefined'&&
     GlobalRotationPolicy.isPvp(a.context)){
    // All eight classes must use the chosen PvP venue and enemy matchup.
    // Only the SAFE repeating pressure goes on held RMB. CC, heals,
    // movement and charged finishers stay on deliberate manual keys.
    const available=[...Object.values(data().skills).slice(0,12)
      .map(skill=>skill.name),
      ...activeStigmas().filter(name=>(m.stigma.levels[name]||0)>0)];
    Object.assign(p,GlobalRotationPolicy.pvpProfile(p,state.class,
      a.context,a.pvpOpponent||'all',activeStigmas().filter(name=>
        (m.stigma.levels[name]||0)>0),available));
  }
  if(m.combat?.macro?.stacks&&sorcererCombatEligible()){
    const chosen=m.combat.macro;
    const mobileSolo=a.context==='solo'&&!levelingMode;
    // The optimizer scores FUNDED FUTURE board effects. The live macro must
    // use only Specialties actually available from purchased Mastery +
    // obtained board tiles + recorded gear, never a projected future pick.
    const actualSpecs=Object.fromEntries(
      ['Hellfire','Bittercold Wind',"Winter's Shackles",'Frost Burst','Frost']
        .map(name=>[name,specPicks(name,skillLevelBreakdown(name,m).withOwned)]));
    // The visible macro may NOT cast an attack using a planned but
    // unpurchased mobility Specialty, even if the optimizer modeled it.
    const movingFlow=mobileSolo; // Group Conquest can deliberately use ground or stationary attacks.
    p.stacks=chosen.stacks.map(stack=>({...stack,
      skills:movingFlow?stack.skills.filter(name=>
        GlobalCombatEngine.isMobile(name,actualSpecs)):stack.skills}))
      .filter(stack=>stack.skills.length);
    p.macro=p.stacks.map(stack=>stack.key);
    if(mobileSolo){
      const automatic=new Set(p.stacks.flatMap(stack=>stack.skills));
      for(const [index,name] of [[4,'Bittercold Wind'],[5,"Winter's Shackles"]]){
        if(!p.hotbar[index]?.[0]?.includes(name))continue;
        p.hotbar[index][1]=automatic.has(name)
          ?name+' has its earned mobile Specialty: automatically attempted in E.'
          :name+' is not in the moving macro: cast manually only when boss mechanics permit a brief stop.';
      }
    }
    const burstGoal=a.pveObjective==='burst';
    const fireOrder=chosen.firePriority==='firestorm'
      ?'Firestorm → Blaze':'Blaze → Firestorm';
    const wishAutomatic=p.stacks.some(stack=>
      !stack.manual&&stack.skills.includes('Wish of Concentration'));
    const fireComparison=chosen.fireComparison?.variants;
    const fireDifference=fireComparison?
      Math.abs((fireComparison.firestorm.robustScore/
        Math.max(1e-9,fireComparison.blaze.robustScore)-1)*100):null;
    p.rule='Two-button '+(mobileSolo?'Nightmare Solo':'Conquest Group')+
      ' PvE: hold LMB Flame Arrow + RMB Macro. Fire priority: '+fireOrder+
      (mobileSolo?'. E handles owned mobile follow-ups only.':
        '. Q also uses Bittercold Wind; E places equipped ground damage while the boss is stable.')+
      (wishAutomatic?' R maintains eligible sustained buffs and Wish.':
        '. Time Wish and Delayed Explosion manually for Hellfire; do not waste their short windows.')+
      ' Release RMB to FULL-charge Hellfire without clipping its release.';
    p.summary=mobileSolo?
      'Nightmare: mobile fire attacks on held LMB + RMB, with full-charge Hellfire and brief burst buffs manual.':
      'Conquest: held LMB + RMB handles short-cooldown fire and ground damage on stable bosses; burst windows and dangerous mechanics are manual.';
    p.opener=mobileSolo?
      ['Hold LMB + RMB for mobile fire damage while dodging.',
       "Use Element Enhancement and Delayed Explosion manually for a safe Hellfire burst; land Winter's Shackles immediately before fully charged Hellfire when its PvE boost is selected.",
       'If Wish has cooldown reset, press it after important attacks enter cooldown; use barriers before dangerous mechanics.']:
      ['Hold LMB + RMB while the boss stays in range and inside ground effects.',
       "Apply Element Enhancement, then coordinate Delayed Explosion / Winter's Shackles before a full Hellfire release within the short amplification window.",
       'With Wish cooldown reset equipped, press Wish after the major spells are on cooldown; stop ground automation when the boss moves.'];
    p.loop=mobileSolo?
      ['Keep mobile Q/E damage running while dodging.',
       'Pause RMB for full Hellfire charge and timed burst; do not spam Delayed Explosion.',
       'Cast ground spells only if the Nightmare boss remains in their area.']:
      ['Maintain Q repeatable damage and E ground uptime while the Conquest boss is stationary.',
       'Pause RMB during important boss mechanics and Hellfire charge.',
       'Use short offensive buffs manually when they will amplify real hits.'];
    p.hotbarNote=(mobileSolo?'Nightmare movement scenario: ':'Group PvE scenario: ')+
      chosen.label+'. Macro steps: '+p.macro.join(' + ')+
      (fireDifference===null?'':'. Fire-order difference in uncalibrated model: '+
        fireDifference.toFixed(2)+'%; this is not measured DPS')+
      '. Wish '+(wishAutomatic
        ?'is automatic only without the cooldown-reset Specialty.'
        :'is manual so you can coordinate burst or cooldown resets.')+
      ' In-game macro step order is not guaranteed, and movement / animation inputs are scenario estimates.';
  }
  const physicalHotkey=key=>key==='R'?quickUse2Bind:key;
  const displayKeyCopy=value=>quickUse2Bind==='T'?String(value).replace(/\bR\b/g,'T'):String(value);
  // R is the secondary default for LMB, NOT an extra basic attack in this
  // AION 2 mode layout. Clear that alias, then rebind Quick Use 2's T to R.
  $('quick-use-2-bind').value=quickUse2Bind;
  $('rotation-stack-bindings').textContent=`Q · E · ${quickUse2Bind}`;
  $('quick-use-2-help').textContent=quickUse2Bind==='R'
    ?'AION 2 defaults: Quick Use 1 = LMB / alternate R; Quick Use 2 = RMB / alternate T. Rebind Macro to RMB, first clear R from Quick Use 1, then map Quick Use 2 from T to R.'
    :'AION 2 defaults: Quick Use 1 = LMB / alternate R; Quick Use 2 = RMB / alternate T. Rebind Macro to RMB and keep Quick Use 2 on T. R stays the alternate for LMB unless you independently remove it.';
  $('rotation-control-status').textContent=quickUse2Bind==='R'
    ?'Configured for AION 2 mode: LMB = basic attack; RMB = in-game Macro; 1–8 = manual skills; Q/E/R = stack keys (Quick Use 2: T → R). Clear R as Quick Use 1 alternate before binding Quick Use 2.'
    :'AION 2 mode: LMB = basic attack; RMB = in-game Macro; 1–8 = manual skills; Q/E/T = stack keys (original Quick Use 2 binding).';
  // Leveling is a distinct, deliberately small combat setup, not an
  // endgame stack with unavailable skills deleted. It uses one macro step.
  if(levelingMode && typeof buildLevelingCombat==='function'){
    const plan=buildLevelingCombat(state.class,level,a.context,SKILL_UNLOCKS[state.class],
      activeStigmas().slice(0,levelReward().slots),m.stigma.levels,
      (name,option)=>specPicks(name,skillLevelBreakdown(name,m).withOwned).includes(option),
      a.pveObjective);
    // Do not overwrite the current-level, unlock-gated Sorcerer macro
    // with the endgame damage simulator's speculative Q/E/R layout. The
    // actual skills, Stigmas and mobile Specialties above are authoritative.
    $('rotation').classList.add('leveling-view');
    $('rotation-level').textContent='Lv '+level+' · starter combat';
    $('leveling-rotation').hidden=false;
    // Leveling is also a user-owned build. Allow manual editing at any
    // level without leaking locked skills into active stacks. The macro
    // snapshot is saved by journey+scenario and survives level-ups.
    let customized=false;
    if(typeof CustomMacroEditor!=='undefined'&&plan.macroUnlocked){
      const available=[...Object.entries(SKILL_UNLOCKS[state.class])
        .filter(([,unlocked])=>unlocked<=level).map(([name])=>name),
        ...activeStigmas().filter(name=>(m.stigma.levels[name]||0)>0)];
      const sourceStacks=plan.stacks.map(x=>({
        key:x.key,title:x.label,manual:!x.macro,skills:[...x.stack]
      }));
      const manual=Array.from({length:8},(_,i)=>{
        const entry=plan.manualKeys.find(k=>k.key===String(i+1));
        return [entry?.name?[entry.name]:[],
          entry?.tip||'Optional manual key','utility'];
      });
      const chosen=CustomMacroEditor.apply(sourceStacks,plan.steps,manual,
        plan.weave,available);
      customized=chosen.custom;
      if(customized){
        plan.stacks=chosen.stacks.map(x=>({
          key:x.key,label:x.title,macro:!x.manual,
          stack:[...x.skills],
          rows:x.skills.map((name,row)=>({name,row}))
        }));
        plan.steps=[...chosen.steps];
        plan.delays=[...chosen.delays];
        plan.manualKeys=chosen.hotbar.map(([skills],i)=>({
          key:String(i+1),name:skills[0]||null,
          tip:skills.length>1?'Multiple custom skills on this key':'Custom manual hotbar'
        }));
        plan.weave=chosen.weave||plan.weave;
        plan.key=plan.stacks.find(x=>x.macro)?.key||plan.key;
      }
    }
    $('leveling-rotation').innerHTML=renderLevelingCombatMarkup(plan,macroKey,quickUse2Bind);
    if(typeof CustomMacroEditor!=='undefined'&&plan.macroUnlocked){
      $('leveling-rotation').insertAdjacentHTML('afterbegin',customized
        ?'<p class="leveling-setup-warning">This is your saved, editable leveling macro. Locked skills are skipped without deleting them from the saved preset.</p>'
        :'<p class="leveling-setup-warning"><b>Suggested leveling layout only.</b> Your actual macro remains unassigned until you select Copy suggested macro or Start empty macro below.</p>');
      CustomMacroEditor.render();CustomMacroEditor.listen();
    }else $('custom-macro-editor').innerHTML='<p>In-game skill macros unlock at level 4. Your leveling selections remain editable afterward.</p>';
    return;
  }
  if(typeof GlobalCohortBenchmarks!=='undefined'){
    const ranks=Object.fromEntries(skillNames().map(name=>
      [name,skillLevelBreakdown(name,m).withOwned]));
    const specs=Object.fromEntries(skillNames().map(name=>
      [name,specPicks(name,ranks[name])]));
    const observed=GlobalCohortBenchmarks.examine({
      classId:state.class,effectiveSkills:ranks,
      selectedSpecialties:specs,characterGearRating:a.gearRating
    });
    const target=$('global-cohort-summary');
    if(observed.available){
      const top=observed.skillOverlaps.slice()
        .sort((x,y)=>y.observedUsedByPercent-x.observedUsedByPercent)
        .slice(0,6).map(x=>
          x.skill+' '+x.observedUsedByPercent+'% used'+
          (x.typicalSpecialties.length?
            ' (often '+x.typicalSpecialties.join('+')+')':''));
      target.textContent='A2Tools Global snapshot '+observed.snapshotDate+
        ' · '+observed.samples.toLocaleString()+' '+state.class+
        ' player samples · Median observed DPS '+
        Math.round(observed.medianDps).toLocaleString()+
        ' (middle half '+observed.middleHalfDps.map(v=>
          Math.round(v).toLocaleString()).join('–')+')'+
        ' · Cohort median CP '+observed.medianCombatPower.toLocaleString()+
        ' / GR '+observed.medianGearRating.toLocaleString()+
        '. Commonly observed skills: '+top.join(' · ')+
        '. Your chosen Specialty options exactly match the most common '+
        'observed combination on '+observed.matchesCommonSpecialties+
        ' of '+observed.skillOverlaps.length+' comparable skills. '+
        'These observations come from PvE boss fights ONLY (not Arena/Abyss PvP). They are not normalized DPS, '+
        'cast speed, action lock, or proof of optimization.';
    }else target.textContent=observed.reason;
  }
  const classActive=new Set(Object.values(data().skills).slice(0,12).map(s=>s.name));
  const unlockedClass=new Set([...classActive].filter(name=>!levelingMode||(SKILL_UNLOCKS[state.class][name]||1)<=level));
  const slots=levelingMode?levelReward().slots:4;
  const equippedStigmas=activeStigmas().slice(0,slots).filter(name=>(m.stigma.levels[name]||0)>0);
  const usableSkills=new Set([...unlockedClass,...equippedStigmas]);
  $('rotation-level').textContent=levelingMode?`Lv ${level} · ready to use`:`${main} Lv ${skillLevelBreakdown(main,m).withOwned} (with obtained boards)`;
  $('rotation-rule-title').textContent=levelingMode?`Your level ${level} combat loop`:displayKeyCopy(p.rule);
  $('rotation-rule-text').textContent=levelingMode?'The stacks and 1–8 keys below contain only skills available at this level. Add new skills as they unlock; keep charges, healing, movement and defensive timing manual.':p.summary;
  $('rotation').classList.toggle('leveling-view',levelingMode);$('leveling-rotation').hidden=!levelingMode;
  if(levelingMode){
    const available=masteryStages().map(([name])=>name).filter((name,i,all)=>unlockedClass.has(name)&&all.indexOf(name)===i),next=Object.entries(SKILL_UNLOCKS[state.class]).filter(([name,at])=>classActive.has(name)&&at>level).sort((x,y)=>x[1]-y[1])[0];
    $('leveling-rotation').innerHTML=`<span class="eyebrow">CURRENT LEVEL COMBAT</span><h3>Hold the weave and safe Macro</h3><p>Use <b>${esc(p.weave)}</b> on ${esc(weaveKey)} with the unlocked Macro stack while safe. Stop both for mechanics or urgent healing.</p><div class="leveling-rotation-grid"><div><b>Available priorities</b><span>${esc(available.slice(0,6).join(' · ')||p.weave)}</span></div><div><b>Stigma access</b><span>${slots?`${slots} slot${slots===1?'':'s'} · ${equippedStigmas.length?esc(equippedStigmas.join(' · ')):'No Stigma points assigned yet'}`:'First slot at level 22'}</span></div><div><b>Next attack unlock</b><span>${next?`Lv ${next[1]} · ${esc(next[0])}`:'Core class skills unlocked'}</span></div></div><div class="notice">This is your current-level setup. The hotbar and Macro below update when you change level or earned points. Skill order is a safe starting point; test timing and cancel windows in game.</div>`;
  }
  const fusionCharged=state.class==='spiritmaster'&&specPicks('Elemental Fusion',skillLevelBreakdown('Elemental Fusion',m).withOwned).includes(4);
  let stacks=p.stacks.filter(s=>(!levelingMode||!s.manual)&&(!fusionCharged||s.key!=='E')).map(s=>({...s,skills:s.skills.filter(name=>usableSkills.has(name))})).filter(s=>s.skills.length);
  if(!levelingMode&&typeof GlobalRotationPolicy!=='undefined'){
    // Normalise the suggested stacks against the actual playable skill
    // set. This keeps charge/defense/movement out, and moves always-ready
    // filler skills behind cooldown actions, preventing priority starvation.
    const clean=GlobalRotationPolicy.cleanSuggestedStacks(state.class,
      a.context,stacks,usableSkills);
    const byKey=new Map(clean.map(stack=>[stack.key,stack]));
    stacks=stacks.map(stack=>stack.manual?stack:byKey.get(stack.key))
      .filter(Boolean);
  }
  const chanterReset=state.class==='chanter'&&specPicks('Dark Crush',skillLevelBreakdown('Dark Crush',m).withOwned).includes(5);
  // Before cooldown removal, avoid spending two Dark Crush triggers in one window.
  if(state.class==='chanter'&&!chanterReset)stacks=stacks.map(s=>s.key==='E'?{...s,skills:s.skills.filter(name=>name!=='Impactful Crush')}:s).filter(s=>s.skills.length);
  const macroAdvice=typeof JointProgression!=='undefined'?
    JointProgression.adviseMacro({
      classId:state.class,context:a.context,objective:a.pveObjective,
      profile:{stacks,hotbar:p.hotbar},available:[...unlockedClass],
      stigma:equippedStigmas,
      levels:Object.fromEntries([...unlockedClass].map(name=>
        [name,skillLevelBreakdown(name,m).withOwned])),
      specialties:Object.fromEntries([...unlockedClass].map(name=>
        [name,specPicks(name,skillLevelBreakdown(name,m).withOwned)]))
    }):null;
  if(macroAdvice&&!levelingMode){
    const allowed=new Map(macroAdvice.stacks.map(stack=>[stack.key,stack.skills]));
    // Only prune unsafe automatic casts. Keep vetted conditional trigger order
    // and all manually controlled buffs, charges and defensive Stigmas intact.
    stacks=stacks.map(stack=>stack.manual?stack:{
      ...stack,skills:allowed.get(stack.key)||[]
    }).filter(stack=>stack.skills.length);
  }
  let macroSteps=p.macro.filter(key=>stacks.some(s=>s.key===key&&!s.manual));
  let displayedMacroSteps=macroSteps.map(physicalHotkey);
  let macroDelays=macroSteps.map(()=>10);
  let hotbar=p.hotbar.map(([skills,cue,tone])=>[[...skills],cue,tone]);
  if(state.class==='chanter'&&!chanterReset)hotbar[7]=[['Impactful Crush'],'Manual Dark Crush trigger until cooldown removal','attack'];
  // Reconcile manual Stigma keys for every context (including Group PvE),
  // not just Solo/PvP. An unequipped Stigma must never appear as usable.
  if(equippedStigmas.length){
    const chosen=equippedStigmas,missing=chosen.filter(name=>!p.stigmas.includes(name)&&!hotbar.some(([skills])=>skills.includes(name)));
    for(const slot of hotbar){const replaced=slot[0].some(name=>p.stigmas.includes(name)&&!chosen.includes(name));slot[0]=slot[0].map(name=>p.stigmas.includes(name)&&!chosen.includes(name)?missing.shift()||null:name).filter(Boolean);if(replaced){slot[1]=`${appIsPvpContext(a.context)?'PvP':a.context==='party'?'Group':'Solo'} Stigma · use manually`;slot[2]='defense'}if(!slot[0].length){slot[1]='Available for a matchup-specific skill';slot[2]='utility'}}
    for(const name of missing){const index=hotbar.findLastIndex(([skills])=>skills.length===0);const target=index>=0?index:hotbar.length-1;hotbar[target]=[[name],`${appIsPvpContext(a.context)?'PvP':a.context==='party'?'Group':'Solo'} Stigma · use manually`,'defense']}
  }
  // Do not advertise unequipped Stigmas in a manual slot.
  hotbar=hotbar.map(([skills,cue,tone])=>[skills.filter(name=>usableSkills.has(name)),cue,tone]);
  if(state.class==='sorcerer'&&!levelingMode&&!appIsPvpContext(a.context)&&
     typeof sorcererPveManualHotbar==='function'){
    // The old preset contained Fire Wall/Cold Storm in p.stigmas but
    // no manual buttons for them. When Solo intentionally removes R
    // from the macro, both could disappear from the player hotbar.
    // Use the ACTUAL equipped list and the ACTUAL filtered auto stacks.
    hotbar=sorcererPveManualHotbar(equippedStigmas,
      stacks.filter(s=>!s.manual).flatMap(s=>s.skills),usableSkills);
  }
  if(fusionCharged)hotbar[6]=[['Elemental Fusion'],'Fully charge when Four Elements is ready','attack'];
  if(levelingMode){
    // Keep the currently usable manual powers together on 1–8. Future skills
    // are omitted rather than shown as if a new player could bind them now.
    hotbar=hotbar.map(([skills,cue,tone])=>[skills.filter(name=>usableSkills.has(name)),cue,tone]).filter(([skills])=>skills.length);
    while(hotbar.length<8)hotbar.push([[],'Available for a future unlock','utility']);
  }
  if(levelingMode){
    stacks=[...stacks,...hotbar.flatMap(([skills,cue],i)=>skills.length>1?[{key:String(i+1),title:cue,skills,manual:true}]:[])];
  }else for(const stack of stacks)if(stack.manual&&/^[1-8]$/.test(stack.key))stack.skills=[...hotbar[Number(stack.key)-1][0]];
  // Apply recorded user setup AFTER optimizer safety pruning and Stigma/hotbar
  // reconciliation: no recommendation may silently overwrite a custom macro.
  if(!levelingMode && typeof CustomMacroEditor!=='undefined'){
    const edited=CustomMacroEditor.apply(stacks,macroSteps,hotbar,p.weave,usableSkills);
    stacks=edited.stacks;macroSteps=edited.steps;hotbar=edited.hotbar;
    p.weave=edited.weave;macroDelays=edited.delays;
    displayedMacroSteps=macroSteps.map(physicalHotkey);
  }
  $('rotation-gate').textContent=levelingMode?`Level ${level}: Macro uses only ${macroSteps.length?displayedMacroSteps.join(' then '):'the weave skill for now'}. ${slots?`${equippedStigmas.length} equipped Stigma skill${equippedStigmas.length===1?'':'s'} currently usable.`:'Stigmas open at level 22.'} ${level<16?'Defiance opens at level 16; reserve Space for it.':'Defiance is available on Space.'} Keep healing, charged attacks and defensive timing manual.`:state.class==='templar'&&appIsPvpContext(a.context)?p.rule:state.class==='templar'?`Judgment is Lv ${skillLevelBreakdown('Judgment',m).withOwned} with obtained boards. ${specPicks('Judgment',skillLevelBreakdown('Judgment',m).withOwned).includes(5)?'The cooldown-removal Specialty is selected, so the E stack can spend repeated Judgment casts during trigger windows.':'The cooldown-removal Specialty is not selected yet; expect a single Judgment cast for each available proc.'} The macro tries Judgment first within E. Fully charge Punishment manually, then use Doom Shield when that interaction is available; pause the held macro if it clips the charge or trigger.`:p.kind==='healer'?'Heals, toggles and emergency buttons remain manual. Use the macro only while the group is stable.':`Current first priority: ${main} Lv ${skillLevelBreakdown(main,m).withOwned} with obtained boards. Keep charged and movement skills on their own keys.`;
  const macroRanks=stacks.filter(stack=>!stack.manual).flatMap(stack=>stack.skills).map(name=>name in m.mastery.levels?`${name} Lv ${skillLevelBreakdown(name,m).withOwned} with obtained boards`:name in m.stigma.levels?`${name} Stigma Lv ${m.stigma.levels[name]}`:name);
  const cooldownSummary=(macroAdvice?.coverage||[]).filter(x=>x.seconds!==null)
    .slice(0,8).map(x=>`${x.name}: ${x.seconds===0?'no listed CD':x.seconds+'s base CD'}`);
  const cooldownEffects=typeof GlobalCooldownRules!=='undefined'?
    GlobalCooldownRules.fromBuild({
      classId:state.class,
      effectiveLevels:Object.fromEntries(skillNames().map(name=>
        [name,skillLevelBreakdown(name,m).withOwned])),
      specialties:Object.fromEntries(skillNames().map(name=>
        [name,specPicks(name,skillLevelBreakdown(name,m).withOwned)])),
      stigmaLevels:m.stigma.levels,equippedStigmas,
      specData:SPECS[state.class],stigmaData:STIGMAS[state.class]
    }):null;
  const effectsSummary=(cooldownEffects?.effects||[]).slice(0,8).map(rule=>{
    const action=rule.type==='base-reduction'?`reduces listed cooldown ${rule.seconds}s`:
      rule.type==='reduce'?`cuts ${rule.target} by ${rule.seconds}s`:
      rule.type==='reset'?`resets ${rule.target}`:
      rule.type==='remove'?`removes conditional skill cooldown`:
      `adjusts ${rule.target} cooldown`;
    const when=rule.event&&rule.event!=='conditional-use'?
      ` on ${rule.event}`:rule.type==='remove'?' (conditional use only)':'';
    return `${rule.skill}: ${action}${when}${rule.probability!==null&&rule.probability!==undefined?' · '+Math.round(rule.probability*100)+'% proc':''}`;
  });
  const roleInstructions=!appIsPvpContext(a.context)?
    RoleBuildGoals.info(state.class,a.pveObjective)?.manual:null;
  $('macro-rank-summary').textContent=`${roleInstructions?'Selected class role: '+roleInstructions+' ':''}Macro skill levels: ${macroRanks.join(' · ')}. ${cooldownSummary.length?'Global base cooldowns: '+cooldownSummary.join(' · ')+'. ':''}${effectsSummary.length?'Your selected cooldown interactions: '+effectsSummary.join(' · ')+'. ':''}Conditional resets and chances are not guaranteed. Cast, animation and macro timing still require valid Global or patch-compatible measurements.`;
  $('rotation-opener-title').textContent=appIsPvpContext(a.context)?'PvP engage':{party:'Group opener',solo:'Solo opener'}[a.context];
  const manualNow=hotbar.flatMap(([skills])=>skills),buffNow=hotbar.filter(([, ,tone])=>tone==='buff').flatMap(([skills])=>skills),healNow=hotbar.filter(([, ,tone])=>tone==='heal').flatMap(([skills])=>skills);
  const templarPvp=state.class==='templar'&&appIsPvpContext(a.context);
  const opener=levelingMode?[buffNow.length?`Use ${buffNow.slice(0,2).join(' and ')} before the pull when ready.`:'Approach a manageable target and watch its first attack.',`Hold ${weaveKey} (${p.weave}) with ${macroKey} to cycle ${displayedMacroSteps.join(' then ')||'your unlocked damage key'} while safe.`,healNow.length?`Keep ${healNow.slice(0,2).join(' and ')} available for recovery.`:manualNow.length?`Use ${manualNow.slice(0,2).join(' and ')} manually when their timing helps.`:'Add manual skills to 1–8 as they unlock.']:appIsPvpContext(a.context)?(templarPvp?p.opener.map(displayKeyCopy):['Approach with cover and keep your escape or control break available.','Open with a manual control or gap close after the opponent commits.','Use the damage macro only while your target is in range and you can safely finish the cast.']):p.opener.map(displayKeyCopy);
  const loop=levelingMode?[`Keep ${p.weave} and the unlocked Macro cycling during safe damage.`,healNow.length?'Release Macro to heal; restart it only when health is stable.':'Release Macro for enemy mechanics, movement, or a charge window.',level>=16?'Use Defiance on Space when control or a dangerous hit calls for it.':'Keep the manual keys visible as new powers unlock.']:appIsPvpContext(a.context)?(templarPvp?p.loop.map(displayKeyCopy):['Use manual control, defensive Stigmas and Defiance (Space) around enemy burst.','Weave your safe damage skills when the target is in range; stop the macro during a chase or disengage.','Keep a mobility or peel skill ready instead of spending every cooldown for damage.']):p.loop.map(displayKeyCopy);
  $('rotation-opener').innerHTML=numbered(opener);$('rotation-loop').innerHTML=numbered(loop);
  $('macro-bind').value=macroKey;$('weave-basic-key').textContent=weaveKey;$('weave-macro-key').textContent=macroKey;
  $('weave-guide').textContent=appIsPvpContext(a.context)?(state.class==='templar'&&a.context==='pvp-abyss-solo'?`Hold ${weaveKey} + ${macroKey} ONLY when connected in melee; manually tap Q when ready for Grapple → Executing Blade → Punishment, never as a held macro.`:`Tap ${weaveKey} + ${macroKey} only during safe pressure windows. Release the macro to move, peel, or answer an opponent's burst; manual control takes priority.`):`Hold ${weaveKey} (${p.weave}) with ${macroKey} (the in-game Macro bind) as your default safe-damage state. Press manual keys over the held loop; they take priority.`;
  $('rhythm-base-keys').textContent=`${weaveKey} + ${macroKey}`;
  $('rhythm-base-note').textContent=macroSteps.length?`Keep ${p.weave} held while Macro attempts ${displayedMacroSteps.join(' and ')}. Maintain this through safe damage uptime.`:`Use ${p.weave} alone until an unlocked damage skill can be added to Macro.`;
  $('rhythm-weave-note').textContent=levelingMode?`The 1–8 bar below contains ${manualNow.length} currently available manual power${manualNow.length===1?'':'s'}. Press healing, movement, charges and defenses yourself; release Macro when timing matters.`:appIsPvpContext(a.context)?(state.class==='templar'&&a.context==='pvp-abyss-solo'?p.hold:'Keep control, escape and defensive keys manual. Use the Stigmas tab for this PvP loadout; press the macro only for safe pressure.'):state.class==='templar'?'E handles Judgment and Pummel during safe uptime. Fully charge Punishment manually, follow with Doom Shield when ready, and time Shield of Protection for a blockable hit. Pause the macro if it interrupts that sequence.':p.kind==='healer'?'Press the needed 1–8 heal or support key; manual input wins. Shift fully to healing when the group is in danger.':'Press or hold a 1–8 skill at its cue. During safe uptime, keep the base held; manual input wins over the macro.';
  $('rhythm-pause-note').textContent=p.kind==='healer'?`Release ${macroKey} and ${weaveKey} for healing triage or mechanics. Restart both when damage is safe.`:`Release ${macroKey} to stop Macro; release ${weaveKey} too when all attacks must stop. Pause Macro if a charge gets clipped.`;
  $('hotbar-grid').innerHTML=hotbar.map(([skills,cue,tone],i)=>`<article class="hotbar-card tone-${esc(tone)}"><div class="hotbar-top"><span class="hotbar-number">${i+1}</span><small>${esc(tone)}</small></div><div class="hotbar-skills">${skills.length?skills.map(name=>`<span class="game-hotbar-entry">${gameSkillIconMarkup(state.class,name,'hotbar-game-icon')}<strong>${esc(name)}</strong></span>`).join(''):'<strong>Flex slot</strong>'}</div><p>${esc(cue)}</p></article>`).join('');
  $('hotbar-note').textContent=levelingMode?`Only unlocked skills appear here. Empty slots are free for future unlocks; update the layout when your level or Stigma points change. ${level>=16?'Defiance is on Space by default, shared with jump/glide.':'Defiance opens at level 16 and uses Space by default.'}`:`Defiance shares Space with jump/glide by default for every class; it does not consume a number-bar slot. Optional: turn on Separate Defiance Hotkey and give it a dedicated nearby key to avoid accidental glides. ${appIsPvpContext(a.context)?(state.class==='templar'&&a.context==='pvp-abyss-solo'?p.hotbarNote:'The 1–8 bar includes this PvP Stigma set. Place matchup-specific control and defense where your hand can reach them.'):state.class==='sorcerer'&&a.context==='solo'?'The 1–8 bar contains equipped Solo Stigmas not already automated. Keep Delayed Explosion and cooldown-reset Wish manual, ground attacks on stable targets, and full-charge Hellfire separate. Enable Skill Queue so macro key attempts are not lost during animations; macro delay does not shorten cast time.':a.context==='solo'?'The 1–8 bar includes the Solo Stigma set; keep its recovery and movement keys manual.':fusionCharged?'Elemental Fusion has a charge specialty at this level, so put it on 7 and remove it from macro E. Keep Wind Spirit on a secondary row.':displayKeyCopy(p.hotbarNote)}`;
  // One physical stack diagram is one hotbar KEY, not a list of sequential
  // actions. Draw the actual in-game position: row 3 at the TOP and row 0
  // (first attempted skill) at the BOTTOM. Previous UI inverted this.
  const macroColumns=stacks.filter(s=>!s.manual),
    manualColumns=stacks.filter(s=>s.manual);
  const drawStack=s=>`<div class="macro-stack ${s.manual?'macro-stack-manual':'macro-stack-auto'}" data-macro-key="${esc(physicalHotkey(s.key))}"><div class="stack-heading"><span class="keycap">${esc(physicalHotkey(s.key))}</span><div><strong>${esc(s.title)}</strong><small>${s.manual?'Press this key when needed':'Macro repeatedly presses this key'}</small></div></div>
   <div class="macro-priority-note">TOP · lower priority / fallback</div>
   <div class="macro-physical-stack" role="list" aria-label="Hotbar ${esc(physicalHotkey(s.key))} stack from top to bottom">
   ${s.skills.map((name,i)=>({name,row:i})).reverse().map(({name,row})=>`<div class="stack-row ${row===0?'macro-first':''}" role="listitem" data-row="${row}" data-skill="${esc(name)}"><b>Row ${row}</b><img class="macro-skill-art" src="${gameSkillIconUrl(state.class,name)}" alt="" loading="lazy" onerror="this.hidden=true"><span>${esc(name)}</span>${row===0?'<strong class="macro-first-tag">First tried</strong>':''}</div>`).join('')}
   </div><div class="macro-priority-note bottom">BOTTOM · Row 0 tried first</div></div>`;
  const stackHtml=[...macroColumns,...manualColumns].map(drawStack).join('');
  const script=`<div class="macro-stack macro-script"><div class="stack-heading"><span class="keycap">${esc(macroKey)}</span><div><strong>Macro key: ${esc(macroKey)}</strong><small>It presses stack keys, NOT individual skills.</small></div></div>
   ${displayedMacroSteps.map((key,i)=>`<div class="stack-row macro-step" data-macro-step="${i+1}"><b>Step ${i+1}</b><span>Press <strong class="macro-step-key">${esc(key)}</strong> · ${macroDelays[i]||10} ms input delay</span></div>`).join('')}
   <p class="macro-execution-note">While held, the in-game macro keeps trying these hotbar keys. The game can skip unavailable actions, and the timing/order is not guaranteed. Do not manually press each skill in sequence.</p></div>`;
  $('macro-stacks').innerHTML=stackHtml+script;
  if(typeof CustomMacroEditor!=='undefined'){
    CustomMacroEditor.render();CustomMacroEditor.listen();
  }
  const easyManual=hotbar.slice(0,4).map(([skills,cue],index)=>({key:index+1,skills,cue})).filter(entry=>entry.skills.length);
  const easyManualHtml=easyManual.map(entry=>`<div class="rotation-easy-manual" data-easy-key="${entry.key}"><kbd>${entry.key}</kbd><span><b>${esc(entry.skills.join(' / '))}</b><small>${esc(entry.cue)}</small></span></div>`).join('');
  const optionalStacks=manualColumns.filter(s=>!/^\d+$/.test(s.key)).map(s=>physicalHotkey(s.key)+' ('+s.title+')');
  $('rotation-quick-guide').innerHTML=`<h3>Easy setup · ${esc(p.name)}</h3>
   <p class="rotation-easy-headline">Most of your normal damage can use <b>two mouse buttons</b>. Your Macro is the in-game feature, not a third-party mouse script.</p>
   <div class="rotation-easy-buttons">
    <div class="rotation-easy-button"><span class="easy-large-key">${esc(weaveKey)}</span><span><strong>${esc(p.weave)}</strong><small>Hold for your repeat attack</small></span></div>
    <div class="rotation-easy-plus">+</div>
    <div class="rotation-easy-button"><span class="easy-large-key">${esc(macroKey)}</span><span><strong>In-game Macro</strong><small>Hold to press ${esc(displayedMacroSteps.join(' → ')||'no stacks unlocked')}</small></span></div>
   </div>
   <div class="rotation-quick-steps">
    <div><span class="rotation-quick-number">1</span><b>Build your damage column${macroColumns.length===1?'':'s'}</b>
     <p>In Skills (K), put the spells in the <b>${esc(macroColumns.map(s=>physicalHotkey(s.key)).join(' + '))}</b> stacks below. <strong>Row 0 at the bottom</strong> is tried first.</p></div>
    <div><span class="rotation-quick-number">2</span><b>Bind the in-game Macro hotkey</b>
     <p>In Skills (K) → Macro, add ${macroSteps.length} step${macroSteps.length===1?'':'s'}: <b>${esc(displayedMacroSteps.join(' → '))}</b>. Set step delays as shown above. Then bind Macro to <b>${esc(macroKey)}</b> in Settings → Key Settings → General.</p></div>
    <div><span class="rotation-quick-number">3</span><b>Play with just a few buttons</b>
     <p><strong>Hold ${esc(weaveKey)} + ${esc(macroKey)}</strong> during safe damage. Press manual keys (shown below) when useful. Release Macro to charge a spell, heal or move.</p></div>
   </div>
   <div class="rotation-easy-manual-area"><h4>Other powers — press only when needed</h4>
    <div class="rotation-easy-manual-grid">${easyManualHtml||'<p>Keep movement and recovery abilities accessible.</p>'}</div>
    ${optionalStacks.length?'<p class="rotation-easy-optional">Also available manually: '+esc(optionalStacks.join(' · '))+'. These are NOT extra Macro steps.</p>':''}
   </div>
   <p class="rotation-quick-caveat">You do <b>not</b> have to press ${esc(displayedMacroSteps.join(' and '))} repeatedly: the Macro does that. It cannot guarantee the order of actual casts; charged, defensive, healing and situational spells stay manual. This guide is for AION 2 control mode with RMB reserved for Macro. Test on a training target and adjust if needed.</p>`;
  $('setup-list').innerHTML=[`Select AION 2 control mode. Set Quick Use 1 to LMB and clear its secondary R binding. Set Quick Use 2 to ${quickUse2Bind} (${quickUse2Bind==='R'?'remapped from the default T':'original T'}). In Settings (O) → Key Settings → General → Macro, bind ${macroKey} (RMB recommended).`,`Put ${p.weave} on ${weaveKey}. Set currently available manual powers on 1–8 as shown.${levelingMode&&level<16?' Defiance unlocks at level 16.':' Defiance is on Space by default, shared with jump/glide; a separate Defiance key is optional.'}`,`Skills (K): make ${macroSteps.length?`the ${displayedMacroSteps.join(' and ')} stack${macroSteps.length===1?'':'s'}`:'a safe damage stack after the next unlock'}. Add only those hotbar keys to Macro, in order with your configured delays.`,`Hold ${weaveKey} and ${macroKey} through safe damage, pressing or holding 1–8 at their cues. Manual input takes priority. Release ${macroKey} to stop Macro, and ${weaveKey} too when all attacks must stop.`].map(x=>`<li>${esc(x)}</li>`).join('');
  // Use the actual post-optimizer hotbar, not legacy static profile.manual
  // descriptions that could falsely claim a timed buff is still automatic.
  const useActualManual=state.class==='sorcerer'&&!levelingMode&&!appIsPvpContext(a.context);
  $('manual-keys').innerHTML=levelingMode?hotbar.flatMap(([skills,cue],i)=>skills.length?[`<div class="manual-key"><b>${i+1} · ${esc(skills.join(' / '))}</b><small>${esc(cue)}</small></div>`]:[]).join('')+(level>=16?'<div class="manual-key"><b>Space · Defiance</b><small>Break control or answer danger manually.</small></div>':''):
    useActualManual?hotbar.flatMap(([skills,cue],i)=>skills.length?[`<div class="manual-key"><b>${i+1} · ${esc(skills.join(' / '))}</b><small>${esc(cue)}</small></div>`]:[]).join(''):
    p.manual.map(v=>`<div class="manual-key"><b>${esc(v.split(' — ')[0])}</b><small>${esc(v.split(' — ')[1]||'Manual timing')}</small></div>`).join('');
  if(!levelingMode&&a.buildMode==='custom'&&!macroSteps.length){
    $('rotation-quick-guide').innerHTML='<h3>No macro assigned</h3><p>This build has no active macro steps. Use <b>Start empty macro</b> to design your own stacks and hotbar, or <b>Copy suggested macro</b> to begin with an editable recommendation. Neither option edits Mastery, Stigmas or Daevanion selections.</p>';
    $('setup-list').innerHTML='<li>No macro steps assigned. Use the editable macro panel to create your own in-game key sequence.</li>';
  }
  renderRotationSkillCoverage(m,p,stacks,hotbar,physicalHotkey);
}
function renderBoards(m){
  const a=account(),nodes=nodeMap(),actual=obtainedNodes(),isAz=state.board==='Azphel',isAriel=state.board==='Ariel',group=isAz?'azphel':isAriel?'ariel':'crystals',crystalBudget=isAz?(a.azphel||0):isAriel?(a.ariel||0):budget('crystals'),route=plannedRoute(group),plan=isAz?m.azphel:isAriel?m.ariel:m.boards,steps=routeSteps(route,nodes),pendingSteps=steps.filter(x=>!actual.has(x.id)),queue=new Map(pendingSteps.slice(0,16).map((x,i)=>[x.id,i+1])),boardNext=pendingSteps.find(x=>x.board===state.board);
  $('board-icon-source').href=`https://aion2data.com/daevanion/${state.class}`;
  for(const [id,on] of [['board-mode-recommended',!customMode()],['board-mode-custom',customMode()]]){$(id).classList.toggle('active',on);$(id).setAttribute('aria-pressed',String(on))}
  $('custom-board-tools').hidden=!customMode();$('custom-board-status').textContent=customMode()?boardEditNotice:'';
  $('global-route-heading').textContent=customMode()?'Your custom plan · all four PvE boards':isLeveling()?`Level ${currentLevel()} · unlocked PvE boards`:'All four PvE boards · route overview';
  $('board-section-description').textContent=customMode()
    ? 'Single-click any node to preview its effects. Double-click a purchasable node to mark it obtained; use Edit selected node to change your custom planned path.'
    : isLeveling()
      ? `This is one progression route toward fresh 45; only boards unlocked by level ${currentLevel()} are shown. Some crystals may be banked for future unlocks to avoid Kinah-paid respecs. Blue rings are recommended, gold rings are obtained.`
      : 'Single-click to preview a node. Double-click to mark it obtained; blue rings show the stable recommended path, gold rings show actual purchases. Planned amounts stay in each board tab.';
  renderGlobalBoardRoute(m,nodes);
  const arielEligibility=arielAccess(a.gearRating,a.ariel,currentLevel());
  $('ariel-access-hint').textContent=arielEligibility.message;
  // Keep board tabs and their planned allocation exactly as before.
  $('board-spent').textContent=`${m.boards.spent}/${budget('crystals')} base PvE · ${m.ariel.spent}/${a.ariel||0} Ariel · ${m.azphel.spent}/${a.azphel||0} Azphel`;
  const crystalSpent=obtainedCrystalSpend(group);
  $('board-crystal-value').textContent=`${crystalSpent} / ${crystalBudget}`;
  $('board-crystal-remaining').textContent=`${Math.max(0,crystalBudget-crystalSpent)} remaining`;
  $('board-crystal-counter').classList.toggle('completed',crystalBudget>0&&crystalSpent>=crystalBudget);
  $('board-crystal-counter').querySelector('.board-crystal-tracker-copy b').textContent=isAz?'Azphel crystals spent':isAriel?'Ariel crystals spent':'PvE crystals spent';
  $('board-crystal-counter').querySelector('.board-crystal-tracker-copy small').textContent=isAz?'Obtained Azphel nodes · separate PvP budget':isAriel?'Obtained Ariel nodes · separate PvE budget':'Actual obtained tiles across all four original PvE boards';
  $('board-purchase-notice').hidden=!boardPurchaseNotice;
  $('board-purchase-notice').textContent=boardPurchaseNotice;
  const wanted=isAriel?[['PvEAmplifyDamage','PvE Damage Boost'],['BossNpcAmplifyDamage','Boss Damage Boost'],['PvEDecreaseDamage','PvE Damage Tolerance'],['BossNpcDecreaseDamage','Boss Damage Tolerance']]:isAz?[['PvPAmplifyDamage','PvP Damage Boost'],['PvPDecreaseDamage','PvP Damage Tolerance'],['AbnormalResistance','Status Resist'],['PvPAddDamage','PvP Attack']]:profile().kind==='healer'?[['Defense','Defense'],['HPMax','Max HP'],['CombatSpeed','Combat Speed'],['CoolTimeDecrease','Cooldown Reduction']]:[['AmplifyAllDamage','Damage Boost'],['DecreaseDamage','Damage Tolerance'],['CombatSpeed','Combat Speed'],['CoolTimeDecrease','Cooldown Reduction']];
  const shownEffects=isAz?m.azphelEffects:isAriel?m.arielEffects:m.effects;
  $('board-summary').innerHTML=wanted.map(([key,label])=>{const meta=data().stats[key],v=shownEffects.stats[key]||0;return `<div><b>+${v/(meta?.div||1)}${meta?.pct?'%':''}</b><span>${label}</span></div>`}).join('');
  const available=allBoards();
  $('board-tabs').innerHTML=available.map(b=>`<button type="button" data-board="${b.name}" class="${state.board===b.name?'active':''}" ${boardOpen(b.name)?'':`disabled title="Opens at level ${BOARD_UNLOCKS[b.name]}"`}>${b.name}<small>${boardOpen(b.name)?`${(b.name==='Azphel'?m.azphel:b.name==='Ariel'?m.ariel:m.boards).perBoard[b.name]} / ${b.totalCost}`:`Opens Lv ${BOARD_UNLOCKS[b.name]}`}</small></button>`).join('');
  $('route-slider').max=crystalBudget;state.preview=Math.min(state.preview,crystalBudget);$('route-slider').value=state.preview;$('route-slider-value').textContent=state.preview;
  const preview=boardPlan(state.preview,group),board=available.find(b=>b.name===state.board),grid=new Map(board.nodes.map(n=>[`${n[1]}:${n[2]}`,n]));let html='';
  const boardSteps=steps.filter(x=>x.board===state.board),boardMarked=boardSteps.filter(x=>actual.has(x.id)).length,boardPlanned=boardSteps.filter(x=>preview.owned.has(x.id)).length;
  const recommendedTiles=new Set(routeSteps(route,nodes).filter(x=>x.total<=crystalBudget).map(x=>x.id));
  $('board-map-title').textContent=`${state.board} · choose tiles on the board`;
  $('board-map-progress').textContent=(isAriel?arielEligibility.message+' ':'')+`${boardPlanned} planned on this board · ${boardMarked} recommended tiles obtained. Single-click previews · double-click marks gold · your blue path stays fixed until your crystals are spent.`;
  for(let r=1;r<=15;r++)for(let c=1;c<=15;c++){const n=grid.get(`${r}:${c}`);if(!n){html+='<span></span>';continue}const planned=preview.owned.has(n[0])||n[5]===0,obtained=actual.has(n[0]),order=queue.get(n[0]),kind=n[5]===0?'start':n[5]===4?'unique':typeof n[6]?.[0]?.[0]==='number'?'skill':'stat';html+=`<button type="button" class="node ${kind} ${planned?'planned':''} ${recommendedTiles.has(n[0])?'recommended board-suggested':''} ${obtained?'obtained':''} ${order?'queued':''} ${order&&!planned?'queued-later':''} ${boardNext?.id===n[0]?'next':''} ${state.node===n[0]?'selected':''}" data-node="${n[0]}" title="${esc(effectText(n))}${order?` · upcoming click ${order} across boards`:''}${n[5]&&boardOpen(state.board)?' · click to preview · double-click to mark obtained':''}" aria-label="${esc(effectText(n))}; row ${r}, column ${c}; ${obtained?'obtained':planned?'planned':'later'}${order?`; upcoming click ${order}`:''}" aria-pressed="${customMode()?!!planned:obtained}" ${boardOpen(state.board)?'': 'disabled'}>${nodeVisual(n)}${order?`<span class="queue-badge" aria-hidden="true">${order}</span>`:''}</button>`}
  $('board-grid').innerHTML=html;const selected=state.node&&nodes.get(state.node)?.board===state.board?nodes.get(state.node).node:null;
  $('selected-node').innerHTML=selected?`<div class="selected-icon">${nodeVisual(selected)}</div><div><strong>${esc(effectText(selected))}</strong><small>Row ${selected[1]}, column ${selected[2]} · ${selected[5]} crystal${selected[5]===1?'':'s'} · ${selected[5]===0?'Start node':actual.has(selected[0])?'Obtained':preview.owned.has(selected[0])?'Planned within budget':'Unplanned'}. ${selected[5]?'Single-click previews; double-click the tile to '+(actual.has(selected[0])?'unmark':'mark')+' obtained.':''}</small></div>`:`<strong>${state.board}</strong><small>${boardOpen(state.board)?customMode()?'Click a connected tile to plan it. Numbered badges show the order of your next selected tiles.':'Blue ring = recommended route · gold ring = obtained tile. Single-click to preview its effect; double-click to toggle obtained. The recommendations stay fixed until your total crystals have been spent.':`Locked until level ${BOARD_UNLOCKS[state.board]}. Nodes become selectable then.`}</small>`;
  $('selected-node-obtained').hidden=!selected||selected[5]===0;
  $('selected-node-obtained').textContent=selected&&actual.has(selected[0])?'Unmark tile obtained':'Mark tile obtained';
  const boardSkills={},boardStats={};for(const n of board.nodes){if(!preview.owned.has(n[0]))continue;for(const [key,value] of n[6]){if(typeof key==='number'){const name=data().skills[key]?.name||String(key);boardSkills[name]=(boardSkills[name]||0)+value}else boardStats[key]=(boardStats[key]||0)+value}}
  $('board-effect-intro').textContent=boardOpen(state.board)?`${state.board} projected totals from the planned route at ${state.preview} crystals. Gold nodes are those you marked obtained.`:`${state.board} opens at level ${BOARD_UNLOCKS[state.board]}. This board has no purchasable path yet.`;
  const statLabel={FixingDamage:'Attack Bonus',Defense:'Defense Bonus',HPMax:'HP',MPMax:'MP'};
  const skillRows=Object.entries(boardSkills).map(([name,value])=>[name,`+${value}`]);
  const statRows=Object.entries(boardStats).map(([key,value])=>{const meta=data().stats[key];return [statLabel[key]||meta?.name||key,`+${value/(meta?.div||1)}${meta?.pct?'%':''}`]});
  const effectGroup=(label,rows)=>rows.length?`<h4>${label}</h4>${rows.map(([name,value])=>`<div><span>${esc(name)}</span><b>${esc(value)}</b></div>`).join('')}`:'';
  $('board-effect-list').innerHTML=skillRows.length||statRows.length?effectGroup('Skill levels',skillRows)+effectGroup('Stats',statRows):'<span class="empty">No planned effects yet.</span>';
  let spent=0,number=0,boardSpent=0;const rows=[];for(const x of route){const n=nodes.get(x.id).node;spent+=n[5];if(x.board!==state.board)continue;number++;if(spent<=state.preview)boardSpent+=n[5];rows.push({number,spent,cost:n[5],label:effectText(n),id:x.id,goal:x.goal,row:n[1],col:n[2]})}
  $('purchase-intro').textContent=`${boardSpent} ${isAz?'Azphel':'PvE'} crystals on ${state.board} at preview ${state.preview}. Click a purchase to locate it on the grid.`;
  $('purchase-list').innerHTML=rows.map(x=>`<button type="button" data-purchase="${x.id}" class="purchase ${x.spent<=state.preview?'current':''} ${actual.has(x.id)?'obtained':''}"><span class="n">${x.number}.</span><span class="route-step-icon">${nodeVisual(nodes.get(x.id).node)}</span><span>${esc(x.label)}<small>r${x.row} · c${x.col} · total ${x.spent}${x.goal&&x.goal!==x.id?` · leads to ${esc(effectText(nodes.get(x.goal).node))}`:''}${actual.has(x.id)?' · obtained':''}</small></span><span class="c">${x.cost} ✧</span></button>`).join('');
  const priority=new Set(masteryStages().slice(0,12).map(x=>x[0]));let total=0;const upcoming=[];for(const x of route){const n=nodes.get(x.id).node;total+=n[5];if(total<=plan.spent)continue;if(n[5]===4||typeof n[6]?.[0]?.[0]==='number'&&priority.has(data().skills[n[6][0][0]]?.name))upcoming.push({total,board:x.board,label:effectText(n)});if(upcoming.length>=5)break}
  $('board-next-heading').textContent=customMode()?'Your custom route':'Next key nodes';
  $('board-next').innerHTML=customMode()?`<p>${boardSteps.length} tiles selected on ${state.board}. ${crystalBudget-plan.spent} ${isAz?'Azphel':'PvE'} crystals remain unassigned. Select a connected tile to extend your plan.</p>`:upcoming.length?upcoming.map(x=>`<div class="next-unlock"><strong>${x.total} total</strong><span>${x.board}: ${esc(x.label)}</span></div>`).join(''):'<p>All key nodes on this route are funded.</p>';
  const method=isAriel?'Ariel uses a connected heuristic PvE/boss-stat route. Exact server-optimal purchase order is unverified.':isAz?ROUTES[state.class].methods.azphel:ROUTES[state.class].methods[appIsPvpContext(a.context)?'pvp':a.context];
  const cpRoute=profile().kind!=='healer'&&Number(a.goalTarget)>0;
  const cpBasis=cpRoute?(liveRouteBasis?.baseCp===null?'Your gear is not recorded fully enough for CP calibration, so this route follows class/context mechanics without CP weighting.':'A complete recorded loadout can give a secondary CP-goal influence after class/context priorities.'):'The route follows researched class and context priorities using only gear bonuses you entered.';
  $('route-footnote').textContent=isLeveling()&&!customMode()
    ?'One connected fresh-45 target (136 baseline PvE crystals plus extras already earned). Purchases follow board unlocks and earned points. Gold tiles remain committed; crystals may be saved for future unlocks instead of wasting Kinah on resets. Level-ups and equipment changes do not automatically reshuffle this route. Explicit recalculation, changed role or increased future budget may update remaining blue tiles.'
    :customMode()?`Custom mode uses the connected tiles you selected, in click order. Raising your crystal total lets you add more; lowering it makes later tiles unfunded until the budget returns. Marked obtained tiles are recorded separately from planned tiles. Azphel has its own currency and no skill levels.`:`${method}. The recommended path remains fixed through the current crystal-spending cycle and refreshes after your total is marked obtained; switching class/context or unlocking new boards starts a new cycle. No equipment is assumed. Each crystal total funds a prefix; save crystals when the next tile costs more than you have. ${cpBasis} Marked tiles are carried into the route first, using connecting nodes where needed. This is an approximate scoring model, not a proven combat optimum. Azphel has its own currency and no skill levels.`;
  const weights=isAz||isAriel?{skills:{},stats:activeWeights()?.stats||{}}:activeWeights();
  const topSkills=Object.entries(weights.skills||{}).sort((x,y)=>y[1]-x[1]).slice(0,3).map(x=>x[0]);
  const topStats=Object.entries(weights.stats||{}).filter(([key])=>isAz?key.startsWith('PvP')||key.startsWith('Abnormal'):isAriel?key.startsWith('PvE')||key.startsWith('Boss'):!key.startsWith('PvP')).sort((x,y)=>y[1]-x[1]).slice(0,3).map(([key])=>data().stats[key]?.name||key);
  const boardPurpose={Ariel:'PvE damage, boss attack and defensive bonuses add to character progression.',Nezekan:'Combat Speed and Cooldown Reduction corners support faster actions; inner branches give early skill ranks.',Zikel:'Damage Boost and Damage Tolerance corners trade offensive pressure against damage taken.',Vaizel:'Critical Damage Boost and Critical Damage Tolerance support burst and burst defense.',Triniel:'Multi-Hit Chance and Multi-Hit Resist support repeated hits and defense.',Azphel:'PvP Damage Boost, PvP Damage Tolerance and status resistance are the dedicated PvP gains.'};
  const bought=rows.filter(x=>x.spent<=state.preview&&x.cost>=2).slice(-3).map(x=>x.label);
  const nextRows=rows.filter(x=>x.spent>state.preview).slice(0,2).map(x=>x.label);
  const previewEffects=effects(preview.owned),bonusFromGear=!isAz?gearSkillLevels():{};
  const breakpointNames=Object.entries(weights.skills||{}).sort((x,y)=>y[1]-x[1]).slice(0,4).map(x=>x[0]);
  const breakpointCheck=!isAz&&!isAriel?breakpointNames.map(name=>{const boardBonus=previewEffects.skills[name]||0,level=Math.min(40,(m.mastery.levels[name]||1)+boardBonus+(a.gear[name]||0)+(bonusFromGear[name]||0));const nextGate=[12,16].find(gate=>gate>level);return `${name}: +${boardBonus} board → effective ${level}${nextGate?` (${nextGate-level} to ${nextGate})`:''}`}).join(' · '):'';
  const routeSource=`Scored from Global node effects, your CP goal and recorded build, plus rotation, healing, and survival priorities. ${cpBasis} No creator route is copied. This is a heuristic, not measured DPS or a proven optimum.`;
  $('board-rationale').innerHTML=customMode()?`<h3>Your ${esc(state.board)} path</h3><p>You selected ${boardSteps.length} connected tiles here. ${boardPlanned} are funded at the preview budget. The colored board tiles and purchase order show your own route.</p><p><b>How to edit:</b> Click a tile touching your selected path. Remove branch-end tiles before an earlier tile that supports them. Mark obtained from the selected tile panel.</p><p><b>Effects:</b> Mastery uses the funded custom skill nodes. Your selected plan is saved with this class and included in a share link.</p>`:`<h3>Why this ${esc(state.board)} path?</h3><p><b>${esc({party:'Group PvE',solo:'Solo',pvp:'PvP'}[a.context])}:</b> ${esc(boardPurpose[state.board])}</p><p><b>Priority skills:</b> ${esc(topSkills.join(', ')||'Azphel has no skill nodes')}. <b>Priority stats:</b> ${esc(topStats.join(', '))}.</p><p><b>At ${state.preview} crystals:</b> ${esc(bought.join(' · ')||'follow the connected approach to the first key node')}.</p>${breakpointCheck?`<p><b>Across all four boards at ${state.preview} crystals:</b> ${esc(breakpointCheck)}. Effective levels include planned Mastery and entered gear bonuses.</p>`:''}<p><b>Next on this board:</b> ${esc(nextRows.join(' → ')||'this board is fully planned')}.</p><p><b>Route basis:</b> ${esc(method)}. ${esc(routeSource)}</p><a href="${esc(data().sources.nodes)}" target="_blank" rel="noopener noreferrer">Check the Global board data ↗</a>`;
}
function titleName(t,faction){return typeof t.name==='string'?t.name:t.name[faction]}
const TITLE_BY_NAME=new Map(TITLE_CATALOG.map(t=>[t.name.toLowerCase(),t]));
const TITLE_BY_ID=new Map(TITLE_CATALOG.map(t=>[t.id,t]));
function titleKey(t,faction){return TITLE_BY_NAME.get(titleName(t,faction).toLowerCase())?.id||t.id}
function titleOwned(t,owned,faction){return !!(owned[titleKey(t,faction)]||owned[t.id])}
function eligibleTitle(t,faction){return t.faction==='Both factions'||t.faction.toLowerCase()===faction}
function titleScore(t,slot,context){
  const s=t.equip||'',n=(pattern)=>Number((s.match(pattern)?.[1]||'0').replace(/,/g,'')),pvp=appIsPvpContext(context),tank=state.class==='templar',healer=profile().kind==='healer';
  if(slot==='Attack')return (pvp?n(/PvP Damage Boost \+([\d.]+)%/)*140:n(/PvE Damage Boost \+([\d.]+)%/)*140)+n(/(?:^|, )Damage Boost \+([\d.]+)%/)*95+n(/Attack Bonus \+([\d.]+)/)*2+n(/Critical Hit \+([\d.]+)/)*.4+n(/PvP Attack \+([\d.]+)/)*2;
  if(slot==='Defense')return n(/Boss Damage Tolerance \+([\d.]+)%/)*(tank&&!pvp?160:55)+n(/PvE Damage Tolerance \+([\d.]+)%/)*(pvp?15:100)+n(/PvP Damage Tolerance \+([\d.]+)%/)*(pvp?150:10)+n(/(?:^|, )Damage Tolerance \+([\d.]+)%/)*90+n(/HP \+([\d,]+)/)*.08+n(/Defense Bonus \+([\d,]+)/)*.23+n(/Block \+([\d,]+)/)*.3;
  return n(/Cooldown Reduction \+([\d.]+)%/)*(healer?115:90)+n(/Combat Speed \+([\d.]+)%/)*75+n(/HP \+([\d,]+)/)*(tank||healer?0.1:0.05)+n(/Move Speed \+([\d.]+)%/)*25+n(/Stamina \+([\d,]+)/)*.05;
}
function titlePriority(slot){
  if(slot==='Attack')return ['unbound','guardian','nice','cube'];
  if(slot==='Defense')return state.class==='templar'?['rule','dominator','saint','hello']:['dominator','saint','rule','hello'];
  return state.class==='templar'||profile().kind==='healer'?['through','closet','episode','legion']:['closet','through','episode','legion'];
}
function renderTitles(){
  const a=account(),owned=a.titlesOwned ||= {},faction=a.faction==='asmodian'?'asmodian':'elyos';
  $('faction-select').value=faction;
  const count=TITLE_CATALOG.filter(t=>owned[t.id]&&eligibleTitle(t,faction)).length;
  $('titles-count').textContent=`${count} earned · ${TITLE_CATALOG.length} titles listed`;
  $('titles-role-note').textContent=appIsPvpContext(a.context)?'PvP: favor PvP Damage Boost, PvP Damage Tolerance and escape or cooldown uptime; equip picks use a simple effect heuristic, so compare the matchup.':state.class==='templar'?'Templar: prioritize boss tolerance and a cooldown/HP Other title while retaining an Attack title for threat and damage.':profile().kind==='healer'?'Healer: the Attack title supports damage between heals; Defense and Other improve survival and cooldown uptime. These titles do not directly add a verified heal multiplier.':'Damage class: the Attack slot is your PvE damage title; Defense and Other preserve uptime and survivability.';
  const previews=[];
  $('title-grid').innerHTML=['Attack','Defense','Other'].map(slot=>{
    const priority=titlePriority(slot),items=priority.map(id=>TITLES.find(t=>t.id===id)),available=TITLE_CATALOG.filter(t=>t.slot===slot&&eligibleTitle(t,faction)&&owned[t.id]);
    const pick=available.sort((x,y)=>titleScore(y,slot,a.context)-titleScore(x,slot,a.context))[0];
    const bestCurated=items.find(t=>titleOwned(t,owned,faction));
    const pickIndex=bestCurated?priority.indexOf(bestCurated.id):priority.length;
    const upgrade=items.slice(0,pickIndex).reverse().find(t=>!titleOwned(t,owned,faction));
    const collection=items.slice().reverse().find(t=>!titleOwned(t,owned,faction));
    const next=upgrade||collection;
    previews.push(`${slot}: ${pick?pick.name:'none marked earned'}`);
    return `<article class="title-column"><div class="title-slot">${slot} slot</div><h3>${pick?esc(pick.name):'No earned title marked'}</h3><p class="title-current">${pick?`Equip now · ${esc(pick.equip)}`:'Mark a title below or in the full catalog when earned.'}</p><div class="title-next"><b>${upgrade?pick?'Next path upgrade':'First path title':next?'Next collection':'Path complete'}</b><span>${next?`${esc(titleName(next,faction))} · ${esc(next.earn)}`:'Every title on this suggested path is marked earned.'}</span></div><div class="title-options">${items.slice().reverse().map(t=>`<div class="title-option ${titleOwned(t,owned,faction)?'earned':''}"><label><input type="checkbox" data-title="${esc(titleKey(t,faction))}" data-legacy-title="${t.id}" ${titleOwned(t,owned,faction)?'checked':''}><strong>${esc(titleName(t,faction))}</strong></label><small><b>Equipped:</b> ${esc(t.equip)}</small><small><b>Owned:</b> ${esc(t.owned)}</small><small><b>Earn:</b> ${esc(t.earn)}</small><a href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">Check source ↗</a></div>`).join('')}</div></article>`
  }).join('');
  $('title-preview').textContent=`${previews.join(' · ')}. Every earned collection effect stays active. Search all ${TITLE_CATALOG.length} titles in the Titles tab.`;
  // Hundreds of searchable title cards are irrelevant while changing a
  // build role on the workspace. Mount them only when the Titles tab is open.
  if(state.tab==='titles')renderTitleCatalog();
}
function renderTitleCatalog(){
  const a=account(),owned=a.titlesOwned||{},query=state.titleSearch.trim().toLowerCase();
  $('title-search').value=state.titleSearch;$('title-slot-filter').value=state.titleSlot;$('title-owned-filter').value=state.titleOwnership;$('title-faction-filter').value=state.titleFaction;
  const items=TITLE_CATALOG.filter(t=>{
    if(state.titleSlot!=='all'&&(t.slot||'Cosmetic')!==state.titleSlot)return false;
    if(state.titleOwnership==='owned'&&!owned[t.id]||state.titleOwnership==='unowned'&&owned[t.id])return false;
    if(state.titleFaction==='character'&&!eligibleTitle(t,a.faction))return false;
    return !query||[t.name,t.group,t.grade,t.faction,t.slot||'Cosmetic',t.equip,t.owned,t.source].some(v=>String(v).toLowerCase().includes(query));
  });
  $('title-catalog-count').textContent=`Showing ${items.length} of ${TITLE_CATALOG.length} Global titles`;
  $('title-catalog-list').innerHTML=items.length?items.map(t=>`<article class="catalog-title ${owned[t.id]?'earned':''}"><label><input type="checkbox" data-catalog-title="${esc(t.id)}" ${owned[t.id]?'checked':''} aria-label="Earned ${esc(t.name)}"><strong>${esc(t.name)}</strong></label><div class="catalog-badges"><span>${esc(t.slot||'Cosmetic')}</span><span>${esc(t.grade)}</span><span>${esc(t.faction)}</span><span>${esc(t.group)}</span></div><p><b>Equipped:</b> ${esc(t.equip)} <b>Owned:</b> ${esc(t.owned)}</p><small><b>Earn:</b> ${esc(t.source)} · <a href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">source ↗</a></small></article>`).join(''):'<p class="empty">No titles match those filters.</p>';
}
function renderSources(){
  const d=data(),p=profile(),firstSkill=Object.values(d.skills)[0];const cards=[
    ['Global service scope','Daeva Architect uses Global client data across Global regions. Taiwan and Korea have separate clients and progression rules; their items and point tables are outside this planner.',`https://aion2.gg/guides/global-vs-asia`,'Compare client rules'],
    ['Searchable Global equipment',`${GEAR_CATALOG.items.length} equipment, Arcana and wing entries from Aion2Data Global client ${GEAR_CATALOG.clientVersion}, retrieved ${GEAR_CATALOG.retrieved}. Item icons use game asset paths; live tooltips show base values. Newer Global patch items may be absent until the index is refreshed. Record your own soul binding and skill rolls. Game art © NCSOFT.`,`https://aion2data.com/creators`,'Open reuse and data source'],
    ['Gear sockets and Theostones','Global item tooltips list stone and Theostone sockets. The editor uses those counts when available and lets you record the stone, rolled stat and value. Weapons and guards can carry one Theostone at Epic or Unique grade; identical effects do not stack. Valid stone rolls add a conservative amount to the planner’s approximate CP estimate.',`https://metabot.gg/en/aion-2/guides/gear-enhancement-guide`,'Open Global socket rules'],
    ['Levels 1–45 point table','The Global client level table grants 29 Stigma points through level 45, and the required third Ascension quest adds one Stigma Shard, giving 30 at fresh 45. The planner includes this quest point from level 22. Other earned rewards are entered separately and carried forward as the level changes.',`https://aion2data.com/leveling`,'Open level table'],
    ['Skill and board level gates',`The Global class table supplies each ${p.name} skill's unlock level. Nezekan, Zikel, Vaizel and Triniel open at 12, 20, 30 and 40; Stigma slots open at 22, 27, 32 and 37.`, `https://aion2data.com/classes/${state.class}`,'Open class unlocks'],
    ['Mastery rank gates','SkillAcquireData limits rank 2 to the unlock level, then adds one purchasable rank every three character levels. The leveling plan respects that gate and buys usable early skills before chasing rank 8. Point costs are 1 for ranks 2–4, 2 for 5–7, and 4 for 8–10.',`https://aion2data.com/skills/${firstSkill.slug}`,'Open skill rank table'],
    ['Combat Power estimate','The game calculates exact Combat Power server-side. The planner provides a level-45 build estimate fitted to public NA East profiles and uses reverse-engineered weights for supported board stats. It is a planning range, and unrecorded systems can move the real score outside it.',`https://aion2data.com/get-stronger`,'Open stat sources'],
    ['Global client nodes','Board positions, costs, effects and skill names from Aion2Data Global client tables. Compare tooltips after a patch.',d.sources.nodes,'Open board data'],
    ['Calculated board progression',`Group, Solo and PvP use connected routes recalculated from class rotations, role stat scores, current Mastery/gear skill ranks, recorded purchases and skill level breakpoints. Damage and tank classes also weigh estimated CP gain against the entered CP target, without assuming player equipment. The full 570-point PvE route supplies a recommendation for every crystal total; a costly next tile can require saving points. Azphel uses its own 232-point PvP route. These scores are planning assumptions, not measured combat results.`,d.sources.nodes,'Check Global board nodes'],
    ['Specialty choices','Option text is reconciled to Global skill names. Daeva Architect scores damage, healing, defense, cooldown and skill-trigger effects for its default PvE choices; gear or Arcana can unlock later choices. This text heuristic cannot model every interaction, so compare live tooltips.',`https://aion2codex.com/guides/${state.class}`,'Check option effects'],
    ['Stigmas and skills','Global class skill and stigma effects; the four chosen slots prioritize this planner’s role.',`https://aion2.grimvane.app/companion/wiki/${state.class}-skills/`,'Open class skills'],
    ['Macro setup','The in-game macro uses hotbar keys, up to four skills per stack and delays per step. The layouts are starting points.',state.class==='templar'?`https://mobalytics.gg/gamebase/guides/aion-2-templar-pve-build`:`https://aion2.grimvane.app/companion/wiki/macros-guide/`,'Open macro guide'],
    ['1–8 key layout','The number-key placement is this planner’s ergonomic recommendation. Defiance shares Space with jump/glide by default; the separate Defiance key setting is optional.',`https://couga54.github.io/aion2-guides/en/settings/`,'Open control settings'],
    ['All Global titles','The searchable catalog includes 528 Global titles in the current source, including cosmetic titles and both faction variants. Equipped recommendations use earned titles and a simple role heuristic.',`https://metabot.gg/en/aion-2/titles`,'Open Global title catalog'],
    ['Class build context',`${p.name} is planned as ${p.role.toLowerCase()}. Compare alternate damage or support presets before swapping roles.`,`https://metabot.gg/en/aion-2/guides/class-builds-guide`,'Open all-class guide']
  ];
  if(state.class==='templar')cards.push(
    ['Templar creator cross-check','The linked Questlog build has separate leveling, offensive and tank presets with different macros. It is an endgame comparison, not a route copied into this planner; evaluate its effective skill levels against your actual crystal and gear budgets.','https://questlog.gg/aion-2/en/character-builder/TheNetherImpaleOfElements?build-id=10500','Open Questlog build'],
    ['Templar rotation cross-check','The video demonstrates a charged Punishment and manual Doom Shield sequence. Its skill and Stigma priorities are one player’s recommendations, so use them to test the planner’s mechanics rather than treating them as an optimum.','https://www.youtube.com/watch?v=RtVBVKIkee8&t=33s','Open video']
  );
  $('source-cards').innerHTML=cards.map(([title,body,url,label])=>`<div class="source-card"><b>${esc(title)}</b><p>${esc(body)}</p><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a></div>`).join('');
}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{state.tab=b.dataset.tab;$('mobile-more-menu').hidden=true;$('mobile-more-button').setAttribute('aria-expanded','false');render()}));
$('build-flow').addEventListener('click',e=>{const button=e.target.closest('[data-flow-tab]');if(!button)return;state.tab=button.dataset.flowTab;render();document.querySelector('.tab-panel.active')?.scrollIntoView({behavior:'smooth',block:'start'})});
document.querySelectorAll('.theme-picker [data-theme]').forEach(b=>b.addEventListener('click',()=>{theme=b.dataset.theme;try{localStorage.setItem('daeva-architect-theme',theme)}catch(_){}applyTheme()}));
$('mobile-more-button').addEventListener('click',()=>{const open=$('mobile-more-menu').hidden;$('mobile-more-menu').hidden=!open;$('mobile-more-button').setAttribute('aria-expanded',String(open))});
$('mobile-more-menu').addEventListener('click',e=>{const b=e.target.closest('[data-more-tab]');if(!b)return;state.tab=b.dataset.moreTab;$('mobile-more-menu').hidden=true;$('mobile-more-button').setAttribute('aria-expanded','false');render()});
$('mobile-next-action').addEventListener('click',()=>{state.tab=$('mobile-next').dataset.targetTab||'mastery';render();document.querySelector('.tab-panel.active')?.scrollIntoView({behavior:'smooth',block:'start'})});
function clearMasterySearch(){state.masterySearch='';$('mastery-search').value=''}
$('class-buttons').addEventListener('click',e=>{const b=e.target.closest('[data-class]');if(!b)return;state.class=b.dataset.class;state.board='Nezekan';state.preview=budget('crystals');state.node=null;clearMasterySearch();render()});
function useBudget(values){Object.assign(account(),values);state.preview=account().crystals;state.node=null;render()}
$('fresh-45-button').addEventListener('click',()=>useBudget({...FRESH_45,azphel:0,ariel:0}));
function setLevel(value){leveling().level=clamp(value,1,45);if(!boardOpen(state.board))state.board='Nezekan';state.preview=budget('crystals');state.node=null;clearMasterySearch();render()}
$('leveling-mode').addEventListener('click',()=>{const a=account();if(!isLeveling()){a.endgameContext=a.context;a.context=a.levelingContext||'solo'}a.journey='leveling';state.board='Nezekan';state.preview=budget('crystals');state.tab='overview';clearMasterySearch();render()});
$('endgame-mode').addEventListener('click',()=>{const a=account();if(isLeveling()){a.levelingContext=a.context;a.context=a.endgameContext||'party'}a.journey='endgame';state.preview=budget('crystals');state.tab='overview';clearMasterySearch();render()});
$('level-input').addEventListener('change',e=>setLevel(e.target.value));
$('level-input').addEventListener('input',e=>{if(e.target.value!==''){leveling().level=clamp(e.target.value,1,45);save()}});
$('level-slider').addEventListener('input',e=>setLevel(e.target.value));
$('level-minus').addEventListener('click',()=>setLevel(currentLevel()-1));
$('level-plus').addEventListener('click',()=>setLevel(currentLevel()+1));
$('level-milestones').addEventListener('click',e=>{const b=e.target.closest('[data-milestone]');if(b)setLevel(b.dataset.milestone)});
$('handoff-button').addEventListener('click',()=>{if(!isLeveling()||currentLevel()<45)return;const a=account(),totals=Object.fromEntries(['mastery','stigma','crystals'].map(key=>[key,budget(key)]));Object.assign(a,totals);a.levelingContext=a.context;a.endgameContext=a.context;
  a.journey='endgame';state.preview=a.crystals;state.tab='overview';render()});
for(const [id,key,max] of [['mastery-input','mastery',462],['stigma-input','stigma',300],['crystal-input','crystals',570]]){
  const update=e=>{const value=clamp(e.target.value,isLeveling()?levelReward()[key]:0,max);if(isLeveling())setLevelingBudget(key,value);else account()[key]=value;if(key==='crystals'&&!['Azphel','Ariel'].includes(state.board))state.preview=budget('crystals');render()};
  $(id).addEventListener('input',e=>{if(e.target.value==='')return;const value=clamp(e.target.value,isLeveling()?levelReward()[key]:0,max);if(isLeveling())setLevelingBudget(key,value);else account()[key]=value;save()});
  $(id).addEventListener('change',update);
}
$('gear-rating-input').addEventListener('input',e=>{if(e.target.value!==''){account().gearRating=clamp(e.target.value,0,10000);save()}});
$('gear-rating-input').addEventListener('change',e=>{account().gearRating=e.target.value===''?0:clamp(e.target.value,0,10000);render()});
$('ariel-input').addEventListener('input',e=>{account().ariel=clamp(e.target.value,0,232);if(state.board==='Ariel')state.preview=account().ariel;save()});
$('ariel-input').addEventListener('change',e=>{account().ariel=clamp(e.target.value,0,232);if(state.board==='Ariel')state.preview=account().ariel;render()});
$('azphel-input').addEventListener('input',e=>{account().azphel=clamp(e.target.value,0,232);if(state.board==='Azphel')state.preview=account().azphel;save()});
$('azphel-input').addEventListener('change',e=>{account().azphel=clamp(e.target.value,0,232);if(state.board==='Azphel')state.preview=account().azphel;render()});
function setContext(ctx){
 if(!['party','solo',...Object.keys(PVP_CONTEXT_LABELS)].includes(ctx)||isLeveling()&&appIsPvpContext(ctx))return;
 const previous=account().context;
 account().context=ctx;account()[isLeveling()?'levelingContext':'endgameContext']=ctx;
 if(previous!==ctx){
   lastBoardRecalculation=null;
   const a=account();
   const pinned=!!a.manualMastery||!!a.manualStigma||!!a.customStigmas||
     Object.keys(a.customSpecialties||{}).length>0||customMode();
   boardRecalculationNotice=pinned
     ?'Scenario updated. Your customized allocations remain pinned; restore recommendations to compare a full respec.'
     :'Scenario updated: recalculated all recommended allocations for this class.';
 }
 if(!appIsPvpContext(ctx))
   account().pveObjective=RoleBuildGoals.normalize(state.class,ctx,account().pveObjective);
 // Azphel remains visible in every build context.
 state.preview=['Azphel','Ariel'].includes(state.board)?(account()[state.board.toLowerCase()]||0):budget('crystals');
 render();
}
for(const [id,ctx] of [['party-button','party'],['solo-button','solo'],['pvp-button','pvp']])$(id).addEventListener('click',()=>setContext(ctx));
$('pvp-mode-select').addEventListener('change',e=>setContext(e.target.value));
$('pvp-opponent-select').addEventListener('change',e=>{
  const value=e.target.value;
  if(!['all','ranged','melee',...Object.keys(PvpCombatModels.OPPONENTS)].includes(value))return;
  account().pvpOpponent=value;
  account().recommendedRouteSnapshot=null;liveRoute=null;
  lastBoardRecalculation=null;
  boardRecalculationNotice='Matchup updated: recommendations now use the selected opponent across Mastery, Stigmas and Daevanion.';
  render();
});
$('macro-bind').addEventListener('change',e=>{account().macroBind=e.target.value;render()});
$('quick-use-2-bind').addEventListener('change',e=>{
  if(!['R','T'].includes(e.target.value))return;
  account().quickUse2Bind=e.target.value;
  render();
});
$('leveling-rotation').addEventListener('change',e=>{if(e.target.id!=='leveling-macro-bind')return;const value=e.target.value;if(!['RMB','Mouse 4','MMB','M'].includes(value))return;account().macroBind=value;render()});
$('title-open').addEventListener('click',()=>{state.tab='titles';render();document.querySelector('.tabs').scrollIntoView({behavior:'smooth',block:'start'})});
$('faction-select').addEventListener('change',e=>{account().faction=e.target.value==='asmodian'?'asmodian':'elyos';render()});
$('title-grid').addEventListener('change',e=>{const id=e.target.dataset.title;if(!id||!TITLE_BY_ID.has(id))return;account().titlesOwned ||= {};delete account().titlesOwned[e.target.dataset.legacyTitle];account().titlesOwned[id]=e.target.checked;render()});
$('title-catalog-list').addEventListener('change',e=>{const id=e.target.dataset.catalogTitle;if(!id||!TITLE_BY_ID.has(id))return;account().titlesOwned ||= {};account().titlesOwned[id]=e.target.checked;render()});
$('title-search').addEventListener('input',e=>{state.titleSearch=e.target.value;renderTitleCatalog()});
$('title-slot-filter').addEventListener('change',e=>{state.titleSlot=e.target.value;renderTitleCatalog()});
$('title-owned-filter').addEventListener('change',e=>{state.titleOwnership=e.target.value;renderTitleCatalog()});
$('title-faction-filter').addEventListener('change',e=>{state.titleFaction=e.target.value;renderTitleCatalog()});
$('mastery-search').addEventListener('input',e=>{state.masterySearch=e.target.value;renderMastery(model())});
$('mastery-level-context').addEventListener('click',e=>{if(!e.target.closest('[data-reset-level-mastery]'))return;setLevelingBudget('mastery',levelReward().mastery);render()});
$('reset-button').addEventListener('click',()=>{state.accounts[state.class]=DEFAULT_ACCOUNT(state.class);state.preview=FRESH_45.crystals;state.node=null;clearMasterySearch();render()});
for(const [id,key] of [['goal-target','goalTarget'],['goal-observed','goalObserved']])$(id).addEventListener('change',e=>{if(key==='goalObserved'&&profile().kind!=='healer')return;account()[key]=clamp(e.target.value,0,1000000000);render()});
$('skill-grid').addEventListener('change',e=>{
  if(e.target.dataset.gear){account().gear[e.target.dataset.gear]=clamp(e.target.value,0,30);render()}
  if(e.target.dataset.currentRank){
    account().currentRanks ||= {};
    const name=e.target.dataset.currentRank;
    if(e.target.value==='')delete account().currentRanks[name];
    else account().currentRanks[name]=clamp(e.target.value,1,10);
    render();
  }
});
$('board-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-board]');if(b&&boardOpen(b.dataset.board)){state.board=b.dataset.board;state.preview=['Azphel','Ariel'].includes(state.board)?(account()[state.board.toLowerCase()]||0):budget('crystals');state.node=null;renderBoards(model())}});
// Explicit recalculation refreshes the active recommended route without
// erasing purchased marks OR the separately saved custom plan. Switching
// between recommended and custom must never silently discard either.
function recalculateRecommendedBoards(){
  const a=account(),wasCustom=customMode(),crystals=budget('crystals');
  // Read the current rendered plan before invalidating its memoized route.
  model();
  const nodes=nodeMap();
  const before=routeSteps(plannedRoute(),nodes)
    .filter(step=>step.total<=crystals).map(step=>step.id);
  const actual=obtainedNodes(),spentActual=obtainedCrystalSpend(false);
  a.boardMode='recommended';
  // The custom route is an alternate saved plan, not a scratchpad to erase
  // every time the player previews or recalculates recommendations.
  a.recommendedRouteSnapshot=null;
  // Explicit Recalculate is NOT a cache hit: honor the user's request to
  // perform a fresh route search even for an identical input fingerprint.
  OBJECTIVE_ROUTE_CACHE.clear();
  liveRoute=null;
  liveRouteKey='';
  liveRouteBasis=null;
  boardEditNotice='';
  boardPurchaseNotice='';
  state.node=null;
  state.preview=['Azphel','Ariel'].includes(state.board)?(a[state.board.toLowerCase()]||0):crystals;

  // Force the optimizer to run now, not only on the next implicit render.
  const recalculated=model();
  const steps=routeSteps(plannedRoute(),nodes).filter(step=>step.total<=crystals);
  const after=steps.map(step=>step.id);
  const oldSet=new Set(before),newSet=new Set(after);
  const added=after.filter(id=>!oldSet.has(id));
  const removed=before.filter(id=>!newSet.has(id));
  const reordered=!added.length&&!removed.length&&
    before.some((id,index)=>id!==after[index]);
  const changed=added.length>0||removed.length>0||reordered;
  const next=steps.find(step=>!actual.has(step.id));
  const remaining=Math.max(0,crystals-spentActual);
  const unplanned=Math.max(0,crystals-recalculated.boards.spent);
  const reason=changed
    ?`Updated funded route: ${added.length} new tile${added.length===1?'':'s'}, ${removed.length} removed${removed.length===1?'':'s'}${reordered?' and changed purchase order':''}.`
    :wasCustom
      ?'Showing recommendations; your custom plan remains saved.'
      :'The recommended path is unchanged because the current inputs produce the same ranked result.';
  const nextLabel=next?` Next unobtained: ${next.board}, ${effectText(next.node)}.`:
    remaining?' No new blue tile is currently affordable or the available board is complete.':' All funded tiles are marked obtained.';
  const notice=`Recalculated: ${recalculated.boards.spent}/${crystals} crystals planned; ${spentActual}/${crystals} marked obtained. ${reason}`+
    (unplanned?` ${unplanned} crystals cannot fund another recommended connected tile.`:'')+
    nextLabel+
    (spentActual?' Gold obtained tiles stay purchased; use Clear obtained gold tiles to reset that progress.':'');
  boardRecalculationNotice=notice;
  lastBoardRecalculation={
    message:notice,changed,added,removed,reordered,
    crystals,planned:recalculated.boards.spent,obtained:spentActual,
    remaining,nextId:next?.id??null
  };
  return lastBoardRecalculation;
}
$('board-mode-recommended').addEventListener('click',()=>{
  if(customMode()){
    account().boardMode='recommended';
    boardEditNotice='';
    boardRecalculationNotice='Showing the recommended route. Your custom plan and obtained nodes are preserved.';
    state.node=null;
  }else{
    recalculateRecommendedBoards();
  }
  render();
});
$('board-mode-custom').addEventListener('click',()=>{account().boardMode='custom';boardEditNotice='Select a connected tile on any unlocked board, or copy the current recommendation.';render()});
$('copy-recommended-board').addEventListener('click',()=>{const nodes=nodeMap();account().customNodes=routeSteps(activeRoute(),nodes).filter(x=>x.total<=budget('crystals')).map(x=>x.id);account().customAzphelNodes=routeSteps(azphelRoute(),nodes).filter(x=>x.total<=(account().azphel||0)).map(x=>x.id);account().customArielNodes=routeSteps(arielRoute(),nodes).filter(x=>x.total<=(account().ariel||0)).map(x=>x.id);boardEditNotice='Copied the funded recommended route. Click tiles to customize it.';render()});
$('clear-custom-board').addEventListener('click',()=>{account().customNodes=[];account().customAzphelNodes=[];account().customArielNodes=[];boardEditNotice='Custom plan cleared. Obtained marks are kept separately.';state.node=null;render()});
$('global-board-allocation').addEventListener('click',e=>{const b=e.target.closest('[data-board-jump]');if(!b||!boardOpen(b.dataset.boardJump))return;state.board=b.dataset.boardJump;state.preview=budget('crystals');state.node=null;renderBoards(model())});
$('global-route-next').addEventListener('click',e=>{const b=e.target.closest('[data-route-node]');if(!b)return;state.board=b.dataset.routeBoard;state.preview=budget('crystals');state.node=Number(b.dataset.routeNode);renderBoards(model());document.querySelector('.node.selected')?.scrollIntoView({behavior:'smooth',block:'center',inline:'center'})});
// A single click MUST NOT rebuild the node grid. Replacing the clicked DOM
// element would interrupt the browser's native dblclick sequence.
function previewBoardNode(id){
  const entry=nodeMap().get(id);
  if(!entry||entry.board!==state.board)return;
  state.node=id;
  document.querySelectorAll('#board-grid .node.selected').forEach(el=>el.classList.remove('selected'));
  const button=document.querySelector('#board-grid [data-node="'+id+'"]');
  if(button)button.classList.add('selected');
  const node=entry.node,owned=obtainedNodes().has(id),planned=boardPlan(state.preview,entry.board==='Azphel'?'azphel':entry.board==='Ariel'?'ariel':'crystals').owned.has(id);
  $('selected-node').innerHTML=`<div class="selected-icon">${nodeVisual(node)}</div><div><strong>${esc(effectText(node))}</strong><small>Row ${node[1]}, column ${node[2]} · ${node[5]} crystal${node[5]===1?'':'s'} · ${node[5]===0?'Start node':owned?'Obtained':planned?'Planned within budget':'Not in plan'}. ${node[5]?'Double-click to '+(owned?'unmark':'mark')+' obtained, or use the button below.':'No crystals required.'}</small></div>`;
  $('selected-node-obtained').hidden=!node[5];
  $('selected-node-obtained').textContent=owned?'Unmark tile obtained':'Mark tile obtained';
  const planButton=$('selected-node-plan');
  planButton.hidden=!customMode()||!node[5];
  if(!planButton.hidden)planButton.textContent=(customIds(entry.board==='Azphel'?'azphel':entry.board==='Ariel'?'ariel':'crystals').includes(id)?'Remove from':'Add to')+' custom planned path';
  if(typeof syncV2==='function')syncV2(model());
}
$('board-grid').addEventListener('click',e=>{
  const b=e.target.closest('[data-node]');
  if(b&&boardOpen(state.board))previewBoardNode(Number(b.dataset.node));
});
$('board-grid').addEventListener('dblclick',e=>{
  const b=e.target.closest('[data-node]');
  if(!b||!boardOpen(state.board))return;
  const id=Number(b.dataset.node),entry=nodeMap().get(id);
  if(!entry||entry.board!==state.board||entry.node[5]===0)return;
  state.node=id;
  toggleBoardObtained(id);
  render();
});
$('selected-node-obtained').addEventListener('click',()=>{
  if(toggleBoardObtained(state.node))render();else renderBoards(model());
});
$('selected-node-plan').addEventListener('click',()=>{
  const entry=nodeMap().get(state.node);
  if(!customMode()||!entry||!boardOpen(entry.board)||!entry.node[5])return;
  setCustomNode(state.node);render();
});
$('mark-planned-button').addEventListener('click',()=>{
  // Bulk marking also respects the already-obtained actual crystal total.
  const nodes=nodeMap();
  for(const step of routeSteps(plannedRoute(),nodes)){
    if(step.total>budget('crystals'))break;
    if(!obtainedNodes().has(step.id))toggleBoardObtained(step.id);
  }
  render();
});
$('clear-obtained-button').addEventListener('click',()=>{
  const nodes=nodeMap();
  storeObtained(new Set([...obtainedNodes()].filter(id=>['Azphel','Ariel'].includes(nodes.get(id).board))));
  account().recommendedRouteSnapshot=null;
  boardPurchaseNotice='';
  render();
});
$('purchase-list').addEventListener('click',e=>{const b=e.target.closest('[data-purchase]');if(b){state.node=Number(b.dataset.purchase);renderBoards(model())}});
$('route-slider').addEventListener('input',e=>{state.preview=clamp(e.target.value,0,['Azphel','Ariel'].includes(state.board)?(account()[state.board.toLowerCase()]||0):budget('crystals'));renderBoards(model())});
$('matched-calibration-files').addEventListener('change',async e=>{
  const files=Array.from(e.target.files||[]),
    status=$('matched-calibration-status');
  if(!files.length){status.textContent='No before/after recordings selected.';return}
  if(files.length<10||files.length>100||files.some(f=>f.size>5*1024*1024)){
    status.textContent='Select 10–100 Global fight JSON files (each ≤5 MB), with at least five baseline and five candidate encounters.';
    return;
  }
  status.textContent='Validating locally selected fight measurements…';
  try{
    const allowed=[...skillNames(),...Object.keys(STIGMAS[state.class]||{})];
    const reports=[];
    for(const file of files){
      const parsed=JSON.parse(await file.text());
      const report=GlobalCombatEvidence.analyze(parsed,{
        classId:state.class,allowedSkills:allowed
      });
      if(!report.ok){
        status.textContent='Recording rejected ('+file.name+'): '+report.error;
        return;
      }
      reports.push(report);
    }
    const result=GlobalMatchedCalibration.compare(reports);
    if(!result.comparable){
      status.textContent='Cannot calibrate these fights: '+result.reason+
        '. No recommendation changes have been made.';
      return;
    }
    status.textContent='User-declared Global '+result.classId+' fights · '+
      result.bossId+' ('+result.difficulty+') · '+result.baselineFights+
      ' baseline and '+result.candidateFights+' candidate · observed median DPS '+
      Math.round(result.baselineMedianDps).toLocaleString()+' → '+
      Math.round(result.candidateMedianDps).toLocaleString()+' ('+
      (result.measuredDifferencePercent>=0?'+':'')+
      result.measuredDifferencePercent.toFixed(1)+'%). '+
      '90% resampled interval: '+result.bootstrap90PercentRange.map(v=>
        (v>=0?'+':'')+v.toFixed(1)+'%').join(' to ')+
      '. Direction: '+result.direction+'. '+
      result.warnings.join(' ')+' No build was automatically changed.';
  }catch(error){
    status.textContent='Could not parse the matched fight files. Check normalized JSON structure and numeric combat events.';
  }
});
$('combat-evidence-file').addEventListener('change',async e=>{
  const file=e.target.files?.[0],target=$('combat-evidence-status');
  currentCombatEvidence=null;
  if(!file){target.textContent='No combat recording loaded.';return}
  if(file.size>5*1024*1024){
    target.textContent='Recording exceeds 5 MB. Choose one normalized Global fight JSON export.';
    e.target.value='';return;
  }
  try{
    const input=JSON.parse(await file.text());
    const allowed=[...skillNames(),...Object.keys(STIGMAS[state.class]||{})];
    const report=GlobalCombatEvidence.analyze(input,{
      classId:state.class,allowedSkills:allowed
    });
    if(!report.ok){target.textContent='Recording rejected: '+report.error;return}
    currentCombatEvidence=report;
    const top=Object.entries(report.skills)
      .sort((a,b)=>b[1].damage-a[1].damage).slice(0,5)
      .map(([name,detail])=>name+': '+detail.casts+' casts, '+
        Math.round(detail.damage).toLocaleString()+' damage');
    target.textContent='User-declared Global client '+report.clientVersion+
      ' · '+report.durationSeconds+'s · '+report.casts+' observed casts · '+
      Math.round(report.observedDps).toLocaleString()+' observed DPS · '+
      Math.round(report.observedHps).toLocaleString()+' observed HPS. '+
      'Top recorded skills: '+(top.join(' · ')||'none')+'. '+
      report.evidence+' '+report.limitations.join(' ');
  }catch(error){
    target.textContent='Could not read normalized Global fight JSON: '+
      (error instanceof SyntaxError?'Invalid JSON.':'Unexpected data format.');
  }
});
initGear();state.preview=state.class?budget('crystals'):FRESH_45.crystals;render();
