export const SURVIVAL_SECONDS=600;
export const FINAL_BOSS_AT=510;
export const PHASE_INTERVAL=135;
// Only in-progress saves from the original 20-minute rules keep overtime.
export const LEGACY_DURATION=1200;
export const LEGACY_FINAL_AT=1080;
export const FINAL_OVERTIME_SECONDS=120;
export const EVOLUTION_CHEST_AFTER=120;

/** Chapter rosters and mob budgets share a normalized 0–1200 timeline.
 * Attack windups, movement and player cooldowns always use real seconds. */
export function directorTime(clock:number,legacy:boolean){
 if(legacy)return clock;
 return clock<FINAL_BOSS_AT?Math.min(clock*2,LEGACY_FINAL_AT-1):
  LEGACY_FINAL_AT+(clock-FINAL_BOSS_AT)*(LEGACY_DURATION-LEGACY_FINAL_AT)/(SURVIVAL_SECONDS-FINAL_BOSS_AT);
}
export function tenMinuteInterval(seconds:number){
 // Give space at phase entries, with a short surge before each minute.
 const base=Math.max(.22,.94-seconds/690);
 if(seconds<60)return base;
 if(seconds>=FINAL_BOSS_AT)return seconds<FINAL_BOSS_AT+15?.72:.48;
 const beat=seconds%60;
 return Math.max(.21,base*(seconds%PHASE_INTERVAL<16?1.42:beat<10?1.16:beat>48?.84:1));
}
/** Independent from legacy chapter progression; no time gates or level cap. */
export function survivorExpNeeded(level:number){
 const n=Math.max(0,Math.floor(level)-1);
 // Keep the opening costs, then reduce mid-game XP by ~10% to meet the first evolution chests.
 const focusPacing=1+Math.min(1.15,Math.max(0,level-3)*.155);
 return Math.round((20+14*n+.35*n*n)*focusPacing);
}

/** Alternate short recovery windows and pressure; never scales to the player's level. */
export function survivorSpawnInterval(seconds:number){
 const base=Math.max(.14,1.1-seconds/1200);
 if(seconds<120)return base;
 const cycle=seconds%120;
 const multiplier=seconds>=300&&seconds%300<30?1.4:cycle<30?1.25:cycle>=90?.85:1;
 const pressure=1-Math.min(.14,Math.max(0,seconds-120)/480*.14);
 return Math.max(.14,base*multiplier*pressure);
}

/** Fixed time curve, never reactive to player DPS; retain every dodge window. */
export function survivalThreatScale(seconds:number,tier:'normal'|'elite'|'boss'){
 const progress=Math.min(1,Math.max(0,seconds)/1200);
 return tier==='normal'?{hp:1.2+.25*progress,damage:1.1+.15*progress,speed:1+.12*progress}:
   tier==='elite'?{hp:1.5,damage:1.25,speed:1.12}:{hp:1.6,damage:1.25,speed:1.08};
}
