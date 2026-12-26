import {useState} from 'react';
import {game} from './game';
import {MAPS} from './content';
import {CLASSES} from './classes';
import {GamePopupClose} from './GamePopupClose';
import {SurvivorDiagnostics} from './SurvivorDiagnostics';
import {ChapterChallenge} from './ChapterChallenge';
import {SurvivorSupplies} from './SurvivorSupplies';
import {ChapterThumbnail,SurvivorQuickSettings} from './SurvivorBronze';
import {ControlSettings} from './ControlSettings';
import {VisualSettings} from './VisualSettings';
import {AudioSettings} from './AudioSettings';
import {ShareCardButton} from './ShareCard';
import {survivorGuide} from './survivor-guide';
import {SkillIcon,battleClock} from './SurvivorHud';
import {CharmIcon,Formula} from './EvolutionUI';
import {charmName,isTracked,offerRoutes,project} from './evolution-offer';
import {getSkill,type SkillId} from './spells';
import {routeFor} from './survivor-evolutions';

export type BuildTab='skills'|'equipment'|'recipes';
type Props={open:(tab:BuildTab,skill?:SkillId)=>void;resume:()=>void;save:()=>void;leave:()=>void;savedAt?:number;ward:boolean};
export function SurvivorPause({open,resume,save,leave,savedAt,ward}:Props){
 const [settings,setSettings]=useState(false);
 const s=game.survival,items=Object.entries(s.charms),r=offerRoutes(game)[0];
 const {timer,objective}=battleClock(game.clock,s);
 return <section className="survivor-panel survivor-pause ev-menu" role="dialog" aria-modal="true" aria-labelledby="bronze-pause-title">
  <GamePopupClose label="关闭暂停菜单，继续战斗" onClose={resume}/>
  <h2 id="bronze-pause-title">{s.toast||'战斗暂停'}</h2>
  <nav className="ev-tabs" aria-label="暂停菜单">
   <button aria-pressed={!settings} onClick={()=>setSettings(false)}>本局</button>
   <button onClick={()=>open('skills')}>技能</button>
   <button onClick={()=>open('equipment')}>装备</button>
   <button onClick={()=>open('recipes')}>进化</button>
   <button aria-pressed={settings} onClick={()=>setSettings(true)}>设置</button>
  </nav>
  {settings?<div className="ev-settings">
   <SurvivorQuickSettings/><ControlSettings/><VisualSettings/><AudioSettings/>
   <button className="survivor-guide-reset" onClick={()=>{survivorGuide.reset();game.emit();}}>重新查看新手提示</button>
   <SurvivorDiagnostics/>
  </div>:<>
   <div className="ev-stripe"><ChapterThumbnail map={game.mapId}/><div><strong>{MAPS[game.mapId].name}</strong>
    <small>{CLASSES[game.classId].name} {game.level} 级 · 击败 {game.kills}</small></div>
    <div><strong>{timer}</strong><small>{objective}</small></div></div>
   <div className="ev-ui ev-summary">
    <header>技能　{game.skills.length} / 6<button className="link" onClick={()=>open('equipment')}>技能与装备</button></header>
    <div className="ev-belt">{game.skills.map(skill=>{
     const evolved=s.evolved.includes(skill.id);
     return <button key={skill.id} className={'ico'+(evolved?' final':'')} onClick={()=>open('skills',skill.id)}
      aria-label={(evolved?routeFor(game,skill.id)?.recipe.name:getSkill(skill.id).name)+' '+skill.rank+' 级'}>
      <SkillIcon id={skill.id} evolved={evolved}/><small>{skill.rank}</small></button>;
    })}{Array.from({length:6-game.skills.length},(_,i)=><span key={i} className="ico"/>)}</div>
    <header>护符　{items.length} / 6</header>
    <div className="ev-items">{items.map(([id,n])=><span key={id}><CharmIcon id={id}/>{charmName(id)} ×{n}</span>)}
     {!items.length&&<small>升级时选取配套护符，可与多个技能共用。</small>}</div>
    <header>{r&&isTracked(game,r)?'追踪目标':'进化建议'}<button className="link" onClick={()=>open('recipes')}>查看合成表 ›</button></header>
    {r?<><Formula path={r}/><p>{project(game,r).verdict}</p></>:<p>查看本职业路线，挑一招开始追踪。</p>}
   </div>
   {game.skills.some(skill=>skill.id==='poison')&&<div className="survivor-tabs">
    <button aria-pressed={game.tao.poisonMode==='green'} onClick={()=>game.setPoisonMode('green')}>绿毒 · 伤害</button>
    <button aria-pressed={game.tao.poisonMode==='red'} onClick={()=>game.setPoisonMode('red')}>红毒 · 减防</button>
   </div>}
   <details className="survivor-more"><summary>战斗属性 · 补给与悬赏</summary>
    <p>侦测 {Math.round(game.detectionRange)} · 移速 +{Math.round(game.stats.move_speed??0)}%</p>
    <ChapterChallenge wardUnlocked={ward}/><SurvivorSupplies/><ShareCardButton/>
   </details>
  </>}
  <div className="ev-menu-buttons"><button className="survivor-secondary" onClick={save}>保存并回大厅</button>
   <button className="survivor-primary" onClick={resume}>继续</button></div>
  <div className="ev-foot">{savedAt&&<small>最近保存 {new Date(savedAt).toLocaleTimeString('zh-CN')}</small>}
   <details className="survivor-exit"><summary>放弃本局</summary><p>本局无法继续，已达成的章节进度保留。</p><button onClick={leave}>确认放弃</button></details>
  </div>
 </section>;
}
