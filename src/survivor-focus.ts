import type {Game,Upgrade} from './game';
import {getSkill,type SkillId} from './spells';
import {routeFor,availableRoutes,bankedEvolutionChoices} from './survivor-evolutions';

/** Two missed offers trigger an eligible main-skill offer; no extra XP or ranks. */
export function focusedChoices(g:Game,shuffled:Upgrade[]):Upgrade[]{
 const mains=g.survival.mainSkills.filter(id=>getSkill(id).classId===g.classId);
 const eligible=mains.filter(id=>shuffled.some(c=>c.skill===id));
 const selected:Upgrade[]=[];
 const add=(choice:Upgrade|undefined)=>{if(choice&&!selected.includes(choice)&&selected.length<3)selected.push(choice);};
 for(const id of eligible)if((g.survival.focusMisses[id]??0)>=2)add(shuffled.find(c=>c.skill===id));
 const target=g.survival.tracked;
 if(target){
  const skill=g.skills.find(s=>s.id===target),r=routeFor(g,target);
  const missing=r&&!g.survival.charms[r.recipe.charm];
  if(missing&&skill&&skill.rank>=4)add(shuffled.find(c=>c.id==='p:'+r.recipe.charm));
  else if(!skill||skill.rank<(g.survival.legacyPace?8:7))add(shuffled.find(c=>c.skill===target));
 }
 // A learned main with a recipe gets a slot while working toward rank seven.
 // Keep the owned-skill guarantee when both main slots track unlearned skills.
 const owned=(c:Upgrade)=>g.skills.some(s=>s.id===c.skill);
 if(!g.survival.legacyPace){
  // Let the second main catch up before the three-minute mark. Once the
  // wave has peaked, keep offering the last rank instead of stalling at six.
  const limit=g.clock<175?6:7;
  const primary=mains.find(id=>availableRoutes(g,id).length&&g.skills.some(s=>s.id===id&&s.rank<limit));
  if(primary)add(shuffled.find(c=>c.skill===primary));
 }
 if(g.survival.legacyPace||!selected.some(owned))add(shuffled.find(owned));
 for(const id of mains) {
  if(g.survival.evolved.includes(id)||!g.skills.some(s=>s.id===id&&s.rank>=(g.survival.legacyPace?8:4)))continue;
  const paths=availableRoutes(g,id);
  if(!paths.length)continue;
  // Keep one slot for the other main skill, even with two possible accessories.
  if(paths.some(r=>g.survival.charms[r.recipe.charm]))continue;
  const next=paths[(g.level+g.survival.rerolls)%paths.length];
  add(shuffled.find(c=>c.id==='p:'+next.recipe.charm));
 }
 if(!g.survival.legacyPace){
  // Use a free slot to finish a banked recipe or help a wounded player.
  // Never displace the main-skill guarantees above.
  for(const id of bankedEvolutionChoices(g))add(shuffled.find(c=>c.id===id));
  if(g.player.hp<g.maxHP*.35)add(shuffled.find(c=>c.id==='p:life')??shuffled.find(c=>c.id==='p:recovery'));
 }
 for(const choice of shuffled)add(choice);
 for(const id of mains)g.survival.focusMisses[id]=!eligible.includes(id)||selected.some(c=>c.skill===id)?0:Math.min(2,(g.survival.focusMisses[id]??0)+1);
 return selected;
}
export function toggleMainSkill(g:Game,id:SkillId){
 if(!g.survivorMode||g.phase!=='paused'||getSkill(id).classId!==g.classId)return false;
 const selected=g.survival.mainSkills.includes(id);
 if(!selected&&g.survival.mainSkills.length>=2)return false;
 g.survival.mainSkills=selected?g.survival.mainSkills.filter(s=>s!==id):[...g.survival.mainSkills,id];
 delete g.survival.focusMisses[id];g.emit();return true;
}
export function mainRecipeForChoice(g:Game,choice:Upgrade){
 return g.survival.mainSkills.filter(id=>availableRoutes(g,id).some(r=>r.recipe.charm===choice.id.slice(2))&&choice.id.startsWith('p:')&&!g.survival.evolved.includes(id));
}

/** Swap only the offer preference. Learned skills, ranks and gear are untouched. */
export function replaceMainSkill(g:Game,previous:SkillId,id:SkillId){
 const mains=g.survival.mainSkills;
 if(!g.survivorMode||g.phase!=='paused'||getSkill(id).classId!==g.classId||
    !mains.includes(previous)||mains.includes(id))return false;
 g.survival.mainSkills=mains.map(current=>current===previous?id:current);
 delete g.survival.focusMisses[previous];
 delete g.survival.focusMisses[id];
 g.emit();
 return true;
}
