import {useEffect,useState} from 'react';
import {CLASSES,type ClassId} from './classes';
import {MAPS,getSkill,type MapId} from './content';
import {type SkillId} from './spells';
import {type SurvivorSave} from './survivor-save';
import {EVOLUTIONS} from './survivor-evolutions';
import {CHAPTER_PATH,recommendedChapter,type SurvivorProgress} from './survivor-progress';
import {readSurvivorRecords} from './survivor-records';
import {SURVIVOR_STARTS,START_DESCRIPTIONS,survivorStartGuide,availableSurvivorStarts} from './survivor-starts';
import {chapterHint,ChapterPicker,ChapterThumbnail} from './SurvivorBronze';
import {AssetProgress} from './AssetProgress';
import {SurvivorGrowthBook} from './SurvivorGrowthBook';
import {SkillIcon} from './SurvivorHud';
import {AudioSettings} from './AudioSettings';
import {ControlSettings} from './ControlSettings';
import {VisualSettings} from './VisualSettings';
import {ShareCardButton} from './ShareCard';
import {isGraybox,releaseVersion,repositoryUrl} from './release';
import {DIFFICULTIES,difficultyRules,type Difficulty} from './survivor-difficulty';
import './camp.css';

const roles:ClassId[]=['warrior','wizard','taoist'];
const time=(n:number)=>[Math.floor(n/60),Math.floor(n%60)].map(v=>String(v).padStart(2,'0')).join(':');
function Hero({id}:{id:ClassId}){
 return <div aria-hidden="true" className={'camp-hero '+id}>
  {isGraybox?<b>{CLASSES[id].seal}</b>:<div/>}
 </div>;
}
type Screen='home'|'setup'|'map'|'settings'|'book'|'records';
type Props={
 openSetup:boolean;role:ClassId;map:MapId;starter:SkillId;progress:SurvivorProgress;
 saved:SurvivorSave|null; hasLegacyRun?:boolean;
 onRole:(id:ClassId)=>void;onMap:(id:MapId)=>void;onStarter:(id:SkillId)=>void;
 manualGear:boolean;onManualGear:(value:boolean)=>void;
 difficulty:Difficulty;onDifficulty:(difficulty:Difficulty)=>void;
 ready:boolean;busy:boolean;onStart:()=>void;onResume:(cp:SurvivorSave)=>void;
};
function Adventure({cp}:{cp:SurvivorSave}){
 const {state:s}=cp;
 return <div className="camp-save">
  <ChapterThumbnail map={s.mapId}/>
  <div><strong>{CLASSES[s.classId].name} · 等级 {s.level} · {time(s.clock)}</strong>
   <small>{difficultyRules[s.survival.difficulty].name} · {s.survival.legacyPace?'旧版20分钟 · ':''}{MAPS[s.mapId].name} · {getSkill(s.skills[0].id as SkillId).name} {s.skills[0].rank}级</small>
   <small>{new Date(cp.savedAt).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})} 已保存</small>
  </div>
 </div>;
}
export function Camp(p:Props){
 const {role,map,starter,progress,saved}=p;
 const [page,show]=useState<Screen>(p.openSetup?'setup':'home');
 const [bookRole,view]=useState(role);
 const home=()=>show('home');
 const next=recommendedChapter(progress);
 const recipes=Object.keys(EVOLUTIONS) as SkillId[];
 const history=()=>{try{return readSurvivorRecords(localStorage);}catch{return [];}};
 // An idle lobby follows the active page without changing an open loadout.
 useEffect(()=>{
  if(page==='home'&&saved){
   p.onRole(saved.state.classId);
   p.onMap(saved.state.mapId);
   p.onDifficulty(saved.state.survival.difficulty);
  }
 },[page,saved?.state.runId]);
 if(page==='map')return <ChapterPicker map={map} progress={progress} onChange={id=>{p.onMap(id);show('setup');}} onClose={()=>show('setup')}/>;
 const subtitle={home:'',setup:'整装出发',settings:'游戏设置',records:'征战录',book:'技能图鉴'}[page];
 return <main className={'camp camp-'+page} key={page} data-saved={!!saved}>
  {page==='home'?<>
   <div className="camp-scene" aria-hidden="true"/>
   <h1>玛法幸存者</h1>
   <div className="camp-party" aria-hidden="true">
    <Hero id="wizard"/><Hero id="warrior"/><Hero id="taoist"/>
   </div>
   <div className="camp-actions">
    {saved?<><Adventure cp={saved}/>{p.hasLegacyRun&&<small>本局结束后，还可继续旧版保留的冒险。</small>}
     <button className="survivor-primary resume-current" disabled={p.busy} onClick={()=>p.onResume(saved)}>继续冒险</button></>:<p className="camp-goal">守住十分钟，击败最终首领</p>}
    <button className={saved?'survivor-secondary':'survivor-primary'} onClick={()=>show('setup')}>{saved?'重新开始':'开始冒险'}</button>
    <nav>{([['book','技能图鉴'],['records','征战录'],['settings','设置']] as const).map(([id,text])=><button key={id} onClick={()=>show(id)}>{text}</button>)}</nav>
   </div>
   <AssetProgress classId={role} mapId={map}/>
  </>:<>
   <header><button className="camp-link" onClick={home}>‹ 大厅</button><h2>{subtitle}</h2></header>
   {page==='setup'&&<>
    <div className="camp-kit">
    <div className="camp-roles">{roles.map(id=><button key={id} onClick={()=>p.onRole(id)} aria-pressed={role===id}>
      <Hero id={id}/><strong>{CLASSES[id].name}</strong>
    </button>)}</div>
    <p className="camp-trait">{CLASSES[role].role} · 生命 {CLASSES[role].hp}</p>
    <h3>起手技能</h3>
    <div className="camp-starts">{SURVIVOR_STARTS[role].map(id=>{
     const unlocked=availableSurvivorStarts(role,progress.roleBest).includes(id);
     return <button key={id} disabled={!unlocked} aria-pressed={starter===id} onClick={()=>p.onStarter(id)}>
      <SkillIcon id={id}/><span>{getSkill(id).name}<small>{unlocked?START_DESCRIPTIONS[id]:'本职业生存 5 分钟解锁'}</small></span>{starter===id&&<b aria-hidden="true">已选</b>}
     </button>;
    })}</div>
    </div>
    <div className="camp-destination">
    <h3>出征地点</h3>
    <button className="camp-location" onClick={()=>show('map')}><ChapterThumbnail map={map}/><span>{MAPS[map].name}<small>{chapterHint[map]}</small></span><b>换章节 ›</b></button>
    <h3>难度<label className="camp-manual-gear">
      <input type="checkbox" checked={p.manualGear} onChange={event=>p.onManualGear(event.target.checked)}/>手动换装
    </label></h3>
    <div className="survivor-tabs" role="group" aria-label="难度">
     {DIFFICULTIES.map(d=><button key={d} aria-pressed={d===p.difficulty} onClick={()=>p.onDifficulty(d)}>{difficultyRules[d].name}</button>)}
    </div>
    <p className="camp-trait">{p.difficulty==='normal'?'标准敌人强度':p.difficulty==='story'?'敌人生命减少 20%，攻击降低 35%':'敌人生命增加 12%，攻击提高 20%'} · {p.manualGear?'替换件放入背包':'自动换装'}</p>
    <AssetProgress classId={role} mapId={map}/>
    <button className="survivor-primary camp-go" disabled={p.busy||!p.ready} onClick={p.onStart}>{p.ready?'出战':'准备战场…'}</button>
    </div>
   </>}
   {page==='book'&&<>
    <div className="survivor-tabs">{roles.map(id=><button key={id} aria-pressed={bookRole===id} onClick={()=>view(id)}>{CLASSES[id].name}</button>)}</div>
    <p>{survivorStartGuide(bookRole,bookRole===role?starter:undefined).text}</p>
    <SurvivorGrowthBook expanded classId={bookRole} key={bookRole}/>
    <h3>生存法则</h3><p>拖动走位，自动攻击。电脑可用 WASD 或方向键移动，按 Q 喝药。升级时优先强化一到两项主攻。</p>
    <p>最多携带六项技能和六件护符。有配方的技能达到七级并带上对应护符，即可用金箱进化。02:00 起击败精英或首领必掉金箱，可提前存一只。</p>
    <p>8 分 30 秒最终首领登场。击败它并生存至 10 分钟即可通关，到时未击败则挑战失败。本人或召唤物近身时，对最终首领的伤害提高 25%。神兽进入喷火射程也能触发。</p>
    <p>勾选手动换装后，空位自动穿戴，替换件进入六格背包。点背包暂停比较，旧装备可换回或回收。</p>
    <p>完成一次悬赏可解锁守阵。战士击杀回复 0.5 点生命，与装备回复共用每秒 5 点上限。</p>
   </>}
   {page==='records'&&<>
    <h3>章节通关 · {progress.won.length}/{CHAPTER_PATH.length}</h3>
    {next?<button className="camp-location" onClick={()=>{p.onMap(next);show('setup');}}>
     <ChapterThumbnail map={next}/><span>推荐 · {MAPS[next].name}<small>前往整装，选择出战职业</small></span><b>›</b>
    </button>:<p>十章全部通关。试试用不同职业集齐进化。</p>}
    {CHAPTER_PATH.map(id=><div className="camp-line" key={id}><span>{MAPS[id].name}</span><span>{progress.won.includes(id)?'已通关':progress.best[id]?'最佳 '+time(progress.best[id]!):'未挑战'}</span></div>)}
    <h3>职业挑战 · 生存五分钟</h3>
    {roles.map(id=><div className="camp-line" key={id}>
     <span>{CLASSES[id].name} · {time(progress.roleBest[id]??0)}</span>
     <span>{getSkill(SURVIVOR_STARTS[id][1]).name}{(progress.roleBest[id]??0)>=300?'已解锁':'待解锁'}</span>
    </div>)}
    <h3>进化收藏 · {recipes.filter(id=>progress.evolved.includes(id)).length}/{recipes.length}</h3>
    {recipes.map(id=><div className="camp-line" key={id}><span><SkillIcon id={id}/>{getSkill(id).name} → {EVOLUTIONS[id]!.name}</span><span>{progress.evolved.includes(id)?'已达成':'未达成'}</span></div>)}
    <h3>近期战绩</h3>{history().length?history().slice(0,5).map(r=><p key={r.runId}>{difficultyRules[r.difficulty].name} · {CLASSES[r.classId].name} · {MAPS[r.mapId].name} · {time(r.seconds)} · {r.won?'通关':'未通关'}</p>):<p>完成首次冒险后在这里查看战绩。</p>}
    <ShareCardButton/>
   </>}
   {page==='settings'&&<><AudioSettings/><ControlSettings/><VisualSettings/>
    <footer><a href="?">切换到经典模式</a><a href={repositoryUrl} target="_blank" rel="noreferrer">GitHub · {releaseVersion}</a></footer>
   </>}
  </>}
 </main>;
}
