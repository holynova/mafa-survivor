import {rewardGrace} from './survivor-pressure';
import {getItem,isBossKind} from "./content";
import {autoEquipSlot,BAG_SIZE} from './auto-equipment';
import {sellPrice} from "./rules";
import type {Drop,Enemy,Game} from "./game";
import {collectPotion} from "./potions";

/** Small, source-backed potions: rare ordinary drops and reliable Boss recovery. */
export function healthDrop(enemy:Enemy,roll:()=>number,ordinaryChance=.04) {
  if(enemy.summoned)return 0;
  if(isBossKind(enemy.kind))return 35;
  return roll()<(enemy.elite ? .15 : ordinaryChance) ? 20 : 0;
}
const currency=(d:Drop)=>!d.itemId && !d.heal;
function mergeCurrency(a:Drop,b:Drop){a.exp+=b.exp;a.gold+=b.gold;a.level=Math.max(a.level??1,b.level??1);}
const stackKey=(d:Drop)=>d.itemId ? `item:${d.itemId}` : d.heal ? `potion:${d.heal}` : "currency";
/** Bound field clutter by coalescing coins, preserving rare drops and all value. */
export function appendLoot(drops:Drop[],drop:Drop) {
  if(drops.length<300){drops.push(drop);return;}
  const plain=drops.filter(currency);
  if(currency(drop)){mergeCurrency(plain[0] ?? drops[0],drop);return;}
  if(plain.length>=2){mergeCurrency(plain[0],plain[1]);drops.splice(drops.indexOf(plain[1]),1);drops.push(drop);return;}
  if(plain.length===1){mergeCurrency(drop,plain[0]);drops.splice(drops.indexOf(plain[0]),1,drop);return;}
  const same=drops.find(d=>stackKey(d)===stackKey(drop));
  if(same){same.count=(same.count??1)+(drop.count??1);mergeCurrency(same,drop);return;}
  const seen=new Map<string,Drop>();
  for(const old of drops){
    const key=stackKey(old),first=seen.get(key);
    if(first){first.count=(first.count??1)+(old.count??1);mergeCurrency(first,old);drops.splice(drops.indexOf(old),1);drops.push(drop);return;}
    seen.set(key,old);
  }
  // There are fewer than 300 native equipment/potion identities, so this is
  // only a defensive future-content fallback: never silently delete rare loot.
  drops.push(drop);
}
function gold(g:Game,amount:number){g.gold+=amount;g.waveGold+=amount;g.totalGold+=amount;}
/** Return false when part of a stack should remain on the floor. */
export function collectLoot(g:Game,d:Drop) {
  if((d.gold>0||d.exp>0)&&!g.audioEvents.includes("coin"))g.sound("coin");
  gold(g,d.gold);g.exp+=d.exp;d.gold=0;d.exp=0;
  if(d.heal) {
    return collectPotion(g,d);
  }
  if(d.itemId) {
    const item=getItem(d.itemId),count=d.count??1;let sold=0,equipped=false,stored=0,remaining=0;
    const keep=g.survivorMode&&g.survival.manualGear&&item.kind==='equipment'&&g.validItem(item);
    for(let i=0;i<count;i++) {
      const slot=autoEquipSlot(g,item);
      if(slot){const old=g.equipment[slot];if(old){const value=sellPrice(old.paid,getItem(old.itemId).price);gold(g,value);sold+=value;}g.telemetry.event(g,"equipment",{slot,from:old?.itemId??null,to:item.id});g.equipment[slot]={itemId:item.id,paid:0};g.recompute();rewardGrace(g,'gear',item.tier);equipped=true;}
      else if(keep){
        if(g.survival.bag.length>=BAG_SIZE){remaining=count-i;break;}
        g.survival.bag.push({itemId:item.id,paid:0});stored++;
      }
      else{const value=sellPrice(0,item.price);gold(g,value);sold+=value;}
    }
    // A full bag never destroys a drop or pays its coins/XP twice.
    if(remaining){d.count=remaining;if(remaining===count)return false;}
    const notices=g.floating.filter(f=>f.color==="#ecd087"&&f.life>0);
    if(notices.length>=3){const oldest=notices.shift();g.floating=g.floating.filter(f=>f!==oldest);}
    g.floating.push({id:g.nextEntityId(),x:g.player.x,y:g.player.y-70-notices.length*18,text:stored?'入包 '+item.name:equipped ? `装备 ${item.name}${sold ? ` · 回收 +${sold}` : ""}` : `售出 ${item.name} +${sold}`,color:"#ecd087",life:1.3});
    if(remaining)return false;
  }
  return true;
}
