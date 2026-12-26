import {useState} from 'react';
import {replaceMainSkill,toggleMainSkill} from './survivor-focus';
import type {ClassId} from './classes';
import {getSkill} from './content';
import {game} from './game';
import {assetUrl} from './release';
import type {SkillId} from './spells';
import {CHARMS,EVOLUTIONS,evolutionReadiness} from './survivor';
import {evolutionRank} from './survivor-evolutions';
import {wooolSkills} from './woool';
import {SkillIcon} from './SurvivorHud';
import './recipes.css';

const icon=(id:string)=><img src={assetUrl('../field/icons/'+id+'.png')} alt="" draggable={false}/>;
function RecipeFocus({id}:{id:SkillId}){
 const [choosing,setChoosing]=useState(false);
 const mains=game.survival.mainSkills,active=mains.includes(id);
 if(active||mains.length<2)return <button className="recipe-focus" aria-pressed={active}
   onClick={()=>{toggleMainSkill(game,id);setChoosing(false);}}>{active?'✓ 已主修 · 取消':'设为主修'}</button>;
 return <div className="recipe-focus-row">
  <button className="recipe-focus" aria-expanded={choosing} onClick={()=>setChoosing(!choosing)}>
    {choosing?'取消':'调整主修'}
  </button>
  {choosing&&mains.map(other=><button className="recipe-focus" key={other} onClick={()=>{
    replaceMainSkill(game,other,id);setChoosing(false);
  }}>替换{getSkill(other).name}</button>)}
 </div>;
}

export function Recipe({id,live}:{id:SkillId;live:boolean}){
 const recipe=EVOLUTIONS[id];
 if(!recipe)return null;
 const state=live?evolutionReadiness(game,id):null;
 const need=state?.requiredRank??evolutionRank(false);
 const charm=CHARMS.find(c=>c.id===recipe.charm)!;
 const done=state?.evolved;
 const learned=(state?.rank??0)>=need;
 const gold=state?.stored||!!state?.eligibleChests;
 return <article className="recipe" data-evolved={done}>
  <div className="recipe-name"><strong>{wooolSkills[id]&&<SkillIcon id={id} evolved/>}{recipe.name}</strong><small>{done?'已进化':!state?'进化配方':
   !learned?'还差 '+(need-state.rank)+' 级':!state.hasCharm?'缺'+charm.name:
   state.stored?'配方齐全':gold?'去拾取金箱':'等待金箱'}</small></div>
  <div className="recipe-parts">
   <div data-met={learned}><SkillIcon id={id}/><b>{getSkill(id).name}</b>
    <span>{state?(learned?'✓ ':'')+state.rank+' / '+need+' 级':need+' 级'}</span></div>
   <i aria-hidden="true">＋</i>
   <div data-met={state?.hasCharm}>{icon(charm.id)}<b>{charm.name}</b>
    <span>{state?state.hasCharm?'✓ 已持有':'未持有':'至少 1 件'}</span></div>
   <i aria-hidden="true">＋</i>
   <div data-met={done||gold}>{icon('gold')}<b>进化金箱</b>
    <span>{done?'✓ 已使用':!state?'消耗 1 箱':state.stored?'✓ 已寄存':gold?'地上 '+state.eligibleChests+' 箱':'未获得'}</span></div>
  </div>
  <p>{recipe.description}</p>
  {live&&!done&&game.phase==='paused'&&<RecipeFocus id={id}/>}
 </article>;
}

export function EvolutionBook({classId}:{classId?:ClassId}){
 const live=!classId,legacy=live&&game.survival.legacyPace;
 const ids=(Object.keys(EVOLUTIONS) as SkillId[]).filter(id=>getSkill(id).classId===(classId??game.classId));
 const progress=(id:SkillId)=>{
  const r=evolutionReadiness(game,id)!;
  return r.evolved?-1:r.rank+Number(r.hasCharm);
 };
 if(live)ids.sort((a,b)=>progress(b)-progress(a));
 return <section className="recipe-book" aria-label="进化图鉴">
  <h3>进化图鉴</h3>
  <p>升级时学技能、选护符。护符放在被动栏，穿同名装备无效。{legacy?'8 分钟后出生的阶段首领必掉金箱，每两只精英掉一箱。':'02:00 起击败精英或首领，跟随箭头拾取金箱。'}</p>
  {!legacy&&<p>先捡也行。可存一箱，凑齐时自动开启。多捡的箱子用来强化。</p>}
  {live&&<p>设为主修后，升级更容易遇到这招。调整主修只改变推荐，不会移除已学技能。</p>}
  {ids.map(id=><Recipe id={id} key={id} live={live}/>)}
  <p>一箱只能进化一招，满足多条配方时由你挑选。护符可以共用。{!legacy&&'进化后还能升至 8 级。'}</p>
 </section>;
}
