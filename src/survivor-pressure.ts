import type {Game,Enemy} from './game';
import {isBossKind} from './content';
import {clamp} from './rules';
import {FINAL_BOSS_AT,PHASE_INTERVAL} from './survivor-pacing';

export function newPressure(){
 return {sampleAt:8,admitted:0,cleared:0,taken:0,clearance:0,rate:1,holdUntil:0,
  bestTier:0,lastPotion:0,rescued:false};
}

export function ordinary(e:Enemy){
 return !e.summoned&&!e.elite&&!isBossKind(e.kind);
}

// Compare removal and arrival in the same units of HP. Only admission frequency
// changes. Enemy HP, damage and experience never read the controller's output.
export function samplePressure(g:Game){
 const p=g.survival.pressure;
 if(g.survival.legacyPace||g.clock<p.sampleAt||g.clock>=FINAL_BOSS_AT)return;
 const ratio=p.admitted>0?clamp(p.cleared/p.admitted,0,1.4):0;
 p.clearance=.55*p.clearance+.45*ratio;
 const hp=g.player.hp/g.maxHP,loss=p.taken/g.maxHP;
 p.sampleAt=g.clock+8;
 p.admitted=p.cleared=p.taken=0;
 if(g.clock<32)return;
 let nearby=0,alive=0;
 for(const e of g.enemies){
  if(e.hp<=0||!ordinary(e))continue;
  alive++;
  if((e.x-g.player.x)**2+(e.y-g.player.y)**2<150**2)nearby++;
 }
 const strained=hp<.36||(hp<.85&&loss>.28)||nearby>=(g.classId==="warrior"?7:10)||alive>=90;
 const thriving=p.clearance>.82&&hp>.72&&loss<.16&&nearby<5&&alive<46;
 const cap={story:1.10,normal:1.20,hard:1.30}[g.survival.difficulty];
 const target=strained?.80:thriving?cap:1;
 // Grace holds the existing budget after a reward. Relief can still kick in.
 const next=clamp(target,p.rate-.10,p.rate+.05);
 p.rate=g.clock<p.holdUntil?Math.min(p.rate,next):next;
 g.telemetry.event(g,'pressure',{rate:p.rate,clearance:p.clearance,hp,loss,nearby});
}

export function spawnRate(g:Game){
 if(g.survival.legacyPace||g.clock>=FINAL_BOSS_AT)return 1;
 const rate=g.survival.pressure.rate;
 // Never spend extra budget during a phase boss entrance.
 return g.clock>=PHASE_INTERVAL&&g.clock%PHASE_INTERVAL<16?Math.min(1,rate):rate;
}

export function rewardGrace(g:Game,kind:'upgrade'|'chest'|'evolution'|'gear',tier=0){
 if(!g.survivorMode||g.survival.legacyPace)return;
 const p=g.survival.pressure;
 if(kind==='gear'){
  // A repeated bag swap must not refresh the window.
  if(tier<=p.bestTier)return;
  p.bestTier=tier;
 }
 const major=kind==='evolution'||tier>=4;
 const seconds=major?32:kind==='upgrade'?9:15;
 // Seeded jitter without advancing combat/loot RNG. Simultaneous rewards overlap.
 const jitter=(Math.imul(g.seed^Math.floor(g.clock*10),2654435761)>>>0)%(major?10:5);
 p.holdUntil=Math.max(p.holdUntil,g.clock+seconds+jitter);
}

// Do not stockpile guaranteed potions for a build that is already safe.
export function potionChance(g:Game){
 const dry=g.clock-g.survival.pressure.lastPotion;
 if(g.player.hp>=g.maxHP*.8||g.potions.reserve.length||dry<=6)return .04;
 if(dry>=14)return 1;
 return .04+.46*((dry-6)/8)**2;
}
