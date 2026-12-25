import {it,expect} from 'vitest';
import {Game} from '../src/game';
import {SurvivorGuideTracker,readGuide} from '../src/survivor-guide';
function run(){const g=new Game();g.survivorMode=true;g.start('normal');return g;}
it('advances only after real movement input, pickup and leaving an upgrade, without mutating the game',()=>{const g=run(),t=new SurvivorGuideTracker();t.observe(g);expect(t.step(g.phase)).toBe('move');g.player.x+=30;t.observe(g);expect(t.progress.move).toBe(false);g.touchInput={x:1,y:0};t.observe(g);expect(t.step(g.phase)).toBe('pickup');g.exp+=1;t.observe(g);expect(t.step(g.phase)).toBeNull();g.phase='upgrade';t.observe(g);expect(t.step(g.phase)).toBe('choice');g.phase='battle';const before=JSON.stringify([g.player,g.skills,g.rng.seed,g.exp,g.phase]);t.observe(g);expect(t.progress.choice).toBe(true);expect(JSON.stringify([g.player,g.skills,g.rng.seed,g.exp,g.phase])).toBe(before);});
it('does not complete choice for a pause resume or contaminate ordinary progress from test mode',()=>{const g=run(),t=new SurvivorGuideTracker();t.observe(g);g.phase='paused';t.observe(g);g.phase='battle';t.observe(g);expect(t.progress.choice).toBe(false);g.mode='test';g.exp=50;g.player.x+=100;g.input.x=1;t.observe(g);expect(t.progress).toEqual({move:false,pickup:false,choice:false});});
it('persists skip, allows replay, and tolerates malformed or blocked storage',()=>{let value='';const storage={getItem:()=>value,setItem:(_k:string,v:string)=>{value=v;}};const t=new SurvivorGuideTracker(storage);t.skip();expect(new SurvivorGuideTracker(storage).step('battle')).toBeNull();t.reset();expect(new SurvivorGuideTracker(storage).step('battle')).toBe('move');expect(readGuide({getItem:()=>'{'})).toEqual({move:false,pickup:false,choice:false});expect(()=>new SurvivorGuideTracker({getItem:()=>null,setItem:()=>{throw Error('blocked');}}).skip()).not.toThrow();});

it('remembers movement input across the UI sampling gap when a short drag ends',()=>{const g=run(),t=new SurvivorGuideTracker();t.observe(g);g.touchInput.y=1;g.player.y+=18;t.observe(g);g.touchInput.y=0;g.player.y+=10;t.observe(g);expect(t.progress.move).toBe(true);});

it('dismisses one instruction without skipping the next lesson',()=>{
 let raw='';
 const storage={getItem:()=>raw,setItem:(_:string,v:string)=>{raw=v;}};
 const t=new SurvivorGuideTracker(storage);
 t.dismiss('move');
 expect(new SurvivorGuideTracker(storage).step('battle')).toBe('pickup');
 t.dismiss('pickup');
 expect(t.step('upgrade')).toBe('choice');
 t.skip();
 expect(new SurvivorGuideTracker(storage).step('upgrade')).toBeNull();
});
