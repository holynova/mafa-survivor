import {it,expect} from 'vitest';
import {Game} from '../src/game';
import {RunLibrary,StaleRun} from '../src/run-library';

function run(role:'warrior'|'wizard'|'taoist'){
 const g=new Game();g.survivorMode=true;g.start('normal',176,role);return g.snapshotSurvival()!;
}
function storage(raw:string|null=null){
 return {getItem:()=>raw,setItem:(_key:string,value:string)=>{raw=value;}};
}
it('restarts with only one adventure and leaves no run after settlement',()=>{
 const a=run('wizard'),b=run('warrior'),db=storage(JSON.stringify(a));
 const lib=new RunLibrary(db);
 expect(lib.current?.state.runId).toBe(a.state.runId);
 lib.begin(b);
 expect(new RunLibrary(db).hasLegacyRun).toBe(false);
 lib.close(b.state.runId);
 expect(new RunLibrary(db).current).toBeNull();
});
it('preserves a legacy second run through restart, then promotes it exactly once',()=>{
 const a=run('wizard'),b=run('warrior'),c=run('taoist');
 const db=storage(JSON.stringify({version:2,current:a,reserve:b}));
 const lib=new RunLibrary(db);
 lib.begin(c);
 const reloaded=new RunLibrary(db);
 expect(reloaded.hasLegacyRun).toBe(true);
 reloaded.close(c.state.runId);
 expect(reloaded.current?.state.runId).toBe(b.state.runId);
 expect(reloaded.hasLegacyRun).toBe(false);
 reloaded.close(b.state.runId);
 expect(new RunLibrary(db).current).toBeNull();
});
it('keeps the previous run if a replacement cannot be written',()=>{
 const a=run('wizard'),db=storage(JSON.stringify(a)),lib=new RunLibrary(db);
 db.setItem=()=>{throw Error('quota')};
 expect(()=>lib.begin(run('warrior'))).toThrow('quota');
 expect(lib.current?.state.runId).toBe(a.state.runId);
 expect(lib.refresh()).toBe(false);
});
it('blocks old saves and settlements even for the same run until read again',()=>{
 const a=run('wizard'),db=storage(),old=new RunLibrary(db);old.begin(a);
 const newer=new RunLibrary(db);newer.begin(a);
 expect(()=>old.save(a)).toThrow(StaleRun);
 expect(()=>old.close(a.state.runId)).toThrow(StaleRun);
 expect(old.refresh()).toBe(true);
 expect(old.refresh()).toBe(false);
 newer.begin(run('taoist'));
 expect(old.refresh()).toBe(true);
 expect(old.current?.state.classId).toBe('taoist');
 expect(()=>old.save(a)).toThrow(StaleRun);
});
it('recovers a valid legacy reserve without creating a duplicate',()=>{
 const a=run('warrior'),db=storage(JSON.stringify({version:2,current:{},reserve:a}));
 const lib=new RunLibrary(db);
 expect(lib.current?.state.runId).toBe(a.state.runId);
 expect(lib.damaged).toBe(true);
 expect(lib.hasLegacyRun).toBe(false);
 lib.begin(a);lib.close(a.state.runId);
 expect(lib.current).toBeNull();
});
it('does not publish an unchanged paused snapshot but saves edits',()=>{
 const a=run('warrior');a.state.phase='paused';
 const db=storage(),lib=new RunLibrary(db);lib.begin(a);
 const before=db.getItem();
 lib.save({...a,savedAt:a.savedAt+100});
 expect(db.getItem()).toBe(before);
 const edit=structuredClone(a);edit.state.skills[0].rank++;
 lib.save(edit);
 expect(db.getItem()).not.toBe(before);
});
