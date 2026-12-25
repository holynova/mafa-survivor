import {saveMetrics} from './survivor-persistence';
import {parseSurvivalSave,SURVIVOR_SAVE_KEY,type SurvivorSave} from './survivor-save';

type Slots = {current:SurvivorSave|null; reserve:SurvivorSave|null};
type Store = Pick<Storage,'getItem'|'setItem'>;
export type StartMode='keep'|'replace'|'resume';
export class StaleRun extends Error {}

// Both slots change in a single atomic Storage write, including when swapping roles.
export class RunLibrary {
 private raw:string|null;
 slots:Slots={current:null,reserve:null};
 damaged=false;
 constructor(private store:Store){
  this.raw=store.getItem(SURVIVOR_SAVE_KEY);
  if(this.raw===null)return;
  try{
   const data=JSON.parse(this.raw);
   const active=data.version===2?data.current:data;
   const backup=data.version===2?data.reserve:null;
   const current=parseSurvivalSave(active),reserve=parseSurvivalSave(backup);
   this.damaged=!!((active&&!current)||(backup&&!reserve));
   this.slots={current:current??reserve,reserve:current?reserve:null};
  }catch{this.damaged=true;}
 }
 assertCurrent(){
  if(this.store.getItem(SURVIVOR_SAVE_KEY)!==this.raw)throw new StaleRun();
 }
 private publish(slots:Slots){
  const started=performance.now();
  const next=JSON.stringify({version:2,revision:crypto.randomUUID(),...slots});
  this.assertCurrent();
  saveMetrics.serializeMS=performance.now()-started;
  saveMetrics.characters=next.length;
  const write=performance.now();
  try{this.store.setItem(SURVIVOR_SAVE_KEY,next);}
  catch(e){saveMetrics.failures++;throw e;}
  saveMetrics.writeMS=performance.now()-write;
  saveMetrics.writes++;
  this.raw=next;
  this.slots=slots;
  this.damaged=false;
 }
 begin(cp:SurvivorSave,mode:StartMode){
  const {current,reserve}=this.slots;
  if(mode==='keep'&&reserve)throw Error('两个存档位均已使用');
  const swap=mode==='resume'&&reserve?.state.runId===cp.state.runId;
  if(mode==='resume'&&!swap&&current?.state.runId!==cp.state.runId)throw new StaleRun();
  this.publish({current:cp,reserve:swap||mode==='keep'?current:reserve});
 }
 save(cp:SurvivorSave){
  if(this.slots.current?.state.runId!==cp.state.runId)throw new StaleRun();
  this.publish({...this.slots,current:cp});
 }
 close(runId:string){
  if(this.slots.current?.state.runId!==runId)throw new StaleRun();
  this.publish({current:this.slots.reserve,reserve:null});
 }
}
