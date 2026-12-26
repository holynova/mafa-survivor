import {GamePopupClose} from './GamePopupClose';
import {useState} from 'react';
import {SurvivorEquipment} from './SurvivorEquipment';
import {game} from './game';
import type {SkillId} from './spells';
import {SurvivorSkillManager} from './SurvivorSkillManager';
import {SurvivorBuildFocus} from './SurvivorBuildFocus';
import {SurvivorGrowthBook} from './SurvivorGrowthBook';
import {EvolutionBook} from './EvolutionBook';
export function SurvivorSkillPanel({initialSelected,initialTab,onBack}: {
 initialSelected:SkillId|null; initialTab:import('./SurvivorPause').BuildTab; onBack:()=>void;
}){
 const [tab,setTab]=useState<typeof initialTab>(initialTab);
 return <section className="survivor-panel survivor-skill-panel" data-tree={tab==='recipes'} role="dialog" aria-modal="true" aria-labelledby="bronze-build-title">
    <GamePopupClose label="关闭技能与装备" onClose={onBack}/>
  <h2 className="bronze-plaque" id="bronze-build-title">技能与装备</h2>
  <div className="survivor-tabs bronze-build-tabs" aria-label="技能与装备">
   <button aria-pressed={tab==='equipment'} onClick={()=>setTab('equipment')}>装备</button>
   <button aria-pressed={tab==='skills'} onClick={()=>setTab('skills')}>技能</button>
   <button aria-pressed={tab==='recipes'} onClick={()=>setTab('recipes')}>进化</button>
  </div>
  {tab==='recipes'?<div className="tree-scroll" tabIndex={0} aria-label="查看进化路线"><EvolutionBook/></div>:tab==='equipment'?<SurvivorEquipment/>:<>
   <SurvivorSkillManager initialSelected={initialSelected}/><SurvivorBuildFocus/>
   <details className="survivor-more"><summary>技能成长</summary><SurvivorGrowthBook classId={game.classId} skills={game.skills}/></details>
  </>}
  <button className="bronze-return" onClick={onBack}>返回暂停</button>
 </section>;
}
