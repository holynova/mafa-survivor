import {it,expect} from 'vitest';
import {choiceEffect,nextEvolution,charmArt} from '../src/upgrade-copy';
import {Game} from '../src/game';
import {survivalGrowth,CHARMS} from '../src/survivor';
import {SKILLS} from '../src/spells';

it('keeps engine terminology out of upgrade cards and identifies missing inventory art',()=>{
 for(const skill of SKILLS)for(const [rank,step] of survivalGrowth(skill.id).entries()){
  const text=choiceEffect({id:'s:'+skill.id,name:rank?'升级':'学习 '+skill.name,kind:'skill',skill:skill.id,description:step.label,value:0});
  expect(text).not.toMatch(/px|CD|合格|Boss/);
  if(skill.id==='dash'&&!rank)expect(text).toContain('突围');
 }
 expect(CHARMS.filter(c=>!charmArt[c.id]).map(c=>c.id)).toEqual(['swift']);
 expect(new Set(Object.values(charmArt)).size).toBe(CHARMS.length);
});
it('shows missing requirements after the offered rank and identifies an existing chest',()=>{
 const g=new Game();g.survivorMode=true;g.start('normal',176,'warrior');
 expect(nextEvolution(g,'cleave')).toContain('升至8级 + 广域护符');
 g.skills[0].rank=7;g.survival.charms.area=1;
 expect(nextEvolution(g,'cleave')).toContain('精英');
 g.survival.chests.push({id:1,x:1,y:1,eligible:true});
 expect(nextEvolution(g,'cleave')).toContain('金色宝箱');
});
