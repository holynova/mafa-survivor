import {RunLibrary} from '../src/run-library';
import {expect,it,vi} from 'vitest';
import {Game} from '../src/game';
import {writeSurvivalCheckpoint} from '../src/survivor-persistence';
import {readSurvivalSave} from '../src/survivor-save';
it('writes a restorable independent checkpoint, including edits while paused',()=>{
 const g=new Game();g.survivorMode=true;g.start('normal',176,'warrior');g.pause();
 let raw:string|null=null;const store={setItem:(_k:string,v:string)=>{raw=v;},getItem:()=>raw};
 const library=new RunLibrary(store);
 library.begin(g.snapshotSurvival()!,'keep');
 const saved=writeSurvivalCheckpoint(g,library)!;g.skills[0].rank=2;
 expect(saved.state.skills[0].rank).toBe(1);writeSurvivalCheckpoint(g,library);
 const restored=new Game();expect(restored.resumeSurvival(readSurvivalSave(store))).toBe(true);expect(restored.skills[0].rank).toBe(2);
});
it('does not overwrite a normal save from test mode and surfaces storage failures',()=>{
 const g=new Game();g.survivorMode=true;g.start('normal',176,'warrior');
 let raw:string|null=null;
 const setItem=vi.fn((_:string,value:string)=>{raw=value;});
 const library=new RunLibrary({getItem:()=>raw,setItem});
 library.begin(g.snapshotSurvival()!,'keep');
 setItem.mockClear();g.mode='test';
 expect(writeSurvivalCheckpoint(g,library)).toBeNull();
 expect(setItem).not.toHaveBeenCalled();
 g.mode='normal';
 setItem.mockImplementation(()=>{throw Error('quota');});
 expect(()=>writeSurvivalCheckpoint(g,library)).toThrow('quota');
});
