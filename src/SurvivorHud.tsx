import './survivor-battle.css';
import {routeFor} from './survivor-evolutions';
import {MAPS} from './content';
import {summonCapacity} from './taoist';
import {skillStatus} from './skill-status';
import {game,type Skill} from './game';
import {getSkill,type SkillId} from './spells';
import {assetUrl,isGraybox} from './release';
import {SURVIVAL_SECONDS,FINAL_BOSS_AT,LEGACY_DURATION,LEGACY_FINAL_AT,FINAL_OVERTIME_SECONDS} from './survivor-pacing';
import {skillCooldown} from './skill-metrics';
export function SkillIcon({id,evolved=false,icon}:{id:SkillId;evolved?:boolean;icon?:string}){
 const asset=icon??(evolved?routeFor(game,id)?.icon:undefined);
 if(!isGraybox&&asset)return <img className="mir-skill-icon" src={assetUrl('../field/icons/'+asset+'.png')} alt="" draggable={false}/>;
 if(isGraybox||id==='reveal')return <span aria-hidden="true" className="mir-skill-fallback">{id==='reveal'?'启':getSkill(id).name[0]}</span>;
 return <img className="mir-skill-icon" src={assetUrl('ui/skills/'+id+'.png')} alt="" draggable={false}/>;
}
export function skillCooldownView(skill:Skill,globalCDR:number,survivorMode=false){const total=skillCooldown(skill,globalCDR,survivorMode);return {remaining:Math.max(0,skill.cd),ratio:total>0?Math.max(0,Math.min(1,skill.cd/total)):0};}
const clockText=(seconds:number)=>[Math.floor(seconds/60),Math.floor(seconds%60)]
 .map(n=>String(n).padStart(2,'0')).join(':');

export function battleClock(seconds:number,state:Pick<typeof game.survival,'finalBossDefeated'|'finalBossId'|'overtimeEndsAt'>&{legacyPace?:boolean}){
 const end=state.legacyPace?LEGACY_DURATION:SURVIVAL_SECONDS, finalAt=state.legacyPace?LEGACY_FINAL_AT:FINAL_BOSS_AT;
 const overtime=!!state.legacyPace&&seconds>=end&&!state.finalBossDefeated;
 const left=Math.max(0,Math.ceil((state.overtimeEndsAt||end+FINAL_OVERTIME_SECONDS)-seconds));
 const target=clockText(end);
 const objective=overtime?'限时击败首领':state.finalBossDefeated?`守至 ${target}`:
  state.finalBossId?(state.legacyPace?'击败最终首领':'决战剩余 '+clockText(Math.ceil(Math.max(0,end-seconds)))):seconds>=finalAt-30?'首领将至 '+Math.max(0,Math.ceil(finalAt-seconds))+'秒':`生存至 ${target}`;
 return {timer:clockText(overtime?left:seconds),objective,overtime};
}

export function SurvivorHud({onSkillClick,interactive}: {onSkillClick:(id:SkillId)=>void;interactive:boolean}){
 const hp=Math.max(0,Math.min(1,game.player.hp/game.maxHP));
 const {timer,objective,overtime}=battleClock(game.clock,game.survival);
 return <>
  <header className="bronze-hud-top" aria-hidden={!interactive} inert={!interactive}>
   <div className="bronze-battle-location">
    <strong>{MAPS[game.mapId].name}</strong>
    <span>击杀 {game.kills}</span>
   </div>
   <div className="bronze-clock" data-overtime={overtime}>
    <time aria-label={overtime?`决战剩余 ${timer}`:`生存时间 ${timer}`}>{timer}</time>
    <span>{objective}</span>
   </div>
   <button className="bronze-pause-button" aria-label="暂停游戏" onClick={()=>game.pause()}/>
  </header>
  <footer className="mir-survival-hud" aria-hidden={!interactive} inert={!interactive} data-skills={game.skills.length} data-critical={hp>0&&hp<=.3}>
   <div className="mir-vital" role="img" aria-label={`生命 ${Math.ceil(game.player.hp)}/${game.maxHP}`}>
    {isGraybox?<div className="mir-orb-fill" style={{clipPath:`inset(${(1-hp)*100}% 0 0)`}}/>:
     <div className="mir-native-orb" aria-hidden="true">
      <img alt="" src={assetUrl('ui/hp.png')} style={{clipPath:`inset(${(1-hp)*100}% 0 0)`}}/>
      <img alt="" src={assetUrl('ui/mp.png')} title="法力不限"/>
     </div>}
    <span>{Math.ceil(game.player.hp)}/{game.maxHP}</span>
   </div>
   <div className="mir-skill-dock" aria-label="已学技能">
    {game.skills.map(s=>{
     const def=getSkill(s.id), cooldown=skillCooldownView(s,game.stats.cooldown_reduction??0,game.survivorMode);
     const evolved=game.survival.evolved.includes(s.id),status=skillStatus(game,s);
     const pack=s.id==='skeleton'||s.id==='beast'?summonCapacity(game,s):null;
     const name=evolved?routeFor(game,s.id)?.recipe.name??def.name:def.name;
     const count=pack?pack.owned+'/'+pack.cap:'';
     return <button className={`mir-skill-slot${evolved?' is-evolved':''}`} key={s.id} data-skill={s.id}
       aria-label={`${name} ${s.rank}级${count?" · 存活 "+count:""} · ${status.label}，点击管理技能`} title={`${name} · ${status.label}`} onClick={()=>onSkillClick(s.id)}>
      <SkillIcon id={s.id} evolved={evolved}/>
      {count&&<span className="mir-pack-count" aria-hidden="true">{count}</span>}
      {status.active&&<span className="mir-active-badge" aria-hidden="true">效</span>}
      {cooldown.ratio>0&&<span aria-hidden="true" className="mir-cooldown-shade" style={{background:`conic-gradient(#050403d9 ${cooldown.ratio*360}deg,transparent 0)`}}/>}
      {!def.passive&&cooldown.remaining>0&&<span className="mir-cooldown-number" aria-hidden="true">{cooldown.remaining<10?cooldown.remaining.toFixed(1):Math.ceil(cooldown.remaining)}</span>}
      <small aria-hidden="true">{s.rank}</small>
     </button>;
    })}
    {Array.from({length:6-game.skills.length},(_,i)=><span key={i} aria-hidden="true" className="mir-free-slot"/>)}
   </div>
   <div className="mir-experience"><span>Lv.{game.level}</span><progress aria-label="升级经验" value={game.exp} max={game.experienceRequired}/></div>
  </footer>
 </>;
}
