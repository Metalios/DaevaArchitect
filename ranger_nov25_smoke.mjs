// Chromium: post-patch fifth Stigma, legacy migration, scenario-specific Ranger
// presets, and custom-first ownership across PvE/PvP contexts.
import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage({viewport:{width:1360,height:950}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.resolve('dist/index.html')).href);
 const initial=await page.evaluate(()=>{
   state.class='ranger';
   const a=account();
   a.journey='endgame';a.context='party';a.buildMode='custom';
   a.stigma=180;a.manualMastery={};a.manualStigma={};
   a.customStigmas=[null,null,null,null,null];
   render();
   return {slots:activeStigmas().length,empty:activeStigmas().every(x=>x===null),
    count:document.querySelectorAll('#v2-stigma-list [data-v2-open-stigma]').length,
    title:document.querySelector('#stigma-heading').textContent};
 });
 assert.equal(initial.slots,5);
 assert(initial.empty,'Custom builder must begin empty');
 assert.equal(initial.count,5);
 assert.match(initial.title,/Stigma loadout/i);
 // A four-slot old saved Ranger must gain only an EMPTY fifth slot.
 const legacy=await page.evaluate(()=>{
   const previous=["Vaizel's Authority",'Bow of Blessing','Supporting Fire','Griffon Arrow'];
   account().customStigmas=[...previous];account().manualStigma={'Bow of Blessing':10};
   const migration=[...account().customStigmas].slice(0,4);
   const imported=DaevaBuildSanitizer.safeAccount({
      buildMode:'custom',boardMode:'custom',customStigmas:previous,
      manualStigma:{"Bow of Blessing":10},stigma:180
   },'ranger');
   return {migration,stored:account().customStigmas,loaded:imported.customStigmas,
     rank:imported.manualStigma['Bow of Blessing']};
 });
 assert.equal(legacy.stored.length,5);
 assert.deepEqual(legacy.stored.slice(0,4),legacy.migration);
 assert.equal(legacy.stored[4],null);
 assert.equal(legacy.loaded.length,5);
 assert.equal(legacy.loaded[4],null);
 assert.equal(legacy.rank,10);
 const test=await page.evaluate(()=>{
   const a=account();
   a.buildMode='recommended';a.boardMode='recommended';a.customStigmas=null;a.manualStigma=null;
   a.context='party';a.pveObjective='performance';
   const group=activeStigmas(),plan=model();
   const groupRanks=Object.entries(plan.stigma.levels);
   a.context='solo';a.pveObjective='survivability';
   const survival=activeStigmas();
   a.context='pvp-abyss-group';a.pvpOpponent='sorcerer';
   const abyss=activeStigmas();
   a.context='pvp-arena';a.pvpOpponent='cleric';
   const healer=activeStigmas();
   a.context='party';a.pveObjective='performance';
   a.buildMode='custom';a.boardMode='custom';
   a.customStigmas=[...group];a.manualStigma={...plan.stigma.levels};
   const before=JSON.stringify({loadout:a.customStigmas,levels:a.manualStigma});
   a.context='pvp-abyss-solo';a.pvpOpponent='ranger';
   const after=JSON.stringify({loadout:a.customStigmas,levels:a.manualStigma});
   return {group,groupSpent:plan.stigma.spent,ranks:groupRanks,survival,abyss,healer,
     preserved:before===after};
 });
 assert.deepEqual(test.group,[
  "Vaizel's Authority",'Bow of Blessing','Supporting Fire','Griffon Arrow','Explosive Arrow']);
 assert(test.groupSpent<=180);
 assert.equal(test.ranks.length,5);
 assert(test.survival.includes("Mother Nature's Breath"));
 assert(test.abyss.includes('Arrow Storm'));
 assert(test.healer.includes('Sealing Arrow'));
 assert(test.preserved,'PvP changes rewrote custom Ranger build');
 await page.evaluate(()=>{
   state.class='ranger';const a=account();a.journey='leveling';a.leveling={level:37,extraByLevel:{}};
   render();
 });
 assert.equal(await page.locator('#v2-stigma-list .v2-stigma-card.locked').count(),1);
 await page.evaluate(()=>{account().leveling.level=45;render()});
 assert.equal(await page.locator('#v2-stigma-list [data-v2-open-stigma]').count(),5);
 // The character-first dashboard initially keeps its full V2 editor
 // collapsed. Dispatch its real click handler without needing to scroll an
 // intentionally hidden panel into view.
 await page.evaluate(()=>document.querySelector('#v2-stigma-list [data-v2-open-stigma="4"]').click());
 assert.equal(await page.locator('#v2-stigma-list [data-v2-open-stigma="4"]').getAttribute('aria-expanded'),'true');
 assert.match(await page.locator('#v2-stigma-panel').textContent(),/SLOT 5/);
 assert.deepEqual(errors,[],errors.join('\n'));
 console.log('PASS Ranger 5-slot Global 45 UI, legacy saved/shared migration, 30-180pt legal ranking, PvE/PvP presets, custom preservation and Lv37 gate.');
} finally {await browser.close()}
