import {expect,it} from 'vitest';
import {Game} from '../src/game';
import {ITEMS} from '../src/content';
import {BAG_SIZE,equipFromBag,recycleFromBag,setManualGear,toggleEquipmentLock} from '../src/auto-equipment';
import {collectLoot} from '../src/loot';
import {sellPrice} from '../src/rules';

function run(){
 const g=new Game();g.survivorMode=true;g.start('normal',176,'taoist');
 expect(setManualGear(g,true)).toBe(false);
 g.pause();setManualGear(g,true);
 const pick=(slot:string)=>ITEMS.find(i=>i.slot===slot&&g.validItem(i)&&i.id!==g.equipment.weapon?.itemId)!;
 const drop=(itemId:string,count=1)=>({id:g.nextEntityId(),x:0,y:0,born:0,itemId,exp:3,gold:2,count});
 return {g,pick,drop};
}
it('keeps manual swaps reversible and respects locked, invalid and unpaused slots',()=>{
 const {g,pick,drop}=run(),old=g.equipment.weapon,weapon=pick('weapon');
 g.phase='battle';collectLoot(g,drop(weapon.id));
 expect(g.equipment.weapon).toEqual(old);expect(equipFromBag(g,0,'weapon')).toBe(false);
 g.pause();toggleEquipmentLock(g,'weapon');
 expect(equipFromBag(g,0,'weapon')).toBe(false);
 toggleEquipmentLock(g,'weapon');expect(equipFromBag(g,0,'ringL')).toBe(false);
 expect(equipFromBag(g,0,'weapon')).toBe(true);
 expect(g.equipment.weapon?.itemId).toBe(weapon.id);expect(g.survival.bag).toEqual([old]);
 const restored=new Game();expect(restored.resumeSurvival(g.snapshotSurvival())).toBe(true);
 expect(restored.survival.manualGear).toBe(true);expect(restored.survival.bag).toEqual([old]);
 setManualGear(g,false);expect(equipFromBag(g,0,'weapon')).toBe(true);
 expect(g.equipment.weapon).toEqual(old);
});
it('fills empty slots and lets the player decide which ring to replace',()=>{
 const {g,pick,drop}=run(),ring=pick('ring');
 collectLoot(g,drop(ring.id,3));expect(g.survival.bag.length).toBe(1);
 toggleEquipmentLock(g,'ringL');expect(equipFromBag(g,0,'ringL')).toBe(false);
 expect(equipFromBag(g,0,'ringR')).toBe(true);
});
it('leaves overflow on the ground and never duplicates stacked loot, sale money or XP',()=>{
 const {g,pick,drop}=run(),weapon=pick('weapon'),stack=drop(weapon.id,BAG_SIZE+1);
 const money=g.gold,xp=g.exp;
 expect(collectLoot(g,stack)).toBe(false);expect(stack.count).toBe(1);
 expect(collectLoot(g,stack)).toBe(false);expect(g.survival.bag.length).toBe(BAG_SIZE);
 expect(recycleFromBag(g,BAG_SIZE-1)).toBe(true);expect(recycleFromBag(g,BAG_SIZE-1)).toBe(false);
 expect(collectLoot(g,stack)).toBe(true);expect(g.survival.bag.length).toBe(BAG_SIZE);
 expect(g.gold).toBe(money+2+sellPrice(0,weapon.price));expect(g.exp).toBe(xp+3);
});
