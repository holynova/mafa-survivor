import {useEffect,useRef,useState,type ReactNode} from 'react';
import {game,type Upgrade} from './game';
import {getSkill} from './spells';
import {choiceEffect,choiceHint,charmArt} from './upgrade-copy';
import {survivalChoices} from './survivor';
import {isGraybox,assetUrl} from './release';
import {GamePopupClose} from './GamePopupClose';
import {SurvivorArt} from './SurvivorArt';
import {SurvivorGuide} from './SurvivorGuide';
import {SkillIcon} from './SurvivorHud';
import {routeFor,type Route} from './survivor-evolutions';
import {charmName,isTracked,offerRoutes,project} from './evolution-offer';
import {EvolutionPreview} from './EvolutionPreview';
import {sounds} from './sound';

export function CharmIcon({id}:{id:string}){
 const art=charmArt[id as keyof typeof charmArt];
 if(isGraybox)return <span>{id==='gold'?'箱':charmName(id)[0]}</span>;
 return ['magnet','eagle','recovery'].includes(id)&&art?<SurvivorArt name={'package/'+art}/>:
  <img src={assetUrl('../field/icons/'+id+'.png')} alt="" draggable={false}/>;
}
const roles:Record<string,string>={
 dragon:'追击精英',meteor:'持续轰击',wind:'脱围自保',moon:'近身清群',legion:'强化军团',curse:'追击精英',
 iron:'减伤反震',thunder:'破阵群伤',roar:'震退眩晕',rush:'突围斩击',lightning:'跳跃清群',
 firewall:'余火爆发',cleave:'环身刀气',fireball:'溅射清群',talisman:'灵力扩散',firesword:'烈焰爆发',
 powerstrike:'震击束缚',poison:'毒伤扩散',beast:'灵焰灼烧'
};
function Part({status,name,hint,children}:{status:string;name:string;hint:string;children:ReactNode}){
 return <span className={'part '+status}><span className={'ico'+(status==='goal'?' final':'')}>{children}</span>{name}<em>{hint}</em></span>;
}
export function Formula({path:r,choice:c}:{path:Route;choice?:Upgrade}){
 const v=project(game,r,c);
 const learned=v.after>=v.need;
 return <span className="formula">
  <Part name={getSkill(r.id).name} status={v.after>v.rank?'gain':learned?'ok':'lack'}
   hint={v.after>v.rank?v.rank+' → '+v.after+' 级':learned?'✓ '+v.rank+' 级':v.rank+' / '+v.need+' 级'}><SkillIcon id={r.id}/></Part>
  <b>＋</b>
  <Part name={charmName(r.recipe.charm)} status={v.held?'ok':v.has?'gain':'lack'}
   hint={v.held?'✓ 持有':v.has?'本次获得':'缺护符'}><CharmIcon id={r.recipe.charm}/></Part>
  <b>＋</b>
  <Part name="进化金箱" status={v.stored?'ok':'lack'} hint={v.opening?'本次开箱':v.stored?'✓ 已存':v.ground?'待拾取':'未获得'}><CharmIcon id="gold"/></Part>
  <b>→</b>
  <Part name={r.recipe.name} status="goal" hint={roles[r.icon??r.id]??'进化招式'}><SkillIcon id={r.id} icon={r.icon}/></Part>
 </span>;
}
function Offer({choice:c,index,show}:{choice:Upgrade;index:number;show:(paths:Route[])=>void}){
 const paths=offerRoutes(game,c),r=paths[0],v=r&&project(game,r,c);
 const select=c.id.startsWith('evo:'),id=c.id.slice(2),hint=choiceHint(game,c);
 const tracked=r&&isTracked(game,r),evolved=c.skill&&game.survival.evolved.includes(c.skill);
 const rank=game.skills.find(s=>s.id===c.skill)?.rank??game.survival.charms[id]??0;
 const name=select?c.name:c.skill?(evolved?routeFor(game,c.skill)?.recipe.name:undefined)??getSkill(c.skill).name:charmName(id);
 const label=select?'金箱进化':v?.immediate?'可进化':rank?rank+' → '+(rank+1)+' 级':c.skill?'学习新招':'获得护符';
 const active=v?.immediate||tracked;
 return <article className={'pick-card tone-'+index+(active?' lit':'')}>
  <button className="survivor-choice" data-kind={select?'evolution':c.skill?'skill':'charm'} onClick={()=>game.choose(c.id)}>
   <span className="card-meta">{index<3&&<kbd>{index+1}</kbd>}<b>{label}</b><em>{tracked?'追踪中':c.skill&&game.survival.mainSkills.includes(c.skill)?'主修':''}</em></span>
   <span className="crest"><span className={'ico big'+(active?' final':'')}>
    {c.skill?<SkillIcon id={c.skill} icon={select?r?.icon:undefined} evolved={evolved}/>:<CharmIcon id={id}/>}
   </span></span>
   <strong className="name">{name}</strong>
   <span className="effect">{!v?.immediate&&hint&&<b>{hint.label} </b>}{choiceEffect(c)}</span>
   {r?<><span className="route-title"><i/>进化路线<i/></span><Formula path={r} choice={c}/></>:
    <span className="ev-no-route">{evolved?'绝学已成 · 继续强化':c.skill?'独立招式 · 无进化分支':rank?'叠加属性 · 不占新格':'被动加成 · 占用一格护符'}</span>}
   <span className={'verdict'+(v?.immediate?' ready':'')}>{v?.verdict??(rank?'强化'+name:c.skill?'学习'+name:'选择'+name)}</span>
  </button>
  {r&&<button className="link" onClick={()=>show(paths)}>招式对照{paths.length>1?' · '+paths.length+' 路':''} ›</button>}
 </article>;
}
export function SurvivorChoices({hide}:{hide:()=>void}){
 const [preview,setPreview]=useState<{paths:Route[];choice:Upgrade}>();
 const s=game.survival,selecting=game.choices.some(c=>c.id.startsWith('evo:'));
 const target=s.tracked&&routeFor(game,s.tracked);
 return <section className="ev-screen ev-ui" role="dialog" aria-modal="true" aria-labelledby="bronze-upgrade-title">
  <div className="pick">
   <GamePopupClose label="收起强化面板" onClose={hide}/>
   <div className="pick-head">
    <h1 id="bronze-upgrade-title"><i/>{selecting?'选择技能进化':s.choiceChest?'宝箱强化':'选择强化'}<i/></h1>
    {selecting?<div>一箱选一招，同一招只能进化一次</div>:<div>第 {game.level} 级<i/>{target?'追踪 · '+target.recipe.name:'选一项强化'}
     {s.storedEvolution&&<><i/><strong><CharmIcon id="gold"/> 金箱已寄存</strong></>}</div>}
   </div>
   {!selecting&&<SurvivorGuide place="upgrade"/>}
   <div className="cards" data-count={game.choices.length}>{game.choices.map((c,index)=>
    <Offer key={c.id} choice={c} index={index} show={paths=>setPreview({paths,choice:c})}/>)}</div>
   {!game.choices.length&&<button className="gold" onClick={()=>{game.player.hp=game.maxHP;game.phase='battle';game.emit();}}>恢复生命并继续</button>}
   {!selecting&&<button className="dark bronze-reroll" disabled={s.rerolls<=0} onClick={()=>{
    if(s.rerolls>0){s.rerolls--;game.choices=survivalChoices(game);game.emit();}
   }}>重掷 · 剩余 {s.rerolls}</button>}
  </div>
  {preview&&<EvolutionPreview paths={preview.paths} choice={preview.choice} close={()=>setPreview(undefined)}/>}
 </section>;
}

