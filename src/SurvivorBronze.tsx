import {monsterName} from './encounters';
import {GamePopupClose} from './GamePopupClose';
import {useState} from 'react';
import type {ReactNode} from 'react';
import {game} from './game';
import {MAPS,type MapId} from './content';
import {CHAPTER_PATH,recommendedChapter,type SurvivorProgress} from './survivor-progress';
import {sounds} from './sound';
import {MONSTER_SOUND_EVENTS} from './monster-audio';
import {isGraybox} from './release';
import {setVisual,visualPreferences} from './visual-settings';

export const chapterHint:Record<MapId,string>={
  biche:'沿林间空地绕行，避开包围',mine:'矿道狭窄，转角前先清怪',woma:'绕柱躲开火球和冲锋',
  zuma:'远近夹击，别退到断桥边',mengzhong:'沿城墙移动，留出退路',centipede:'绕开毒雾，提防钳虫突进',
  stone:'穿过石室，别让野猪堵门',shimu:'沿石柱绕行，提防毒蛇',bairimen:'从密林引出蛛群再迎战',redmoon:'穿过岔路，避开蛛群合围',
};
export function ChapterThumbnail({map}: {map: MapId}) {
  const tile=CHAPTER_PATH.indexOf(map);
  return <span aria-hidden="true" className="bronze-chapter-thumb">
    <span style={{backgroundPosition:`${tile%2*100}% ${Math.floor(tile/2)*25}%`}}/>
  </span>;
}

export function ChapterPicker({map,progress,onChange,onClose}: {
  map: MapId;
  progress: SurvivorProgress;
  onChange: (map: MapId) => void;
  onClose: () => void;
}) {
  const [selected,setSelected] = useState(map);
  const recommended=recommendedChapter(progress);
  return <section className="survivor-panel survivor-chapters" role="dialog" aria-modal="true" aria-labelledby="chapter-picker-title">
    <GamePopupClose label="关闭章节选择" onClose={onClose}/>
    <h2 className="bronze-plaque" id="chapter-picker-title">选择章节</h2>
    <div className="bronze-chapter-list" aria-label="章节">
      {CHAPTER_PATH.map((id,i) => <button className="bronze-chapter" key={id} type="button" aria-pressed={selected===id}
        onClick={()=>setSelected(id)}>
        <ChapterThumbnail map={id}/>
        <span className="chapter-number">{String(i+1).padStart(2,'0')}</span>
        <span className="chapter-copy">{MAPS[id].name}
         <small>{monsterName(MAPS[id].boss)}</small>
        </span>
        {(progress.won.includes(id)||id===recommended)&&<span className="chapter-badge">{progress.won.includes(id)?'已通关':'推荐'}</span>}
      </button>)}
    </div>
    <p className="camp-threat"><strong>{MAPS[selected].name}</strong> · {chapterHint[selected]}<br/>
      首领 {monsterName(MAPS[selected].boss)} · {progress.best[selected]?'最佳生存 '+Math.floor(progress.best[selected]!/60)+' 分 '+Math.floor(progress.best[selected]!%60)+' 秒':'尚无生存记录'}</p>
    <button className="survivor-primary" onClick={()=>onChange(selected)}>确认</button>
    <button className="bronze-return" onClick={onClose}>返回整装</button>
  </section>;
}

function Toggle({children,variant,checked,disabled,onChange}: {
  children: ReactNode; variant:'sound'|'numbers'; checked: boolean; disabled?: boolean; onChange: (enabled:boolean)=>void;
}) {
  return <label className="bronze-toggle" data-icon={variant}>
    <span>{children}</span>
    <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={e=>onChange(e.currentTarget.checked)}/>
    <span className="bronze-switch" aria-hidden="true"/>
  </label>;
}

export function SurvivorQuickSettings() {
  return <fieldset className="bronze-quick-settings">
    <legend>设置</legend>
    <Toggle variant="sound" disabled={isGraybox} checked={MONSTER_SOUND_EVENTS.some(event=>sounds.monsters[event])} onChange={enabled=>{
      for (const event of MONSTER_SOUND_EVENTS) sounds.setMonsterEnabled(event,enabled);
      if (enabled) void sounds.unlock().then(()=>sounds.preloadMonsters([...MAPS[game.mapId].monsterPool,MAPS[game.mapId].boss]));
      game.emit();
    }}>怪物音效</Toggle>
    <Toggle variant="numbers" checked={visualPreferences.numbers!=='off'} onChange={enabled=>{
      setVisual({numbers:enabled?'full':'off'});
      game.emit();
    }}>伤害数字</Toggle>
  </fieldset>;
}
