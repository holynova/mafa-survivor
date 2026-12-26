import {useState} from 'react';
import {replaceMainSkill,toggleMainSkill} from './survivor-focus';
import type {ClassId} from './classes';
import {getSkill} from './content';
import {game} from './game';
import {assetUrl} from './release';
import type {SkillId} from './spells';
import {CHARMS,EVOLUTIONS,evolutionReadiness} from './survivor';
import {evolutionRank,isFork,planBranch,routes} from './survivor-evolutions';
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
 const state=live?evolutionReadiness(game,id):null;
 const paths=routes(id,live&&game.survival.legacyPace);
 const need=state?.requiredRank??evolutionRank(false);
 const {branches,charms}=game.survival;
 const planned=isFork(id)?branches[id]:undefined;
 const done=state?.evolved;
 const learned=(state?.rank??0)>=need;
 const gold=state?.stored||!!state?.eligibleChests;
 const editable=live&&!done&&game.phase==='paused';
 if(!paths.length)return null;
 return <article className="recipe" data-id={id} data-evolved={done}>
  <div className="tree-root">
   <div data-met={learned}><SkillIcon id={id}/><span><b>{getSkill(id).name}</b>
    <small>{!state?need+' 级':learned?'✓ '+state.rank+' 级':state.rank+' 级 · 还差 '+(need-state.rank)+' 级'}</small></span></div>
   <i aria-hidden="true">＋</i>
   <div data-met={gold||done}>{icon('gold')}<span><b>进化金箱</b>
    <small>{done?'✓ 已使用':!state?'消耗 1 箱':state.stored?'✓ 已寄存':gold?'地上 '+state.eligibleChests+' 箱':'未获得'}</small></span></div>
  </div>
  <div className="tree-fork" data-dual={paths.length>1}>
   {paths.map(({branch,icon:art,recipe})=>{
    const held=live&&!!charms[recipe.charm];
    const full=live&&!held&&Object.keys(charms).length>=6;
    const selected=live&&branch===(done?planned??'main':planned);
    const closed=done&&!selected;
    const charm=CHARMS.find(c=>c.id===recipe.charm)!;
    return <div className="tree-leaf" key={branch} data-active={selected} data-closed={closed}>
     <div className="tree-path">
      <div data-met={held}>{icon(charm.id)}<span><b>{charm.name}</b>
       <small>{!live?'护符 × 1':held?'✓ 已持有':full?'护符栏满':'未持有'}</small></span></div>
      <i aria-hidden="true">→</i>
      <div data-met={selected}>{art?<SkillIcon id={id} icon={art}/>:<SkillIcon id={id}/>}
       <span><strong>{recipe.name}</strong><small>{closed?'分支已关闭':done?'✓ 已进化':
        selected?'已指定':live&&planned?'已暂缓':held&&learned?state?.stored?'继续后开箱':gold?'去拾取金箱':'等待金箱':art?'传世绝学':'玛法绝学'}</small></span></div>
     </div>
     <p>{recipe.description}</p>
     {editable&&paths.length>1&&<button className="recipe-focus" aria-pressed={selected} disabled={full&&!selected}
       onClick={()=>planBranch(game,id,branch)}>{selected?'取消指定':'指定'+recipe.name}</button>}
    </div>;
   })}
  </div>
  {editable&&<RecipeFocus id={id}/>}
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
 else ids.sort((a,b)=>Number(isFork(b))-Number(isFork(a)));
 return <section className="recipe-book" aria-label="进化图鉴">
  <h3>进化图鉴 · {ids.reduce((n,id)=>n+routes(id,legacy).length,0)} 条路线</h3>
  <p>技能升到 {evolutionRank(legacy)} 级，升级时选配套护符。穿同名装备无效。{legacy?'8 分钟后出生的首领必掉金箱，每两只精英掉一箱。':'02:00 起击败精英或首领可捡金箱，提前捡到能存一箱。'}</p>
  {!legacy&&ids.some(isFork)&&<p className="tree-notice">同一招只能选一条分支。{live?'指定后只等该分支，开箱前可改。':'暂停后可指定分支。'}未指定时，一条就绪自动进化，多条就绪由你选。</p>}
  {live&&<p>主修影响升级推荐，不会替换已学技能。每箱进化一招，护符可以共用。</p>}
  {ids.map(id=><Recipe id={id} key={id} live={live}/>)}
  {!legacy&&<p>进化后还能升到 8 级。额外拾取的金箱可用来强化。</p>}
 </section>;
}
