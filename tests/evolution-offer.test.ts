import {it,expect} from 'vitest';
import {Game} from '../src/game';
import {survivalChoicePool,survivalTick,survivalChoices} from '../src/survivor';
import {availableRoutes,collectedKeys,eligibleEvolutions,routes,runRoutes,trackRoute} from '../src/survivor-evolutions';
import {offerRoutes,project} from '../src/evolution-offer';
import {changeSurvivalSkill} from '../src/survivor-skill-management';
import {tickWoool} from '../src/woool';

function wizard(rank=7){
 const g=new Game();g.survivorMode=true;g.start('normal',176,'wizard');
 g.skills=[g.newSkill('lightning',rank)];g.skills[0].cd=0;
 g.clock=185;g.survival.spawnAt=g.survival.eliteAt=g.survival.bossAt=999;
 g.survival.mainSkills=['fireball','explosion'];
 return g;
}
const [chain,dragon]=routes('lightning');
const pick=(g:Game,id:string)=>survivalChoicePool(g).find(c=>c.id===id)!;

it('predicts a banked auto-evolution without consuming gold, changing stats or rolling the RNG',()=>{
 const g=wizard();g.survival.storedEvolution=true;
 const choice=pick(g,'p:haste'),before=g.snapshotSurvival();
 expect(offerRoutes(g,choice)[0]).toBe(dragon);
 expect(project(g,dragon,choice)).toMatchObject({immediate:true,held:false,has:true,verdict:'选后立即进化'});
 expect({...g.snapshotSurvival(),savedAt:before?.savedAt}).toEqual(before);
 g.phase='upgrade';g.choices=[choice];g.choose(choice.id);survivalTick(g);
 expect(g.survival.evolved).toEqual(['lightning']);expect(g.survival.storedEvolution).toBe(false);
 expect(g.survival.toast).toContain('狂龙紫电');
 expect(g.phase).toBe('paused');
});
it('distinguishes a fork selection from an automatic evolution, even after a reload',()=>{
 const g=wizard(6);g.survival.charms={haste:1,area:1};
 expect(project(g,dragon).verdict).toBe('还差 1 级');
 const c=pick(g,'s:lightning');
 g.survival.chests.push({id:1,x:1,y:1,eligible:true});
 expect(project(g,chain,c).verdict).toContain('拾取');
 g.survival.storedEvolution=true;
 expect(project(g,chain,c).verdict).toContain('选择');
 g.choices=[c];g.phase='upgrade';g.choose(c.id);survivalTick(g);
 const h=new Game();expect(h.resumeSurvival(g.snapshotSurvival())).toBe(true);
 expect(h.choices.map(c=>c.id)).toEqual(['evo:lightning','evo:lightning:alt']);
 h.choose(h.choices[1].id);expect(collectedKeys(h)).toEqual(['lightning:alt']);
 expect(h.survival.storedEvolution).toBe(false);
});
it('tracking persists independently of the two mains and releases on evolution',()=>{
 const g=wizard();g.pause();
 expect(trackRoute(g,dragon)).toBe(true);
 const h=new Game();expect(h.resumeSurvival(g.snapshotSurvival())).toBe(true);
 expect(h.survival.tracked).toBe('lightning');
 expect(availableRoutes(h,'lightning')).toEqual([dragon]);
 expect(h.survival.mainSkills).toEqual(['fireball','explosion']);
 h.pause();h.survival.charms.area=1;
 expect(eligibleEvolutions(h)).toHaveLength(0);
 expect(survivalChoices(h).some(c=>c.id==='p:haste')).toBe(true);
 h.survival.storedEvolution=true;h.survival.charms.haste=1;survivalTick(h);
 expect(h.survival.tracked).toBeUndefined();
});
it('rejects impossible tracking and distinguishes full slots from a missing ingredient',()=>{
 const g=wizard();g.pause();
 g.survival.charms={area:1,life:1,swift:1,magnet:1,flame:1,eagle:1};
 expect(project(g,dragon).blocked).toBe('护符栏已满');
 expect(trackRoute(g,dragon)).toBe(false);
 expect(trackRoute(g,chain)).toBe(true);
 expect(trackRoute(g,chain)).toBe(true);
 expect(g.survival.tracked).toBeUndefined();
 g.skills.push(...(['shield','beam','repulse','teleport','firewall'] as const).map(id=>g.newSkill(id)));
 expect(trackRoute(g,routes('explosion')[0])).toBe(false);
 expect(trackRoute(g,routes('cleave')[0])).toBe(false);
});
it('loads an old mid-chest beam prompt, keeps the old recipe and maps its discovery only once',()=>{
 const g=wizard();g.survival.classicDragon=true;g.skills.push(g.newSkill('beam',7));
 g.survival.charms={area:1,haste:1};g.survival.storedEvolution=true;survivalTick(g);
 const save=JSON.parse(JSON.stringify(g.snapshotSurvival()!));
 delete save.state.survival.classicDragon;delete save.state.survival.bolts;
 const h=new Game();expect(h.resumeSurvival(save)).toBe(true);
 expect(runRoutes(h,'lightning')).toEqual([chain]);expect(runRoutes(h,'beam')[0].icon).toBe('dragon');
 h.choose('evo:beam');expect(h.survival.evolved).toEqual(['beam']);
 expect(collectedKeys(h)).toEqual(['lightning:alt']);
 expect(runRoutes(wizard(),'beam')).toHaveLength(0);
});
for(const rank of [7,8])it('casts timed purple lightning at rank '+rank+' with elite priority and no duplicate damage after save',()=>{
 const g=wizard(rank);g.survival.charms.haste=1;g.survival.storedEvolution=true;survivalTick(g);g.pause();
 const enemies=[25,45,65,85].map((dx,i)=>Object.assign(g.spawnEnemy('cat'),{x:g.player.x+dx,y:g.player.y,hp:5000,maxHp:5000,speed:0,elite:i===2}));
 g.cast(g.skills[0]);
 expect(enemies.filter(e=>e.hp<5000).map(e=>e.id)).toEqual([enemies[2].id]);
 expect(g.survival.bolts).toHaveLength(rank-5);
 expect(g.effects.some(e=>e.kind==='dragon')).toBe(true);
 const source='evolution:lightning:alt',first=g.damageDealt[source];
 expect(first).toBeGreaterThan(0);
 g.pause();g.step(1);expect(g.damageDealt[source]).toBe(first);
 const h=new Game();expect(h.resumeSurvival(g.snapshotSurvival())).toBe(true);h.pause();
 h.clock+=.19;tickWoool(h);expect(h.damageDealt[source]).toBe(first);
 h.clock+=.02;tickWoool(h);expect(h.damageDealt[source]).toBeGreaterThan(first);
 h.clock+=.5;tickWoool(h);const total=h.damageDealt[source];
 expect(h.enemies.filter(e=>e.hp<5000)).toHaveLength(rank-4);
 expect(h.survival.bolts).toEqual([]);tickWoool(h);expect(h.damageDealt[source]).toBe(total);
 h.pause();h.skills.push(h.newSkill('fireball'));h.survival.bolts=[...g.survival.bolts];
 expect(changeSurvivalSkill(h,'lightning',null)).toBe(true);
 expect(h.survival.bolts).toEqual([]);expect(h.survival.branches.lightning).toBeUndefined();
});
