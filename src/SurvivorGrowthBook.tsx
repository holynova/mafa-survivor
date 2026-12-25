import {game} from './game';
import {useState} from 'react';
import {SKILLS,type SkillId} from './spells';
import type {ClassId} from './classes';
import {skillText} from './upgrade-copy';
import {SkillIcon} from './SurvivorHud';
import {survivalGrowth,survivalDescription} from './survivor';
export function SurvivorGrowthBook({classId,skills=[],expanded=false}:{classId:ClassId;expanded?:boolean;skills?:{id:SkillId;rank:number}[]}){
 const pool=SKILLS.filter(s=>s.classId===classId);
 const [selected,setSelected]=useState<SkillId>(pool[0].id);
 const skill=pool.find(s=>s.id===selected)??pool[0];
 const rank=skills.find(s=>s.id===skill.id)?.rank??0;
 return <details open={expanded} className="survivor-evolution-book survivor-growth-book">
  <summary>技能成长 · 1—8级</summary>
  <div className="survivor-skill-picker" role="group" aria-label="查看技能成长">
   {pool.map(s=><button key={s.id} aria-pressed={skill.id===s.id} onClick={()=>setSelected(s.id)}>
    <SkillIcon id={s.id}/><span>{s.name}</span>
   </button>)}
  </div>
  <div className="skill-description" aria-live="polite">
   <strong>{skill.name}{rank>0&&` · ${rank}/8 级`}</strong>
   <p>{skillText(survivalDescription(skill.id))}</p>
  </div>
  <ol aria-label="每级新增效果">{survivalGrowth(skill.id).map((step,i)=>
   <li key={i} className={rank>=i+1?'survivor-met':''}>
    <b>{i+1}级{rank===i+1?' · 当前':''}</b><span>{skillText(step.label)}</span>
   </li>)}</ol>
  <p>多发弹道分别攻击不同目标，受侦测距离和地形限制。{game.survival.legacyPace?'技能满级后，带上对应护符，拾取金色宝箱即可进化。':'有配方的技能达到7级，带上对应护符即可用金箱进化，随后仍可升至8级。'}</p>
 </details>;
}
