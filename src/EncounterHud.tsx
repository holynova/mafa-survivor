import {game,type Enemy} from './game';
import {closeBonus,closeBossPressure,activeBosses,monsterName,finalBossBearing} from './encounters';
function bossHint(e:Enemy){
 if(e.rift)return e.rift.followUp?'追击 · 再躲一次':'狱火裂阵 · 走进火线间隙';
 const action=(e.counterUntil??0)>game.clock?'反击时机 · 近身':
  closeBossPressure(game,e)?'近身压制生效':
  game.pets.some(p=>p.source==='beast')?'近身或进入神兽射程':'本人或召唤物近身';
 return `${action} · 伤害 +${closeBonus(game,e)}%`;
}
export function EncounterHud(){
 const bosses=activeBosses(game),alert=game.encounterAlert;
 return <div className="encounter-hud">
 <div className="boss-health-list" aria-label="首领生命">{bosses.map(e=>{const bearing=finalBossBearing(game,e);return <div className={`boss-health${e.bossPhase===2?' is-enraged':''}`} key={e.id}>
 <div><strong>{e.id===game.survival.finalBossId?'最终首领 · ':''}{monsterName(e.kind)}</strong><span>{e.bossPhase===2?'狂暴 · ':''}{Math.ceil(Math.max(0,e.hp))} / {Math.ceil(e.maxHp)}</span></div>
 <progress aria-label={`${monsterName(e.kind)}生命`} max={e.maxHp} value={Math.max(0,e.hp)}/>{e.id===game.survival.finalBossId&&!game.survival.legacyPace&&<p className="boss-bearing">{bossHint(e)}</p>}{bearing&&<p className="boss-bearing" title="首领相对方位；视线受阻时需要寻找绕行路线"><span aria-hidden="true">{bearing.arrow}</span> 方位 · {bearing.direction}{bearing.status&&` · ${bearing.status}`}</p>}</div>;})}</div>
 {alert&&alert.until>game.clock&&<div className={`encounter-warning${alert.boss?' is-boss':''}`} role="status" key={`${alert.name}-${alert.until}`}><small>{alert.final?'最终首领降临':alert.boss?'首领来袭':'精英现身'}</small><strong>{alert.name}</strong></div>}
 </div>;
}
