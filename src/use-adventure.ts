import {writeSurvivalCheckpoint} from './survivor-persistence';
import {useEffect,useRef,useState} from 'react';
import {game} from './game';
import {RunLibrary,StaleRun} from './run-library';
import {SURVIVOR_SAVE_KEY,type SurvivorSave} from './survivor-save';
import {TELEMETRY_KEY} from './survivor-telemetry';
import {newSurvivorProgress,readSurvivorProgress,updateSurvivorProgress} from './survivor-progress';
import {recordSurvival} from './survivor-records';
import {suspendSurvival} from './survivor-lifecycle';
import {survivorGuide} from './survivor-guide';
import {sounds} from './sound';
import type {ClassId} from './classes';
import type {MapId} from './content';
import type {Difficulty} from './survivor-difficulty';
import type {SkillId} from './spells';

function load(){
 try{return new RunLibrary(localStorage);}catch{return null;}
}
function exclusive(action:()=>void){
 if(navigator.locks)return navigator.locks.request(SURVIVOR_SAVE_KEY,action);
 action();
}
function lobby(){
 game.touchInput={x:0,y:0};game.phase='lobby';game.emit();
}

export function useAdventure(update:()=>void){
 const [library]=useState(load);
 const [progress,setProgress]=useState(()=>{try{return readSurvivorProgress(localStorage);}catch{return newSurvivorProgress();}});
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 // An old save callback may still be waiting for a lock when the same
 // adventure is reopened. A run ID alone cannot distinguish those sessions.
 const active=useRef<symbol|null>(null);
 const lastPhase=useRef(game.phase);
 const saved=library?.current??null;
 const damaged=library?.damaged;
 const sync=(force=false)=>{
  try{
   // Read live storage, not event.newValue. A delayed event may predate
   // this page's own successful takeover.
   if(!library||(!library.refresh()&&!force))return;
   if(active.current||force){
    active.current=null;
    suspendSurvival(game);
    document.dispatchEvent(new Event('clear-game-input'));
    lobby();
   }
   setError('');
   setProgress(readSurvivorProgress(localStorage));
   update();
  }catch{setError('无法读取本机进度，请检查浏览器存储设置。');}
 };
 const fault=(e:unknown)=>{
  if(e instanceof StaleRun)sync(true);
  else setError('无法保存，请检查浏览器存储空间后重试。');
 };
 const persist=async(reason:'checkpoint'|'exit'|'abandon'|'pagehide'='checkpoint')=>{
  const session=active.current;
  if(!library||!session)return;
  try{
   const write=()=>{
    if(active.current!==session)return;
    const ended=game.phase==='won'||game.phase==='dead';
    if(ended||reason==='abandon'){
     library.assertCurrent();
     setProgress(updateSurvivorProgress(game,localStorage));
     if(ended)recordSurvival(game,localStorage);
     library.close(game.runId);
     active.current=null;
    }else{
     if(!writeSurvivalCheckpoint(game,library))return;
     setProgress(updateSurvivorProgress(game,localStorage));
    }
    game.telemetry.persist(game,localStorage);
    setError('');
    if(reason==='exit'||reason==='abandon'){active.current=null;lobby();}
    update();
   };
   // Navigation can destroy the document before a Web Locks callback runs.
   // The synchronous final checkpoint still checks the stored revision.
   if(reason==='pagehide')write();
   else await exclusive(write);
  }catch(e){if(active.current===session)fault(e);}
 };
 const begin=async(role:ClassId,map:MapId,starter:SkillId,difficulty:Difficulty,cp?:SurvivorSave,manualGear=false)=>{
  if(busy||!library||active.current)return;
  setBusy(true);setError('');
  void sounds.unlock();
  try{
   await exclusive(()=>{
    // Another page may have saved between rendering the button and acquiring
    // the lock. Resume its latest snapshot, never overwrite a different run.
    library.refresh();
    const latest=library.current;
    if(latest?.state.runId!==saved?.state.runId||(!latest&&library.damaged!==damaged))throw new StaleRun();
    if(cp){
     if(!latest||latest.state.runId!==cp.state.runId)throw new StaleRun();
     const raw=localStorage.getItem(TELEMETRY_KEY);
     if(!game.resumeSurvival(latest))throw Error('invalid save');
     game.telemetry.restore(game,{getItem:()=>raw});
    }else{
     game.survivorMode=true;
     game.unlockedMaps.add(map);
     game.start('normal',Date.now()>>>0,role,false,map,starter);
     game.survival.difficulty=difficulty;
     game.survival.manualGear=manualGear;
    }
    const first=game.snapshotSurvival();
    if(!first)throw Error('missing checkpoint');
    library.begin(first);
    active.current=Symbol();
    update();
   });
  }catch(e){lobby();fault(e);}
  finally{setBusy(false);}
 };
 useEffect(()=>{
  const unsub=game.subscribe(()=>{
   const changed=lastPhase.current!==game.phase;
   lastPhase.current=game.phase;
   if(!active.current)return;
   survivorGuide.observe(game);
   if(changed||game.phase==='paused'||game.phase==='upgrade')void persist();
  });
  const timer=window.setInterval(()=>{
   if(game.phase==='battle')void persist();
  },5000);
  const suspend=()=>{
   if(!active.current)return;
   const fighting=game.phase==='battle';
   suspendSurvival(game);
   document.dispatchEvent(new Event('clear-game-input'));
   if(!fighting)void persist();
  };
  const pagehide=()=>{
   if(!active.current)return;
   suspendSurvival(game);
   document.dispatchEvent(new Event('clear-game-input'));
   void persist('pagehide');
  };
  const visible=()=>sync();
  const hidden=()=>{if(document.hidden)suspend();else sync();};
  const changed=(event:StorageEvent)=>{
   if(event.key!==SURVIVOR_SAVE_KEY&&event.key!==null)return;
   sync();
  };
  window.addEventListener('storage',changed);
  window.addEventListener('pagehide',pagehide);
  window.addEventListener('pageshow',visible);
  sync();
  window.addEventListener('orientationchange',suspend);
  screen.orientation?.addEventListener('change',suspend);
  document.addEventListener('visibilitychange',hidden);
  return ()=>{
   unsub();clearInterval(timer);
   window.removeEventListener('storage',changed);
   window.removeEventListener('pagehide',pagehide);
   window.removeEventListener('pageshow',visible);
   window.removeEventListener('orientationchange',suspend);
   screen.orientation?.removeEventListener('change',suspend);
   document.removeEventListener('visibilitychange',hidden);
  };
 },[]);
 return {saved,hasLegacyRun:library?.hasLegacyRun,progress,busy,begin,damaged,blocked:!library,
  error:library?error:'无法访问本机存档。请允许网站使用本机存储后重试。',
  saveAndLeave:()=>persist('exit'),leave:()=>active.current?persist('abandon'):lobby()};
}
