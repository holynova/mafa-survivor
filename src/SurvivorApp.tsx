import {ChestGuide} from './ChestGuide';
import {BAG_SIZE} from './auto-equipment';
import {useAdventure} from './use-adventure';
import type {SurvivorSave} from './survivor-save';
import {GamePopupClose} from './GamePopupClose';
import {availableSurvivorStarts} from './survivor-starts';
import {ChapterChallenge} from './ChapterChallenge';
import {SurvivorDiagnostics} from "./SurvivorDiagnostics";
import {SurvivorGuide} from './SurvivorGuide';
import {survivorGuide} from './survivor-guide';
import {SurvivorResult} from './SurvivorResult';
import {ChapterThumbnail,SurvivorQuickSettings} from './SurvivorBronze';
import {choiceHint,choiceEffect,charmArt,nextEvolution} from './upgrade-copy';
import {ControlSettings} from './ControlSettings';
import {visualPreferences} from './visual-settings';
import {VisualSettings} from './VisualSettings';
import {SurvivorSupplies} from './SurvivorSupplies';
import {mainRecipeForChoice} from './survivor-focus';
import {EncounterHud} from './EncounterHud';
import {SurvivorSkillPanel} from './SurvivorSkillPanel';
import type {SkillId} from './spells';
import {SurvivorHud,SkillIcon} from './SurvivorHud';
import {SurvivorJoystick} from './SurvivorJoystick';
import {useEffect,useLayoutEffect,useReducer,useRef,useState} from 'react';
import {game} from './game';
import {CLASSES,type ClassId} from './classes';
import {getSkill,MAPS,type MapId} from './content';
import {isReady,readyListeners,sceneAssetsReady,setBattleInset,setLobbyAssetSelection} from './renderer';
import {AssetProgress} from './AssetProgress';
import {AudioSettings} from './AudioSettings';
import {routeFor,allRoutes,availableRoutes} from './survivor-evolutions';
import {CHARMS,survivalChoices,survivalStarter} from './survivor';
import type {CSSProperties} from 'react';
import {SurvivorArt} from './SurvivorArt';
import {assetUrl,isGraybox} from './release';
import {ShareCardButton} from './ShareCard';
import './survivor.css';
import './survivor-bronze.css';
import {Camp} from './Camp';
const mirUI=isGraybox?undefined:Object.fromEntries(['board','chat','panel','ornament'].map(name=>
 ['--mir-'+name,'url("'+assetUrl('ui/'+name+'.png')+'")'])) as CSSProperties;
