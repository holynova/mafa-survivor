import {ChestGuide} from './ChestGuide';
import {BAG_SIZE} from './auto-equipment';
import {useAdventure} from './use-adventure';
import type {SurvivorSave} from './survivor-save';
import {GamePopupClose} from './GamePopupClose';
import {availableSurvivorStarts} from './survivor-starts';
import {ChapterChallenge} from './ChapterChallenge';
import {SurvivorGuide} from './SurvivorGuide';
import {SurvivorResult} from './SurvivorResult';
import {visualPreferences} from './visual-settings';
import {EncounterHud} from './EncounterHud';
import {SurvivorSkillPanel} from './SurvivorSkillPanel';
import type {SkillId} from './spells';
import {SurvivorHud} from './SurvivorHud';
import {SurvivorJoystick} from './SurvivorJoystick';
import {useEffect,useLayoutEffect,useReducer,useRef,useState} from 'react';
import {game} from './game';
import {CLASSES,type ClassId} from './classes';
import {MAPS,type MapId} from './content';
import {isReady,readyListeners,sceneAssetsReady,setBattleInset,setLobbyAssetSelection} from './renderer';
import {AssetProgress} from './AssetProgress';
import {routeFor} from './survivor-evolutions';
import {survivalStarter} from './survivor';
import type {CSSProperties} from 'react';
import {SurvivorArt} from './SurvivorArt';
import {assetUrl,isGraybox} from './release';
import './survivor.css';
import './survivor-bronze.css';
import {Camp} from './Camp';
import {SurvivorChoices,EvolutionCelebration} from './EvolutionUI';
import {SurvivorPause,type BuildTab} from './SurvivorPause';
import './evolution-ui.css';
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
 const [skillPanel,setSkillPanel]=useState<{tab:BuildTab;skill:SkillId|null}>();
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
 const celebrating=game.phase==='paused'&&game.survival.toast.startsWith('进化完成')&&recentEvolution?routeFor(game,recentEvolution):undefined;
 const openSkills=(id:SkillId)=>{
  game.pause();
  setSkillPanel({tab:'skills',skill:id});
 };
 const continueBattle=()=>{game.survival.toast='';game.pause();};
 const potionCount=game.potions.reserve.length;
 return <div ref={root} style={mirUI} className="survivor-ui survivor-bronze" data-text-size={visualPreferences.textSize} data-phase={game.phase}
  data-celebrating={!!celebrating} data-building={game.phase==='paused'&&!!skillPanel} data-graybox={isGraybox}>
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
    : <SurvivorChoices hide={()=>setUpgradeHidden(true)}/>)}
   {game.phase==='paused'&&showChallenge&&<section className="survivor-panel survivor-challenge" role="dialog" aria-modal="true" aria-labelledby="bronze-challenge-title">
    <GamePopupClose label="关闭章节悬赏" onClose={continueBattle}/>
    <h2 id="bronze-challenge-title">{progress.wardUnlocked?'章节事件':'章节悬赏'}</h2>
    <ChapterChallenge inline wardUnlocked={progress.wardUnlocked}/>
   </section>}
   {game.phase==='paused'&&skillPanel&&<SurvivorSkillPanel initialSelected={skillPanel.skill} initialTab={skillPanel.tab} onBack={()=>setSkillPanel(undefined)}/>}
   {game.phase==='paused'&&!skillPanel&&!showChallenge&&(celebrating?
    <EvolutionCelebration path={celebrating} resume={continueBattle} menu={()=>{game.survival.toast='';game.emit();}}/>:
    <SurvivorPause open={(tab,skill)=>setSkillPanel({tab,skill:skill??null})} resume={continueBattle} save={saveAndLeave}
     leave={leave} savedAt={saved?.savedAt} ward={progress.wardUnlocked}/>)}
   {(game.phase==='won'||game.phase==='dead')&&<SurvivorResult progress={progress} clock={clock(game.clock)} onRetry={start} onLeave={leave}
     onSetup={id=>{setMap(id);setOpenSetup(true);void leave();}}/>}
  </>}</div>
 </div>;
}
