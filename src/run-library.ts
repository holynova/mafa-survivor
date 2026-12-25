import {saveMetrics} from './survivor-persistence';
import {parseSurvivalSave,SURVIVOR_SAVE_KEY,type SurvivorSave} from './survivor-save';

type Store = Pick<Storage,'getItem'|'setItem'>;
export class StaleRun extends Error {}

// Keep the v2 envelope readable by older clients. Only an existing v1.0.0
// reserve can be carried forward, never a newly replaced adventure.
export class RunLibrary {
 private raw:string|null=null;
 private legacy:SurvivorSave|null=null;
 current:SurvivorSave|null=null;
 damaged=false;
 get hasLegacyRun(){return !!this.legacy;}
 constructor(private store:Store){this.refresh();}

 refresh(){
  const raw=this.store.getItem(SURVIVOR_SAVE_KEY);
  if(raw===this.raw)return false;
  this.raw=raw;
  this.current=this.legacy=null;
  this.damaged=false;
  if(raw===null)return true;
  try{
   const data=JSON.parse(raw);
   const active=data.version===2?data.current:data;
   const backup=data.version===2?data.reserve:null;
   const current=parseSurvivalSave(active),reserve=parseSurvivalSave(backup);
   this.damaged=!!((active&&!current)||(backup&&!reserve));
   this.current=current??reserve;
   if(current&&reserve&&current.state.runId!==reserve.state.runId)this.legacy=reserve;
  }catch{this.damaged=true;}
  return true;
 }
 assertCurrent(){
  if(this.store.getItem(SURVIVOR_SAVE_KEY)!==this.raw)throw new StaleRun();
 }
 private publish(current:SurvivorSave|null,reserve:SurvivorSave|null){
  const started=performance.now();
  // Entering even the same paused run must transfer ownership to this page.
  const next=JSON.stringify({version:2,revision:crypto.randomUUID(),current,reserve});
  this.assertCurrent();
  saveMetrics.serializeMS=performance.now()-started;
  saveMetrics.characters=next.length;
  const write=performance.now();
  try{this.store.setItem(SURVIVOR_SAVE_KEY,next);}
  catch(e){saveMetrics.failures++;throw e;}
  saveMetrics.writeMS=performance.now()-write;
  this.raw=next;
  this.current=current;
  this.legacy=reserve;
  this.damaged=false;
 }
 begin(cp:SurvivorSave){this.publish(cp,this.legacy);}
 save(cp:SurvivorSave){
  if(this.current?.state.runId!==cp.state.runId)throw new StaleRun();
  if(cp.state.phase!=='battle'&&JSON.stringify({...cp,savedAt:this.current.savedAt})===JSON.stringify(this.current)){
   this.assertCurrent();
   return;
  }
  this.publish(cp,this.legacy);
 }
 close(runId:string){
  if(this.current?.state.runId!==runId)throw new StaleRun();
  this.publish(this.legacy,null);
 }
}
