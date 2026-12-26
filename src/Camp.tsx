import {useEffect,useState} from 'react';
import {CLASSES,type ClassId} from './classes';
import {MAPS,getSkill,type MapId} from './content';
import {type SkillId} from './spells';
import {type SurvivorSave} from './survivor-save';
import {allRoutes} from './survivor-evolutions';
import {CHAPTER_PATH,recommendedChapter,type SurvivorProgress} from './survivor-progress';
import {readSurvivorRecords} from './survivor-records';
import {SURVIVOR_STARTS,START_DESCRIPTIONS,survivorStartGuide,availableSurvivorStarts} from './survivor-starts';
import {chapterHint,ChapterPicker,ChapterThumbnail} from './SurvivorBronze';
import {AssetProgress} from './AssetProgress';
import {sounds} from './sound';
import {EvolutionBook} from './EvolutionBook';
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
 const recipes=allRoutes;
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
 return <main onClickCapture={()=>{
   if(!sounds.musicStatus.track&&!sounds.muted){
    void sounds.unlock();
    sounds.syncMusic('biche','lobby',false,true);
   }
 }} className={'camp camp-'+page} key={page} data-saved={!!saved}>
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
    <EvolutionBook classId={bookRole}/>
    <h3>十分钟生存手册</h3>
    <ol className="field-steps">
     <li><b>开局</b>拖动走位，或用方向键、WASD。自动攻击会瞄准敌人，绕着怪群收金币升级。碰到怪物会掉血，按 Q 喝药。</li>
     <li><b>升级</b>优先练一两招主攻。技能、护符各有六格，先留出配方需要的位置。暂停后可在「进化」核对材料，追踪想要的招式。</li>
     <li><b>02:00</b>开始猎杀精英拿金箱。看到地面变色，往最近的空隙横移。蓄力结束才结算伤害。</li>
     <li><b>进化</b>雷电术、半月弯刀和召唤骷髅各有两条分支。想走特定路线，先在进化页指定，开箱前都能改。两条同时就绪时，未指定就能现场选。</li>
     <li><b>08:30</b>最终首领登场。躲过追击再贴近反击。本人或召唤物近身时对它增伤 25%，神兽进入喷火射程也算。</li>
     <li><b>10:00</b>击败最终首领并活到计时结束。提前击杀仍要撑过余下的怪潮。</li>
    </ol>
    <details><summary>换装、回复与守阵</summary><p>手动换装时，空位直接穿戴。替换件放进六格背包，打开背包可暂停比较、换回或回收。</p>
    <p>战士每次击杀回复 0.5 点生命，与装备回复共用每秒 5 点上限。完成一次悬赏可解锁守阵。</p></details>
    <SurvivorGrowthBook expanded classId={bookRole} key={bookRole}/>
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
    <h3>进化收藏 · {recipes.filter(r=>progress.evolved.some(k=>k===r.key)).length}/{recipes.length}</h3>
    {recipes.map(({id,key,icon,recipe})=><div className="camp-line" key={key}><span><SkillIcon id={id} icon={icon}/>{getSkill(id).name} → {recipe.name}</span><span>{progress.evolved.some(k=>k===key)?'已达成':'未达成'}</span></div>)}
    <h3>近期战绩</h3>{history().length?history().slice(0,5).map(r=><p key={r.runId}>{difficultyRules[r.difficulty].name} · {CLASSES[r.classId].name} · {MAPS[r.mapId].name} · {time(r.seconds)} · {r.won?'通关':'未通关'}</p>):<p>完成首次冒险后在这里查看战绩。</p>}
    <ShareCardButton/>
   </>}
   {page==='settings'&&<><AudioSettings/><ControlSettings/><VisualSettings/>
    <footer><a href="?">切换到经典模式</a><a href={repositoryUrl} target="_blank" rel="noreferrer">GitHub · {releaseVersion}</a></footer>
   </>}
  </>}
 </main>;
}
