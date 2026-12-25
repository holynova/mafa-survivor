import {saveMetrics} from './survivor-persistence';
import {useEffect,useRef,useState} from 'react';
import {game} from './game';
import {RunLibrary,StaleRun,type StartMode} from './run-library';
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
 const [stale,setStale]=useState(false);
 const [busy,setBusy]=useState(false);
 const active=useRef(false);
 const lastPhase=useRef(game.phase);
 const saved=library?.slots.current??null;
 const reserve=library?.slots.reserve??null;
 const fault=(e:unknown)=>{
  if(e instanceof StaleRun){
   active.current=false;
   setStale(true);
   suspendSurvival(game);
  }else setError('无法保存，请检查浏览器存储空间后重试。原有存档已保留。');
 };
 const persist=async(exit=false,abandon=false)=>{
  if(!library||!active.current)return;
  const runId=game.runId;
  try{
   await exclusive(()=>{
    if(!active.current||game.runId!==runId)return;
    const ended=game.phase==='won'||game.phase==='dead';
    if(ended||abandon){
     setProgress(updateSurvivorProgress(game,localStorage));
     if(ended)recordSurvival(game,localStorage);
     library.close(runId);
     active.current=false;
    }else{
     const start=performance.now();
     const cp=game.snapshotSurvival();
     saveMetrics.snapshotMS=performance.now()-start;
     if(!cp)return;
     library.save(cp);
     setProgress(updateSurvivorProgress(game,localStorage));
    }
    game.telemetry.persist(game,localStorage);
    setError('');
    if(exit)lobby();
    update();
   });
  }catch(e){fault(e);}
 };
 const begin=async(mode:StartMode,role:ClassId,map:MapId,starter:SkillId,difficulty:Difficulty,cp?:SurvivorSave)=>{
  if(busy||!library)return;
  setBusy(true);setError('');
  void sounds.unlock();
  try{
   await exclusive(()=>{
    active.current=false;
    if(cp){
     const raw=localStorage.getItem(TELEMETRY_KEY);
     if(!game.resumeSurvival(cp))throw Error('invalid save');
     game.telemetry.restore(game,{getItem:()=>raw});
    }else{
     game.survivorMode=true;
     game.unlockedMaps.add(map);
     game.start('normal',Date.now()>>>0,role,false,map,starter);
     game.survival.difficulty=difficulty;
    }
    const first=game.snapshotSurvival();
    if(!first)throw Error('missing checkpoint');
    library.begin(first,mode);
    active.current=true;
    update();
   });
   return true;
  }catch(e){lobby();fault(e);return false;}
  finally{setBusy(false);}
 };
 useEffect(()=>{
  const unsub=game.subscribe(()=>{
   const changed=lastPhase.current!==game.phase;
   lastPhase.current=game.phase;
   if(!active.current)return;
   survivorGuide.observe(game);
   if(changed)void persist();
  });
  const timer=window.setInterval(()=>void persist(),5000);
  const suspend=()=>{
   if(!active.current)return;
   const fighting=game.phase==='battle';
   suspendSurvival(game);
   document.dispatchEvent(new Event('clear-game-input'));
   if(!fighting)void persist();
  };
  const hidden=()=>{if(document.hidden)suspend();};
  const changed=(event:StorageEvent)=>{
   if(event.key!==SURVIVOR_SAVE_KEY&&event.key!==null)return;
   if(active.current)fault(new StaleRun());
   else if(game.phase==='lobby')setStale(true);
  };
  window.addEventListener('storage',changed);
  window.addEventListener('pagehide',suspend);
  window.addEventListener('orientationchange',suspend);
  screen.orientation?.addEventListener('change',suspend);
  document.addEventListener('visibilitychange',hidden);
  return ()=>{
   unsub();clearInterval(timer);
   window.removeEventListener('storage',changed);
   window.removeEventListener('pagehide',suspend);
   window.removeEventListener('orientationchange',suspend);
   screen.orientation?.removeEventListener('change',suspend);
   document.removeEventListener('visibilitychange',hidden);
  };
 },[]);
 return {saved,reserve,progress,busy,stale,begin,damaged:library?.damaged,blocked:!library,
  error:library?error:'无法访问本机存档。请允许网站使用本机存储后重试。',
  saveAndLeave:()=>persist(true),leave:()=>active.current?persist(true,true):lobby()};
}
