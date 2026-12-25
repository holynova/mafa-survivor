import {expect,it} from 'vitest';
import {battleClock} from '../src/SurvivorHud';

const start={finalBossId:0,finalBossDefeated:false,overtimeEndsAt:0};
it('shows the survival goal, switches to the active boss, then returns to the time goal',()=>{
 expect(battleClock(9.8,start)).toEqual({timer:'00:09',objective:'生存至 10:00',overtime:false});
 const final={...start,finalBossId:32};
 expect(battleClock(510,final).objective).toBe('决战剩余 01:30');
 expect(battleClock(570,{...final,finalBossDefeated:true}).objective).toBe('守至 10:00');
});

it('counts down overtime using the saved deadline and never displays negative seconds',()=>{
 const final={...start,finalBossId:32,legacyPace:true};
 expect(battleClock(1200,final)).toEqual({timer:'02:00',objective:'限时击败首领',overtime:true});
 expect(battleClock(1210.2,{...final,overtimeEndsAt:1280}).timer).toBe('01:10');
 expect(battleClock(1320.1,final).timer).toBe('00:00');
 expect(battleClock(1250,{...final,finalBossDefeated:true}).overtime).toBe(false);
});
it('warns before the final encounter',()=>expect(battleClock(480,start).objective).toBe('首领将至 30秒'));
