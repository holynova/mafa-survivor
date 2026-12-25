import {it,expect} from 'vitest';
import {Game} from '../src/game';
import {RunLibrary,StaleRun} from '../src/run-library';

function run(role:'warrior'|'wizard'|'taoist'){
 const g=new Game();g.survivorMode=true;g.start('normal',176,role);return g.snapshotSurvival()!;
}
function storage(raw:string|null=null){
 return {getItem:()=>raw,setItem:(_key:string,value:string)=>{raw=value;}};
}
it('migrates the existing run, swaps two adventures and removes only the finished run',()=>{
 const a=run('wizard'), b=run('warrior'), db=storage(JSON.stringify(a));
 const lib=new RunLibrary(db);
 expect(lib.slots.current?.state.runId).toBe(a.state.runId);
 lib.begin(b,'keep');
 const refreshed=new RunLibrary(db);
 expect(refreshed.slots.reserve?.state.runId).toBe(a.state.runId);
 refreshed.begin(a,'resume');
 expect(refreshed.slots.reserve?.state.runId).toBe(b.state.runId);
 refreshed.close(a.state.runId);
 expect(new RunLibrary(db).slots.current?.state.runId).toBe(b.state.runId);
});
it('preserves both slots when replacement fails or the wrong slot is chosen',()=>{
 const a=run('wizard'),b=run('warrior'),c=run('taoist'),db=storage();
 const lib=new RunLibrary(db);lib.begin(a,'keep');lib.begin(b,'keep');
 expect(()=>lib.begin(c,'keep')).toThrow();
 db.setItem=()=>{throw Error('quota')};
 expect(()=>lib.begin(c,'replace')).toThrow('quota');
 expect(new RunLibrary(db).slots).toEqual(lib.slots);
 expect(lib.slots.current?.state.runId).toBe(b.state.runId);
});
it('rejects old pages on save and on completion, even for the same run',()=>{
 const a=run('wizard'),db=storage(),old=new RunLibrary(db);old.begin(a,'keep');
 const newer=new RunLibrary(db);newer.begin(a,'resume');
 expect(()=>old.save(a)).toThrow(StaleRun);
 newer.begin(run('taoist'),'keep');
 expect(()=>old.close(a.state.runId)).toThrow(StaleRun);
 expect(new RunLibrary(db).slots.current?.state.classId).toBe('taoist');
});
it('recovers from an invalid active record without replacing a good reserve',()=>{
 const a=run('warrior'),db=storage(JSON.stringify({version:2,current:{},reserve:a}));
 const lib=new RunLibrary(db);expect(lib.slots.current?.state.runId).toBe(a.state.runId);
 expect(lib.damaged).toBe(true);
});
it('allows a new game to preserve the one readable slot after recovery',()=>{
 const previous=run('taoist'),db=storage(JSON.stringify({version:2,current:{},reserve:previous}));
 const lib=new RunLibrary(db);
 lib.begin(run('wizard'),'keep');
 expect(new RunLibrary(db).slots.reserve?.state.runId).toBe(previous.state.runId);
});
