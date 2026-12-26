import {isBossKind} from './content';
import {game} from './game';
import {survivorGuide} from './survivor-guide';
import {controlPreferences} from './control-settings';
export function SurvivorGuide({place}:{place:'battle'|'upgrade'}){
 if(game.mode!=='normal'||place==='battle'&&game.enemies.some(e=>e.hp>0&&(e.elite||isBossKind(e.kind))))return null;
 const step=survivorGuide.step(game.phase);if(!step||(place==='upgrade')!==(step==='choice'))return null;
 const text=step==='move'?`${controlPreferences.mode==='fixed'?'拖动左下摇杆':'在战场拖动'}绕开怪群，角色自动攻击。电脑用 WASD，按 Q 喝药。`:step==='pickup'?'靠近金币堆收集经验。绕回清过怪的路，别硬挤过怪群。':'先练一招到 7 级，留一格选配套护符。02:00 后猎杀精英捡金箱。';
 return <aside className={`survivor-guide ${place==='upgrade'?'is-inline':''}`} aria-label="新手提示"><p>{text}</p><div>
  <button onClick={()=>{survivorGuide.dismiss(step);game.emit();}}>知道了</button>
  <button className="skip-guide" onClick={()=>{survivorGuide.skip();game.emit();}}>跳过全部</button>
 </div></aside>;
}