export function EvolutionCelebration({path:r,resume,menu}:{path:Route;resume:()=>void;menu:()=>void}){
 const icon=useRef<HTMLDivElement>(null);
 const [replay,setReplay]=useState(0);
 useEffect(()=>{
  const node=icon.current,slot=document.querySelector<HTMLElement>('.mir-skill-slot[data-skill="'+r.id+'"]');
  sounds.play('coin');
  if(!node||!slot||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const from=node.getBoundingClientRect(),to=slot.getBoundingClientRect();
  const x=to.left+to.width/2-from.left-from.width/2,y=to.top+to.height/2-from.top-from.height/2;
  const flight=node.animate([{transform:'none',opacity:0},{transform:'scale(1.08)',opacity:1,offset:.15},
   {transform:'translate('+x+'px,'+y+'px) scale('+(to.width/from.width)+')',opacity:1}],
   {delay:1020,duration:660,easing:'cubic-bezier(.55,.04,.54,1)'});
  const flash=slot.animate([{filter:'brightness(1)'},{filter:'brightness(2.6)'},{filter:'brightness(1)'}],{delay:1650,duration:510});
  const sound=window.setTimeout(()=>sounds.play(getSkill(r.id).classId==='warrior'?'attack':r.id),450);
  return ()=>{flight.cancel();flash.cancel();clearTimeout(sound);};
 },[replay,r.id]);
 return <section className="ev-screen ev-ui ev-reward" role="dialog" aria-modal="true" aria-labelledby="ev-name">
  <div className="ev-result" key={replay}>
   <div className="ev-trophy">
    <div className="rays"/>
    {Array.from({length:24},(_,i)=><i key={i} style={{transform:'rotate('+i*15+'deg)'}}><b style={{animationDelay:(i%5)*.07+'s'}}/></i>)}
    <div className="ico final awake"><SkillIcon id={r.id} icon={r.icon}/></div>
    <div ref={icon} className="ico final ev-flight"><SkillIcon id={r.id} icon={r.icon}/></div>
   </div>
   <h2>技能进化成功</h2><h1 id="ev-name">{r.recipe.name}</h1>
   <div className="ev-lineage"><SkillIcon id={r.id}/>{getSkill(r.id).name} → <SkillIcon id={r.id} icon={r.icon}/>{r.recipe.name}</div>
   <p>{r.recipe.description}</p>
  </div>
  <div className="ev-actions">
   <button className="dark" onClick={()=>setReplay(v=>v+1)}>重播</button>
   <button className="gold" autoFocus onClick={resume}>试试新招</button>
   <button className="link" onClick={menu}>暂停菜单</button>
  </div>
 </section>;
}