const clock=(n:number)=>`${Math.floor(n/60).toString().padStart(2,'0')}:${Math.floor(n%60).toString().padStart(2,'0')}`;
export function SurvivorApp(){const [,update]=useReducer(x=>x+1,0);const [ready,setReady]=useState(isReady());
 const {saved,hasLegacyRun,progress,busy,begin,error,damaged,blocked,leave,saveAndLeave}=useAdventure(update);
 const [role,setRole]=useState<ClassId>(saved?.state.classId??'warrior');
 const [map,setMap]=useState<MapId>(saved?.state.mapId??'biche');
 const [manualGear,setManualGear]=useState(saved?.state.survival.manualGear??false);
 const [difficulty,setDifficulty]=useState(saved?.state.survival.difficulty??'normal');
 const [openSetup,setOpenSetup]=useState(false);
 const [confirm,setConfirm]=useState(false);
 useEffect(()=>setConfirm(false),[saved?.state.runId,damaged]);
 const [starts,setStarts]=useState<Partial<Record<ClassId,SkillId>>>({});
 const root=useRef<HTMLDivElement>(null);
 const [showChallenge,setShowChallenge]=useState(false);
 const [upgradeHidden,setUpgradeHidden]=useState(false);
 useLayoutEffect(()=>{
  const hud=root.current?.querySelector<HTMLElement>('.mir-survival-hud');
  if(!hud){setBattleInset(0);return;}
  const measure=()=>setBattleInset(window.innerHeight-hud.getBoundingClientRect().top);measure();
  const observer=new ResizeObserver(measure);observer.observe(hud);
  return()=>{observer.disconnect();setBattleInset(0);};
 },[game.phase]);
 const inLobby=game.phase==='lobby';
 const resourcesReady=ready&&sceneAssetsReady(role,map);
 useLayoutEffect(()=>{
  if(inLobby) setLobbyAssetSelection(role,map);
 },[inLobby,role,map]);
 const starter=availableSurvivorStarts(role,progress.roleBest).includes(starts[role]!)?starts[role]!:survivalStarter(role);
 const [skillPanel,setSkillPanel]=useState<{tab:'skills'|'equipment';skill:SkillId|null}>();
 useEffect(()=>{
  const unsub=game.subscribe(()=>{
   if(game.phase==='paused')setManualGear(game.survival.manualGear);
   if(game.phase!=='paused'){setSkillPanel(undefined);setShowChallenge(false);}
   if(game.phase!=='upgrade')setUpgradeHidden(false);
   update();
  });
  const onReady=()=>setReady(true);readyListeners.add(onReady);if(isReady()) onReady();
  return()=>{unsub();readyListeners.delete(onReady);};
 },[]);
 const play=(cp?:SurvivorSave)=>{
  setConfirm(false);setOpenSetup(false);
  if(cp){setManualGear(cp.state.survival.manualGear);setDifficulty(cp.state.survival.difficulty);setStarts(v=>({...v,[cp.state.classId]:cp.state.skills[0].id as SkillId}));setRole(cp.state.classId);setMap(cp.state.mapId);}
  void begin(role,map,starter,difficulty,cp,manualGear);
 };
 const start=()=>saved||damaged?setConfirm(true):play();
 const summary=(cp:SurvivorSave)=>CLASSES[cp.state.classId].name+' · 等级 '+cp.state.level+' · '+MAPS[cp.state.mapId].name+' · '+clock(cp.state.clock);
 const recentEvolution=game.survival.evolved.at(-1);
 const selectingEvolution=game.phase==='upgrade'&&game.choices.some(c=>c.id.startsWith('evo:'));
 const openSkills=(id:SkillId)=>{
  game.pause();
  setSkillPanel({tab:'skills',skill:id});
 };
 const continueBattle=()=>{game.survival.toast='';game.pause();};
 const potionCount=game.potions.reserve.length;
 return <div ref={root} style={mirUI} className="survivor-ui survivor-bronze" data-text-size={visualPreferences.textSize} data-phase={game.phase}
  data-building={game.phase==='paused'&&!!skillPanel} data-graybox={isGraybox}>
  {!inLobby&&<AssetProgress classId={game.classId} mapId={game.mapId} inBattle/>}
  {confirm&&<section role="dialog" aria-modal="true" aria-labelledby="restart-title" className="survivor-panel restart-prompt">
   <h2 id="restart-title">{saved?'重新开始？':'开始冒险？'}</h2>
   {saved&&<p>{summary(saved)}</p>}
   <p>{saved?'出战将结束当前冒险。':'上次的冒险无法读取，出战后将覆盖损坏的记录。'}解锁和战绩保留。</p>
   <button className="survivor-primary" autoFocus onClick={()=>setConfirm(false)}>取消</button>
   <button className="survivor-secondary" onClick={()=>play()}>确认出战</button>
  </section>}
  {error&&<p className="survivor-error" role="alert">{error}</p>}
  <div inert={confirm} style={{display:'contents'}}>
  {game.phase==='lobby'?<Camp manualGear={manualGear} onManualGear={setManualGear} openSetup={openSetup} difficulty={difficulty} onDifficulty={setDifficulty} role={role} map={map} starter={starter} progress={progress}
   saved={saved} hasLegacyRun={hasLegacyRun} onRole={setRole} onMap={setMap}
   onStarter={id=>setStarts(v=>({...v,[role]:id}))} ready={resourcesReady}
   busy={busy||blocked} onStart={start} onResume={play}/>:<>
   {(game.phase==='battle'||game.phase==='paused'||game.phase==='upgrade')&&
    <SurvivorHud onSkillClick={openSkills} interactive={game.phase==='battle'}/>}
   {game.phase==='battle'&&<>
    <EncounterHud/><SurvivorGuide place="battle"/><SurvivorJoystick/>
    <div className="survivor-controls"><div>
     <ChapterChallenge wardUnlocked={progress.wardUnlocked} onOpen={()=>{game.pause();setShowChallenge(true);}}/>
     <ChestGuide/>
     {game.skills.some(s=>s.id==='teleport')&&<button onClick={()=>game.useManualSkill()}>瞬息移动</button>}
     {game.survival.bag.length>0&&<button className="bronze-open-bag" onClick={()=>{game.pause();setSkillPanel({tab:'equipment',skill:null});}}>
      {game.survival.bag.length===BAG_SIZE?'背包已满':'背包 '+game.survival.bag.length+'/'+BAG_SIZE}
     </button>}
     <button className="bronze-potion" aria-label={`使用血瓶，剩余${potionCount}瓶`}
      disabled={!potionCount||game.player.hp<=0||game.player.hp>=game.maxHP||game.potions.cd>0} onClick={()=>game.useBloodPotion()}>
      {isGraybox?<span aria-hidden="true">血瓶</span>:<SurvivorArt name="item/金创药（小）"/>}
      <span aria-hidden="true">×{potionCount}</span>
     </button>
    </div></div>
   </>}
   {game.phase==='upgrade'&&(upgradeHidden
    ? <button className="game-popup-reopen" autoFocus data-pending-popup="upgrade" onClick={()=>setUpgradeHidden(false)}>继续选强化</button>
    : <section className="survivor-panel survivor-upgrade" role="dialog" aria-modal="true" aria-labelledby="bronze-upgrade-title">
    <GamePopupClose label="收起强化面板" onClose={()=>setUpgradeHidden(true)}/>
    <h2 id="bronze-upgrade-title">{selectingEvolution?'选择技能进化':game.survival.choiceChest?'宝箱强化':'选择强化'}</h2>
    {selectingEvolution?<p>一箱选一招。选定分支后，同一招的另一条路线关闭。</p>:<SurvivorGuide place="upgrade"/>}
    <div className="survivor-choices">{game.choices.map(c=>{
     const hint=choiceHint(game,c);
     const route=selectingEvolution?allRoutes.find(r=>'evo:'+r.key===c.id):undefined;
     const recipes=selectingEvolution?[]:mainRecipeForChoice(game,c);
     const icon=charmArt[c.id.slice(2) as keyof typeof charmArt];
     const evolution=!selectingEvolution&&c.skill?nextEvolution(game,c.skill):'';
     return <button className="survivor-choice" data-kind={selectingEvolution?'evolution':c.skill?'skill':'charm'} key={c.id} onClick={()=>game.choose(c.id)}>
      {c.skill?<SkillIcon id={c.skill} icon={route?.icon}/>:<span className="mir-passive-icon" aria-hidden="true">
       {isGraybox?c.name[0]:icon?<SurvivorArt name={'package/'+icon}/>:c.id==='p:swift'?<img src={assetUrl('../field/icons/swift.png')} width="30" height="30" alt=""/>:c.name[0]}</span>}
      <span className="bronze-choice-copy"><strong>{c.name}{hint&&<small className="choice-reason" data-priority={hint.priority}>{hint.label}</small>}</strong><span>{choiceEffect(c)}</span>
       {route&&<small className="survivor-recipe">{getSkill(route.id).name} ＋ {CHARMS.find(c=>c.id===route.recipe.charm)?.name}</small>}
       {!selectingEvolution&&c.skill&&game.survival.mainSkills.includes(c.skill)&&<small className="survivor-recipe">主修技能</small>}
       {evolution&&<small className="survivor-recipe">{evolution}</small>}
       {recipes.length>0&&<small className="survivor-recipe">{recipes.map(id=>getSkill(id).name+' → '+availableRoutes(game,id).find(r=>'p:'+r.recipe.charm===c.id)?.recipe.name).join('／')}</small>}
      </span>
     </button>;
    })}</div>
    {!game.choices.length&&<button className="survivor-primary" onClick={()=>{game.player.hp=game.maxHP;game.phase='battle';game.emit();}}>恢复生命并继续</button>}
    {!selectingEvolution&&<button className="bronze-reroll" disabled={game.survival.rerolls<=0} onClick={()=>{
     if(game.survival.rerolls>0){game.survival.rerolls--;game.choices=survivalChoices(game);game.emit();}
    }}>重掷 <small>剩余 {game.survival.rerolls}</small></button>}
   </section>)}
   {game.phase==='paused'&&showChallenge&&<section className="survivor-panel survivor-challenge" role="dialog" aria-modal="true" aria-labelledby="bronze-challenge-title">
    <GamePopupClose label="关闭章节悬赏" onClose={continueBattle}/>
    <h2 id="bronze-challenge-title">{progress.wardUnlocked?'章节事件':'章节悬赏'}</h2>
    <ChapterChallenge inline wardUnlocked={progress.wardUnlocked}/>
   </section>}
   {game.phase==='paused'&&skillPanel&&<SurvivorSkillPanel initialSelected={skillPanel.skill} initialTab={skillPanel.tab} onBack={()=>setSkillPanel(undefined)}/>}
   {game.phase==='paused'&&!skillPanel&&!showChallenge&&<section className="survivor-panel survivor-pause" role="dialog" aria-modal="true" aria-labelledby="bronze-pause-title">
    <GamePopupClose label="关闭暂停菜单，继续战斗" onClose={continueBattle}/>
    <h2 id="bronze-pause-title">{game.survival.toast||'暂停'}</h2>
    {game.survival.toast.startsWith('进化完成')&&recentEvolution&&<p>{routeFor(game,recentEvolution)?.recipe.description}</p>}
    <p className="pause-run"><ChapterThumbnail map={game.mapId}/><strong>{MAPS[game.mapId].name} · {CLASSES[game.classId].name} {game.level} 级 · {clock(game.clock)}</strong></p>
    <button className="survivor-primary" onClick={continueBattle}>继续</button>
     <button className="survivor-secondary" onClick={saveAndLeave}>保存并回大厅</button>
    {saved&&<p className="camp-saved">最近保存于 {new Date(saved.savedAt).toLocaleTimeString('zh-CN')}</p>}
    <SurvivorQuickSettings/>
    <button className="survivor-secondary bronze-open-build" onClick={()=>setSkillPanel({tab:'equipment',skill:null})}>技能与装备</button>
    <details className="survivor-more bronze-more-settings"><summary>更多设置与本局信息</summary>
     {game.skills.some(s=>s.id==='poison')&&<div className="survivor-tabs">
      <button aria-pressed={game.tao.poisonMode==='green'} onClick={()=>game.setPoisonMode('green')}>绿毒 · 伤害</button>
      <button aria-pressed={game.tao.poisonMode==='red'} onClick={()=>game.setPoisonMode('red')}>红毒 · 减防</button>
     </div>}
     <details className="survivor-more"><summary>被动与属性 · {Object.keys(game.survival.charms).length}/6</summary>
      {Object.entries(game.survival.charms).map(([id,n])=><p key={id}>{CHARMS.find(c=>c.id===id)?.name} · {n}/5</p>)}
      <p>侦测 {Math.round(game.detectionRange)} · 移速 +{Math.round(game.stats.move_speed??0)}%</p><p>击败 {game.kills}</p>
     </details>
     <ChapterChallenge wardUnlocked={progress.wardUnlocked}/><SurvivorSupplies/>
     <ControlSettings/><VisualSettings/><AudioSettings/><SurvivorDiagnostics/><ShareCardButton/>
     <button className="survivor-guide-reset" onClick={()=>{survivorGuide.reset();game.emit();}}>重新查看新手提示</button>
    </details>

     <details className="survivor-exit"><summary>放弃本局</summary><p>本局无法继续，已达成的章节进度保留。</p><button onClick={leave}>确认放弃</button></details>
   </section>}
   {(game.phase==='won'||game.phase==='dead')&&<SurvivorResult progress={progress} clock={clock(game.clock)} onRetry={start} onLeave={leave}
     onSetup={id=>{setMap(id);setOpenSetup(true);void leave();}}/>}
  </>}</div>
 </div>;
}
